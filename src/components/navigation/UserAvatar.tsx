"use client"

import { useEffect, useState } from "react"

import { cx } from "@/lib/utils"

const getInitials = (name?: string | null) => {
  if (!name) return "?"

  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

type UserAvatarProps = {
  src?: string | null
  name?: string | null
  fallback?: string
  className?: string
  initialsClassName?: string
}

export function UserAvatar({
  src,
  name,
  fallback = "?",
  className,
  initialsClassName,
}: UserAvatarProps) {
  const [hasImageError, setHasImageError] = useState(false)

  useEffect(() => {
    setHasImageError(false)
  }, [src])

  const showImage = Boolean(src) && !hasImageError
  const initials = getInitials(name) || fallback

  return (
    <div
      className={cx(
        "shrink-0 overflow-hidden rounded-full border border-gray-200 dark:border-gray-800",
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          onError={() => setHasImageError(true)}
        />
      ) : (
        <div
          className={cx(
            "flex size-full items-center justify-center bg-gray-100 font-bold text-gray-500 dark:bg-gray-800",
            initialsClassName,
          )}
        >
          {fallback !== "?" && !name ? fallback : initials}
        </div>
      )}
    </div>
  )
}
