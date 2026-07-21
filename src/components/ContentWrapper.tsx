import React from "react"

interface ContentWrapperProps {
  children: React.ReactNode
}

const ContentWrapper: React.FC<ContentWrapperProps> = ({ children }) => {
  return (
    <div className="mx-auto w-full max-w-screen-xl px-4 py-5 sm:px-6 sm:py-8 lg:px-12 lg:py-7">
      {children}
    </div>
  )
}

export default ContentWrapper
