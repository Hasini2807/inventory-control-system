import React, { useState, useEffect } from 'react';
import { productAPI, categoryAPI, supplierAPI } from '../services/api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    Product_ID: '',
    Product_Name: '',
    Price: '',
    Quantity_Available: '',
    Category_ID: '',
    Supplier_ID: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes, suppliersRes] = await Promise.all([
        productAPI.getAll(),
        categoryAPI.getAll(),
        supplierAPI.getAll()
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
      setSuppliers(suppliersRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        Product_ID: product.Product_ID,
        Product_Name: product.Product_Name,
        Price: product.Price,
        Quantity_Available: product.Quantity_Available,
        Category_ID: product.Category_ID,
        Supplier_ID: product.Supplier_ID
      });
    } else {
      setEditingProduct(null);
      setFormData({ Product_ID: '', Product_Name: '', Price: '', Quantity_Available: '', Category_ID: '', Supplier_ID: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productAPI.update(editingProduct.Product_ID, formData);
      } else {
        await productAPI.create(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(id);
        fetchData();
      } catch (error) {
        alert('Failed to delete product');
      }
    }
  };

  const filteredProducts = products.filter(p =>
    p.Product_Name.toLowerCase().includes(search.toLowerCase()) ||
    p.Category_Name?.toLowerCase().includes(search.toLowerCase()) ||
    p.Supplier_Name?.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadge = (status) => {
    return status === 'Low Stock'
      ? 'bg-red-100 text-red-800'
      : 'bg-green-100 text-green-800';
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <button
          onClick={() => openModal()}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
        >
          + Add Product
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock Value</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((product) => (
                <tr key={product.Product_ID} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{product.Product_ID}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.Product_Name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{product.Category_Name || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{product.Supplier_Name || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">₹{product.Price?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{product.Quantity_Available}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">₹{product.Stock_Value?.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(product.Stock_Status)}`}>
                      {product.Stock_Status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openModal(product)} className="text-blue-600 hover:text-blue-800 text-sm">Edit</button>
                      <button onClick={() => handleDelete(product.Product_ID)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingProduct && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product ID</label>
                  <input type="number" value={formData.Product_ID} onChange={(e) => setFormData({...formData, Product_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                <input type="text" value={formData.Product_Name} onChange={(e) => setFormData({...formData, Product_Name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                <input type="number" step="0.01" value={formData.Price} onChange={(e) => setFormData({...formData, Price: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input type="number" value={formData.Quantity_Available} onChange={(e) => setFormData({...formData, Quantity_Available: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select value={formData.Category_ID} onChange={(e) => setFormData({...formData, Category_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.Category_ID} value={c.Category_ID}>{c.Category_Name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                <select value={formData.Supplier_ID} onChange={(e) => setFormData({...formData, Supplier_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select Supplier</option>
                  {suppliers.map(s => <option key={s.Supplier_ID} value={s.Supplier_ID}>{s.Supplier_Name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">{editingProduct ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
