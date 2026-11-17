import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Clock, Award, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      {/* Feature Value Props */}
      <div className="border-b border-slate-800 py-10 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="flex items-center gap-4 justify-center md:justify-start">
              <div className="w-12 h-12 rounded-2xl bg-purple-900/40 border border-purple-700/50 flex items-center justify-center text-[#ff3269]">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-base">Superfast 10-Min Delivery</h4>
                <p className="text-xs text-slate-400 mt-0.5">Instant delivery from micro-warehouses near you</p>
              </div>
            </div>

            <div className="flex items-center gap-4 justify-center md:justify-start">
              <div className="w-12 h-12 rounded-2xl bg-purple-900/40 border border-purple-700/50 flex items-center justify-center text-emerald-400">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-base">Best Prices & Offers</h4>
                <p className="text-xs text-slate-400 mt-0.5">Direct farm & brand sourcing at unbeatable rates</p>
              </div>
            </div>

            <div className="flex items-center gap-4 justify-center md:justify-start">
              <div className="w-12 h-12 rounded-2xl bg-purple-900/40 border border-purple-700/50 flex items-center justify-center text-sky-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-base">100% Quality Guaranteed</h4>
                <p className="text-xs text-slate-400 mt-0.5">Strict quality audits and no-questions-asked refunds</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#3c006b] flex items-center justify-center text-[#ff3269]">
                <Zap className="w-5 h-5 fill-[#ff3269]" />
              </div>
              <span className="text-2xl font-black text-white">zepto</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              India's fastest grocery delivery service. Everything you need delivered in 10 minutes from your neighbourhood store.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-purple-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live in Delhi, Noida, Gurgaon & NCR
            </div>
          </div>

          {/* Categories */}
          <div>
            <h5 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Popular Categories</h5>
            <ul className="space-y-2 text-xs">
              <li><Link to="/products?category=Dairy" className="hover:text-white transition-colors">Dairy & Eggs</Link></li>
              <li><Link to="/products?category=Bakery" className="hover:text-white transition-colors">Bakery & Breads</Link></li>
              <li><Link to="/products?category=Fruits" className="hover:text-white transition-colors">Fresh Fruits</Link></li>
              <li><Link to="/products?category=Vegetables" className="hover:text-white transition-colors">Vegetables</Link></li>
              <li><Link to="/products?category=Staples" className="hover:text-white transition-colors">Atta, Rice & Dal</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Customer Service</h5>
            <ul className="space-y-2 text-xs">
              <li><Link to="/my-orders" className="hover:text-white transition-colors">Track Orders</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Account Login</Link></li>
              <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
            </ul>
          </div>

          {/* Admin & Security */}
          <div>
            <h5 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Operations</h5>
            <ul className="space-y-2 text-xs">
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
              <li><Link to="/admin/orders" className="hover:text-white transition-colors">Order Management</Link></li>
              <li><Link to="/admin/deliveries" className="hover:text-white transition-colors">Delivery Dispatch</Link></li>
              <li><Link to="/admin/inventory" className="hover:text-white transition-colors">Inventory Tracker</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 Zepto Clone. Built for production excellence.</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>using React, Vite & Tailwind CSS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
