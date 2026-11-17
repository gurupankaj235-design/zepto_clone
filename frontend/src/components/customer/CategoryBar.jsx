import React from 'react';
import {
  ShoppingBag,
  Milk,
  Apple,
  Carrot,
  Wheat,
  Cookie,
  Coffee,
  Sparkles,
  Croissant
} from 'lucide-react';

const categoryData = [
  { name: 'All', icon: ShoppingBag, color: 'text-purple-600 bg-purple-50' },
  { name: 'Dairy', icon: Milk, color: 'text-blue-600 bg-blue-50' },
  { name: 'Bakery', icon: Croissant, color: 'text-amber-600 bg-amber-50' },
  { name: 'Fruits', icon: Apple, color: 'text-rose-600 bg-rose-50' },
  { name: 'Vegetables', icon: Carrot, color: 'text-emerald-600 bg-emerald-50' },
  { name: 'Staples', icon: Wheat, color: 'text-yellow-700 bg-yellow-50' },
  { name: 'Snacks', icon: Cookie, color: 'text-orange-600 bg-orange-50' },
  { name: 'Beverages', icon: Coffee, color: 'text-cyan-600 bg-cyan-50' },
  { name: 'Household', icon: Sparkles, color: 'text-indigo-600 bg-indigo-50' },
];

const CategoryBar = ({ selectedCategory = 'All', onSelectCategory }) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Explore Categories
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Explore by fresh departments</p>
        </div>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
        {categoryData.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.name;

          return (
            <button
              key={cat.name}
              onClick={() => onSelectCategory(cat.name)}
              className={`shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 border ${
                isSelected
                  ? 'bg-[#3c006b] text-white border-[#3c006b] shadow-md shadow-purple-900/20 scale-[1.02]'
                  : 'bg-white text-slate-700 border-slate-200/80 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                  isSelected ? 'bg-white/20 text-white' : cat.color
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryBar;
