interface HeroProps {
  onPreviewClick: () => void
}

export default function Hero({ onPreviewClick }: HeroProps) {
  return (
    <section className="relative bg-gradient-to-br from-twitter-white to-twitter-extra-light-gray py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-twitter-black mb-6">
            Share Moments,<br />
            <span className="text-twitter-blue">Earn Rewards</span>
          </h1>
          <p className="text-xl text-twitter-dark-gray mb-8 max-w-3xl mx-auto">
            Snapie brings social media to the blockchain. Share your moments, 
            connect with others, and earn cryptocurrency rewards for your content.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={onPreviewClick}
              className="bg-twitter-blue hover:bg-twitter-dark-blue text-white font-semibold py-3 px-8 rounded-full transition-colors duration-200"
            >
              Preview App
            </button>
            <a 
              href="#downloads" 
              className="text-twitter-blue hover:text-twitter-dark-blue font-semibold py-3 px-8 border border-twitter-blue hover:border-twitter-dark-blue rounded-full transition-colors duration-200"
            >
              Download Now
            </a>
          </div>
        </div>
        
        {/* Hero Image/Video Placeholder */}
        <div className="mt-16 relative">
          <div className="bg-gradient-to-r from-twitter-light-blue to-twitter-blue rounded-lg shadow-2xl p-8 h-96 flex items-center justify-center">
            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                📱
              </div>
              <p className="text-xl font-semibold">App Preview Coming Soon</p>
              <p className="text-twitter-white/80 mt-2">Interactive demo will be available here</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}