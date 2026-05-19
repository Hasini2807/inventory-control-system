import React, { useState, useEffect } from 'react';
import { supplierAPI } from '../services/api';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    Supplier_ID: '',
    Supplier_Name: '',
    Contact_Number: '',
    Address: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await supplierAPI.getAll();
      setSuppliers(response.data);
    } catch (error) {
      console.error('Failed to fetch suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (supplier = null) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setFormData({
        Supplier_ID: supplier.Supplier_ID,
        Supplier_Name: supplier.Supplier_Name,
        Contact_Number: supplier.Contact_Number,
        Address: supplier.Address
      });
    } else {
      setEditingSupplier(null);
      setFormData({ Supplier_ID: '', Supplier_Name: '', Contact_Number: '', Address: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSupplier) {
        await supplierAPI.update(editingSupplier.Supplier_ID, formData);
      } else {
        await supplierAPI.create(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this supplier?')) {
      try {
        await supplierAPI.delete(id);
        fetchData();
      } catch (error) {
        alert('Failed to delete supplier');
      }
    }
  };

  const filteredSuppliers = suppliers.filter(s =>
    s.Supplier_Name.toLowerCase().includes(search.toLowerCase()) ||
    s.Address.toLowerCase().includes(search.toLowerCase()) ||
    s.Contact_Number.includes(search)
  );

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Suppliers</h1>
        <button
          onClick={() => openModal()}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
        >
          + Add Supplier
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b">
          <input
            type="text"
            placeholder="Search suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {filteredSuppliers.map((supplier) => (
            <div key={supplier.Supplier_ID} className="bg-gray-50 rounded-xl p-5 border border-gray-100 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-xl">🚚</div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{supplier.Supplier_Name}</h3>
                    <p className="text-sm text-gray-500">ID: {supplier.Supplier_ID}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>📞</span>
                  <span>{supplier.Contact_Number}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>📍</span>
                  <span>{supplier.Address}</span>
                </div>
                {supplier.Product_Count !== undefined && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>📦</span>
                    <span>{supplier.Product_Count} products</span>
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 flex gap-3">
                <button onClick={() => openModal(supplier)} className="flex-1 text-center px-3 py-2 bg-white border rounded-lg text-sm text-blue-600 hover:bg-blue-50">Edit</button>
                <button onClick={() => handleDelete(supplier.Supplier_ID)} className="flex-1 text-center px-3 py-2 bg-white border rounded-lg text-sm text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingSupplier ? 'Edit Supplier' : 'Add Supplier'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingSupplier && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Supplier ID</label>
                  <input type="number" value={formData.Supplier_ID} onChange={(e) => setFormData({...formData, Supplier_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name</label>
                <input type="text" value={formData.Supplier_Name} onChange={(e) => setFormData({...formData, Supplier_Name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input type="text" value={formData.Contact_Number} onChange={(e) => setFormData({...formData, Contact_Number: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea value={formData.Address} onChange={(e) => setFormData({...formData, Address: e.target.value})} className="w-full px-3 py-2 border rounded-lg" rows="3" required />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">{editingSupplier ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
