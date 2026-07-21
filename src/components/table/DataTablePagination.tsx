import { Button } from "@/components/Button"
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
} from "@remixicon/react"

interface DataTablePaginationProps {
  hasNext: boolean
  hasPrev: boolean
  onNext: () => void
  onPrev: () => void
}

export function DataTablePagination({
  hasNext,
  hasPrev,
  onNext,
  onPrev,
}: DataTablePaginationProps) {
  return (
    <div className="flex items-center justify-end">
      <div className="flex items-center gap-x-1.5">
        {/* Prev Page */}
        <Button
          variant="secondary"
          className="p-1.5"
          onClick={onPrev}
          disabled={!hasPrev}
        >
          <span className="sr-only">Претходна страница</span>
          <RiArrowLeftSLine className="size-4 shrink-0" aria-hidden="true" />
        </Button>

        {/* Next Page */}
        <Button
          variant="secondary"
          className="p-1.5"
          onClick={onNext}
          disabled={!hasNext}
        >
          <span className="sr-only">Следна страница</span>
          <RiArrowRightSLine className="size-4 shrink-0" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
