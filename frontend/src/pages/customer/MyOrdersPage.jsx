import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  ArrowRight,
  ShoppingBag
} from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import { deliveryApi } from '../../api/deliveryApi';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, getOrderStatusBadge } from '../../utils/formatters';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';
import EmptyState from '../../components/common/EmptyState';

const MyOrdersPage = () => {
  const { user, isAdmin, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrdersData();
  }, [isAdmin, token]);

  const fetchOrdersData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isAdmin) {
        // Admin can fetch all orders and deliveries directly from backend
        const [ordersList, deliveriesList] = await Promise.all([
          orderApi.getAllOrders(),
          deliveryApi.getAllDeliveries().catch(() => []),
        ]);
        setOrders(Array.isArray(ordersList) ? ordersList : []);
        setDeliveries(Array.isArray(deliveriesList) ? deliveriesList : []);
      } else {
        // For customer users, load orders placed during checkout from localStorage
        // Note: The backend /orders endpoint requires @role_required("admin")
        const storedOrders = JSON.parse(localStorage.getItem('zepto_user_orders') || '[]');
        setOrders(storedOrders);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  // Find delivery information corresponding to order_id
  const getDeliveryInfo = (orderId) => {
    return deliveries.find((d) => d.order_id === orderId);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            {isAdmin ? 'All Customer Orders' : 'My Orders'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isAdmin
              ? 'Showing real-time order records from backend MySQL database'
              : 'Track your recent orders and delivery updates'}
          </p>
        </div>

        {isAdmin && (
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-[#3c006b] bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3.5 py-2 rounded-xl transition-colors shrink-0"
          >
            Open Admin Order Dispatcher →
          </Link>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchOrdersData}
            className="text-xs font-bold bg-rose-600 text-white px-3 py-1.5 rounded-lg"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs animate-pulse">
              <div className="flex justify-between mb-4">
                <div className="h-4 w-32 bg-slate-200 rounded"></div>
                <div className="h-5 w-20 bg-slate-200 rounded-full"></div>
              </div>
              <div className="h-6 w-48 bg-slate-200 rounded mb-2"></div>
              <div className="h-4 w-24 bg-slate-200 rounded"></div>
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description={
            isAdmin
              ? 'There are currently no orders in the backend database.'
              : 'You have not placed any orders yet. Start your grocery shopping now!'
          }
          actionText="Browse Products"
          onAction={() => (window.location.href = '/products')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusBadge = getOrderStatusBadge(order.order_status);
            const delivery = getDeliveryInfo(order.order_id);

            return (
              <div
                key={order.order_id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-xs hover:border-purple-200 transition-all space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm sm:text-base">
                      Order #{order.order_id}
                    </span>
                    <span className="text-slate-400 text-xs">• Customer #{order.cust_id}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusBadge.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`}></span>
                      <span>{statusBadge.label}</span>
                    </span>
                  </div>
                </div>

                {/* Body Details */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={getProductImage(order.product_id, order.product_name)}
                      alt={order.product_name}
                      onError={(e) => { e.target.src = getProductCdnImage(order.product_id, order.product_name); }}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-contain p-1.5 bg-white border border-slate-100 shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base">
                        {order.product_name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Quantity: <strong>{order.quantity}</strong> unit(s) • Product ID: #{order.product_id}
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs text-slate-400 block">Total Value</span>
                    <span className="text-lg sm:text-xl font-black text-slate-900">
                      {formatCurrency(order.order_val)}
                    </span>
                  </div>
                </div>

                {/* Delivery Information Tag if Assigned */}
                {delivery && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Truck className="w-4 h-4 text-[#ff3269]" />
                      <span>
                        Delivery Status:{' '}
                        <strong className="text-slate-900">{delivery.delivery_status}</strong>
                      </span>
                    </div>
                    <div className="text-slate-500">
                      Payment Status:{' '}
                      <strong className={delivery.payment_status === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}>
                        {delivery.payment_status}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
