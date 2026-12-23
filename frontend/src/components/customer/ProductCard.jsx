import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Zap } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';
import { formatCurrency } from '../../utils/formatters';

const ProductCard = ({ product, availableStock }) => {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const [imageSrc, setImageSrc] = useState(() => getProductImage(product));
  const [hasFailedOnce, setHasFailedOnce] = useState(false);

  const cartItem = cartItems.find((item) => item.product_id === product.product_id);
  const currentQuantity = cartItem ? cartItem.quantity : 0;

  const isOutOfStock = availableStock !== undefined && availableStock !== null && availableStock <= 0;
  const isLowStock = availableStock !== undefined && availableStock !== null && availableStock > 0 && availableStock < 10;

  const handleImageError = () => {
    if (!hasFailedOnce) {
      setHasFailedOnce(true);
      // Fallback to official CDN image
      setImageSrc(getProductCdnImage(product));
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1, availableStock);
  };

  const handleIncrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (availableStock !== undefined && availableStock !== null && currentQuantity >= availableStock) {
      return;
    }
    updateQuantity(product.product_id, currentQuantity + 1, availableStock);
  };

  const handleDecrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product.product_id, currentQuantity - 1, availableStock);
  };

  return (
    <div className="group relative bg-white rounded-2xl p-3 sm:p-4 border border-slate-100 hover:border-purple-200 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
      {/* 10 Min Delivery Tag */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-white/95 backdrop-blur-xs text-[#3c006b] px-2 py-0.5 rounded-full text-[10px] font-bold shadow-2xs border border-purple-100">
        <Zap className="w-3 h-3 text-[#ff3269] fill-[#ff3269]" />
        <span>10 MINS</span>
      </div>

      {/* Stock warning pill if applicable */}
      {isOutOfStock ? (
        <div className="absolute top-3 right-3 z-10 bg-rose-50 text-rose-600 border border-rose-200 px-2 py-0.5 rounded-full text-[10px] font-bold">
          Out of Stock
        </div>
      ) : isLowStock ? (
        <div className="absolute top-3 right-3 z-10 bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full text-[10px] font-bold">
          Only {availableStock} left
        </div>
      ) : null}

      {/* Product Image Link */}
      <Link to={`/product/${product.product_id}`} className="block">
        <div className="relative w-full h-40 sm:h-44 rounded-xl overflow-hidden bg-white border border-slate-100/80 mb-3 flex items-center justify-center p-2.5">
          <img
            src={imageSrc}
            alt={product.prod_name}
            onError={handleImageError}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>

        {/* Product Details */}
        <div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            {product.category || 'General'}
          </span>
          <h3 className="text-sm font-bold text-slate-800 line-clamp-2 mt-0.5 group-hover:text-[#3c006b] transition-colors min-h-[40px]">
            {product.prod_name}
          </h3>
        </div>
      </Link>

      {/* Price and Add/Quantity Control */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-base sm:text-lg font-black text-slate-900 leading-none">
            {formatCurrency(product.price)}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5">MRP incl. taxes</span>
        </div>

        {/* Add Button or Quantity Selector */}
        {isOutOfStock ? (
          <button
            disabled
            className="px-3 py-1.5 bg-slate-100 text-slate-400 text-xs font-bold rounded-xl cursor-not-allowed uppercase"
          >
            Sold Out
          </button>
        ) : currentQuantity === 0 ? (
          <button
            onClick={handleAdd}
            className="px-4 py-1.5 sm:px-5 sm:py-2 bg-pink-50 hover:bg-[#ff3269] text-[#ff3269] hover:text-white border border-[#ff3269]/40 hover:border-[#ff3269] rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 active:scale-95 shadow-2xs hover:shadow-md hover:shadow-pink-500/20 uppercase cursor-pointer"
          >
            ADD
          </button>
        ) : (
          <div className="flex items-center bg-[#ff3269] text-white rounded-xl overflow-hidden shadow-xs">
            <button
              onClick={handleDecrement}
              className="p-1.5 sm:p-2 hover:bg-black/15 transition-colors active:scale-90 cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs sm:text-sm font-black min-w-[20px] text-center">
              {currentQuantity}
            </span>
            <button
              onClick={handleIncrement}
              disabled={availableStock !== undefined && availableStock !== null && currentQuantity >= availableStock}
              className="p-1.5 sm:p-2 hover:bg-black/15 transition-colors active:scale-90 disabled:opacity-40 cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
