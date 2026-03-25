"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Truck,
  MapPin,
  User,
  Printer,
  X,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useCart } from "../contexts/CartContext";
import api from "../lib/api";

interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  paymentMethod: string;
  shippingMethod: string;
  bankName?: string;
  bankAccount?: string;
  notes?: string;
}

interface OrderData {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  shippingMethod: string;
  bankName?: string;
  bankAccount?: string;
  createdAt: string;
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

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [bankAccounts] = useState([
    {
      id: "1",
      bankName: "Bank BJB",
      accountNumber: "1234567890",
      accountName: "Skifte Studio",
    },
    {
      id: "2",
      bankName: "BCA",
      accountNumber: "0987654321",
      accountName: "Skifte Studio",
    },
    {
      id: "3",
      bankName: "Mandiri",
      accountNumber: "1122334455",
      accountName: "Skifte Studio",
    },
  ]);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [transferProof, setTransferProof] = useState<File | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    defaultValues: {
      paymentMethod: "bank_transfer",
      shippingMethod: "standard",
      country: "Indonesia",
    },
  });

  const paymentMethod = watch("paymentMethod");
  const shippingMethod = watch("shippingMethod");

  // Redirect if cart is empty
  useEffect(() => {
    if (cartItems.length === 0 && !orderPlaced) {
      toast.error("Your cart is empty");
      navigate("/cart");
    }
  }, [cartItems, navigate, orderPlaced]);

  // Calculate totals from real cart data
  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * item.quantity,
    0
  );
  const shippingCost = shippingMethod === "express" ? 15 : 5;
  const total = subtotal + shippingCost;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      // Validate file type
      if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
        toast.error("Please upload an image or PDF file");
        return;
      }
      setTransferProof(file);
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const createOrder = async (formData: CheckoutFormData) => {
    try {
      setIsCreatingOrder(true);

      // Prepare order items for API
      const orderItems = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size || undefined,
        color: item.color || undefined,
      }));

      // Convert transfer proof to base64 if exists
      let transferProofBase64 = null;
      if (transferProof) {
        try {
          transferProofBase64 = await convertFileToBase64(transferProof);
        } catch (error) {
          console.error("Failed to convert file to base64:", error);
          toast.error("Failed to process payment proof file");
          return;
        }
      }

      // Get selected bank details
      const selectedBankDetails = bankAccounts.find(
        (bank) => bank.id === selectedBank
      );

      const orderData = {
        items: orderItems,
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        address: `${formData.address}, ${formData.city}, ${formData.postalCode}, ${formData.country}`,
        paymentMethod: formData.paymentMethod,
        shippingMethod: formData.shippingMethod,
        notes: formData.notes || "",
        transferProof: transferProofBase64,
        bankName: selectedBankDetails?.bankName,
        bankAccount: selectedBankDetails?.accountNumber,
      };

      const response = await api.post("/orders", orderData);

      if (response.data.order) {
        setOrderData(response.data.order);
        setOrderPlaced(true);
        clearCart();
        toast.success("Order created successfully!");

        // Show email notification
        if (response.data.emailSent) {
          toast.success("Order confirmation email will be sent shortly!", {
            duration: 4000,
          });
        }
      }
    } catch (error: any) {
      console.error("Create order error:", error);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.details ||
        "Failed to create order";
      toast.error(errorMessage);
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const onSubmit = async (data: CheckoutFormData) => {
    try {
      if (step === 1) {
        setStep(2);
        return;
      }

      if (step === 2) {
        if (paymentMethod === "bank_transfer" && !selectedBank) {
          toast.error("Please select a bank account");
          return;
        }

        await createOrder(data);
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error("Failed to place order. Please try again.");
    }
  };

  const handleTrackOrder = () => {
    if (orderData) {
      navigate(`/tracking/${orderData.orderNumber}`);
    }
  };

  const printInvoice = () => {
    const printContent = document.getElementById("invoice-content");
    if (printContent) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Invoice - ${orderData?.orderNumber}</title>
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
              ${printContent.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  if (orderPlaced && orderData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Success Card */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 px-8 py-12 text-center">
              <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <Check className="text-white" size={40} />
              </div>
              <h1 className="text-3xl font-bold text-white mb-3">
                Order Confirmed!
              </h1>
              <p className="text-emerald-100 text-lg">
                Thank you for choosing Skifte Studio
              </p>
              <div className="mt-6 inline-flex items-center gap-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-4 py-2">
                <span className="text-white font-mono text-sm">
                  {orderData.orderNumber}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-8">
              {/* Quick Actions */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button
                  onClick={handleTrackOrder}
                  className="flex-1 inline-flex items-center justify-center gap-3 bg-gray-900 text-white px-6 py-4 rounded-xl hover:bg-gray-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <ExternalLink size={20} />
                  Track Your Order
                </button>
                <button
                  onClick={() => setShowInvoice(true)}
                  className="flex-1 inline-flex items-center justify-center gap-3 border-2 border-gray-200 text-gray-700 px-6 py-4 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium hover:border-gray-300"
                >
                  <Printer size={20} />
                  View Invoice
                </button>
                <button
                  onClick={() => navigate("/store")}
                  className="flex-1 inline-flex items-center justify-center gap-3 bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Continue Shopping
                </button>
              </div>

              {/* Order Summary Grid */}
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                      Order Details
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Order Number</span>
                        <span className="font-mono font-medium bg-gray-100 px-2 py-1 rounded text-sm">
                          {orderData.orderNumber}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Date</span>
                        <span className="font-medium">
                          {new Date(orderData.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Status</span>
                        <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium">
                          {orderData.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                        <span className="text-gray-600">Total Amount</span>
                        <span className="font-bold text-xl text-gray-900">
                          ${orderData.totalAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      Customer Information
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <span className="text-gray-600 text-sm">Name</span>
                        <div className="font-medium">
                          {orderData.customerName}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">Email</span>
                        <div className="font-medium">
                          {orderData.customerEmail}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">Phone</span>
                        <div className="font-medium">
                          {orderData.customerPhone}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600 text-sm">Address</span>
                        <div className="font-medium text-sm leading-relaxed">
                          {orderData.address}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-gray-50 rounded-2xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  Items Ordered ({orderData.items.length})
                </h3>
                <div className="space-y-4">
                  {orderData.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100"
                    >
                      <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden">
                        <img
                          src={item.product.image || "/placeholder.svg"}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {item.product.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-600">
                          ${item.price.toFixed(2)} each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Information */}
              {orderData.bankName && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                    <CreditCard size={20} />
                    Payment Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-white rounded-xl p-4">
                      <span className="text-blue-700 font-medium text-sm">
                        Bank Name
                      </span>
                      <div className="font-semibold text-gray-900">
                        {orderData.bankName}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-4">
                      <span className="text-blue-700 font-medium text-sm">
                        Account Number
                      </span>
                      <div className="font-mono font-semibold text-gray-900">
                        {orderData.bankAccount}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-4 bg-blue-100 rounded-xl">
                    <p className="text-blue-800 text-sm font-medium">
                      💡 Please transfer the exact amount and use your order
                      number as reference.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Enhanced Invoice Modal */}
        {showInvoice && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden shadow-2xl">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50 flex-shrink-0">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Invoice Preview
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Order #{orderData.orderNumber}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={printInvoice}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
                  >
                    <Printer size={16} />
                    Print
                  </button>
                  <button
                    onClick={() => setShowInvoice(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Invoice Content */}
              <div
                className="flex-1 overflow-y-auto p-6"
                style={{ maxHeight: "calc(95vh - 80px)" }}
              >
                <div
                  id="invoice-content"
                  className="max-w-4xl mx-auto bg-white"
                >
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-start pb-6 border-b-2 border-gray-900">
                      <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                          SKIFTE STUDIO
                        </h1>
                        <p className="text-gray-600 mt-1">
                          Premium Fashion & Lifestyle
                        </p>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        <p>contact@skiftestudio.com</p>
                        <p>+62 123 456 7890</p>
                        <p>Jakarta, Indonesia</p>
                      </div>
                    </div>

                    <div className="invoice-title">INVOICE</div>

                    <div className="invoice-details">
                      <div className="customer-info">
                        <div className="info-label">Bill To:</div>
                        <div style={{ marginTop: "12px" }}>
                          <div
                            style={{ fontWeight: "bold", marginBottom: "4px" }}
                          >
                            {orderData.customerName}
                          </div>
                          <div style={{ marginBottom: "2px" }}>
                            {orderData.customerEmail}
                          </div>
                          <div style={{ marginBottom: "8px" }}>
                            {orderData.customerPhone}
                          </div>
                          <div style={{ fontSize: "14px", lineHeight: "1.5" }}>
                            {orderData.address}
                          </div>
                        </div>
                      </div>
                      <div className="order-info">
                        <div style={{ marginBottom: "8px" }}>
                          <span className="info-label">Invoice #:</span>{" "}
                          {orderData.orderNumber}
                        </div>
                        <div style={{ marginBottom: "8px" }}>
                          <span className="info-label">Date:</span>{" "}
                          {new Date(orderData.createdAt).toLocaleDateString()}
                        </div>
                        <div style={{ marginBottom: "8px" }}>
                          <span className="info-label">Status:</span>{" "}
                          {orderData.status}
                        </div>
                        <div>
                          <span className="info-label">Payment:</span>{" "}
                          {orderData.paymentMethod
                            .replace("_", " ")
                            .toUpperCase()}
                        </div>
                      </div>
                    </div>

                    <table className="items-table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Quantity</th>
                          <th>Unit Price</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderData.items.map((item) => (
                          <tr key={item.id}>
                            <td>{item.product.name}</td>
                            <td>{item.quantity}</td>
                            <td>${item.price.toFixed(2)}</td>
                            <td>${(item.price * item.quantity).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="total-section">
                      <div className="total-row">
                        <span>Subtotal:</span>
                        <span>
                          $
                          {(
                            orderData.totalAmount -
                            (orderData.shippingMethod === "express" ? 15 : 5)
                          ).toFixed(2)}
                        </span>
                      </div>
                      <div className="total-row">
                        <span>Shipping ({orderData.shippingMethod}):</span>
                        <span>
                          $
                          {orderData.shippingMethod === "express"
                            ? "15.00"
                            : "5.00"}
                        </span>
                      </div>
                      <div className="total-row total-final">
                        <span>Total:</span>
                        <span>${orderData.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>

                    {orderData.bankName && (
                      <div className="payment-info">
                        <div className="info-label">Payment Information:</div>
                        <div style={{ marginTop: "12px" }}>
                          <div style={{ marginBottom: "4px" }}>
                            <strong>Bank:</strong> {orderData.bankName}
                          </div>
                          <div style={{ marginBottom: "4px" }}>
                            <strong>Account:</strong> {orderData.bankAccount}
                          </div>
                          <div>
                            <strong>Account Name:</strong> Skifte Studio
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="footer">
                      <div>Thank you for your business!</div>
                      <div style={{ marginTop: "8px" }}>
                        This is a computer-generated invoice.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Show loading if cart is empty (redirecting)
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-skifte-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-skifte-black mx-auto mb-4"></div>
          <p className="text-skifte-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-skifte-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/cart")}
            className="inline-flex items-center text-skifte-gray-600 hover:text-skifte-black mb-4 bg-transparent border-none cursor-pointer"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Cart
          </button>
          <h1 className="text-3xl font-bold text-skifte-black">Checkout</h1>
        </div>

        {/* Steps */}
        <div className="flex mb-8 max-w-md">
          <div className="flex-1">
            <div
              className={`h-1 ${
                step >= 1 ? "bg-skifte-black" : "bg-skifte-gray-200"
              }`}
            ></div>
            <div className="flex items-center mt-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                  step >= 1
                    ? "bg-skifte-black text-skifte-white"
                    : "bg-skifte-gray-200 text-skifte-gray-600"
                }`}
              >
                1
              </div>
              <span className="ml-2 text-sm font-medium text-skifte-black">
                Shipping
              </span>
            </div>
          </div>
          <div className="flex-1">
            <div
              className={`h-1 ${
                step >= 2 ? "bg-skifte-black" : "bg-skifte-gray-200"
              }`}
            ></div>
            <div className="flex items-center mt-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                  step >= 2
                    ? "bg-skifte-black text-skifte-white"
                    : "bg-skifte-gray-200 text-skifte-gray-600"
                }`}
              >
                2
              </div>
              <span className="ml-2 text-sm font-medium text-skifte-black">
                Payment
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)}>
              {step === 1 && (
                <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <MapPin className="mr-2 text-skifte-black" size={20} />
                    <h2 className="text-xl font-semibold text-skifte-black">
                      Shipping Information
                    </h2>
                  </div>

                  <div className="space-y-6">
                    {/* Contact Information */}
                    <div>
                      <h3 className="text-lg font-medium mb-4 flex items-center text-skifte-black">
                        <User className="mr-2" size={18} />
                        Contact Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                            Full Name *
                          </label>
                          <input
                            {...register("fullName", {
                              required: "Full name is required",
                            })}
                            type="text"
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent ${
                              errors.fullName
                                ? "border-red-500"
                                : "border-skifte-gray-300"
                            }`}
                            placeholder="Enter your full name"
                          />
                          {errors.fullName && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.fullName.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                            Email *
                          </label>
                          <input
                            {...register("email", {
                              required: "Email is required",
                              pattern: {
                                value: /^\S+@\S+$/i,
                                message: "Invalid email address",
                              },
                            })}
                            type="email"
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent ${
                              errors.email
                                ? "border-red-500"
                                : "border-skifte-gray-300"
                            }`}
                            placeholder="Enter your email"
                          />
                          {errors.email && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.email.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-4">
                        <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                          Phone Number *
                        </label>
                        <input
                          {...register("phone", {
                            required: "Phone number is required",
                          })}
                          type="tel"
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent ${
                            errors.phone
                              ? "border-red-500"
                              : "border-skifte-gray-300"
                          }`}
                          placeholder="Enter your phone number"
                        />
                        {errors.phone && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.phone.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <hr className="border-skifte-gray-200" />

                    {/* Shipping Address */}
                    <div>
                      <h3 className="text-lg font-medium mb-4 text-skifte-black">
                        Shipping Address
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                            Street Address *
                          </label>
                          <input
                            {...register("address", {
                              required: "Address is required",
                            })}
                            type="text"
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent ${
                              errors.address
                                ? "border-red-500"
                                : "border-skifte-gray-300"
                            }`}
                            placeholder="Enter your street address"
                          />
                          {errors.address && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.address.message}
                            </p>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                              City *
                            </label>
                            <input
                              {...register("city", {
                                required: "City is required",
                              })}
                              type="text"
                              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent ${
                                errors.city
                                  ? "border-red-500"
                                  : "border-skifte-gray-300"
                              }`}
                              placeholder="City"
                            />
                            {errors.city && (
                              <p className="text-red-500 text-sm mt-1">
                                {errors.city.message}
                              </p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                              Postal Code *
                            </label>
                            <input
                              {...register("postalCode", {
                                required: "Postal code is required",
                              })}
                              type="text"
                              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent ${
                                errors.postalCode
                                  ? "border-red-500"
                                  : "border-skifte-gray-300"
                              }`}
                              placeholder="Postal Code"
                            />
                            {errors.postalCode && (
                              <p className="text-red-500 text-sm mt-1">
                                {errors.postalCode.message}
                              </p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                              Country *
                            </label>
                            <input
                              {...register("country", {
                                required: "Country is required",
                              })}
                              type="text"
                              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent ${
                                errors.country
                                  ? "border-red-500"
                                  : "border-skifte-gray-300"
                              }`}
                              placeholder="Country"
                            />
                            {errors.country && (
                              <p className="text-red-500 text-sm mt-1">
                                {errors.country.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <hr className="border-skifte-gray-200" />

                    {/* Shipping Method */}
                    <div>
                      <h3 className="text-lg font-medium mb-4 flex items-center text-skifte-black">
                        <Truck className="mr-2" size={18} />
                        Shipping Method
                      </h3>
                      <div className="space-y-3">
                        <label className="flex items-center p-4 border border-skifte-gray-300 rounded-lg cursor-pointer hover:bg-skifte-gray-50">
                          <input
                            {...register("shippingMethod")}
                            type="radio"
                            value="standard"
                            className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300"
                          />
                          <div className="ml-3 flex-1">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-medium text-skifte-black">
                                  Standard Shipping
                                </div>
                                <div className="text-sm text-skifte-gray-600">
                                  5-7 business days
                                </div>
                              </div>
                              <div className="font-medium text-skifte-black">
                                $5.00
                              </div>
                            </div>
                          </div>
                        </label>
                        <label className="flex items-center p-4 border border-skifte-gray-300 rounded-lg cursor-pointer hover:bg-skifte-gray-50">
                          <input
                            {...register("shippingMethod")}
                            type="radio"
                            value="express"
                            className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300"
                          />
                          <div className="ml-3 flex-1">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-medium text-skifte-black">
                                  Express Shipping
                                </div>
                                <div className="text-sm text-skifte-gray-600">
                                  2-3 business days
                                </div>
                              </div>
                              <div className="font-medium text-skifte-black">
                                $15.00
                              </div>
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                        Order Notes (Optional)
                      </label>
                      <textarea
                        {...register("notes")}
                        rows={3}
                        className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                        placeholder="Any special instructions for your order..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-skifte-black text-skifte-white py-3 px-4 rounded-lg font-medium hover:bg-skifte-gray-800 transition-colors"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <CreditCard className="mr-2 text-skifte-black" size={20} />
                    <h2 className="text-xl font-semibold text-skifte-black">
                      Payment Method
                    </h2>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="flex items-center p-4 border border-skifte-gray-300 rounded-lg cursor-pointer hover:bg-skifte-gray-50">
                        <input
                          {...register("paymentMethod")}
                          type="radio"
                          value="bank_transfer"
                          className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300"
                        />
                        <div className="ml-3 flex-1">
                          <div className="font-medium text-skifte-black">
                            Bank Transfer
                          </div>
                          <div className="text-sm text-skifte-gray-600">
                            Transfer to our bank account
                          </div>
                        </div>
                      </label>
                      <label className="flex items-center p-4 border border-skifte-gray-300 rounded-lg cursor-pointer opacity-50">
                        <input
                          type="radio"
                          value="credit_card"
                          disabled
                          className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300"
                        />
                        <div className="ml-3 flex-1">
                          <div className="font-medium text-skifte-black">
                            Credit Card
                          </div>
                          <div className="text-sm text-skifte-gray-600">
                            Coming soon
                          </div>
                        </div>
                      </label>
                    </div>

                    {paymentMethod === "bank_transfer" && (
                      <div className="space-y-4">
                        <h4 className="font-medium text-skifte-black">
                          Select Bank Account:
                        </h4>
                        <div className="space-y-3">
                          {bankAccounts.map((bank) => (
                            <div
                              key={bank.id}
                              className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                                selectedBank === bank.id
                                  ? "border-skifte-black bg-skifte-gray-50"
                                  : "border-skifte-gray-200 hover:border-skifte-gray-300"
                              }`}
                              onClick={() => setSelectedBank(bank.id)}
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="font-medium text-skifte-black">
                                    {bank.bankName}
                                  </div>
                                  <div className="text-sm text-skifte-gray-600">
                                    Account: {bank.accountNumber}
                                  </div>
                                  <div className="text-sm text-skifte-gray-600">
                                    Name: {bank.accountName}
                                  </div>
                                </div>
                                {selectedBank === bank.id && (
                                  <span className="bg-skifte-black text-skifte-white text-xs px-2 py-1 rounded">
                                    Selected
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <h5 className="font-medium text-blue-900 mb-2">
                            Payment Instructions:
                          </h5>
                          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                            <li>
                              Transfer the exact amount to the selected bank
                              account
                            </li>
                            <li>
                              Use your order number as the transfer reference
                            </li>
                            <li>
                              Upload the transfer receipt below (optional)
                            </li>
                            <li>
                              We'll process your order once payment is confirmed
                            </li>
                          </ol>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                            Upload Transfer Receipt (Optional)
                          </label>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                          />
                          {transferProof && (
                            <p className="text-sm text-green-600 mt-1">
                              File selected: {transferProof.name}
                            </p>
                          )}
                          <p className="text-xs text-skifte-gray-500 mt-1">
                            Supported formats: JPG, PNG, PDF (max 5MB)
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="flex-1 border border-skifte-gray-300 text-skifte-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-skifte-gray-50 transition-colors"
                      >
                        Back to Shipping
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || isCreatingOrder}
                        className="flex-1 bg-skifte-black text-skifte-white py-3 px-4 rounded-lg font-medium hover:bg-skifte-gray-800 transition-colors disabled:opacity-50"
                      >
                        {isSubmitting || isCreatingOrder
                          ? "Creating Order..."
                          : "Place Order"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Sticky Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 p-6">
              <h3 className="text-xl font-semibold text-skifte-black mb-4">
                Order Summary
              </h3>

              {/* Cart Items */}
              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <img
                      src={item.product?.image || "/placeholder.svg"}
                      alt={item.product?.name || "Product"}
                      className="w-16 h-16 object-cover rounded-lg border border-skifte-gray-200"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm text-skifte-black">
                        {item.product?.name}
                      </h4>
                      <p className="text-sm text-skifte-gray-600">
                        {item.size && `Size: ${item.size}`}
                        {item.size && item.color && " • "}
                        {item.color && `Color: ${item.color}`}
                      </p>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-sm text-skifte-gray-600">
                          Qty: {item.quantity}
                        </span>
                        <span className="font-medium text-skifte-black">
                          $
                          {(
                            Number(item.product?.price || 0) * item.quantity
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <hr className="border-skifte-gray-200 mb-4" />

              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-skifte-black">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-skifte-black">
                  <span>Shipping</span>
                  <span>${shippingCost.toFixed(2)}</span>
                </div>
                <hr className="border-skifte-gray-200" />
                <div className="flex justify-between font-medium text-lg text-skifte-black">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
