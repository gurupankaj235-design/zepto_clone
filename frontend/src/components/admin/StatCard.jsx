import React from 'react';

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'purple',
  trend,
}) => {
  const colorMap = {
    purple: {
      bg: 'bg-purple-50',
      text: 'text-[#3c006b]',
      border: 'border-purple-100',
    },
    pink: {
      bg: 'bg-pink-50',
      text: 'text-[#ff3269]',
      border: 'border-pink-100',
    },
    emerald: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      border: 'border-emerald-100',
    },
    blue: {
      bg: 'bg-sky-50',
      text: 'text-sky-600',
      border: 'border-sky-100',
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      border: 'border-amber-100',
    },
  };

  const scheme = colorMap[color] || colorMap.purple;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`w-10 h-10 rounded-2xl ${scheme.bg} ${scheme.text} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none mb-1.5">
        {value}
      </div>

      {subtitle && <p className="text-xs text-slate-400 font-medium">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
