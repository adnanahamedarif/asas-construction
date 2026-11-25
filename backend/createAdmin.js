
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const Admin = require("./models/Admin");

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const existingAdmin = await Admin.findOne({
            email: "admin@asasconstruction.com"
        });

        if (existingAdmin) {
            console.log("Admin already exists!");
            return;
        }

        const hashedPassword = await bcrypt.hash("Asas@2026#", 10);

        const newAdmin = new Admin({
            username: "ASAS Admin",
            email: "admin@asasconstruction.com",
            password: hashedPassword
        });

        await newAdmin.save();

        console.log("Admin Created Successfully!");
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
