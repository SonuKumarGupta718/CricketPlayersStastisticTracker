import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

/**
 * Tournament Standings & Schedules Page.
 * Displays Points Table standings and upcoming match cards.
 * Enables admins to schedule new matches and start active scoring instances.
 */
export default function Tournament({ isLoggedIn }) {
  const [pointsTable, setPointsTable] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Schedule Match Form State
  const [showForm, setShowForm] = useState(false);
  const [teamA, setTeamA] = useState('Chennai Super Kings');
  const [teamB, setTeamB] = useState('Mumbai Indians');
  const [matchDate, setMatchDate] = useState('');
  const [scheduling, setScheduling] = useState(false);

  const teams = [
    'Chennai Super Kings',
    'Mumbai Indians',
    'Royal Challengers Bengaluru',
    'Kolkata Knight Riders',
    'Sunrisers Hyderabad',
    'Rajasthan Royals',
    'Gujarat Titans',
    'Lucknow Super Giants',
    'Delhi Capitals',
    'Punjab Kings'
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tableRes, scheduleRes] = await Promise.all([
        api.get('/api/tournaments/points-table'),
        api.get('/api/tournaments/schedule')
      ]);
      setPointsTable(tableRes.data);
      setSchedule(scheduleRes.data);
    } catch (err) {
      console.error('Error fetching tournament data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleMatch = async (e) => {
    e.preventDefault();
    if (teamA === teamB) {
      alert('A team cannot play against itself!');
      return;
    }
    if (!matchDate) {
      alert('Please select a match date!');
      return;
    }

    setScheduling(true);
    try {
      const payload = { teamA, teamB, matchDate };
      await api.post('/api/tournaments/schedule', payload);
      setMatchDate('');
      setShowForm(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data || 'Failed to schedule match.');
    } finally {
      setScheduling(false);
    }
  };

  const handleStartMatch = async (matchId) => {
    try {
      // Start the live scoring session in the backend
      await api.post(`/api/live/start?scheduledMatchId=${matchId}`);
      // Redirect to the live match center page
      navigate('/live');
    } catch (err) {
      alert(err.response?.data || 'Failed to start live scoring session.');
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Loading tournament data...</h2></div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Tournament Center</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Check points standings, schedulers, and match outcomes</p>
        </div>
        {isLoggedIn && (
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            📅 Schedule Match
          </button>
        )}
      </div>

      {/* Schedule Form */}
      {isLoggedIn && showForm && (
        <div className="glass-card" style={{ marginBottom: '2.5rem', borderColor: 'var(--color-primary)' }}>
          <h3 className="title-gradient" style={{ marginBottom: '1.25rem', fontSize: '1.4rem' }}>Schedule Upcoming Fixture</h3>
          
          <form onSubmit={handleScheduleMatch} style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Team A (Home)</label>
              <select className="form-select" value={teamA} onChange={(e) => setTeamA(e.target.value)}>
                {teams.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            
            <div style={{ paddingBottom: '0.8rem', fontWeight: '800', color: 'var(--text-muted)' }}>VS</div>

            <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
              <label className="form-label">Team B (Away)</label>
              <select className="form-select" value={teamB} onChange={(e) => setTeamB(e.target.value)}>
                {teams.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ flex: '1 1 180px', marginBottom: 0 }}>
              <label className="form-label">Match Date</label>
              <input type="date" className="form-input" value={matchDate} onChange={(e) => setMatchDate(e.target.value)} required />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={scheduling}>
                {scheduling ? 'Scheduling...' : 'Confirm'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid-3" style={{ alignItems: 'flex-start' }}>
        {/* Points Table standing - spans 2 columns on wide screens */}
        <div className="glass-card" style={{ gridColumn: 'span 2', padding: '1.5rem' }}>
          <h3 className="title-gradient" style={{ marginBottom: '1.25rem', fontSize: '1.5rem' }}>Standings Board standings</h3>
          
          {pointsTable.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No team standings logged yet.</p>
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
                  {pointsTable.map((team, index) => (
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

        {/* Schedule Fixtures - spans 1 column */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 className="title-gradient" style={{ marginBottom: '1.25rem', fontSize: '1.5rem' }}>Fixtures & Results</h3>
          
          {schedule.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No fixtures scheduled.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '550px', overflowY: 'auto', paddingRight: '0.25rem' }}>
              {schedule.map((match) => (
                <div 
                  key={match.id} 
                  style={{ 
                    background: 'rgba(0,0,0,0.25)', 
                    border: '1px solid var(--border-subtle)', 
                    borderRadius: '10px', 
                    padding: '1rem',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>{match.matchDate}</span>
                    
                    <span className={`badge ${
                      match.status === 'LIVE' ? 'badge-danger' : match.status === 'FINISHED' ? 'badge-capped' : 'badge-uncapped'
                    }`} style={{ 
                      fontSize: '0.65rem', 
                      background: match.status === 'LIVE' ? 'rgba(239, 68, 68, 0.15)' : match.status === 'FINISHED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
                      color: match.status === 'LIVE' ? 'var(--color-danger)' : match.status === 'FINISHED' ? 'var(--color-success)' : 'var(--text-secondary)',
                      borderColor: match.status === 'LIVE' ? 'rgba(239, 68, 68, 0.3)' : match.status === 'FINISHED' ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-subtle)'
                    }}>
                      {match.status}
                    </span>
                  </div>

                  <div style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    {match.teamA} <span style={{ color: 'var(--color-primary)', fontWeight: '400' }}>vs</span> {match.teamB}
                  </div>

                  {match.status === 'FINISHED' ? (
                    <div style={{ 
                      fontSize: '0.85rem', 
                      color: 'var(--color-warning)', 
                      fontWeight: '600',
                      background: 'rgba(245, 158, 11, 0.05)',
                      padding: '0.4rem',
                      borderRadius: '4px',
                      border: '1px solid rgba(245,158,11,0.15)'
                    }}>
                      🏆 {match.result}
                    </div>
                  ) : match.status === 'LIVE' ? (
                    <button onClick={() => navigate('/live')} className="btn btn-primary" style={{ width: '100%', padding: '0.4rem', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                      Watch Live Scoring 🔴
                    </button>
                  ) : (
                    isLoggedIn && (
                      <button 
                        onClick={() => handleStartMatch(match.id)} 
                        className="btn btn-primary" 
                        style={{ width: '100%', padding: '0.4rem', fontSize: '0.8rem', marginTop: '0.5rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#fff' }}
                      >
                        Start Match 🏏
                      </button>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
