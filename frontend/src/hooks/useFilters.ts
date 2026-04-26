import { useState, useCallback } from 'react';

export interface Filter {
  [key: string]: string | number | boolean | undefined;
}

interface UseFiltersReturn<T extends Filter> {
  filters: T;
  setFilter: (key: keyof T, value: T[keyof T]) => void;
  removeFilter: (key: keyof T) => void;
  clearFilters: () => void;
  hasFilters: boolean;
  activeFilters: Array<{ key: string; label: string; value: string }>;
}

export const useFilters = <T extends Filter>(
  initialFilters: T,
  filterLabels?: Record<keyof T, string>
): UseFiltersReturn<T> => {
  const [filters, setFilters] = useState<T>(initialFilters);

  const setFilter = useCallback((key: keyof T, value: T[keyof T]) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const removeFilter = useCallback((key: keyof T) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  const hasFilters = Object.keys(filters).some(
    (key) => filters[key] !== undefined && filters[key] !== ''
  );

  const activeFilters = Object.entries(filters)
    .filter(([_, value]) => value !== undefined && value !== '')
    .map(([key, value]) => ({
      key,
      label: filterLabels?.[key as keyof T] || key,
      value: String(value),
    }));

  return {
    filters,
    setFilter,
    removeFilter,
    clearFilters,
    hasFilters,
    activeFilters,
  };
};
