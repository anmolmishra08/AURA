import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, CheckCircle2, Zap } from 'lucide-react';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { formatINR, resolveImageUrl, FALLBACK_IMAGE } from '../utils/formatters';
import ProductCard from '../components/products/ProductCard';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await productService.getById(id);
        setProduct(data.product);
        setQuantity(1);

        if (data.product?.category) {
          const relData = await productService.getAll({
            category: data.product.category,
            limit: 4,
          });
          setRelated((relData.products || []).filter((p) => p._id !== id));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid animate-pulse grid-cols-1 gap-10 md:grid-cols-2">
          <div className="aspect-square rounded-xl bg-zinc-200" />
          <div className="space-y-4 py-6">
            <div className="h-8 w-3/4 rounded bg-zinc-200" />
            <div className="h-6 w-1/4 rounded bg-zinc-200" />
            <div className="h-24 w-full rounded bg-zinc-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-semibold text-[#171717]">Product not found</h2>
        <p className="mt-2 text-sm text-[#777777]">{error || 'This product may no longer be available.'}</p>
        <Link to="/shop" className="mt-6 inline-block rounded-md bg-[#171717] px-6 py-2.5 text-sm font-medium text-white">
          Back to Shop
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-[#777777] hover:text-[#171717]">
        <ArrowLeft className="h-4 w-4" /> Back to Shop
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-[#F7F7F7]">
          <img
            src={resolveImageUrl(product.image)}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
            {product.category}
          </span>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-4 text-2xl font-semibold text-[#171717]">{formatINR(product.price)}</p>

          <div className="mt-4 flex items-center gap-2">
            {outOfStock ? (
              <span className="rounded-md bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                Out of Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> In Stock ({product.stock} available)
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-[#777777] sm:text-base">
            {product.description}
          </p>

          {!outOfStock && (
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-md border border-zinc-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded text-[#222222] hover:bg-[#F7F7F7]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="flex h-9 w-9 items-center justify-center rounded text-[#222222] hover:bg-[#F7F7F7]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product, quantity)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[#171717] bg-white px-6 py-3 text-sm font-medium text-[#171717] transition hover:bg-[#F7F7F7]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#171717] px-8 py-3.5 text-sm font-medium text-white transition hover:bg-zinc-800"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-zinc-200 pt-12">
          <h2 className="text-2xl font-semibold text-[#171717]">Related Products</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
