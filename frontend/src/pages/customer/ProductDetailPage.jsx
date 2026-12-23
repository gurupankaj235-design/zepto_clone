import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  ShieldCheck,
  RotateCcw,
  Clock,
  ArrowLeft,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { productApi } from '../../api/productApi';
import { inventoryApi } from '../../api/inventoryApi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';
import { formatCurrency } from '../../utils/formatters';
import ProductCard from '../../components/customer/ProductCard';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, updateQuantity, cartItems } = useCart();
  const { isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [stock, setStock] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imageSrc, setImageSrc] = useState('');
  const [imageFailedOnce, setImageFailedOnce] = useState(false);

  const cartItem = product ? cartItems.find((i) => i.product_id === product.product_id) : null;
  const inCartQuantity = cartItem ? cartItem.quantity : 0;

  useEffect(() => {
    fetchProductDetails();
    window.scrollTo(0, 0);
  }, [id, isAdmin]);

  const fetchProductDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const prod = await productApi.getProductById(id);
      setProduct(prod);
      setImageSrc(getProductImage(prod));
      setImageFailedOnce(false);

      // Check stock if admin
      if (isAdmin) {
        try {
          const inv = await inventoryApi.getInventoryById(id);
          if (inv) setStock(inv.quantity_in_stock);
        } catch {
          // ignore
        }
      }

      // Fetch related products in the same category
      try {
        const all = await productApi.getProducts();
        if (Array.isArray(all)) {
          const related = all
            .filter((p) => p.product_id !== prod.product_id && p.category === prod.category)
            .slice(0, 5);
          setRelatedProducts(related);
        }
      } catch {
        // ignore
      }
    } catch (err) {
      setError(err.message || 'Product not found');
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = () => {
    if (!imageFailedOnce && product) {
      setImageFailedOnce(true);
      setImageSrc(getProductCdnImage(product));
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, stock);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-[#3c006b] rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-medium text-slate-500">Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Product Not Found</h2>
        <p className="text-sm text-slate-500 mb-6">{error || 'The requested product could not be found.'}</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3c006b] text-white text-sm font-semibold hover:bg-[#52057b] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse All Products</span>
        </Link>
      </div>
    );
  }

  const isOutOfStock = stock !== null && stock <= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-6">
        <Link to="/" className="hover:text-slate-700 transition-colors">Home</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-slate-700 transition-colors">
          {product.category || 'Category'}
        </Link>
        <span>/</span>
        <span className="text-slate-800 truncate max-w-[200px]">{product.prod_name}</span>
      </nav>

      {/* Main Product Info Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
          {/* Product Image */}
          <div className="relative rounded-2xl overflow-hidden bg-white border border-slate-100/80 h-72 sm:h-96 flex items-center justify-center p-6 group">
            <img
              src={imageSrc}
              alt={product.prod_name}
              onError={handleImageError}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs text-[#3c006b] px-3 py-1 rounded-full text-xs font-bold shadow-xs border border-purple-100">
              <Zap className="w-3.5 h-3.5 text-[#ff3269] fill-[#ff3269]" />
              <span>10 MINS DELIVERY</span>
            </div>

            {stock !== null ? (
              <div
                className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold ${
                  stock > 10
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : stock > 0
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {stock > 0 ? `${stock} in stock` : 'Out of Stock'}
              </div>
            ) : (
              <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                In Stock
              </div>
            )}
          </div>

          {/* Product Details & Actions */}
          <div className="space-y-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-lg bg-purple-50 text-[#3c006b] text-xs font-bold uppercase tracking-wider mb-2">
                {product.category || 'Essential'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug m-0">
                {product.prod_name}
              </h1>
              <p className="text-xs text-slate-400 mt-1">Product ID: #{product.product_id}</p>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 pb-4 border-b border-slate-100">
              <span className="text-3xl sm:text-4xl font-black text-slate-900">
                {formatCurrency(product.price)}
              </span>
              <span className="text-xs text-slate-400 font-medium">Inclusive of all taxes</span>
            </div>

            {/* In-Cart Notification if already added */}
            {inCartQuantity > 0 && (
              <div className="p-3 bg-pink-50/80 rounded-xl border border-pink-200/80 flex items-center justify-between text-xs font-bold text-[#ff3269]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Currently {inCartQuantity} in your cart</span>
                </div>
                <Link to="/cart" className="underline hover:text-[#e62256]">View Cart</Link>
              </div>
            )}

            {/* Quantity Selector & Add Button */}
            <div className="flex flex-col sm:flex-row gap-4">
              {!isOutOfStock && inCartQuantity === 0 && (
                <div className="flex items-center border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 w-fit">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="p-3 hover:bg-slate-200/70 text-slate-600 transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-black text-slate-800">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((prev) => prev + 1)}
                    disabled={stock !== null && quantity >= stock}
                    className="p-3 hover:bg-slate-200/70 text-slate-600 transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              {isOutOfStock ? (
                <button
                  disabled
                  className="w-full sm:w-auto px-8 py-3.5 bg-slate-100 text-slate-400 font-bold rounded-2xl cursor-not-allowed uppercase text-sm"
                >
                  Out of Stock
                </button>
              ) : inCartQuantity > 0 ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-[#ff3269] text-white rounded-2xl overflow-hidden shadow-md">
                    <button
                      onClick={() => updateQuantity(product.product_id, inCartQuantity - 1, stock)}
                      className="p-3.5 hover:bg-black/15 transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-base font-black min-w-[28px] text-center">
                      {inCartQuantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.product_id, inCartQuantity + 1, stock)}
                      disabled={stock !== null && inCartQuantity >= stock}
                      className="p-3.5 hover:bg-black/15 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <Link
                    to="/cart"
                    className="px-6 py-3.5 rounded-2xl bg-[#3c006b] hover:bg-[#52057b] text-white font-bold text-sm shadow-md transition-all"
                  >
                    Go to Cart
                  </Link>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  className="flex-1 px-8 py-3.5 rounded-2xl bg-[#ff3269] hover:bg-[#e62256] text-white font-bold text-sm shadow-lg shadow-pink-600/30 transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart ({formatCurrency(product.price * quantity)})</span>
                </button>
              )}
            </div>

            {/* Why buy from Zepto Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 text-slate-700 text-xs font-semibold">
                <Clock className="w-4 h-4 text-[#ff3269]" />
                <span>10 Min Delivery</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 text-slate-700 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Quality Tested</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 text-slate-700 text-xs font-semibold">
                <RotateCcw className="w-4 h-4 text-blue-600" />
                <span>Easy Return</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products in the same Category */}
      {relatedProducts.length > 0 && (
        <div>
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight m-0">
              Similar {product.category} Items
            </h2>
            <p className="text-xs text-slate-500 mt-1">Customers who viewed this also bought</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.product_id} product={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
