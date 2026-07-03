import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate, useSearchParams } from "react-router";

export default function CheckoutAddress() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");

  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const loadAddresses = async () => {
    const res = await api.get(`/address/${userId}`);
    setAddresses(res.data);
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const [editingId,setEditingId]=useState(null);

  const saveAddress = async () => {
    if(editingId){

await api.put(`/address/update/${editingId}`,{
...form,
userId,
});

}else{

await api.post("/address/add",{
...form,
userId,
});

}

    loadAddresses();

    setShowForm(false);

    setForm({
      fullName: "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    });
    setEditingId(null);
  };

  const editAddress=(addr)=>{

setForm({

fullName:addr.fullName,
phone:addr.phone,
addressLine:addr.addressLine,
city:addr.city,
state:addr.state,
pincode:addr.pincode,

});

setEditingId(addr._id);

setShowForm(true);

};

const deleteAddress=async(id)=>{

if(!window.confirm("Delete Address?")) return;

await api.delete(`/address/delete/${id}`);

loadAddresses();

};

  const selectAddress = (address) => {
  localStorage.setItem(
    "selectedAddress",
    JSON.stringify(address)
  );

  if (mode === "buyNow") {
  navigate("/checkout?mode=buyNow");
} else {
  navigate("/checkout");
}
};

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Delivery Address</h1>

      {/* Saved Addresses */}
      {addresses.length === 0 ? (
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
        onClick={() => setShowForm(!showForm)}
        className="w-full bg-blue-600 text-white py-2 rounded mb-5"
      >
        + Add New Address
      </button>

      {/* New Address Form */}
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
  className="w-full bg-blue-500 text-white p-2 rounded"
>
  {editingId ? "Update Address" : "Save Address"}
</button>
        </>
      )}
    </div>
  );
}