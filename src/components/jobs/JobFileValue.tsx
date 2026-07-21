"use client"

import { useState } from "react"
import {
  RiDownloadLine,
  RiExternalLinkLine,
  RiEyeLine,
  RiFile3Line,
  RiFilePdf2Line,
  RiImageLine,
} from "@remixicon/react"
import { Dialog, DialogContent, DialogTitle } from "@/components/Dialog"
import { cx } from "@/lib/utils"
import type { JobAttributeFilledValue } from "@/lib/api/types/Job"

const IMAGE_EXTS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".bmp",
  ".svg",
  ".avif",
]

function fileNameFromUrl(url: string): string | null {
  let path = url
  try {
    path = new URL(url).pathname
  } catch {
    path = url.split("?")[0]
  }
  const seg = decodeURIComponent(path.split("/").pop() ?? "")
  return seg || null
}

function isImage(value: JobAttributeFilledValue): boolean {
  if (value.document_type?.toUpperCase() === "IMG") return true
  const url = (value.file_url ?? "").split("?")[0].toLowerCase()
  return IMAGE_EXTS.some((ext) => url.endsWith(ext))
}

function isPdf(value: JobAttributeFilledValue): boolean {
  if (value.document_type?.toUpperCase() === "PDF") return true
  return (value.file_url ?? "").split("?")[0].toLowerCase().endsWith(".pdf")
}

interface Props {
  value: JobAttributeFilledValue | null
}

export function JobFileValue({ value }: Props) {
  const [previewOpen, setPreviewOpen] = useState(false)

  if (!value?.file_url) {
    return <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
  }

  const url = value.file_url
  const name = fileNameFromUrl(url) ?? value.document_type ?? "Датотека"
  const typeLabel = value.document_type ?? "Датотека"

  // Images: a clickable row (no inline preview) that opens the lightbox modal.
  if (isImage(value)) {
    return (
      <>
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="group flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-left transition-colors hover:border-gray-300 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-gray-700 dark:hover:bg-gray-800"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
            <RiImageLine className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-gray-900 dark:text-gray-50">
              {name}
            </span>
            <span className="block text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">
              {typeLabel}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-gray-400 transition-colors group-hover:text-gray-600 dark:group-hover:text-gray-300">
            <RiEyeLine className="size-4" />
            Прегледај
          </span>
        </button>

        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-4xl p-0">
            <DialogTitle className="flex items-center gap-2 border-b border-gray-200 px-4 py-3 text-sm dark:border-gray-800">
              <RiImageLine className="size-4 shrink-0 text-gray-400" />
              <span className="truncate">{name}</span>
            </DialogTitle>
            <div className="flex max-h-[70vh] items-center justify-center overflow-auto bg-gray-50 p-4 dark:bg-gray-950">
              <img
                src={url}
                alt={name}
                className="mx-auto max-h-[66vh] w-auto rounded-md object-contain"
              />
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-gray-200 px-4 py-3 dark:border-gray-800">
              <FileAction href={url} download icon={RiDownloadLine}>
                Преземи
              </FileAction>
              <FileAction href={url} icon={RiExternalLinkLine}>
                Отвори во нов таб
              </FileAction>
            </div>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  const FileIcon = isPdf(value) ? RiFilePdf2Line : RiFile3Line

  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/50">
      <div
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-md",
          isPdf(value)
            ? "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400"
            : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
        )}
      >
        <FileIcon className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="truncate text-sm font-medium text-gray-900 dark:text-gray-50"
          title={name}
        >
          {name}
        </p>
        <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">
          {typeLabel}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <IconLink href={url} download aria-label="Преземи">
          <RiDownloadLine className="size-4" />
        </IconLink>
        <IconLink href={url} aria-label="Отвори во нов таб">
          <RiExternalLinkLine className="size-4" />
        </IconLink>
      </div>
    </div>
  )
}

function IconLink({
  href,
  download,
  children,
  ...props
}: {
  href: string
  download?: boolean
  children: React.ReactNode
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download={download}
      className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
      {...props}
    >
      {children}
    </a>
  )
}

function FileAction({
  href,
  download,
  icon: Icon,
  children,
}: {
  href: string
  download?: boolean
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download={download}
      className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
    >
      <Icon className="size-4" />
      {children}
    </a>
  )
}
