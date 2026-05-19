import React, { useState, useEffect } from 'react';
import { categoryAPI } from '../services/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    Category_ID: '',
    Category_Name: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await categoryAPI.getAll();
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        Category_ID: category.Category_ID,
        Category_Name: category.Category_Name
      });
    } else {
      setEditingCategory(null);
      setFormData({ Category_ID: '', Category_Name: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoryAPI.update(editingCategory.Category_ID, formData);
      } else {
        await categoryAPI.create(formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this category?')) {
      try {
        await categoryAPI.delete(id);
        fetchData();
      } catch (error) {
        alert('Failed to delete category');
      }
    }
  };

  const categoryColors = [
    'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-red-500',
    'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
  ];

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        <button
          onClick={() => openModal()}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
        >
          + Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category, index) => (
          <div key={category.Category_ID} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
            <div className={`h-3 ${categoryColors[index % categoryColors.length]}`}></div>
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{category.Category_Name}</h3>
                  <p className="text-sm text-gray-500">ID: {category.Category_ID}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-2xl">📦</span>
                <span className="text-gray-600">{category.Product_Count || 0} products</span>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
                <button onClick={() => openModal(category)} className="flex-1 px-3 py-2 bg-gray-50 border rounded-lg text-sm text-blue-600 hover:bg-blue-50">Edit</button>
                <button onClick={() => handleDelete(category.Category_ID)} className="flex-1 px-3 py-2 bg-gray-50 border rounded-lg text-sm text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingCategory && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category ID</label>
                  <input type="number" value={formData.Category_ID} onChange={(e) => setFormData({...formData, Category_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
                <input type="text" value={formData.Category_Name} onChange={(e) => setFormData({...formData, Category_Name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">{editingCategory ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
