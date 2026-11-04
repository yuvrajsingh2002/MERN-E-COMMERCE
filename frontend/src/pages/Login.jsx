import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../api/axios";
import { toast } from "react-toastify";

export default function Login() {
    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [msg, setMsg] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg("");
        setLoading(true);

        try {
            const res = await api.post("/auth/login", form);

            // Save JWT token in localStorage
            localStorage.setItem("token", res.data.token);

            localStorage.setItem("userId", res.data.user.id);
            localStorage.setItem("userName", res.data.user.name);
            localStorage.setItem("userEmail", res.data.user.email);

            // Notify Navbar
            window.dispatchEvent(new Event("authChanged"));
            toast.success("Login successful");

            navigate("/");

        } catch (err) {
            const message = err.response?.data?.message || "An error occurred";
            setMsg(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">

                <h2 className="text-2xl font-bold mb-6 text-center">
                    Login to Your Account
                </h2>

                {msg && (
                    <div className="mb-4 text-center text-sm text-red-600 font-medium">
                        {msg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <input
                        name="email"
                        type="email"
                        placeholder="Enter Email"
                        value={form.email}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />

                    <input
                        name="password"
                        type="password"
                        placeholder="Enter Password"
                        value={form.password}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="text-center mt-5 text-sm">
                    Don't have an account?{" "}
                    <Link
                        to="/signup"
                        className="text-blue-600 font-semibold hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </div>
        </div>
    );
}
