/**
 * Centralized Hive API service with robust fallback system
 * Used across the entire app for all Hive blockchain interactions
 */

interface HiveApiResponse<T = unknown> {
  jsonrpc: string
  result: T
  error?: {
    code: number
    message: string
  }
  id: number
}

interface HiveAccount {
  name: string
  created: string
  posting_json_metadata: string
  json_metadata: string
  recovery_account: string
  [key: string]: unknown
}

interface HiveProfile {
  name?: string
  about?: string
  profile_image?: string
  website?: string
  location?: string
  cover_image?: string
  [key: string]: unknown
}

interface HivePost {
  permlink: string
  title: string
  body: string
  author: string
  created: string
  json_metadata: string
  pending_payout_value?: string
  total_payout_value?: string
  curator_payout_value?: string
  net_votes?: number
  children?: number
  [key: string]: unknown
}

interface UserProfile {
  username: string
  displayName: string
  avatar: string
  bio: string
  website: string
  location: string
  coverImage: string
  account: HiveAccount
  profile: HiveProfile
}

interface UsernameAvailability {
  available: boolean
  exists: boolean
}

class HiveApiService {
  private nodes: string[]
  
  constructor() {
    // Get nodes from environment variable, fallback to hardcoded list
    const envNodes = import.meta.env.VITE_HIVE_NODES
    
    if (envNodes) {
      this.nodes = envNodes.split(',').map((node: string) => node.trim())
    } else {
      // Fallback hardcoded list
      this.nodes = [
        'https://api.hive.blog',           // @blocktrades
        'https://api.openhive.network',    // @gtg
        'https://anyx.io',                 // @anyx
        'https://hive-api.3speak.tv',      // @threespeak
        'https://api.hive.blue',           // @guiltyparties
        'https://rpc.ausbit.dev',          // @ausbitbank
        'https://rpc.mahdiyari.info',      // @mahdiyari
        'https://techcoderx.com',          // @techcoderx
        'https://hive.roelandp.nl',        // @roelandp
        'https://hived.emre.sh',           // @emrebeyler
        'https://api.deathwing.me',        // @deathwing
        'https://api.c0ff33a.uk',          // @c0ff33a
        'https://hive-api.arcange.eu',     // @arcange
        'https://hiveapi.actifit.io'       // @actifit
      ]
    }
  }

  /**
   * Make a Hive API call with automatic fallback to other nodes
   */
  async call<T = unknown>(method: string, params: unknown[] = [], options: { timeout?: number; maxRetries?: number } = {}): Promise<T> {
    const { timeout = 8000, maxRetries = this.nodes.length } = options
    let lastError: Error | null = null

    // If a server-side API base URL is available, proxy requests through it to avoid CORS
    const apiBase = import.meta.env.VITE_API_BASE_URL || ''
    const proxyUrl = apiBase ? `${apiBase.replace(/\/+$/, '')}/hive/proxy` : ''

    if (proxyUrl) {
      try {
        console.log('➡️ Using server proxy for Hive calls:', proxyUrl)
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)

        const response = await fetch(proxyUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ method, params, id: Date.now() }),
          signal: controller.signal
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          throw new Error(`Proxy HTTP error: ${response.status}`)
        }

        const payload = await response.json()
        if (payload.error) {
          throw new Error(`Proxy RPC error: ${payload.error}`)
        }

        // If proxy returned 'result' (normalized) return it; otherwise, try to infer
        const result = payload.result ?? payload
        return result as T
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))
        console.warn('Proxy call failed, falling back to direct nodes:', lastError.message)
        // Fall through to direct node calls below
      }
    }

    // Try up to maxRetries nodes
    for (let i = 0; i < Math.min(maxRetries, this.nodes.length); i++) {
      const node = this.nodes[i]
      
      try {
        console.log(`🔍 Trying Hive node ${i + 1}/${maxRetries}: ${node}`)
        
        // Create abort controller for timeout
        const controller = new AbortController()
        const timeoutDuration = i === 0 ? timeout : Math.max(timeout * 0.6, 3000) // Shorter timeout for fallbacks
        const timeoutId = setTimeout(() => controller.abort(), timeoutDuration)
        
        const response = await fetch(node, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method,
            params,
            id: Date.now() // Unique ID
          }),
          signal: controller.signal
        })
        
        clearTimeout(timeoutId)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data: HiveApiResponse<T> = await response.json()
        
        // Check for JSON-RPC errors
        if (data.error) {
          throw new Error(`RPC error: ${data.error.message}`)
        }
        
        console.log(`✅ Success with Hive node: ${node}`)
        return data.result
        
      } catch (nodeError) {
        lastError = nodeError instanceof Error ? nodeError : new Error(String(nodeError))
        console.warn(`❌ Hive node ${node} failed:`, lastError.message)
        
        // If this is the last retry, we'll throw the error
        if (i === maxRetries - 1) {
          break
        }
        
        // Otherwise, try the next node
        continue
      }
    }
    
    // All nodes failed
    throw new Error(`All Hive nodes failed. Last error: ${lastError?.message || 'Unknown error'}`)
  }

  /**
   * Get account information by username(s)
   */
  async getAccounts(usernames: string[]): Promise<HiveAccount[]> {
    return await this.call<HiveAccount[]>('condenser_api.get_accounts', [usernames])
  }

  /**
   * Check if username is available (doesn't exist)
   */
  async checkUsernameAvailability(username: string): Promise<UsernameAvailability> {
    try {
      const accounts = await this.getAccounts([username])
      const exists = accounts && accounts.length > 0
      
      // Manual verification logging
      if (username === 'meno' && exists) {
        console.log('✅ Correct: @meno exists and was detected as taken')
      } else if (username === 'meno' && !exists) {
        console.log('❌ ERROR: @meno should exist but was detected as available!')
      }
      
      return {
        available: !exists,
        exists: exists
      }
    } catch (error) {
      console.error('Error checking username availability:', error)
      throw error
    }
  }

  /**
   * Get posts by author (for snap preview functionality)
   */
  async getPostsByAuthor(author: string, limit: number = 10): Promise<HivePost[]> {
    return await this.call<HivePost[]>('condenser_api.get_discussions_by_author_before_date', [
      author,
      null, // start_permlink
      new Date().toISOString(), // before_date
      limit
    ])
  }

  /**
   * Get trending snaps from peak.snaps containers
   */
  async getTrendingSnaps(limit: number = 20): Promise<HivePost[]> {
    try {
      // Get recent containers from peak.snaps
      const discussions = await this.call<HivePost[]>('condenser_api.get_discussions_by_blog', [
        {
          tag: 'peak.snaps',
          limit: Math.min(limit, 20), // Reasonable limit
        },
      ]);

      const allSnaps: HivePost[] = [];

      // Fetch snaps from each container
      for (const discussion of discussions) {
        try {
          const replies = await this.call<HivePost[]>('condenser_api.get_content_replies', [
            discussion.author,
            discussion.permlink,
          ]);

          allSnaps.push(...replies);
        } catch {
          console.warn('Failed to fetch replies for container:', discussion.permlink);
        }
      }

      // Sort by payout (trending) and take top results
      const trendingSnaps = allSnaps
        .sort((a, b) => this.calculatePayout(b) - this.calculatePayout(a))
        .slice(0, 50); // Limit to top 50 trending snaps

      return trendingSnaps;
    } catch (error) {
      console.error('Failed to fetch trending snaps:', error);
      throw error;
    }
  }

  /**
   * Calculate total payout for sorting
   */
  private calculatePayout(snap: HivePost): number {
    const pending = parseFloat(snap.pending_payout_value?.replace(' HBD', '') || '0');
    const total = parseFloat(snap.total_payout_value?.replace(' HBD', '') || '0');
    const curator = parseFloat(snap.curator_payout_value?.replace(' HBD', '') || '0');
    return pending + total + curator;
  }

  /**
   * Get account profile metadata
   */
  async getProfile(username: string): Promise<UserProfile> {
    const accounts = await this.getAccounts([username])
    
    if (!accounts || accounts.length === 0) {
      throw new Error(`Account @${username} not found`)
    }
    
    const account = accounts[0]
    let profile: HiveProfile = {}
    
    // Parse JSON metadata if it exists
    if (account.posting_json_metadata) {
      try {
        const metadata = JSON.parse(account.posting_json_metadata)
        profile = metadata.profile || {}
      } catch (e) {
        console.warn(`Failed to parse metadata for ${username}:`, e)
      }
    }
    
    return {
      username: account.name,
      displayName: profile.name || account.name,
      avatar: profile.profile_image || `https://images.hive.blog/u/${username}/avatar`,
      bio: profile.about || `Hive blockchain developer and contributor`,
      website: profile.website || '',
      location: profile.location || '',
      coverImage: profile.cover_image || '',
      account: account,
      profile: profile
    }
  }
}

// Create singleton instance
export const hiveApi = new HiveApiService()
export default hiveApi