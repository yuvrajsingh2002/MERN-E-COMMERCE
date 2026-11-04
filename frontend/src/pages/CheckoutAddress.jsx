import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "react-toastify";

export default function CheckoutAddress() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");

  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const initialForm = {
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
  };

  const [form, setForm] = useState(initialForm);

  // Fetch saved addresses
  const loadAddresses = async () => {
    try {
      const res = await api.get("/address");
      setAddresses(res.data);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login");
        return;
      }

      console.log("Error fetching addresses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("userId")) {
      navigate("/login");
      return;
    }

    loadAddresses();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Save or update address
  const saveAddress = async () => {
    try {
        setSaving(true);

        if (editingId) {
            await api.put(`/address/update/${editingId}`, form);
            toast.success("Address updated successfully");
        } else {
            await api.post("/address/add", form);
            toast.success("Address added successfully");
        }

        setForm(initialForm);
        setEditingId(null);
        setShowForm(false);

        await loadAddresses();

    } catch (error) {
        if (error.response?.status === 401) {
            navigate("/login");
            return;
        }

        toast.error(
            error.response?.data?.message || "Error saving address"
        );

    } finally {
        setSaving(false);
    }
};

  // Edit address
  const editAddress = (addr) => {
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    });

    setEditingId(addr._id);
    setShowForm(true);
  };

  // Delete address
  const deleteAddress = async (id) => {
    if (!window.confirm("Delete Address?")) return;

    try {
        await api.delete(`/address/delete/${id}`);

        toast.success("Address deleted successfully");

        await loadAddresses();

    } catch (error) {
        if (error.response?.status === 401) {
            navigate("/login");
            return;
        }

        toast.error(
            error.response?.data?.message || "Error deleting address"
        );
    }
};

  // Select delivery address
  const selectAddress = (address) => {
    localStorage.setItem("selectedAddress", JSON.stringify(address));

    if (mode === "buyNow") {
      navigate("/checkout?mode=buyNow");
    } else {
      navigate("/checkout");
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">
        Delivery Address
      </h1>

      {/* Saved Addresses */}
      {loading ? (
        <p>Loading addresses...</p>
      ) : addresses.length === 0 ? (
        <p className="mb-5">No Saved Address</p>
      ) : (
        addresses.map((addr) => (
          <div
            key={addr._id}
            className="border rounded p-4 mb-4"
          >
            <h3 className="font-bold">{addr.fullName}</h3>

            <p>
              {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
            </p>

            <p>{addr.phone}</p>

            <button
              onClick={() => selectAddress(addr)}
              className="mt-3 bg-green-600 text-white px-4 py-2 rounded"
            >
              Deliver Here
            </button>

            <div className="flex gap-3 mt-3">
              <button
                onClick={() => editAddress(addr)}
                className="bg-yellow-500 text-white px-4 py-2 rounded"
              >
                ✏ Edit
              </button>

              <button
                onClick={() => deleteAddress(addr._id)}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                🗑 Delete
              </button>
            </div>
          </div>
        ))
      )}

      {/* Add New Address Button */}
      <button
        onClick={() => {
          setForm(initialForm);
          setEditingId(null);
          setShowForm(!showForm);
        }}
        className="w-full bg-blue-600 text-white py-2 rounded mb-5"
      >
        + Add New Address
      </button>

      {/* Address Form */}
      {showForm && (
        <>
          {Object.keys(form).map((key) => (
            <input
              key={key}
              name={key}
              value={form[key]}
              placeholder={key}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded mb-4"
            />
          ))}

          <button
            onClick={saveAddress}
            disabled={saving}
            className="w-full bg-blue-500 text-white p-2 rounded disabled:opacity-50"
          >
            {saving
              ? "Please wait..."
              : editingId
              ? "Update Address"
              : "Save Address"}
          </button>
        </>
      )}
    </div>
  );
}
