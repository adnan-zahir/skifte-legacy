"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Search, ShoppingCart, Eye, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import { toast } from "react-hot-toast";
import { useCart } from "../contexts/CartContext";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  isEnabled: boolean;
  size?: string;
  color?: string;
  material?: string;
  brand?: string;
  gender?: string;
  season?: string;
  discount?: number;
}

const Store: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  // const [selectedCategory, setSelectedCategory] = useState("");
  // const [selectedBrand, setSelectedBrand] = useState("");
  // const [selectedGender, setSelectedGender] = useState("");
  // const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const { addToCart } = useCart();
  

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, ]);
// }, [searchTerm, selectedCategory, selectedBrand, selectedGender]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      // if (selectedCategory) params.append("category", selectedCategory);
      // if (selectedBrand) params.append("brand", selectedBrand);
      // if (selectedGender) params.append("gender", selectedGender);

      const response = await api.get(`/products?${params}`);

      // Handle different response structures
      let productData = [];
      if (response.data.products) {
        productData = response.data.products;
      } else if (Array.isArray(response.data)) {
        productData = response.data;
      } else {
        productData = [];
      }

      setProducts(productData);
    } catch (error: any) {
      console.error("Failed to load products:", error);
      setError("Failed to load products. Please try again.");
      setProducts([]);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  // const addToCart = (productId: string) => {
  //   setCart((prev) => ({
  //     ...prev,
  //     [productId]: (prev[productId] || 0) + 1,
  //   }));
  //   toast.success("Added to cart");
  // };

  // const categories = [
  //   ...new Set(products.map((p) => p.category).filter(Boolean)),
  // ];
  // const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))];
  // const genders = [...new Set(products.map((p) => p.gender).filter(Boolean))];

  if (loading) {
    return (
      <div className="min-h-screen bg-skifte-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-skifte-black mx-auto mb-4"></div>
          <p className="text-skifte-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-skifte-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchProducts}
            className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-skifte-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-skifte-black mb-4">
            Fashion Collection
          </h1>
          <p className="text-lg text-skifte-gray-600 max-w-2xl mx-auto">
            Discover our carefully curated collection of premium fashion items.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-skifte-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden flex items-center gap-2 px-4 py-2 border border-skifte-gray-300 rounded-lg"
          >
            <Filter size={18} />
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>

          <div
            className={`${
              showFilters ? "flex" : "hidden"
            } md:flex flex-col md:flex-row gap-2`}
          >
            {/* <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select> */}

            {/* <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="px-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select> */}

            {/* <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className="px-4 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
            >
              <option value="">All Genders</option>
              {genders.map((gender) => (
                <option key={gender} value={gender}>
                  {gender}
                </option>
              ))}
            </select> */}
          </div>
        </div>

        {/* Products Grid */}
        {!Array.isArray(products) || products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-skifte-gray-600">No products found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className={`bg-skifte-white border border-skifte-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow ${
                  !product.isEnabled ? "relative" : ""
                }`}
              >
                <Link to={`/product/${product.id}`}>
                  <div className="aspect-square bg-skifte-gray-100 relative">
                    {product.image ? (
                      <img
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        className={`w-full h-full object-cover ${
                          !product.isEnabled ? "blur-sm" : ""
                        }`}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "/placeholder.svg?height=300&width=300";
                        }}
                      />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center text-skifte-gray-400 ${
                          !product.isEnabled ? "blur-sm" : ""
                        }`}
                      >
                        No Image
                      </div>
                    )}

                    {product.discount && product.discount > 0 && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-medium">
                        {product.discount}% OFF
                      </div>
                    )}

                    {!product.isEnabled && (
                      <div className="absolute inset-0 bg-skifte-black bg-opacity-50 flex items-center justify-center">
                        <span className="text-skifte-white font-medium">
                          Archived
                        </span>
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-skifte-black">
                      {product.name}
                    </h3>
                    {product.brand && (
                      <span className="text-xs bg-skifte-gray-100 px-2 py-1 rounded-md text-skifte-gray-700">
                        {product.brand}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-skifte-gray-600 mb-3 line-clamp-2">
                    {product.description}
                  </p>

                  <div className="flex items-center gap-2 mb-3">
                    {product.color && (
                      <div
                        className="w-4 h-4 rounded-full border border-skifte-gray-300"
                        style={{ backgroundColor: product.color }}
                        title={`Color: ${product.color}`}
                      />
                    )}
                    {product.size && (
                      <span className="text-xs bg-skifte-gray-100 px-2 py-1 rounded-md text-skifte-gray-700">
                        {product.size}
                      </span>
                    )}
                    {product.gender && (
                      <span className="text-xs bg-skifte-gray-100 px-2 py-1 rounded-md text-skifte-gray-700">
                        {product.gender}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      {product.discount && product.discount > 0 ? (
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-skifte-black">
                            $
                            {(
                              Number(product.price) *
                              (1 - product.discount / 100)
                            ).toFixed(2)}
                          </span>
                          <span className="text-sm text-skifte-gray-500 line-through">
                            ${Number(product.price).toFixed(2)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-lg font-bold text-skifte-black">
                          ${Number(product.price).toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* {product.isEnabled && product.stock > 0 ? (
                      <button
                        onClick={() => addToCart(product.id, 1)}
                        className="bg-skifte-black text-skifte-white px-3 py-1 rounded-lg hover:bg-skifte-gray-800 transition-colors flex items-center gap-1"
                      >
                        <ShoppingCart size={16} />
                        Add to Cart
                      </button>
                    ) : (
                      <Link
                        to={`/product/${product.id}`}
                        className="bg-skifte-gray-200 text-skifte-gray-700 px-3 py-1 rounded-lg hover:bg-skifte-gray-300 transition-colors flex items-center gap-1"
                      >
                        <Eye size={16} />
                        View
                      </Link>
                    )} */}

                    <Link
                      to={`/product/${product.id}`}
                      className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-colors border ${
                        product.isEnabled && product.stock > 0
                          ? "bg-black text-white hover:bg-gray-900 border-black"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200 border-gray-300 cursor-not-allowed"
                      }`}
                    >
                      <Eye size={16} />
                      View Details
                    </Link>
                  </div>

                  {product.stock > 0 &&
                    product.stock <= 5 &&
                    product.isEnabled && (
                      <p className="text-xs text-orange-600 mt-2">
                        Only {product.stock} left!
                      </p>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cart Summary */}
        {/* {Object.keys(cart).length > 0 && (
          <div className="fixed bottom-4 right-4 bg-skifte-black text-skifte-white p-4 rounded-lg shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingCart size={20} />
              <span className="font-medium">
                Cart ({Object.values(cart).reduce((a, b) => a + b, 0)} items)
              </span>
            </div>
            <Link
              to="/checkout"
              className="w-full bg-skifte-white text-skifte-black py-2 px-4 rounded font-medium hover:bg-skifte-gray-100 transition-colors block text-center"
            >
              Checkout
            </Link>
          </div>
        )} */}
      </div>
    </div>
  );
};

export default Store;
