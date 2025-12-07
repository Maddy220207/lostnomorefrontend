import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/admin/login`, {
        email,
        password
      });

      if (res.data.status === "success") {
        alert(res.data.message);

        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", "admin");
        localStorage.setItem("adminEmail", res.data.email);

        navigate("/admin-dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Admin login failed");
    }

    setLoading(false);
  };

  return (
    <div className="admin-login-container">
      <form className="admin-login-form" onSubmit={handleAdminLogin}>
        <h2>Admin Login</h2>

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Admin Password"
          value={password}
          required
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="admin-btn" disabled={loading}>
          {loading ? "Logging in..." : "Login as Admin"}
        </button>

        <p
          style={{
            marginTop: "12px",
            cursor: "pointer",
            color: "#00d5ff",
            textAlign: "center",
          }}
          onClick={() => navigate("/login")}
        >
          ← Back to User Login
        </p>
      </form>
    </div>
  );
};

export default AdminLogin;
