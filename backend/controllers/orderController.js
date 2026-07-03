import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/product.js';

export const placeOrder = async (req, res) => {
    try {
        const {
  userId,
  address,
  paymentMode,
  mode,
  product,
  quantity,
} = req.body;

        //Get Cart
        let orderItems = [];
        let totalAmount = 0;
        let cart = null;

if (mode === "buyNow") {

  orderItems = [
  {
    productId: product._id,
    quantity,
    price: product.price,
  },
];

totalAmount = product.price * quantity;

await Product.findByIdAndUpdate(
  product._id,
  {
    $inc: {
      stock: -quantity,
    },
  }
);

} else {

  cart = await Cart.findOne({
    userId,
  }).populate("items.productId");

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({
      message: "Cart is empty",
    });
  }

  orderItems = cart.items.map((item) => ({
    productId: item.productId._id,
    quantity: item.quantity,
    price: item.productId.price,
  }));

  totalAmount = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  for (let item of cart.items) {
    await Product.findByIdAndUpdate(
      item.productId._id,
      {
        $inc: {
          stock: -item.quantity,
        },
      }
    );
  }
}

        

        //Create Order
        const order = await Order.create({
            userId,
            items: orderItems,
            address,
            totalAmount,
            paymentMethod: paymentMode,
        });

        //Clear Cart
        if (mode !== "buyNow") {
  await Cart.findOneAndUpdate(
    { userId },
    { items: [] }
  );
}

        res.status(201).json({
    message: "Order placed successfully",
    orderId: order._id
});
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}

// Get Orders of User
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.params.userId,
    })
      .populate("items.productId")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};



export const cancelOrder=async(req,res)=>{

try{

const {id}=req.params;

const order=await Order.findById(id);

if(!order){

return res.status(404).json({
message:"Order not found"
});

}

if(order.status==="Cancelled"){

return res.status(400).json({
message:"Order already cancelled"
});

}

// Stock Restore

for(const item of order.items){

await Product.findByIdAndUpdate(
item.productId,
{
$inc:{
stock:item.quantity
}
}
);

}

order.status="Cancelled";

await order.save();

res.json({
message:"Order cancelled successfully"
});

}catch(error){

res.status(500).json({
message:"Server Error"
});

}

};