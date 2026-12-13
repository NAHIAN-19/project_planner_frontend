"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DataPaginationProps {
  page: number;
  count: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  /** Called on hover so the next page is cached before the click. */
  onPrefetch?: (page: number) => void;
}

/** Matches REST_FRAMEWORK.PAGE_SIZE = 10 unless told otherwise. */
export function DataPagination({ page, count, pageSize = 10, onPageChange, onPrefetch }: DataPaginationProps) {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  if (pages <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(count, page * pageSize);

  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3 text-sm">
      <p className="text-muted-foreground tabular-nums">
        {from}–{to} of {count}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Previous page"
          disabled={page <= 1}
          onMouseEnter={() => page > 1 && onPrefetch?.(page - 1)}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <span className="min-w-14 text-center tabular-nums text-muted-foreground">
          {page} / {pages}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Next page"
          disabled={page >= pages}
          onMouseEnter={() => page < pages && onPrefetch?.(page + 1)}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </nav>
  );
}
