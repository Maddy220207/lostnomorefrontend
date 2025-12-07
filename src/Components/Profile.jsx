import React, { useEffect, useState } from "react";
import axios from "axios";

const Profile = () => {
  const storedEmail = localStorage.getItem("loggedEmail") || "";
  const [form, setForm] = useState({
    name: "",
    email: storedEmail,
    phone: "",
    address: ""
  });

  const [savedMember, setSavedMember] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(true); // 👈 form visible initially

  useEffect(() => {
    const fetchProfile = async () => {
      if (!storedEmail) return;
      setLoading(true);
      try {
        const res = await axios.post(`${process.env.REACT_APP_API_URL}/get-user-details`, {
          email: storedEmail
        });

        if (res.data && res.data.member) {
          const m = res.data.member;
          setSavedMember(m);

          setForm({
            name: m.name || "",
            email: m.email || storedEmail,
            phone: m.phone || "",
            address: m.address || ""
          });

          setEditing(false); // 👈 show profile details instead of form
        }
      } catch (err) {
        console.error("Fetch profile error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email))
      return alert("Please enter a valid email.");
    if (!form.name.trim()) return alert("Please enter your name.");

    try {
      setLoading(true);
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/save-user-details`, {
        email: form.email,
        name: form.name,
        phone: form.phone,
        address: form.address
      });

      if (res.data && res.data.status === "success") {
        setSavedMember(res.data.member); // store saved values
        localStorage.setItem("loggedEmail", form.email);

        alert("Profile saved.");

        setEditing(false); // 👈 hide the form, show saved details
      } else {
        alert(res.data.message || "Save failed");
      }
    } catch (err) {
      console.error("Save profile error", err);
      alert("Error saving profile");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = () => setEditing(true);

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>Your Profile</h2>

        {/* ---------------- Show Form ONLY when editing ---------------- */}
        {editing && (
          <form className="profile-form" onSubmit={handleSave}>
            <label>Name</label>
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              required
            />

            <label>Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              required
            />

            <label>Phone</label>
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
            />

            <label>Address</label>
            <textarea
              name="address"
              value={form.address}
              onChange={onChange}
              rows="3"
            />

            <div className="profile-actions">
              <button className="btn" type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        )}

        {/* ---------------- Show Saved Profile ONLY when NOT editing ---------------- */}
        {!editing && savedMember && (
          <div className="profile-saved">
            <h4>Profile Details</h4>

            <p><strong>Name:</strong> {savedMember.name || "-"}</p>
            <p><strong>Email:</strong> {savedMember.email || "-"}</p>
            <p><strong>Phone:</strong> {savedMember.phone || "-"}</p>
            <p><strong>Address:</strong> {savedMember.address || "-"}</p>

            <button className="btn" onClick={startEdit} style={{ marginTop: "15px" }}>
              Edit Profile
            </button>
          </div>
        )}

        {!editing && !savedMember && (
          <p>No profile details found.</p>
        )}
      </div>
    </div>
  );
};

export default Profile;
