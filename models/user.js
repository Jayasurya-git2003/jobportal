// backend/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Role: இது HR-ஆ அல்லது Seeker-ஆ என்று சொல்லும் இடம்
    role: { 
        type: String, 
        enum: ['hr', 'seeker'], // இரண்டு வகையை தவிர வேறு இருக்காது
        required: true 
    }
});

module.exports = mongoose.model('User', userSchema);