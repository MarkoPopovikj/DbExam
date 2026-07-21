import { useEffect, useState } from "react"

interface UseSkeletonFadeOutOptions {
  isLoading: boolean
  fadeOutDuration?: number
}

/**
 * Custom hook for managing skeleton loading states with smooth fade-out animation.
 *
 * @param isLoading - Whether the data is currently loading
 * @param fadeOutDuration - Duration of the fade-out animation in milliseconds (default: 300ms)
 * @returns Object containing showSkeleton state and skeletonClassName for styling
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useQuery()
 * const { showSkeleton, skeletonClassName } = useSkeletonFadeOut({ isLoading })
 *
 * return (
 *   <TableBody>
 *     {showSkeleton ? (
 *       <TableRow className={skeletonClassName}>
 *         <TableCell><Skeleton className="h-4 w-full" /></TableCell>
 *       </TableRow>
 *     ) : (
 *       // Actual content
 *     )}
 *   </TableBody>
 * )
 * ```
 */
export function useSkeletonFadeOut({
  isLoading,
  fadeOutDuration = 250,
}: UseSkeletonFadeOutOptions) {
  const [showSkeleton, setShowSkeleton] = useState(isLoading)
  const [isFadingOut, setIsFadingOut] = useState(false)

  useEffect(() => {
    if (isLoading) {
      setShowSkeleton(true)
      setIsFadingOut(false)
    } else if (showSkeleton) {
      // Start fade out animation
      setIsFadingOut(true)

      // Hide skeleton after fade out completes
      const timer = setTimeout(() => {
        setShowSkeleton(false)
        setIsFadingOut(false)
      }, fadeOutDuration)

      return () => clearTimeout(timer)
    }
  }, [isLoading, showSkeleton, fadeOutDuration])

  return {
    showSkeleton,
    isFadingOut,
    skeletonClassName: isFadingOut
      ? "animate-skeletonFadeOut"
      : "animate-pulse",
  }
}
