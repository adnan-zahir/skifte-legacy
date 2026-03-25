import type React from "react";
import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";

import logo from "../../assets/skifte-logo.png";


const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
    { name: "Products", href: "/admin/products", icon: Package },
    { name: "Customers", href: "/admin/customers", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-skifte-gray-50">
      {/* Mobile sidebar */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          sidebarOpen ? "block" : "hidden"
        }`}
      >
        <div
          className="fixed inset-0 bg-skifte-black bg-opacity-25"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="fixed inset-y-0 left-0 w-64 bg-skifte-white shadow-lg">
          <div className="flex items-center justify-between h-16 px-4 border-b border-skifte-gray-200">
            <img src={logo} alt="logo" className="w-[65px] h-[40px]" />
            <button onClick={() => setSidebarOpen(false)}>
              <X size={24} />
            </button>
          </div>
          <nav className="mt-4">
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center px-4 py-3 text-sm font-medium text-skifte-gray-700 hover:bg-skifte-gray-100"
            >
              <Home size={20} className="mr-3" />
              Go to Home
            </Link>
            <div className="border-t border-skifte-gray-200 my-2" />
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-skifte-black text-skifte-white"
                      : "text-skifte-gray-700 hover:bg-skifte-gray-100"
                  }`}
                >
                  <Icon size={20} className="mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-skifte-white border-r border-skifte-gray-200">
          <div className="flex items-center h-16 px-4 border-b border-skifte-gray-200">
            <img src={logo} alt="logo" className="w-[65px] h-[40px]" />
          </div>
          <nav className="mt-4 flex-1">
            <Link
              to="/"
              className="flex items-center px-4 py-3 text-sm font-medium text-skifte-gray-700 hover:bg-skifte-gray-100"
            >
              <Home size={20} className="mr-3" />
              Go to Home
            </Link>
            <div className="border-t border-skifte-gray-200 my-2" />
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-skifte-black text-skifte-white"
                      : "text-skifte-gray-700 hover:bg-skifte-gray-100"
                  }`}
                >
                  <Icon size={20} className="mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-skifte-gray-200">
            <div className="flex items-center mb-3">
              <div className="w-8 h-8 bg-skifte-black rounded-full flex items-center justify-center">
                <span className="text-skifte-white text-sm font-medium">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-skifte-black">
                  {user?.name}
                </p>
                <p className="text-xs text-skifte-gray-500">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm text-skifte-gray-700 hover:bg-skifte-gray-100 rounded-lg transition-colors"
            >
              <LogOut size={16} className="mr-2" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        <div className="sticky top-0 z-10 bg-skifte-white border-b border-skifte-gray-200">
          <div className="flex items-center justify-between h-16 px-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-skifte-gray-700 hover:bg-skifte-gray-100"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-semibold text-skifte-black">
              {navigation.find((item) => item.href === location.pathname)
                ?.name || "Admin"}
            </h1>
            <div className="lg:hidden">
              <button
                onClick={handleLogout}
                className="p-2 rounded-md text-skifte-gray-700 hover:bg-skifte-gray-100"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
