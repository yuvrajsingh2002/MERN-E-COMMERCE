import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "react-toastify";

export default function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const mode = searchParams.get("mode");
  const userId = localStorage.getItem("userId");

  const [quantity, setQuantity] = useState(1);
  const [paymentMode] = useState("Cash on Delivery");
  const [cart, setCart] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const buyNowProduct = JSON.parse(
    localStorage.getItem("buyNowProduct") || "null"
  );

  const selectedAddress = JSON.parse(
    localStorage.getItem("selectedAddress") || "null"
  );

  // Load cart or Buy Now product
  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }

    if (!selectedAddress) {
      navigate("/checkout-address");
      return;
    }

    if (mode === "buyNow") {
      if (!buyNowProduct) {
        navigate("/products");
        return;
      }

      const initialQuantity = Number(buyNowProduct.quantity) || 1;

setQuantity(initialQuantity);

setCart({
    items: [
        {
            productId: buyNowProduct,
            quantity: initialQuantity,
        },
    ],
});
    } else {
      loadCart();
    }
  }, []);

  // Fetch logged-in user's cart
  const loadCart = async () => {
    try {
      const res = await api.get("/cart");
      setCart(res.data || { items: [] });
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login");
        return;
      }

      toast.error(error.response?.data?.message || "Error loading cart");
    }
  };

  if (!cart) {
    return <div className="p-6">Loading...</div>;
  }

  const total = cart.items.reduce((sum, item) => {
    if (!item.productId) return sum;

    return sum + item.productId.price * item.quantity;
  }, 0);

  // Place order
  const placeOrder = async () => {
    if (!selectedAddress) {
        toast.error("Please select address");
        navigate("/checkout-address");
        return;
    }

    if (mode === "buyNow" && !buyNowProduct) {
        toast.error("Product not found");
        navigate("/products");
        return;
    }

    try {
        setPlacingOrder(true);

        const orderData = {
            address: selectedAddress,
            paymentMode,
            mode,
        };

        if (mode === "buyNow") {
            orderData.product = buyNowProduct;
            orderData.quantity = quantity;
        }

        const res = await api.post("/order/place", orderData);

        localStorage.removeItem("selectedAddress");

        if (mode === "buyNow") {
    localStorage.removeItem("buyNowProduct");
}

        toast.success("Order placed successfully");

        navigate(`/order-success/${res.data.orderId}`);

    } catch (error) {
        if (error.response?.status === 401) {
            navigate("/login");
            return;
        }

        toast.error(
            error.response?.data?.message || "Unable to place order"
        );

    } finally {
        setPlacingOrder(false);
    }
};

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">
        Checkout
      </h1>

      {/* Delivery Address */}
      <h2 className="font-semibold mb-2">
        Delivery Address
      </h2>

      <div className="border p-3 rounded mb-5">
        <strong>{selectedAddress?.fullName}</strong>

        <p>
          {selectedAddress?.addressLine},
          {selectedAddress?.city},
          {selectedAddress?.state}
          {" - "}
          {selectedAddress?.pincode}
        </p>

        <p>📞 {selectedAddress?.phone}</p>

        <button
          onClick={() => navigate("/checkout-address")}
          className="text-blue-600 mt-2 underline"
        >
          Change Address
        </button>
      </div>

      {/* Buy Now Product */}
      {mode === "buyNow" && (
        <div className="border rounded-lg p-4 mb-6">
          <h2 className="font-bold text-lg mb-4">
            Buy Now
          </h2>

          <div className="flex items-center gap-5">
            <img
              src={buyNowProduct?.image}
              alt={buyNowProduct?.title}
              className="w-24 h-24 object-contain"
            />

            <div className="flex-1">
              <h3 className="font-semibold">
                {buyNowProduct?.title}
              </h3>

              <p className="text-green-600 font-bold">
                ₹{buyNowProduct?.price}
              </p>

              {/* Quantity */}
              <div className="flex items-center gap-3 mt-3">
                <button
                  onClick={() => {
                    if (quantity > 1) {
                      const newQty = quantity - 1;
                      setQuantity(newQty);

                      setCart({
                        items: [
                          {
                            productId: buyNowProduct,
                            quantity: newQty,
                          },
                        ],
                      });
                    }
                  }}
                  disabled={quantity === 1}
                  className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
                >
                  -
                </button>

                <span className="font-bold">
                  {quantity}
                </span>

                <button
                  onClick={() => {
                    if (quantity < buyNowProduct.stock) {
                      const newQty = quantity + 1;
                      setQuantity(newQty);

                      setCart({
                        items: [
                          {
                            productId: buyNowProduct,
                            quantity: newQty,
                          },
                        ],
                      });
                    }
                  }}
                  disabled={quantity >= buyNowProduct.stock}
                  className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
                >
                  +
                </button>
              </div>

              {buyNowProduct.stock <= 5 ? (
                <p className="text-red-600 text-sm mt-2 font-semibold">
                  Only {buyNowProduct.stock} left
                </p>
              ) : (
                <p className="text-sm text-gray-500 mt-2">
                  Available Stock: {buyNowProduct.stock}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payment Method */}
      <h2 className="font-semibold mt-5 mb-2">
        Payment Method
      </h2>

      <label className="flex items-center gap-2 mb-5">
        <input type="radio" checked readOnly />
        Cash on Delivery
      </label>

      {/* Order Summary */}
      <h2 className="font-semibold mt-6 mb-2">
        Order Summary
      </h2>

      <p className="text-lg font-bold">
        Total: ₹{total}
      </p>

      <button
        onClick={placeOrder}
        disabled={placingOrder || total <= 0}
        className="mt-6 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50"
      >
        {placingOrder ? "Placing Order..." : "Place Order (COD)"}
      </button>
    </div>
  );
}
