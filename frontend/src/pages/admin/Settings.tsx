"use client";

import type React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { User, Lock, Bell, CreditCard, Truck, Save } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";

interface ProfileFormData {
  name: string;
  email: string;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  orderNotifications: boolean;
  lowStockAlerts: boolean;
}

interface PaymentSettings {
  stripePublicKey: string;
  stripeSecretKey: string;
  paypalClientId: string;
}

interface ShippingSettings {
  standardShippingRate: number;
  expressShippingRate: number;
  freeShippingThreshold: number;
}

const AdminSettings: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailNotifications: true,
    orderNotifications: true,
    lowStockAlerts: true,
  });

  const profileForm = useForm<ProfileFormData>({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
    },
  });

  const passwordForm = useForm<PasswordFormData>();

  const paymentForm = useForm<PaymentSettings>({
    defaultValues: {
      stripePublicKey: "",
      stripeSecretKey: "",
      paypalClientId: "",
    },
  });

  const shippingForm = useForm<ShippingSettings>({
    defaultValues: {
      standardShippingRate: 5.99,
      expressShippingRate: 12.99,
      freeShippingThreshold: 50.0,
    },
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      await axios.put("/api/admin/profile", data);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("New passwords don't match");
      return;
    }

    try {
      await axios.put("/api/admin/password", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success("Password updated successfully");
      passwordForm.reset();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to update password");
    }
  };

  const onNotificationSubmit = async () => {
    try {
      await axios.put("/api/admin/notifications", notifications);
      toast.success("Notification settings updated");
    } catch (error) {
      toast.error("Failed to update notification settings");
    }
  };

  const onPaymentSubmit = async (data: PaymentSettings) => {
    try {
      await axios.put("/api/admin/payment-settings", data);
      toast.success("Payment settings updated successfully");
    } catch (error) {
      toast.error("Failed to update payment settings");
    }
  };

  const onShippingSubmit = async (data: ShippingSettings) => {
    try {
      await axios.put("/api/admin/shipping-settings", data);
      toast.success("Shipping settings updated successfully");
    } catch (error) {
      toast.error("Failed to update shipping settings");
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "password", label: "Password", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "payment", label: "Payment", icon: CreditCard },
    { id: "shipping", label: "Shipping", icon: Truck },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-skifte-black">Settings</h1>
        <p className="text-skifte-gray-600">
          Manage your account and application settings
        </p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? "bg-skifte-black text-skifte-white"
                      : "text-skifte-gray-700 hover:bg-skifte-gray-100"
                  }`}
                >
                  <Icon size={16} className="mr-3" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 p-6">
            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div>
                <h2 className="text-lg font-semibold text-skifte-black mb-4">
                  Profile Information
                </h2>
                <form
                  onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Full Name
                    </label>
                    <input
                      {...profileForm.register("name", {
                        required: "Name is required",
                      })}
                      type="text"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {profileForm.formState.errors.name && (
                      <p className="mt-1 text-sm text-red-600">
                        {profileForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Email Address
                    </label>
                    <input
                      {...profileForm.register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "Invalid email address",
                        },
                      })}
                      type="email"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {profileForm.formState.errors.email && (
                      <p className="mt-1 text-sm text-red-600">
                        {profileForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={profileForm.formState.isSubmitting}
                    className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Save size={16} />
                    {profileForm.formState.isSubmitting
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </form>
              </div>
            )}

            {/* Password Tab */}
            {activeTab === "password" && (
              <div>
                <h2 className="text-lg font-semibold text-skifte-black mb-4">
                  Change Password
                </h2>
                <form
                  onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Current Password
                    </label>
                    <input
                      {...passwordForm.register("currentPassword", {
                        required: "Current password is required",
                      })}
                      type="password"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {passwordForm.formState.errors.currentPassword && (
                      <p className="mt-1 text-sm text-red-600">
                        {passwordForm.formState.errors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      New Password
                    </label>
                    <input
                      {...passwordForm.register("newPassword", {
                        required: "New password is required",
                        minLength: {
                          value: 6,
                          message: "Password must be at least 6 characters",
                        },
                      })}
                      type="password"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {passwordForm.formState.errors.newPassword && (
                      <p className="mt-1 text-sm text-red-600">
                        {passwordForm.formState.errors.newPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      {...passwordForm.register("confirmPassword", {
                        required: "Please confirm your password",
                      })}
                      type="password"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {passwordForm.formState.errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">
                        {passwordForm.formState.errors.confirmPassword.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={passwordForm.formState.isSubmitting}
                    className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Save size={16} />
                    {passwordForm.formState.isSubmitting
                      ? "Updating..."
                      : "Update Password"}
                  </button>
                </form>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === "notifications" && (
              <div>
                <h2 className="text-lg font-semibold text-skifte-black mb-4">
                  Notification Preferences
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-skifte-black">
                        Email Notifications
                      </h3>
                      <p className="text-sm text-skifte-gray-600">
                        Receive general email notifications
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifications.emailNotifications}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          emailNotifications: e.target.checked,
                        })
                      }
                      className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300 rounded"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-skifte-black">
                        Order Notifications
                      </h3>
                      <p className="text-sm text-skifte-gray-600">
                        Get notified when new orders are placed
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifications.orderNotifications}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          orderNotifications: e.target.checked,
                        })
                      }
                      className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300 rounded"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-skifte-black">
                        Low Stock Alerts
                      </h3>
                      <p className="text-sm text-skifte-gray-600">
                        Alert when products are running low on stock
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifications.lowStockAlerts}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          lowStockAlerts: e.target.checked,
                        })
                      }
                      className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300 rounded"
                    />
                  </div>

                  <button
                    onClick={onNotificationSubmit}
                    className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors flex items-center gap-2"
                  >
                    <Save size={16} />
                    Save Preferences
                  </button>
                </div>
              </div>
            )}

            {/* Payment Tab */}
            {activeTab === "payment" && (
              <div>
                <h2 className="text-lg font-semibold text-skifte-black mb-4">
                  Payment Gateway Settings
                </h2>
                <form
                  onSubmit={paymentForm.handleSubmit(onPaymentSubmit)}
                  className="space-y-4"
                >
                  <div>
                    <h3 className="font-medium text-skifte-black mb-3">
                      Stripe Configuration
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                          Stripe Public Key
                        </label>
                        <input
                          {...paymentForm.register("stripePublicKey")}
                          type="text"
                          className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                          placeholder="pk_test_..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                          Stripe Secret Key
                        </label>
                        <input
                          {...paymentForm.register("stripeSecretKey")}
                          type="password"
                          className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                          placeholder="sk_test_..."
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-skifte-black mb-3">
                      PayPal Configuration
                    </h3>
                    <div>
                      <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                        PayPal Client ID
                      </label>
                      <input
                        {...paymentForm.register("paypalClientId")}
                        type="text"
                        className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                        placeholder="Your PayPal Client ID"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={paymentForm.formState.isSubmitting}
                    className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Save size={16} />
                    {paymentForm.formState.isSubmitting
                      ? "Saving..."
                      : "Save Payment Settings"}
                  </button>
                </form>
              </div>
            )}

            {/* Shipping Tab */}
            {activeTab === "shipping" && (
              <div>
                <h2 className="text-lg font-semibold text-skifte-black mb-4">
                  Shipping Configuration
                </h2>
                <form
                  onSubmit={shippingForm.handleSubmit(onShippingSubmit)}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Standard Shipping Rate ($)
                    </label>
                    <input
                      {...shippingForm.register("standardShippingRate", {
                        required: "Standard shipping rate is required",
                        min: { value: 0, message: "Rate must be positive" },
                      })}
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {shippingForm.formState.errors.standardShippingRate && (
                      <p className="mt-1 text-sm text-red-600">
                        {
                          shippingForm.formState.errors.standardShippingRate
                            .message
                        }
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Express Shipping Rate ($)
                    </label>
                    <input
                      {...shippingForm.register("expressShippingRate", {
                        required: "Express shipping rate is required",
                        min: { value: 0, message: "Rate must be positive" },
                      })}
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {shippingForm.formState.errors.expressShippingRate && (
                      <p className="mt-1 text-sm text-red-600">
                        {
                          shippingForm.formState.errors.expressShippingRate
                            .message
                        }
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Free Shipping Threshold ($)
                    </label>
                    <input
                      {...shippingForm.register("freeShippingThreshold", {
                        required: "Free shipping threshold is required",
                        min: {
                          value: 0,
                          message: "Threshold must be positive",
                        },
                      })}
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    />
                    {shippingForm.formState.errors.freeShippingThreshold && (
                      <p className="mt-1 text-sm text-red-600">
                        {
                          shippingForm.formState.errors.freeShippingThreshold
                            .message
                        }
                      </p>
                    )}
                    <p className="mt-1 text-sm text-skifte-gray-500">
                      Orders above this amount will qualify for free shipping
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={shippingForm.formState.isSubmitting}
                    className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Save size={16} />
                    {shippingForm.formState.isSubmitting
                      ? "Saving..."
                      : "Save Shipping Settings"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
