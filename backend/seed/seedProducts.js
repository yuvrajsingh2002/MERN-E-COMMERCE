import mongoose from "mongoose";
import dotenv from "dotenv";

import connectDB from "../config/db.js";
import Product from "../models/product.js";

dotenv.config();

const seedProducts = async () => {
  try {
    await connectDB();

    // Purane products delete
    await Product.deleteMany();

    // FakeStore API se data lao
    const response = await fetch("https://fakestoreapi.com/products");

    const data = await response.json();

    // Sirf 20 products
    const products = data.slice(0, 20).map((item) => ({
      title: item.title,
      description: item.description,
      price: item.price,
      category: item.category,
      image: item.image,
      stock: Math.floor(Math.random() * 50) + 10,
      rating: {
        rate: item.rating.rate,
        count: item.rating.count,
      },
    }));

    await Product.insertMany(products); 

    console.log("✅ Products Inserted Successfully");

    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

seedProducts();