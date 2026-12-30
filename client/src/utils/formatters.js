export const FALLBACK_IMAGE = 'https://placehold.co/600x600/E9DFD1/183D35?text=AURA';

export const resolveImageUrl = (url) => {
  if (!url) return FALLBACK_IMAGE;
  const backendOrigin = (
    import.meta.env.VITE_BACKEND_URL ||
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? 'https://aura-03wu.onrender.com' : 'http://localhost:5000')
  ).replace(/\/api\/?$/, '');

  if (url.startsWith('/uploads/')) {
    return `${backendOrigin}${url}`;
  }
  if (import.meta.env.PROD && url.startsWith('http://localhost:5000/uploads/')) {
    return url.replace('http://localhost:5000', backendOrigin);
  }
  return url;
};

export const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getStatusBadgeClass = (status) => {
  const map = {
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
    processing: 'bg-amber-50 text-amber-700 border-amber-200',
    shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
    refunded: 'bg-purple-50 text-purple-700 border-purple-200',
  };
  return map[status] || 'bg-zinc-100 text-zinc-700 border-zinc-200';
};
