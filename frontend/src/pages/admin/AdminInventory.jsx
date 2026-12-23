import React, { useState, useEffect } from 'react';
import {
  Layers,
  Search,
  Plus,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Filter,
  ArrowUpRight
} from 'lucide-react';
import { inventoryApi } from '../../api/inventoryApi';
import { productApi } from '../../api/productApi';
import Modal from '../../components/common/Modal';
import { TableRowSkeleton } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import { getProductImage, getProductCdnImage } from '../../utils/imageMap';

const AdminInventory = () => {
  const [inventoryList, setInventoryList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('All');

  // Restock Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [addQty, setAddQty] = useState('');
  const [isInitialCreation, setIsInitialCreation] = useState(false);
  const [modalError, setModalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchInventoryAndProducts();
  }, []);

  const fetchInventoryAndProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const [inv, prods] = await Promise.all([
        inventoryApi.getAllInventory(),
        productApi.getProducts().catch(() => []),
      ]);

      setInventoryList(Array.isArray(inv) ? inv : []);
      setProductsList(Array.isArray(prods) ? prods : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch inventory records');
    } finally {
      setLoading(false);
    }
  };

  // Combine products with their inventory data
  const combinedInventory = productsList.map((prod) => {
    const inv = inventoryList.find((i) => i.product_id === prod.product_id);
    return {
      product_id: prod.product_id,
      prod_name: prod.prod_name,
      category: prod.category,
      price: prod.price,
      quantity_in_stock: inv ? inv.quantity_in_stock : 0,
      hasInventoryRecord: !!inv,
    };
  });

  const handleOpenRestock = (item) => {
    setSelectedProduct(item);
    setAddQty('');
    setModalError('');
    setIsInitialCreation(!item.hasInventoryRecord);
    setIsModalOpen(true);
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    const qty = parseInt(addQty, 10);
    if (isNaN(qty) || qty <= 0) {
      setModalError('Quantity must be a positive integer');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isInitialCreation) {
        // Use POST /inventory/:id
        await inventoryApi.addInitialInventory(selectedProduct.product_id, qty);
        setSuccessMessage(`Initial stock of ${qty} units created for ${selectedProduct.prod_name}!`);
      } else {
        // Use PATCH /inventory/:id (adds to existing stock)
        await inventoryApi.addStock(selectedProduct.product_id, qty);
        setSuccessMessage(`Added ${qty} units to ${selectedProduct.prod_name}!`);
      }
      setIsModalOpen(false);
      fetchInventoryAndProducts();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setModalError(err.message || 'Failed to update stock');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredInventory = combinedInventory.filter((item) => {
    const matchesSearch =
      !search ||
      item.prod_name.toLowerCase().includes(search.toLowerCase()) ||
      String(item.product_id).includes(search);

    let matchesFilter = true;
    if (stockFilter === 'Out') matchesFilter = item.quantity_in_stock === 0;
    if (stockFilter === 'Low') matchesFilter = item.quantity_in_stock > 0 && item.quantity_in_stock < 20;
    if (stockFilter === 'Healthy') matchesFilter = item.quantity_in_stock >= 20;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">
            Inventory & Stock Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track micro-warehouse stock levels and replenish inventory
          </p>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Notification */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={fetchInventoryAndProducts} className="underline text-xs font-bold">
            Retry
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search items by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto justify-end">
          <span className="text-xs font-semibold text-slate-400 mr-1">Filter by stock:</span>
          {['All', 'Healthy', 'Low', 'Out'].map((filter) => (
            <button
              key={filter}
              onClick={() => setStockFilter(filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                stockFilter === filter
                  ? 'bg-[#3c006b] text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {filter === 'All'
                ? 'All Items'
                : filter === 'Healthy'
                ? 'Healthy (≥ 20)'
                : filter === 'Low'
                ? 'Low Stock (< 20)'
                : 'Out of Stock (0)'}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Current Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
              ) : filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12">
                    <EmptyState
                      icon={Layers}
                      title="No inventory records"
                      description="No items match your search and filter criteria."
                      actionText="Reset Filter"
                      onAction={() => {
                        setSearch('');
                        setStockFilter('All');
                      }}
                    />
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const isOut = item.quantity_in_stock === 0;
                  const isLow = item.quantity_in_stock > 0 && item.quantity_in_stock < 20;

                  return (
                    <tr key={item.product_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-400">#{item.product_id}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">
                        <div className="flex items-center gap-3">
                          <img
                            src={getProductImage(item.product_id, item.prod_name)}
                            alt={item.prod_name}
                            onError={(e) => { e.target.src = getProductCdnImage(item.product_id, item.prod_name); }}
                            className="w-10 h-10 rounded-xl object-contain p-1 bg-white border border-slate-100 shrink-0"
                          />
                          <span>{item.prod_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{item.category || 'General'}</td>
                      <td className="px-6 py-4">
                        <span className="font-black text-slate-900 text-sm">
                          {item.quantity_in_stock}
                        </span>
                        <span className="text-slate-400 text-xs ml-1">units</span>
                      </td>
                      <td className="px-6 py-4">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                            <span>Out of Stock</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <span>In Stock</span>
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleOpenRestock(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-[#3c006b] text-[#3c006b] hover:text-white border border-purple-200 hover:border-[#3c006b] rounded-xl text-xs font-bold transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{item.hasInventoryRecord ? 'Add Stock' : 'Initialize Stock'}</span>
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

      {/* Restock Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isInitialCreation ? 'Create Initial Inventory' : 'Add Inventory Stock'}
      >
        <form onSubmit={handleRestockSubmit} className="space-y-4">
          {modalError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          {selectedProduct && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <h4 className="font-bold text-slate-800 text-sm">{selectedProduct.prod_name}</h4>
              <p className="text-xs text-slate-500">
                Current Stock:{' '}
                <strong className="text-slate-800">{selectedProduct.quantity_in_stock}</strong> units
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              {isInitialCreation ? 'Initial Quantity to Set *' : 'Quantity to Add to Stock *'}
            </label>
            <input
              type="number"
              min="1"
              required
              placeholder="e.g. 50"
              value={addQty}
              onChange={(e) => setAddQty(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#3c006b]/20"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              {isInitialCreation
                ? 'Sets the opening stock record for this newly registered product.'
                : 'Stock will be added to the current quantity via PATCH /inventory/:id.'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-[#3c006b] hover:bg-[#52057b] rounded-xl transition-all shadow-md disabled:opacity-50"
            >
              {isSubmitting ? 'Updating...' : 'Confirm Stock Update'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminInventory;
