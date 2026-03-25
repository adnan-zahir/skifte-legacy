"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ShoppingCart,
  ArrowLeft,
  Star,
  Truck,
  Shield,
  RefreshCw,
} from "lucide-react";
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
  weight?: number;
  dimensions?: string;
  additionalImages?: string;
}

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [mainImage, setMainImage] = useState<string | null>(null);
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const { addToCart } = useCart();
  const [maxQuantity, setMaxQuantity] = useState(1);

  // Parse sizes WITH stock → format e.g., "S:10, M:0, L:5"
  const sizesWithStock = product?.size
    ? product.size.split(",").map((s) => {
        const [name, stock] = s.split(":").map((part) => part.trim());
        return {
          name,
          stock: Number(stock) || 0,
        };
      })
    : [];

  const colors = product?.color
    ? product.color.split(",").map((c) => c.trim())
    : [];

  // Set initial maxQuantity based on product stock or selected size
  useEffect(() => {
    if (product) {
      if (sizesWithStock.length > 0) {
        // If sizes exist, use the stock of the selected size
        const selectedSizeStock =
          sizesWithStock.find((size) => size.name === selectedSize)?.stock || 0;
        setMaxQuantity(selectedSizeStock);
      } else {
        // If no sizes, use general product stock
        setMaxQuantity(product.stock);
      }
    }
  }, [product, selectedSize, sizesWithStock]);

  // Ensure quantity never exceeds maxQuantity
  useEffect(() => {
    if (quantity > maxQuantity) {
      setQuantity(Math.min(quantity, maxQuantity));
    }
  }, [maxQuantity, quantity]);

  // Reset quantity to 1 when size changes
  useEffect(() => {
    setQuantity(1);
  }, [selectedSize]);

  useEffect(() => {
    if (id) {
      fetchProduct(id);
    }
  }, [id]);

  const fetchProduct = async (productId: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/products/${productId}`);

      let productData = null;
      if (response.data.product) {
        productData = response.data.product;
      } else if (response.data) {
        productData = response.data;
      }

      if (!productData) {
        throw new Error("Product not found");
      }

      setProduct(productData);
      setMainImage(productData.image || null);

      // Parse additional images if available
      if (productData.additionalImages) {
        try {
          const images = JSON.parse(productData.additionalImages);
          setAdditionalImages(Array.isArray(images) ? images : []);
        } catch (e) {
          console.error("Failed to parse additional images:", e);
          setAdditionalImages([]);
        }
      }

      // Set default size and color if available
      if (productData.size) {
        const sizes = productData.size
          .split(",")
          .map((s) => (s.includes(":") ? s.split(":")[0].trim() : s.trim()));
        setSelectedSize(sizes[0] || null);
      }

      if (productData.color) {
        const colors = productData.color.split(",").map((c) => c.trim());
        setSelectedColor(colors[0] || null);
      }
    } catch (error: any) {
      console.error("Failed to load product:", error);
      setError("Failed to load product details. Please try again.");
      setProduct(null);
      toast.error("Failed to load product details");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product || !product.isEnabled) {
      toast.error("Product not available");
      return;
    }

    // Check stock based on whether sizes exist
    const currentStock =
      sizesWithStock.length > 0 ? maxQuantity : product.stock;

    if (currentStock <= 0) {
      toast.error("Product out of stock");
      return;
    }

    if (sizesWithStock.length > 0 && !selectedSize) {
      toast.error("Please select a size");
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      toast.error("Please select a color");
      return;
    }

    if (quantity > currentStock) {
      toast.error(`Only ${currentStock} items available`);
      return;
    }

    addToCart(product.id, quantity, selectedSize, selectedColor);
    toast.success("Item added to cart!");
  };

  const handleQuantityChange = (newQuantity: number) => {
    const clampedQuantity = Math.max(1, Math.min(newQuantity, maxQuantity));
    setQuantity(clampedQuantity);
  };

  const handleImageClick = (image: string) => {
    setMainImage(image);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-skifte-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-skifte-black mx-auto mb-4"></div>
          <p className="text-skifte-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-skifte-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "Product not found"}</p>
          <Link
            to="/store"
            className="bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Back to Store
          </Link>
        </div>
      </div>
    );
  }

  // Calculate final price with discount
  const finalPrice =
    product.discount && product.discount > 0
      ? Number(product.price) * (1 - product.discount / 100)
      : Number(product.price);

  // Determine if product is in stock
  const isInStock =
    sizesWithStock.length > 0 ? maxQuantity > 0 : product.stock > 0;

  return (
    <div className="min-h-screen bg-skifte-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="flex items-center text-sm text-skifte-gray-600">
            <Link to="/" className="hover:text-skifte-black">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link to="/store" className="hover:text-skifte-black">
              Store
            </Link>
            <span className="mx-2">/</span>
            <span className="text-skifte-black">{product.name}</span>
          </nav>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div
              className={`aspect-square bg-skifte-gray-100 rounded-lg overflow-hidden ${
                !product.isEnabled ? "relative" : ""
              }`}
            >
              {mainImage ? (
                <img
                  src={mainImage || "/placeholder.svg"}
                  alt={product.name}
                  className={`w-full h-full object-cover ${
                    !product.isEnabled ? "blur-sm" : ""
                  }`}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/placeholder.svg?height=600&width=600";
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-skifte-gray-400">
                  No Image Available
                </div>
              )}

              {!product.isEnabled && (
                <div className="absolute inset-0 bg-skifte-black bg-opacity-50 flex items-center justify-center">
                  <span className="text-skifte-white font-medium text-xl">
                    Archived
                  </span>
                </div>
              )}

              {product.discount && product.discount > 0 && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-md font-medium">
                  {product.discount}% OFF
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {(additionalImages.length > 0 || product.image) && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.image && (
                  <button
                    onClick={() => handleImageClick(product.image!)}
                    className={`w-20 h-20 rounded-md overflow-hidden border-2 ${
                      mainImage === product.image
                        ? "border-skifte-black"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={product.image || "/placeholder.svg"}
                      alt={`${product.name} thumbnail`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder.svg?height=80&width=80";
                      }}
                    />
                  </button>
                )}

                {additionalImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => handleImageClick(image)}
                    className={`w-20 h-20 rounded-md overflow-hidden border-2 ${
                      mainImage === image
                        ? "border-skifte-black"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image || "/placeholder.svg"}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder.svg?height=80&width=80";
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              {product.brand && (
                <h3 className="text-lg text-skifte-gray-600 mb-1">
                  {product.brand}
                </h3>
              )}
              <h1 className="text-3xl font-bold text-skifte-black mb-2">
                {product.name}
              </h1>

              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      className={
                        star <= 4
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-skifte-gray-300"
                      }
                    />
                  ))}
                </div>
                <span className="text-sm text-skifte-gray-600">
                  4.0 (24 reviews)
                </span>
              </div>

              <div className="flex items-center gap-3 mb-4">
                {product.discount && product.discount > 0 ? (
                  <>
                    <span className="text-2xl font-bold text-skifte-black">
                      ${finalPrice.toFixed(2)}
                    </span>
                    <span className="text-lg text-skifte-gray-500 line-through">
                      ${Number(product.price).toFixed(2)}
                    </span>
                    <span className="text-sm bg-red-100 text-red-700 px-2 py-1 rounded">
                      Save ${(Number(product.price) - finalPrice).toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-2xl font-bold text-skifte-black">
                    ${Number(product.price).toFixed(2)}
                  </span>
                )}
              </div>

              <p className="text-skifte-gray-600">{product.description}</p>
            </div>

            {/* Product Attributes */}
            <div className="space-y-4 border-t border-b border-skifte-gray-200 py-4">
              {/* Size Selection */}
              {sizesWithStock.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-2">
                    Size
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {sizesWithStock.map((sizeItem) => (
                      <button
                        key={sizeItem.name}
                        onClick={() => {
                          setSelectedSize(sizeItem.name);
                        }}
                        disabled={sizeItem.stock <= 0}
                        className={`px-3 py-1 border rounded-md text-sm ${
                          selectedSize === sizeItem.name
                            ? "border-skifte-black bg-skifte-black text-white"
                            : "border-skifte-gray-300 text-skifte-gray-700 hover:border-skifte-gray-400"
                        } ${
                          sizeItem.stock <= 0
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {sizeItem.name}
                        {sizeItem.stock <= 5 && sizeItem.stock > 0 && (
                          <span className="ml-1 text-xs">
                            ({sizeItem.stock})
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selection */}
              {colors.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-2">
                    Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-8 h-8 rounded-full border-2 ${
                          selectedColor === color
                            ? "border-skifte-black"
                            : "border-transparent"
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selection */}
              <div>
                <label className="block text-sm font-medium text-skifte-gray-700 mb-2">
                  Quantity
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQuantityChange(quantity - 1)}
                    disabled={quantity <= 1}
                    className="px-3 py-1 border rounded-md text-skifte-gray-700 hover:bg-skifte-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    –
                  </button>
                  <span className="min-w-[2rem] text-center">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(quantity + 1)}
                    disabled={quantity >= maxQuantity}
                    className="px-3 py-1 border rounded-md text-skifte-gray-700 hover:bg-skifte-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>

                {/* Stock Status Messages */}
                {maxQuantity === 0 && sizesWithStock.length > 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    Out of stock for this size
                  </p>
                )}

                {maxQuantity <= 5 && maxQuantity > 0 && (
                  <p className="text-sm text-orange-600 mt-1">
                    Only {maxQuantity} left!
                  </p>
                )}

                {!isInStock && (
                  <p className="text-sm text-red-600 mt-1">Out of stock</p>
                )}
              </div>
            </div>

            {/* Add to Cart Button */}
            <div>
              <button
                onClick={handleAddToCart}
                disabled={!product.isEnabled || !isInStock || maxQuantity === 0}
                className="w-full bg-skifte-black text-skifte-white py-3 px-4 rounded-lg font-medium hover:bg-skifte-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} />
                {product.isEnabled && isInStock && maxQuantity > 0
                  ? "Add to Cart"
                  : "Out of Stock"}
              </button>
            </div>

            {/* Product Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="flex items-center gap-2">
                <Truck className="text-skifte-gray-600" size={20} />
                <span className="text-sm text-skifte-gray-700">
                  Free shipping over $50
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="text-skifte-gray-600" size={20} />
                <span className="text-sm text-skifte-gray-700">
                  2-year warranty
                </span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="text-skifte-gray-600" size={20} />
                <span className="text-sm text-skifte-gray-700">
                  30-day returns
                </span>
              </div>
            </div>

            {/* Additional Product Info */}
            <div className="space-y-3 pt-4 border-t border-skifte-gray-200">
              {product.material && (
                <div className="flex justify-between">
                  <span className="text-sm text-skifte-gray-600">Material</span>
                  <span className="text-sm text-skifte-black">
                    {product.material}
                  </span>
                </div>
              )}

              {product.gender && (
                <div className="flex justify-between">
                  <span className="text-sm text-skifte-gray-600">Gender</span>
                  <span className="text-sm text-skifte-black">
                    {product.gender}
                  </span>
                </div>
              )}

              {product.season && (
                <div className="flex justify-between">
                  <span className="text-sm text-skifte-gray-600">Season</span>
                  <span className="text-sm text-skifte-black">
                    {product.season}
                  </span>
                </div>
              )}

              {product.weight && (
                <div className="flex justify-between">
                  <span className="text-sm text-skifte-gray-600">Weight</span>
                  <span className="text-sm text-skifte-black">
                    {product.weight} kg
                  </span>
                </div>
              )}

              {product.dimensions && (
                <div className="flex justify-between">
                  <span className="text-sm text-skifte-gray-600">
                    Dimensions
                  </span>
                  <span className="text-sm text-skifte-black">
                    {product.dimensions}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
