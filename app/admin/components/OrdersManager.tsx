'use client';

import { useState, useEffect } from 'react';

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  size: string;
  qty: number;
  imageUrl: string;
}

interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  createdAt: string;
}

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const STATUS_COLORS: Record<string, string> = {
  pending: 'admin-badge-warning',
  processing: 'admin-badge-info',
  shipped: 'admin-badge-primary',
  delivered: 'admin-badge-success',
  cancelled: 'admin-badge-danger',
};

export default function OrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      setOrders(data);
    } catch {
      console.error('Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed');
      fetchOrders();
    } catch {
      alert('Error updating order status');
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm('Delete this order permanently?')) return;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      fetchOrders();
    } catch {
      alert('Error deleting order');
    }
  };

  const filtered = orders.filter((o) => {
    const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchesSearch =
      !searchTerm ||
      o._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.items.some((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  if (loading) return <div className="admin-loading">Loading orders...</div>;

  return (
    <div>
      <div className="admin-section-header">
        <h3>Orders ({orders.length})</h3>
        <div className="admin-section-actions">
          <div className="admin-search">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="admin-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <>
                <tr key={order._id}>
                  <td>
                    <button
                      className="admin-link"
                      onClick={() =>
                        setExpandedId(expandedId === order._id ? null : order._id)
                      }
                    >
                      #{order._id.slice(-8)}
                    </button>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>{order.items.length}</td>
                  <td>Rs {order.totalAmount.toFixed(2)}</td>
                  <td>
                    <select
                      className={`admin-status-select ${STATUS_COLORS[order.status] || ''}`}
                      value={order.status}
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="admin-actions">
                      <button
                        className="admin-icon-btn"
                        title="View Details"
                        onClick={() =>
                          setExpandedId(expandedId === order._id ? null : order._id)
                        }
                      >
                        <i className={`fas fa-chevron-${expandedId === order._id ? 'up' : 'down'}`}></i>
                      </button>
                      <button
                        className="admin-icon-btn danger"
                        title="Delete"
                        onClick={() => deleteOrder(order._id)}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
                {expandedId === order._id && (
                  <tr key={`${order._id}-detail`} className="admin-detail-row">
                    <td colSpan={6}>
                      <div className="admin-order-details">
                        <p><strong>User ID:</strong> {order.userId}</p>
                        <table className="admin-inner-table">
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Size</th>
                              <th>Qty</th>
                              <th>Price</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order.items.map((item, idx) => (
                              <tr key={idx}>
                                <td>
                                  <div className="admin-product-cell">
                                    <img src={item.imageUrl} alt={item.name} className="admin-thumb-sm" />
                                    <span>{item.name}</span>
                                  </div>
                                </td>
                                <td>{item.size}</td>
                                <td>{item.qty}</td>
                                <td>Rs {(item.price * item.qty).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
