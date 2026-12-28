import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { productService } from '../../services/productService';
import { formatINR } from '../../utils/formatters';

export default function SearchBar({ className = '' }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await productService.getAll({ search: trimmed, limit: 5 });
        setSuggestions(data.products || []);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (trimmed) {
      navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const handleSelectSuggestion = (productId) => {
    setOpen(false);
    setQuery('');
    navigate(`/products/${productId}`);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="flex h-12 items-center overflow-hidden rounded-full border border-[#E9DFD1] bg-[#FFFDF8] p-1 shadow-sm transition focus-within:border-[#C47758] focus-within:ring-2 focus-within:ring-[#C47758]/25"
      >
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search products, styles & essentials..."
          className="w-full bg-transparent px-4 py-1.5 text-[15px] text-[#1F2937] placeholder-[#77766E] outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
            }}
            className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#77766E] hover:bg-[#E9DFD1]/60 hover:text-[#1F2937]"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="submit"
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#183D35] px-4 text-xs font-semibold text-white transition hover:bg-[#C47758]"
          aria-label="Search"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </form>

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] shadow-xl">
          {loading ? (
            <div className="px-4 py-3 text-xs text-[#77766E]">Searching...</div>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-3 text-xs text-[#77766E]">
              No products found for &ldquo;{query.trim()}&rdquo;
            </div>
          ) : (
            <ul className="divide-y divide-[#E9DFD1]/60">
              {suggestions.map((item) => (
                <li key={item._id}>
                  <button
                    type="button"
                    onClick={() => handleSelectSuggestion(item._id)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-[#F5F0E8]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = 'https://placehold.co/80x80/E9DFD1/183D35?text=A';
                      }}
                      className="h-10 w-10 shrink-0 rounded-lg bg-[#E9DFD1] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1F2937]">{item.name}</p>
                      <p className="text-xs text-[#77766E]">{item.category}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#183D35]">
                      {formatINR(item.price)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
