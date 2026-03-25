"use client";

import type React from "react";
import { useState, useEffect } from "react";
import {
  Search,
  Eye,
  Package,
  Truck,
  CheckCircle,
  X,
  FileText,
  User,
  MapPin,
  CreditCard,
  Download,
  Printer,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../lib/api";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  totalAmount: number;
  status: "PENDING" | "PAID" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentMethod: string;
  shippingMethod: string;
  notes?: string;
  transferProof?: string;
  bankName?: string;
  bankAccount?: string;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    product: {
      name: string;
      image?: string;
    };
  }>;
}

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentProof, setShowPaymentProof] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [searchTerm, statusFilter]);

  const fetchOrders = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (statusFilter) params.append("status", statusFilter);

      const response = await api.get(`/orders?${params}`);
      setOrders(response.data);
    } catch (error) {
      console.error("Failed to load orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.put(`/orders/${orderId}`, { status: newStatus });
      toast.success("Order status updated successfully");
      fetchOrders();
      // Update selected order if it's currently open
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus as any });
      }
    } catch (error) {
      console.error("Failed to update order status:", error);
      toast.error("Failed to update order status");
    }
  };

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PACKED":
        return <Package size={16} />;
      case "SHIPPED":
        return <Truck size={16} />;
      case "DELIVERED":
        return <CheckCircle size={16} />;
      default:
        return null;
    }
  };

  const statusOptions = [
    { value: "", label: "All Status" },
    { value: "PENDING", label: "Pending" },
    { value: "PAID", label: "Paid" },
    { value: "PACKED", label: "Packed" },
    { value: "SHIPPED", label: "Shipped" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

  const handleViewPaymentProof = () => {
    if (selectedOrder?.transferProof) {
      setShowPaymentProof(true);
    } else {
      toast.info("No payment proof available for this order");
    }
  };

  const downloadPaymentProof = () => {
    if (selectedOrder?.transferProof) {
      const link = document.createElement("a");
      link.href = selectedOrder.transferProof;
      link.download = `payment-proof-${selectedOrder.orderNumber}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const printOrderInvoice = (order: Order) => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Invoice - ${order.orderNumber}</title>
            <style>
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; color: #333; line-height: 1.6; }
              .invoice-container { max-width: 800px; margin: 0 auto; }
              .header { border-bottom: 3px solid #000; padding-bottom: 20px; margin-bottom: 30px; }
              .company-info { display: flex; justify-content: space-between; align-items: start; }
              .company-name { font-size: 28px; font-weight: bold; color: #000; }
              .company-details { text-align: right; color: #666; font-size: 14px; }
              .invoice-title { font-size: 24px; font-weight: bold; margin: 30px 0 20px 0; }
              .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
              .customer-info, .order-info { flex: 1; }
              .order-info { text-align: right; }
              .info-label { font-weight: bold; color: #000; margin-bottom: 5px; }
              .items-table { width: 100%; border-collapse: collapse; margin: 30px 0; }
              .items-table th { background: #f8f9fa; padding: 12px; text-align: left; border-bottom: 2px solid #000; font-weight: bold; }
              .items-table td { padding: 12px; border-bottom: 1px solid #eee; }
              .total-section { margin-top: 30px; text-align: right; }
              .total-row { display: flex; justify-content: space-between; margin: 8px 0; max-width: 300px; margin-left: auto; }
              .total-final { font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 15px; }
              .payment-info { margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 8px; }
              .footer { margin-top: 50px; text-align: center; color: #666; font-size: 14px; border-top: 1px solid #eee; padding-top: 20px; }
              @media print { body { margin: 0; } .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="invoice-container">
              <div class="header">
                <div class="company-info">
                  <div>
                    <div class="company-name">SKIFTE STUDIO</div>
                    <div style="color: #666; margin-top: 8px; font-size: 14px;">Premium Fashion & Lifestyle</div>
                  </div>
                  <div class="company-details">
                    <div>contact@skiftestudio.com</div>
                    <div>+62 123 456 7890</div>
                    <div>Jakarta, Indonesia</div>
                  </div>
                </div>
              </div>

              <div class="invoice-title">INVOICE</div>

              <div class="invoice-details">
                <div class="customer-info">
                  <div class="info-label">Bill To:</div>
                  <div style="margin-top: 12px;">
                    <div style="font-weight: bold; margin-bottom: 4px;">${
                      order.customerName
                    }</div>
                    <div style="margin-bottom: 2px;">${
                      order.customerEmail
                    }</div>
                    <div style="margin-bottom: 8px;">${
                      order.customerPhone
                    }</div>
                    <div style="font-size: 14px; line-height: 1.5;">${
                      order.address
                    }</div>
                  </div>
                </div>
                <div class="order-info">
                  <div style="margin-bottom: 8px;"><span class="info-label">Invoice #:</span> ${
                    order.orderNumber
                  }</div>
                  <div style="margin-bottom: 8px;"><span class="info-label">Date:</span> ${new Date(
                    order.createdAt
                  ).toLocaleDateString()}</div>
                  <div style="margin-bottom: 8px;"><span class="info-label">Status:</span> ${
                    order.status
                  }</div>
                  <div><span class="info-label">Payment:</span> ${order.paymentMethod
                    .replace("_", " ")
                    .toUpperCase()}</div>
                </div>
              </div>

              <table class="items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${order.items
                    .map(
                      (item) => `
                    <tr>
                      <td>${item.product.name}</td>
                      <td>${item.quantity}</td>
                      <td>$${item.price.toFixed(2)}</td>
                      <td>$${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
              </table>

              <div class="total-section">
                <div class="total-row">
                  <span>Subtotal:</span>
                  <span>$${(
                    order.totalAmount -
                    (order.shippingMethod === "express" ? 15 : 5)
                  ).toFixed(2)}</span>
                </div>
                <div class="total-row">
                  <span>Shipping (${order.shippingMethod}):</span>
                  <span>$${
                    order.shippingMethod === "express" ? "15.00" : "5.00"
                  }</span>
                </div>
                <div class="total-row total-final">
                  <span>Total:</span>
                  <span>$${order.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              ${
                order.bankName
                  ? `
                <div class="payment-info">
                  <div class="info-label">Payment Information:</div>
                  <div style="margin-top: 12px;">
                    <div style="margin-bottom: 4px;"><strong>Bank:</strong> ${order.bankName}</div>
                    <div style="margin-bottom: 4px;"><strong>Account:</strong> ${order.bankAccount}</div>
                    <div><strong>Account Name:</strong> Skifte Studio</div>
                  </div>
                </div>
              `
                  : ""
              }

              <div class="footer">
                <div>Thank you for your business!</div>
                <div style="margin-top: 8px;">This is a computer-generated invoice.</div>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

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
        <h1 className="text-2xl font-bold text-skifte-black">Orders</h1>
        <p className="text-skifte-gray-600">
          Manage and track all customer orders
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
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-skifte-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Order
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Customer
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Amount
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Date
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-skifte-gray-100 hover:bg-skifte-gray-50"
                >
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-skifte-black">
                        {order.orderNumber}
                      </p>
                      <p className="text-sm text-skifte-gray-600">
                        {order.items.length} items
                      </p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-skifte-black">
                        {order.customerName}
                      </p>
                      <p className="text-sm text-skifte-gray-600">
                        {order.customerEmail}
                      </p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-skifte-black font-medium">
                    ${order.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value)
                      }
                      className={`px-3 py-1 text-xs rounded-full border focus:ring-2 focus:ring-skifte-black focus:outline-none ${getStatusColor(
                        order.status
                      )}`}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="PAID">Paid</option>
                      <option value="PACKED">Packed</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-sm text-skifte-gray-600">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowModal(true);
                      }}
                      className="p-2 text-skifte-gray-600 hover:text-skifte-black hover:bg-skifte-gray-100 rounded-lg transition-colors"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {orders.length === 0 && (
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-skifte-gray-400 mb-4" />
            <p className="text-skifte-gray-500">No orders found</p>
          </div>
        )}
      </div>

      {/* Compact Order Detail Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 flex-shrink-0 bg-gray-50">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Order #{selectedOrder.orderNumber}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(selectedOrder.createdAt).toLocaleDateString()} •{" "}
                  {selectedOrder.items.length} items
                </p>
              </div>
              <div className="flex items-center gap-2">
                {selectedOrder.transferProof && (
                  <button
                    onClick={handleViewPaymentProof}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                  >
                    <FileText size={14} />
                    Payment Proof
                  </button>
                )}
                <button
                  onClick={() => printOrderInvoice(selectedOrder)}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                  <Printer size={14} />
                  Print
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={18} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-3 h-full">
                {/* Left Column - Order Info */}
                <div className="lg:col-span-2 p-4 overflow-y-auto border-r border-gray-100">
                  <div className="space-y-6">
                    {/* Status and Actions */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                          selectedOrder.status
                        )}`}
                      >
                        {getStatusIcon(selectedOrder.status)}
                        {selectedOrder.status}
                      </span>
                      <select
                        value={selectedOrder.status}
                        onChange={(e) =>
                          updateOrderStatus(selectedOrder.id, e.target.value)
                        }
                        className={`px-3 py-2 rounded-lg border text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none ${getStatusColor(
                          selectedOrder.status
                        )}`}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PAID">Paid</option>
                        <option value="PACKED">Packed</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>

                    {/* Customer & Shipping Info */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-900 font-medium">
                          <User size={16} />
                          Customer
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                          <p className="font-medium text-gray-900">
                            {selectedOrder.customerName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {selectedOrder.customerEmail}
                          </p>
                          <p className="text-sm text-gray-600">
                            {selectedOrder.customerPhone}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-900 font-medium">
                          <MapPin size={16} />
                          Shipping
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                          <p className="text-sm text-gray-700">
                            {selectedOrder.address}
                          </p>
                          <p className="text-sm text-gray-600 capitalize">
                            {selectedOrder.shippingMethod} shipping
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Payment Info */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-gray-900 font-medium">
                        <CreditCard size={16} />
                        Payment
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <p className="text-sm text-gray-500">Method</p>
                            <p className="text-gray-900 capitalize">
                              {selectedOrder.paymentMethod.replace("_", " ")}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Total</p>
                            <p className="text-xl font-semibold text-gray-900">
                              ${selectedOrder.totalAmount.toFixed(2)}
                            </p>
                          </div>
                          {selectedOrder.bankName && (
                            <div>
                              <p className="text-sm text-gray-500">Bank</p>
                              <p className="text-gray-900">
                                {selectedOrder.bankName}
                              </p>
                            </div>
                          )}
                          {selectedOrder.bankAccount && (
                            <div>
                              <p className="text-sm text-gray-500">Account</p>
                              <p className="text-gray-900">
                                {selectedOrder.bankAccount}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    {selectedOrder.notes && (
                      <div className="space-y-3">
                        <h3 className="text-gray-900 font-medium">Notes</h3>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-gray-700 text-sm">
                            {selectedOrder.notes}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column - Order Items */}
                <div className="border-l border-gray-100 p-6 overflow-y-auto">
                  <h3 className="text-gray-900 font-medium mb-4">
                    Order Items
                  </h3>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center border flex-shrink-0">
                          {item.product.image ? (
                            <img
                              src={item.product.image || "/placeholder.svg"}
                              alt={item.product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <Package className="text-gray-400" size={16} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm truncate">
                            {item.product.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            Qty: {item.quantity}
                          </p>
                          <p className="text-sm font-medium text-gray-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Proof Modal */}
      {showPaymentProof && selectedOrder?.transferProof && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">
                Payment Proof - {selectedOrder.orderNumber}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={downloadPaymentProof}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Download"
                >
                  <Download size={18} />
                </button>
                <button
                  onClick={() => setShowPaymentProof(false)}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div
              className="p-4 overflow-y-auto"
              style={{ maxHeight: "calc(90vh - 80px)" }}
            >
              <img
                src={selectedOrder.transferProof || "/placeholder.svg"}
                alt="Payment Proof"
                className="w-full h-auto rounded-lg border border-gray-200 max-w-full"
                style={{ maxHeight: "70vh", objectFit: "contain" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
