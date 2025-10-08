import { useState, useEffect } from 'react'

interface SnapPreviewModalProps {
  isOpen: boolean
  onClose: () => void
}

interface MockSnap {
  id: string
  author: string
  content: string
  image?: string
  timestamp: string
  likes: number
  comments: number
}

export default function SnapPreviewModal({ isOpen, onClose }: SnapPreviewModalProps) {
  const [currentSnapIndex, setCurrentSnapIndex] = useState(0)

  // Mock snap data - this would come from the Hive blockchain in the real app
  const mockSnaps: MockSnap[] = [
    {
      id: '1',
      author: 'alice.hive',
      content: 'Beautiful sunset from my balcony! 🌅 The colors tonight are incredible. #sunset #photography',
      image: '/snap-placeholder-1.jpg',
      timestamp: '2 hours ago',
      likes: 42,
      comments: 8
    },
    {
      id: '2', 
      author: 'bob.creator',
      content: 'Just finished my latest digital art piece! What do you think? #digitalart #creative',
      image: '/snap-placeholder-2.jpg',
      timestamp: '4 hours ago',
      likes: 128,
      comments: 23
    },
    {
      id: '3',
      author: 'charlie.dev',
      content: 'Working on some new features for the Hive ecosystem. Exciting times ahead! 🚀 #hive #development',
      timestamp: '6 hours ago',
      likes: 89,
      comments: 15
    }
  ]

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const nextSnap = () => {
    setCurrentSnapIndex((prev) => (prev + 1) % mockSnaps.length)
  }

  const prevSnap = () => {
    setCurrentSnapIndex((prev) => (prev - 1 + mockSnaps.length) % mockSnaps.length)
  }

  if (!isOpen) return null

  const currentSnap = mockSnaps[currentSnapIndex]

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black/60 transition-opacity"
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-twitter-extra-light-gray">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-twitter-blue rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {currentSnap.author.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-twitter-black">{currentSnap.author}</h3>
                <p className="text-sm text-twitter-dark-gray">{currentSnap.timestamp}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-twitter-dark-gray hover:text-twitter-black text-xl"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="p-4">
            <p className="text-twitter-black mb-4">{currentSnap.content}</p>
            
            {currentSnap.image && (
              <div className="bg-twitter-extra-light-gray rounded-lg h-64 mb-4 flex items-center justify-center">
                <span className="text-twitter-dark-gray">📷 Image placeholder</span>
              </div>
            )}

            {/* Engagement */}
            <div className="flex items-center space-x-6 py-3 border-t border-twitter-extra-light-gray">
              <button className="flex items-center space-x-2 text-twitter-dark-gray hover:text-red-500 transition-colors">
                <span>❤️</span>
                <span className="text-sm">{currentSnap.likes}</span>
              </button>
              <button className="flex items-center space-x-2 text-twitter-dark-gray hover:text-twitter-blue transition-colors">
                <span>💬</span>
                <span className="text-sm">{currentSnap.comments}</span>
              </button>
              <button className="flex items-center space-x-2 text-twitter-dark-gray hover:text-twitter-blue transition-colors">
                <span>🔄</span>
                <span className="text-sm">Share</span>
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between p-4 bg-twitter-white rounded-b-xl">
            <button
              onClick={prevSnap}
              className="flex items-center space-x-2 text-twitter-blue hover:text-twitter-dark-blue transition-colors"
            >
              <span>←</span>
              <span className="text-sm">Previous</span>
            </button>
            
            <div className="flex space-x-2">
              {mockSnaps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSnapIndex(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentSnapIndex ? 'bg-twitter-blue' : 'bg-twitter-light-gray'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextSnap}
              className="flex items-center space-x-2 text-twitter-blue hover:text-twitter-dark-blue transition-colors"
            >
              <span className="text-sm">Next</span>
              <span>→</span>
            </button>
          </div>

          {/* Preview Notice */}
          <div className="bg-twitter-blue text-white text-center py-2 text-sm rounded-b-xl">
            📱 This is a preview - Download Snapie for the full experience!
          </div>
        </div>
      </div>
    </div>
  )
}