import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar = ({ user, isOpen, setIsOpen, onLogout }) => {
  return (
    <div className={`sidebar ${isOpen ? "open" : ""}`}>

      <div className="sidebar-top">

        <div className="profile-section">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="profile-info">
            <p className="profile-name">{user?.name || "User"}</p>
            <p className="profile-email">{user?.email}</p>
          </div>
        </div>

        <nav className="nav-links">
          <NavLink to="/dashboard" onClick={() => setIsOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink to="/transactions" onClick={() => setIsOpen(false)}>
            Manage Transactions
          </NavLink>
          <NavLink to="/budgets" onClick={() => setIsOpen(false)}>
            Budgets
          </NavLink>
          <NavLink to="/analytics" onClick={() => setIsOpen(false)}>
            Analytics
          </NavLink>
        </nav>

      </div>

      <div className="sidebar-bottom">
        <button onClick={onLogout} className="logout-btn">
          Logout
        </button>
      </div>

    </div>
  );
};

export default Sidebar;
