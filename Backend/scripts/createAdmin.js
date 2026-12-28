
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('../src/models/user.model');

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = 'admin@college.com';

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log('Admin already exists');
            return;
        }

        const hashedPassword = await bcrypt.hash(
            'Admin@123',
            10
        );

        await User.create({
            name: 'College Admin',
            email,
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin created successfully');

    } catch (error) {
        console.error(error);

    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
