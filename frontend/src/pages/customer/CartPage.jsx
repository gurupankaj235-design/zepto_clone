import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Zap,
  Tag,
  Check,
  Sparkles
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';
import { formatCurrency } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';

const CartPage = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    itemsSubtotal,
    deliveryFee,
    handlingFee,
    finalTotal,
    totalItemsCount
  } = useCart();

  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const navigate = useNavigate();

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');

    const code = promoCode.trim().toUpperCase();
    if (code === 'ZEPTO100') {
      if (itemsSubtotal >= 200) {
        setDiscount(100);
        setPromoSuccess('₹100 discount applied successfully!');
      } else {
        setPromoError('Minimum order of ₹200 required for ZEPTO100.');
      }
    } else if (code === 'FREEDEL') {
      setDiscount(deliveryFee);
      setPromoSuccess('Free delivery applied!');
    } else {
      setPromoError('Invalid coupon code. Try ZEPTO100');
    }
  };

  const calculatedTotal = Math.max(0, finalTotal - discount);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added anything to your cart yet. Explore fresh groceries and daily essentials!"
          actionText="Start Shopping"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Shopping Cart
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'} in your basket
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {/* Delivery Promise Bar */}
          <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100 flex items-center justify-between text-xs font-bold text-[#3c006b]">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#ff3269] fill-[#ff3269]" />
              <span>Delivery in 10 minutes</span>
            </div>
            <span className="text-slate-500 font-medium">Shipment 1 of 1</span>
          </div>

          {/* Items Card */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm divide-y divide-slate-100">
            {cartItems.map((item) => {
              const imageUrl = getProductImage(item);
              const itemTotal = Number(item.price) * item.quantity;

              return (
                <div key={item.product_id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                  {/* Image */}
                  <Link to={`/product/${item.product_id}`} className="shrink-0">
                    <img
                      src={imageUrl}
                      alt={item.prod_name}
                      onError={(e) => {
                        e.target.src = getProductCdnImage(item);
                      }}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-contain p-1.5 bg-white border border-slate-100"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {item.category || 'Grocery'}
                    </span>
                    <Link
                      to={`/product/${item.product_id}`}
                      className="text-sm font-bold text-slate-800 hover:text-[#3c006b] transition-colors truncate block"
                    >
                      {item.prod_name}
                    </Link>
                    <div className="text-xs text-slate-500 mt-1">
                      {formatCurrency(item.price)} each
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center bg-slate-100 rounded-xl overflow-hidden text-slate-700">
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                      className="p-1.5 sm:p-2 hover:bg-slate-200 transition-colors"
                      title="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs sm:text-sm font-bold min-w-[20px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                      className="p-1.5 sm:p-2 hover:bg-slate-200 transition-colors"
                      title="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Item Total Price */}
                  <div className="text-right min-w-[70px]">
                    <div className="text-sm sm:text-base font-black text-slate-900">
                      {formatCurrency(itemTotal)}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="text-[11px] text-slate-400 hover:text-rose-500 transition-colors mt-0.5"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Delivery Note */}
          <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3 text-xs text-emerald-800">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <p>
              Free delivery unlocked on cart values above ₹199! No extra rush hour or surge fees.
            </p>
          </div>
        </div>

        {/* Order Summary Column */}
        <div className="lg:col-span-4 space-y-4">
          {/* Coupon / Promo Box */}
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-700 uppercase tracking-wider">
              <Tag className="w-4 h-4 text-[#ff3269]" />
              <span>Apply Coupon</span>
            </div>
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter coupon (e.g. ZEPTO100)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="flex-1 bg-slate-50 text-slate-800 text-xs font-semibold rounded-xl px-3 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20 uppercase"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#3c006b] hover:bg-[#52057b] text-white text-xs font-bold rounded-xl transition-colors shrink-0"
              >
                Apply
              </button>
            </form>
            {promoSuccess && (
              <p className="text-xs text-emerald-600 font-semibold mt-2 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>{promoSuccess}</span>
              </p>
            )}
            {promoError && (
              <p className="text-xs text-rose-500 font-semibold mt-2">{promoError}</p>
            )}
          </div>

          {/* Bill Summary */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 pb-3 border-b border-slate-100">
              Bill Details
            </h3>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-slate-900">{formatCurrency(itemsSubtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase">FREE</span>
                  ) : (
                    <span className="font-semibold text-slate-900">{formatCurrency(deliveryFee)}</span>
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Handling / Packaging Fee</span>
                <span className="font-semibold text-slate-900">{formatCurrency(handlingFee)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon Discount</span>
                  <span>- {formatCurrency(discount)}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-base font-bold text-slate-800">To Pay</span>
              <span className="text-2xl font-black text-slate-900">
                {formatCurrency(calculatedTotal)}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout', { state: { discount } })}
              className="w-full py-4 bg-[#ff3269] hover:bg-[#e62256] text-white font-bold text-sm rounded-2xl shadow-lg shadow-pink-600/30 transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 uppercase tracking-wide group"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
