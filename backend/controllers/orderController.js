
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/product.js";
import Address from "../models/Address.js";

// Place Order
export const placeOrder = async (req, res) => {
  const userId = req.user.id;
  const deductedProducts = [];

  try {
    const {
      address,
      paymentMode,
      mode,
      product,
      quantity,
    } = req.body;

    // Validate address
    if (!address?._id) {
      return res.status(400).json({
        message: "Please select a valid address",
      });
    }

    const savedAddress = await Address.findOne({
      _id: address._id,
      userId,
    });

    if (!savedAddress) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    if (!paymentMode) {
      return res.status(400).json({
        message: "Please select a payment method",
      });
    }

    let orderItems = [];
    let totalAmount = 0;

    // BUY NOW
    if (mode === "buyNow") {
      const qty = Number(quantity);

      if (!product?._id || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({
          message: "Invalid product or quantity",
        });
      }

      // Get latest product details from database
      const productData = await Product.findById(product._id);

      if (!productData) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      if (productData.stock < qty) {
        return res.status(400).json({
          message: "Insufficient stock",
        });
      }

      // Deduct stock only if enough stock is available
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: product._id,
          stock: { $gte: qty },
        },
        {
          $inc: { stock: -qty },
        },
        { returnDocument: 'after' }
      );

      if (!updatedProduct) {
        return res.status(400).json({
          message: "Insufficient stock",
        });
      }

      deductedProducts.push({
        productId: product._id,
        quantity: qty,
      });

      orderItems = [
        {
          productId: productData._id,
          quantity: qty,
          price: productData.price,
        },
      ];

      totalAmount = productData.price * qty;
    } 
    
    // NORMAL CART CHECKOUT
    else {
      const cart = await Cart.findOne({ userId }).populate(
        "items.productId"
      );

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          message: "Cart is empty",
        });
      }

      for (const item of cart.items) {
        const productData = item.productId;
        const qty = Number(item.quantity);

        if (!productData || !Number.isInteger(qty) || qty < 1) {
          throw new Error("Invalid product or quantity in cart");
        }

        // Deduct stock only if enough stock is available
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productData._id,
            stock: { $gte: qty },
          },
          {
            $inc: { stock: -qty },
          },
          { returnDocument: "after" }
        );

        if (!updatedProduct) {
          throw new Error(
            `Insufficient stock for ${productData.title}`
          );
        }

        deductedProducts.push({
          productId: productData._id,
          quantity: qty,
        });

        orderItems.push({
          productId: productData._id,
          quantity: qty,
          price: productData.price,
        });

        totalAmount += productData.price * qty;
      }
    }

    // Create Order
    const order = await Order.create({
      userId,
      items: orderItems,
      address: savedAddress.toObject(),
      totalAmount,
      paymentMethod: paymentMode,
    });

    // Clear cart only for normal checkout
    //// if (mode !== "buyNow") {
    //   //await Cart.findOneAndUpdate(
    //     //{ userId },
    //     //{ $set: { items: [] } }
    //   );
    // }

    return res.status(201).json({
      message: "Order placed successfully",
      orderId: order._id,
    });

  } catch (error) {
    // Restore deducted stock if order placement fails
    for (const item of deductedProducts) {
      await Product.findByIdAndUpdate(
        item.productId,
        {
          $inc: { stock: item.quantity },
        }
      );
    }

    console.log("Place order error:", error);

    return res.status(400).json({
      message: error.message || "Unable to place order",
    });
  }
};


// Get logged-in user's orders
export const getOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find({ userId })
      .populate("items.productId")
      .sort({ createdAt: -1 });

    return res.json(orders);

  } catch (error) {
    console.log("Get orders error:", error);

    return res.status(500).json({
      message: "Error fetching orders",
    });
  }
};


// Cancel Order
export const cancelOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Find only this user's order
    const order = await Order.findOne({
      _id: id,
      userId,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.status === "Cancelled") {
      return res.status(400).json({
        message: "Order already cancelled",
      });
    }

    // Mark cancelled before restoring stock
    order.status = "Cancelled";
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.productId,
        {
          $inc: { stock: item.quantity },
        }
      );
    }

    return res.json({
      message: "Order cancelled successfully",
    });

  } catch (error) {
    console.log("Cancel order error:", error);

    return res.status(500).json({
      message: "Error cancelling order",
    });
  }
};
