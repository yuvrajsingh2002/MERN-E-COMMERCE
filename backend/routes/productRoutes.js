import express from 'express';
import {
 createProduct,
 getProducts,
 getProductById,
 updateProduct,
 addReview,
 deleteProduct
} from "../controllers/productController.js";

const router = express.Router();

// Route to create a new product
router.post('/add', createProduct);
router.post("/:id/review", addReview); 

// Route to get all products
router.get('/', getProducts);
router.get("/:id", getProductById);

// Route to update a product by ID
router.put('/update/:id', updateProduct);

// Route to delete a product by ID
router.delete('/delete/:id', deleteProduct);

export default router;