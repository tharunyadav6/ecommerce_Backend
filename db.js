const mongoose = require("mongoose");

const MONGO_URI = (process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce").trim();

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true },
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);

        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = {
    connectDB,
    User,
};
