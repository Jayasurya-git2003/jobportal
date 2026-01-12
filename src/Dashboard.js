import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './App.css';

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // --- 1. MISSING LINES FIXED HERE (HR View Applicants States) ---
  const [viewingApplicants, setViewingApplicants] = useState(false); // Popup Open/Close
  const [applicantsList, setApplicantsList] = useState([]); // List of applicants
  const [selectedJobTitle, setSelectedJobTitle] = useState("");

  // --- 2. Seeker Apply States ---
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [appForm, setAppForm] = useState({ name: '', degree: '', experience: '', skills: '' });

  // --- 3. HR Job Post States ---
  const [formData, setFormData] = useState({ title: '', company: '', location: '', salary: '', description: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
        navigate('/login');
    } else {
        setUser(JSON.parse(storedUser));
    }
    fetchJobs();
  }, [navigate]);

  const fetchJobs = () => {
    axios.get('http://localhost:5000/api/jobs')
      .then(response => setJobs(response.data))
      .catch(error => console.error("Error fetching jobs:", error));
  };

  // --- HR: VIEW APPLICANTS FUNCTION ---
  const fetchApplicants = (jobId, jobTitle) => {
      axios.get(`http://localhost:5000/api/applications/${jobId}`)
          .then(response => {
              setApplicantsList(response.data); // வந்த டேட்டாவை லிஸ்டில் போடு
              setSelectedJobTitle(jobTitle);
              setViewingApplicants(true); // Popup-ஐ திற
          })
          .catch(err => alert("Error fetching applicants"));
  };

  // --- INPUT HANDLERS ---
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleAppChange = (e) => setAppForm({ ...appForm, [e.target.name]: e.target.value });

  // --- HR JOB CRUD FUNCTIONS ---
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      axios.put(`http://localhost:5000/api/jobs/${currentJobId}`, formData)
        .then(() => { alert('Job Updated!'); resetForm(); fetchJobs(); })
        .catch(err => console.error(err));
    } else {
      axios.post('http://localhost:5000/api/jobs', formData)
        .then(() => { alert('Job Added!'); resetForm(); fetchJobs(); })
        .catch(err => console.error(err));
    }
  };

  const handleDelete = (id) => {
    if(window.confirm("Delete this job?")) {
        axios.delete(`http://localhost:5000/api/jobs/${id}`)
        .then(() => { alert('Job Deleted!'); fetchJobs(); });
    }
  };

  const handleEdit = (job) => {
    setIsEditing(true); setCurrentJobId(job._id);
    setFormData({ title: job.title, company: job.company, location: job.location, salary: job.salary, description: job.description });
  };

  const resetForm = () => {
    setFormData({ title: '', company: '', location: '', salary: '', description: '' });
    setIsEditing(false); setCurrentJobId(null);
  }

  // --- SEEKER APPLY FUNCTIONS ---
  const openApplyForm = (jobId) => {
      setApplyingJobId(jobId);
      setAppForm({ ...appForm, name: user.username }); 
  };

  const submitApplication = (e) => {
      e.preventDefault();
      // user._id முக்கியம். Login API-ல் user id வருதான்னு உறுதி பண்ணிக்கோங்க.
      const applicationData = { jobId: applyingJobId, userId: user._id, email: user.email, ...appForm };
      
      axios.post('http://localhost:5000/api/apply', applicationData)
          .then(() => {
              alert("Application Sent Successfully! 🎉");
              setApplyingJobId(null);
              setAppForm({ name: '', degree: '', experience: '', skills: '' });
          })
          .catch(err => alert(err.response?.data?.message || "Error applying"));
  };

  const handleLogout = () => { localStorage.removeItem('user'); navigate('/login'); }

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="App">
      <div style={{display:'flex', justifyContent:'space-between', padding:'20px', alignItems:'center', background:'#f4f4f4'}}>
        <h1>🚀 Job Portal</h1>
        <div>
            <span>Welcome, <b>{user && user.username}</b> ({user && user.role}) </span>
            <button onClick={handleLogout} className="cancel-btn" style={{marginLeft:'10px'}}>Logout</button>
        </div>
      </div>

      <div className="search-container">
        <input type="text" placeholder="🔍 Search jobs..." className="search-input" onChange={(e) => setSearchTerm(e.target.value)}/>
      </div>

      {/* --- HR JOB POST FORM (HR Only) --- */}
      {user && user.role === 'hr' && (
          <div className="form-container">
            <h2>{isEditing ? "Edit Job" : "Post a Job"}</h2>
            <form onSubmit={handleSubmit}>
              <input name="title" placeholder="Job Title" value={formData.title} onChange={handleChange} required />
              <input name="company" placeholder="Company" value={formData.company} onChange={handleChange} required />
              <input name="location" placeholder="Location" value={formData.location} onChange={handleChange} required />
              <input name="salary" placeholder="Salary" value={formData.salary} onChange={handleChange} required />
              <input name="description" placeholder="Description" value={formData.description} onChange={handleChange} required />
              <button type="submit" className={isEditing ? "update-btn" : "add-btn"}>{isEditing ? "Update" : "Add"}</button>
              {isEditing && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
            </form>
          </div>
      )}

      {/* --- SEEKER APPLY POPUP --- */}
      {applyingJobId && (
          <div className="modal-overlay">
              <div className="form-container modal-content">
                  <h2>📝 Apply for Job</h2>
                  <form onSubmit={submitApplication}>
                      <input name="name" placeholder="Name" value={appForm.name} onChange={handleAppChange} required />
                      <input name="degree" placeholder="Degree" value={appForm.degree} onChange={handleAppChange} required />
                      <input name="experience" placeholder="Experience" value={appForm.experience} onChange={handleAppChange} required />
                      <input name="skills" placeholder="Skills" value={appForm.skills} onChange={handleAppChange} required />
                      <div style={{marginTop:'10px'}}>
                        <button type="submit" className="add-btn">Submit</button>
                        <button type="button" onClick={() => setApplyingJobId(null)} className="cancel-btn">Cancel</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* --- HR VIEW APPLICANTS POPUP (New) --- */}
      {viewingApplicants && (
          <div className="modal-overlay">
              <div className="form-container modal-content" style={{maxWidth:'600px'}}>
                  <h2>👤 Applicants for: {selectedJobTitle}</h2>
                  <div style={{maxHeight:'300px', overflowY:'auto', textAlign:'left'}}>
                    {applicantsList.length === 0 ? (
                        <p>No applications yet.</p>
                    ) : (
                        applicantsList.map((app, index) => (
                            <div key={index} style={{borderBottom:'1px solid #ddd', padding:'10px'}}>
                                <p><b>Name:</b> {app.name}</p>
                                <p><b>Email:</b> {app.email}</p>
                                <p><b>Degree:</b> {app.degree} | <b>Exp:</b> {app.experience}</p>
                                <p><b>Skills:</b> {app.skills}</p>
                                <p><small>Applied on: {new Date(app.appliedAt).toLocaleDateString()}</small></p>
                            </div>
                        ))
                    )}
                  </div>
                  <button onClick={() => setViewingApplicants(false)} className="cancel-btn" style={{marginTop:'10px', width:'100%'}}>Close</button>
              </div>
          </div>
      )}

      {/* --- JOB LIST --- */}
      <div className="job-list">
        {filteredJobs.length > 0 ? filteredJobs.map((job) => (
            <div key={job._id} className="job-card">
              <h2>{job.title}</h2>
              <h3>{job.company} - {job.location}</h3>
              <p>💰 Salary: {job.salary}</p>
              <p>📝 {job.description}</p>
              
              {/* HR BUTTONS */}
              {user && user.role === 'hr' && (
                  <div className="btn-group">
                    <button className="edit-btn" onClick={() => handleEdit(job)}>Edit</button>
                    <button className="delete-btn" onClick={() => handleDelete(job._id)}>Delete</button>
                    {/* VIEW APPLICANTS BUTTON */}
                    <button className="add-btn" style={{backgroundColor:'#2196F3'}} onClick={() => fetchApplicants(job._id, job.title)}>
                        View Applicants
                    </button>
                  </div>
              )}

              {/* SEEKER BUTTON */}
              {user && user.role === 'seeker' && (
                  <button className="add-btn" style={{marginTop:'10px', width:'100%'}} onClick={() => openApplyForm(job._id)}>
                      Apply Now
                  </button>
              )}
            </div>
        )) : <p>No jobs found.</p>}
      </div>
    </div>
  );
}

export default Dashboard;