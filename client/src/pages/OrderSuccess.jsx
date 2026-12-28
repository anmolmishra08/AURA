import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { orderService } from '../services/orderService';
import { formatINR, formatDate, getStatusBadgeClass } from '../utils/formatters';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await orderService.getById(id);
        setOrder(data.order);
      } catch {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-zinc-900">Order not found</h2>
        <Link to="/shop" className="mt-4 inline-block rounded-full bg-zinc-900 px-6 py-2.5 text-sm text-white">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const isPaid = order.paymentStatus === 'paid';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          {isPaid ? (
            <CheckCircle2 className="h-14 w-14 text-emerald-600" />
          ) : (
            <Clock className="h-14 w-14 text-amber-500" />
          )}
          <h1 className="mt-4 text-2xl font-bold text-zinc-900">
            {isPaid ? 'Order Confirmed!' : 'Order Saved (Payment Pending)'}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Order ID: <span className="font-mono text-zinc-800">{order._id}</span>
          </p>
          {order.razorpayPaymentId && (
            <p className="mt-0.5 text-xs text-zinc-400">
              Payment Ref: <span className="font-mono">{order.razorpayPaymentId}</span>
            </p>
          )}
          <span
            className={`mt-3 rounded-full border px-3 py-1 text-xs font-medium capitalize ${getStatusBadgeClass(
              order.paymentStatus
            )}`}
          >
            Payment: {order.paymentStatus}
          </span>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Items</h2>
          <div className="mt-4 space-y-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <span className="text-zinc-700">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-semibold text-zinc-900">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-zinc-200 pt-4 text-base font-bold text-zinc-900">
            <span>Total</span>
            <span>{formatINR(order.totalAmount)}</span>
          </div>
          <p className="mt-2 text-xs text-zinc-400">Placed on {formatDate(order.createdAt)}</p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/shop"
            className="rounded-full border border-zinc-200 px-6 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Continue Shopping
          </Link>
          <Link
            to="/my-orders"
            className="rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
