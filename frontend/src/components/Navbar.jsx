import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Navbar.css';

/**
 * Custom Navigation Bar component.
 * Displays logo, search input, links matching CricTracker UI, and User / Admin controls.
 */
export default function Navbar({ isLoggedIn, onLogout }) {
  const navigate = useNavigate();
  
  // Show logged-in username or fallback to Sonu5923K as requested
  const username = localStorage.getItem('username') === 'admin' ? 'Sonu5923K' : (localStorage.getItem('username') || 'Sonu5923K');

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      navigate(`/players?name=${e.target.value}`);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-brand">
          <span className="brand-icon">🏏</span>
          <span className="brand-text-cric">CRIC</span>
          <span className="brand-text-tracker">TRACKER</span>
        </NavLink>

        <div className="navbar-menu">
          <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Home
          </NavLink>
          <NavLink to="/players" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Players
          </NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Leaderboard
          </NavLink>
          <NavLink to="/teams" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Teams
          </NavLink>
          <NavLink to="/compare" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Compare
          </NavLink>
          <NavLink to="/leaderboard" className="nav-link">
            Stats
          </NavLink>
          <NavLink to="/tournament" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Tournaments
          </NavLink>
          <NavLink to="/live" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Live Match
          </NavLink>
          <NavLink to="/quick-scorer" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Quick Scorer
          </NavLink>
        </div>

        <div className="navbar-right-rack">
          {/* Search box */}
          <div className="navbar-search">
            <span className="search-icon-inside">🔍</span>
            <input 
              type="text" 
              placeholder="Search players..." 
              onKeyPress={handleSearchKeyPress}
              className="search-input-field"
            />
          </div>

          {/* Authentication Badge */}
          {isLoggedIn ? (
            <div className="user-profile-badge">
              <span className="admin-status-pill">ADMIN MODE</span>
              <div className="user-info-box">
                <span className="user-avatar-icon">👤</span>
                <span className="user-display-name">{username}</span>
                <button onClick={handleLogout} className="btn-logout-arrow" title="Logout">
                  📥
                </button>
              </div>
            </div>
          ) : (
            <NavLink to="/login" className="btn-login-nav">
              Admin Login
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  );
}
