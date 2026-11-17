import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Search,
  Phone,
  Mail,
  MapPin,
  Truck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { riderApi } from '../../api/riderApi';
import { TableRowSkeleton } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';

const AdminRiders = () => {
  const [riders, setRiders] = useState([]);
  const [assignedRiders, setAssignedRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [viewTab, setViewTab] = useState('all'); // 'all' or 'assigned'

  useEffect(() => {
    fetchRidersData();
  }, []);

  const fetchRidersData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [allList, assignedList] = await Promise.all([
        riderApi.getAllRiders(),
        riderApi.getAssignedRiders().catch(() => []),
      ]);
      setRiders(Array.isArray(allList) ? allList : []);
      setAssignedRiders(Array.isArray(assignedList) ? assignedList : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch riders');
    } finally {
      setLoading(false);
    }
  };

  const filteredRiders = (viewTab === 'all' ? riders : assignedRiders).filter((r) => {
    return (
      !search ||
      r.rider_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.city?.toLowerCase().includes(search.toLowerCase()) ||
      r.phone?.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Delivery Fleet (Riders)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage field delivery executives, coverage cities, and assignment activity
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-white p-1 rounded-2xl border border-slate-200/80 shadow-2xs self-start">
          <button
            onClick={() => setViewTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewTab === 'all' ? 'bg-[#3c006b] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Riders ({riders.length})
          </button>
          <button
            onClick={() => setViewTab('assigned')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewTab === 'assigned' ? 'bg-[#3c006b] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Assigned Active Deliveries ({assignedRiders.length})
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={fetchRidersData} className="underline text-xs font-bold">
            Retry
          </button>
        </div>
      )}

      {/* Search Input */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="relative w-full sm:w-96">
          <input
            type="text"
            placeholder="Search riders by name, phone, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="px-6 py-4">Rider ID</th>
                <th className="px-6 py-4">Full Name</th>
                <th className="px-6 py-4">Contact Phone</th>
                <th className="px-6 py-4">City / Region</th>
                <th className="px-6 py-4">Email</th>
                {viewTab === 'assigned' && <th className="px-6 py-4">Delivery Info</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRowSkeleton key={i} cols={viewTab === 'assigned' ? 6 : 5} />
                ))
              ) : filteredRiders.length === 0 ? (
                <tr>
                  <td colSpan={viewTab === 'assigned' ? 6 : 5} className="py-12">
                    <EmptyState
                      icon={UserCheck}
                      title="No riders found"
                      description="No riders match your search criteria."
                      actionText="Clear Search"
                      onAction={() => setSearch('')}
                    />
                  </td>
                </tr>
              ) : (
                filteredRiders.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-400">#{r.rider_id}</td>
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-purple-50 text-[#3c006b] flex items-center justify-center text-xs font-bold">
                        {r.rider_name?.charAt(0)}
                      </div>
                      <span>{r.rider_name}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-semibold">{r.phone}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg text-xs font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{r.city}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{r.email || '—'}</td>
                    {viewTab === 'assigned' && (
                      <td className="px-6 py-4">
                        <div className="text-xs">
                          <span className="font-bold text-[#3c006b]">Order #{r.order_id}</span>
                          <span className="text-slate-400 ml-1">({r.delivery_status})</span>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminRiders;
