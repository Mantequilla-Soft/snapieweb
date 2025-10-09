import { useState } from 'react'
import Hero from './components/Hero'
import TrendingSnaps from './components/TrendingSnaps'
import Downloads from './components/Downloads'
import Team from './components/Team'
import FAQ from './components/FAQ'
import AccountRequest from './components/AccountRequest'
import SnapPreviewModal from './components/SnapPreviewModal'
import logo from './assets/logo.png'

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white font-twitter">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm border-b border-twitter-extra-light-gray z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <img src={logo} alt="Snapie" className="h-8 w-auto" />
              <span className="ml-2 text-xl font-bold text-twitter-black">Snapie</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#downloads" className="text-twitter-dark-gray hover:text-twitter-blue transition-colors">Downloads</a>
              <a href="#team" className="text-twitter-dark-gray hover:text-twitter-blue transition-colors">Team</a>
              <a href="#faq" className="text-twitter-dark-gray hover:text-twitter-blue transition-colors">FAQ</a>
              <a href="#account" className="text-twitter-dark-gray hover:text-twitter-blue transition-colors">Get Started</a>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="text-twitter-blue hover:text-twitter-dark-blue transition-colors font-medium"
              >
                Preview Snaps
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-16">
        <Hero />
        <TrendingSnaps />
        <Downloads />
        <Team />
        <FAQ />
        <AccountRequest />
      </main>

      {/* Footer */}
      <footer className="bg-twitter-black text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">Snapie</h3>
              <p className="text-twitter-light-gray">
                Share moments, earn rewards on the Hive blockchain.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Links</h3>
              <ul className="space-y-2 text-twitter-light-gray">
                <li><a href="https://hive.io" className="hover:text-white transition-colors">Hive.io</a></li>
                <li><a href="https://peakd.com" className="hover:text-white transition-colors">PeakD</a></li>
                <li><a href="https://ecency.com" className="hover:text-white transition-colors">Ecency</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4">Development</h3>
              <ul className="space-y-2 text-twitter-light-gray">
                <li><a href="https://github.com/menobass/hivesnaps" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</a></li>
                <li><a href="https://github.com/menobass/hivesnaps" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Contributing</a></li>
                <li><a href="https://discord.gg/CgJP7t7nWy" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Discord</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-twitter-dark-gray mt-8 pt-8 text-center text-twitter-light-gray">
            <p>&copy; 2025 Snapie. Built with ❤️ for the Hive community.</p>
          </div>
        </div>
      </footer>

      {/* Snap Preview Modal */}
      <SnapPreviewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}

export default App
