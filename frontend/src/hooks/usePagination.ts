import { useState, useCallback } from 'react';

interface UsePaginationProps {
  initialPage?: number;
  initialPageSize?: number;
}

interface UsePaginationReturn {
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  resetPage: () => void;
  getOffset: () => number;
}

export const usePagination = ({
  initialPage = 0,
  initialPageSize = 10,
}: UsePaginationProps = {}): UsePaginationReturn => {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const nextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  const prevPage = useCallback(() => {
    setPage((prev) => Math.max(0, prev - 1));
  }, []);

  const resetPage = useCallback(() => {
    setPage(initialPage);
  }, [initialPage]);

  const getOffset = useCallback(() => {
    return page * pageSize;
  }, [page, pageSize]);

  const handleSetPageSize = useCallback((size: number) => {
    setPageSize(size);
    setPage(0); // Reset to first page when page size changes
  }, []);

  return {
    page,
    pageSize,
    setPage,
    setPageSize: handleSetPageSize,
    nextPage,
    prevPage,
    resetPage,
    getOffset,
  };
};
