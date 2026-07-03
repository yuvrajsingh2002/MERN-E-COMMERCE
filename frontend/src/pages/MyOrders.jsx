import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function MyOrders() {
  const userId = localStorage.getItem("userId");

  const [orders, setOrders] = useState([]);
  const navigate=useNavigate();

  const loadOrders = async () => {
    const res = await api.get(`/order/${userId}`);
    setOrders(res.data);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <p>No Orders Yet.</p>
      ) : (
        orders.map((order)=>(
<div
key={order._id}
onClick={()=>navigate(`/orders/${order._id}`)}
className="border rounded p-4 mb-5 cursor-pointer hover:shadow-lg transition"
>
            <h2 className="font-bold">
              Order ID :
              {order._id}
            </h2>

            <p className="font-semibold">
  Status :{" "}

  {order.status === "Cancelled" ? (
    <span className="text-red-600">
      🔴 Cancelled
    </span>
  ) : (() => {

    const expectedDate = new Date(order.createdAt);

    expectedDate.setDate(
      expectedDate.getDate() + 5
    );

    const delivered =
      new Date() >= expectedDate;

    return delivered ? (
      <span className="text-green-600">
        🟢 Delivered
      </span>
    ) : (
      <span className="text-yellow-600">
        🟡 Pending
      </span>
    );

  })()}

</p>

            <p className="mb-3">
              Total :
              ₹{order.totalAmount}
            </p>

            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item._id}
                  className="flex gap-5 border-t pt-3"
                >
                  {item.productId && (
  <img
    src={item.productId.image}
    alt={item.productId.title}
    className="w-20 h-20 object-contain"
  />
)}

                  <div>
                    <h2>{item.productId?.title || "Product Deleted"}</h2>

                    <p>
  Price :
  ₹{item.productId?.price || item.price}
</p>

                    <p>
                      Qty :
                      {item.quantity}
                    </p>

                    <p>
  Category :
  {item.productId?.category || "N/A"}
</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t pt-4">
              <h3 className="font-semibold">
                Delivery Address
              </h3>

              <p>{order.address.fullName}</p>

              <p>
                {order.address.addressLine},
                {order.address.city},
                {order.address.state}
              </p>

              <p>{order.address.pincode}</p>

              <p>{order.address.phone}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}