// src/Components/AdminLogin.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Registration.css"; // reuse same auth styling

const AdminLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleAdminLogin = (e) => {
    e.preventDefault();

    if (username === "admin123" && password === "tceit") {
      localStorage.setItem("isAdmin", "true");
      alert("Admin Logged In Successfully!");
      navigate("/admin-dashboard");
    } else {
      setError("Invalid admin username or password");
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleAdminLogin}>
        <h2>Admin Login</h2>

        {error && <p style={{ color: "red", fontSize: 14 }}>{error}</p>}

        <input
          type="text"
          placeholder="Admin Username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Admin Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" className="register-btn">
          Login as Admin
        </button>

        <p className="login-text">
          Not Admin?{" "}
          <span className="login-link" onClick={() => navigate("/login")}>
            User Login
          </span>
        </p>
      </form>
    </div>
  );
};

export default AdminLogin;
