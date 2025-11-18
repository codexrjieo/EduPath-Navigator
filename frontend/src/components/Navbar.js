import React from "react";
import { Link, useLocation } from "react-router-dom";

const Navbar = ({ user, onLogout, darkMode, setDarkMode }) => {
  const location = useLocation();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const isActive = (path) => {
    return location.pathname === path ? "active" : "";
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/dashboard">
          <h2>EduPath Navigator</h2>
        </Link>
      </div>

      <div className="nav-links">
        <Link to="/dashboard" className={`nav-link ${isActive("/dashboard")}`}>
          Dashboard
        </Link>
        <Link
          to="/assessment"
          className={`nav-link ${isActive("/assessment")}`}
        >
          Assessment
        </Link>
        <Link
          to="/recommendations"
          className={`nav-link ${isActive("/recommendations")}`}
        >
          Careers
        </Link>
        <Link to="/favorites" className={`nav-link ${isActive("/favorites")}`}>
          Favorites
        </Link>
      </div>

      <div className="nav-actions">
        <button
          className="theme-toggle"
          onClick={toggleDarkMode}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? "☀️" : "🌙"}
        </button>

        <div className="user-menu">
          <span>Welcome, {user.name}</span>
          <button onClick={onLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
