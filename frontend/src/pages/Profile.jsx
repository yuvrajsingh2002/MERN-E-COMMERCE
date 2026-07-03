import {useEffect,useState} from "react";
import api from "../api/axios";

export default function Profile(){

const userId=localStorage.getItem("userId");

const [user,setUser]=useState(null);

const [addresses,setAddresses]=useState([]);
const [showForm,setShowForm]=useState(false);

const [editingId,setEditingId]=useState(null);

const [form,setForm]=useState({
fullName:"",
phone:"",
addressLine:"",
city:"",
state:"",
pincode:"",
});

const loadProfile=async()=>{

const res=await api.get(`/auth/profile/${userId}`);

setUser(res.data.user);

setAddresses(res.data.addresses);
};

    const handleChange=(e)=>{

setForm({

...form,

[e.target.name]:e.target.value,

});

};

const editAddress=(address)=>{

setEditingId(address._id);

setForm({

fullName:address.fullName,
phone:address.phone,
addressLine:address.addressLine,
city:address.city,
state:address.state,
pincode:address.pincode,

});

setShowForm(true);

setTimeout(()=>{

window.scrollTo({

top:document.body.scrollHeight,

behavior:"smooth",

});

},100);

};

const saveAddress=async()=>{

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

setShowForm(false);

setEditingId(null);

setForm({

fullName:"",
phone:"",
addressLine:"",
city:"",
state:"",
pincode:"",

});

loadProfile();

};

const deleteAddress=async(id)=>{

if(!window.confirm("Delete Address?")) return;

await api.delete(`/address/delete/${id}`);

loadProfile();

};

useEffect(()=>{

loadProfile();

},[]);

    

if(!user){

return <div className="p-6">Loading...</div>;

}

return(

<div className="max-w-5xl mx-auto p-6">

<h1 className="text-3xl font-bold mb-8">

My Profile

</h1>

<div className="border rounded-lg p-5 mb-8">

<h2 className="text-xl font-bold">

👤 {user.name}

</h2>

<p className="mt-2">

📧 {user.email}

</p>

<p className="mt-3 text-gray-600">

📅 <span className="font-semibold">
Member Since :
</span>{" "}

{new Date(user.createdAt).toLocaleDateString("en-IN",{
day:"2-digit",
month:"long",
year:"numeric",
})}

</p>

</div>

<h2 className="text-2xl font-bold mb-5">

Saved Addresses

</h2>

{
addresses.length===0?(
<p>No Address Found</p>
):(

addresses.map((address)=>(

<div
key={address._id}
className="border rounded-lg p-5 mb-5"
>

<p>

<b>{address.fullName}</b>

</p>

<p>{address.addressLine}</p>

<p>

{address.city},
{" "}
{address.state}

</p>

<p>{address.pincode}</p>

<p>

📞 {address.phone}

</p>

<button
onClick={()=>editAddress(address)}
className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
>
✏ Edit
</button>

<button
onClick={()=>deleteAddress(address._id)}
className="mt-4 ml-3 bg-red-600 text-white px-4 py-2 rounded"
>
🗑 Delete
</button>

</div>

))

)

}

<button
onClick={()=>{

setEditingId(null);

setForm({
fullName:"",
phone:"",
addressLine:"",
city:"",
state:"",
pincode:"",
});

setShowForm(true);

setTimeout(()=>{

window.scrollTo({
top:document.body.scrollHeight,
behavior:"smooth",
});

},100);

}}
className="bg-green-600 text-white px-5 py-3 rounded"
>
+ Add New Address
</button>

{
showForm && (

<div className="mt-10 border rounded-xl p-6 bg-gray-50 shadow">

<h2 className="text-2xl font-bold mb-5">

{editingId ? "✏ Edit Address" : "➕ Add New Address"}

</h2>

<input
name="fullName"
placeholder="Full Name"
value={form.fullName}
onChange={handleChange}
className="w-full border p-3 rounded mb-4"
/>

<input
name="phone"
placeholder="Phone Number"
value={form.phone}
onChange={handleChange}
className="w-full border p-3 rounded mb-4"
/>

<input
name="addressLine"
placeholder="Address"
value={form.addressLine}
onChange={handleChange}
className="w-full border p-3 rounded mb-4"
/>

<input
name="city"
placeholder="City"
value={form.city}
onChange={handleChange}
className="w-full border p-3 rounded mb-4"
/>

<input
name="state"
placeholder="State"
value={form.state}
onChange={handleChange}
className="w-full border p-3 rounded mb-4"
/>

<input
name="pincode"
placeholder="Pincode"
value={form.pincode}
onChange={handleChange}
className="w-full border p-3 rounded mb-5"
/>

<div className="flex gap-3">

<button
onClick={saveAddress}
className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
>
{editingId ? "Update Address" : "Save Address"}
</button>

<button
onClick={()=>{
setShowForm(false);
setEditingId(null);
}}
className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
>
Cancel
</button>

</div>

</div>

)
}

</div>

);

}