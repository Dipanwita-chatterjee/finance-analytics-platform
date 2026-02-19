import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import axios from "../../api/axios";
import Sidebar from "./sidebar";
import "../../themes/layout.css";

const Layout = () => {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await axios.get("/auth/me");
      setUser(res.data);
    } catch (err) {
      navigate("/login");
    }
  };

  const handleLogout = async () => {
    try {
      await axios.get("/auth/logout");
      navigate("/");
    } catch (err) {
      console.error("Logout failed");
    }
  };

  return (
    <div className="layout-container">

      <Sidebar
        user={user}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onLogout={handleLogout}
        currentPath={location.pathname}
      />

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="layout-content">

        {/* Mobile Top Bar */}
        <div className="mobile-topbar">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <h3>FinTrack</h3>
        </div>

        <div className="page-content">
          <Outlet />
        </div>

      </div>
    </div>
  );
};

export default Layout;
