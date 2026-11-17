import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Zap,
  ShoppingBag,
  Search,
  User,
  LogOut,
  MapPin,
  ChevronDown,
  ShieldCheck,
  Package,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';

const Navbar = ({ searchQuery, setSearchQuery }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItemsCount, itemsSubtotal } = useCart();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Delhi');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/' && location.pathname !== '/products') {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    setShowUserMenu(false);
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top Banner */}
      <div className="bg-[#3c006b] text-white text-xs font-medium py-1.5 px-4 text-center flex items-center justify-center gap-2">
        <Zap className="w-3.5 h-3.5 text-[#ff3269] fill-[#ff3269]" />
        <span>Superfast 10-Minute Grocery Delivery across {selectedCity} & NCR</span>
        <span className="hidden sm:inline text-purple-200">| Free delivery on orders over ₹199</span>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-3 sm:gap-6">
          {/* Logo & Delivery Location */}
          <div className="flex items-center gap-4 sm:gap-6">
            <Link to="/" className="flex items-center gap-1.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#3c006b] to-[#6f00b3] flex items-center justify-center shadow-md shadow-purple-900/20 group-hover:scale-105 transition-transform">
                <Zap className="w-6 h-6 text-[#ff3269] fill-[#ff3269]" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tight text-[#3c006b] leading-none">
                  zepto
                </span>
                <span className="text-[10px] font-bold tracking-widest text-[#ff3269] uppercase mt-0.5">
                  10 Mins
                </span>
              </div>
            </Link>

            {/* Location Selector */}
            <div className="hidden lg:flex items-center gap-2 text-xs py-1.5 px-3 rounded-full bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer border border-slate-200/60">
              <MapPin className="w-4 h-4 text-[#ff3269]" />
              <div className="text-left">
                <div className="font-semibold text-slate-800 flex items-center gap-1">
                  Deliver to <span className="text-[#3c006b] font-bold">{selectedCity}</span>
                  <ChevronDown className="w-3 h-3 text-slate-500" />
                </div>
                <div className="text-slate-500 text-[11px] truncate max-w-[120px]">Connaught Place, 110001</div>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder='Search for "milk", "atta", "fruits", "chocolates"...'
                value={searchQuery || ''}
                onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                className="w-full bg-slate-100/90 text-slate-800 text-sm rounded-full pl-11 pr-4 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20 focus:border-[#3c006b] transition-all placeholder:text-slate-400"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            </form>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Admin Badge shortcut if Admin */}
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:flex items-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-lg bg-purple-50 text-[#3c006b] border border-purple-200 hover:bg-purple-100 transition-colors shadow-2xs"
              >
                <ShieldCheck className="w-4 h-4 text-[#3c006b]" />
                <span>Admin Console</span>
              </Link>
            )}

            {/* User Profile / Auth */}
            <div className="relative">
              {isAuthenticated ? (
                <div>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 py-1.5 px-3 rounded-full hover:bg-slate-100 border border-slate-200/80 transition-colors text-slate-700 text-sm font-medium"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#3c006b] text-white flex items-center justify-center text-xs font-bold">
                      {user?.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline max-w-[100px] truncate">{user?.email?.split('@')[0]}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Dropdown Menu */}
                  {showUserMenu && (
                    <div
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in"
                      onMouseLeave={() => setShowUserMenu(false)}
                    >
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                        <p className="text-sm font-semibold text-slate-800 truncate">{user?.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-[#3c006b]">
                          {user?.role}
                        </span>
                      </div>

                      <div className="py-1">
                        <Link
                          to="/my-orders"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Package className="w-4 h-4 text-slate-500" />
                          <span>My Orders</span>
                        </Link>

                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setShowUserMenu(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#3c006b] font-medium hover:bg-purple-50 transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#3c006b]" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors text-left font-medium"
                        >
                          <LogOut className="w-4 h-4 text-rose-500" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold py-2 px-3.5 sm:px-4 rounded-xl text-white bg-[#3c006b] hover:bg-[#52057b] transition-all shadow-sm shadow-purple-900/20 active:scale-95"
                >
                  <User className="w-4 h-4" />
                  <span>Login</span>
                </Link>
              )}
            </div>

            {/* Cart Button */}
            <Link
              to="/cart"
              className="flex items-center gap-2 sm:gap-3 py-2 px-3 sm:px-4 rounded-xl bg-[#ff3269] hover:bg-[#e62256] text-white font-semibold text-xs sm:text-sm transition-all shadow-sm shadow-pink-500/25 active:scale-95 group"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 transition-transform group-hover:scale-110" />
                {totalItemsCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#3c006b] text-white rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-white animate-fade-in">
                    {totalItemsCount}
                  </span>
                )}
              </div>
              <div className="hidden sm:flex flex-col items-start leading-none">
                <span className="text-[10px] text-pink-100 uppercase tracking-wider">My Cart</span>
                <span className="text-xs font-bold mt-0.5">
                  {totalItemsCount > 0 ? formatCurrency(itemsSubtotal) : '0 items'}
                </span>
              </div>
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="pb-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search groceries & essentials..."
              value={searchQuery || ''}
              onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 text-slate-800 text-sm rounded-full pl-10 pr-4 py-2 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </form>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 space-y-2 animate-fade-in">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              All Products
            </Link>
            <Link
              to="/my-orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              My Orders
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#3c006b] bg-purple-50"
              >
                Admin Console
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
