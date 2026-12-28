import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, ShoppingBag, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { productService } from '../services/productService';
import ProductCard from '../components/products/ProductCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getAll({ limit: 8, sort: 'newest' });
        setProducts(data.products || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Build unique categories with a representative real product image from MongoDB
  const categoryMap = new Map();
  for (const p of products) {
    if (p.category && !categoryMap.has(p.category)) {
      categoryMap.set(p.category, p.image);
    }
  }
  const categories = Array.from(categoryMap.entries()).slice(0, 4);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Subscribed to AURA updates!');
    setEmail('');
  };

  return (
    <div className="bg-[#F5F0E8]">
      {/* Hero Banner */}
      <section className="border-b border-[#E9DFD1] bg-[#E9DFD1]/50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-5"
          >
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#C47758]">
              AURA Curated Store
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#252925] sm:text-5xl">
              Everyday Essentials. Elevated.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#77766E]">
              Discover thoughtfully selected accessories, lifestyle products, and everyday essentials
              designed to complement your modern lifestyle.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-md bg-[#183D35] px-6 py-3 text-sm font-medium text-[#FFFDF8] transition hover:bg-[#182723]"
              >
                Shop Collection <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#new-arrivals"
                className="inline-flex items-center rounded-md border border-[#183D35]/30 bg-[#FFFDF8] px-6 py-3 text-sm font-medium text-[#183D35] transition hover:bg-[#E9DFD1]"
              >
                Explore New Arrivals
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] shadow-xl shadow-[#183D35]/10">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85"
                alt="AURA curated lifestyle collection"
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Shop by Category */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#252925]">Shop by Category</h2>
              <p className="mt-1 text-sm text-[#77766E]">Browse our curated collections</p>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-wider text-[#183D35] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(([cat, img]) => (
              <Link
                key={cat}
                to={`/shop?category=${encodeURIComponent(cat)}`}
                className="group relative overflow-hidden rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] transition hover:border-[#183D35] hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E9DFD1]/50">
                  <img
                    src={img}
                    alt={cat}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between p-4">
                  <span className="text-sm font-semibold capitalize text-[#252925]">{cat}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C47758]">
                    Explore <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section id="new-arrivals" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#252925]">New Arrivals</h2>
            <p className="mt-1 text-sm text-[#77766E]">Fresh additions to the AURA catalog</p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-[#183D35] hover:underline">
            Shop all →
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lifestyle Promotional Banner */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center overflow-hidden rounded-2xl bg-[#183D35] text-[#FFFDF8] lg:grid-cols-2">
          <div className="p-8 sm:p-12">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C47758]">
              Seasonal Edit
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">
              Designed for Your Everyday.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#E9DFD1]/80">
              Clean silhouettes, dependable craftsmanship, and pieces that fit seamlessly into
              your daily routine.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#C47758] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b56849]"
            >
              Shop Collection <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="aspect-[16/10] h-full w-full overflow-hidden bg-[#182723]">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
              alt="Designed for your everyday"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Brand Story */}
      <section id="brand-story" className="bg-[#182723] text-[#F5F0E8]">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C47758]">
            The AURA Philosophy
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#FFFDF8] sm:text-3xl">
            Designed for clarity, built to last.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#E9DFD1]/80 sm:text-base">
            We believe everyday objects should be quiet, functional, and enduring. Every item in our
            store is selected for material integrity, timeless form, and honest value.
          </p>
        </div>
      </section>

      {/* Trust Section */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="flex items-start gap-4 rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#183D35] text-[#FFFDF8]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#252925]">Secure Checkout</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#77766E]">
              Razorpay-powered checkout with server-side cryptographic signature verification.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-4 rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#687C5B] text-[#FFFDF8]">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#252925]">Easy Shopping</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#77766E]">
              Live inventory validation, persistent cart, and transparent INR pricing.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-4 rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C47758] text-[#FFFDF8]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#252925]">Customer Account & Order Tracking</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#77766E]">
              View your complete order history and real-time status updates anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[#183D35] px-6 py-12 text-center text-[#FFFDF8] sm:px-12">
          <h2 className="text-2xl font-bold">Join the AURA Journal</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#E9DFD1]/80">
            Receive updates on new arrivals, restocks, and private seasonal releases.
          </p>
          <form onSubmit={handleNewsletter} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 rounded-md bg-[#182723] px-4 py-2.5 text-sm text-[#FFFDF8] placeholder-[#E9DFD1]/60 outline-none ring-1 ring-[#687C5B]/50 focus:ring-[#C47758]"
            />
            <button
              type="submit"
              className="rounded-md bg-[#C47758] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#b56849]"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
