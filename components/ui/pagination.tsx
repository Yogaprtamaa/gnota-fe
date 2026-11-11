// TODO(DEV-B): implementasikan Pagination (prev/next, nomor halaman, state disabled).
"use client";

export type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page }: PaginationProps) {
  return <nav aria-label="Pagination">{page}</nav>;
}
