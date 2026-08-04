import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import './Home.css';

/**
 * Landing Page Component.
 * Features a hero banner, season highlights cards, points standings preview,
 * and a cricket news reel.
 */
export default function Home() {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStandings();
  }, []);

  const fetchStandings = async () => {
    try {
      const response = await api.get('/api/tournaments/points-table');
      // Show top 5 teams in the landing page standings preview
      setStandings(response.data.slice(0, 5));
    } catch (err) {
      console.error('Error fetching standings preview:', err);
    } finally {
      setLoading(false);
    }
  };

  const highlights = [
    {
      id: 1,
      title: 'DEFENDING CHAMPION',
      value: 'KKR',
      subtitle: 'Won IPL 2024',
      icon: '🏆',
      color: '#f59e0b'
    },
    {
      id: 2,
      title: 'ORANGE CAP 2024',
      value: 'Virat Kohli',
      subtitle: '741 Runs',
      icon: '🏏',
      color: '#f97316'
    },
    {
      id: 3,
      title: 'PURPLE CAP 2024',
      value: 'Harshal Patel',
      subtitle: '24 Wickets',
      icon: '⚡',
      color: '#a855f7'
    },
    {
      id: 4,
      title: 'MOST SIXES 2024',
      value: 'AB de Villiers',
      subtitle: '36 Sixes',
      icon: '💥',
      color: '#f43f5e'
    }
  ];

  const newsItems = [
    {
      id: 1,
      title: 'IPL Auction 2026: Top Players Retained Lists Announced',
      time: '2 hours ago',
      source: 'CricNews'
    },
    {
      id: 2,
      title: 'Virat Kohli hints at batting at opening position in upcoming tournament',
      time: '5 hours ago',
      source: 'RosterSpec'
    },
    {
      id: 3,
      title: 'Jasprit Bumrah named vice-captain for the upcoming international series',
      time: '1 day ago',
      source: 'InsideSport'
    }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-pill-rack">
          <span className="live-pill">LIVE</span>
          <span className="season-pill">IPL 2025 SEASON</span>
        </div>
        
        <h1 className="hero-title">
          Track Every <br />
          <span className="hero-title-highlight">IPL Legend</span>
        </h1>
        
        <p className="hero-subtitle">
          Real-time player stats, match history, leaderboards and team analytics — all in one place.
        </p>

        <div className="hero-actions">
          <button onClick={() => navigate('/players')} className="btn btn-primary btn-hero">
            👥 Browse Players
          </button>
          <button onClick={() => navigate('/leaderboard')} className="btn btn-secondary btn-hero">
            📈 Leaderboard
          </button>
        </div>

        <div className="hero-stats-row">
          <div className="stat-pill">🏏 18 Players</div>
          <div className="stat-pill">🛡️ 10 Teams</div>
          <div className="stat-pill">🏆 IPL 2025</div>
        </div>
      </div>

      {/* Season Highlights */}
      <div className="highlights-section">
        <h2 className="section-title">SEASON HIGHLIGHTS</h2>
        <div className="grid-4">
          {highlights.map(item => (
            <div key={item.id} className="glass-card highlight-card">
              <div className="highlight-icon" style={{ color: item.color }}>{item.icon}</div>
              <div className="highlight-title">{item.title}</div>
              <div className="highlight-value">{item.value}</div>
              <div className="highlight-subtitle">{item.subtitle}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Standings & News Split Section */}
      <div className="grid-3" style={{ marginTop: '3.5rem', alignItems: 'flex-start' }}>
        {/* Points Table Preview */}
        <div className="glass-card" style={{ gridColumn: 'span 2', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 className="title-gradient" style={{ fontSize: '1.4rem' }}>Standings Preview</h3>
            <button onClick={() => navigate('/tournament')} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
              Full Table ➔
            </button>
          </div>

          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Loading standings...</div>
          ) : standings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No standings logged yet.</p>
          ) : (
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Pos</th>
                    <th>Team</th>
                    <th>Played</th>
                    <th style={{ color: 'var(--color-success)' }}>Won</th>
                    <th style={{ color: 'var(--color-danger)' }}>Lost</th>
                    <th style={{ color: 'var(--color-primary)' }}>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((team, index) => (
                    <tr key={team.id}>
                      <td style={{ fontWeight: '700' }}>{index + 1}</td>
                      <td style={{ fontWeight: '600' }}>{team.teamName}</td>
                      <td>{team.played}</td>
                      <td style={{ color: 'var(--color-success)' }}>{team.won}</td>
                      <td style={{ color: 'var(--color-danger)' }}>{team.lost}</td>
                      <td style={{ fontWeight: '800', color: 'var(--color-primary)' }}>{team.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Latest News */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 className="title-gradient" style={{ fontSize: '1.4rem', marginBottom: '1.25rem' }}>Latest News</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {newsItems.map(item => (
              <div 
                key={item.id} 
                style={{ 
                  padding: '1rem', 
                  background: 'rgba(0,0,0,0.2)', 
                  border: '1px solid var(--border-subtle)', 
                  borderRadius: '10px' 
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  <span>{item.source}</span>
                  <span>{item.time}</span>
                </div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                  {item.title}
                </h4>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
