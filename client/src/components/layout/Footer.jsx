import { Link } from 'react-router-dom';
import { Instagram, Twitter, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#183D35] bg-[#182723] text-[#E9DFD1]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="text-xl font-semibold tracking-[0.22em] text-[#FFFDF8]">
              AURA
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#E9DFD1]/75">
              Thoughtfully curated essentials designed for modern living. Crafted with enduring
              materials, honest pricing, and seamless Razorpay checkout.
            </p>
            <div className="mt-6 flex items-center gap-4 text-[#E9DFD1]/70">
              <a href="#top" aria-label="Instagram" className="transition hover:text-[#C47758]">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#top" aria-label="Twitter" className="transition hover:text-[#C47758]">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="mailto:support@aurastore.in" aria-label="Email" className="transition hover:text-[#C47758]">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C47758]">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E9DFD1]/80">
              <li>
                <Link to="/shop" className="transition hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-white">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="transition hover:text-white">
                  Track Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C47758]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E9DFD1]/80">
              <li>
                <Link to="/login" className="transition hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition hover:text-white">
                  My Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#687C5B]/25 pt-6 text-xs text-[#E9DFD1]/60 sm:flex-row">
          <p>© {new Date().getFullYear()} AURA — Modern Curated Store. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="cursor-pointer hover:text-[#E9DFD1]">Privacy Policy</span>
            <span className="cursor-pointer hover:text-[#E9DFD1]">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
