import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ChevronDown, ChevronUp, Truck } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR, formatDate, getStatusBadgeClass } from '../../utils/formatters';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Order Placed' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [editForm, setEditForm] = useState({
    orderStatus: '',
    note: '',
    courierName: '',
    trackingNumber: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await adminService.getOrders({
        limit: 50,
        orderStatus: statusFilter,
        paymentStatus: paymentFilter,
      });
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, paymentFilter]);

  const toggleExpand = (order) => {
    if (expandedId === order._id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(order._id);
    setEditForm({
      orderStatus: order.orderStatus,
      note: '',
      courierName: order.courierName || '',
      trackingNumber: order.trackingNumber || '',
    });
  };

  const handleSaveTracking = async (orderId) => {
    setSaving(true);
    try {
      await adminService.updateOrderStatus(orderId, editForm);
      toast.success('Order status & tracking updated');
      setExpandedId(null);
      fetchOrders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#252925]">Order Management</h1>

        <div className="flex flex-wrap gap-3">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-lg border border-[#E9DFD1] bg-[#FFFDF8] px-3 py-2 text-xs font-medium text-[#252925] outline-none focus:border-[#183D35]"
          >
            <option value="">All Payments</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#E9DFD1] bg-[#FFFDF8] px-3 py-2 text-xs font-medium text-[#252925] outline-none focus:border-[#183D35]"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-8 text-center text-sm text-[#77766E]">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-8 text-center text-sm text-[#77766E]">
            No orders match the selected filters.
          </div>
        ) : (
          orders.map((order) => {
            const isExpanded = expandedId === order._id;
            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#252925]">
                      Order #AURA-{order._id.slice(-6).toUpperCase()}
                    </p>
                    <p className="text-xs text-[#77766E]">
                      {order.user?.name || 'Customer'} ({order.user?.email}) • {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-bold text-[#183D35]">
                      {formatINR(order.totalAmount)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${getStatusBadgeClass(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${getStatusBadgeClass(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleExpand(order)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#183D35]/30 px-3 py-1.5 text-xs font-semibold text-[#183D35] hover:bg-[#E9DFD1]/50"
                    >
                      Manage{' '}
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-[#E9DFD1] bg-[#F5F0E8]/60 p-5 space-y-5">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#77766E]">
                          Items
                        </p>
                        <ul className="mt-2 space-y-1 text-xs text-[#252925]">
                          {order.items.map((item, idx) => (
                            <li key={idx}>
                              {item.name} × {item.quantity} — {formatINR(item.price * item.quantity)}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {order.shippingAddress && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#77766E]">
                            Shipping Address
                          </p>
                          <p className="mt-2 text-xs text-[#252925]">
                            {order.shippingAddress.fullName} ({order.shippingAddress.phone})
                            <br />
                            {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                            {order.shippingAddress.state} - {order.shippingAddress.postalCode}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] p-4 space-y-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#183D35]">
                        <Truck className="h-4 w-4" /> Update Fulfillment & Tracking
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-medium text-[#77766E]">Status</label>
                          <select
                            value={editForm.orderStatus}
                            onChange={(e) => setEditForm({ ...editForm, orderStatus: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#183D35]"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#77766E]">Courier Name</label>
                          <input
                            type="text"
                            placeholder="e.g. Blue Dart"
                            value={editForm.courierName}
                            onChange={(e) => setEditForm({ ...editForm, courierName: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none focus:border-[#183D35]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#77766E]">Tracking Number</label>
                          <input
                            type="text"
                            placeholder="e.g. BD123456789"
                            value={editForm.trackingNumber}
                            onChange={(e) => setEditForm({ ...editForm, trackingNumber: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none focus:border-[#183D35]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#77766E]">Tracking Note (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. Your order has been shipped."
                          value={editForm.note}
                          onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none focus:border-[#183D35]"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleSaveTracking(order._id)}
                          className="rounded-lg bg-[#183D35] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#132E28] disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save Status & Tracking'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
