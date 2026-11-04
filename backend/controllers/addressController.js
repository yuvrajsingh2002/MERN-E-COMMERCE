
import Address from "../models/Address.js";

// Save Address
export const saveAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      fullName,
      phone,
      addressLine,
      city,
      state,
      pincode,
    } = req.body;

    const address = await Address.create({
      userId,
      fullName,
      phone,
      addressLine,
      city,
      state,
      pincode,
    });

    return res.status(201).json({
      message: "Address saved successfully",
      address,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Error saving address",
    });
  }
};


// Get Addresses of Logged-in User
export const getAddresses = async (req, res) => {
  try {
    const userId = req.user.id;

    const addresses = await Address.find({ userId });

    return res.json(addresses);

  } catch (error) {
    return res.status(500).json({
      message: "Error fetching addresses",
    });
  }
};


// Update Address
export const updateAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const {
      fullName,
      phone,
      addressLine,
      city,
      state,
      pincode,
    } = req.body;

    const address = await Address.findOneAndUpdate(
      { _id: id, userId },
      {
        fullName,
        phone,
        addressLine,
        city,
        state,
        pincode,
      },
      { returnDocument: "after", runValidators: true }
    );

    if (!address) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    return res.json({
      message: "Address Updated Successfully",
      address,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Error Updating Address",
    });
  }
};


// Delete Address
export const deleteAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const address = await Address.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    return res.json({
      message: "Address Deleted Successfully",
    });

  } catch (error) {
    return res.status(500).json({
      message: "Error Deleting Address",
    });
  }
};
