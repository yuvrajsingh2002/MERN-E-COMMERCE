
import {
    createBrowserRouter,
    Outlet,
    RouterProvider,
    Navigate
} from "react-router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useEffect, useState } from "react";
import api from "./api/axios";

import Home from "./pages/Home";
import Products from "./pages/Products";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProductDetails from "./pages/ProductDetails";

import AddProduct from "./admin/AddProduct";
import EditProduct from "./admin/EditProduct";
import ProductList from "./admin/ProductList";

import Navbar from "./components/Navbar";
import Cart from "./pages/Cart";
import CheckoutAddress from "./pages/CheckoutAddress";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess.jsx";
import MyOrders from "./pages/MyOrders";
import Wishlist from "./pages/Wishlist";
import OrderDetails from "./pages/OrderDetails";
import Profile from "./pages/Profile";

function ProtectedRoute() {
    const [authenticated, setAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyUser = async () => {
            const userId = localStorage.getItem("userId");

            if (!userId) {
                setLoading(false);
                return;
            }

            try {
                await api.get(`/auth/profile/${userId}`);
                setAuthenticated(true);
            } catch (error) {
                localStorage.removeItem("userId");
                localStorage.removeItem("userName");
                localStorage.removeItem("userEmail");

                window.dispatchEvent(new Event("authChanged"));
            } finally {
                setLoading(false);
            }
        };

        verifyUser();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Checking login...
            </div>
        );
    }

    return authenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function Layout() {
    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            <main>
                <Outlet />
            </main>

            <ToastContainer
                position="top-right"
                autoClose={2000}
                theme="colored"
            />
        </div>
    );
}

const router = createBrowserRouter([
    {
        element: <Layout />,
        children: [
            // Public routes
            { path: "/", element: <Home /> },
            { path: "/products", element: <Products /> },
            { path: "/product/:id", element: <ProductDetails /> },
            { path: "/login", element: <Login /> },
            { path: "/signup", element: <Signup /> },

            // Protected routes
            {
                element: <ProtectedRoute />,
                children: [
                    { path: "/cart", element: <Cart /> },
                    { path: "/orders", element: <MyOrders /> },
                    { path: "/profile", element: <Profile /> },
                    { path: "/wishlist", element: <Wishlist /> },
                    { path: "/checkout-address", element: <CheckoutAddress /> },
                    { path: "/checkout", element: <Checkout /> },
                    { path: "/orders/:id", element: <OrderDetails /> },
                    { path: "/order-success/:id", element: <OrderSuccess /> }
                ]
            },

            // Admin - unchanged for now
            { path: "/admin/products", element: <ProductList /> },
            { path: "/admin/products/add", element: <AddProduct /> },
            { path: "/admin/products/edit/:id", element: <EditProduct /> }
        ]
    }
]);

export default function App() {
    return <RouterProvider router={router} />;
}
