"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Search, UserPlus, Mail, Phone, MapPin, Calendar } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../lib/api";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  hasAccount: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    lastPasswordResetAt?: string;
  };
}

const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [accountFilter, setAccountFilter] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, [searchTerm, accountFilter]);

  const fetchCustomers = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (accountFilter) params.append("hasAccount", accountFilter);

      const response = await api.get(`/customers?${params}`);
      setCustomers(response.data);
    } catch (error) {
      console.error("Failed to load customers:", error);
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  const generateAccount = async (customerId: string) => {
    try {
      const response = await api.post(
        `/customers/${customerId}/generate-account`
      );
      toast.success(
        "Account generated successfully! Login credentials sent to customer."
      );
      fetchCustomers();
    } catch (error: any) {
      console.error("Failed to generate account:", error);
      toast.error(error.response?.data?.error || "Failed to generate account");
    }
  };

  const resetPassword = async (customerId: string) => {
    try {
      const response = await api.post(
        `/customers/${customerId}/reset-password`
      );
      toast.success("Password reset successfully! New password generated.");
      // ⏩ PENTING: refresh customer list supaya tombol ikut update
      fetchCustomers();
    } catch (error: any) {
      console.error("Failed to reset password:", error);
      toast.error(error.response?.data?.error || "Failed to reset password");
    }
  };

  const generateNewPassword = async (customerId: string) => {
    try {
      const response = await api.post(
        `/customers/${customerId}/generate-new-password`
      );
      toast.success("New password generated successfully!");
      fetchCustomers();
    } catch (error: any) {
      console.error("Failed to generate new password:", error);
      toast.error(
        error.response?.data?.error || "Failed to generate new password"
      );
    }
  };
  

  const filterOptions = [
    { value: "", label: "All Customers" },
    { value: "true", label: "Has Account" },
    { value: "false", label: "No Account" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-skifte-black"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-skifte-black">Customers</h1>
        <p className="text-skifte-gray-600">
          Manage customer accounts and generate login credentials
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-skifte-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
          />
        </div>

        <select
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
          className="px-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
        >
          {filterOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Customers Table */}
      <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-skifte-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Customer
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Contact
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Address
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Account Status
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Joined
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="border-b border-skifte-gray-100"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-skifte-black rounded-full flex items-center justify-center mr-3">
                        <span className="text-skifte-white text-sm font-medium">
                          {customer.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-skifte-black">
                          {customer.name}
                        </p>
                        <p className="text-sm text-skifte-gray-600 flex items-center gap-1">
                          <Mail size={12} />
                          {customer.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {customer.phone ? (
                      <p className="text-sm text-skifte-gray-600 flex items-center gap-1">
                        <Phone size={12} />
                        {customer.phone}
                      </p>
                    ) : (
                      <span className="text-sm text-skifte-gray-400">
                        No phone
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {customer.address ? (
                      <p className="text-sm text-skifte-gray-600 flex items-start gap-1 max-w-xs">
                        <MapPin size={12} className="mt-0.5 flex-shrink-0" />
                        <span className="truncate">{customer.address}</span>
                      </p>
                    ) : (
                      <span className="text-sm text-skifte-gray-400">
                        No address
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        customer.hasAccount
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {customer.hasAccount ? "Has Account" : "No Account"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-sm text-skifte-gray-600 flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {customer.hasAccount ? (
                        customer.user?.isPasswordGenerated ? (
                          <button
                            onClick={() => generateNewPassword(customer.id)}
                            className="px-3 py-1 rounded text-xs bg-blue-700 text-white hover:bg-blue-950 transition-colors"
                          >
                            Generate New Password
                          </button>
                        ) : (
                          <button
                            onClick={() => resetPassword(customer.id)}
                            className="px-3 py-1 rounded text-xs bg-skifte-gray-600 text-white hover:bg-skifte-gray-700 transition-colors"
                          >
                            Reset Password
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => generateAccount(customer.id)}
                          className="bg-skifte-black text-white px-3 py-1 rounded text-xs hover:bg-skifte-gray-800 transition-colors flex items-center gap-1"
                        >
                          <UserPlus size={12} />
                          Generate Account
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {customers.length === 0 && (
          <div className="text-center py-12">
            <UserPlus className="mx-auto h-12 w-12 text-skifte-gray-400 mb-4" />
            <p className="text-skifte-gray-500">No customers found</p>
            <p className="text-sm text-skifte-gray-400 mt-1">
              Customers will appear here when they join through the "Join Us"
              form
            </p>
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="bg-skifte-gray-50 rounded-lg p-6">
        <h3 className="font-semibold text-skifte-black mb-2">
          Account Management
        </h3>
        <div className="text-sm text-skifte-gray-600 space-y-1">
          <p>
            • <strong>Generate Account:</strong> Creates login credentials for
            customers who joined via "Join Us" form
          </p>
          <p>
            • <strong>Reset Password:</strong> Generates new password and sends
            it to the customer's email
          </p>
          <p>
            • Login credentials are automatically sent to the customer's email
            address
          </p>
          <p>
            • Customers can use these credentials to access the store and place
            orders
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminCustomers;
