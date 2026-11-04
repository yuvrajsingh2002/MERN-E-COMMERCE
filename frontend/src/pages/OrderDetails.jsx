
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import api from "../api/axios";

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    try {
      const res = await api.get("/order");

      const currentOrder = res.data.find(
        (item) => item._id === id
      );

      if (!currentOrder) {
        setOrder(null);
        return;
      }

      setOrder(currentOrder);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login");
        return;
      }

      console.log("Error fetching order:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("userId")) {
      navigate("/login");
      return;
    }

    loadOrder();
  }, [id]);

  const cancelOrder = async () => {
    const ok = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!ok) return;

    try {
      setCancelling(true);

      const res = await api.put(`/order/cancel/${order._id}`);

      alert(res.data.message || "Order cancelled successfully");

      await loadOrder();
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login");
        return;
      }

      alert(
        error.response?.data?.message || "Error cancelling order"
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!order) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold">Order not found</h2>

        <button
          onClick={() => navigate("/orders")}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
        >
          Back to My Orders
        </button>
      </div>
    );
  }

  const orderDate = new Date(order.createdAt);

  const expectedDate = new Date(order.createdAt);
  expectedDate.setDate(expectedDate.getDate() + 5);

  const delivered = new Date() >= expectedDate;
  const cancelled = order.status === "Cancelled";

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Order Details
      </h1>

      {/* Order Status */}
      <div className="border rounded-lg p-5 mb-6">
        <h2 className="text-xl font-bold mb-4">
          Order Status
        </h2>

        <p className="text-lg font-semibold">
          {cancelled ? (
            <span className="text-red-600 font-bold">
              🔴 Cancelled
            </span>
          ) : delivered ? (
            <span className="text-green-600 font-bold">
              🟢 Delivered
            </span>
          ) : (
            <span className="text-yellow-600 font-bold">
              🟡 Pending
            </span>
          )}
        </p>

        <div className="mt-3">
          <p>
            <strong>Placed On:</strong>{" "}
            {orderDate.toLocaleDateString("en-IN")}
          </p>

          <p>
            <strong>Expected Delivery:</strong>{" "}
            {expectedDate.toLocaleDateString("en-IN")}
          </p>
        </div>
      </div>

      {/* Products */}
      <div className="border rounded p-5">
        <h2 className="text-xl font-bold mb-4">
          Products
        </h2>

        {order.items.map((item) => (
          <div
            key={item._id}
            className="flex gap-5 border-b pb-4 mb-4"
          >
            {item.productId && (
              <img
                src={item.productId.image}
                alt={item.productId.title}
                className="w-24 h-24 object-contain"
              />
            )}

            <div>
              <h3 className="font-bold">
                {item.productId?.title || "Product Deleted"}
              </h3>

              <p>Price: ₹{item.price}</p>

              <p>Quantity: {item.quantity}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Delivery Address and Payment */}
      <div className="border rounded p-5 mt-5">
        <h2 className="font-bold text-xl mb-4">
          Delivery Address
        </h2>

        <p>{order.address?.fullName}</p>
        <p>{order.address?.addressLine}</p>
        <p>{order.address?.city}</p>
        <p>{order.address?.state}</p>
        <p>{order.address?.pincode}</p>
        <p>📞 {order.address?.phone}</p>

        <hr className="my-4" />

        <p>
          <b>Payment:</b> {order.paymentMethod}
        </p>

        <p className="mt-2">
          <strong>Payment Status:</strong>{" "}
          {order.paymentMethod === "Cash on Delivery" ? (
            <span className="text-yellow-600 font-semibold">
              Pending
            </span>
          ) : (
            <span className="text-green-600 font-semibold">
              Paid
            </span>
          )}
        </p>

        <p>
          <strong>Subtotal:</strong> ₹{order.totalAmount}
        </p>

        <p>
          <strong>Delivery Charge:</strong> FREE
        </p>

        <p className="text-xl font-bold mt-2">
          Total: ₹{order.totalAmount}
        </p>
      </div>

      {/* Cancel Order */}
      {!cancelled && !delivered && (
        <button
          onClick={cancelOrder}
          disabled={cancelling}
          className="mt-6 bg-red-600 text-white px-5 py-2 rounded hover:bg-red-700 disabled:opacity-50"
        >
          {cancelling ? "Cancelling..." : "Cancel Order"}
        </button>
      )}
    </div>
  );
}
