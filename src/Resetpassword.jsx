import React, { useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await axios.post(
      `${process.env.REACT_APP_API_URL}/reset-password/${token}`,
      { password }
    );

    alert(response.data.message);

    if (response.data.status === "success") {
      navigate("/login");
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <h2>Reset Password</h2>

        <input
          type="password"
          placeholder="Enter new password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="register-btn">Update Password</button>
      </form>
    </div>
  );
};

export default ResetPassword;
