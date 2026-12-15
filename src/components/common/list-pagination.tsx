'use client'

import type { Route } from 'next'
import { useRouter, useSearchParams } from 'next/navigation'
import type { PaginationResult } from '@/lib/common/pagination'
import { createQueryString } from '@/lib/utils'
import { Field, FieldLabel } from '../ui/field'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '../ui/pagination'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50]

type BaseRoute = Exclude<
  Route,
  `${string}?${string}` | `${string}#${string}` | `${string}:${string}`
>

type ListPaginationProps = {
  pagination: PaginationResult
  basePath: BaseRoute
  pageSizeOptions?: number[]
}

/**
 * Shared pagination bar with page size selector and previous/next links.
 */
export function ListPagination({
  pagination,
  basePath,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
}: ListPaginationProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const prevPageHref: Route | null =
    pagination.page <= 1
      ? null
      : (`${basePath}?${createQueryString(searchParams, [
          { key: 'page', value: (pagination.page - 1).toString() },
        ])}` satisfies Route)

  const nextPageHref: Route | null =
    pagination.pageSize <= 0 ||
    pagination.total / pagination.pageSize <= pagination.page
      ? null
      : (`${basePath}?${createQueryString(searchParams, [
          { key: 'page', value: (pagination.page + 1).toString() },
        ])}` satisfies Route)

  return (
    <div className="flex flex-row justify-end gap-4 shrink-0">
      <Field orientation="horizontal" className="w-fit">
        <FieldLabel htmlFor="select-rows-per-page">Data per halaman</FieldLabel>
        <Select
          defaultValue="10"
          value={pagination.pageSize.toString()}
          onValueChange={(v) => {
            const newParams = createQueryString(searchParams, [
              { key: 'page', value: '1' },
              { key: 'pageSize', value: v },
            ])
            router.push(`${basePath}?${newParams}` satisfies Route)
          }}
        >
          <SelectTrigger className="w-20" id="select-rows-per-page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectGroup>
              {pageSizeOptions.map((option) => (
                <SelectItem key={option} value={option.toString()}>
                  {option}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href={prevPageHref} text="Sebelumnya" />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href={nextPageHref} text="Selanjutnya" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
