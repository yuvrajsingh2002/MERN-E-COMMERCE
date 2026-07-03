import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    rating: {
  type: Number,
  min: 1,
  max: 5,
},

    review: {
  type: String,
  trim: true,
},
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Review", reviewSchema);