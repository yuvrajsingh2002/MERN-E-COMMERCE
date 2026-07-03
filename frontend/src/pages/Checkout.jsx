import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate, useSearchParams } from "react-router";

export default function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [quantity,setQuantity]=useState(1);

const mode = searchParams.get("mode");

const buyNowProduct = JSON.parse(
  localStorage.getItem("buyNowProduct")
);
  const userId = localStorage.getItem("userId");

  const selectedAddress = JSON.parse(
  localStorage.getItem("selectedAddress")
);

const [paymentMode, setPaymentMode] =
  useState("Cash on Delivery");
  const [cart, setCart] = useState(null);

  // Load cart + addresses
  useEffect(() => {
  if (!userId) return;

  if (mode === "buyNow") {
    setQuantity(1);

setCart({
  items: [
    {
      productId: buyNowProduct,
      quantity: 1,
    },
  ],
});
  } else {
    api
      .get(`/cart/${userId}`)
      .then((res) => setCart(res.data));
  }
}, []);

  if (!cart) return <div className="p-6">Loading...</div>;

  const total = cart.items.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );

  // ✅ PLACE ORDER + CLEAR CART
  const placeOrder = async () => {
    if (!selectedAddress) {
      alert("Please select address");
      return;
    }

    const res = await api.post("/order/place", {
  userId,
  address: selectedAddress,
  paymentMode,
  mode,
  product: buyNowProduct,
  quantity,
});
    // console.log(res.data);
    localStorage.removeItem("selectedAddress");

    navigate(`/order-success/${res.data.orderId}`);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Checkout</h1>

      {/* Address Selection */}
      <h2 className="font-semibold mb-2">
  Delivery Address
</h2>

<div className="border p-3 rounded mb-5">
  <strong>
    {selectedAddress.fullName}
  </strong>

  <p>
    {selectedAddress.addressLine},
    {selectedAddress.city},
    {selectedAddress.state}
    {" - "}
    {selectedAddress.pincode}
  </p>

  <p>
    📞 {selectedAddress.phone}
  </p>
</div>


    {
mode==="buyNow" && (

<div className="border rounded-lg p-4 mb-6">

<h2 className="font-bold text-lg mb-4">
Buy Now
</h2>

<div className="flex items-center gap-5">

<img
src={buyNowProduct.image}
className="w-24 h-24 object-contain"
/>

<div className="flex-1">

<h3 className="font-semibold">
{buyNowProduct.title}
</h3>

<p className="text-green-600 font-bold">
₹{buyNowProduct.price}
</p>

<div className="flex items-center gap-3 mt-3">

<button
onClick={()=>{
if(quantity===1){

localStorage.removeItem("buyNowProduct");

navigate(`/product/${buyNowProduct._id}`);

return;

}

setQuantity(quantity-1);

setCart({
items:[
{
productId:buyNowProduct,
quantity:quantity-1,
},
],
});

}}
className="px-3 py-1 bg-gray-300 rounded"
>
-
</button>

<span className="font-bold">
{quantity}
</span>

<button
onClick={()=>{

if(quantity>=buyNowProduct.stock){
return;
}

const newQty=quantity+1;

setQuantity(newQty);

setCart({
items:[
{
productId:buyNowProduct,
quantity:newQty,
},
],
});

}}
className="px-3 py-1 bg-gray-300 rounded"
>
+
</button>

</div>
{
buyNowProduct.stock<=5 ? (

<p className="text-red-600 text-sm mt-2 font-semibold">
Only {buyNowProduct.stock} left
</p>

) : (

<p className="text-sm text-gray-500 mt-2">
Available Stock : {buyNowProduct.stock}
</p>

)
}

</div>

</div>

</div>

)
}


      {/* Order Summary */}
      <h2 className="font-semibold mt-5 mb-2">
  Payment Method
</h2>

<label className="flex items-center gap-2 mb-5">
  <input
    type="radio"
    checked
    readOnly
  />

  Cash on Delivery
</label>
      <h2 className="font-semibold mt-6 mb-2">Order Summary</h2>
      <p className="text-lg font-bold">Total: ₹{total}</p>

      <button
        onClick={placeOrder}
        className="mt-6 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
      >
        Place Order (COD)
      </button>
    </div>
  );
}