// Simple server-side proxy for Hive JSON-RPC calls.
// Deploy this in Vercel under /api/hive/proxy to avoid browser CORS issues.

const DEFAULT_NODES = (process.env.VITE_HIVE_NODES || process.env.HIVE_NODES || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)

const FALLBACK_NODES = [
  'https://api.openhive.network',
  'https://api.c0ff33a.uk',
  'https://anyx.io'
]

const nodes = DEFAULT_NODES.length ? DEFAULT_NODES : FALLBACK_NODES

export default async function handler(req, res) {
  // CORS - allow the frontend to call this API
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }

  let body
  try {
    body = req.method === 'GET' ? req.query : req.body
  } catch (e) {
    body = {}
  }

  const method = body.method
  const params = body.params || []
  const id = body.id || Date.now()

  if (!method) {
    return res.status(400).json({ error: 'Missing method in request body' })
  }

  let lastError = null

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    try {
      const resp = await fetch(node, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method, params, id })
      })

      if (!resp.ok) {
        lastError = new Error(`HTTP ${resp.status}`)
        continue
      }

      const data = await resp.json()

      // If the node returned an error object, try next
      if (data && data.error) {
        lastError = new Error(data.error.message || 'Unknown RPC error')
        continue
      }

      // Success - forward the node response
      return res.status(200).json({ node, jsonrpc: data.jsonrpc || '2.0', result: data.result, id: data.id || id })
    } catch (err) {
      lastError = err
      continue
    }
  }

  // All nodes failed
  return res.status(502).json({ error: 'All Hive nodes failed', message: lastError?.message || null })
}
