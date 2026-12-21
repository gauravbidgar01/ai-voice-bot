import React from 'react';
import { Check, X } from 'lucide-react';

const ConfirmationCard = ({ tool, params, onConfirm, onCancel }) => {
  return (
    <div className="mt-4 p-4 border-2 border-yellow-500/50 bg-yellow-500/10 rounded-xl max-w-sm">
      <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
        ⚠️ Confirm Action
      </h3>
      <div className="text-sm space-y-2 mb-4">
        {Object.entries(params).map(([key, value]) => (
          <div key={key}>
            <span className="font-semibold uppercase text-xs text-[var(--primary)]">{key}:</span> 
            <span className="ml-2">{value}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <button 
          onClick={onCancel}
          className="flex-1 flex justify-center items-center gap-2 py-2 px-4 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          <X size={16} /> Cancel
        </button>
        <button 
          onClick={() => onConfirm(tool, params)}
          className="flex-1 flex justify-center items-center gap-2 py-2 px-4 rounded-lg bg-[var(--primary)] text-white hover:opacity-90 transition-opacity"
        >
          <Check size={16} /> Confirm
        </button>
      </div>
    </div>
  );
};

export default ConfirmationCard;
