import React from 'react';
import { LucideIcon } from 'lucide-react';

interface QuickActionCardProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

const QuickActionCard: React.FC<QuickActionCardProps> = ({ icon: Icon, label, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-3 p-6 bg-white border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
    >
      <Icon size={24} className="text-gray-800 group-hover:text-blue-600 transition-colors" />
      <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700 transition-colors">
        {label}
      </span>
    </button>
  );
};

export default QuickActionCard;
