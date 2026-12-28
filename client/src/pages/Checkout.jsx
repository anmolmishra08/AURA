import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { formatINR } from '../utils/formatters';

export default function Checkout() {
  const { items, cartSubtotal, removeItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pendingOrderId, setPendingOrderId] = useState(null);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.shippingAddress?.street || '',
    city: user?.shippingAddress?.city || '',
    state: user?.shippingAddress?.state || '',
    postalCode: user?.shippingAddress?.postalCode || '',
    country: 'India',
  });
  const [processing, setProcessing] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-zinc-900">Your cart is empty</h2>
        <Link to="/shop" className="mt-4 inline-block rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white">
          Browse Products
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      // 1. Reuse existing pending order on retry, or create a new pending order
      const purchasedIds = items.map((i) => i._id);
      let appOrderId = pendingOrderId;
      if (!appOrderId) {
        const orderData = await orderService.create({
          items: items.map((i) => ({ product: i._id, quantity: i.quantity })),
          shippingAddress: shipping,
        });
        appOrderId = orderData.orderId;
        setPendingOrderId(appOrderId);
      }

      // 2. Create Razorpay order on backend
      const rpData = await paymentService.createOrder(appOrderId);

      if (!window.Razorpay) {
        toast.error('Razorpay SDK failed to load. Please refresh the page.');
        setProcessing(false);
        return;
      }

      // 3. Open Razorpay Checkout modal
      const options = {
        key: rpData.keyId,
        amount: rpData.amount,
        currency: rpData.currency,
        name: 'AURA Store',
        description: `Order #${appOrderId}`,
        order_id: rpData.razorpayOrderId,
        prefill: {
          name: shipping.fullName,
          email: user?.email || '',
          contact: shipping.phone,
        },
        theme: { color: '#18181b' },
        handler: async (response) => {
          try {
            // 4. Verify signature on backend
            await paymentService.verifyPayment({
              orderId: appOrderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            removeItems(purchasedIds);
            toast.success('Payment verified and order confirmed!');
            navigate(`/order-success/${appOrderId}`, { replace: true });
          } catch (verifyErr) {
            toast.error(verifyErr.message || 'Payment verification failed');
            navigate(`/order-success/${appOrderId}`, { replace: true });
          }
        },
        modal: {
          ondismiss: () => {
            toast('Payment cancelled. Your order is saved as pending.');
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        toast.error(resp.error?.description || 'Payment failed');
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      toast.error(err.message);
      setProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Checkout</h1>

      <form onSubmit={handleCheckout} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-zinc-900">Shipping Information</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700">Full Name</label>
              <input
                type="text"
                required
                value={shipping.fullName}
                onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
              <input
                type="tel"
                required
                value={shipping.phone}
                onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Street Address</label>
            <input
              type="text"
              required
              value={shipping.street}
              onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-zinc-700">City</label>
              <input
                type="text"
                required
                value={shipping.city}
                onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700">State</label>
              <input
                type="text"
                required
                value={shipping.state}
                onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700">Postal Code</label>
              <input
                type="text"
                required
                value={shipping.postalCode}
                onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm outline-none focus:border-zinc-900"
              />
            </div>
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6">
          <h2 className="text-lg font-semibold text-zinc-900">Order Summary</h2>
          <div className="mt-4 space-y-3 border-b border-zinc-200 pb-4">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between text-sm">
                <span className="text-zinc-600">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium text-zinc-900">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between text-base font-bold text-zinc-900">
            <span>Total (INR)</span>
            <span>{formatINR(cartSubtotal)}</span>
          </div>

          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold tracking-wide uppercase">TEST PAYMENT — NO REAL MONEY</p>
            <p className="mt-1 text-amber-800">
              Real UPI QR scanning is not supported in Test Mode. In the Razorpay UPI flow, enter{' '}
              <span className="font-mono font-semibold">success@razorpay</span> for success or{' '}
              <span className="font-mono font-semibold">failure@razorpay</span> to test failure.
            </p>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {processing ? 'Processing...' : 'Pay with Razorpay'}
          </button>
          <p className="mt-3 text-center text-xs text-zinc-400">
            Secured by Razorpay Test Mode. Prices verified server-side.
          </p>
        </div>
      </form>
    </div>
  );
}
