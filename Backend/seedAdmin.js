const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const adminEmail = 'admin@gmail.com';
        const adminPassword = 'admin123';

        let admin = await User.findOne({ email: adminEmail });

        if (admin) {
            console.log('Admin user already exists. Updating credentials...');
            admin.password = adminPassword;
            admin.role = 'admin';
            admin.fullName = 'System Administrator';
            await admin.save();
            console.log('Admin user updated successfully.');
        } else {
            console.log('Creating new admin user...');
            admin = await User.create({
                fullName: 'System Administrator',
                email: adminEmail,
                password: adminPassword,
                role: 'admin'
            });
            console.log('Admin user created successfully.');
        }

        process.exit();
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();
