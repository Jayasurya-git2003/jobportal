import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './App.css';

function Register() {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'seeker' });
    const navigate = useNavigate(); // ஒரு பக்கத்தில் இருந்து இன்னொரு பக்கம் போக

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post('http://localhost:5000/api/register', formData)
            .then(() => {
                alert("Registration Successful! Please Login.");
                navigate('/login'); // வெற்றி பெற்றதும் Login பக்கத்திற்கு தள்ளும்
            })
            .catch(err => alert("Error: " + err.response.data.message));
    };

    return (
        <div className="form-container">
            <h2>📝 Register</h2>
            <form onSubmit={handleSubmit}>
                <input name="username" placeholder="Username" onChange={handleChange} required />
                <input name="email" placeholder="Email" type="email" onChange={handleChange} required />
                <input name="password" placeholder="Password" type="password" onChange={handleChange} required />
                
                {/* Role Selection */}
                <select name="role" onChange={handleChange} className="search-input" style={{marginBottom: '10px'}}>
                    <option value="seeker">Job Seeker (I want a job)</option>
                    <option value="hr">HR (I want to post jobs)</option>
                </select>

                <button type="submit">Register</button>
            </form>
        </div>
    );
}

export default Register;