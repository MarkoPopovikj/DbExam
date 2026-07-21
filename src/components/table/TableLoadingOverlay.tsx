interface TableLoadingOverlayProps {
  show: boolean
  opacity: number
}

export function TableLoadingOverlay({ show, opacity }: TableLoadingOverlayProps) {
  if (!show) return null

  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm transition-opacity duration-150 z-10"
      style={{ opacity: opacity / 100 }}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-primary-600 dark:border-gray-600 dark:border-t-primary-400"></div>
    </div>
  )
}

