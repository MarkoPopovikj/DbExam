"use client"

import { Button } from "src/components/Button"
import { Skeleton } from "src/components/Skeleton"
import { useUserProfile } from "src/query/useUserProfile"
// 🔥 Added Dialog imports
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "src/components/Dialog"
import {
  RiUser3Line,
  RiUserAddLine,
  RiMessage3Line,
  RiTimeLine,
  RiUserUnfollowLine,
  RiForbidLine,
  RiAlertLine,
} from "@remixicon/react"
import { useMemo, useState } from "react" // 🔥 Added useState
import { useFriendshipMutations } from "src/query/useFriendshipMutations"
import { useBlockMutations } from "src/query/useUserBlockMutations"
import { useRouter } from "next/navigation" // 🔥 Using standard Next.js router

const getInitials = (name?: string | null) => {
  if (!name) return "??"
  return name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function PublicProfileCard({ username }: { username: string }) {
  const router = useRouter()
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false) // 🔥 State for Modal

  const { data: user, isLoading, error } = useUserProfile(username)

  const { sendRequest, acceptRequest, removeFriendship } =
    useFriendshipMutations(username)
  const { block } = useBlockMutations(username)

  const handleBlockConfirm = () => {
    if (!user) return
    block.mutate(user.id, {
      onSuccess: () => {
        setIsBlockModalOpen(false)
        router.back()
      },
    })
  }

  const displayName = useMemo(() => {
    return user?.display_name || user?.username || "Unknown User"
  }, [user])

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <div className="flex items-center gap-4">
          <RiUser3Line className="size-6 text-gray-500 dark:text-gray-400" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            This account doesn't exist or couldn't be loaded.
          </p>
        </div>
      </div>
    )
  }

  const renderActionButtons = () => {
    if (!user) return null

    return (
      <div className="flex flex-wrap items-center gap-2">
        {user.relationship === "friends" && (
          <>
            <Button
              className="gap-2 bg-primary-600 text-white hover:bg-primary-700"
              onClick={() => router.push(`/messages/${user.username}`)}
            >
              <RiMessage3Line className="size-4" /> Message
            </Button>
            <Button
              variant="secondary"
              className="gap-2"
              isLoading={removeFriendship.isPending}
              onClick={() =>
                user.friendship_id &&
                removeFriendship.mutate(user.friendship_id)
              }
            >
              <RiUserUnfollowLine className="size-4" /> Unfriend
            </Button>
          </>
        )}

        {user.relationship === "pending_sent" && (
          <Button
            variant="secondary"
            className="gap-2"
            isLoading={removeFriendship.isPending}
            onClick={() =>
              user.friendship_id && removeFriendship.mutate(user.friendship_id)
            }
          >
            <RiTimeLine className="size-4" /> Cancel Request
          </Button>
        )}

        {user.relationship === "pending_received" && (
          <>
            <Button
              className="gap-2 bg-primary-600 text-white hover:bg-primary-700"
              isLoading={acceptRequest.isPending}
              onClick={() =>
                user.friendship_id && acceptRequest.mutate(user.friendship_id)
              }
            >
              Accept Request
            </Button>
            <Button
              variant="secondary"
              isLoading={removeFriendship.isPending}
              onClick={() =>
                user.friendship_id &&
                removeFriendship.mutate(user.friendship_id)
              }
            >
              Decline
            </Button>
          </>
        )}

        {(user.relationship === "none" || !user.relationship) && (
          <Button
            className="gap-2 bg-primary-600 text-white hover:bg-primary-700"
            isLoading={sendRequest.isPending}
            onClick={() => sendRequest.mutate(user.id)}
          >
            <RiUserAddLine className="size-4" /> Add Friend
          </Button>
        )}

        <Button
          variant="secondary"
          className="gap-2 border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/20"
          onClick={() => setIsBlockModalOpen(true)} // 🔥 Opens Dialog
        >
          <RiForbidLine className="size-4" /> Block
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <div className="h-20 w-full bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-950" />

        <div className="px-5 pb-6">
          <div className="-mt-9 flex items-start gap-4">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={displayName}
                className="size-16 rounded-2xl border border-gray-200 object-cover shadow-sm dark:border-gray-800"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-2xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 shadow-sm dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200">
                {getInitials(displayName)}
              </div>
            )}

            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">
                    {displayName}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    @{user.username}
                  </p>
                </div>

                {renderActionButtons()}
              </div>

              <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50/50 p-3 dark:border-gray-800/50 dark:bg-gray-900/20">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  About
                </h3>
                <p className="text-sm text-gray-800 dark:text-gray-300">
                  {user.bio ? (
                    user.bio
                  ) : (
                    <span className="italic text-gray-400 dark:text-gray-500">
                      No bio provided yet.
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={isBlockModalOpen} onOpenChange={setIsBlockModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20">
              <RiAlertLine className="size-6 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle>Block @{user.username}?</DialogTitle>
            <DialogDescription>
              This will remove them from your friends and hide your profiles
              from each other. This action can be undone in your settings.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              variant="secondary"
              onClick={() => setIsBlockModalOpen(false)}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1 bg-red-600 text-white hover:bg-red-700 sm:flex-none"
              isLoading={block.isPending}
              onClick={handleBlockConfirm}
            >
              Block User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
