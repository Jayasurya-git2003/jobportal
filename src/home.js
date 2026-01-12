import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to Job Portal 🚀</h1>
            <p>Find your dream job or hire the best talent!</p>
            <div style={{ marginTop: '20px' }}>
                <Link to="/login"><button className="edit-btn">Login</button></Link>
                <Link to="/register"><button className="update-btn">Register</button></Link>
            </div>
        </div>
    );
}

export default Home;