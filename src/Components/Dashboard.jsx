import React, { useState } from "react";
import ReportItem from "./ReportItem";
import SearchItems from "./SearchItems";
import Profile from "./Profile";

const Dashboard = () => {
  const [active, setActive] = useState("report-lost");
  const [openMenu, setOpenMenu] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    window.location.href = "/login";
  };

  return (
    <div className="dashboard-container">

      {/* TOP NAV (MOBILE) */}
      <div className="topbar">
        <span className="brand">LostNoMore</span>
        <span className="hamburger" onClick={() => setOpenMenu(!openMenu)}>
          ☰
        </span>
      </div>

      {/* SIDEBAR */}
      <div className={`sidebar ${openMenu ? "open" : ""}`}>
        <h2>LostNoMore</h2>
        <ul>
          <li onClick={() => { setActive("report-lost"); setOpenMenu(false); }}>Report Lost Item</li>
          <li onClick={() => { setActive("report-found"); setOpenMenu(false); }}>Report Found Item</li>
          <li onClick={() => { setActive("search"); setOpenMenu(false); }}>Search Items</li>
          <li onClick={() => { setActive("profile"); setOpenMenu(false); }}>Profile</li>
          <li className="logout-btn" onClick={logout}>Logout</li>
        </ul>
      </div>

      {/* MAIN CONTENT */}
      <div className="main-content">
        {active === "report-lost" && <ReportItem type="lost" />}
        {active === "report-found" && <ReportItem type="found" />}
        {active === "search" && <SearchItems />}
        {active === "profile" && <Profile />}
      </div>
    </div>
  );
};

export default Dashboard;
