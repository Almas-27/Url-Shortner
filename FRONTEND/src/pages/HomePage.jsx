import React from 'react'
import UrlForm from '../components/UrlForm'

const HomePage = () => {
  return (
    <div className="min-h-full bg-[#FAFAF9] flex flex-col items-center justify-center p-4 py-12">
      <div className="w-full max-w-4xl">
        <UrlForm/>
      </div>
    </div>
  )
}

export default HomePage