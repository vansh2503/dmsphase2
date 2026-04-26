import React from 'react';
import { ChevronDown } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  variant?: 'payment' | 'delivery' | 'lead' | 'testdrive' | 'booking' | 'car';
  showDropdown?: boolean;
  onClick?: () => void;
}

const statusColors = {
  // Payment statuses
  PENDING: 'bg-orange-100 text-orange-700 border-orange-200',
  PARTIAL: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  PAID: 'bg-green-100 text-green-700 border-green-200',
  REFUNDED: 'bg-gray-100 text-gray-700 border-gray-200',
  
  // Delivery statuses
  READY: 'bg-blue-100 text-blue-700 border-blue-200',
  DELIVERED: 'bg-green-100 text-green-700 border-green-200',
  
  // Lead statuses
  NEW: 'bg-blue-100 text-blue-700 border-blue-200',
  CONTACTED: 'bg-purple-100 text-purple-700 border-purple-200',
  QUALIFIED: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  NEGOTIATION: 'bg-orange-100 text-orange-700 border-orange-200',
  WON: 'bg-green-100 text-green-700 border-green-200',
  LOST: 'bg-red-100 text-red-700 border-red-200',
  
  // Test Drive statuses
  SCHEDULED: 'bg-blue-100 text-blue-700 border-blue-200',
  COMPLETED: 'bg-green-100 text-green-700 border-green-200',
  CANCELLED: 'bg-red-100 text-red-700 border-red-200',
  NO_SHOW: 'bg-gray-100 text-gray-700 border-gray-200',
  
  // Car statuses
  AVAILABLE: 'bg-green-100 text-green-700 border-green-200',
  SOLD: 'bg-gray-100 text-gray-700 border-gray-200',
  RESERVED: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  MAINTENANCE: 'bg-red-100 text-red-700 border-red-200',
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  showDropdown = false, 
  onClick 
}) => {
  const colorClass = statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-700 border-gray-200';
  
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${colorClass} ${
        onClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
      } transition-opacity`}
    >
      <span>{status.charAt(0) + status.slice(1).toLowerCase().replace('_', ' ')}</span>
      {showDropdown && <ChevronDown size={12} />}
    </button>
  );
};

export default StatusBadge;
