import { Skeleton } from "../Skeleton"
import { useSkeletonFadeOut } from "@/hooks/useSkeletonFadeOut"
import { useMemo } from "react"

interface SidebarSkeletonProps {
  isLoading?: boolean
  skeletonClassName?: string
}

export function SidebarSkeleton({ isLoading = true, skeletonClassName }: SidebarSkeletonProps) {
  const { showSkeleton, skeletonClassName: defaultSkeletonClassName } = useSkeletonFadeOut({ isLoading })
  const groupLengths = useMemo(() => [2, 3, 2, 4], [])
  
  if (!showSkeleton) return null
  
  return (
    <div 
      className={`space-y-2 ${skeletonClassName || defaultSkeletonClassName}`}
      role="img"
      aria-label="Се вчитува навигациското мени"
      aria-live="polite"
    >
      {groupLengths.map((itemCount, groupIndex) => (
        <div key={groupIndex} className="space-y-2" role="group" aria-label={`Се вчитува навигациска група ${groupIndex + 1}`}>
          <div className="flex items-center gap-2 px-2">
            <Skeleton className="h-5 w-5 rounded" aria-hidden="true" />
            <Skeleton className="h-4 w-20" aria-hidden="true" />
            <Skeleton className="ml-auto h-4 w-4 rounded" aria-hidden="true" />
          </div>
          
          <div className="space-y-1 pl-6" role="list" aria-label={`Се вчитуваат ставки од менито ${itemCount}`}>
            {Array.from({ length: itemCount }).map((_, itemIndex) => (
              <div key={itemIndex} className="flex items-center gap-2 px-2 py-1" role="listitem">
                <Skeleton className="h-4 w-4 rounded" aria-hidden="true" />
                <Skeleton className="h-4 w-24" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function MobileSidebarSkeleton({ isLoading = true, skeletonClassName }: SidebarSkeletonProps) {
  const { showSkeleton, skeletonClassName: defaultSkeletonClassName } = useSkeletonFadeOut({ isLoading })
  
  if (!showSkeleton) return null
  
  return (
    <div 
      className={`lg:hidden ${skeletonClassName || defaultSkeletonClassName}`}
      role="img"
      aria-label="Се вчитува мобилното навигациско заглавие"
      aria-live="polite"
    >
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-950">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full" aria-hidden="true" />
          <Skeleton className="h-5 w-24" aria-hidden="true" />
        </div>
        <Skeleton className="h-8 w-8 rounded" aria-hidden="true" />
      </div>
    </div>
  )
}
