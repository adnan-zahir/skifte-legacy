"use client";

import type React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import axios from "axios";
import { CheckCircle } from "lucide-react";

interface JoinFormData {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

const JoinUs: React.FC = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<JoinFormData>();

  const onSubmit = async (data: JoinFormData) => {
    try {
      await axios.post("/api/customers", data);
      setIsSubmitted(true);
      reset();
      toast.success("Successfully joined! Welcome to Skifte Studio community.");
    } catch (error) {
      toast.error("Failed to join. Please try again.");
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-skifte-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h2 className="text-3xl font-bold text-skifte-black mb-4">
            Welcome to Skifte Studio!
          </h2>
          <p className="text-skifte-gray-600 mb-8">
            Thank you for joining our community. You'll receive updates about
            new products and exclusive offers.
          </p>
          <button
            onClick={() => setIsSubmitted(false)}
            className="text-skifte-black hover:text-skifte-gray-700 font-medium"
          >
            Join another member
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-skifte-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-skifte-black">
            Join Our Community
          </h2>
          <p className="mt-2 text-skifte-gray-600">
            Become part of the Skifte Studio family and get exclusive access to
            our products.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-skifte-gray-700 mb-1"
            >
              Full Name *
            </label>
            <input
              {...register("name", { required: "Name is required" })}
              type="text"
              className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
              placeholder="Enter your full name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-skifte-gray-700 mb-1"
            >
              Email Address *
            </label>
            <input
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
              type="email"
              className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-skifte-gray-700 mb-1"
            >
              Phone Number
            </label>
            <input
              {...register("phone")}
              type="tel"
              className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
              placeholder="Enter your phone number"
            />
          </div>

          <div>
            <label
              htmlFor="address"
              className="block text-sm font-medium text-skifte-gray-700 mb-1"
            >
              Address
            </label>
            <textarea
              {...register("address")}
              rows={3}
              className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
              placeholder="Enter your address"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-skifte-black text-skifte-white py-2 px-4 rounded-lg font-medium hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Joining..." : "Join Community"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinUs;
