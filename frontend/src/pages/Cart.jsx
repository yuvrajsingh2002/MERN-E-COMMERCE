
import { useState, useEffect } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router";
import { toast } from "react-toastify";

export default function Cart() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const loadCart = async () => {
        try {
            if (!localStorage.getItem("userId")) {
                navigate("/login");
                return;
            }

            const res = await api.get("/cart");
            setCart(res.data || { items: [] });

        } catch (error) {
            if (error.response?.status === 401) {
                navigate("/login");
                return;
            }

            toast.error(error.response?.data?.message || "Unable to load cart.");
            setCart({ items: [] });

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCart();
    }, []);

    // Remove item
    const removeItem = async (productId) => {
        try {
            await api.post("/cart/remove", { productId });

            await loadCart();
            window.dispatchEvent(new Event("cartUpdated"));

            toast.success("Item removed from cart");

        } catch (error) {
            if (error.response?.status === 401) {
                navigate("/login");
                return;
            }

            toast.error(error.response?.data?.message || "Unable to remove item.");
        }
    };

    // Update quantity
    const updateQty = async (productId, quantity) => {
        if (quantity < 1) {
            await removeItem(productId);
            return;
        }

        try {
            await api.post("/cart/update", {
                productId,
                quantity
            });

            await loadCart();
            window.dispatchEvent(new Event("cartUpdated"));

        } catch (error) {
            if (error.response?.status === 401) {
                navigate("/login");
                return;
            }

            toast.error(error.response?.data?.message || "Unable to update quantity.");
        }
    };

    // Buy individual cart item
    const buyNow = (product, quantity) => {
        if (product.stock < quantity) {
            toast.error("Requested quantity is not available in stock.");
            return;
        }

        localStorage.setItem(
            "buyNowProduct",
            JSON.stringify({
                ...product,
                quantity
            })
        );

        navigate("/checkout-address?mode=buyNow");
    };

    if (loading) {
        return (
            <div className="text-center py-20 text-lg">
                Loading your cart...
            </div>
        );
    }

    if (!cart) return null;

    const items = cart.items || [];

    const total = items.reduce((sum, item) => {
        if (!item.productId) return sum;

        return sum + item.productId.price * item.quantity;
    }, 0);

    return (
        <div className="max-w-5xl mx-auto p-6">

            <h1 className="text-3xl font-bold mb-6">
                Your Cart
            </h1>

            {items.length === 0 ? (

                <div className="text-center py-16 border rounded-lg">
                    <h2 className="text-2xl font-semibold">
                        Your Cart is Empty
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Add some products to your cart.
                    </p>

                    <button
                        onClick={() => navigate("/products")}
                        className="mt-5 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Continue Shopping
                    </button>
                </div>

            ) : (

                <div className="space-y-4">

                    {items.map((item) => {
                        const product = item.productId;

                        if (!product) return null;

                        return (
                            <div
                                key={product._id}
                                className="flex flex-col md:flex-row items-center justify-between gap-5 p-4 border rounded-lg shadow-sm bg-white"
                            >

                                {/* Product Details */}
                                <div className="flex items-center gap-4 w-full md:w-1/3">

                                    <Link to={`/product/${product._id}`}>
                                        <img
                                            src={product.image}
                                            alt={product.title}
                                            className="w-20 h-20 object-contain cursor-pointer"
                                        />
                                    </Link>

                                    <div>
                                        <Link to={`/product/${product._id}`}>
                                            <h2 className="font-semibold text-lg hover:text-blue-600">
                                                {product.title}
                                            </h2>
                                        </Link>

                                        <p className="text-gray-600">
                                            ₹ {product.price.toFixed(2)}
                                        </p>
                                    </div>

                                </div>

                                {/* Quantity Controls */}
                                <div className="flex items-center gap-3">

                                    <button
                                        onClick={() =>
                                            updateQty(product._id, item.quantity - 1)
                                        }
                                        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                                    >
                                        -
                                    </button>

                                    <span className="font-semibold">
                                        {item.quantity}
                                    </span>

                                    <button
                                        onClick={() =>
                                            updateQty(product._id, item.quantity + 1)
                                        }
                                        disabled={item.quantity >= product.stock}
                                        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        +
                                    </button>

                                </div>

                                {/* Subtotal */}
                                <div className="font-semibold">
                                    ₹ {(product.price * item.quantity).toFixed(2)}
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-2 w-full md:w-auto">

                                    <button
                                        onClick={() =>
                                            buyNow(product, item.quantity)
                                        }
                                        disabled={product.stock < item.quantity}
                                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                                    >
                                        Buy Now
                                    </button>

                                    <button
                                        onClick={() => removeItem(product._id)}
                                        className="text-red-500 hover:text-red-700 font-medium"
                                    >
                                        Remove
                                    </button>

                                </div>

                            </div>
                        );
                    })}

                    {/* Cart Summary */}
                    <div className="border-t pt-5 mt-6 text-right">

                        <h2 className="text-2xl font-bold">
                            Total: ₹ {total.toFixed(2)}
                        </h2>

                        <button
                            onClick={() => navigate("/checkout-address")}
                            className="mt-5 w-full md:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            Buy All Items
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}
