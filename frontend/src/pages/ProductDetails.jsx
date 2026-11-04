import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";

export default function ProductDetails() {
  const { id } = useParams();
  const [relatedProducts, setRelatedProducts] = useState([]);
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [review, setReview] = useState({
  email: localStorage.getItem("userEmail") || "",
  rating: "",
  review: "",
});

const [reviews, setReviews] = useState([]);

const [editingReviewId, setEditingReviewId] = useState(null);

  const loadProduct = async () => {

  const res = await api.get(`/products/${id}`);

  setProduct(res.data);

  const allProducts = await api.get("/products");

  const related = allProducts.data
    .filter(
      (item) =>
        item.category === res.data.category &&
        item._id !== res.data._id
    )
    .slice(0,4);

  setRelatedProducts(related);

};

const loadReviews = async () => {
  const res = await api.get(`/review/${id}`);
  setReviews(res.data);
};

  useEffect(() => {
    loadProduct();
    loadReviews();
  }, [id]);

  
const addToCart = async () => {
    try {
        if (!localStorage.getItem("userId")) {
            toast.info("Please login first");
            navigate("/login");
            return;
        }

        const res = await api.post("/cart/add", {
            productId: product._id,
        });

        window.dispatchEvent(new Event("cartUpdated"));

        if (res.data.message === "Already in cart") {
            toast.info("Item already in cart");
        } else {
            toast.success("Item added to cart successfully");
        }

    } catch (error) {
        if (error.response?.status === 401) {
            toast.info("Please login first");
            navigate("/login");
            return;
        }

        toast.error(
            error.response?.data?.message || "Unable to add item to cart"
        );
    }
};

  const submitReview = async () => {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    alert("Please Login First");
    return;
  }

  if (!review.rating && !review.review.trim()) {
    alert("Please provide either rating or review.");
    return;
  }

  try {
    let res;

if (editingReviewId) {

  res = await api.put("/review/update", {
    reviewId: editingReviewId,
    userId,
    email: review.email,
    rating: review.rating || undefined,
    review: review.review,
  });

} else {

  res = await api.post("/review/add", {
    productId: product._id,
    userId,
    email: review.email,
    rating: review.rating || undefined,
    review: review.review,
  });

}

    alert(res.data.message);

    setReview({
  email: localStorage.getItem("userEmail") || "",
  rating: "",
  review: "",
});

setEditingReviewId(null);

    loadReviews();

  } catch (err) {
    alert(err.response?.data?.message || "Something went wrong");
  }
};

const deleteReview = async (reviewId) => {
  const userId = localStorage.getItem("userId");

  try {
    const res = await api.delete("/review/delete", {
      data: {
        reviewId,
        userId,
      },
    });

    alert(res.data.message);

    loadReviews();

  } catch (err) {
    console.log(err.response);
    console.log(err.response?.data);

    alert(err.response?.data?.message || "Something went wrong");
  }
};

const editReview = (reviewData) => {

  setEditingReviewId(reviewData._id);

  setReview({
    email: reviewData.email,
    rating: reviewData.rating || "",
    review: reviewData.review || "",
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });

};

  const buyNow = () => {
  localStorage.setItem(
    "buyNowProduct",
    JSON.stringify(product)
  );

  navigate("/checkout-address?mode=buyNow");
};

  if (!product) {
    return <div>Loading...</div>;
  }

  return (
  <div className="max-w-7xl mx-auto p-8">
    <div className="grid md:grid-cols-5 gap-8 items-start">

      {/* Product Image */}
      <div className="md:col-span-2 border rounded-xl p-5 bg-white sticky top-5 h-fit">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-[500px] object-contain"
        />
      </div>

      {/* Product Details */}
      <div className="md:col-span-3">
        <h1 className="text-4xl font-bold leading-tight">{product.title}</h1>

        <p className="text-4xl text-green-600 font-semibold mt-3">
          ₹ {product.price}
        </p>

        <p className="mt-3">
          <span className="font-semibold">Category : </span>
          {product.category}
        </p>

        <p className="mt-2 text-yellow-500 font-semibold">
          ⭐ {product.rating?.rate} ({product.rating?.count} Reviews)
        </p>

        <p className="mt-2">
  <span className="font-semibold">Stock : </span>

  {product.stock === 0 ? (
    <span className="text-red-600 font-bold">
      Out of Stock
    </span>
  ) : product.stock <= 5 ? (
    <span className="text-orange-600 font-bold">
      Only {product.stock} left in stock
    </span>
  ) : (
    <span className="text-green-600 font-semibold">
      {product.stock} Available
    </span>
  )}
</p>

        <div className="mt-6 bg-gray-50 p-4 rounded-lg">
          <p className="text-gray-700 leading-7">
          {product.description}</p>
        </div>

        <p className="mt-4 text-sm text-gray-500">
          Product ID : {product._id}
        </p>

        <div className="grid grid-cols-2 gap-4 mt-8">
            <button onClick={addToCart} disabled={product.stock===0}
                className={`px-6 py-3 rounded text-white ${
                product.stock===0 ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
              }`}>
              {product.stock===0 ? "Out of Stock" : "Add to Cart"}
            </button>

          <button disabled={product.stock===0} onClick={buyNow}
          className={`px-6 py-3 rounded text-white ${
          product.stock===0
          ? "bg-gray-400 cursor-not-allowed"
          : "bg-green-600 hover:bg-green-700"}`}>
          Buy Now</button>
        </div>
        <div className="mt-10 border-t pt-6">
  <h2 className="text-2xl font-bold mb-4">
    Write a Review
  </h2>

  <input
  type="email"
  placeholder="Enter your login email"
  value={review.email}
  onChange={(e) =>
    setReview({ ...review, email: e.target.value })
  }
  className="w-full border p-2 rounded mb-3"
/>

  <select
  value={review.rating}
  onChange={(e) =>
    setReview({
      ...review,
      rating: e.target.value,
    })
  }
  className="w-full border p-2 rounded mb-3"
>
  <option value="">No Rating</option>
  <option value="5">★★★★★</option>
  <option value="4">★★★★☆</option>
  <option value="3">★★★☆☆</option>
  <option value="2">★★☆☆☆</option>
  <option value="1">★☆☆☆☆</option>
</select>

  <textarea
  placeholder="Write your review..."
  value={review.review}
  onChange={(e) =>
    setReview({
      ...review,
      review: e.target.value,
    })
  }
  className="w-full border p-2 rounded mb-3"
/>

  <button
  onClick={submitReview}
  className="bg-blue-600 text-white px-6 py-2 rounded"
>
  {editingReviewId ? "Update Review" : "Submit Review"}
</button>

  <div className="mt-10">
    <h2 className="text-2xl font-bold mb-4">
      Customer Reviews
    </h2>

    {reviews.length === 0 ? (
  <p>No Reviews Yet</p>
) : (
  reviews.map((r) => (
    <div
      key={r._id}
      className="border rounded p-4 mb-4"
    >
    <div className="flex justify-between items-start">

  <div>

    <h3 className="font-bold">
      {r.name}
    </h3>

    <p className="text-sm text-gray-500">
      {r.email}
    </p>

    <p className="text-xs text-gray-400 mb-2">
      {new Date(r.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })}
    </p>

  </div>

  {localStorage.getItem("userId") === String(r.userId) && (
  <div className="flex gap-3">

    <button
      onClick={() => editReview(r)}
      className="text-blue-600 hover:text-blue-800 font-semibold"
    >
      ✏️ Edit
    </button>

    <button
      onClick={() => deleteReview(r._id)}
      className="text-red-600 hover:text-red-800 font-semibold"
    >
      🗑 Delete
    </button>

  </div>
)}

</div> 

      {r.rating && (
        <p className="text-yellow-500">
          {"⭐".repeat(r.rating)}
        </p>
      )}

      {r.review && (
        <p className="mt-2">
          {r.review}
        </p>
      )}
    </div>
  ))
)}
  </div>
</div>

      <div className="mt-12">

<h2 className="text-2xl font-bold mb-5">
Related Products
</h2>

{
relatedProducts.length===0 ? (

<p className="text-gray-500">
No Related Products
</p>

):(

<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">

{relatedProducts.map((item)=>(

<div
key={item._id}
onClick={()=>navigate(`/product/${item._id}`)}
className="bg-white border rounded-xl p-4 hover:shadow-xl cursor-pointer transition duration-300"
>

<img
src={item.image}
className="w-full h-44 object-contain"
/>

<h3 className="mt-3 font-semibold text-sm line-clamp-2 h-10">
{item.title}
</h3>

<p className="text-green-600 text-lg font-bold mt-2">
₹{item.price}
</p>

</div>

))}

</div>

)

}

</div>

      </div>
    </div>
  </div>
);
}