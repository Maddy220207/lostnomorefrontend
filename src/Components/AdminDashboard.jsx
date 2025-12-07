// src/Components/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const AdminDashboard = () => {
  const [tab, setTab] = useState("overview");

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);

  // ---------------- LOADERS ----------------
  const loadOverview = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/admin/overview`);
      setOverview(res.data.data);
    } catch (err) {
      console.error("overview error", err);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/admin/users`);
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("users error", err);
    }
  };

  const loadItems = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/admin/items`);
      setItems(res.data.items || []);
    } catch (err) {
      console.error("items error", err);
    }
  };

  const loadClaims = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/admin/claims`);
      setClaims(res.data.items || []);
    } catch (err) {
      console.error("claims error", err);
    }
  };

  useEffect(() => {
    loadOverview();
    loadUsers();
    loadItems();
    loadClaims();
  }, []);

  // ---------------- USER ACTIONS ----------------
  const banUser = async (id) => {
    await axios.post(`${process.env.REACT_APP_API_URL}/admin/users/${id}/ban`);
    loadUsers();
  };

  const unbanUser = async (id) => {
    await axios.post(`${process.env.REACT_APP_API_URL}/admin/users/${id}/unban`);
    loadUsers();
  };

  const changeRole = async (id) => {
    const role = prompt("Enter role (admin/moderator/staff/user):");
    if (!role) return;
    await axios.put(`${process.env.REACT_APP_API_URL}/admin/users/${id}`, { role });
    loadUsers();
  };

  // ---------------- ITEM ACTIONS ----------------
  const approveItem = async (id) => {
    await axios.post(`${process.env.REACT_APP_API_URL}/admin/items/${id}/approve`);
    loadItems();
  };

  const rejectItem = async (id) => {
    if (!window.confirm("Reject & delete this item?")) return;
    await axios.post(`${process.env.REACT_APP_API_URL}/admin/items/${id}/reject`);
    loadItems();
  };

  const updateStatus = async (id) => {
    const status = prompt(
      "Enter status: reported,active,matched,claim_initiated,claimed,delivered,closed,archived"
    );
    if (!status) return;

    await axios.post(`${process.env.REACT_APP_API_URL}/admin/items/${id}/status`, {
      status,
    });

    loadItems();
    loadClaims();
  };

  const editItem = async (it) => {
    const itemType = prompt("Item type:", it.itemType || "");
    const subCategory = prompt("Sub category:", it.subCategory || "");
    const location = prompt("Location:", it.location || "");
    const description = prompt("Description:", it.description || "");

    await axios.put(`${process.env.REACT_APP_API_URL}/admin/items/${it._id}`, {
      itemType,
      subCategory,
      location,
      description,
    });

    loadItems();
  };

  // ---------------- CLAIM ACTIONS ----------------
  const verifyClaim = async (id) => {
    await axios.post(`${process.env.REACT_APP_API_URL}/admin/claims/${id}/verify`);
    loadClaims();
    loadItems();
  };

  const rejectClaim = async (id) => {
    await axios.post(`${process.env.REACT_APP_API_URL}/admin/claims/${id}/reject`);
    loadClaims();
    loadItems();
  };

  // NEW: Withdraw claim (Option C – remove claim but keep item)
  const withdrawClaim = async (id) => {
    if (!window.confirm("Withdraw this approved claim?")) return;
    await axios.post(`${process.env.REACT_APP_API_URL}/admin/claims/${id}/withdraw`);
    loadClaims();
    loadItems();
  };

  // ---------------- LOGOUT ----------------
  const logoutAdmin = () => {
    localStorage.removeItem("isAdmin");
    window.location.href = "/admin-login";
  };

  // Helper: check if claim is approved
  const isClaimApproved = (item) => {
    return item.status === "claimed" || item.status === "closed" || item?.claimant?.verified;
  };

  return (
    <div className="dashboard-container">
      {/* ------------ SIDEBAR ------------ */}
      <div className="sidebar">
        <h2>Admin Panel</h2>
        <ul>
          <li onClick={() => setTab("overview")}>Dashboard Overview</li>
          <li onClick={() => setTab("users")}>User Management</li>
          <li onClick={() => setTab("items")}>Item Management</li>
          <li onClick={() => setTab("claims")}>Claim Management</li>
          <li onClick={() => setTab("history")}>Claim History</li>
        </ul>

        <button
          onClick={logoutAdmin}
          style={{
            width: "90%",
            marginTop: "20px",
            padding: "10px",
            background: "red",
            color: "#fff",
            border: "none",
            cursor: "pointer",
            borderRadius: "8px",
            fontWeight: "bold",
          }}
        >
          Logout
        </button>
      </div>

      {/* ------------ MAIN CONTENT ------------ */}
      <div className="main-content">
        {/* ---------- OVERVIEW TAB ---------- */}
        {tab === "overview" && (
          <div>
            <h2>Dashboard Overview</h2>
            {!overview && <p>Loading...</p>}
            {overview && (
              <div>
                <p>Total Items: {overview.totalItems}</p>
                <p>Lost Items: {overview.lostCount}</p>
                <p>Found Items: {overview.foundCount}</p>
                <p>Pending Claims: {overview.pendingClaims}</p>
                <p>Total Users: {overview.totalUsers}</p>
                <p>New Users (last 7 days): {overview.newUsersLast7Days}</p>
                <p>Server Time: {new Date(overview.serverTime).toString()}</p>
              </div>
            )}
          </div>
        )}

        {/* ---------- USER MANAGEMENT ---------- */}
        {tab === "users" && (
          <div>
            <h2>User Management</h2>
            {users.map((u) => (
              <div
                key={u._id}
                style={{
                  border: "1px solid #ddd",
                  padding: 10,
                  marginBottom: 8,
                  borderRadius: 8,
                  background: "#fff",
                }}
              >
                <strong>{u.email}</strong> ({u.role || "user"})
                {u.banned ? " [BANNED]" : ""}
                <br />
                <button onClick={() => changeRole(u._id)}>Change Role</button>
                {!u.banned && (
                  <button
                    style={{ marginLeft: 8, background: "red", color: "#fff" }}
                    onClick={() => banUser(u._id)}
                  >
                    Ban
                  </button>
                )}
                {u.banned && (
                  <button
                    style={{ marginLeft: 8, background: "green", color: "#fff" }}
                    onClick={() => unbanUser(u._id)}
                  >
                    Unban
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ---------- ITEM MANAGEMENT ---------- */}
        {tab === "items" && (
          <div>
            <h2>Item Management</h2>
            {items.map((it) => (
              <div
                key={it._id}
                style={{
                  border: "1px solid #ddd",
                  padding: 10,
                  marginBottom: 8,
                  borderRadius: 8,
                  background: "#fff",
                }}
              >
                <strong>
                  {it.type?.toUpperCase()} - {it.itemType}
                  {it.subCategory ? ` (${it.subCategory})` : ""}
                </strong>
                <br />
                <span>Status: {it.status}</span>
                <span> | Approved: {it.approved ? "Yes" : "No"}</span>
                <p>{it.description}</p>
                <p>
                  <small>
                    {it.location} •{" "}
                    {it.dateTime && new Date(it.dateTime).toLocaleString()}
                  </small>
                </p>

                <button onClick={() => editItem(it)}>Edit</button>

                <button
                  style={{ marginLeft: 8 }}
                  onClick={() => updateStatus(it._id)}
                >
                  Update Status
                </button>

                {!it.approved && (
                  <button
                    style={{ marginLeft: 8, background: "green", color: "#fff" }}
                    onClick={() => approveItem(it._id)}
                  >
                    Approve
                  </button>
                )}

                <button
                  style={{ marginLeft: 8, background: "red", color: "#fff" }}
                  onClick={() => rejectItem(it._id)}
                >
                  Reject
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ---------- CLAIM MANAGEMENT ---------- */}
        {tab === "claims" && (
          <div>
            <h2>Claim Management</h2>

            {claims.length === 0 && <p>No active claims.</p>}

            {claims.map((it) => (
              <div
                key={it._id}
                style={{
                  border: "1px solid #ddd",
                  padding: 10,
                  marginBottom: 8,
                  borderRadius: 8,
                  background: "#fff",
                }}
              >
                <strong>{it.type?.toUpperCase()} - {it.itemType}</strong>
                <p>{it.description}</p>
                <p>Location: {it.location}</p>

                {it.claimant && (
                  <>
                    <p>
                      <b>Claimant:</b> {it.claimant.name} ({it.claimant.email})
                    </p>
                    <p>Phone: {it.claimant.phone}</p>
                    <p>Verified: {it.claimant.verified ? "Yes" : "No"}</p>
                  </>
                )}

                {/* If claim NOT yet approved → show Approve / Reject */}
                {!isClaimApproved(it) && (
                  <>
                    <button onClick={() => verifyClaim(it._id)}>
                      Approve Claim
                    </button>
                    <button
                      style={{ marginLeft: 8, background: "red", color: "#fff" }}
                      onClick={() => rejectClaim(it._id)}
                    >
                      Reject Claim
                    </button>
                  </>
                )}

                {/* If claim already approved → show Withdraw */}
                {isClaimApproved(it) && (
                  <button
                    style={{
                      marginLeft: 8,
                      background: "#ff9800",
                      color: "#fff",
                    }}
                    onClick={() => withdrawClaim(it._id)}
                  >
                    Withdraw Claim
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ---------- CLAIM HISTORY TAB ---------- */}
        {tab === "history" && (
          <div>
            <h2>Claim History</h2>

            {items.filter(
              (i) => i.status === "claimed" || i.status === "closed"
            ).length === 0 && <p>No past claims.</p>}

            {items
              .filter((i) => i.status === "claimed" || i.status === "closed")
              .map((it) => (
                <div
                  key={it._id}
                  style={{
                    border: "1px solid #ddd",
                    padding: 10,
                    marginBottom: 8,
                    borderRadius: 8,
                    background: "#fff",
                  }}
                >
                  <strong>{it.itemType}</strong>
                  <p>{it.description}</p>
                  <p>Status: {it.status}</p>

                  {it.claimant && (
                    <p>
                      <b>Claimant:</b> {it.claimant.name} ({it.claimant.email})
                    </p>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
