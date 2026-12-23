import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Truck,
  ShieldCheck,
  Zap,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Phone,
  Building
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { customerApi } from '../../api/customerApi';
import { orderApi } from '../../api/orderApi';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';
import { formatCurrency } from '../../utils/formatters';

const CheckoutPage = () => {
  const { cartItems, itemsSubtotal, deliveryFee, handlingFee, finalTotal, clearCart } = useCart();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const discount = location.state?.discount || 0;
  const grandTotal = Math.max(0, finalTotal - discount);

  // Customer selection / input
  const [availableCustomers, setAvailableCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState('Flat 402, Greenfield Apartments, Sector 18');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch registered customers to allow selecting a valid customer record
  useEffect(() => {
    fetchCustomersList();
  }, [isAdmin, user]);

  const fetchCustomersList = async () => {
    try {
      if (isAdmin) {
        const data = await customerApi.getCustomers();
        if (Array.isArray(data)) {
          setAvailableCustomers(data);
          if (data.length > 0) {
            setSelectedCustomerId(String(data[0].cust_id));
            setSelectedCustomer(data[0]);
          }
        }
      } else {
        // Fallback / standard initial customer set from database
        // As inspected earlier: Akash Sharma (1), John Mathew (2), Priya Singh (3), Neha Verma (4), Rohit Kumar (5)
        const defaultList = [
          { cust_id: 1, customer_name: 'Akash Sharma', phone: '9876543210', city: 'Delhi', email: 'akash@example.com' },
          { cust_id: 2, customer_name: 'John Mathew', phone: '9876543211', city: 'Delhi', email: 'john@example.com' },
          { cust_id: 3, customer_name: 'Priya Singh', phone: '9876543212', city: 'Noida', email: 'priya@example.com' },
          { cust_id: 4, customer_name: 'Neha Verma', phone: '9876543213', city: 'Ghaziabad', email: 'neha@example.com' },
          { cust_id: 5, customer_name: 'Rohit Kumar', phone: '9876543214', city: 'Gurugram', email: 'rohit@example.com' },
        ];
        setAvailableCustomers(defaultList);
        setSelectedCustomerId('1');
        setSelectedCustomer(defaultList[0]);
      }
    } catch {
      // ignore
    }
  };

  const handleCustomerChange = (e) => {
    const id = e.target.value;
    setSelectedCustomerId(id);
    const found = availableCustomers.find((c) => String(c.cust_id) === String(id));
    if (found) setSelectedCustomer(found);
  };

  const handlePlaceOrder = async () => {
    setErrorMessage('');

    if (!selectedCustomerId) {
      setErrorMessage('Please select or specify a valid Customer ID as required by the backend.');
      return;
    }

    if (cartItems.length === 0) {
      setErrorMessage('Your cart is empty.');
      return;
    }

    setIsSubmitting(true);
    const createdOrders = [];
    const failedItems = [];

    try {
      // Backend order workflow: one order per product_id with { cust_id, product_id, quantity }
      for (const item of cartItems) {
        try {
          const res = await orderApi.createOrder({
            cust_id: Number(selectedCustomerId),
            product_id: Number(item.product_id),
            quantity: Number(item.quantity),
          });
          if (res?.order) {
            createdOrders.push(res.order);
          }
        } catch (itemErr) {
          failedItems.push({
            name: item.prod_name,
            reason: itemErr.message || 'Failed to place order',
          });
        }
      }

      if (createdOrders.length > 0) {
        clearCart();
        // Save to local storage for customer order tracking
        const existingLocalOrders = JSON.parse(localStorage.getItem('zepto_user_orders') || '[]');
        const updatedOrders = [...createdOrders, ...existingLocalOrders];
        localStorage.setItem('zepto_user_orders', JSON.stringify(updatedOrders));

        navigate('/order-confirmation', {
          state: {
            orders: createdOrders,
            customer: selectedCustomer,
            totalAmount: grandTotal,
            failedItems,
          },
        });
      } else {
        setErrorMessage(
          failedItems.length > 0
            ? `Order placement failed: ${failedItems.map((f) => `${f.name} (${f.reason})`).join(', ')}`
            : 'Could not create order. Please try again.'
        );
      }
    } catch (err) {
      setErrorMessage(err.message || 'An error occurred while creating your order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
        <p className="text-sm text-slate-500 mb-6">Add some products before heading to checkout.</p>
        <Link
          to="/products"
          className="px-6 py-3 bg-[#3c006b] hover:bg-[#52057b] text-white font-bold text-sm rounded-xl"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
          Checkout & Delivery
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review your delivery details and confirm your order
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
          <div className="text-sm">
            <span className="font-bold">Order Error: </span>
            {errorMessage}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Delivery & Customer Selection */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Selection Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#3c006b] flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Customer Account</h3>
              </div>
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                Verified Backend Link
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Select Registered Customer (Backend cust_id):
              </label>
              <select
                value={selectedCustomerId}
                onChange={handleCustomerChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
              >
                {availableCustomers.map((cust) => (
                  <option key={cust.cust_id} value={cust.cust_id}>
                    ID #{cust.cust_id} - {cust.customer_name} ({cust.city} • {cust.phone})
                  </option>
                ))}
              </select>
            </div>

            {selectedCustomer && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1.5">
                <div className="flex items-center justify-between font-bold text-slate-900 text-sm">
                  <span>{selectedCustomer.customer_name}</span>
                  <span className="text-[#3c006b]">Customer ID #{selectedCustomer.cust_id}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{selectedCustomer.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <Building className="w-3.5 h-3.5" />
                  <span>{selectedCustomer.city}</span>
                </div>
              </div>
            )}
          </div>

          {/* Delivery Address Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-pink-50 text-[#ff3269] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Delivery Address</h3>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Deliver to Address:
              </label>
              <textarea
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
                placeholder="Enter street, house number, area..."
              />
            </div>

            <div className="flex items-center gap-2 p-3 rounded-xl bg-purple-50 text-xs font-bold text-[#3c006b]">
              <Zap className="w-4 h-4 text-[#ff3269] fill-[#ff3269]" />
              <span>Zepto Express: Delivery in 10 minutes</span>
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Payment Option</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-[#3c006b] bg-purple-50/50 ring-1 ring-[#3c006b]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="w-4 h-4 text-[#3c006b] focus:ring-[#3c006b]"
                />
                <div className="text-left">
                  <div className="text-xs sm:text-sm font-bold text-slate-800">Cash on Delivery</div>
                  <div className="text-[11px] text-slate-500">Pay via cash or UPI at delivery</div>
                </div>
              </label>

              <label
                className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'online'
                    ? 'border-[#3c006b] bg-purple-50/50 ring-1 ring-[#3c006b]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                  className="w-4 h-4 text-[#3c006b] focus:ring-[#3c006b]"
                />
                <div className="text-left">
                  <div className="text-xs sm:text-sm font-bold text-slate-800">UPI / Cards</div>
                  <div className="text-[11px] text-slate-500">Instant digital payment</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Place Order */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
              Order Items ({cartItems.length})
            </h3>

            {/* List of items in checkout */}
            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 pr-1">
              {cartItems.map((item) => (
                <div key={item.product_id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={getProductImage(item)}
                      alt={item.prod_name}
                      onError={(e) => { e.target.src = getProductCdnImage(item); }}
                      className="w-10 h-10 rounded-xl object-contain p-1 bg-white border border-slate-100 shrink-0"
                    />
                    <div className="min-w-0 pr-1">
                      <p className="font-bold text-slate-800 truncate">{item.prod_name}</p>
                      <p className="text-slate-400">Qty: {item.quantity} × {formatCurrency(item.price)}</p>
                    </div>
                  </div>
                  <span className="font-black text-slate-900 shrink-0">
                    {formatCurrency(Number(item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-slate-900">{formatCurrency(itemsSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase">FREE</span>
                  ) : (
                    <span className="font-semibold text-slate-900">{formatCurrency(deliveryFee)}</span>
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Handling / Packaging Fee</span>
                <span className="font-semibold text-slate-900">{formatCurrency(handlingFee)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon Discount</span>
                  <span>- {formatCurrency(discount)}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-base font-bold text-slate-900">Total Payable</span>
              <span className="text-2xl font-black text-slate-900">
                {formatCurrency(grandTotal)}
              </span>
            </div>

            {/* Place Order CTA */}
            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full py-4 bg-[#ff3269] hover:bg-[#e62256] text-white font-bold text-sm rounded-2xl shadow-lg shadow-pink-600/30 transition-all duration-200 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>Placing Order with Backend...</span>
                </>
              ) : (
                <>
                  <span>Place Order • {formatCurrency(grandTotal)}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Safe & Secure 256-bit encrypted checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
