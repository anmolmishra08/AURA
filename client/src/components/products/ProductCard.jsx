import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { formatINR, resolveImageUrl, FALLBACK_IMAGE } from '../../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const outOfStock = product.stock <= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] transition duration-300 hover:-translate-y-1 hover:border-[#687C5B]/50 hover:shadow-lg hover:shadow-[#183D35]/10"
    >
      <Link to={`/products/${product._id}`} className="relative aspect-square overflow-hidden bg-[#E9DFD1]/50">
        <img
          src={resolveImageUrl(product.image)}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-md bg-[#182723]/90 px-2.5 py-1 text-[11px] font-medium text-[#F5F0E8]">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#687C5B]">
          {product.category}
        </span>
        <Link
          to={`/products/${product._id}`}
          className="mt-1 line-clamp-1 text-base font-semibold text-[#252925] transition hover:text-[#183D35]"
        >
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-[#77766E]">{product.description}</p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-base font-bold text-[#183D35]">{formatINR(product.price)}</span>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#183D35] px-3.5 py-2 text-xs font-medium text-[#FFFDF8] transition hover:bg-[#182723] disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
