import { useState, useEffect } from 'react'
import { PrivateKey } from '@hiveio/dhive'
import hiveApi from '../services/hiveApi'

interface GeneratedKeys {
  owner: { private: string; public: string }
  active: { private: string; public: string }
  posting: { private: string; public: string }
  memo: { private: string; public: string }
}

export default function AccountRequest() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: ''
  })
  const [generatedKeys, setGeneratedKeys] = useState<GeneratedKeys | null>(null)
  const [keysDownloaded, setKeysDownloaded] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [copySuccess, setCopySuccess] = useState(false)
  const [usernameError, setUsernameError] = useState('')
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const validateHiveUsername = (username: string): { isValid: boolean; error: string } => {
    if (!username) {
      return { isValid: false, error: '' }
    }
    
    if (username.length < 3) {
      return { isValid: false, error: 'Username must be at least 3 characters long' }
    }
    
    if (username.length > 16) {
      return { isValid: false, error: 'Username cannot be longer than 16 characters' }
    }
    
    // Only lowercase letters and numbers
    if (!/^[a-z0-9]+$/.test(username)) {
      return { isValid: false, error: 'Username can only contain lowercase letters and numbers' }
    }
    
    // Cannot start with a number
    if (/^[0-9]/.test(username)) {
      return { isValid: false, error: 'Username cannot start with a number' }
    }
    
    // Cannot end with a number (some prefer this rule, though not strictly enforced)
    // Commenting out as it's not a hard rule in Hive
    // if (/[0-9]$/.test(username)) {
    //   return { isValid: false, error: 'Username cannot end with a number' }
    // }
    
    // Check for reserved/invalid patterns
    const reservedPatterns = ['admin', 'administrator', 'root', 'system', 'hive', 'steemit', 'null', 'undefined']
    if (reservedPatterns.some(pattern => username.includes(pattern))) {
      return { isValid: false, error: 'Username contains reserved words' }
    }
    
    return { isValid: true, error: '' }
  }

  const checkUsernameAvailability = async (username: string): Promise<boolean> => {
    try {
      setIsCheckingAvailability(true)
      console.log(`🔍 Checking availability for: ${username} using centralized API service`)
      
      const result = await hiveApi.checkUsernameAvailability(username)
      
      console.log(`✅ Username "${username}" check result:`, result)
      
      return result.available
      
    } catch (error) {
      console.error('❌ Username availability check failed:', error)
      
      // On error, don't assume availability - show error state
      throw new Error(`Unable to check username availability: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsCheckingAvailability(false)
    }
  }

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '')
    
    // Limit to 16 characters
    if (value.length > 16) {
      value = value.substring(0, 16)
    }
    
    setFormData(prev => ({ ...prev, username: value }))
    
    // Reset availability state when username changes
    setIsUsernameAvailable(null)
    
    // Validate and set error
    const validation = validateHiveUsername(value)
    setUsernameError(validation.error)
    
    // Clear any general errors when user is typing
    if (error) {
      setError('')
    }
  }

  // Debounced availability check effect
  useEffect(() => {
    const validation = validateHiveUsername(formData.username)
    
    if (validation.isValid && formData.username.length >= 3 && !usernameError) {
      const timeoutId = setTimeout(async () => {
        try {
          console.log(`Checking availability for: ${formData.username}`)
          const available = await checkUsernameAvailability(formData.username)
          
          // Only update state if the username hasn't changed
          setIsUsernameAvailable(available)
          
          if (!available) {
            setUsernameError('Username is already taken')
          } else {
            // Clear any previous errors if username is available
            if (usernameError === 'Username is already taken') {
              setUsernameError('')
            }
          }
        } catch (error) {
          console.error('Availability check failed:', error)
          // On error, don't assume availability - show error state
          setIsUsernameAvailable(null)
          setUsernameError('Unable to check availability. Please try again.')
        }
      }, 500) // Wait 500ms after user stops typing
      
      return () => {
        clearTimeout(timeoutId)
        setIsCheckingAvailability(false)
      }
    } else {
      // Reset availability state for invalid usernames
      setIsUsernameAvailable(null)
      setIsCheckingAvailability(false)
    }
  }, [formData.username, usernameError])

  const generateKeys = () => {
    setIsGenerating(true)
    setError('')
    
    try {
      // Generate random master password
      const masterPassword = Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0')).join('')
      
      // Generate keys from master password
      const ownerKey = PrivateKey.fromSeed(masterPassword + 'owner')
      const activeKey = PrivateKey.fromSeed(masterPassword + 'active')
      const postingKey = PrivateKey.fromSeed(masterPassword + 'posting')
      const memoKey = PrivateKey.fromSeed(masterPassword + 'memo')
      
      const keys: GeneratedKeys = {
        owner: {
          private: ownerKey.toString(),
          public: ownerKey.createPublic().toString()
        },
        active: {
          private: activeKey.toString(),
          public: activeKey.createPublic().toString()
        },
        posting: {
          private: postingKey.toString(),
          public: postingKey.createPublic().toString()
        },
        memo: {
          private: memoKey.toString(),
          public: memoKey.createPublic().toString()
        }
      }
      
      setGeneratedKeys(keys)
    } catch (error) {
      console.error('Key generation failed:', error)
      setError('Failed to generate keys. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadKeys = () => {
    if (!generatedKeys) return
    
    const keysText = `HIVE ACCOUNT KEYS FOR: ${formData.username}
Generated on: ${new Date().toISOString()}

⚠️  IMPORTANT: Keep these keys safe and never share them with anyone!

OWNER PRIVATE KEY:
${generatedKeys.owner.private}

ACTIVE PRIVATE KEY:
${generatedKeys.active.private}

POSTING PRIVATE KEY:
${generatedKeys.posting.private}

MEMO PRIVATE KEY:
${generatedKeys.memo.private}

PUBLIC KEYS:
Owner Public:  ${generatedKeys.owner.public}
Active Public: ${generatedKeys.active.public}
Posting Public: ${generatedKeys.posting.public}
Memo Public:   ${generatedKeys.memo.public}

---
Generated by Snapie Account Creation
https://snapie.com
`
    
    const blob = new Blob([keysText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hive-keys-${formData.username}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    setKeysDownloaded(true)
  }

  const copyKeysToClipboard = async () => {
    if (!generatedKeys) return
    
    const keysText = `HIVE ACCOUNT KEYS FOR: ${formData.username}

⚠️  IMPORTANT: Keep these keys safe!

OWNER: ${generatedKeys.owner.private}
ACTIVE: ${generatedKeys.active.private}
POSTING: ${generatedKeys.posting.private}
MEMO: ${generatedKeys.memo.private}`
    
    try {
      await navigator.clipboard.writeText(keysText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000) // Reset after 2 seconds
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
      setError('Failed to copy keys to clipboard. Please use the download button instead.')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate username first
    const usernameValidation = validateHiveUsername(formData.username)
    if (!usernameValidation.isValid) {
      setError(`Invalid username: ${usernameValidation.error}`)
      return
    }
    
    // Check if username is available
    if (isUsernameAvailable === false) {
      setError('Cannot request an account with a username that is already taken.')
      return
    }
    
    if (isUsernameAvailable === null || isCheckingAvailability) {
      setError('Please wait while we check username availability.')
      return
    }
    
    if (!generatedKeys || !keysDownloaded) {
      setError('Please generate and download your keys first.')
      return
    }
    
    setIsSubmitting(true)
    setError('')
    
    try {
      // Prefer local serverless proxy to avoid CORS issues when hosted on Vercel
      const proxyEndpoint = '/api/faucet/request-account'
      const fallbackEndpoint = `${import.meta.env.VITE_API_BASE_URL}/faucet/request-account`

      const target = (await fetch(proxyEndpoint, { method: 'OPTIONS' }).then(r => r.ok).catch(() => false)) ? proxyEndpoint : fallbackEndpoint

      const response = await fetch(target, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          username: formData.username,
          publicKeys: {
            owner: generatedKeys.owner.public,
            active: generatedKeys.active.public,
            posting: generatedKeys.posting.public,
            memo: generatedKeys.memo.public
          }
        })
      })
      
      if (!response.ok) {
        const text = await response.text().catch(() => '')
        let errObj = { message: `HTTP ${response.status}` }
  try { errObj = JSON.parse(text) } catch { /* ignore */ }
        throw new Error(errObj.message || `HTTP error! status: ${response.status}`)
      }
      
      // Success - parse response to show the message if present
      const respData = await response.json().catch(() => ({}))
      console.log('Account request response:', respData)
      setIsSubmitted(true)
      
    } catch (error) {
      console.error('Account request failed:', error)
      setError(error instanceof Error ? error.message : 'Failed to submit account request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <section id="account" className="py-20 px-4 sm:px-6 lg:px-8 bg-twitter-white">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white rounded-xl p-8 shadow-lg">
            <div className="w-16 h-16 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl">✅</span>
            </div>
            <h2 className="text-2xl font-bold text-twitter-black mb-4">Account Request Submitted!</h2>
            <p className="text-twitter-dark-gray mb-6">
              We've sent a confirmation email to <strong>{formData.email}</strong>. 
              Click the link in the email to complete your Hive account creation process.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800 font-medium">
                🔑 Don't forget: Keep your downloaded keys safe! You'll need them to access your account.
              </p>
            </div>
            <p className="text-sm text-twitter-dark-gray">
              Don't see the email? Check your spam folder or contact support on{' '}
              <a href="https://discord.gg/CgJP7t7nWy" className="text-twitter-blue hover:text-twitter-dark-blue">Discord</a>.
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="account" className="py-20 px-4 sm:px-6 lg:px-8 bg-twitter-white">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-twitter-black mb-4">
            Request Your Hive Account
          </h2>
          <p className="text-xl text-twitter-dark-gray">
            Create your Hive account and start earning with Snapie
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-twitter-black mb-2">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-twitter-extra-light-gray rounded-lg focus:ring-2 focus:ring-twitter-blue focus:border-twitter-blue transition-colors duration-200"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-twitter-black mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-twitter-extra-light-gray rounded-lg focus:ring-2 focus:ring-twitter-blue focus:border-twitter-blue transition-colors duration-200"
                placeholder="Enter your email address"
              />
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-twitter-black mb-2">
                Desired Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleUsernameChange}
                required
                minLength={3}
                maxLength={16}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 transition-colors duration-200 ${
                  usernameError 
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                    : formData.username && validateHiveUsername(formData.username).isValid
                      ? 'border-green-300 focus:ring-green-500 focus:border-green-500'
                      : 'border-twitter-extra-light-gray focus:ring-twitter-blue focus:border-twitter-blue'
                }`}
                placeholder="Choose your username (e.g., alice, bobsmith, crypto123)"
              />
              
              {/* Username validation feedback */}
              <div className="mt-2 text-sm">
                {usernameError ? (
                  <p className="text-red-600 flex items-center">
                    <span className="mr-1">❌</span>
                    {usernameError}
                  </p>
                ) : formData.username && validateHiveUsername(formData.username).isValid ? (
                  <div>
                    {isCheckingAvailability ? (
                      <p className="text-blue-600 flex items-center">
                        <span className="mr-1 animate-spin">🔄</span>
                        Checking availability...
                      </p>
                    ) : isUsernameAvailable === true ? (
                      <p className="text-green-600 flex items-center">
                        <span className="mr-1">✅</span>
                        Username is available! ({formData.username.length}/16 characters)
                      </p>
                    ) : isUsernameAvailable === false ? (
                      <p className="text-red-600 flex items-center">
                        <span className="mr-1">❌</span>
                        Username is already taken
                      </p>
                    ) : (
                      <p className="text-blue-600 flex items-center">
                        <span className="mr-1">🔍</span>
                        Username format is valid ({formData.username.length}/16 characters)
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-twitter-dark-gray">
                    Username rules: 3-16 characters, lowercase letters and numbers only, cannot start with a number
                    {formData.username && (
                      <span className={`ml-2 ${
                        formData.username.length >= 3 && formData.username.length <= 16 
                          ? 'text-blue-600' 
                          : 'text-orange-600'
                      }`}>
                        ({formData.username.length}/16 characters)
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Key Generation Section */}
            <div className="border-t border-twitter-extra-light-gray pt-6">
              <h3 className="font-semibold text-twitter-black mb-4">🔑 Account Security Keys</h3>
              
              {!generatedKeys ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-blue-800 text-sm mb-3">
                    Before creating your account, you need to generate your security keys. These keys are your passwords for the Hive blockchain.
                  </p>
                  <button
                    type="button"
                    onClick={generateKeys}
                    disabled={isGenerating || !formData.username || !validateHiveUsername(formData.username).isValid || isUsernameAvailable === false || isCheckingAvailability}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      isGenerating || !formData.username || !validateHiveUsername(formData.username).isValid || isUsernameAvailable === false || isCheckingAvailability
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {isGenerating ? 'Generating Keys...' : 'Generate My Keys'}
                  </button>
                  {!formData.username ? (
                    <p className="text-xs text-gray-500 mt-2">Enter a valid username first</p>
                  ) : !validateHiveUsername(formData.username).isValid ? (
                    <p className="text-xs text-red-500 mt-2">Username must be valid to generate keys</p>
                  ) : isCheckingAvailability ? (
                    <p className="text-xs text-blue-500 mt-2">Checking if username is available...</p>
                  ) : isUsernameAvailable === false ? (
                    <p className="text-xs text-red-500 mt-2">Choose a different username - this one is taken</p>
                  ) : isUsernameAvailable === true ? (
                    <p className="text-xs text-green-500 mt-2">Username is available! Ready to generate keys.</p>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-green-800 text-sm font-medium mb-3">
                      ✅ Keys Generated Successfully!
                    </p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={downloadKeys}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        📥 Download Keys
                      </button>
                      <button
                        type="button"
                        onClick={copyKeysToClipboard}
                        className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                          copySuccess 
                            ? 'bg-green-600 text-white' 
                            : 'bg-gray-600 hover:bg-gray-700 text-white'
                        }`}
                      >
                        {copySuccess ? '✅ Copied!' : '📋 Copy Keys'}
                      </button>
                    </div>
                  </div>
                  
                  {keysDownloaded && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-green-800 text-sm">
                        ✅ Keys downloaded! You can now submit your account request.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-semibold text-red-800 mb-2">⚠️ Important Security Notice</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Your keys are generated locally and never sent to our servers</li>
                <li>• Keep your keys safe - they cannot be recovered if lost</li>
                <li>• Never share your private keys with anyone</li>
                <li>• Download and save your keys before submitting</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !generatedKeys || !keysDownloaded}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors duration-200 ${
                isSubmitting || !generatedKeys || !keysDownloaded
                  ? 'bg-twitter-light-gray text-twitter-dark-gray cursor-not-allowed'
                  : 'bg-twitter-blue hover:bg-twitter-dark-blue text-white'
              }`}
            >
              {isSubmitting ? 'Submitting Request...' : 
               !generatedKeys ? 'Generate Keys First' :
               !keysDownloaded ? 'Download Keys First' :
               'Submit Account Request'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-twitter-dark-gray">
              Already have a Hive account?{' '}
              <a href="#downloads" className="text-twitter-blue hover:text-twitter-dark-blue font-medium">
                Download the app directly
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}