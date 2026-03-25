"use client";

import type React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import api from "../lib/api";

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

const Contact: React.FC = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    try {
      await api.post("/contact", data);
      setIsSubmitted(true);
      reset();
      toast.success("Message sent successfully! We'll get back to you soon.");
    } catch (error: any) {
      console.error("Contact form error:", error);
      toast.error(
        error.response?.data?.error ||
          "Failed to send message. Please try again."
      );
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-skifte-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-skifte-black mb-4">
            Message Sent!
          </h2>
          <p className="text-skifte-gray-600 mb-8">
            Thank you for reaching out to us. We'll get back to you within 24
            hours.
          </p>
          <button
            onClick={() => setIsSubmitted(false)}
            className="text-skifte-black hover:text-skifte-gray-700 font-medium"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-skifte-white py-12 mb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-skifte-black mb-4">
            Get in Touch
          </h1>
          <p className="text-lg text-skifte-gray-600 max-w-2xl mx-auto">
            Have questions about our products or need assistance? We'd love to
            hear from you.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-skifte-black mb-6">
                Contact Information
              </h2>
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-skifte-black rounded-lg flex items-center justify-center mr-4">
                    <Mail className="text-skifte-white" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-skifte-black">Email</h3>
                    <p className="text-skifte-gray-600">
                      hello@skiftestudio.com
                    </p>
                    <p className="text-sm text-skifte-gray-500">
                      We'll respond within 24 hours
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-skifte-black rounded-lg flex items-center justify-center mr-4">
                    <Phone className="text-skifte-white" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-skifte-black">Phone</h3>
                    <p className="text-skifte-gray-600">+1 (555) 123-4567</p>
                    <p className="text-sm text-skifte-gray-500">
                      Mon-Fri 9AM-6PM EST
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-skifte-black rounded-lg flex items-center justify-center mr-4">
                    <MapPin className="text-skifte-white" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-skifte-black">Address</h3>
                    <p className="text-skifte-gray-600">
                      123 Design Street
                      <br />
                      Creative District
                      <br />
                      New York, NY 10001
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div>
              <h3 className="text-xl font-bold text-skifte-black mb-4">
                Frequently Asked Questions
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-skifte-black">
                    How long does shipping take?
                  </h4>
                  <p className="text-sm text-skifte-gray-600">
                    Standard shipping takes 3-5 business days, express shipping
                    takes 1-2 business days.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-skifte-black">
                    What's your return policy?
                  </h4>
                  <p className="text-sm text-skifte-gray-600">
                    We offer 30-day returns for all unused items in original
                    packaging.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-skifte-black">
                    Do you ship internationally?
                  </h4>
                  <p className="text-sm text-skifte-gray-600">
                    Yes, we ship worldwide. International shipping rates apply.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-skifte-gray-50 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-skifte-black mb-6">
              Send us a Message
            </h2>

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
                  className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent bg-skifte-white"
                  placeholder="Enter your full name"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.name.message}
                  </p>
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
                  className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent bg-skifte-white"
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
                  htmlFor="message"
                  className="block text-sm font-medium text-skifte-gray-700 mb-1"
                >
                  Message *
                </label>
                <textarea
                  {...register("message", { required: "Message is required" })}
                  rows={5}
                  className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent bg-skifte-white"
                  placeholder="Tell us how we can help you..."
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-skifte-black text-skifte-white py-3 px-4 rounded-lg font-medium hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
