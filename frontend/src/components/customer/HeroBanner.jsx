import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Clock, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

const HeroBanner = () => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2c004d] via-[#3c006b] to-[#6a00a8] text-white p-6 sm:p-10 mb-8 shadow-xl shadow-purple-950/20">
      {/* Decorative background glow circles */}
      <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-pink-500/20 blur-3xl pointer-events-none"></div>
      <div className="absolute -left-16 -bottom-16 w-80 h-80 rounded-full bg-purple-500/30 blur-3xl pointer-events-none"></div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column Text */}
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-pink-300">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span>LIGHTNING FAST QUICK-COMMERCE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white m-0">
            Groceries delivered in{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff3269] to-pink-300">
              10 minutes
            </span>
          </h1>

          <p className="text-sm sm:text-base text-purple-100 max-w-xl font-normal leading-relaxed m-0">
            Farm-fresh dairy, vegetables, snacks, and daily household staples delivered right to your doorstep at true wholesale prices.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#ff3269] hover:bg-[#e62256] text-white font-bold text-sm transition-all duration-200 shadow-lg shadow-pink-600/30 active:scale-95 group"
            >
              <span>Explore All Products</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <div className="flex items-center gap-2 text-xs font-semibold px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-white backdrop-blur-xs">
              <span className="text-[#ff3269] font-black">PROMO:</span>
              <span>Use code <strong className="text-pink-300 tracking-wider">ZEPTO100</strong> for ₹100 off</span>
            </div>
          </div>
        </div>

        {/* Right Column Highlights / Mini Feature Cards */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/15 transition-all">
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-[#ff3269] flex items-center justify-center mb-2.5">
              <Zap className="w-5 h-5 fill-[#ff3269]" />
            </div>
            <div className="text-xl font-black text-white leading-none">10 Mins</div>
            <div className="text-xs text-purple-200 mt-1">Average delivery time</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/15 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-xl font-black text-white leading-none">100% Fresh</div>
            <div className="text-xs text-purple-200 mt-1">Quality inspection</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/15 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center mb-2.5">
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-xl font-black text-white leading-none">6 AM - 2 AM</div>
            <div className="text-xs text-purple-200 mt-1">Order round the clock</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:bg-white/15 transition-all">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center mb-2.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-xl font-black text-white leading-none">Free Delivery</div>
            <div className="text-xs text-purple-200 mt-1">On orders over ₹199</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
