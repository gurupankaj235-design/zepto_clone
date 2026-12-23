import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Truck,
  Eye,
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { TableRowSkeleton } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency, getOrderStatusBadge } from '../../utils/formatters';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Cancel order modal state
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // View order detail modal state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await orderApi.getAllOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCancel = (order) => {
    setOrderToCancel(order);
    setIsCancelDialogOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!orderToCancel) return;
    setIsCancelling(true);
    try {
      await orderApi.cancelOrder(orderToCancel.order_id);
      setIsCancelDialogOpen(false);
      setSuccessMessage(`Order #${orderToCancel.order_id} cancelled successfully! Inventory restored.`);
      fetchOrders();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to cancel order');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  const filteredOrders = orders.filter((ord) => {
    const matchesSearch =
      !search ||
      String(ord.order_id).includes(search) ||
      String(ord.cust_id).includes(search) ||
      ord.product_name?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' || ord.order_status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Order Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor incoming orders, customer details, and dispatch statuses
          </p>
        </div>

        <Link
          to="/admin/deliveries"
          className="flex items-center gap-2 px-5 py-2.5 bg-[#ff3269] hover:bg-[#e62256] text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md active:scale-95 shrink-0"
        >
          <Truck className="w-4 h-4" />
          <span>Dispatch & Delivery Hub</span>
        </Link>
      </div>

      {/* Success Banner */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={fetchOrders} className="underline text-xs font-bold">
            Retry
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search by Order #, Customer #, or Product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto justify-end">
          <span className="text-xs font-semibold text-slate-400 mr-1">Status:</span>
          {['All', 'Confirmed', 'Assigned', 'Delivered', 'Cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === status
                  ? 'bg-[#3c006b] text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">Qty</th>
                <th className="px-6 py-4">Total Amount</th>
                <th className="px-6 py-4">Order Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12">
                    <EmptyState
                      icon={ShoppingBag}
                      title="No orders found"
                      description="No orders match your filter criteria."
                      actionText="Reset Filters"
                      onAction={() => {
                        setSearch('');
                        setStatusFilter('All');
                      }}
                    />
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const badge = getOrderStatusBadge(ord.order_status);
                  const isCancelable = ord.order_status === 'Confirmed';

                  return (
                    <tr key={ord.order_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-black text-slate-900">#{ord.order_id}</td>
                      <td className="px-6 py-4 text-slate-600 font-medium">Cust #{ord.cust_id}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">
                        <div className="flex items-center gap-2.5 max-w-[200px]">
                          <img
                            src={getProductImage(ord.product_id, ord.product_name)}
                            alt={ord.product_name}
                            onError={(e) => { e.target.src = getProductCdnImage(ord.product_id, ord.product_name); }}
                            className="w-8 h-8 rounded-lg object-contain p-0.5 bg-white border border-slate-100 shrink-0"
                          />
                          <span className="truncate">{ord.product_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-semibold">{ord.quantity}</td>
                      <td className="px-6 py-4 font-black text-slate-900">
                        {formatCurrency(ord.order_val)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                          <span>{badge.label}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenDetail(ord)}
                            className="p-1.5 text-slate-500 hover:text-[#3c006b] hover:bg-purple-50 rounded-lg transition-colors"
                            title="View Order Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {isCancelable && (
                            <button
                              onClick={() => handleOpenCancel(ord)}
                              className="px-2.5 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors"
                              title="Cancel Order & Restore Inventory"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={selectedOrder ? `Order #${selectedOrder.order_id} Details` : 'Order Details'}
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase">Order Reference</span>
                <span className="text-xs font-bold text-[#3c006b]">#{selectedOrder.order_id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase">Customer ID</span>
                <span className="text-xs font-semibold text-slate-700">#{selectedOrder.cust_id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase">Order Status</span>
                <span className="text-xs font-bold text-emerald-600">{selectedOrder.order_status}</span>
              </div>
            </div>

            <div className="border border-slate-100 rounded-2xl p-4 space-y-3">
              <span className="text-xs text-slate-400 font-bold uppercase block">Product Details</span>
              <div className="flex items-center gap-3">
                <img
                  src={getProductImage(selectedOrder.product_id, selectedOrder.product_name)}
                  alt={selectedOrder.product_name}
                  onError={(e) => { e.target.src = getProductCdnImage(selectedOrder.product_id, selectedOrder.product_name); }}
                  className="w-12 h-12 rounded-xl object-contain p-1 bg-white border border-slate-100 shrink-0"
                />
                <div>
                  <p className="font-bold text-slate-800 text-sm">{selectedOrder.product_name}</p>
                  <p className="text-xs text-slate-500">Product ID: #{selectedOrder.product_id} • Qty: {selectedOrder.quantity} units</p>
                </div>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-100">
                <span>Total Order Value:</span>
                <span>{formatCurrency(selectedOrder.order_val)}</span>
              </div>
            </div>

            {selectedOrder.order_status === 'Confirmed' && (
              <div className="p-3 rounded-xl bg-purple-50 text-[#3c006b] text-xs flex items-center justify-between">
                <span>Order is ready for dispatch:</span>
                <Link
                  to="/admin/deliveries"
                  className="font-bold underline hover:text-[#52057b]"
                >
                  Assign Rider →
                </Link>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Cancel Order Confirm Dialog */}
      <ConfirmDialog
        isOpen={isCancelDialogOpen}
        onClose={() => setIsCancelDialogOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Order"
        message={`Are you sure you want to cancel Order #${orderToCancel?.order_id}? The reserved inventory of ${orderToCancel?.quantity} units will be restored.`}
        confirmText="Confirm Cancellation"
        isLoading={isCancelling}
      />
    </div>
  );
};

export default AdminOrders;
