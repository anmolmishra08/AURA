import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Menu, X, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import SearchBar from '../common/SearchBar';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    { to: '/collections', label: 'Collections' },
    { to: '/#brand-story', label: 'About', isAnchor: true },
  ];

  return (
    <div className="sticky top-0 z-40">
      <header
        className={`border-b border-[#687C5B]/25 bg-[#183D35] text-[#F5F0E8] transition-shadow duration-300 ${
          scrolled ? 'shadow-lg shadow-[#182723]/25' : ''
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[88px] lg:px-8">
          {/* LEFT: Prominent AURA Logo */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-3 text-2xl font-bold tracking-[0.22em] text-[#FFFDF8] transition duration-300 hover:opacity-90 sm:text-[34px]"
          >
            <span className="h-3 w-3 rotate-45 bg-[#C47758] transition-transform duration-300 group-hover:rotate-90" />
            <span>AURA</span>
          </Link>

          {/* CENTER: Single-line Navigation Links */}
          <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
            {navLinks.map((item) => {
              const isActive = !item.isAnchor && location.pathname === item.to;
              const baseClass = `relative whitespace-nowrap py-1 text-base xl:text-[18px] font-medium leading-[1.4] tracking-wide transition-colors duration-250 ${
                isActive ? 'text-[#FFFDF8] font-semibold' : 'text-[#F5F0E8]/90 hover:text-[#FFFDF8]'
              } after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#C47758] after:transition-all after:duration-250 ${
                isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'
              }`;

              return item.isAnchor ? (
                <a key={item.label} href={item.to} className={baseClass}>
                  {item.label}
                </a>
              ) : (
                <Link key={item.label} to={item.to} className={baseClass}>
                  {item.label}
                </Link>
              );
            })}

            {isAuthenticated && !isAdmin && (
              <Link
                to="/my-orders"
                className={`relative whitespace-nowrap py-1 text-base xl:text-[18px] font-medium leading-[1.4] tracking-wide transition-colors duration-250 ${
                  location.pathname === '/my-orders'
                    ? 'text-[#FFFDF8] font-semibold after:w-full'
                    : 'text-[#F5F0E8]/90 hover:text-[#FFFDF8] after:w-0 hover:after:w-full'
                } after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#C47758] after:transition-all after:duration-250`}
              >
                My Orders
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#C47758] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#b56849]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}
          </nav>

          {/* RIGHT: Shopping Actions */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <SearchBar className="hidden w-48 md:block lg:w-52 xl:w-64" />

            <Link
              to="/cart"
              className="relative flex h-11 w-11 items-center justify-center rounded-md text-[#E9DFD1] transition hover:bg-[#182723] hover:text-white"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#C47758] text-[11px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="hidden items-center gap-2.5 md:flex">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-md border border-[#E9DFD1]/40 bg-[#182723]/50 px-4 py-2 text-sm font-medium text-[#FFFDF8] transition hover:border-[#C47758] hover:bg-[#182723]"
                >
                  <User className="h-4 w-4 text-[#C47758]" />
                  <span className="max-w-[110px] truncate">{user?.name}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex h-10 w-10 items-center justify-center rounded-md text-[#E9DFD1] transition hover:bg-[#182723] hover:text-white"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-3 md:flex">
                <Link
                  to="/login"
                  className="rounded-md border border-[#E9DFD1]/40 px-4 py-2 text-sm font-medium text-[#FFFDF8] transition hover:border-[#C47758] hover:bg-[#182723]"
                >
                  Sign In
                </Link>
                <Link
                  to="/shop"
                  className="rounded-md bg-[#C47758] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#b56849]"
                >
                  Shop Now
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-md text-[#E9DFD1] hover:bg-[#182723] lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-[#687C5B]/20 bg-[#183D35] px-4 pb-3 pt-2 md:hidden">
          <SearchBar className="w-full" />
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#687C5B]/30 bg-[#182723] px-4 py-5 lg:hidden">
            <div className="flex flex-col gap-3.5">
              <Link to="/" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#E9DFD1]">
                Home
              </Link>
              <Link to="/shop" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#E9DFD1]">
                Shop
              </Link>
              <a href="/#brand-story" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#E9DFD1]">
                About
              </a>
              {isAuthenticated ? (
                <>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#E9DFD1]">
                    Profile
                  </Link>
                  {!isAdmin && (
                    <Link to="/my-orders" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#E9DFD1]">
                      My Orders
                    </Link>
                  )}
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#C47758]">
                      Admin Dashboard
                    </Link>
                  )}
                  <button onClick={handleLogout} className="text-left text-base font-medium text-red-400">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#E9DFD1]">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="text-base font-medium text-[#C47758]">
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Single Announcement Bar */}
      <div className="flex h-9 items-center justify-center border-b border-[#687C5B]/20 bg-[#182723] px-4 text-center text-xs font-medium tracking-wider text-[#E9DFD1]">
        Discover our latest collection &nbsp;•&nbsp; Secure online shopping
      </div>
    </div>
  );
}
