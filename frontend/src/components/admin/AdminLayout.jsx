import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Truck,
  Users,
  UserCheck,
  ShieldCheck,
  LogOut,
  Store,
  Menu,
  X,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../api/client';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dbStatus, setDbStatus] = useState('checking');
  const navigate = useNavigate();

  useEffect(() => {
    checkDatabaseConnection();
  }, []);

  const checkDatabaseConnection = async () => {
    try {
      const res = await apiClient.get('/db_check');
      if (res.status === 200) {
        setDbStatus('connected');
      } else {
        setDbStatus('error');
      }
    } catch {
      setDbStatus('error');
    }
  };

  const navItems = [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Products', to: '/admin/products', icon: Package },
    { label: 'Inventory', to: '/admin/inventory', icon: Layers },
    { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
    { label: 'Deliveries', to: '/admin/deliveries', icon: Truck },
    { label: 'Riders', to: '/admin/riders', icon: UserCheck },
    { label: 'Customers', to: '/admin/customers', icon: Users },
    { label: 'User Accounts', to: '/admin/users', icon: ShieldCheck },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans text-slate-800">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[#1e0533] text-white shrink-0 border-r border-purple-950">
        {/* Brand Header */}
        <div className="p-6 border-b border-purple-900/50 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff3269] to-pink-500 flex items-center justify-center text-white shadow-md">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div>
              <span className="text-xl font-black text-white tracking-tight">zepto</span>
              <span className="block text-[10px] font-bold text-purple-300 uppercase tracking-widest leading-none">
                Admin Console
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#ff3269] text-white shadow-md shadow-pink-600/30'
                      : 'text-purple-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Database Status indicator */}
        <div className="p-4 mx-3 mb-4 rounded-2xl bg-purple-950/60 border border-purple-800/40 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-purple-300 font-medium">MySQL DB:</span>
            <div className="flex items-center gap-1.5 font-bold">
              {dbStatus === 'connected' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-emerald-400">Connected</span>
                </>
              ) : dbStatus === 'checking' ? (
                <span className="text-amber-300">Checking...</span>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                  <span className="text-rose-400">Error</span>
                </>
              )}
            </div>
          </div>
          <p className="text-[10px] text-purple-400">Flask + SQLAlchemy 2.0</p>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-purple-900/50 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-purple-200 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Customer Store</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-300 hover:text-rose-100 hover:bg-rose-950/40 rounded-xl transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#1e0533] text-white p-4 flex items-center justify-between sticky top-0 z-40 border-b border-purple-900">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#ff3269] flex items-center justify-center text-white">
            <Zap className="w-4 h-4 fill-white" />
          </div>
          <span className="text-lg font-black text-white">zepto admin</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg text-purple-200 hover:bg-white/10"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#1e0533] text-white px-4 py-3 border-b border-purple-900 space-y-1 z-30">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold ${
                    isActive ? 'bg-[#ff3269] text-white' : 'text-purple-200'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          <div className="pt-2 border-t border-purple-900 space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs text-purple-200"
            >
              <Store className="w-4 h-4" />
              <span>Customer Store</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-xs text-rose-300 w-full text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200/80 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight m-0">
              Operations & Control Hub
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Real-time Zepto store management</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-semibold text-slate-700">Live Backend API (Port 5000)</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#3c006b] text-white flex items-center justify-center text-xs font-bold">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 truncate max-w-[120px]">
                  {user?.email?.split('@')[0]}
                </p>
                <span className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">
                  Admin
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
