import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [showHistory,setShowHistory]=useState(false);
  const [recentSearches,setRecentSearches]=useState([]);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();

  const loadProducts = async () => {
  const res = await api.get(
    `/products?search=${search}&category=${category}`
  );

  let data = [...res.data];

if (sort === "low") {
  data.sort((a, b) => a.price - b.price);
}

if (sort === "high") {
  data.sort((a, b) => b.price - a.price);
}

if (sort === "rating") {
  data.sort((a, b) => b.rating.rate - a.rating.rate);
}

setProducts(data);
};

const saveSearch = (text) => {

if(!text.trim()) return;

let history =
JSON.parse(
localStorage.getItem("recentSearches")
) || [];

history = history.filter(
(item)=>item!==text
);

history.unshift(text);

history = history.slice(0,5);

localStorage.setItem(
"recentSearches",
JSON.stringify(history)
);

setRecentSearches(history);

};

const loadCategories = async () => {
  const res = await api.get("/products");

  const uniqueCategories = [
    ...new Set(res.data.map((item) => item.category)),
  ];

  setCategories(uniqueCategories);
};

  useEffect(() => {
  loadProducts();
}, [search, category, sort]);

useEffect(() => {
  loadCategories();
  loadWishlist();
}, []);


    useEffect(()=>{

const history=
JSON.parse(
localStorage.getItem("recentSearches")
)||[];

setRecentSearches(history);

},[]);

  const addToCart = async (productId) => {
    if (!localStorage.getItem("userId")) {
        navigate("/login");
        return;
    }

    try {
        const res = await api.post("/cart/add", { productId });

        window.dispatchEvent(new Event("cartUpdated"));

        if (res.data.message === "Already in cart") {
            toast.info("Item already in cart");
        } else {
            toast.success("Item added to cart");
        }

    } catch (error) {
        if (error.response?.status === 401) {
            toast.error("Session expired. Please login again.");
            navigate("/login");
            return;
        }

        toast.error(
            error.response?.data?.message || "Unable to add product."
        );
    }
};

// Buy Now: Cart mein add nahi karna hai
const buyNow = (product) => {
    if (!localStorage.getItem("userId")) {
        navigate("/login");
        return;
    }

    localStorage.setItem(
        "buyNowProduct",
        JSON.stringify({ ...product, quantity: 1 })
    );

    navigate("/checkout-address?mode=buyNow");
};

  const loadWishlist = async () => {
  if (!localStorage.getItem("userId")) {
    setWishlist([]);
    return;
  }

  try {
    const res = await api.get("/wishlist");
    setWishlist(res.data?.products || []);
  } catch (error) {
    if (error.response?.status === 401) {
      setWishlist([]);
    }
  }
};

const addToWishlist = async (productId) => {
    if (!localStorage.getItem("userId")) {
        navigate("/login");
        return;
    }

    try {
        const exists = wishlist.some(
            (item) => item._id === productId
        );

        if (exists) {
            await api.post("/wishlist/remove", { productId });
            toast.success("Removed from wishlist");
        } else {
            await api.post("/wishlist/add", { productId });
            toast.success("Added to wishlist");
        }

        await loadWishlist();

        window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (error) {
        if (error.response?.status === 401) {
            toast.error("Session expired. Please login again.");
            navigate("/login");
            return;
        }

        toast.error(
            error.response?.data?.message || "Wishlist update failed."
        );
    }
};

  return (
    <div className="p-6">
      {/* Search */}
      <div className="mb-6 flex flex-col md:flex-row gap-4 items-center bg-white p-4 rounded-lg shadow-sm">
        {/* Search Input */}
        <div className="relative w-full md:w-1/2">

  <input
    type="text"
    placeholder="Search products..."
    value={search}
    onChange={(e)=>setSearch(e.target.value)}
    onKeyDown={(e)=>{
  if(e.key==="Enter"){
    saveSearch(search);
    setShowHistory(false);
    e.target.blur();
  }
}}
    onFocus={()=>setShowHistory(true)}
    onBlur={()=>{
  setTimeout(()=>{
    setShowHistory(false);
  },150);
}}
    className="w-full border border-gray-900 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
  />

  {
    showHistory &&
    recentSearches.length>0 && (

      <div className="absolute top-full left-0 w-full bg-white border rounded-md shadow-lg z-50">

        {recentSearches.map((item,index)=>(
         <div
            key={index}
            onMouseDown={()=>{
            setSearch(item);
            saveSearch(item);
            setShowHistory(false);
          }}
          className="px-4 py-2 cursor-pointer hover:bg-gray-100">
  🔍      {item}
        </div>))}
      </div>
    )
  }

</div>

        {/* Category Filter */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full md:w-1/4 border border-gray-300 px-4 py-2 rounded-md 
               focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>

{categories.map((cat) => (
  <option key={cat} value={cat}>
    {cat}
  </option>
))}
        </select>

        <select
  value={sort}
  onChange={(e) => setSort(e.target.value)}
  className="w-full md:w-1/4 border border-gray-300 px-4 py-2 rounded-md"
>
  <option value="">Sort By</option>
  <option value="low">Price : Low to High</option>
  <option value="high">Price : High to Low</option>
  <option value="rating">Highest Rating</option>
</select>
      </div>

      {
products.length===0 ? (

<div className="text-center py-20">

<h2 className="text-3xl font-bold">
😔 No Products Found
</h2>

<p className="text-gray-500 mt-3">
Try another keyword.
</p>

</div>

) : (

<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

{products.map((product) => (

<div
  key={product._id}
  className="relative bg-white border rounded-lg p-4 shadow hover:shadow-xl transition duration-300"
>

<button
  onClick={() => addToWishlist(product._id)}
  className="absolute top-3 right-3 text-2xl hover:scale-110 transition"
>
  {wishlist.some(item => item?._id === product._id)
    ? "❤️"
    : "🤍"}
</button>

<Link to={`/product/${product._id}`}>

<img
  src={product.image}
  alt={product.title}
  className="w-full h-52 object-contain"
/>

<h2 className="mt-3 font-semibold text-lg line-clamp-2 h-14">
  {product.title}
</h2>

<p className="text-green-600 text-xl font-bold mt-2">
  ₹ {product.price}
</p>

<p className="text-yellow-500 mt-1">
  ⭐ {product.rating?.rate} ({product.rating?.count} Reviews)
</p>

<p className="text-gray-500 text-sm mt-1">
  Stock : {product.stock}
</p>

</Link>


<div className="mt-4 flex flex-col gap-2">

  {/* Buy Now Button */}
  <button
    onClick={() => buyNow(product)}
    disabled={product.stock < 1}
    className="w-full bg-orange-500 text-white py-2.5 rounded-lg font-semibold hover:bg-orange-600 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
  >
    {product.stock < 1 ? "Out of Stock" : "Buy Now"}
  </button>

  {/* Add To Cart Button */}
  <button
    onClick={() => addToCart(product._id)}
    disabled={product.stock < 1}
    className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
  >
    Add To Cart
  </button>

</div>


</div>

))}

</div>

)
}
    </div>
  );
}