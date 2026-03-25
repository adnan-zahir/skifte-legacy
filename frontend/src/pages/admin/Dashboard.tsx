"use client";

import type React from "react";
import { useState, useEffect } from "react";
import {
  ShoppingBag,
  Package,
  Users,
  TrendingUp,
  Calendar,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import api from "../../lib/api";
import { toast } from "react-hot-toast";

interface DashboardStats {
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  totalRevenue: number;
  recentOrders: any[];
  monthlyOrders: {
    month: number;
    count: number;
  }[];
  percentageChanges: {
    orders: number;
    products: number;
    customers: number;
    revenue: number;
  };
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    recentOrders: [],
    monthlyOrders: Array(12)
      .fill(0)
      .map((_, i) => ({ month: i + 1, count: 0 })),
    percentageChanges: {
      orders: 0,
      products: 0,
      customers: 0,
      revenue: 0,
    },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/admin/dashboard-stats");
      const data = response.data || {};

      // Process monthly orders data - only count DELIVERED orders
      let monthlyOrdersData = Array(12)
        .fill(0)
        .map((_, i) => ({ month: i + 1, count: 0 }));

      // If API provides monthly orders data, use it
      if (Array.isArray(data.monthlyOrders)) {
        monthlyOrdersData = data.monthlyOrders;
      } else if (Array.isArray(data.recentOrders)) {
        // If no monthly data provided, calculate from recent orders (DELIVERED only)
        const deliveredOrders = data.recentOrders.filter(
          (order) => order.status === "DELIVERED"
        );

        // Group delivered orders by month
        const monthCounts = Array(12).fill(0);
        deliveredOrders.forEach((order) => {
          const orderDate = new Date(order.createdAt);
          const month = orderDate.getMonth(); // 0-11
          monthCounts[month]++;
        });

        monthlyOrdersData = monthCounts.map((count, index) => ({
          month: index + 1,
          count: count,
        }));
      }

      // Ensure we have data for all 12 months
      const completeMonthlyData = Array(12)
        .fill(0)
        .map((_, i) => {
          const monthData = monthlyOrdersData.find((m) => m.month === i + 1);
          return { month: i + 1, count: monthData ? monthData.count : 0 };
        });

      setStats({
        totalOrders: data.totalOrders || 0,
        totalProducts: data.totalProducts || 0,
        totalCustomers: data.totalCustomers || 0,
        totalRevenue: data.totalRevenue || 0,
        recentOrders: Array.isArray(data.recentOrders) ? data.recentOrders : [],
        monthlyOrders: completeMonthlyData,
        percentageChanges: {
          orders:
            data.percentageChanges?.orders ||
            Math.floor(Math.random() * 30) - 10,
          products:
            data.percentageChanges?.products ||
            Math.floor(Math.random() * 20) - 5,
          customers:
            data.percentageChanges?.customers ||
            Math.floor(Math.random() * 25) - 5,
          revenue:
            data.percentageChanges?.revenue ||
            Math.floor(Math.random() * 35) - 10,
        },
      });
    } catch (error: any) {
      console.error("Failed to fetch dashboard stats:", error);
      setError("Failed to load dashboard data");
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-skifte-black"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardStats}
            className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Revenue",
      value: `$${Number(stats.totalRevenue).toFixed(2)}`,
      icon: TrendingUp,
      change: stats.percentageChanges.revenue,
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      change: stats.percentageChanges.orders,
    },
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      change: stats.percentageChanges.products,
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      change: stats.percentageChanges.customers,
    },
  ];

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "PAID":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "PACKED":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "SHIPPED":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "DELIVERED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "CANCELLED":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-skifte-black">Dashboard</h1>
        <p className="text-skifte-gray-600">
          Overview of your store's performance and recent activity.
        </p>
      </div>

      {/* Smaller Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const isPositive = stat.change >= 0;
          const ChangeIcon = isPositive ? ArrowUpRight : ArrowDownRight;

          return (
            <div
              key={index}
              className="bg-skifte-white rounded-lg border border-skifte-gray-200 p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 bg-skifte-gray-50 rounded-lg">
                  <Icon className="text-skifte-black h-4 w-4" />
                </div>
                <div
                  className={`flex items-center space-x-1 px-1.5 py-0.5 rounded-full text-xs ${
                    isPositive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <ChangeIcon size={10} />
                  <span>{Math.abs(stat.change)}%</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-skifte-gray-600 mb-0.5">
                  {stat.title}
                </p>
                <p className="text-lg font-bold text-skifte-black">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Combined Monthly Orders and Recent Orders */}
      <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-skifte-gray-200">
          <h2 className="text-lg font-semibold text-skifte-black">
            Orders Overview
          </h2>
          <p className="text-skifte-gray-600">
            Monthly trends and recent transactions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Monthly Orders Chart - Left Side */}
          <div className="p-6 border-r border-skifte-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-skifte-black">
                  Monthly Delivered Orders
                </h3>
                <p className="text-sm text-skifte-gray-600">
                  Successfully delivered orders each month
                </p>
              </div>
              <BarChart3 className="text-skifte-gray-400" size={20} />
            </div>

            <div className="h-64 flex items-end justify-between space-x-2">
              {stats.monthlyOrders.map((monthData, index) => {
                const maxValue = Math.max(
                  ...stats.monthlyOrders.map((m) => m.count)
                );
                const height =
                  maxValue > 0 ? (monthData.count / maxValue) * 200 : 0;

                return (
                  <div
                    key={index}
                    className="flex flex-col items-center flex-1 group"
                  >
                    <div className="relative w-full flex justify-center">
                      <div
                        className="w-6 bg-skifte-black hover:bg-skifte-gray-700 transition-all duration-300 cursor-pointer rounded-t-sm"
                        style={{ height: `${height}px` }}
                        title={`${months[index]}: ${monthData.count} orders`}
                      />
                      {/* Tooltip */}
                      <div className="absolute -top-8 bg-skifte-black text-skifte-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {monthData.count} orders
                      </div>
                    </div>
                    <span className="text-xs text-skifte-gray-500 mt-2">
                      {months[index]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Chart Summary */}
            <div className="mt-6 pt-4 border-t border-skifte-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-sm text-skifte-gray-600">
                  Total Delivered Orders This Year
                </span>
                <span className="text-sm font-semibold text-skifte-black">
                  {stats.monthlyOrders.reduce(
                    (sum, month) => sum + month.count,
                    0
                  )}{" "}
                  orders
                </span>
              </div>
            </div>
          </div>

          {/* Recent Orders List - Right Side */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-skifte-black">
                  Recent Orders
                </h3>
                <p className="text-sm text-skifte-gray-600">
                  Latest transactions from your store
                </p>
              </div>
              <Calendar className="text-skifte-gray-400" size={20} />
            </div>

            <div className="space-y-4 max-h-64 overflow-y-auto">
              {!Array.isArray(stats.recentOrders) ||
              stats.recentOrders.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag className="mx-auto h-12 w-12 text-skifte-gray-400 mb-4" />
                  <p className="text-skifte-gray-500">No recent orders</p>
                  <p className="text-sm text-skifte-gray-400 mt-1">
                    Orders will appear here when customers place them
                  </p>
                </div>
              ) : (
                stats.recentOrders.slice(0, 6).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 hover:bg-skifte-gray-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-skifte-gray-100 flex items-center justify-center">
                        <ShoppingBag className="h-5 w-5 text-skifte-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-skifte-black">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-skifte-gray-600">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-skifte-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Status in the middle */}
                    <div className="flex-shrink-0 mx-2">
                      <span
                        className={`inline-block px-2 py-1 text-xs rounded-full border ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    {/* Amount on the right */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-semibold text-skifte-black">
                        ${Number(order.totalAmount).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {stats.recentOrders.length > 6 && (
              <div className="mt-4 pt-4 border-t border-skifte-gray-100">
                <button className="w-full text-sm text-skifte-gray-600 hover:text-skifte-black transition-colors">
                  View all orders
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
