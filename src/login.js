import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './App.css';

function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post('http://localhost:5000/api/login', formData)
            .then((res) => {
                alert("Login Successful! Welcome " + res.data.user.username);
                // யார் உள்ளே வந்தது என்று சேமிக்கிறோம் (Local Storage)
                localStorage.setItem('user', JSON.stringify(res.data.user));
                navigate('/dashboard'); // Dashboard-க்கு அழைத்துச் செல்லும்
            })
            .catch(err => alert("Invalid Email or Password"));
    };

    return (
        <div className="form-container">
            <h2>🔑 Login</h2>
            <form onSubmit={handleSubmit}>
                <input name="email" placeholder="Email" type="email" onChange={handleChange} required />
                <input name="password" placeholder="Password" type="password" onChange={handleChange} required />
                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default Login;