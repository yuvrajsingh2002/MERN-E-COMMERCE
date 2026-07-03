import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router";
import { useNavigate } from "react-router";

export default function Wishlist() {
  const userId = localStorage.getItem("userId");
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();

  const loadWishlist = async () => {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    setWishlist([]);
    return;
  }

  const res = await api.get(`/wishlist/${userId}`);

  setWishlist(res.data?.products || []);
};

  useEffect(() => {
    loadWishlist();
  }, []);

  const buyNow = async (product) => {

  await api.post("/wishlist/remove", {
    userId,
    productId: product._id,
  });
  loadWishlist();

  window.dispatchEvent(new Event("wishlistUpdated"));

  localStorage.setItem(
    "buyNowProduct",
    JSON.stringify(product)
  );

  navigate("/checkout-address?mode=buyNow");
};

  const removeWishlist = async (productId) => {
    await api.post("/wishlist/remove", {
      userId,
      productId,
    });

    loadWishlist();
    window.dispatchEvent(
  new Event("wishlistUpdated")
);
  };

  const moveToCart = async (productId) => {

  const cartRes = await api.get(`/cart/${userId}`);

  const alreadyInCart = cartRes.data.items.some(
    (item) => item.productId._id === productId
  );

  if (!alreadyInCart) {
    await api.post("/cart/add", {
      userId,
      productId,
    });
  }

  await api.post("/wishlist/remove", {
    userId,
    productId,
  });

  loadWishlist();

  window.dispatchEvent(new Event("wishlistUpdated"));
  window.dispatchEvent(new Event("cartUpdated"));
};

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        My Wishlist ❤️
      </h1>

      {wishlist.length===0 ? (

        <p>No Products in Wishlist</p>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

          {wishlist.map((product)=>(

            <div
              key={product._id}
              className="border rounded p-4 shadow"
            >

              <Link to={`/product/${product._id}`}>

                <img
                  src={product.image}
                  className="w-full h-44 object-contain"
                />

                <h2 className="font-semibold mt-3">
                  {product.title}
                </h2>

              </Link>

              <p className="text-green-600 font-bold mt-2">
                ₹{product.price}
              </p>

              <button
  onClick={() => buyNow(product)}
  className="mt-3 w-full bg-green-600 text-white py-2 rounded"
>
  Buy Now
</button>

<button
  onClick={() => moveToCart(product._id)}
  className="mt-3 w-full bg-blue-600 text-white py-2 rounded"
>
  Move to Cart
</button>

<button
  onClick={() => removeWishlist(product._id)}
  className="mt-3 w-full bg-red-600 text-white py-2 rounded"
>
  Remove
</button>

            </div>

          ))}

        </div>

      )}
    </div>
  );
}