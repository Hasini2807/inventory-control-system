import React, { useState, useEffect } from 'react';
import { orderAPI, productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    Order_ID: '',
    Product_ID: '',
    User_ID: '',
    Quantity_Ordered: '',
    Delivery_Date: '',
    Order_Status: 'Pending'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        orderAPI.getAll(),
        productAPI.getAll()
      ]);
      setOrders(ordersRes.data);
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
      await orderAPI.create({
        ...formData,
        User_ID: parseInt(formData.User_ID) || user.userId
      });
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create order');
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, { Order_Status: newStatus });
      fetchData();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this order?')) {
      try {
        await orderAPI.delete(id);
        fetchData();
      } catch (error) {
        alert('Failed to delete order');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Shipped': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredOrders = filterStatus === 'All'
    ? orders
    : orders.filter(o => o.Order_Status === filterStatus);

  const orderStats = {
    total: orders.length,
    pending: orders.filter(o => o.Order_Status === 'Pending').length,
    shipped: orders.filter(o => o.Order_Status === 'Shipped').length,
    delivered: orders.filter(o => o.Order_Status === 'Delivered').length
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <button
          onClick={() => {
            setFormData({ Order_ID: '', Product_ID: '', User_ID: user.userId, Quantity_Ordered: '', Delivery_Date: '', Order_Status: 'Pending' });
            setShowModal(true);
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
        >
          + New Order
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold">{orderStats.total}</p>
        </div>
        <div className="bg-yellow-50 rounded-xl shadow-sm p-4 border border-yellow-100">
          <p className="text-sm text-yellow-600">Pending</p>
          <p className="text-2xl font-bold text-yellow-800">{orderStats.pending}</p>
        </div>
        <div className="bg-blue-50 rounded-xl shadow-sm p-4 border border-blue-100">
          <p className="text-sm text-blue-600">Shipped</p>
          <p className="text-2xl font-bold text-blue-800">{orderStats.shipped}</p>
        </div>
        <div className="bg-green-50 rounded-xl shadow-sm p-4 border border-green-100">
          <p className="text-sm text-green-600">Delivered</p>
          <p className="text-2xl font-bold text-green-800">{orderStats.delivered}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b flex gap-3">
          {['All', 'Pending', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filterStatus === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delivery Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map((order) => (
                <tr key={order.Order_ID} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">#{order.Order_ID}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{order.Product_Name || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{order.Username || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{order.Quantity_Ordered}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(order.Delivery_Date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.Order_Status)}`}>
                      {order.Order_Status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {order.Order_Status === 'Pending' && (
                        <button onClick={() => handleStatusUpdate(order.Order_ID, 'Shipped')} className="text-blue-600 hover:text-blue-800 text-sm">Ship</button>
                      )}
                      {order.Order_Status === 'Shipped' && (
                        <button onClick={() => handleStatusUpdate(order.Order_ID, 'Delivered')} className="text-green-600 hover:text-green-800 text-sm">Deliver</button>
                      )}
                      <button onClick={() => handleDelete(order.Order_ID)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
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
            <h2 className="text-xl font-bold mb-4">Place New Order</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order ID</label>
                <input type="number" value={formData.Order_ID} onChange={(e) => setFormData({...formData, Order_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <select value={formData.Product_ID} onChange={(e) => setFormData({...formData, Product_ID: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required>
                  <option value="">Select Product</option>
                  {products.map(p => <option key={p.Product_ID} value={p.Product_ID}>{p.Product_Name} (Stock: {p.Quantity_Available})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input type="number" value={formData.Quantity_Ordered} onChange={(e) => setFormData({...formData, Quantity_Ordered: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required min="1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date</label>
                <input type="date" value={formData.Delivery_Date} onChange={(e) => setFormData({...formData, Delivery_Date: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">Place Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
