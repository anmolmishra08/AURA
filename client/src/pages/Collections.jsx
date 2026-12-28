import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productService } from '../services/productService';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';

export default function Collections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCollections = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await productService.getCollections();
        setCollections(data.collections || []);
      } catch (err) {
        setError(err.message || 'Unable to load collections');
      } finally {
        setLoading(false);
      }
    };
    fetchCollections();
  }, []);

  return (
    <div className="bg-[#F5F0E8] min-h-[75vh]">
      <section className="border-b border-[#E9DFD1] bg-[#E9DFD1]/60 px-4 py-14 text-center sm:px-6 lg:px-8">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C47758]">
          Curated Categories
        </span>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#252925] sm:text-5xl">
          Explore Collections
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#77766E] sm:text-base">
          Browse our thoughtfully organized collections crafted for everyday living.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <LoadingSkeleton count={4} />
        ) : error ? (
          <EmptyState title="Could not load collections" description={error} />
        ) : collections.length === 0 ? (
          <EmptyState
            title="No collections available"
            description="Check back soon for new curated arrivals."
            action={
              <Link
                to="/shop"
                className="rounded-md bg-[#183D35] px-6 py-2.5 text-sm font-medium text-white"
              >
                Go to Shop
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((col) => (
              <Link
                key={col.name}
                to={`/shop?category=${encodeURIComponent(col.name)}`}
                className="group overflow-hidden rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] transition duration-300 hover:-translate-y-1 hover:border-[#183D35] hover:shadow-lg"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E9DFD1]/50">
                  <img
                    src={col.image}
                    alt={col.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://placehold.co/800x600/E9DFD1/183D35?text=AURA';
                    }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h2 className="text-lg font-semibold capitalize text-[#252925]">
                      {col.name} Collection
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-[#77766E]">
                      {col.count} {col.count === 1 ? 'Product' : 'Products'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#183D35] px-3.5 py-2 text-xs font-medium text-white transition group-hover:bg-[#182723]">
                    View Collection <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
