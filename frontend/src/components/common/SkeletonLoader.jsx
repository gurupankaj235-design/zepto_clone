import React from 'react';

export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs animate-pulse flex flex-col justify-between h-[320px]">
      <div>
        <div className="w-full h-36 bg-slate-200 rounded-xl mb-3"></div>
        <div className="h-3 w-16 bg-slate-200 rounded mb-2"></div>
        <div className="h-4 w-3/4 bg-slate-200 rounded mb-2"></div>
        <div className="h-3 w-1/2 bg-slate-200 rounded"></div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
        <div className="h-5 w-16 bg-slate-200 rounded"></div>
        <div className="h-9 w-20 bg-slate-200 rounded-xl"></div>
      </div>
    </div>
  );
};

export const TableRowSkeleton = ({ cols = 5 }) => {
  return (
    <tr className="animate-pulse border-b border-slate-100">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-slate-200 rounded w-full"></div>
        </td>
      ))}
    </tr>
  );
};

export const StatCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 w-24 bg-slate-200 rounded"></div>
        <div className="w-10 h-10 rounded-xl bg-slate-200"></div>
      </div>
      <div className="h-8 w-20 bg-slate-200 rounded mb-2"></div>
      <div className="h-3 w-32 bg-slate-200 rounded"></div>
    </div>
  );
};
