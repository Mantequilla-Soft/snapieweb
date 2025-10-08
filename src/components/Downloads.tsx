export default function Downloads() {
  return (
    <section id="downloads" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-twitter-black mb-4">
            Get Snapie
          </h2>
          <p className="text-xl text-twitter-dark-gray max-w-2xl mx-auto">
            Download the app and start sharing your moments on the Hive blockchain
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {/* App Store */}
          <div className="bg-twitter-white rounded-xl p-8 text-center hover:shadow-lg transition-shadow duration-200">
            <div className="w-16 h-16 bg-twitter-blue rounded-xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl text-white">🍎</span>
            </div>
            <h3 className="text-xl font-semibold text-twitter-black mb-2">iOS App</h3>
            <p className="text-twitter-dark-gray mb-6">Available on the App Store</p>
            <a 
              href="https://apps.apple.com/us/app/hive-snaps/id6748106413?platform=iphone" 
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full bg-twitter-black text-white font-semibold py-3 px-6 rounded-lg hover:bg-twitter-dark-gray transition-colors duration-200"
            >
              Download for iOS
            </a>
          </div>

          {/* Google Play */}
          <div className="bg-twitter-white rounded-xl p-8 text-center hover:shadow-lg transition-shadow duration-200">
            <div className="w-16 h-16 bg-twitter-blue rounded-xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl text-white">🤖</span>
            </div>
            <h3 className="text-xl font-semibold text-twitter-black mb-2">Android App</h3>
            <p className="text-twitter-dark-gray mb-6">Available on Google Play</p>
            <a 
              href="https://github.com/menobass/hivesnaps/tags" 
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full bg-twitter-black text-white font-semibold py-3 px-6 rounded-lg hover:bg-twitter-dark-gray transition-colors duration-200"
            >
              Download for Android
            </a>
          </div>

          {/* GitHub */}
          <div className="bg-twitter-white rounded-xl p-8 text-center hover:shadow-lg transition-shadow duration-200">
            <div className="w-16 h-16 bg-twitter-black rounded-xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl text-white">💻</span>
            </div>
            <h3 className="text-xl font-semibold text-twitter-black mb-2">Source Code</h3>
            <p className="text-twitter-dark-gray mb-6">View on GitHub</p>
            <a 
              href="https://github.com/menobass/hivesnaps" 
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full border-2 border-twitter-black text-twitter-black font-semibold py-3 px-6 rounded-lg hover:bg-twitter-black hover:text-white transition-colors duration-200"
            >
              View Repository
            </a>
          </div>
        </div>

        {/* Contributing Section */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-twitter-black mb-4">Want to Contribute?</h3>
          <p className="text-twitter-dark-gray mb-6 max-w-2xl mx-auto">
            Snapie is open source! Join our community of developers and help build the future of decentralized social media.
          </p>
          <a 
            href="https://github.com/menobass/hivesnaps" 
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-twitter-blue hover:text-twitter-dark-blue font-semibold transition-colors duration-200"
          >
            Learn how to contribute →
          </a>
        </div>
      </div>
    </section>
  )
}