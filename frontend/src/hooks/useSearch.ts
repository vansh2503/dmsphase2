import { useState, useCallback, useEffect } from 'react';
import { useDebounce } from './useDebounce';

interface UseSearchProps {
  initialValue?: string;
  debounceMs?: number;
  onSearch?: (value: string) => void;
}

interface UseSearchReturn {
  searchValue: string;
  debouncedValue: string;
  setSearchValue: (value: string) => void;
  clearSearch: () => void;
  isSearching: boolean;
}

export const useSearch = ({
  initialValue = '',
  debounceMs = 500,
  onSearch,
}: UseSearchProps = {}): UseSearchReturn => {
  const [searchValue, setSearchValue] = useState(initialValue);
  const debouncedValue = useDebounce(searchValue, debounceMs);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (searchValue !== debouncedValue) {
      setIsSearching(true);
    } else {
      setIsSearching(false);
    }
  }, [searchValue, debouncedValue]);

  useEffect(() => {
    if (onSearch && debouncedValue !== initialValue) {
      onSearch(debouncedValue);
    }
  }, [debouncedValue, onSearch, initialValue]);

  const clearSearch = useCallback(() => {
    setSearchValue('');
  }, []);

  return {
    searchValue,
    debouncedValue,
    setSearchValue,
    clearSearch,
    isSearching,
  };
};
