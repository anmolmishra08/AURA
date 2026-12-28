import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  PackageCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  RefreshCw,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatDate, getStatusBadgeClass } from '../utils/formatters';
import ConfirmationModal from '../components/common/ConfirmationModal';

const TIMELINE_STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export default function MyOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('paid');
  const [retryingId, setRetryingId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await orderService.cancel(cancelTarget._id);
      toast.success('Order cancelled successfully');
      setCancelTarget(null);
      fetchOrders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await orderService.getMyOrders();
      setOrders(data.orders || []);
    } catch {
      setError('We could not load your orders right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) =>
    ['pending', 'confirmed', 'processing', 'shipped'].includes(o.orderStatus)
  ).length;
  const deliveredOrders = orders.filter((o) => o.orderStatus === 'delivered').length;

  const counts = {
    paid: orders.filter((o) => o.paymentStatus === 'paid').length,
    pending: orders.filter((o) => o.paymentStatus === 'pending' && o.orderStatus !== 'cancelled').length,
    failed: orders.filter((o) => o.paymentStatus === 'failed').length,
    cancelled: orders.filter((o) => o.orderStatus === 'cancelled').length,
    all: orders.length,
  };

  const filteredOrders = orders.filter((o) => {
    if (filter === 'paid') return o.paymentStatus === 'paid';
    if (filter === 'pending') return o.paymentStatus === 'pending' && o.orderStatus !== 'cancelled';
    if (filter === 'failed') return o.paymentStatus === 'failed';
    if (filter === 'cancelled') return o.orderStatus === 'cancelled';
    return true;
  });

  const getStepIndex = (status) => {
    const idx = TIMELINE_STEPS.findIndex((s) => s.key === status);
    return idx === -1 ? 0 : idx;
  };

  const handleRetryPayment = async (order) => {
    if (!window.Razorpay) {
      toast.error('Razorpay SDK not loaded. Please refresh.');
      return;
    }
    setRetryingId(order._id);
    try {
      const rpData = await paymentService.createOrder(order._id);
      const rzp = new window.Razorpay({
        key: rpData.keyId,
        amount: rpData.amount,
        currency: rpData.currency,
        name: 'AURA Store',
        description: `Retry Order #${order._id}`,
        order_id: rpData.razorpayOrderId,
        prefill: {
          name: order.shippingAddress?.fullName || user?.name || '',
          email: user?.email || '',
          contact: order.shippingAddress?.phone || '',
        },
        theme: { color: '#183D35' },
        handler: async (response) => {
          try {
            await paymentService.verifyPayment({
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success('Payment verified and order confirmed!');
            navigate(`/order-success/${order._id}`);
          } catch (err) {
            toast.error(err.message || 'Payment verification failed');
            fetchOrders();
          }
        },
        modal: {
          ondismiss: () => {
            toast('Payment cancelled.');
            setRetryingId(null);
          },
        },
      });
      rzp.on('payment.failed', (resp) => {
        toast.error(resp.error?.description || 'Payment failed');
        setRetryingId(null);
      });
      rzp.open();
    } catch (err) {
      toast.error(err.message);
      setRetryingId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#E9DFD1]/60" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#252925]">My Orders</h1>
          <p className="mt-1 text-sm text-[#77766E]">
            Your purchases, payment details, and delivery updates — all in one place.
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-[#183D35]/30 bg-[#FFFDF8] px-5 py-2 text-xs font-semibold text-[#183D35] transition hover:bg-[#183D35] hover:text-white"
        >
          Continue Shopping <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Statistics Cards */}
      {orders.length > 0 && (
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <p className="text-xs font-medium text-[#77766E]">Total Orders</p>
              <p className="mt-1 text-3xl font-bold text-[#183D35]">{totalOrders}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#183D35]/10 text-[#183D35]">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <p className="text-xs font-medium text-[#77766E]">Active / Pending</p>
              <p className="mt-1 text-3xl font-bold text-[#C47758]">{pendingOrders}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C47758]/15 text-[#C47758]">
              <Clock className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <p className="text-xs font-medium text-[#77766E]">Delivered</p>
              <p className="mt-1 text-3xl font-bold text-[#687C5B]">{deliveredOrders}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#687C5B]/15 text-[#687C5B]">
              <PackageCheck className="h-5 w-5" />
            </div>
          </div>
        </div>
      )}

      {/* Filter Pills */}
      {orders.length > 0 && (
        <div className="mt-7 flex gap-2 overflow-x-auto pb-1">
          {[
            { key: 'paid', label: 'Paid Orders' },
            { key: 'pending', label: 'Pending Payments' },
            { key: 'failed', label: 'Failed Payments' },
            { key: 'cancelled', label: 'Cancelled' },
            { key: 'all', label: 'All' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                filter === tab.key
                  ? 'bg-[#183D35] text-white shadow-xs'
                  : 'border border-[#E9DFD1] bg-[#FFFDF8] text-[#252925] hover:bg-[#E9DFD1]/50'
              }`}
            >
              {tab.label} ({counts[tab.key]})
            </button>
          ))}
        </div>
      )}

      {/* Orders List */}
      <div className="mt-6">
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={fetchOrders}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#183D35] px-5 py-2 text-xs font-medium text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9DFD1] bg-[#FFFDF8] px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9DFD1] text-[#183D35]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#252925]">No orders yet</h2>
            <p className="mt-1 text-sm text-[#77766E]">
              Your purchases will appear here once you place an order.
            </p>
            <Link
              to="/shop"
              className="mt-6 rounded-md bg-[#183D35] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#182723]"
            >
              Continue Shopping
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9DFD1] bg-[#FFFDF8] px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#252925]">No orders found for this filter.</p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-4 rounded-full bg-[#183D35] px-5 py-2 text-xs font-medium text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isExpanded = expandedId === order._id;
              const shortRef = `Order #AURA-${order._id.slice(-6).toUpperCase()}`;
              const currentStep = getStepIndex(order.orderStatus);

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] shadow-xs transition hover:border-[#687C5B]/50 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E9DFD1]/70 bg-[#F5F0E8]/40 px-5 py-4">
                    <div className="flex flex-wrap items-center gap-6">
                      <div>
                        <p className="font-mono text-sm font-bold text-[#252925]">{shortRef}</p>
                        <p className="text-xs text-[#77766E]">Placed on {formatDate(order.createdAt)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#77766E]">Total</p>
                        <p className="text-sm font-bold text-[#183D35]">{formatINR(order.totalAmount)}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${getStatusBadgeClass(
                          order.paymentStatus
                        )}`}
                      >
                        Payment: {order.paymentStatus}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${getStatusBadgeClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 3).map((item, idx) => (
                          <img
                            key={idx}
                            src={item.image}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = 'https://placehold.co/100x100/E9DFD1/183D35?text=A';
                            }}
                            className="h-14 w-14 rounded-xl border border-[#E9DFD1] bg-[#E9DFD1]/40 object-cover"
                          />
                        ))}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#252925]">
                          {order.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                        </p>
                        <p className="mt-0.5 text-xs text-[#77766E]">
                          {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {order.paymentStatus !== 'paid' && order.orderStatus !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={retryingId === order._id}
                          onClick={() => handleRetryPayment(order)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#C47758] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#b56849] disabled:opacity-50"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          {retryingId === order._id ? 'Opening...' : 'Retry Payment'}
                        </button>
                      )}
                      {['pending', 'confirmed', 'processing'].includes(order.orderStatus) && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(order)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Cancel Order
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : order._id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#183D35]/30 px-4 py-2 text-xs font-semibold text-[#183D35] transition hover:bg-[#E9DFD1]/50"
                      >
                        {isExpanded ? (
                          <>
                            Hide Details <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            View Details <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="space-y-6 border-t border-[#E9DFD1] bg-[#F5F0E8]/60 p-5">
                      {order.orderStatus === 'cancelled' ? (
                        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                          <XCircle className="h-4 w-4" /> This order has been cancelled.
                        </div>
                      ) : order.paymentStatus === 'paid' ? (
                        <div>
                          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#77766E]">
                            Order Progress
                          </p>
                          <div className="overflow-x-auto pb-2">
                            <div className="relative min-w-[580px] px-4">
                              {/* Connecting background & active progress line */}
                              <div className="absolute left-8 right-8 top-4 h-1 rounded-full bg-[#E9DFD1]">
                                <div
                                  className="h-full rounded-full bg-[#183D35] transition-all duration-500"
                                  style={{
                                    width: `${(currentStep / (TIMELINE_STEPS.length - 1)) * 100}%`,
                                  }}
                                />
                              </div>

                              <div className="relative grid grid-cols-7 gap-2">
                                {TIMELINE_STEPS.map((step, idx) => {
                                  const isCompleted = idx < currentStep || order.orderStatus === 'delivered';
                                  const isCurrent = idx === currentStep && order.orderStatus !== 'delivered';
                                  return (
                                    <div key={step.key} className="flex flex-col items-center text-center">
                                      <div
                                        className={`z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                                          isCompleted
                                            ? 'bg-[#183D35] text-white'
                                            : isCurrent
                                            ? 'bg-[#C47758] text-white ring-4 ring-[#C47758]/25'
                                            : 'border-2 border-[#E9DFD1] bg-[#FFFDF8] text-[#77766E]'
                                        }`}
                                      >
                                        {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                                      </div>
                                      <span
                                        className={`mt-2 text-[11px] font-medium ${
                                          isCompleted
                                            ? 'text-[#183D35]'
                                            : isCurrent
                                            ? 'font-semibold text-[#C47758]'
                                            : 'text-[#77766E]'
                                        }`}
                                      >
                                        {step.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                          {(order.courierName || order.trackingNumber || order.trackingHistory?.length > 0) && (
                            <div className="mt-4 rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] p-3 text-xs text-[#252925] space-y-1">
                              {order.courierName && (
                                <p>
                                  <span className="font-semibold">Courier:</span> {order.courierName}
                                </p>
                              )}
                              {order.trackingNumber && (
                                <p>
                                  <span className="font-semibold">Tracking Number:</span>{' '}
                                  <span className="font-mono">{order.trackingNumber}</span>
                                </p>
                              )}
                              {order.trackingHistory?.length > 0 && (
                                <p className="text-[#77766E]">
                                  Latest update:{' '}
                                  {order.trackingHistory[order.trackingHistory.length - 1].note}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                          Tracking will begin once payment is verified.
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#77766E]">
                            Purchased Items
                          </p>
                          <div className="mt-2 space-y-2">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-xs text-[#252925]">
                                <span>
                                  {item.name} × {item.quantity} ({formatINR(item.price)} each)
                                </span>
                                <span className="font-semibold">
                                  {formatINR(item.price * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>
                          {order.razorpayPaymentId && (
                            <p className="mt-3 text-[11px] text-[#77766E]">
                              Payment Ref: <span className="font-mono">{order.razorpayPaymentId}</span>
                            </p>
                          )}
                        </div>

                        {order.shippingAddress && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#77766E]">
                              Shipping Address
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-[#252925]">
                              {order.shippingAddress.fullName} ({order.shippingAddress.phone})
                              <br />
                              {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                              {order.shippingAddress.state} - {order.shippingAddress.postalCode}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Order"
        message={`Are you sure you want to cancel Order #AURA-${cancelTarget?._id?.slice(-6).toUpperCase()}?`}
        confirmLabel="Cancel Order"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
