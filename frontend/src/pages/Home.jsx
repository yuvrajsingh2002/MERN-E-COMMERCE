
import { Link } from "react-router";

export default function Home() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">

            {/* Hero Section */}
            <section className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-20 md:py-28 grid md:grid-cols-2 gap-14 items-center">

                    <div>
                        <span className="inline-block bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
                            ✨ Welcome to MyCart
                        </span>

                        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mt-7 tracking-tight">
                            Your Everyday
                            <span className="text-blue-600"> Shopping </span>
                            Made Simple.
                        </h1>

                        <p className="text-slate-500 text-lg mt-6 leading-relaxed max-w-lg">
                            Discover products you love, shop with ease,
                            and enjoy a seamless shopping experience
                            with everything you need in one place.
                        </p>

                        <div className="flex flex-wrap gap-4 mt-8">
                            <Link
                                to="/products"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-semibold shadow-md shadow-blue-600/20 transition"
                            >
                                Shop Now →
                            </Link>

                            <Link
                                to="/products"
                                className="border border-slate-300 hover:border-blue-600 hover:text-blue-600 px-8 py-3.5 rounded-xl font-semibold transition"
                            >
                                Explore Products
                            </Link>
                        </div>

                        <div className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-slate-200">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">Easy</h3>
                                <p className="text-slate-500 text-sm mt-1">Shopping</p>
                            </div>

                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">Secure</h3>
                                <p className="text-slate-500 text-sm mt-1">Experience</p>
                            </div>

                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">Simple</h3>
                                <p className="text-slate-500 text-sm mt-1">Checkout</p>
                            </div>
                        </div>
                    </div>

                    {/* Hero Visual */}
                    <div className="relative">
                        <div className="absolute -top-8 -right-8 w-48 h-48 bg-blue-100 rounded-full blur-3xl opacity-70"></div>
                        <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-indigo-100 rounded-full blur-3xl opacity-70"></div>

                        <div className="relative bg-slate-100 rounded-3xl border border-slate-200 p-8 md:p-12">
                            <div className="bg-white rounded-2xl shadow-sm p-8 md:p-12 text-center">
                                <div className="w-28 h-28 mx-auto rounded-3xl bg-blue-50 flex items-center justify-center text-6xl">
                                    🛍️
                                </div>

                                <p className="text-blue-600 font-bold text-sm tracking-widest mt-7">
                                    YOUR SHOPPING DESTINATION
                                </p>

                                <h2 className="text-3xl font-extrabold mt-3">
                                    Discover More.
                                </h2>

                                <p className="text-slate-500 mt-3">
                                    Find what you need, all in one place.
                                </p>

                                <Link
                                    to="/products"
                                    className="inline-block mt-7 bg-slate-900 hover:bg-blue-600 text-white px-7 py-3 rounded-xl font-semibold transition"
                                >
                                    Start Shopping →
                                </Link>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* Features */}
            <section className="max-w-7xl mx-auto px-6 py-20">

                <div className="text-center mb-14">
                    <p className="text-blue-600 font-bold tracking-widest text-sm">
                        WHY MYCART
                    </p>

                    <h2 className="text-3xl md:text-4xl font-extrabold mt-3">
                        A Better Way to Shop
                    </h2>

                    <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
                        Designed to make your online shopping simple,
                        convenient and enjoyable.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-7">

                    <div className="bg-white border border-slate-200 p-8 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition duration-300">
                        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-3xl">
                            🔎
                        </div>

                        <h3 className="text-xl font-bold mt-6">
                            Easy Discovery
                        </h3>

                        <p className="text-slate-500 mt-3 leading-relaxed">
                            Find your favourite products with convenient
                            search, filters and sorting options.
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 p-8 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition duration-300">
                        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-3xl">
                            🔒
                        </div>

                        <h3 className="text-xl font-bold mt-6">
                            Secure Shopping
                        </h3>

                        <p className="text-slate-500 mt-3 leading-relaxed">
                            Manage your account, wishlist and orders
                            with a secure shopping experience.
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 p-8 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition duration-300">
                        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-3xl">
                            🛒
                        </div>

                        <h3 className="text-xl font-bold mt-6">
                            Convenient Cart
                        </h3>

                        <p className="text-slate-500 mt-3 leading-relaxed">
                            Save your favourite items and manage
                            your shopping cart in one place.
                        </p>
                    </div>

                </div>
            </section>

            {/* Shopping Benefits */}
            <section className="bg-white border-y border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-10 text-center">

                    <div>
                        <div className="text-3xl">⚡</div>
                        <h3 className="font-bold text-lg mt-3">Simple Experience</h3>
                        <p className="text-slate-500 text-sm mt-2">
                            Smooth and easy product browsing.
                        </p>
                    </div>

                    <div>
                        <div className="text-3xl">❤️</div>
                        <h3 className="font-bold text-lg mt-3">Your Wishlist</h3>
                        <p className="text-slate-500 text-sm mt-2">
                            Keep your favourite products together.
                        </p>
                    </div>

                    <div>
                        <div className="text-3xl">📦</div>
                        <h3 className="font-bold text-lg mt-3">Order Management</h3>
                        <p className="text-slate-500 text-sm mt-2">
                            View and track your orders easily.
                        </p>
                    </div>

                </div>
            </section>

            {/* Call to Action */}
            <section className="max-w-7xl mx-auto px-6 py-20">
                <div className="relative overflow-hidden bg-blue-600 rounded-3xl text-white text-center px-6 py-16 md:py-20">

                    <div className="absolute w-64 h-64 bg-white opacity-10 rounded-full -top-32 -right-20"></div>
                    <div className="absolute w-64 h-64 bg-white opacity-10 rounded-full -bottom-40 -left-20"></div>

                    <div className="relative">
                        <p className="text-blue-100 font-semibold tracking-widest text-sm">
                            YOUR NEXT FAVOURITE PRODUCT AWAITS
                        </p>

                        <h2 className="text-3xl md:text-4xl font-extrabold mt-4">
                            Ready to Explore?
                        </h2>

                        <p className="mt-4 text-blue-100 text-lg">
                            Discover something you will love today.
                        </p>

                        <Link
                            to="/products"
                            className="inline-block mt-8 bg-white text-blue-700 hover:bg-slate-100 px-8 py-3.5 rounded-xl font-bold transition shadow-lg"
                        >
                            Browse All Products →
                        </Link>
                    </div>

                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 text-slate-300">
                <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row justify-between items-center gap-6">

                    <div className="text-center md:text-left">
                        <h2 className="text-2xl font-bold text-white">
                            My<span className="text-blue-400">Cart</span>
                        </h2>

                        <p className="text-sm mt-2 text-slate-400">
                            Shopping made simple.
                        </p>
                    </div>

                    <div className="flex gap-6 items-center">
                        <Link to="/" className="hover:text-blue-400 transition">
                            Home
                        </Link>

                        <Link to="/products" className="hover:text-blue-400 transition">
                            Products
                        </Link>
                    </div>

                    <p className="text-sm text-slate-400 text-center">
                        © {new Date().getFullYear()} MyCart. All rights reserved.
                    </p>

                </div>
            </footer>

        </div>
    );
}
