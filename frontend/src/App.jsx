import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import PlayerList from './pages/PlayerList';
import PlayerDetail from './pages/PlayerDetail';
import PlayerForm from './pages/PlayerForm';
import Leaderboard from './pages/Leaderboard';
import Compare from './pages/Compare';
import TeamsOverview from './pages/TeamsOverview';
import Tournament from './pages/Tournament';
import LiveMatch from './pages/LiveMatch';
import QuickScorer from './pages/QuickScorer';
import Login from './pages/Login';
import Register from './pages/Register';

/**
 * Infinite Scrolling Live Match Ticker Banner.
 * Displays mock match states, live updates, and match outcomes at the top of the viewport.
 */
function Ticker() {
  return (
    <div className="ticker-banner">
      <div className="ticker-scroll">
        <span className="ticker-item"><span className="ticker-badge-live">LIVE</span> CSK 145/6 (20.0) • CSK needs 42 runs off 10 balls</span>
        <span className="ticker-item">RCB 210/3 (20.0) <span className="ticker-vs">VS</span> KKR 198/7 (20.0) • <span className="ticker-outcome">RCB won by 12 runs</span></span>
        <span className="ticker-item">🪙 RR: Toss won by Rajasthan Royals. Match starts at 7:30 PM IST</span>
        <span className="ticker-item"><span className="ticker-badge-live">LIVE</span> CSK 188/4 (18.2) <span className="ticker-vs">VS</span> MI 145/6 (20.0) • CSK needs 5 runs off 10 balls</span>
        {/* Duplicate items for smooth infinite loop */}
        <span className="ticker-item"><span className="ticker-badge-live">LIVE</span> CSK 145/6 (20.0) • CSK needs 42 runs off 10 balls</span>
        <span className="ticker-item">RCB 210/3 (20.0) <span className="ticker-vs">VS</span> KKR 198/7 (20.0) • <span className="ticker-outcome">RCB won by 12 runs</span></span>
      </div>
    </div>
  );
}

/**
 * Root Application component.
 * Configures the router, tracks authentication states, and provides navigation guards.
 */
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));

  const handleLogin = (token, username, role) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    localStorage.setItem('role', role);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    setIsLoggedIn(false);
  };

  // Route protection helper for admin operations
  const AdminRoute = ({ children }) => {
    return isLoggedIn ? children : <Navigate to="/login" replace />;
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        {/* Horizontal score ticker at the absolute top of the screen */}
        <Ticker />
        
        {/* Main Navbar */}
        <Navbar isLoggedIn={isLoggedIn} onLogout={handleLogout} />
        
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/players" element={<PlayerList isLoggedIn={isLoggedIn} />} />
            <Route path="/players/:id" element={<PlayerDetail isLoggedIn={isLoggedIn} />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/teams" element={<TeamsOverview />} />
            <Route path="/tournament" element={<Tournament isLoggedIn={isLoggedIn} />} />
            <Route path="/live" element={<LiveMatch isLoggedIn={isLoggedIn} />} />
            <Route path="/quick-scorer" element={<QuickScorer />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Admin Routes */}
            <Route 
              path="/admin/player/new" 
              element={
                <AdminRoute>
                  <PlayerForm />
                </AdminRoute>
              } 
            />
            <Route 
              path="/admin/player/edit/:id" 
              element={
                <AdminRoute>
                  <PlayerForm />
                </AdminRoute>
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
