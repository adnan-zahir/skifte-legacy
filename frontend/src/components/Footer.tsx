import type React from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Instagram,
  Twitter,
  Facebook,
} from "lucide-react";

const Footer: React.FC = () => {
  return (
    <footer className="bg-skifte-black text-skifte-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-bold mb-4">Skifte Studio</h3>
            <p className="text-skifte-gray-300 mb-4">
              Elegant, minimalist designs for the modern lifestyle. Quality
              craftsmanship meets timeless aesthetics.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
              >
                <Instagram size={20} />
              </a>
              <a
                href="#"
                className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
              >
                <Twitter size={20} />
              </a>
              <a
                href="#"
                className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
              >
                <Facebook size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/store"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Store
                </Link>
              </li>
              <li>
                <Link
                  to="/join"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Join Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/tracking"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Shipping Info
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Returns
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Size Guide
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-skifte-gray-300 hover:text-skifte-white transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">Contact Info</h4>
            <div className="space-y-3">
              <div className="flex items-center">
                <Mail size={16} className="mr-3 text-skifte-gray-300" />
                <span className="text-skifte-gray-300">
                  hello@skiftestudio.com
                </span>
              </div>
              <div className="flex items-center">
                <Phone size={16} className="mr-3 text-skifte-gray-300" />
                <span className="text-skifte-gray-300">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-start">
                <MapPin
                  size={16}
                  className="mr-3 text-skifte-gray-300 mt-0.5"
                />
                <span className="text-skifte-gray-300">
                  123 Design Street
                  <br />
                  Creative District
                  <br />
                  New York, NY 10001
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-skifte-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-skifte-gray-300 text-sm">
            © 2024 Skifte Studio. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a
              href="#"
              className="text-skifte-gray-300 hover:text-skifte-white text-sm transition-colors"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="text-skifte-gray-300 hover:text-skifte-white text-sm transition-colors"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
