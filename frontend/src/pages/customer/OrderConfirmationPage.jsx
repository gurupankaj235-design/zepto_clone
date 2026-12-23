import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import {
  CheckCircle2,
  Zap,
  Package,
  Clock,
  ArrowRight,
  Truck,
  MapPin,
  Calendar,
  Sparkles
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';

const OrderConfirmationPage = () => {
  const location = useLocation();
  const { orders = [], customer, totalAmount = 0 } = location.state || {};

  if (!orders || orders.length === 0) {
    return <Navigate to="/" replace />;
  }

  const primaryOrder = orders[0];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Success Hero Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm text-center mb-8">
        <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-500 border border-emerald-100 flex items-center justify-center mx-auto mb-5 shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-[#3c006b] text-xs font-bold mb-3">
          <Zap className="w-3.5 h-3.5 text-[#ff3269] fill-[#ff3269]" />
          <span>Arriving in 10 Minutes</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
          Order Placed Successfully!
        </h1>

        <p className="text-sm text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
          Thank you for ordering with Zepto. Our nearest dark store has confirmed your order and is packing it now.
        </p>

        {/* Order Reference Number */}
        <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600">
          <span className="font-medium">Order Reference ID:</span>
          <span className="font-bold text-[#3c006b] bg-white px-2.5 py-1 rounded-lg border border-slate-200">
            {orders.map((o) => `#${o.order_id}`).join(', ')}
          </span>
          <span className="text-slate-400">• Status:</span>
          <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
            Confirmed
          </span>
        </div>
      </div>

      {/* Delivery Progress Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm mb-8">
        <h3 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#ff3269]" />
          <span>Delivery Live Status</span>
        </h3>

        <div className="relative flex items-center justify-between">
          {/* Connector Line */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 z-0"></div>
          <div className="absolute top-1/2 left-0 w-1/4 h-1 bg-emerald-500 -translate-y-1/2 z-0"></div>

          {/* Step 1: Confirmed */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold shadow-md shadow-emerald-500/30">
              ✓
            </div>
            <span className="text-[11px] font-bold text-slate-900 mt-2">Confirmed</span>
            <span className="text-[10px] text-emerald-600 font-semibold">Just now</span>
          </div>

          {/* Step 2: Packing */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-purple-100 text-[#3c006b] border-2 border-[#3c006b] flex items-center justify-center text-xs font-bold animate-pulse">
              2
            </div>
            <span className="text-[11px] font-bold text-slate-900 mt-2">Packing</span>
            <span className="text-[10px] text-slate-400">At dark store</span>
          </div>

          {/* Step 3: In Transit */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-xs font-bold">
              3
            </div>
            <span className="text-[11px] font-bold text-slate-400 mt-2">Out for Delivery</span>
            <span className="text-[10px] text-slate-400">Rider assigned</span>
          </div>

          {/* Step 4: Delivered */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-xs font-bold">
              4
            </div>
            <span className="text-[11px] font-bold text-slate-400 mt-2">Delivered</span>
            <span className="text-[10px] text-slate-400">At door</span>
          </div>
        </div>
      </div>

      {/* Order Items Breakdown */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm mb-8 space-y-4">
        <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
          Items Ordered ({orders.length})
        </h3>

        <div className="divide-y divide-slate-100">
          {orders.map((ord) => (
            <div key={ord.order_id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <img
                  src={getProductImage(ord.product_id, ord.product_name)}
                  alt={ord.product_name}
                  onError={(e) => { e.target.src = getProductCdnImage(ord.product_id, ord.product_name); }}
                  className="w-10 h-10 rounded-xl object-contain p-1 bg-white border border-slate-100 shrink-0"
                />
                <div>
                  <p className="font-bold text-slate-800 text-sm">{ord.product_name}</p>
                  <p className="text-slate-400">Quantity: {ord.quantity} unit(s)</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-slate-900 text-sm">{formatCurrency(ord.order_val)}</p>
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                  {ord.order_status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {customer && (
          <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
            <span className="font-bold text-slate-700 block">Deliver to:</span>
            <p className="text-slate-900 font-semibold">{customer.customer_name} • {customer.phone}</p>
            <p className="text-slate-500">{customer.city}</p>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
          <span className="text-sm font-bold text-slate-800">Total Paid / Payable</span>
          <span className="text-xl font-black text-slate-900">{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/my-orders"
          className="px-6 py-3.5 rounded-2xl bg-[#3c006b] hover:bg-[#52057b] text-white font-bold text-sm text-center shadow-md transition-all"
        >
          View Order History
        </Link>
        <Link
          to="/products"
          className="px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm text-center transition-all flex items-center justify-center gap-2"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
