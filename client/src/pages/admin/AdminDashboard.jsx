import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Package, ShoppingCart, IndianRupee, Users, ArrowRight } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatINR, formatDate, getStatusBadgeClass } from '../../utils/formatters';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await adminService.getDashboard();
        setStats(data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#183D35] border-t-transparent" />
      </div>
    );
  }

  const cards = [
    { label: 'Verified Revenue', value: formatINR(stats?.totalRevenue || 0), icon: IndianRupee },
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: ShoppingCart },
    { label: 'Active Products', value: stats?.totalProducts || 0, icon: Package },
    { label: 'Customers', value: stats?.totalCustomers || 0, icon: Users },
  ];

  const paymentSummary = stats?.paymentStatusSummary || {};
  const orderSummary = stats?.orderStatusSummary || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#252925]">Dashboard Overview</h1>
          <p className="mt-1 text-xs text-[#77766E]">
            Live store performance, verified revenue, and fulfillment status.
          </p>
        </div>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#183D35] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#132E28]"
        >
          Manage Orders <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-5 shadow-xs transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#77766E]">{card.label}</span>
                <Icon className="h-4 w-4 text-[#C47758]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#183D35]">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Payment & Fulfillment Breakdown */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Paid', count: paymentSummary.paid || 0 },
          { label: 'Pending Pay', count: paymentSummary.pending || 0 },
          { label: 'Failed Pay', count: paymentSummary.failed || 0 },
          { label: 'Processing', count: orderSummary.processing || 0 },
          { label: 'Shipped', count: orderSummary.shipped || 0 },
          { label: 'Delivered', count: orderSummary.delivered || 0 },
        ].map((item) => (
          <Link
            key={item.label}
            to="/admin/orders"
            className="rounded-xl border border-[#E9DFD1] bg-[#FFFDF8] p-4 transition hover:border-[#183D35]"
          >
            <p className="text-xs font-medium text-[#77766E]">{item.label}</p>
            <p className="mt-1 text-xl font-bold text-[#252925]">{item.count}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFDF8] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#252925]">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-[#183D35] hover:underline">
            View all →
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E9DFD1] text-xs text-[#77766E]">
                <th className="pb-3 font-medium">Order</th>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Products</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Payment</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9DFD1]/60">
              {(stats?.recentOrders || []).map((order) => (
                <tr key={order._id} className="hover:bg-[#F5F0E8]/50">
                  <td className="py-3 font-mono text-xs font-semibold text-[#252925]">
                    #AURA-{order._id.slice(-6).toUpperCase()}
                  </td>
                  <td className="py-3">
                    <p className="text-xs font-medium text-[#252925]">{order.user?.name || 'Customer'}</p>
                    <p className="text-[11px] text-[#77766E]">{order.user?.email}</p>
                  </td>
                  <td className="py-3 text-xs text-[#77766E]">
                    {order.items?.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                  </td>
                  <td className="py-3 text-xs text-[#77766E]">{formatDate(order.createdAt)}</td>
                  <td className="py-3 font-semibold text-[#183D35]">{formatINR(order.totalAmount)}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${getStatusBadgeClass(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${getStatusBadgeClass(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
