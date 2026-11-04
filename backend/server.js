import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from 'express';
import cors from 'cors';
import cookieParser from "cookie-parser";
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cart.js';
import addressRoutes from './routes/address.js';
import orderRoutes from './routes/order.js';
import wishlistRoutes from "./routes/Wishlist.js";
import reviewRoutes from "./routes/reviewRoutes.js";

dotenv.config();

const app = express();
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/address', addressRoutes);
app.use('/api/order',orderRoutes )
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/review", reviewRoutes);

app.get('/', (req, res) => {
    res.send('API is running...');
});

connectDB();

app.listen(5001, () => {
    console.log('Server is running on port 5001');
});
//nslookup -type=SRV _mongodb._tcp.cluster0.grloa0u.mongodb.net