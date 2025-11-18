import React, { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllUserUrls } from '../api/user.api'
import { queryClient } from '../main'

const UserUrl = () => {
  const { data: urls, isLoading, isError, error } = useQuery({
    queryKey: ['userUrls'],
    queryFn: getAllUserUrls,
    refetchInterval: 30000,
    staleTime: 0,
  })
  
  const [copiedId, setCopiedId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  
  const handleCopy = (url, id) => {
    navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => {
      setCopiedId(null)
    }, 2000)
  }

  const handleRefresh = () => {
    queryClient.invalidateQueries({queryKey: ['userUrls']})
  }

  const handleEdit = (url) => {
    // Placeholder for edit functionality
    console.log('Edit URL:', url)
  }

  const handleDelete = (url) => {
    // Placeholder for delete functionality
    if (window.confirm('Are you sure you want to delete this URL?')) {
      console.log('Delete URL:', url)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently'
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'Recently'
      
      const now = new Date()
      const diffMs = now - date
      const diffSecs = Math.floor(diffMs / 1000)
      const diffMins = Math.floor(diffSecs / 60)
      const diffHours = Math.floor(diffMins / 60)
      const diffDays = Math.floor(diffHours / 24)

      if (diffSecs < 60) return `${diffSecs} ${diffSecs === 1 ? 'second' : 'seconds'} ago`
      if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`
      if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`
      if (diffDays < 30) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`
      return date.toLocaleDateString()
    } catch (e) {
      return 'Recently'
    }
  }

  const filteredUrls = useMemo(() => {
    if (!urls?.urls) return []
    const reversed = [...urls.urls].reverse()
    if (!searchQuery) return reversed
    return reversed.filter(url => 
      url.full_url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      url.short_url.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [urls, searchQuery])

  const paginatedUrls = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return filteredUrls.slice(start, end)
  }, [filteredUrls, currentPage, pageSize])

  const totalPages = Math.ceil(filteredUrls.length / pageSize)

  if (isLoading) {
    return (
      <div className="flex justify-center my-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#3B82F6]"></div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded my-4">
        Error loading your URLs: {error.message}
      </div>
    )
  }

  if (!urls?.urls || urls.urls.length === 0) {
    return (
      <div className="text-center text-[#9CA3AF] my-6 p-4 bg-[#F3F4F6] rounded-lg">
        <p className="text-lg font-medium">No URLs found</p>
        <p className="mt-1">You haven't created any shortened URLs yet.</p>
      </div>
    )
  }

  return (
    <div className="mt-12 space-y-6">
      <h2 className="text-3xl font-bold text-[#1E40AF]">
        Recent shortened links.
      </h2>
      
      <div className="flex items-center justify-between gap-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            setCurrentPage(1)
          }}
          placeholder="Search..."
          className="flex-1 px-4 py-2 bg-[#F3F4F6] border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] placeholder-[#9CA3AF]"
        />
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 rounded-lg bg-[#F3F4F6] text-[#1E40AF] hover:bg-[#E5E7EB] disabled:opacity-50 transition-colors"
          >
            ←
          </button>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 rounded-lg bg-[#F3F4F6] text-[#1E40AF] hover:bg-[#E5E7EB] disabled:opacity-50 transition-colors"
          >
            →
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg overflow-hidden border border-[#E5E7EB] overflow-x-auto">
        <table className="min-w-full divide-y divide-[#E5E7EB]">
          <thead className="bg-[#FAFAF9]">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#9CA3AF] uppercase tracking-wider">
                Original URL
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#9CA3AF] uppercase tracking-wider">
                Created at
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#9CA3AF] uppercase tracking-wider">
                Short link
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#9CA3AF] uppercase tracking-wider">
                Views
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-[#E5E7EB]">
            {paginatedUrls.map((url) => (
              <tr key={url._id} className="hover:bg-[#FAFAF9]">
                <td className="px-6 py-4 whitespace-nowrap">
                  <a 
                    href={url.full_url}
                    className="text-sm text-[#3B82F6] hover:text-[#2563EB] hover:underline truncate max-w-md block"
                    title={url.full_url}
                  >
                    {url.full_url}
                  </a>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-[#1E40AF]">
                    {formatDate(url.createdAt)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4 text-[#3B82F6]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/>
                    </svg>
                    <a 
                      href={`http://localhost:3000/${url.short_url}`}
                      className="text-sm text-[#3B82F6] hover:text-[#2563EB] hover:underline"
                    >
                      localhost:3000/{url.short_url}
                    </a>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#1E40AF]">{url.clicks || 0}</span>
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRefresh()
                        }}
                        className="p-1 text-[#9CA3AF] hover:text-[#1E40AF] transition-colors"
                        title="Refresh"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleCopy(`http://localhost:3000/${url.short_url}`, url._id)}
                        className={`p-1 transition-colors ${
                          copiedId === url._id ? 'text-green-500' : 'text-[#9CA3AF] hover:text-[#1E40AF]'
                        }`}
                        title="Copy"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleEdit(url)}
                        className="p-1 text-[#9CA3AF] hover:text-[#1E40AF] transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(url)}
                        className="p-1 text-[#9CA3AF] hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-center space-x-2">
        <button
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="px-3 py-1 rounded-lg bg-[#F3F4F6] text-[#1E40AF] hover:bg-[#E5E7EB] disabled:opacity-50 transition-colors"
        >
          ←
        </button>
        <span className="px-3 py-1 text-sm text-[#1E40AF]">
          Page {currentPage} of {totalPages || 1}
        </span>
        <button
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="px-3 py-1 rounded-lg bg-[#F3F4F6] text-[#1E40AF] hover:bg-[#E5E7EB] disabled:opacity-50 transition-colors"
        >
          →
        </button>
      </div>
    </div>
  )
}

export default UserUrl