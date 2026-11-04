
import Product from "../models/product.js";
import Cart from "../models/Cart.js";

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.stock < 1) {
      return res.status(400).json({ message: "Product is out of stock" });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        items: [{ productId, quantity: 1 }]
      });
    } else {
      const item = cart.items.find(
        (i) => i.productId.toString() === productId
      );

      if (item) {
        return res.json({
          message: "Already in cart",
          cart: await Cart.findOne({ userId }).populate("items.productId")
        });
      }

      cart.items.push({ productId, quantity: 1 });
    }

    await cart.save();

    const updatedCart = await Cart.findOne({ userId })
      .populate("items.productId");

    return res.json({
      message: "Item added to cart",
      cart: updatedCart
    });

  } catch (error) {
    return res.status(500).json({ message: "Server Error" });
  }
};


// Remove item from cart
export const removeItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (i) => i.productId.toString() !== productId
    );

    await cart.save();

    const updatedCart = await Cart.findOne({ userId })
      .populate("items.productId");

    return res.json({
      message: "Item removed from cart",
      cart: updatedCart
    });

  } catch (error) {
    return res.status(500).json({ message: "Server Error" });
  }
};


// Update item quantity
export const updateQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer"
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (quantity > product.stock) {
      return res.status(400).json({ message: "Stock not available" });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find(
      (i) => i.productId.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        message: "Item not found in cart"
      });
    }

    item.quantity = quantity;

    await cart.save();

    const updatedCart = await Cart.findOne({ userId })
      .populate("items.productId");

    return res.json({
      message: "Item quantity updated",
      cart: updatedCart
    });

  } catch (error) {
    return res.status(500).json({ message: "Server Error" });
  }
};


// Get logged-in user's cart
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await Cart.findOne({ userId })
      .populate("items.productId");

    return res.json(cart);

  } catch (error) {
    return res.status(500).json({ message: "Server Error" });
  }
};
