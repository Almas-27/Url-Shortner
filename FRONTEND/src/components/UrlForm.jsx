import React, { useState } from 'react'
import { createShortUrl } from '../api/shortUrl.api'
import { useSelector } from 'react-redux'
import { queryClient } from '../main'

const UrlForm = () => {
  
  const [url, setUrl] = useState("")
  const [shortUrl, setShortUrl] = useState()
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(null)
  const [customSlug, setCustomSlug] = useState("")
  const [showAdvanced, setShowAdvanced] = useState(false)
  const {isAuthenticated} = useSelector((state) => state.auth)

  const handleSubmit = async () => {
    if (!url) {
      setError("Please enter a URL");
      return;
    }
    try{
      const shortUrl = await createShortUrl(url, customSlug)
      setShortUrl(shortUrl)
      queryClient.invalidateQueries({queryKey: ['userUrls']})
      setError(null)
      setUrl("")
      setCustomSlug("")
    }catch(err){
      setError(err.message)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  return (
    <div className="space-y-6">
        <h1 className="text-4xl font-bold text-[#1E40AF] text-center mb-8">
          Cut your links shorter.
        </h1>
        
        <div className="flex items-center space-x-2 max-w-3xl mx-auto">
          <input
            type="url"
            id="url"
            value={url}
            onInput={(event)=>setUrl(event.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Paste your long URL"
            className="flex-1 px-6 py-4 text-lg bg-[#F3F4F6] border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] placeholder-[#9CA3AF]"
          />
          <button
            onClick={handleSubmit}
            type="submit"
            className="bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#1E40AF] p-4 rounded-lg transition-colors duration-200 flex items-center justify-center min-w-[50px]"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="max-w-3xl mx-auto p-4 bg-red-100 text-red-700 rounded-lg text-center">
            {error}
          </div>
        )}

        <div className="max-w-3xl mx-auto">
          <label className="flex items-center space-x-2 text-[#9CA3AF] cursor-pointer">
            <input
              type="checkbox"
              checked={showAdvanced}
              onChange={(e) => setShowAdvanced(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#3B82F6] focus:ring-[#3B82F6]"
            />
            <span>Show advanced options</span>
          </label>
        </div>

        {showAdvanced && isAuthenticated && (
          <div className="max-w-3xl mx-auto mt-4">
            <input
              type="text"
              id="customSlug"
              value={customSlug}
              onChange={(event) => setCustomSlug(event.target.value)}
              placeholder="Custom slug (optional)"
              className="w-full px-4 py-3 bg-[#F3F4F6] border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] placeholder-[#9CA3AF]"
            />
          </div>
        )}

        {shortUrl && (
          <div className="max-w-3xl mx-auto mt-6 p-4 bg-white rounded-lg border border-[#E5E7EB]">
            <div className="flex items-center justify-between">
              <div className="flex-1 mr-4">
                <p className="text-sm text-[#9CA3AF] mb-1">Your shortened URL:</p>
                <a 
                  href={shortUrl}
                  className="text-[#3B82F6] hover:text-[#2563EB] hover:underline font-medium break-all"
                >
                  {shortUrl}
                </a>
              </div>
              <button
                onClick={handleCopy}
                className={`px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2 ${
                  copied 
                    ? 'bg-green-500 text-white' 
                    : 'bg-[#F3F4F6] text-[#1E40AF] hover:bg-[#E5E7EB]'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
  )
}

export default UrlForm