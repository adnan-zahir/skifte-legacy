"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import {
  Search,
  Package,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Check,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../lib/api";

const Tracking = () => {
  const { orderNumber: urlOrderNumber } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(!!urlOrderNumber);
  const [confirmingDelivery, setConfirmingDelivery] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    defaultValues: {
      orderNumber: urlOrderNumber || "",
    },
  });

  useEffect(() => {
    if (urlOrderNumber) {
      setValue("orderNumber", urlOrderNumber);
      fetchOrder(urlOrderNumber);
    }
  }, [urlOrderNumber, setValue]);

  const fetchOrder = async (orderNum) => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/track/${orderNum}`);
      setOrder(response.data);
      setSearched(true);
    } catch (error) {
      console.error("Track order error:", error);
      if (error.response?.status === 404) {
        toast.error("Order not found. Please check your order number.");
      } else {
        toast.error("Failed to track order. Please try again.");
      }
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    if (data.orderNumber !== urlOrderNumber) {
      navigate(`/tracking/${data.orderNumber}`);
    } else {
      fetchOrder(data.orderNumber);
    }
  };

  const confirmDelivery = async () => {
    if (!order) return;

    setConfirmingDelivery(true);
    try {
      await api.put(`/orders/${order.id}`, { status: "DELIVERED" });
      setOrder({ ...order, status: "DELIVERED" });
      toast.success("Thank you! Order marked as delivered.");
    } catch (error) {
      console.error("Failed to confirm delivery:", error);
      toast.error("Failed to confirm delivery. Please try again.");
    } finally {
      setConfirmingDelivery(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "PENDING":
        return <Clock className="text-amber-500" size={20} />;
      case "PAID":
        return <CheckCircle className="text-blue-500" size={20} />;
      case "PACKED":
        return <Package className="text-purple-500" size={20} />;
      case "SHIPPED":
        return <Truck className="text-orange-500" size={20} />;
      case "DELIVERED":
        return <CheckCircle className="text-emerald-500" size={20} />;
      case "CANCELLED":
        return <Clock className="text-red-500" size={20} />;
      default:
        return <Clock className="text-gray-500" size={20} />;
    }
  };

  const getStatusColor = (status) => {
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

  const getStatusSteps = (currentStatus) => {
    const steps = [
      {
        key: "PENDING",
        label: "Order Placed",
        description: "Your order has been received",
      },
      {
        key: "PAID",
        label: "Payment Confirmed",
        description: "Payment has been processed",
      },
      {
        key: "PACKED",
        label: "Order Packed",
        description: "Your items are being prepared",
      },
      {
        key: "SHIPPED",
        label: "Shipped",
        description: "Your order is on the way",
      },
      {
        key: "DELIVERED",
        label: "Delivered",
        description: "Order has been delivered",
      },
    ];

    const currentIndex = steps.findIndex((step) => step.key === currentStatus);

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      current: index === currentIndex,
    }));
  };

  return (
    <div className="min-h-screen bg-skifte-white py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-skifte-black mb-4">
            Track Your Order
          </h1>
          <p className="text-lg text-skifte-gray-600">
            Enter your order number to check the status of your delivery.
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-skifte-gray-50 rounded-lg p-8 mb-8">
          <form onSubmit={handleSubmit(onSubmit)} className="max-w-md mx-auto">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="orderNumber"
                  className="block text-sm font-medium text-skifte-gray-700 mb-1"
                >
                  Order Number
                </label>
                <div className="relative">
                  <input
                    {...register("orderNumber", {
                      required: "Order number is required",
                    })}
                    type="text"
                    className="w-full pl-10 pr-4 py-3 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent bg-skifte-white"
                    placeholder="Enter your order number (e.g., ORD-123456)"
                  />
                  <Search
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-skifte-gray-400"
                    size={20}
                  />
                </div>
                {errors.orderNumber && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.orderNumber.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-skifte-black text-skifte-white py-3 px-4 rounded-lg font-medium hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Tracking...
                  </>
                ) : (
                  <>
                    <Search size={16} />
                    Track Order
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Order Results */}
        {searched && !loading && (
          <>
            {order ? (
              <div className="space-y-8">
                {/* Order Info */}
                <div className="bg-skifte-white border border-skifte-gray-200 rounded-lg p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-skifte-black">
                        Order #{order.orderNumber}
                      </h2>
                      <p className="text-skifte-gray-600">
                        Placed on{" "}
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="mt-4 md:mt-0 flex items-center gap-3">
                      <span
                        className={`px-3 py-1 text-sm rounded-full border ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status.replace("_", " ")}
                      </span>
                      {order.status === "SHIPPED" && (
                        <button
                          onClick={confirmDelivery}
                          disabled={confirmingDelivery}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 text-sm font-medium"
                        >
                          {confirmingDelivery ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Confirming...
                            </>
                          ) : (
                            <>
                              <Check size={16} />
                              Confirm Delivery
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-skifte-black mb-2">
                        Customer Information
                      </h3>
                      <p className="text-skifte-gray-600">
                        {order.customerName}
                      </p>
                      <p className="text-skifte-gray-600">
                        {order.customerEmail}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-skifte-black mb-2 flex items-center gap-2">
                        <MapPin size={16} />
                        Delivery Address
                      </h3>
                      <p className="text-skifte-gray-600">{order.address}</p>
                    </div>
                  </div>
                </div>

                {/* Status Timeline */}
                <div className="bg-skifte-white border border-skifte-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-skifte-black">
                      Order Status
                    </h3>
                    {order.status === "SHIPPED" && (
                      <p className="text-sm text-skifte-gray-600">
                        Package delivered? Click "Confirm Delivery" above
                      </p>
                    )}
                  </div>
                  <div className="space-y-4">
                    {getStatusSteps(order.status).map((step, index) => (
                      <div key={step.key} className="flex items-center">
                        <div
                          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                            step.completed
                              ? "bg-skifte-black"
                              : "bg-skifte-gray-200"
                          }`}
                        >
                          {step.completed ? (
                            <CheckCircle className="text-white" size={16} />
                          ) : (
                            <div className="w-2 h-2 bg-skifte-gray-400 rounded-full"></div>
                          )}
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex items-center justify-between">
                            <h4
                              className={`font-medium ${
                                step.completed
                                  ? "text-skifte-black"
                                  : "text-skifte-gray-400"
                              }`}
                            >
                              {step.label}
                            </h4>
                            {step.current && (
                              <span className="text-sm text-skifte-gray-500">
                                Current Status
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-sm ${
                              step.completed
                                ? "text-skifte-gray-600"
                                : "text-skifte-gray-400"
                            }`}
                          >
                            {step.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Items */}
                <div className="bg-skifte-white border border-skifte-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-bold text-skifte-black mb-6">
                    Order Items
                  </h3>
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-4 border-b border-skifte-gray-100 last:border-b-0"
                      >
                        <div className="flex items-center">
                          <div className="w-16 h-16 bg-skifte-gray-100 rounded-lg mr-4 flex items-center justify-center">
                            {item.product.image ? (
                              <img
                                src={item.product.image || "/placeholder.svg"}
                                alt={item.product.name}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <Package
                                className="text-skifte-gray-400"
                                size={24}
                              />
                            )}
                          </div>
                          <div>
                            <h4 className="font-medium text-skifte-black">
                              {item.product.name}
                            </h4>
                            <p className="text-sm text-skifte-gray-600">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-skifte-black">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 pt-4 border-t border-skifte-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-skifte-black">
                        Total Amount
                      </span>
                      <span className="text-lg font-bold text-skifte-black">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="mx-auto h-16 w-16 text-skifte-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-skifte-black mb-2">
                  Order Not Found
                </h3>
                <p className="text-skifte-gray-600">
                  We couldn't find an order with that number. Please check your
                  order number and try again.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Tracking;
