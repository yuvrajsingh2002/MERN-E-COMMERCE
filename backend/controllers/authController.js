import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Address from "../models/Address.js";
import { randomUUID } from "crypto";


//Signup User
export const signupUser = async (req, res) => {
    try{
        const { name, email, password } = req.body;

        // Check if user already exists
        const userExists = await User.findOne({ email });
        if(userExists){
            return res.status(400).json({
    message: "User already exists. Please login."
});
        }

        //Hash password
        const hashPassword = await bcrypt.hash(password, 10);

        //Create User
        await User.create({
            name,
            email,
            password: hashPassword
        });

        res.json({ message: "User registered successfully" });
        
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
};

// Login User
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const tokenId = randomUUID();

        const token = jwt.sign(
            {
                id: user._id,
                jti: tokenId
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Previous token becomes invalid
        user.currentTokenId = tokenId;
        await user.save();

        res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
});

        return res.json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Logout User
export const logoutUser = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user.id, {
            $set: { currentTokenId: null }
        });

        res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/"
});

        return res.json({
            message: "Logout successful"
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
};


export const getProfile = async (req, res) => {
    try {
        const { userId } = req.params;

        // User can only access their own profile
        if (userId !== req.user.id.toString()) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const user = await User.findById(req.user.id)
            .select("-password -currentTokenId");

        const addresses = await Address.find({
            userId: req.user.id
        });

        return res.json({
            user,
            addresses
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error"
        });
    }
};
