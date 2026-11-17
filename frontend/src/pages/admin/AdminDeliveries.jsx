import React, { useState, useEffect } from 'react';
import {
  Truck,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  DollarSign
} from 'lucide-react';
import { deliveryApi } from '../../api/deliveryApi';
import { riderApi } from '../../api/riderApi';
import { orderApi } from '../../api/orderApi';
import Modal from '../../components/common/Modal';
import { TableRowSkeleton } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import { getDeliveryStatusBadge, formatCurrency } from '../../utils/formatters';

const AdminDeliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [riders, setRiders] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Assign Rider Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedRiderId, setSelectedRiderId] = useState('');
  const [assignError, setAssignError] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  // Update Status Modal
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [currentDelivery, setCurrentDelivery] = useState(null);
  const [newStatus, setNewStatus] = useState('Picked Up');
  const [newPaymentStatus, setNewPaymentStatus] = useState('Paid');
  const [statusError, setStatusError] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [delList, riderList, ordList] = await Promise.all([
        deliveryApi.getAllDeliveries(),
        riderApi.getAllRiders().catch(() => []),
        orderApi.getAllOrders().catch(() => []),
      ]);

      setDeliveries(Array.isArray(delList) ? delList : []);
      setRiders(Array.isArray(riderList) ? riderList : []);
      setOrders(Array.isArray(ordList) ? ordList : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch delivery records');
    } finally {
      setLoading(false);
    }
  };

  // Find confirmed orders that don't have a rider assigned yet
  const unassignedConfirmedOrders = orders.filter((o) => {
    const isConfirmed = o.order_status === 'Confirmed';
    const isAlreadyAssigned = deliveries.some((d) => d.order_id === o.order_id);
    return isConfirmed && !isAlreadyAssigned;
  });

  const handleOpenAssignModal = (orderId = '') => {
    setSelectedOrderId(orderId ? String(orderId) : (unassignedConfirmedOrders[0]?.order_id ? String(unassignedConfirmedOrders[0].order_id) : ''));
    setSelectedRiderId(riders[0]?.rider_id ? String(riders[0].rider_id) : '');
    setAssignError('');
    setIsAssignModalOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setAssignError('');

    if (!selectedOrderId || !selectedRiderId) {
      setAssignError('Both order and rider must be selected');
      return;
    }

    setIsAssigning(true);
    try {
      await deliveryApi.assignRider({
        order_id: Number(selectedOrderId),
        rider_id: Number(selectedRiderId),
      });
      setSuccessMessage(`Rider successfully assigned to Order #${selectedOrderId}!`);
      setIsAssignModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setAssignError(err.message || 'Failed to assign rider');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleOpenStatusModal = (del) => {
    setCurrentDelivery(del);
    setNewStatus(del.delivery_status === 'Pending' ? 'Picked Up' : del.delivery_status === 'Picked Up' ? 'In Transit' : 'Delivered');
    setNewPaymentStatus(del.payment_status);
    setStatusError('');
    setIsStatusModalOpen(true);
  };

  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    setStatusError('');
    if (!currentDelivery) return;

    setIsUpdatingStatus(true);
    try {
      // Update delivery status
      if (newStatus !== currentDelivery.delivery_status) {
        await deliveryApi.updateStatus(currentDelivery.delivery_id, newStatus);
      }

      // Update payment status if changed
      if (newPaymentStatus !== currentDelivery.payment_status) {
        await deliveryApi.updatePaymentStatus(currentDelivery.delivery_id, newPaymentStatus);
      }

      setSuccessMessage(`Delivery #${currentDelivery.delivery_id} updated successfully!`);
      setIsStatusModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setStatusError(err.message || 'Failed to update delivery');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const filteredDeliveries = deliveries.filter((d) => {
    const matchesSearch =
      !search ||
      String(d.delivery_id).includes(search) ||
      String(d.order_id).includes(search) ||
      String(d.rider_id).includes(search);

    const matchesStatus =
      statusFilter === 'All' || d.delivery_status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Delivery & Dispatch Dispatcher
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Assign dark store riders to confirmed orders and track last-mile transit
          </p>
        </div>

        <button
          onClick={() => handleOpenAssignModal()}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#3c006b] hover:bg-[#52057b] text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Assign Rider to Order</span>
        </button>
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
          <button onClick={fetchData} className="underline text-xs font-bold">
            Retry
          </button>
        </div>
      )}

      {/* Pending Dispatch Alerts if any confirmed orders are waiting */}
      {unassignedConfirmedOrders.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">
                {unassignedConfirmedOrders.length} Confirmed {unassignedConfirmedOrders.length === 1 ? 'Order' : 'Orders'} Awaiting Rider Assignment
              </p>
              <p className="text-xs text-amber-700">
                Orders {unassignedConfirmedOrders.map((o) => `#${o.order_id}`).join(', ')} are packed and ready for dispatch.
              </p>
            </div>
          </div>
          <button
            onClick={() => handleOpenAssignModal(unassignedConfirmedOrders[0].order_id)}
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
          >
            Assign Now
          </button>
        </div>
      )}

      {/* Search and Status Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search by Delivery #, Order #, Rider #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto justify-end">
          <span className="text-xs font-semibold text-slate-400 mr-1">Status:</span>
          {['All', 'Pending', 'Picked Up', 'In Transit', 'Delivered'].map((status) => (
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

      {/* Deliveries Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="px-6 py-4">Delivery ID</th>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Rider Assigned</th>
                <th className="px-6 py-4">Customer ID</th>
                <th className="px-6 py-4">Delivery Status</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={7} />)
              ) : filteredDeliveries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12">
                    <EmptyState
                      icon={Truck}
                      title="No deliveries found"
                      description="No deliveries match your search or filter."
                      actionText="Reset Filter"
                      onAction={() => {
                        setSearch('');
                        setStatusFilter('All');
                      }}
                    />
                  </td>
                </tr>
              ) : (
                filteredDeliveries.map((del) => {
                  const badge = getDeliveryStatusBadge(del.delivery_status);
                  const rider = riders.find((r) => r.rider_id === del.rider_id);

                  return (
                    <tr key={del.delivery_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-black text-slate-900">#{del.delivery_id}</td>
                      <td className="px-6 py-4 font-bold text-[#3c006b]">Order #{del.order_id}</td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">
                          {rider ? rider.rider_name : `Rider #${del.rider_id}`}
                        </div>
                        {rider && <div className="text-[11px] text-slate-400">{rider.phone}</div>}
                      </td>
                      <td className="px-6 py-4 text-slate-600">Cust #{del.cust_id}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                          <span>{badge.label}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            del.payment_status === 'Paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {del.payment_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleOpenStatusModal(del)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-[#3c006b] hover:text-white text-slate-700 rounded-xl text-xs font-bold transition-all"
                        >
                          Update Status
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Rider Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign Rider to Order"
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          {assignError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{assignError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Confirmed Order *
            </label>
            <select
              required
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
            >
              {unassignedConfirmedOrders.length === 0 ? (
                <option value="">No unassigned confirmed orders available</option>
              ) : (
                unassignedConfirmedOrders.map((o) => (
                  <option key={o.order_id} value={o.order_id}>
                    Order #{o.order_id} - {o.product_name} (Cust #{o.cust_id} • {formatCurrency(o.order_val)})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Assign Rider *
            </label>
            <select
              required
              value={selectedRiderId}
              onChange={(e) => setSelectedRiderId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
            >
              {riders.map((r) => (
                <option key={r.rider_id} value={r.rider_id}>
                  {r.rider_name} - {r.city} ({r.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isAssigning || unassignedConfirmedOrders.length === 0}
              className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-[#3c006b] hover:bg-[#52057b] rounded-xl transition-all shadow-md disabled:opacity-50"
            >
              {isAssigning ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Delivery Status Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={currentDelivery ? `Update Delivery #${currentDelivery.delivery_id}` : 'Update Delivery'}
      >
        <form onSubmit={handleUpdateStatusSubmit} className="space-y-4">
          {statusError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{statusError}</span>
            </div>
          )}

          {currentDelivery && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Order ID:</span>
                <span className="font-bold text-slate-800">#{currentDelivery.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Customer ID:</span>
                <span className="font-semibold text-slate-800">#{currentDelivery.cust_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Status:</span>
                <span className="font-bold text-[#ff3269]">{currentDelivery.delivery_status}</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Next Delivery Status Stage *
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
            >
              <option value="Picked Up">Picked Up (At store)</option>
              <option value="In Transit">In Transit (On the way)</option>
              <option value="Delivered">Delivered (Completed)</option>
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              Note: Updating to "Delivered" will also mark Order #{currentDelivery?.order_id} as "Delivered".
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Payment Status
            </label>
            <select
              value={newPaymentStatus}
              onChange={(e) => setNewPaymentStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid (Only allowed when Delivered)</option>
            </select>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(false)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdatingStatus}
              className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-[#3c006b] hover:bg-[#52057b] rounded-xl transition-all shadow-md disabled:opacity-50"
            >
              {isUpdatingStatus ? 'Updating...' : 'Save Updates'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDeliveries;
