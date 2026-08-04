import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

/**
 * Player Details & Match Log Page.
 * Displays biographical specs, career aggregations, and match logs.
 * Includes a manual stats entry drawer for administrator sessions.
 */
export default function PlayerDetail({ isLoggedIn }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Manual Match Stats Entry Form State
  const [showAddStats, setShowAddStats] = useState(false);
  const [matchDate, setMatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [runsScored, setRunsScored] = useState(0);
  const [ballsFaced, setBallsFaced] = useState(0);
  const [fours, setFours] = useState(0);
  const [sixes, setSixes] = useState(0);
  const [oversBowled, setOversBowled] = useState(0);
  const [runsConceded, setRunsConceded] = useState(0);
  const [wicketsTaken, setWicketsTaken] = useState(0);
  const [isPlayerOfMatch, setIsPlayerOfMatch] = useState(false);
  const [statsSaving, setStatsSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const pResponse = await api.get(`/api/players/${id}`);
      setPlayer(pResponse.data);

      const hResponse = await api.get(`/api/stats/player/${id}`);
      setHistory(hResponse.data);
    } catch (err) {
      console.error('Error fetching player details:', err);
      setError('Player profile not found!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${player.name}?`)) {
      try {
        await api.delete(`/api/players/${id}`);
        navigate('/');
      } catch (err) {
        alert(err.response?.data || 'Failed to delete player.');
      }
    }
  };

  const handleStatsSubmit = async (e) => {
    e.preventDefault();
    setStatsSaving(true);
    try {
      const statsPayload = {
        playerId: id,
        matchDate,
        runsScored: parseInt(runsScored),
        ballsFaced: parseInt(ballsFaced),
        fours: parseInt(fours),
        sixes: parseInt(sixes),
        oversBowled: parseFloat(oversBowled),
        runsConceded: parseInt(runsConceded),
        wicketsTaken: parseInt(wicketsTaken),
        isPlayerOfMatch
      };

      await api.post('/api/stats', statsPayload);
      
      // Reset Stats Form
      setRunsScored(0);
      setBallsFaced(0);
      setFours(0);
      setSixes(0);
      setOversBowled(0);
      setRunsConceded(0);
      setWicketsTaken(0);
      setIsPlayerOfMatch(false);
      setShowAddStats(false);
      
      // Refresh
      fetchData();
    } catch (err) {
      alert(err.response?.data || 'Failed to save match statistics.');
    } finally {
      setStatsSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Loading player profile...</h2></div>;
  }

  if (error || !player) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h2 style={{ color: 'var(--color-danger)' }}>{error || 'Player profile not found.'}</h2>
        <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
          Back to Directory
        </button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginBottom: '1.5rem' }}>
        🔙 Back to Players
      </button>

      {/* Profile Header Grid */}
      <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '2.5rem', marginBottom: '2.5rem' }}>
        <div style={{ textAlign: 'center' }}>
          <img 
            src={player.imageUrl || 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=250&h=250&fit=crop'} 
            alt={player.name}
            style={{ 
              width: '200px', 
              height: '200px', 
              borderRadius: '16px', 
              objectFit: 'cover',
              border: '2px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-lg)',
              marginBottom: '1rem'
            }} 
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=250&h=250&fit=crop';
            }}
          />
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            <span className="badge badge-capped" style={{ fontSize: '0.8rem' }}>{player.role}</span>
            <span className="badge badge-capped" style={{ fontSize: '0.8rem', background: 'rgba(129, 140, 248, 0.15)', color: 'var(--color-secondary)', borderColor: 'rgba(129, 140, 248, 0.3)' }}>
              {player.nationality} ({player.countryFlagCode})
            </span>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 className="title-gradient" style={{ fontSize: '2.8rem', marginBottom: '0.25rem' }}>{player.name}</h1>
              <p style={{ color: 'var(--color-primary)', fontWeight: '700', fontSize: '1.1rem', marginBottom: '1rem' }}>
                {player.team} | Jersey #{player.jerseyNumber}
              </p>
            </div>
            {isLoggedIn && (
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => navigate(`/admin/player/edit/${player.id}`)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                  ✏️ Edit
                </button>
                <button onClick={handleDelete} className="btn btn-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                  🗑️ Delete
                </button>
                <button onClick={() => setShowAddStats(!showAddStats)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                  📊 Record Stats
                </button>
              </div>
            )}
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
            {player.description || 'No biography details provided.'}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div style={{ borderLeft: '3px solid var(--color-primary)', paddingLeft: '0.75rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>BATTING STYLE</div>
              <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>{player.battingStyle}</div>
            </div>
            <div style={{ borderLeft: '3px solid var(--color-secondary)', paddingLeft: '0.75rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>BOWLING STYLE</div>
              <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>{player.bowlingStyle || 'None'}</div>
            </div>
            <div style={{ borderLeft: '3px solid var(--color-success)', paddingLeft: '0.75rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AGE / PRICE</div>
              <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>
                {player.age} yrs / {player.basePrice} Cr
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Record Stats Drawer (Collapsible) */}
      {isLoggedIn && showAddStats && (
        <div className="glass-card" style={{ marginBottom: '2.5rem', borderColor: 'var(--color-primary)' }}>
          <h2 className="title-gradient" style={{ marginBottom: '1.5rem' }}>Record Match Statistics</h2>
          <form onSubmit={handleStatsSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="match-date">Match Date</label>
              <input id="match-date" type="date" className="form-input" value={matchDate} onChange={(e) => setMatchDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="runs-scored">Runs Scored</label>
              <input id="runs-scored" type="number" className="form-input" min="0" value={runsScored} onChange={(e) => setRunsScored(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="balls-faced">Balls Faced</label>
              <input id="balls-faced" type="number" className="form-input" min="0" value={ballsFaced} onChange={(e) => setBallsFaced(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="fours">Fours</label>
              <input id="fours" type="number" className="form-input" min="0" value={fours} onChange={(e) => setFours(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="sixes">Sixes</label>
              <input id="sixes" type="number" className="form-input" min="0" value={sixes} onChange={(e) => setSixes(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="overs-bowled">Overs Bowled (e.g. 3.2)</label>
              <input id="overs-bowled" type="number" step="0.1" max="20" min="0" className="form-input" value={oversBowled} onChange={(e) => setOversBowled(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="runs-conceded">Runs Conceded</label>
              <input id="runs-conceded" type="number" className="form-input" min="0" value={runsConceded} onChange={(e) => setRunsConceded(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="wickets-taken">Wickets Taken</label>
              <input id="wickets-taken" type="number" className="form-input" min="0" value={wicketsTaken} onChange={(e) => setWicketsTaken(e.target.value)} required />
            </div>
            <div className="form-group" style={{ justifyContent: 'center' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', height: '100%' }}>
                <input 
                  type="checkbox" 
                  checked={isPlayerOfMatch} 
                  onChange={(e) => setIsPlayerOfMatch(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                Player of the Match? 🏆
              </label>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="button" onClick={() => setShowAddStats(false)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={statsSaving}>
                {statsSaving ? 'Saving Stats...' : 'Save Performance'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Career Aggregation Dashboards */}
      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* Batting Card */}
        <div className="glass-card">
          <h3 className="title-gradient" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', marginBottom: '1.25rem', fontSize: '1.4rem' }}>
            Batting Dashboard 🏏
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Runs</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-primary)' }}>{player.totalRuns}</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Batting Average</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)' }}>{player.battingAverage}</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Strike Rate</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)' }}>{player.battingStrikeRate}%</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sixes / Fours</div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                {player.sixesCount} <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '400' }}>/</span> {player.foursCount}
              </div>
            </div>
          </div>
        </div>

        {/* Bowling Card */}
        <div className="glass-card">
          <h3 className="title-gradient" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', marginBottom: '1.25rem', fontSize: '1.4rem' }}>
            Bowling Dashboard 🎯
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Wickets</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-secondary)' }}>{player.wicketsTaken}</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Bowling Economy</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)' }}>{player.bowlingEconomy}</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Overs Bowled</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)' }}>{player.oversBowled}</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>POM Awards</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-warning)' }}>🏆 {player.playerOfMatchAwards}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Match History logs */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 className="title-gradient" style={{ marginBottom: '1.25rem', fontSize: '1.5rem' }}>Match-By-Match History</h3>
        
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
            No matches recorded for this player yet.
          </p>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Runs</th>
                  <th>Balls</th>
                  <th>4s</th>
                  <th>6s</th>
                  <th>Overs</th>
                  <th>Conceded</th>
                  <th>Wickets</th>
                  <th>Awards</th>
                </tr>
              </thead>
              <tbody>
                {history.map((match) => (
                  <tr key={match.id}>
                    <td>{match.matchDate}</td>
                    <td style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{match.runsScored}</td>
                    <td>{match.ballsFaced}</td>
                    <td>{match.fours}</td>
                    <td>{match.sixes}</td>
                    <td>{match.oversBowled}</td>
                    <td>{match.runsConceded}</td>
                    <td style={{ fontWeight: '700', color: 'var(--color-secondary)' }}>{match.wicketsTaken}</td>
                    <td>
                      {match.playerOfMatch && (
                        <span className="badge badge-capped" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--color-warning)', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
                          🏆 Player of Match
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
