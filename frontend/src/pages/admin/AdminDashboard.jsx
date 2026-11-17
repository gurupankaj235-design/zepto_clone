import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Package,
  ShoppingBag,
  Truck,
  Layers,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Plus,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import StatCard from '../../components/admin/StatCard';
import { StatCardSkeleton } from '../../components/common/SkeletonLoader';
import { productApi } from '../../api/productApi';
import { customerApi } from '../../api/customerApi';
import { orderApi } from '../../api/orderApi';
import { riderApi } from '../../api/riderApi';
import { inventoryApi } from '../../api/inventoryApi';
import { deliveryApi } from '../../api/deliveryApi';
import { formatCurrency, getOrderStatusBadge } from '../../utils/formatters';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRiders: 0,
    totalDeliveries: 0,
    totalStockUnits: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalRevenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [customers, products, orders, riders, inventory, deliveries] = await Promise.all([
        customerApi.getCustomers().catch(() => []),
        productApi.getProducts().catch(() => []),
        orderApi.getAllOrders().catch(() => []),
        riderApi.getAllRiders().catch(() => []),
        inventoryApi.getAllInventory().catch(() => []),
        deliveryApi.getAllDeliveries().catch(() => []),
      ]);

      const custList = Array.isArray(customers) ? customers : [];
      const prodList = Array.isArray(products) ? products : [];
      const ordList = Array.isArray(orders) ? orders : [];
      const riderList = Array.isArray(riders) ? riders : [];
      const invList = Array.isArray(inventory) ? inventory : [];
      const delList = Array.isArray(deliveries) ? deliveries : [];

      // Calculate stock stats
      let totalUnits = 0;
      let lowCount = 0;
      let outCount = 0;
      const lowItems = [];

      invList.forEach((inv) => {
        totalUnits += inv.quantity_in_stock;
        if (inv.quantity_in_stock === 0) {
          outCount += 1;
        } else if (inv.quantity_in_stock < 20) {
          lowCount += 1;
        }

        if (inv.quantity_in_stock < 20) {
          const matchProd = prodList.find((p) => p.product_id === inv.product_id);
          lowItems.push({
            product_id: inv.product_id,
            prod_name: matchProd?.prod_name || `Product #${inv.product_id}`,
            quantity: inv.quantity_in_stock,
          });
        }
      });

      // Calculate total order revenue from confirmed/delivered orders
      const revenue = ordList.reduce((acc, curr) => acc + (Number(curr.order_val) || 0), 0);

      setStats({
        totalCustomers: custList.length,
        totalProducts: prodList.length,
        totalOrders: ordList.length,
        totalRiders: riderList.length,
        totalDeliveries: delList.length,
        totalStockUnits: totalUnits,
        lowStockCount: lowCount,
        outOfStockCount: outCount,
        totalRevenue: revenue,
      });

      setRecentOrders(ordList.slice(-6).reverse());
      setLowStockProducts(lowItems.slice(0, 5));
    } catch (err) {
      setError(err.message || 'Error fetching dashboard data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Refresh Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Zepto Store Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time live operational metrics connected to Flask & MySQL
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors shadow-2xs active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Stats</span>
          </button>

          <Link
            to="/admin/products"
            className="flex items-center gap-2 px-4 py-2.5 bg-[#3c006b] hover:bg-[#52057b] text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadDashboardData} className="underline text-xs font-bold">
            Retry
          </button>
        </div>
      )}

      {/* Stat Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(stats.totalRevenue)}
            subtitle="Gross value of placed orders"
            icon={TrendingUp}
            color="purple"
          />

          <StatCard
            title="Orders"
            value={stats.totalOrders}
            subtitle={`${stats.totalDeliveries} total deliveries assigned`}
            icon={ShoppingBag}
            color="pink"
          />

          <StatCard
            title="Products in Catalog"
            value={stats.totalProducts}
            subtitle={`${stats.totalStockUnits} items in inventory`}
            icon={Package}
            color="blue"
          />

          <StatCard
            title="Registered Customers"
            value={stats.totalCustomers}
            subtitle={`${stats.totalRiders} fleet delivery riders`}
            icon={Users}
            color="emerald"
          />
        </div>
      )}

      {/* Main Grid: Recent Orders & Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Customer Orders</h3>
              <p className="text-xs text-slate-400 mt-0.5">Latest transactions from backend</p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-[#ff3269] hover:underline flex items-center gap-1"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400">Loading orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No orders recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-3">Order</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Product</th>
                    <th className="pb-3">Qty</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.map((ord) => {
                    const badge = getOrderStatusBadge(ord.order_status);
                    return (
                      <tr key={ord.order_id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 font-bold text-slate-800">#{ord.order_id}</td>
                        <td className="py-3 text-slate-600">Cust #{ord.cust_id}</td>
                        <td className="py-3 font-semibold text-slate-800 max-w-[150px] truncate">
                          {ord.product_name}
                        </td>
                        <td className="py-3 text-slate-600">{ord.quantity}</td>
                        <td className="py-3 font-black text-slate-900">
                          {formatCurrency(ord.order_val)}
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${badge.bg}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                            <span>{badge.label}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stock Alert & Fleet Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Inventory Health Box */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Inventory Alerts</h3>
              </div>
              <Link to="/admin/inventory" className="text-[11px] font-bold text-[#3c006b] hover:underline">
                View All
              </Link>
            </div>

            <div className="space-y-2.5">
              {stats.outOfStockCount > 0 && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-between text-xs text-rose-700 font-semibold">
                  <span>Out of Stock Products</span>
                  <span className="font-bold bg-rose-200/80 px-2 py-0.5 rounded-full">
                    {stats.outOfStockCount}
                  </span>
                </div>
              )}

              {stats.lowStockCount > 0 && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-between text-xs text-amber-700 font-semibold">
                  <span>Low Stock (&lt; 20 units)</span>
                  <span className="font-bold bg-amber-200/80 px-2 py-0.5 rounded-full">
                    {stats.lowStockCount}
                  </span>
                </div>
              )}

              {stats.outOfStockCount === 0 && stats.lowStockCount === 0 && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>All inventory levels are healthy!</span>
                </div>
              )}
            </div>

            {lowStockProducts.length > 0 && (
              <div className="pt-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Action Needed on Items:
                </p>
                <div className="space-y-1.5 text-xs">
                  {lowStockProducts.map((p) => (
                    <div
                      key={p.product_id}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <span className="font-medium text-slate-800 truncate max-w-[150px]">
                        {p.prod_name}
                      </span>
                      <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        {p.quantity} left
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Operations Actions */}
          <div className="bg-gradient-to-br from-[#2b0048] to-[#450579] rounded-3xl p-6 text-white shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-white">Operations Shortcuts</h3>
            <p className="text-xs text-purple-200 leading-relaxed">
              Quickly manage the dispatch pipeline, update delivery states, and restock products.
            </p>
            <div className="space-y-2 pt-1">
              <Link
                to="/admin/deliveries"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
              >
                <span>Dispatch Rider / Orders</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/admin/inventory"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
              >
                <span>Restock Inventory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
