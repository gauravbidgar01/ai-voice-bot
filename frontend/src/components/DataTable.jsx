import React from 'react';

const DataTable = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="text-sm text-gray-500 italic">No records found.</div>;
  }

  const columns = Object.keys(data[0]);

  return (
    <div className="mt-4 max-w-full overflow-x-auto border border-[var(--border)] rounded-lg">
      <table className="w-full text-sm text-left">
        <thead className="text-xs uppercase bg-[var(--background)] border-b border-[var(--border)] text-[var(--primary)]">
          <tr>
            {columns.map(col => (
              <th key={col} className="px-4 py-3 whitespace-nowrap">{col.replace(/_/g, ' ')}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)]/50 transition-colors">
              {columns.map(col => (
                <td key={col} className="px-4 py-3 whitespace-nowrap">
                  {typeof row[col] === 'object' && row[col] !== null 
                    ? JSON.stringify(row[col]) 
                    : String(row[col])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
