import {Link, useNavigate} from "react-router";
import { useState, useEffect, useRef } from "react";
import api from "../api/axios";

export default function Navbar() {
    const navigate = useNavigate();
    const [cartCount, setCartCount] = useState(0);
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");
    const userEmail = localStorage.getItem("userEmail");
    const [showMenu, setShowMenu] = useState(false);
    const [wishlistCount, setWishlistCount] = useState(0);

    const menuRef = useRef();


    useEffect(() => {
        const loadCart = async () => {
            if (!userId) return setCartCount(0);

           const res = await api.get(`/cart/${userId}`);

const total = (res.data?.items || []).reduce(
  (sum, item) => sum + item.quantity,
  0
);

setCartCount(total);
        }

        const loadWishlist = async () => {

  if (!userId) {
    setWishlistCount(0);
    return;
  }

  const res = await api.get(`/wishlist/${userId}`);

  setWishlistCount(
    res.data?.products?.length || 0
  );

};

        loadCart();
        loadWishlist();
        window.addEventListener(
  "wishlistUpdated",
  loadWishlist
);
        window.addEventListener("cartUpdated", loadCart);
        
        return () => {
            window.removeEventListener("cartUpdated", loadCart);
            window.removeEventListener(
  "wishlistUpdated",
  loadWishlist
);
        }
    }, [userId]);

    useEffect(() => {

  const handler = (e) => {

    if (
      menuRef.current &&
      !menuRef.current.contains(e.target)
    ) {
      setShowMenu(false);
    }

  };

  document.addEventListener("mousedown", handler);

  return () => {
    document.removeEventListener("mousedown", handler);
  };

}, []);

    const logout = () => {
  localStorage.clear();

  setCartCount(0);
  setWishlistCount(0);

  navigate("/login");
};

    

    const initials = userName
  ? userName
      .split(" ")
      .slice(0,2)
      .map(word => word[0].toUpperCase())
      .join("")
  : "";

    return (
        <nav className="flex justify-between p-4 shadow bg-black text-white">
            <Link to= "/" className="font-bold text-xl">My Cart</Link>

            <div className="flex gap-4 items-center">
                <Link to="/cart" className="relative text-xl">
                 🛒
                 {
                    cartCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1 rounded">
                            {cartCount}
                        </span>
                    )
                 }
                </Link>
                <Link
  to="/wishlist"
  className="relative text-xl"
>
  ❤️

  {wishlistCount > 0 && (
    <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1 rounded">
      {wishlistCount}
    </span>
  )}

</Link>

                {
    !userId ? (
        <>
            <Link to="/login" className="text-lg">Login</Link>
            <Link to="/signup" className="text-lg">Signup</Link>
        </>
    ) : (
        <div className="relative" ref={menuRef}>

  <button
    onClick={() => setShowMenu(!showMenu)}
    className="text-2xl"
  >
    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold cursor-pointer">
  {initials}
</div>
  </button>

  {showMenu && (

    <div className="absolute right-0 mt-3 w-64 bg-white text-black rounded-lg shadow-lg p-4 z-50">

      <div className="border-b pb-3 mb-3">

  <div className="flex items-center gap-3">

    <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
      {initials}
    </div>

   <div
onClick={()=>{
navigate("/profile");
setShowMenu(false);
}}
className="cursor-pointer"
>

<h3 className="font-bold hover:text-blue-600">
{userName}
</h3>

<p
className="text-sm text-gray-500 hover:text-blue-600"
title={userEmail}
>
{userEmail}
</p>

</div>

  </div>

</div>

      <hr className="my-3" />

      <Link
to="/profile"
onClick={()=>setShowMenu(false)}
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
    )
}
            </div>
        </nav>
    )
}