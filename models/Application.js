// backend/models/Application.js
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true }, // எந்த வேலைக்கு அப்ளை பண்றாங்க
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // யார் அப்ளை பண்றாங்க
    name: { type: String, required: true },
    email: { type: String, required: true },
    degree: { type: String, required: true },
    experience: { type: String, required: true },
    skills: { type: String, required: true },
    appliedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Application', applicationSchema);