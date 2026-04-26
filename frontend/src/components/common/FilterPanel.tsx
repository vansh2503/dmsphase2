import React from 'react';
import { Filter, X } from 'lucide-react';

export interface FilterOption {
  key: string;
  label: string;
  value: string;
}

interface FilterPanelProps {
  filters: FilterOption[];
  onRemoveFilter: (key: string) => void;
  onClearAll: () => void;
  className?: string;
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onRemoveFilter,
  onClearAll,
  className = '',
}) => {
  if (filters.length === 0) {
    return null;
  }

  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`}>
      <div className="flex items-center gap-1 text-sm text-gray-800">
        <Filter className="h-4 w-4" />
        <span className="font-medium">Filters:</span>
      </div>
      
      {filters.map((filter) => (
        <div
          key={filter.key}
          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
        >
          <span className="font-medium">{filter.label}:</span>
          <span>{filter.value}</span>
          <button
            type="button"
            onClick={() => onRemoveFilter(filter.key)}
            className="ml-1 hover:text-blue-900"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
      
      {filters.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-sm text-red-600 hover:text-red-700 font-medium"
        >
          Clear all
        </button>
      )}
    </div>
  );
};

export default FilterPanel;
