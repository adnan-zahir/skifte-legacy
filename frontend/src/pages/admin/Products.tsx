"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Search, Eye, EyeOff, Package } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import api from "../../lib/api";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  isEnabled: boolean;
  createdAt: string;
}

interface ProductFormData {
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  isEnabled: boolean;
  size: "";
  color: "";
}

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>();

  useEffect(() => {
    fetchProducts();
  }, [searchTerm]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);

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
      setError("Failed to load products");
      setProducts([]);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    try {
      // Calculate stock from size input
      const sizeEntries = data.size.split(",").map((entry) => {
        const [label, qty] = entry.trim().split(":");
        return { label: label.trim(), qty: Number(qty.trim()) || 0 };
      });

      const totalStock = sizeEntries.reduce((sum, s) => sum + s.qty, 0);
      data.stock = totalStock; // ✅ overwrite stock
      console.log(data);
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, data);
        toast.success("Product updated successfully");
      } else {
        await api.post("/products", data);
        toast.success("Product created successfully");
      }

      setShowModal(false);
      setEditingProduct(null);
      reset();
      fetchProducts();
    } catch (error: any) {
      console.error("Failed to save product:", error);
      toast.error(error.response?.data?.error || "Failed to save product");
    }
  };
  

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    reset(product);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await api.delete(`/products/${id}`);
        toast.success("Product deleted successfully");
        fetchProducts();
      } catch (error: any) {
        console.error("Failed to delete product:", error);
        toast.error("Failed to delete product");
      }
    }
  };

  const toggleProductStatus = async (id: string, isEnabled: boolean) => {
    try {
      await api.put(`/products/${id}`, { isEnabled: !isEnabled });
      toast.success(
        `Product ${!isEnabled ? "enabled" : "disabled"} successfully`
      );
      fetchProducts();
    } catch (error: any) {
      console.error("Failed to update product status:", error);
      toast.error("Failed to update product status");
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    reset({
      name: "",
      description: "",
      price: 0,
      image: "",
      category: "",
      stock: 0,
      isEnabled: true,
    });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-skifte-black mx-auto mb-4"></div>
          <p className="text-skifte-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-skifte-black">Products</h1>
          <p className="text-skifte-gray-600">Manage your product catalog</p>
        </div>
        <button
          onClick={openCreateModal}
          className="mt-4 sm:mt-0 bg-skifte-black text-skifte-white px-4 py-2 rounded-lg hover:bg-skifte-gray-800 transition-colors flex items-center gap-2"
        >
          <Plus size={20} />
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative">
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

      {/* Products Table */}
      <div className="bg-skifte-white rounded-lg border border-skifte-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-skifte-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Product
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Category
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Price
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Stock
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-skifte-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(products) &&
                products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-skifte-gray-100"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-skifte-gray-100 rounded-lg mr-3 flex items-center justify-center">
                          {product.image ? (
                            <img
                              src={product.image || "/placeholder.svg"}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src =
                                  "/placeholder.svg?height=48&width=48";
                              }}
                            />
                          ) : (
                            <span className="text-skifte-gray-400 text-xs">
                              No Image
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-skifte-black">
                            {product.name}
                          </p>
                          <p className="text-sm text-skifte-gray-600 truncate max-w-xs">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-skifte-black">
                      {product.category || "-"}
                    </td>
                    <td className="py-3 px-4 text-sm text-skifte-black">
                      ${Number(product.price).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-sm text-skifte-black">
                      {product.stock}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() =>
                          toggleProductStatus(product.id, product.isEnabled)
                        }
                        className={`flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                          product.isEnabled
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.isEnabled ? (
                          <Eye size={12} />
                        ) : (
                          <EyeOff size={12} />
                        )}
                        {product.isEnabled ? "Enabled" : "Disabled"}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-1 text-skifte-gray-600 hover:text-skifte-black"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1 text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {!Array.isArray(products) || products.length === 0 ? (
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-skifte-gray-400 mb-4" />
            <p className="text-skifte-gray-500">No products found</p>
            <p className="text-sm text-skifte-gray-400 mt-1">
              Create your first product to get started
            </p>
          </div>
        ) : null}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-skifte-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-skifte-white rounded-lg w-full max-w-3xl max-h-[95vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold text-skifte-black mb-4">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    {...register("name", {
                      required: "Product name is required",
                    })}
                    type="text"
                    className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    placeholder="Enter product name"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    {...register("description")}
                    rows={3}
                    className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    placeholder="Enter product description"
                  />
                </div>

                
                  <div>
                    <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                      Price *
                    </label>
                    <input
                      {...register("price", {
                        required: "Price is required",
                        min: { value: 0, message: "Price must be positive" },
                      })}
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                      placeholder="0.00"
                    />
                    {errors.price && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.price.message}
                      </p>
                    )}
                  </div>
                

                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                    Category
                  </label>
                  <input
                    {...register("category")}
                    type="text"
                    className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    placeholder="Enter category"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                    Sizes (format: S:10, M:20, L:15)
                  </label>
                  <input
                    {...register("size", { required: "Sizes are required" })}
                    type="text"
                    className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    placeholder="e.g. S:10, M:20, L:15"
                  />
                  {errors.size && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.size.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                    Colors (comma separated)
                  </label>
                  <input
                    {...register("color")}
                    type="text"
                    className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    placeholder="e.g. red, blue, green"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-skifte-gray-700 mb-1">
                    Image URL
                  </label>
                  <input
                    {...register("image")}
                    type="url"
                    className="w-full px-3 py-2 border border-skifte-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-skifte-black focus:border-transparent"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    {...register("isEnabled")}
                    type="checkbox"
                    className="h-4 w-4 text-skifte-black focus:ring-skifte-black border-skifte-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-skifte-gray-700">
                    Enable product (visible in store)
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-skifte-black text-skifte-white py-2 px-4 rounded-lg font-medium hover:bg-skifte-gray-800 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting
                      ? "Saving..."
                      : editingProduct
                      ? "Update Product"
                      : "Create Product"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 border border-skifte-gray-300 text-skifte-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-skifte-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
