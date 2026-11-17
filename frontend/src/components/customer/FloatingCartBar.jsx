import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

const FloatingCartBar = () => {
  const { totalItemsCount, itemsSubtotal } = useCart();
  const location = useLocation();

  // Hide on cart, checkout, confirmation, and admin pages
  const hiddenRoutes = ['/cart', '/checkout', '/order-confirmation'];
  const isHidden = hiddenRoutes.some((route) => location.pathname.startsWith(route)) || location.pathname.startsWith('/admin');

  if (isHidden || totalItemsCount === 0) return null;

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 px-4 flex justify-center pointer-events-none animate-fade-in">
      <div className="pointer-events-auto max-w-lg w-full bg-[#3c006b] text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl shadow-purple-950/40 border border-purple-400/20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#ff3269] flex items-center justify-center text-white shrink-0 shadow-md">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-purple-200 font-medium">
              {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'} added
            </div>
            <div className="text-base sm:text-lg font-black text-white leading-tight">
              {formatCurrency(itemsSubtotal)}
            </div>
          </div>
        </div>

        <Link
          to="/cart"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff3269] hover:bg-[#e62256] text-white font-bold text-xs sm:text-sm transition-all duration-200 active:scale-95 shadow-md shadow-pink-600/30 group"
        >
          <span>View Cart</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export default FloatingCartBar;
