import { useEffect, useRef, useState } from "react"

interface UsePaginatedDataOptions<T> {
  data: T[]
  isLoading: boolean
  resetTriggers?: any[]
}

interface UsePaginatedDataReturn<T> {
  displayedData: T[]
  isFirstLoad: boolean
  isPaginating: boolean
  shouldShowSkeleton: boolean
  showOverlay: boolean
  overlayOpacity: number
}

export function usePaginatedData<T>({
  data,
  isLoading,
  resetTriggers = [],
}: UsePaginatedDataOptions<T>): UsePaginatedDataReturn<T> {
  const [displayedData, setDisplayedData] = useState<T[]>([])
  const [showOverlay, setShowOverlay] = useState(false)
  const [overlayOpacity, setOverlayOpacity] = useState(0)
  const hasLoadedData = useRef(false)
  const transitionTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)
  const overlayTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  // Update displayed data immediately when loading completes
  useEffect(() => {
    if (!isLoading && data.length > 0) {
      // Clear any existing timeout
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current)
      }

      // Update data immediately
      setDisplayedData(data)
    }
  }, [data, isLoading])

  // Track if we've loaded data before
  useEffect(() => {
    if (displayedData.length > 0) {
      hasLoadedData.current = true
    }
  }, [displayedData.length])

  // Reset on filter changes
  useEffect(() => {
    hasLoadedData.current = false
    setDisplayedData([])
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current)
    }
  }, resetTriggers)

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current)
      }
    }
  }, [])

  const isFirstLoad =
    !hasLoadedData.current &&
    isLoading &&
    displayedData.length === 0 &&
    data.length === 0
  const isPaginating = isLoading && displayedData.length > 0

  // Handle overlay fade in/out
  useEffect(() => {
    if (isPaginating) {
      // Show overlay and fade in
      setShowOverlay(true)
      // Use requestAnimationFrame to ensure DOM is ready before transition
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setOverlayOpacity(100)
        })
      })
      if (overlayTimeoutRef.current) {
        clearTimeout(overlayTimeoutRef.current)
      }
    } else {
      // Fade out overlay
      setOverlayOpacity(0)
      if (overlayTimeoutRef.current) {
        clearTimeout(overlayTimeoutRef.current)
      }
      // Remove from DOM after fade-out completes (150ms for faster animation)
      overlayTimeoutRef.current = setTimeout(() => {
        setShowOverlay(false)
      }, 150)
    }

    return () => {
      if (overlayTimeoutRef.current) {
        clearTimeout(overlayTimeoutRef.current)
      }
    }
  }, [isPaginating])

  // Cleanup overlay timeout on unmount
  useEffect(() => {
    return () => {
      if (overlayTimeoutRef.current) {
        clearTimeout(overlayTimeoutRef.current)
      }
    }
  }, [])

  return {
    displayedData,
    isFirstLoad,
    isPaginating,
    shouldShowSkeleton: isFirstLoad,
    showOverlay,
    overlayOpacity,
  }
}
