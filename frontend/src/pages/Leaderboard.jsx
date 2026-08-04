import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

/**
 * Leaderboards Dashboard.
 * Displays top 10 players for Runs, Wickets, Sixes, and POM awards in a 2x2 grid.
 */
export default function Leaderboard() {
  const [topRuns, setTopRuns] = useState([]);
  const [topWickets, setTopWickets] = useState([]);
  const [topSixes, setTopSixes] = useState([]);
  const [topPOM, setTopPOM] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboards();
  }, []);

  const fetchLeaderboards = async () => {
    setLoading(true);
    try {
      const [runsRes, wicketsRes, sixesRes, pomRes] = await Promise.all([
        api.get('/api/leaderboard/top-runs'),
        api.get('/api/leaderboard/top-wickets'),
        api.get('/api/leaderboard/top-sixes'),
        api.get('/api/leaderboard/top-pom')
      ]);

      setTopRuns(runsRes.data);
      setTopWickets(wicketsRes.data);
      setTopSixes(sixesRes.data);
      setTopPOM(pomRes.data);
    } catch (err) {
      console.error('Error fetching leaderboards:', err);
    } finally {
      setLoading(false);
    }
  };

  const LeaderboardPanel = ({ title, icon, data, statKey, statLabel, color }) => (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <h3 style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.5rem', 
        marginBottom: '1rem', 
        fontSize: '1.25rem',
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: '0.75rem',
        color: color
      }}>
        <span>{icon}</span> {title}
      </h3>
      {data.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1.5rem' }}>
          No records seeded yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {data.map((player, index) => (
            <div 
              key={player.id} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.03)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ 
                  fontWeight: '800', 
                  fontSize: '0.9rem',
                  color: index === 0 ? '#f59e0b' : index === 1 ? '#94a3b8' : index === 2 ? '#b45309' : 'var(--text-muted)',
                  width: '18px'
                }}>
                  {index + 1}
                </span>
                <img 
                  src={player.imageUrl || 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop'} 
                  alt={player.name}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop';
                  }}
                />
                <div>
                  <Link to={`/players/${player.id}`} style={{ fontWeight: '600', fontSize: '0.95rem', hover: { color: 'var(--color-primary)' } }} className="player-link">
                    {player.name}
                  </Link>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{player.team}</div>
                </div>
              </div>
              
              <div style={{ textAlign: 'right', fontWeight: '700', fontSize: '0.95rem', color: color }}>
                {player[statKey]} <span style={{ fontSize: '0.75rem', fontWeight: '400', color: 'var(--text-secondary)' }}>{statLabel}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Loading tournament leaderboards...</h2></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Tournament Leaderboards</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Compare top performing players in the league</p>
      </div>

      <div className="grid-2">
        <LeaderboardPanel 
          title="Orange Cap (Most Runs)" 
          icon="🏏" 
          data={topRuns} 
          statKey="totalRuns" 
          statLabel="Runs" 
          color="#f97316" 
        />
        <LeaderboardPanel 
          title="Purple Cap (Most Wickets)" 
          icon="🎯" 
          data={topWickets} 
          statKey="wicketsTaken" 
          statLabel="Wkts" 
          color="#a855f7" 
        />
        <LeaderboardPanel 
          title="Maximum Sixes" 
          icon="🚀" 
          data={topSixes} 
          statKey="sixesCount" 
          statLabel="Sixes" 
          color="#06b6d4" 
        />
        <LeaderboardPanel 
          title="Player of Match Awards" 
          icon="🏆" 
          data={topPOM} 
          statKey="playerOfMatchAwards" 
          statLabel="Awards" 
          color="#eab308" 
        />
      </div>
    </div>
  );
}
