import Review from "../models/Review.js";
import User from "../models/User.js";

// Add Review
export const addReview = async (req, res) => {
  try {
    const {
      productId,
      userId,
      email,
      rating,
      review,
    } = req.body;

    // Rating aur Review dono empty nahi hone chahiye
    if (!rating && !review?.trim()) {
      return res.status(400).json({
        message: "Please provide either rating or review.",
      });
    }

    // Login user check
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Email verify
    if (user.email !== email) {
      return res.status(400).json({
        message: "Please enter your login email.",
      });
    }

    // Ek user ek hi review
    const alreadyReviewed = await Review.findOne({
  productId,
  userId,
});

if (alreadyReviewed) {
  return res.status(400).json({
    message: "You have already reviewed this product. Please edit your review.",
  });
}

    const newReview = await Review.create({
      productId,
      userId,
      name: user.name,
      email,
      rating,
      review,
    });

    res.status(201).json({
      message: "Review Added Successfully",
      review: newReview,
    });

  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get Reviews
export const getReviews = async (req, res) => {
  try {

    const reviews = await Review.find({
      productId: req.params.productId,
    }).sort({ createdAt: -1 });
    // console.log(reviews);

    res.json(reviews);

  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Delete Review
export const deleteReview = async (req, res) => {
  try {
    const { reviewId, userId } = req.body;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    if (review.userId.toString() !== userId) {
      return res.status(403).json({
        message: "You can delete only your own review.",
      });
    }

    await Review.findByIdAndDelete(reviewId);

    res.json({
      message: "Review Deleted Successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};

export const updateReview = async (req, res) => {
  try {
    const {
      reviewId,
      userId,
      email,
      rating,
      review,
    } = req.body;

    const oldReview = await Review.findById(reviewId);

    if (!oldReview) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    if (oldReview.userId.toString() !== userId) {
      return res.status(403).json({
        message: "You can edit only your own review.",
      });
    }

    oldReview.email = email;
    oldReview.rating = rating || null;
    oldReview.review = review || "";

    await oldReview.save();

    res.json({
      message: "Review Updated Successfully",
      review: oldReview,
    });

  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
};