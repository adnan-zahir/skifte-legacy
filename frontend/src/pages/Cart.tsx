"use client";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCart } from "../contexts/CartContext";

const CartPage = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateCartItem, clearCart } = useCart();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * item.quantity,
    0
  );

  const shipping = subtotal > 100 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleCheckout = () => {
    navigate("/checkout");
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-white text-gray-900 px-4 py-8 flex flex-col items-center justify-center">
        <div className="text-center max-w-md mx-auto py-12 space-y-6">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-2">
            <ShoppingBag className="h-10 w-10 text-gray-500" />
          </div>
          <h2 className="text-2xl font-semibold">Your cart is empty</h2>
          <p className="text-gray-500">
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link
            to="/store"
            className="inline-block bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition w-full sm:w-auto"
          >
            Start Shopping →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 px-4 py-8">
      <div className="max-w-6xl mx-auto w-full">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-8 text-center uppercase tracking-wide">
          Your Shopping Cart
        </h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-xl p-4 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Product Image and Info */}
                  <div className="flex items-center gap-4 flex-1">
                    <img
                      src={item.product?.image || "/placeholder.svg"}
                      alt={item.product?.name || "Product"}
                      className="h-20 w-20 rounded-lg object-cover border border-gray-300"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-lg">
                        {item.product?.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {item.size && `Size: ${item.size} `}
                        {item.color && `Color: ${item.color}`}
                      </p>
                      <div className="mt-1 sm:hidden">
                        <span className="font-medium">
                          ${Number(item.product?.price || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price and Quantity Controls - Desktop */}
                  <div className="hidden sm:flex items-center gap-6">
                    <span className="text-base font-medium w-20 text-right">
                      ${Number(item.product?.price || 0).toFixed(2)}
                    </span>

                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                      <button
                        onClick={() =>
                          updateCartItem(item.id, item.quantity - 1)
                        }
                        className="px-3 py-2 hover:bg-gray-100 disabled:opacity-50"
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateCartItem(
                            item.id,
                            Number.parseInt(e.target.value) || 1
                          )
                        }
                        className="w-12 text-center text-sm bg-transparent focus:outline-none"
                        aria-label="Quantity"
                      />
                      <button
                        onClick={() =>
                          updateCartItem(item.id, item.quantity + 1)
                        }
                        className="px-3 py-2 hover:bg-gray-100"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <span className="font-semibold w-24 text-right">
                      $
                      {(
                        Number(item.product?.price || 0) * item.quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Mobile Price and Controls */}
                <div className="mt-4 sm:hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                      <button
                        onClick={() =>
                          updateCartItem(item.id, item.quantity - 1)
                        }
                        className="px-3 py-2 hover:bg-gray-100 disabled:opacity-50"
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateCartItem(
                            item.id,
                            Number.parseInt(e.target.value) || 1
                          )
                        }
                        className="w-12 text-center text-sm bg-transparent focus:outline-none"
                        aria-label="Quantity"
                      />
                      <button
                        onClick={() =>
                          updateCartItem(item.id, item.quantity + 1)
                        }
                        className="px-3 py-2 hover:bg-gray-100"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="font-semibold">
                      $
                      {(
                        Number(item.product?.price || 0) * item.quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Remove Button */}
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-sm text-gray-500 hover:text-red-500 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
              <button
                onClick={clearCart}
                className="text-sm text-gray-700 hover:text-red-500 transition-colors"
              >
                Clear Cart
              </button>
              <Link
                to="/store"
                className="text-sm text-gray-700 hover:text-black flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4 lg:sticky lg:top-8 h-fit">
            <h2 className="text-xl font-semibold">Order Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={handleCheckout}
                className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <span aria-hidden="true">→</span>
              </button>

              <div className="mt-4 text-xs text-center text-gray-500">
                <p>Free shipping on orders over $100</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
