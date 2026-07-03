import Address from "../models/Address.js";

//Save Address
export const saveAddress = async (req, res) => {
    try{
        const address = await Address.create(req.body);
        res.json({ message: "Address saved successfully", address });
    } catch (error) {
        res.status(500).json({ message: "Error saving address", error });
    }
};

//Get Addresses by User ID
export const getAddresses = async (req, res) => {
    try{
        const addresses = await Address.find({
            userId: req.params.userId
        })
        res.json(addresses);
    } catch (error) {
        res.status(500).json({ message: "Error fetching addresses", error });
    }
};

export const updateAddress = async (req, res) => {
  try {

    const address = await Address.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      message: "Address Updated Successfully",
      address,
    });

  } catch (error) {

    res.status(500).json({
      message: "Error Updating Address",
    });

  }
};

export const deleteAddress = async (req, res) => {
  try {

    await Address.findByIdAndDelete(req.params.id);

    res.json({
      message: "Address Deleted Successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: "Error Deleting Address",
    });

  }
};

