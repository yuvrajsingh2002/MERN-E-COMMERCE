
import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";

export default function Wishlist() {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Load Wishlist
    const loadWishlist = async () => {
        try {
            if (!localStorage.getItem("userId")) {
                navigate("/login");
                return;
            }

            const res = await api.get("/wishlist");
            setWishlist(res.data?.products || []);

        } catch (error) {
            if (error.response?.status === 401) {
                navigate("/login");
                return;
            }

            toast.error(
                error.response?.data?.message || "Unable to load wishlist."
            );

            setWishlist([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadWishlist();
    }, []);

    // Buy Now
    const buyNow = (product) => {
        if (product.stock < 1) {
            toast.error("Product is out of stock.");
            return;
        }

        localStorage.setItem(
            "buyNowProduct",
            JSON.stringify({
                ...product,
                quantity: 1
            })
        );

        navigate("/checkout-address?mode=buyNow");
    };

    // Remove from Wishlist
    const removeWishlist = async (productId) => {
        try {
            await api.post("/wishlist/remove", { productId });

            await loadWishlist();

            window.dispatchEvent(new Event("wishlistUpdated"));

            toast.success("Removed from wishlist");

        } catch (error) {
            if (error.response?.status === 401) {
                navigate("/login");
                return;
            }

            toast.error(
                error.response?.data?.message || "Unable to remove product."
            );
        }
    };

    // Add to Cart
    const moveToCart = async (productId) => {
        try {
            const res = await api.post("/cart/add", { productId });

            window.dispatchEvent(new Event("cartUpdated"));

            if (res.data.message === "Already in cart") {
                toast.info("Product is already in cart.");
            } else {
                toast.success("Product added to cart successfully.");
            }

        } catch (error) {
            if (error.response?.status === 401) {
                navigate("/login");
                return;
            }

            toast.error(
                error.response?.data?.message ||
                "Unable to add product to cart."
            );
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="text-center py-20 text-lg">
                Loading Wishlist...
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto p-6">

            <h1 className="text-3xl font-bold mb-6">
                My Wishlist ❤️
            </h1>

            {wishlist.length === 0 ? (

                <div className="text-center py-16 border rounded-lg">

                    <h2 className="text-2xl font-semibold">
                        Your Wishlist is Empty
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Add your favourite products to your wishlist.
                    </p>

                    <button
                        onClick={() => navigate("/products")}
                        className="mt-5 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Explore Products
                    </button>

                </div>

            ) : (

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

                    {wishlist.map((product) => (

                        <div
                            key={product._id}
                            className="border rounded-lg p-4 shadow-sm hover:shadow-lg transition"
                        >

                            <Link to={`/product/${product._id}`}>

                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="w-full h-44 object-contain"
                                />

                                <h2 className="font-semibold mt-3 line-clamp-2">
                                    {product.title}
                                </h2>

                            </Link>

                            <p className="text-green-600 font-bold mt-2">
                                ₹ {product.price}
                            </p>

                            <p className="text-gray-500 text-sm mt-1">
                                Stock: {product.stock}
                            </p>

                            {/* Buy Now */}
                            <button
                                onClick={() => buyNow(product)}
                                disabled={product.stock < 1}
                                className="mt-3 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {product.stock < 1 ? "Out of Stock" : "Buy Now"}
                            </button>

                            {/* Add to Cart */}
                            <button
                                onClick={() => moveToCart(product._id)}
                                disabled={product.stock < 1}
                                className="mt-3 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                Add to Cart
                            </button>

                            {/* Remove */}
                            <button
                                onClick={() => removeWishlist(product._id)}
                                className="mt-3 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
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
