import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim:true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    currentTokenId: {
        type: String,
        default: null
    }
},{
    timestamps: true
});

export default mongoose.model('User', userSchema);