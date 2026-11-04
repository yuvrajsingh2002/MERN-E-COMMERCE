
import Wishlist from "../models/Wishlist.js";
import Product from "../models/product.js";

// Add Product to Wishlist
export const addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required"
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId,
        products: [productId]
      });
    } else {
      const alreadyExists = wishlist.products.some(
        (id) => id.toString() === productId
      );

      if (alreadyExists) {
        return res.json({
          message: "Already in wishlist",
          wishlist: await Wishlist.findOne({ userId })
            .populate("products")
        });
      }

      wishlist.products.push(productId);
      await wishlist.save();
    }

    const updatedWishlist = await Wishlist.findOne({ userId })
      .populate("products");

    return res.json({
      message: "Added to wishlist",
      wishlist: updatedWishlist
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server Error"
    });
  }
};


// Get logged-in user's Wishlist
export const getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    const wishlist = await Wishlist.findOne({ userId })
      .populate("products");

    return res.json(wishlist);

  } catch (error) {
    return res.status(500).json({
      message: "Server Error"
    });
  }
};


// Remove Product from Wishlist
export const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    const wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found"
      });
    }

    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId
    );

    await wishlist.save();

    const updatedWishlist = await Wishlist.findOne({ userId })
      .populate("products");

    return res.json({
      message: "Removed from wishlist",
      wishlist: updatedWishlist
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server Error"
    });
  }
};
