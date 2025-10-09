import { useState, useEffect } from 'react'
import hiveApi from '../services/hiveApi'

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

interface SnapCardProps {
  snap: HivePost
  onClick?: () => void
}

interface MediaInfo {
  type: 'image' | 'video' | 'youtube'
  url: string
  youtubeId?: string
}

const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }
  
  return null
}

const extractHtmlVideos = (content: string): string[] => {
  const videoTagPattern = /<video[^>]+src=["']([^"']+)["']/gi
  const matches: string[] = []
  let match
  
  while ((match = videoTagPattern.exec(content)) !== null) {
    matches.push(match[1])
  }
  
  return matches
}

const extractDirectVideoUrls = (content: string): string[] => {
  const videoUrlPattern = /https?:\/\/[^\s<>"]+\.(?:mp4|webm|ogg|mov|avi|flv|wmv|m4v)/gi
  const matches = content.match(videoUrlPattern)
  return matches || []
}

const extractYouTubeUrls = (content: string): string[] => {
  const youtubePattern = /https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/gi
  const matches: string[] = []
  let match
  
  while ((match = youtubePattern.exec(content)) !== null) {
    matches.push(match[0])
  }
  
  return matches
}

const extractMarkdownImages = (content: string): string[] => {
  const markdownImagePattern = /!\[([^\]]*)\]\(([^)]+)\)/g
  const matches: string[] = []
  let match
  
  while ((match = markdownImagePattern.exec(content)) !== null) {
    matches.push(match[2])
  }
  
  return matches
}

const extractHtmlImages = (content: string): string[] => {
  const imgTagPattern = /<img[^>]+src=["']([^"']+)["']/gi
  const matches: string[] = []
  let match
  
  while ((match = imgTagPattern.exec(content)) !== null) {
    matches.push(match[1])
  }
  
  return matches
}

const extractPrimaryMedia = (body: string): MediaInfo | null => {
  const htmlVideos = extractHtmlVideos(body)
  if (htmlVideos.length > 0) {
    return { type: 'video', url: htmlVideos[0] }
  }
  
  const directVideos = extractDirectVideoUrls(body)
  if (directVideos.length > 0) {
    return { type: 'video', url: directVideos[0] }
  }
  
  const youtubeUrls = extractYouTubeUrls(body)
  if (youtubeUrls.length > 0) {
    const youtubeId = extractYouTubeId(youtubeUrls[0])
    if (youtubeId) {
      return { type: 'youtube', url: youtubeUrls[0], youtubeId }
    }
  }
  
  const markdownImages = extractMarkdownImages(body)
  if (markdownImages.length > 0) {
    return { type: 'image', url: markdownImages[0] }
  }
  
  const htmlImages = extractHtmlImages(body)
  if (htmlImages.length > 0) {
    return { type: 'image', url: htmlImages[0] }
  }
  
  return null
}

const stripMediaTags = (content: string): string => {
  let cleaned = content
  
  cleaned = cleaned.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '')
  cleaned = cleaned.replace(/<img[^>]*>/gi, '')
  cleaned = cleaned.replace(/<video[^>]*>.*?<\/video>/gi, '')
  cleaned = cleaned.replace(/https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/gi, '')
  cleaned = cleaned.replace(/https?:\/\/[^\s<>"]+\.(?:mp4|webm|ogg|mov|avi|flv|wmv|m4v)/gi, '')
  cleaned = cleaned.replace(/\s+/g, ' ').trim()
  
  return cleaned
}

const getPlainTextContent = (body: string): string => {
  const cleanedBody = stripMediaTags(body)
  
  let text = cleanedBody.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  text = text.replace(/^#+\s+/gm, '')
  text = text.replace(/(\*\*|__)(.*?)\1/g, '$2')
  text = text.replace(/(\*|_)(.*?)\1/g, '$2')
  text = text.replace(/<[^>]+>/g, '')
  text = text.replace(/\s+/g, ' ').trim()
  
  return text
}

const SnapCard = ({ snap, onClick }: SnapCardProps) => {
  const media = extractPrimaryMedia(snap.body)
  const textContent = getPlainTextContent(snap.body)
  const avatarUrl = `https://images.hive.blog/u/${snap.author}/avatar/original`
  
  const previewText = textContent.length > 200 
    ? textContent.substring(0, 200) + '...' 
    : textContent

  const date = new Date(snap.created)
  const formattedDate = date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  })

  // Calculate total payout
  const pendingPayout = parseFloat(snap.pending_payout_value?.split(' ')[0] || '0')
  const totalPayout = parseFloat(snap.total_payout_value?.split(' ')[0] || '0')
  const curatorPayout = parseFloat(snap.curator_payout_value?.split(' ')[0] || '0')
  const payout = pendingPayout > 0 ? pendingPayout : (totalPayout + curatorPayout)

  return (
    <div 
      className="bg-white rounded-lg border border-gray-200 p-4 hover:border-twitter-blue hover:shadow-md transition-all cursor-pointer break-inside-avoid mb-4"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <img 
            src={avatarUrl}
            alt={`@${snap.author}`}
            className="w-8 h-8 rounded-full object-cover bg-twitter-blue"
          />
          <div>
            <p className="font-bold text-sm">@{snap.author}</p>
            <p className="text-xs text-gray-500">{formattedDate}</p>
          </div>
        </div>
      </div>

      {media && (
        <div className="mb-3 rounded-lg overflow-hidden">
          {media.type === 'video' && (
            <video 
              src={media.url} 
              controls 
              className="w-full max-h-96 object-cover"
              preload="metadata"
            >
              Your browser does not support the video tag.
            </video>
          )}
          
          {media.type === 'youtube' && media.youtubeId && (
            <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={`https://www.youtube.com/embed/${media.youtubeId}`}
                title="YouTube video"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
          
          {media.type === 'image' && (
            <img 
              src={media.url} 
              alt="Snap content" 
              className="w-full max-h-96 object-cover"
              loading="lazy"
            />
          )}
        </div>
      )}

      {previewText && (
        <p className="text-gray-800 text-sm leading-relaxed mb-3">
          {previewText}
        </p>
      )}

      <div className="flex items-center gap-4 text-xs text-gray-500 pt-3 border-t border-gray-100">
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          {snap.net_votes || 0}
        </span>
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {snap.children || 0}
        </span>
        <span className="flex items-center gap-1 text-green-600 font-medium">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          ${payout.toFixed(2)}
        </span>
      </div>
    </div>
  )
}

const TrendingSnaps = () => {
  const [snaps, setSnaps] = useState<HivePost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSnaps = async () => {
      try {
        setLoading(true)
        setError(null)
        const trendingSnaps = await hiveApi.getTrendingSnaps(20)
        setSnaps(trendingSnaps)
      } catch (err) {
        console.error('Failed to fetch trending snaps:', err)
        setError('Failed to load trending snaps. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchSnaps()
  }, [])

  const handleSnapClick = (snap: HivePost) => {
    const snapUrl = `https://peakd.com/@${snap.author}/${snap.permlink}`
    window.open(snapUrl, '_blank', 'noopener,noreferrer')
  }

  if (loading) {
    return (
      <section id="trending" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Trending Snaps
            </h2>
            <p className="text-xl text-gray-600">
              Discover what's happening right now
            </p>
          </div>
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-twitter-blue"></div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section id="trending" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Trending Snaps
            </h2>
            <p className="text-xl text-gray-600">
              Discover what's happening right now
            </p>
          </div>
          <div className="text-center py-20">
            <p className="text-red-500">{error}</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="trending" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Trending Snaps
          </h2>
          <p className="text-xl text-gray-600">
            Discover what's happening right now
          </p>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-4 max-w-7xl mx-auto">
          {snaps.slice(0, 20).map((snap) => (
            <SnapCard 
              key={`${snap.author}-${snap.permlink}`} 
              snap={snap}
              onClick={() => handleSnapClick(snap)}
            />
          ))}
        </div>

        {snaps.length === 0 && (
          <div className="text-center py-10">
            <p className="text-gray-500">No snaps available at the moment.</p>
          </div>
        )}
      </div>
    </section>
  )
}

export default TrendingSnaps
