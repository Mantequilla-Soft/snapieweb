// Serverless proxy for account requests to avoid browser CORS issues.
// Deploy at /api/faucet/request-account on Vercel.

const TARGET = process.env.FAUCET_TARGET || 'https://menosoft.xyz/api/faucet/request-account'

export default async function handler(req, res) {
  // Allow browser to call this endpoint
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' })
  }

  try {
    const response = await fetch(TARGET, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    })

    const text = await response.text()
    let data
    try { data = JSON.parse(text) } catch (e) { data = { raw: text } }

    return res.status(response.status).json(data)
  } catch (err) {
    return res.status(502).json({ message: 'Failed to contact faucet backend', error: err?.message || String(err) })
  }
}
