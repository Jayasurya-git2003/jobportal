const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// --- MODELS ---
const User = require('./models/User');
const Job = require('./models/Job');
// 👇 இந்த வரி மிக முக்கியம். இது இல்லையென்றால் Error வரும் 👇
const Application = require('./models/Application'); 

const app = express();
app.use(express.json());
app.use(cors());

// --- MONGODB CONNECTION ---
// (உங்கள் லேப்டாப்பில் லோக்கல் மங்கோடிபி இருந்தால் இது போதும்)
mongoose.connect('mongodb://127.0.0.1:27017/jobportal')
    .then(() => console.log('✅ MongoDB Connected Successfully'))
    .catch(err => console.log('❌ MongoDB Error:', err));


// --- AUTH ROUTES ---
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        const newUser = new User({ username, email, password, role });
        await newUser.save();
        res.status(201).json({ message: "User Registered!" });
    } catch (error) {
        res.status(500).json({ message: "Error Registering" });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email, password });
        if (user) {
            // Apply செய்ய ID தேவை, அதனால் _id அனுப்புகிறோம்
            res.json({ user: { _id: user._id, username: user.username, email: user.email, role: user.role } });
        } else {
            res.status(400).json({ message: "Invalid Credentials" });
        }
    } catch (error) {
        res.status(500).json({ message: "Login Error" });
    }
});


// --- JOB ROUTES ---
app.post('/api/jobs', async (req, res) => {
    try {
        const newJob = new Job(req.body);
        await newJob.save();
        res.status(201).json(newJob);
    } catch (error) {
        res.status(500).json({ message: "Error posting job" });
    }
});

app.get('/api/jobs', async (req, res) => {
    try {
        const jobs = await Job.find();
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: "Error fetching jobs" });
    }
});

app.put('/api/jobs/:id', async (req, res) => {
    try {
        await Job.findByIdAndUpdate(req.params.id, req.body);
        res.json({ message: "Job Updated" });
    } catch (error) {
        res.status(500).json({ message: "Error updating job" });
    }
});

app.delete('/api/jobs/:id', async (req, res) => {
    try {
        await Job.findByIdAndDelete(req.params.id);
        res.json({ message: "Job Deleted" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting job" });
    }
});


// --- APPLICATION ROUTES (Apply & View) ---

// 1. Apply for Job
app.post('/api/apply', async (req, res) => {
    try {
        const { jobId, userId, name, email, degree, experience, skills } = req.body;

        const existingApplication = await Application.findOne({ jobId, userId });
        if(existingApplication) {
            return res.status(400).json({ message: "You have already applied for this job!" });
        }

        const newApplication = new Application({
            jobId, userId, name, email, degree, experience, skills
        });

        await newApplication.save();
        res.status(201).json({ message: "Application Submitted Successfully!" });

    } catch (error) {
        console.error("Apply Error:", error); // Error வந்தால் Terminal-ல் காட்டும்
        res.status(500).json({ message: "Error applying for job", error });
    }
});

// 2. View Applicants for a Job (HR)
app.get('/api/applications/:jobId', async (req, res) => {
    try {
        // Application Model-ஐ பயன்படுத்தி தேடுகிறோம்
        const applications = await Application.find({ jobId: req.params.jobId });
        res.json(applications);
    } catch (error) {
        console.error("Fetch Error:", error); // 👉 எரர் வந்தால் இங்கே Terminal-ல் தெரியும்
        res.status(500).json({ message: "Error fetching applications", error });
    }
});


// --- START SERVER ---
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));