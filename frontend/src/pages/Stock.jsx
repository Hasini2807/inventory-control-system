import React, { useState, useEffect } from 'react';
import { stockAPI, supplierAPI, productAPI } from '../services/api';

const Stock = () => {
  const [stockRecords, setStockRecords] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    Stock_ID: '',
    Stock_In: '',
    Stock_Out: '',
    Date: '',
    Supplier_ID: ''
  });
  const [updateData, setUpdateData] = useState({ Product_ID: '', new_quantity: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [stockRes, suppliersRes, productsRes] = await Promise.all([
        stockAPI.getAll(),
        supplierAPI.getAll(),
        productAPI.getAll()
      ]);
      setStockRecords(stockRes.data);
      setSuppliers(suppliersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        await stockAPI.update(editingRecord.Stock_ID, formData);
      } else {
        await stockAPI.create(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleUpdateStock = async (e) => {
    e.preventDefault();
    try {
      await stockAPI.updateWithProc(updateData);
      setShowUpdateModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update stock');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this stock record?')) {
      try {
        await stockAPI.delete(id);
        fetchData();
      } catch (error) {
        alert('Failed to delete stock record');
      }
    }
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setFormData({
      Stock_ID: record.Stock_ID,
      Stock_In: record.Stock_In,
      Stock_Out: record.Stock_Out,
      Date: record.Date?.split('T')[0],
      Supplier_ID: record.Supplier_ID || ''
    });
    setShowModal(true);
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Stock Management</h1>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setUpdateData({ Product_ID: '', new_quantity: '' });
              setShowUpdateModal(true);
            }}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
          >
            Update Stock (Procedure)
          </button>
          <button
            onClick={() => {
              setEditingRecord(null);
              setFormData({ Stock_ID: '', Stock_In: '', Stock_Out: '', Date: '', Supplier_ID: '' });
              setShowModal(true);
            }}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
          >
            + Add Record
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {products.slice(0, 3).map(product => (
          <div key={product.Product_ID} className={`rounded-xl shadow-sm p-6 border ${
            product.Quantity_Available < 10 ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{product.Product_Name}</p>
                <p className="text-3xl font-bold text-gray-900">{product.Quantity_Available}</p>
                <p className="text-xs text-gray-500">units available</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                product.Quantity_Available < 10 ? 'bg-red-100' : 'bg-green-100'
              }`}>
                {product.Quantity_Available < 10 ? '⚠️' : '📦'}
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600">Stock Value: <span className="font-semibold">₹{product.Stock_Value?.toLocaleString()}</span></p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Stock Transactions</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net Change</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stockRecords.map((record) => (
                <tr key={record.Stock_ID} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">#{record.Stock_ID}</td>
                  <td className="px-6 py-4 text-sm text-green-600 font-medium">+{record.Stock_In}</td>
                  <td className="px-6 py-4 text-sm text-red-600 font-medium">-{record.Stock_Out}</td>
                  <td className={`px-6 py-4 text-sm font-medium ${record.Stock_In - record.Stock_Out >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {record.Stock_In - record.Stock_Out >= 0 ? '+' : ''}{record.Stock_In - record.Stock_Out}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(record.Date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{record.Supplier_Name || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(record)} className="text-blue-600 hover:text-blue-800 text-sm">Edit</button>
                      <button onClick={() => handleDelete(record.Stock_ID)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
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
            <h2 className="text-xl font-bold mb-4">{editingRecord ? 'Edit Stock Record' : 'Add Stock Record'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingRecord && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock ID</label>
                  <input type="number" value={formData.Stock_ID} onChange={(e) => setFormData({...formData, Stock_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock In</label>
                  <input type="number" value={formData.Stock_In} onChange={(e) => setFormData({...formData, Stock_In: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Out</label>
                  <input type="number" value={formData.Stock_Out} onChange={(e) => setFormData({...formData, Stock_Out: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required min="0" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" value={formData.Date} onChange={(e) => setFormData({...formData, Date: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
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
                <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">{editingRecord ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showUpdateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Update Product Stock (Stored Procedure)</h2>
            <form onSubmit={handleUpdateStock} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <select value={updateData.Product_ID} onChange={(e) => setUpdateData({...updateData, Product_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required>
                  <option value="">Select Product</option>
                  {products.map(p => <option key={p.Product_ID} value={p.Product_ID}>{p.Product_Name} (Current: {p.Quantity_Available})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Quantity</label>
                <input type="number" value={updateData.new_quantity} onChange={(e) => setUpdateData({...updateData, new_quantity: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required min="0" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowUpdateModal(false)} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Update Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stock;
