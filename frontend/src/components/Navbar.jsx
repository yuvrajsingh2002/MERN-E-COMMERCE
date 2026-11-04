import { Link, useNavigate } from "react-router";
import { useState, useEffect, useRef } from "react";
import api from "../api/axios";
import { toast } from "react-toastify";

export default function Navbar() {
    const navigate = useNavigate();

    const [userId, setUserId] = useState(
        () => localStorage.getItem("userId")
    );
    const [userName, setUserName] = useState(
        () => localStorage.getItem("userName")
    );
    const [userEmail, setUserEmail] = useState(
        () => localStorage.getItem("userEmail")
    );

    const [cartCount, setCartCount] = useState(0);
    const [wishlistCount, setWishlistCount] = useState(0);
    const [showMenu, setShowMenu] = useState(false);

    const menuRef = useRef(null);

    // Update Navbar after login/logout
    useEffect(() => {
        const updateAuth = () => {
            setUserId(localStorage.getItem("userId"));
            setUserName(localStorage.getItem("userName"));
            setUserEmail(localStorage.getItem("userEmail"));
        };

        window.addEventListener("authChanged", updateAuth);

        return () => {
            window.removeEventListener("authChanged", updateAuth);
        };
    }, []);

    // Load cart and wishlist
    useEffect(() => {
        const loadCart = async () => {
            if (!userId) {
                setCartCount(0);
                return;
            }

            try {
                const res = await api.get("/cart");

                const items = res.data?.cart?.items || res.data?.items || [];

                const total = items.reduce(
                    (sum, item) => sum + (item.quantity || 0),
                    0
                );

                setCartCount(total);
            } catch (error) {
                if (error.response?.status === 401) {
                    setCartCount(0);
                    return;
                }
                console.error("Cart count error:", error);
            }
        };

        const loadWishlist = async () => {
            if (!userId) {
                setWishlistCount(0);
                return;
            }

            try {
                const res = await api.get("/wishlist");

                setWishlistCount(res.data?.products?.length || 0);
            } catch (error) {
                if (error.response?.status === 401) {
                    setWishlistCount(0);
                    return;
                }
                console.error("Wishlist count error:", error);
            }
        };

        const refreshCart = () => loadCart();
        const refreshWishlist = () => loadWishlist();

        loadCart();
        loadWishlist();

        window.addEventListener("cartUpdated", refreshCart);
        window.addEventListener("wishlistUpdated", refreshWishlist);

        return () => {
            window.removeEventListener("cartUpdated", refreshCart);
            window.removeEventListener("wishlistUpdated", refreshWishlist);
        };
    }, [userId]);

    // Close menu on outside click
    useEffect(() => {
        const handler = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowMenu(false);
            }
        };

        document.addEventListener("mousedown", handler);

        return () => {
            document.removeEventListener("mousedown", handler);
        };
    }, []);

    // Logout
    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch (error) {
            console.error("Backend logout failed:", error);
        }

        // Remove authentication and user data
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("cartCount");
        localStorage.removeItem("buyNowProduct");

        setCartCount(0);
        setWishlistCount(0);
        setShowMenu(false);

        window.dispatchEvent(new Event("authChanged"));

        toast.success("Logged out successfully");
        navigate("/");
    };

    const initials = userName
        ? userName
            .split(" ")
            .slice(0, 2)
            .map(word => word[0].toUpperCase())
            .join("")
        : "";

    return (
        <nav className="sticky top-0 z-50 w-full flex justify-between items-center px-5 md:px-10 py-4 bg-slate-900 text-white border-b border-slate-700 shadow-lg">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
                <div className="bg-blue-600 p-2 rounded-xl">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="26"
                        height="26"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M6 7h12l1 14H5L6 7Z" />
                        <path d="M9 7a3 3 0 0 1 6 0" />
                    </svg>
                </div>

                <span className="font-bold text-2xl tracking-wide">
                    My<span className="text-blue-400">Cart</span>
                </span>
            </Link>

            <div className="flex gap-3 md:gap-6 items-center">

                {/* Always visible */}
                <Link to="/" className="hover:text-blue-400">
                    Home
                </Link>

                <Link to="/products" className="hover:text-blue-400">
                    Products
                </Link>

                {userId && (
                    <>
                        <Link to="/cart" className="relative text-2xl">
                            🛒

                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1.5 rounded-full">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        <Link to="/wishlist" className="relative text-2xl">
                            ❤️

                            {wishlistCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1.5 rounded-full">
                                    {wishlistCount}
                                </span>
                            )}
                        </Link>
                    </>
                )}

                {!userId ? (
                    <>
                        <Link to="/login" className="hover:text-blue-400">
                            Login
                        </Link>

                        <Link
                            to="/signup"
                            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
                        >
                            Signup
                        </Link>
                    </>
                ) : (
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold"
                        >
                            {initials}
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 mt-3 w-64 bg-white text-black rounded-lg shadow-xl p-4">

                                <div className="border-b pb-3 mb-3">
                                    <h3 className="font-bold">
                                        {userName}
                                    </h3>

                                    <p className="text-sm text-gray-500 break-all">
                                        {userEmail}
                                    </p>
                                </div>

                                <Link
                                    to="/profile"
                                    onClick={() => setShowMenu(false)}
                                    className="block py-2 hover:text-blue-600"
                                >
                                    👤 My Profile
                                </Link>

                                <Link
                                    to="/orders"
                                    onClick={() => setShowMenu(false)}
                                    className="block py-2 hover:text-blue-600"
                                >
                                    📦 My Orders
                                </Link>

                                <button
                                    onClick={logout}
                                    className="w-full text-left py-2 text-red-600 hover:text-red-800"
                                >
                                    🚪 Logout
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}
