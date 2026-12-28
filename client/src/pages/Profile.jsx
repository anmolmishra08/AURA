import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  MapPin,
  Heart,
  ShieldCheck,
  Package,
  LogOut,
  Trash2,
  Plus,
  ShoppingBag,
  Eye,
  EyeOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { authService } from '../services/authService';
import { formatINR, formatDate } from '../utils/formatters';
import ConfirmationModal from '../components/common/ConfirmationModal';

export default function Profile() {
  const { user, isAdmin, logout, refreshUser } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [logoutModal, setLogoutModal] = useState(false);

  // Personal info state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Password state
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  // Address Book state
  const [addrForm, setAddrForm] = useState({
    fullName: '',
    phone: '',
    houseNo: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
  });
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  // Wishlist state
  const [wishlist, setWishlist] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
  }, [user]);

  useEffect(() => {
    if (tab === 'wishlist' && !isAdmin) {
      setLoadingWishlist(true);
      authService
        .getWishlist()
        .then((d) => setWishlist(d.wishlist || []))
        .catch(() => {})
        .finally(() => setLoadingWishlist(false));
    }
  }, [tab, isAdmin]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authService.updateProfile(profileForm);
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPw(true);
    try {
      await authService.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      await authService.addAddress(addrForm);
      await refreshUser();
      toast.success('Address saved');
      setShowAddrForm(false);
      setAddrForm({
        fullName: '',
        phone: '',
        houseNo: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        isDefault: false,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await authService.deleteAddress(addressId);
      await refreshUser();
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      const data = await authService.removeFromWishlist(productId);
      setWishlist(data.wishlist || []);
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    setLogoutModal(false);
    navigate('/login');
  };

  const navItems = [
    { key: 'overview', label: 'My Profile', icon: User },
    { key: 'personal', label: 'Personal Info', icon: User },
    { key: 'password', label: 'Change Password', icon: Lock },
    ...(!isAdmin
      ? [
          { key: 'addresses', label: 'Address Book', icon: MapPin },
          { key: 'wishlist', label: 'Wishlist', icon: Heart },
        ]
      : []),
    { key: 'security', label: 'Account Security', icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#183D35] text-2xl font-bold text-[#FFFDF8]">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#252925]">{user?.name}</h1>
            <p className="text-sm text-[#77766E]">{user?.email}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="rounded-full bg-[#183D35]/10 px-2.5 py-0.5 text-xs font-semibold capitalize text-[#183D35]">
                {user?.role}
              </span>
              {user?.createdAt && (
                <span className="text-xs text-[#77766E]">
                  Member since {formatDate(user.createdAt)}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTab('personal')}
          className="rounded-full border border-[#183D35]/30 px-5 py-2 text-xs font-semibold text-[#183D35] transition hover:bg-[#183D35] hover:text-white"
        >
          Edit Profile
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Sidebar */}
        <aside className="space-y-1.5 rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-4 h-fit">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-[#183D35] text-white' : 'text-[#252925] hover:bg-[#F5F0E8]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}

          {!isAdmin ? (
            <Link
              to="/my-orders"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#252925] transition hover:bg-[#F5F0E8]"
            >
              <Package className="h-4 w-4" /> My Orders
            </Link>
          ) : (
            <Link
              to="/admin"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#C47758] transition hover:bg-[#F5F0E8]"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Dashboard
            </Link>
          )}

          <button
            type="button"
            onClick={() => setLogoutModal(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </aside>

        {/* Content */}
        <section className="rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-6 lg:col-span-3">
          {tab === 'overview' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#252925]">Account Overview</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/50 p-4">
                  <p className="text-xs text-[#77766E]">Full Name</p>
                  <p className="mt-1 text-sm font-semibold text-[#252925]">{user?.name}</p>
                </div>
                <div className="rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/50 p-4">
                  <p className="text-xs text-[#77766E]">Email Address</p>
                  <p className="mt-1 text-sm font-semibold text-[#252925]">{user?.email}</p>
                </div>
                <div className="rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/50 p-4">
                  <p className="text-xs text-[#77766E]">Phone</p>
                  <p className="mt-1 text-sm font-semibold text-[#252925]">{user?.phone || 'Not set'}</p>
                </div>
                <div className="rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/50 p-4">
                  <p className="text-xs text-[#77766E]">Saved Addresses</p>
                  <p className="mt-1 text-sm font-semibold text-[#252925]">
                    {user?.addresses?.length || 0}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'personal' && (
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
              <h2 className="text-lg font-bold text-[#252925]">Personal Information</h2>
              <div>
                <label className="block text-xs font-medium text-[#77766E]">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E9DFD1] px-4 py-2.5 text-sm outline-none focus:border-[#183D35]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#77766E]">Email Address</label>
                <input
                  type="email"
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E9DFD1] px-4 py-2.5 text-sm outline-none focus:border-[#183D35]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#77766E]">Phone Number</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E9DFD1] px-4 py-2.5 text-sm outline-none focus:border-[#183D35]"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-full bg-[#183D35] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#132E28] disabled:opacity-50"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}

          {tab === 'password' && (
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
              <h2 className="text-lg font-bold text-[#252925]">Change Password</h2>
              <div>
                <label className="block text-xs font-medium text-[#77766E]">Current Password</label>
                <div className="relative mt-1">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    className="w-full rounded-xl border border-[#E9DFD1] px-4 py-2.5 pr-10 text-sm outline-none focus:border-[#183D35]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77766E]"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#77766E]">New Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E9DFD1] px-4 py-2.5 text-sm outline-none focus:border-[#183D35]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#77766E]">Confirm New Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E9DFD1] px-4 py-2.5 text-sm outline-none focus:border-[#183D35]"
                />
              </div>
              <button
                type="submit"
                disabled={savingPw}
                className="rounded-full bg-[#183D35] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#132E28] disabled:opacity-50"
              >
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}

          {tab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#252925]">Address Book</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm(!showAddrForm)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#183D35] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Address
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="grid grid-cols-1 gap-3 rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/50 p-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    required
                    placeholder="Phone Number"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    placeholder="House / Flat No."
                    value={addrForm.houseNo}
                    onChange={(e) => setAddrForm({ ...addrForm, houseNo: e.target.value })}
                    className="rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    required
                    placeholder="Street Address"
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    className="rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    required
                    placeholder="Postal Code"
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                    className="rounded-lg border border-[#E9DFD1] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <div className="flex items-center justify-end gap-2 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={savingAddr}
                      className="rounded-full bg-[#183D35] px-5 py-2 text-xs font-semibold text-white"
                    >
                      {savingAddr ? 'Saving...' : 'Save Address'}
                    </button>
                  </div>
                </form>
              )}

              {(user?.addresses || []).length === 0 ? (
                <p className="text-sm text-[#77766E]">No saved addresses yet.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {user.addresses.map((addr) => (
                    <div key={addr._id} className="rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/40 p-4">
                      <div className="flex items-start justify-between">
                        <p className="text-sm font-semibold text-[#252925]">{addr.fullName}</p>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#77766E]">
                        {addr.houseNo ? `${addr.houseNo}, ` : ''}
                        {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="mt-1 text-xs text-[#77766E]">Phone: {addr.phone}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#252925]">Wishlist</h2>
              {loadingWishlist ? (
                <p className="text-sm text-[#77766E]">Loading wishlist...</p>
              ) : wishlist.length === 0 ? (
                <p className="text-sm text-[#77766E]">Your wishlist is empty.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {wishlist.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-3 rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/40 p-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link to={`/products/${item._id}`} className="truncate text-sm font-semibold text-[#252925] hover:underline">
                          {item.name}
                        </Link>
                        <p className="text-xs font-bold text-[#183D35]">{formatINR(item.price)}</p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            onClick={() => addToCart(item, 1)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#183D35] px-3 py-1 text-[11px] font-medium text-white"
                          >
                            <ShoppingBag className="h-3 w-3" /> Add to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveWishlist(item._id)}
                            className="text-[11px] text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#252925]">Account Security</h2>
              <div className="rounded-xl border border-[#E9DFD1] bg-[#F5F0E8]/50 p-4 text-sm space-y-2">
                <p>
                  <span className="text-[#77766E]">Account Email:</span>{' '}
                  <span className="font-semibold text-[#252925]">{user?.email}</span>
                </p>
                <p>
                  <span className="text-[#77766E]">Role:</span>{' '}
                  <span className="font-semibold capitalize text-[#252925]">{user?.role}</span>
                </p>
                <p>
                  <span className="text-[#77766E]">Status:</span>{' '}
                  <span className="font-semibold text-emerald-700">Active</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('password')}
                className="rounded-full border border-[#183D35]/30 px-5 py-2 text-xs font-semibold text-[#183D35] hover:bg-[#183D35] hover:text-white"
              >
                Change Password
              </button>
            </div>
          )}
        </section>
      </div>

      <ConfirmationModal
        isOpen={logoutModal}
        title="Sign Out"
        message="Are you sure you want to sign out of your AURA account?"
        confirmLabel="Sign Out"
        onConfirm={handleLogout}
        onCancel={() => setLogoutModal(false)}
      />
    </div>
  );
}
