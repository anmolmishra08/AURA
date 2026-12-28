import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatters';
import EmptyState from '../components/common/EmptyState';

export default function Cart() {
  const { items, updateQuantity, removeFromCart, cartSubtotal } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Your cart is empty"
          description="Looks like you haven't added any products to your cart yet."
          action={
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              <ShoppingBag className="h-4 w-4" /> Continue Shopping
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Shopping Cart</h1>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-24 w-24 shrink-0 rounded-xl bg-zinc-100 object-cover"
              />
              <div className="flex-1">
                <Link to={`/products/${item._id}`} className="font-semibold text-zinc-900 hover:underline">
                  {item.name}
                </Link>
                <p className="mt-0.5 text-xs text-zinc-500">{item.category}</p>
                <p className="mt-1 text-sm font-bold text-zinc-900">{formatINR(item.price)}</p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center rounded-full border border-zinc-200 p-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item._id)}
                  className="rounded-full p-2 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6">
          <h2 className="text-lg font-semibold text-zinc-900">Order Summary</h2>
          <div className="mt-4 space-y-2.5 border-b border-zinc-200 pb-4 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Shipping</span>
              <span className="text-emerald-600">Free</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-base font-bold text-zinc-900">
            <span>Total</span>
            <span>{formatINR(cartSubtotal)}</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Proceed to Checkout <ArrowRight className="h-4 w-4" />
          </button>

          <Link
            to="/shop"
            className="mt-3 block text-center text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
