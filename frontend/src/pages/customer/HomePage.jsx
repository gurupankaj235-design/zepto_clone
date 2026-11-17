import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, ArrowRight, TrendingUp, Sparkles, AlertCircle } from 'lucide-react';
import HeroBanner from '../../components/customer/HeroBanner';
import CategoryBar from '../../components/customer/CategoryBar';
import ProductCard from '../../components/customer/ProductCard';
import { ProductCardSkeleton } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import { productApi } from '../../api/productApi';
import { inventoryApi } from '../../api/inventoryApi';
import { useAuth } from '../../context/AuthContext';

const HomePage = ({ searchQuery = '' }) => {
  const [products, setProducts] = useState([]);
  const [inventoryMap, setInventoryMap] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchProductsAndStock();
  }, [isAdmin]);

  const fetchProductsAndStock = async () => {
    setLoading(true);
    setError(null);
    try {
      const prodData = await productApi.getProducts();
      setProducts(Array.isArray(prodData) ? prodData : []);

      // If admin is logged in, we can also fetch stock levels to show exact inventory
      if (isAdmin) {
        try {
          const invList = await inventoryApi.getAllInventory();
          const stockMap = {};
          invList.forEach((inv) => {
            stockMap[inv.product_id] = inv.quantity_in_stock;
          });
          setInventoryMap(stockMap);
        } catch {
          // Inventory is admin only; public fallback works gracefully
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch products. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Filter products by selected category and search query
  const filteredProducts = products.filter((prod) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      (prod.category && prod.category.toLowerCase() === selectedCategory.toLowerCase());

    const matchesSearch =
      !searchQuery ||
      prod.prod_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.category?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Featured sections
  const trendingProducts = products.slice(0, 4);
  const dairyProducts = products.filter((p) => p.category?.toLowerCase() === 'dairy');
  const stapleProducts = products.filter((p) => p.category?.toLowerCase() === 'staples');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Hero Banner */}
      {!searchQuery && selectedCategory === 'All' && <HeroBanner />}

      {/* Category Pills Bar */}
      <CategoryBar
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Error state */}
      {error && (
        <div className="mb-8 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <button
            onClick={fetchProductsAndStock}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Search or Category Active State Title */}
      {(searchQuery || selectedCategory !== 'All') && (
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {searchQuery ? `Search Results for "${searchQuery}"` : `${selectedCategory} Essentials`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          {(searchQuery || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSelectedCategory('All');
              }}
              className="text-xs font-bold text-[#ff3269] hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5 mb-12">
          {Array.from({ length: 10 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            searchQuery
              ? `No items match "${searchQuery}". Try searching for another item like milk, atta, or bread.`
              : 'There are no products in this category at the moment.'
          }
          actionText="View All Products"
          onAction={() => setSelectedCategory('All')}
        />
      ) : (
        <>
          {/* Main Filtered Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5 mb-12">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.product_id}
                product={product}
                availableStock={inventoryMap[product.product_id]}
              />
            ))}
          </div>

          {/* Section: Daily Dairy & Breakfast (Only shown on default home view) */}
          {!searchQuery && selectedCategory === 'All' && dairyProducts.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">
                      Fresh Dairy & Breakfast
                    </h2>
                    <p className="text-xs text-slate-500">Pure milk, paneer, butter and farm eggs</p>
                  </div>
                </div>
                <Link
                  to="/products?category=Dairy"
                  className="flex items-center gap-1 text-xs font-bold text-[#ff3269] hover:text-[#e62256]"
                >
                  <span>See All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
                {dairyProducts.slice(0, 5).map((product) => (
                  <ProductCard
                    key={product.product_id}
                    product={product}
                    availableStock={inventoryMap[product.product_id]}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Section: Kitchen Staples (Only shown on default home view) */}
          {!searchQuery && selectedCategory === 'All' && stapleProducts.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">
                      Daily Kitchen Staples
                    </h2>
                    <p className="text-xs text-slate-500">Atta, premium rice, pulses and salt</p>
                  </div>
                </div>
                <Link
                  to="/products?category=Staples"
                  className="flex items-center gap-1 text-xs font-bold text-[#ff3269] hover:text-[#e62256]"
                >
                  <span>See All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
                {stapleProducts.slice(0, 5).map((product) => (
                  <ProductCard
                    key={product.product_id}
                    product={product}
                    availableStock={inventoryMap[product.product_id]}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;
