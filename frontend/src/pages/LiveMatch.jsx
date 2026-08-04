import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

/**
 * Live Match & Interactive Scoring Board Page.
 * Guest View: Renders real-time running scorecards, player score tables, and over logs.
 * Admin Panel: Adds select selectors for striker/non-striker/bowler, runs buttons, wickets,
 * and forms to switch innings or save/conclude the match with Points Table distribution.
 */
export default function LiveMatch({ isLoggedIn }) {
  const [matchState, setMatchState] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Active inputs in Admin state
  const [strikerId, setStrikerId] = useState('');
  const [nonStrikerId, setNonStrikerId] = useState('');
  const [bowlerId, setBowlerId] = useState('');
  const [recording, setRecording] = useState(false);

  // End Match Form State
  const [showEndForm, setShowEndForm] = useState(false);
  const [winnerTeam, setWinnerTeam] = useState('');
  const [loserTeam, setLoserTeam] = useState('');
  const [pomPlayerId, setPomPlayerId] = useState('');
  const [resultText, setResultText] = useState('');
  const [savingMatch, setSavingMatch] = useState(false);

  useEffect(() => {
    fetchActiveMatch();
    const interval = setInterval(fetchActiveMatch, 10000); // Polling every 10s for live updates
    return () => clearInterval(interval);
  }, []);

  const fetchActiveMatch = async () => {
    try {
      const response = await api.get('/api/live/active');
      if (response.status === 200 && response.data) {
        setMatchState(response.data);
        
        // Auto-select players in dropdowns if already present in state
        if (response.data.strikerId) setStrikerId(response.data.strikerId);
        if (response.data.nonStrikerId) setNonStrikerId(response.data.nonStrikerId);
        if (response.data.bowlerId) setBowlerId(response.data.bowlerId);
      } else {
        setMatchState(null);
      }
    } catch (err) {
      console.error('Error fetching live match:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordBall = async (type, runs) => {
    if (!strikerId || !nonStrikerId || !bowlerId) {
      alert('Please select Striker, Non-Striker, and Bowler first!');
      return;
    }
    if (strikerId === nonStrikerId) {
      alert('Striker and Non-Striker must be different players!');
      return;
    }

    setRecording(true);
    try {
      const response = await api.post('/api/live/ball', null, {
        params: {
          matchId: matchState.id,
          type,
          runs,
          strikerId,
          nonStrikerId,
          bowlerId
        }
      });
      setMatchState(response.data);
      
      // Reset striker in dropdown if striker got out (strikerId becomes null in state)
      if (!response.data.strikerId) {
        setStrikerId('');
      } else {
        setStrikerId(response.data.strikerId);
      }
      setNonStrikerId(response.data.nonStrikerId || '');
      setBowlerId(response.data.bowlerId || '');
    } catch (err) {
      alert(err.response?.data || 'Failed to record ball.');
    } finally {
      setRecording(false);
    }
  };

  const handleSwitchInnings = async () => {
    if (window.confirm('Are you sure you want to finish 1st Innings and switch to Chase?')) {
      try {
        const response = await api.post(`/api/live/innings/switch?matchId=${matchState.id}`);
        setMatchState(response.data);
        setStrikerId('');
        setNonStrikerId('');
        setBowlerId('');
      } catch (err) {
        alert(err.response?.data || 'Failed to switch innings.');
      }
    }
  };

  const handleEndMatchSubmit = async (e) => {
    e.preventDefault();
    if (!winnerTeam || !loserTeam) {
      alert('Please select winner and loser teams!');
      return;
    }
    if (!resultText) {
      alert('Please enter match outcome description!');
      return;
    }

    setSavingMatch(true);
    try {
      await api.post('/api/live/end', null, {
        params: {
          matchId: matchState.id,
          resultText,
          winnerTeam,
          loserTeam,
          pomPlayerId: pomPlayerId || ''
        }
      });
      navigate('/tournament');
    } catch (err) {
      alert(err.response?.data || 'Failed to complete match.');
    } finally {
      setSavingMatch(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Syncing Live scoring board...</h2></div>;
  }

  if (!matchState) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏟️</div>
        <h2>No Active Live Matches</h2>
        <p style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          There is no live scoring session active. Go to the Tournament Center to check schedules or start an upcoming fixture.
        </p>
        <button onClick={() => navigate('/tournament')} className="btn btn-primary">
          Go to Tournament Page
        </button>
      </div>
    );
  }

  // Calculate helpers
  const oversDecimal = Math.floor(matchState.balls / 6) + (matchState.balls % 6) / 10;
  const runRate = matchState.balls > 0 ? ((matchState.runs / matchState.balls) * 6).toFixed(2) : '0.00';
  
  const targetRuns = matchState.target;
  const runsNeeded = targetRuns - matchState.runs;
  const ballsRemaining = (matchState.innings === 2) ? 120 - matchState.balls : 0; // Simplified 20-over match

  const battingRoster = matchState.playerStatsList.filter(p => p.team === matchState.battingTeam);
  const bowlingRoster = matchState.playerStatsList.filter(p => p.team === matchState.bowlingTeam);

  const activeStriker = matchState.playerStatsList.find(p => p.playerId === strikerId);
  const activeNonStriker = matchState.playerStatsList.find(p => p.playerId === nonStrikerId);
  const activeBowler = matchState.playerStatsList.find(p => p.playerId === bowlerId);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>Live Scoreboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Live scoring: {matchState.teamA} vs {matchState.teamB}</p>
        </div>
        <span className="badge badge-danger" style={{ animation: 'pulse 1.5s infinite', background: 'rgba(239,68,68,0.15)', color: 'var(--color-danger)' }}>
          🔴 LIVE SCORING
        </span>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      {/* Main Scorecard Header */}
      <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%)' }}>
        <h2 style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
          {matchState.battingTeam} Innings {matchState.innings === 2 && '(Chasing Target: ' + targetRuns + ')'}
        </h2>
        <div style={{ fontSize: '4.5rem', fontWeight: '800', fontFamily: 'var(--font-display)', margin: '0.5rem 0' }}>
          {matchState.runs} <span style={{ color: 'var(--text-secondary)', fontWeight: '400', fontSize: '3rem' }}>/ {matchState.wickets}</span>
        </div>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
          Overs: <strong>{oversDecimal}</strong> / 20.0 (Run Rate: {runRate})
        </p>

        {matchState.innings === 2 && (
          <div style={{ 
            display: 'inline-block',
            marginTop: '0.5rem',
            background: 'rgba(245, 158, 11, 0.1)', 
            border: '1px solid rgba(245, 158, 11, 0.3)', 
            padding: '0.5rem 1.5rem', 
            borderRadius: '9999px',
            color: 'var(--color-warning)',
            fontWeight: '700',
            fontSize: '1.05rem'
          }}>
            {runsNeeded <= 0 ? (
              <span>🎉 {matchState.battingTeam} has won the match!</span>
            ) : ballsRemaining <= 0 ? (
              <span>🏁 Match Finished! {matchState.bowlingTeam} won!</span>
            ) : (
              <span>Target: Need {runsNeeded} runs off {ballsRemaining} balls</span>
            )}
          </div>
        )}

        {matchState.innings === 2 && (
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            1st Innings: {matchState.bowlingTeam} scored {matchState.teamARuns}/{matchState.teamAWickets} ({Math.floor(matchState.teamABalls/6)}.{matchState.teamABalls%6} ov)
          </div>
        )}
      </div>

      {/* Current Partnerships and Bowling Details */}
      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* Batsmen at Crease */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 className="title-gradient" style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>At the Crease 🏏</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: activeStriker ? '700' : '400', color: activeStriker ? 'var(--color-primary)' : 'var(--text-secondary)' }}>
              <span>Striker: {activeStriker ? activeStriker.playerName + ' *' : 'Not Selected'}</span>
              <span>{activeStriker ? `${activeStriker.runsScored} (${activeStriker.ballsFaced}b) | 4s: ${activeStriker.fours} 6s: ${activeStriker.sixes}` : '-'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: activeNonStriker ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
              <span>Non-Striker: {activeNonStriker ? activeNonStriker.playerName : 'Not Selected'}</span>
              <span>{activeNonStriker ? `${activeNonStriker.runsScored} (${activeNonStriker.ballsFaced}b) | 4s: ${activeNonStriker.fours} 6s: ${activeNonStriker.sixes}` : '-'}</span>
            </div>
          </div>
        </div>

        {/* Bowler Spell */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 className="title-gradient" style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>Bowler Spell 🎯</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%', paddingBottom: '1rem' }}>
            <div>
              <div style={{ fontWeight: '700', fontSize: '1.1rem', color: activeBowler ? 'var(--color-secondary)' : 'var(--text-secondary)' }}>
                {activeBowler ? activeBowler.playerName : 'Not Selected'}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Current Spell</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>
                {activeBowler ? activeBowler.wicketsTaken : '0'} <span style={{ fontWeight: '400', color: 'var(--text-muted)', fontSize: '1.1rem' }}>Wkts</span>
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {activeBowler ? `${activeBowler.oversBowled} ov | ${activeBowler.runsConceded} runs conceded` : '0 ov | 0 runs'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Over Logs */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <strong style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-display)', fontSize: '0.95rem', textTransform: 'uppercase' }}>This Over:</strong>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {matchState.recentBalls.length === 0 ? (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Waiting for first ball...</span>
          ) : (
            matchState.recentBalls.map((ball, idx) => (
              <span 
                key={idx} 
                style={{ 
                  display: 'inline-flex', 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%', 
                  background: ball === 'W' ? 'var(--color-danger)' : ball === '6' || ball === '4' ? 'var(--color-primary)' : 'rgba(255,255,255,0.06)',
                  color: ball === 'W' || ball === '6' || ball === '4' ? '#0b0f19' : 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  fontWeight: '800', 
                  fontSize: '0.85rem', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}
              >
                {ball}
              </span>
            ))
          )}
        </div>
      </div>

      {/* ADMIN CONTROLS PANEL */}
      {isLoggedIn && !showEndForm && (
        <div className="glass-card" style={{ borderColor: 'var(--color-primary)', marginBottom: '2.5rem' }}>
          <h3 className="title-gradient" style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Scoring Panel (Admin)</h3>

          {/* Player Selectors */}
          <div className="grid-3" style={{ marginBottom: '2rem' }}>
            <div className="form-group">
              <label className="form-label">Active Striker (*)</label>
              <select className="form-select" value={strikerId} onChange={(e) => setStrikerId(e.target.value)}>
                <option value="">Select Striker...</option>
                {battingRoster.map(p => (
                  <option key={p.playerId} value={p.playerId} disabled={p.playerId === nonStrikerId}>{p.playerName}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Non-Striker</label>
              <select className="form-select" value={nonStrikerId} onChange={(e) => setNonStrikerId(e.target.value)}>
                <option value="">Select Non-Striker...</option>
                {battingRoster.map(p => (
                  <option key={p.playerId} value={p.playerId} disabled={p.playerId === strikerId}>{p.playerName}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Bowler</label>
              <select className="form-select" value={bowlerId} onChange={(e) => setBowlerId(e.target.value)}>
                <option value="">Select Bowler...</option>
                {bowlingRoster.map(p => (
                  <option key={p.playerId} value={p.playerId}>{p.playerName}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Scoring Buttons */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <span className="form-label" style={{ display: 'block', marginBottom: '0.75rem' }}>Runs scored off bat:</span>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {[0, 1, 2, 3, 4, 6].map(runs => (
                  <button 
                    key={runs} 
                    onClick={() => handleRecordBall('NORMAL', runs)} 
                    disabled={recording}
                    className="btn btn-secondary" 
                    style={{ width: '50px', height: '50px', borderRadius: '50%', fontSize: '1.1rem', fontWeight: '700', border: '1px solid var(--color-primary)', color: 'var(--color-primary)' }}
                  >
                    {runs}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => handleRecordBall('WIDE', 0)} disabled={recording} className="btn btn-secondary" style={{ borderColor: 'var(--color-warning)', color: 'var(--color-warning)' }}>
                  +1 Wide (Wd)
                </button>
                <button onClick={() => handleRecordBall('NO_BALL', 0)} disabled={recording} className="btn btn-secondary" style={{ borderColor: 'var(--color-warning)', color: 'var(--color-warning)' }}>
                  +1 No Ball (Nb)
                </button>
                <button onClick={() => handleRecordBall('WICKET', 0)} disabled={recording} className="btn btn-danger">
                  🔴 Out / Wicket (W)
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {matchState.innings === 1 && (
                  <button onClick={handleSwitchInnings} className="btn btn-secondary" style={{ borderColor: 'var(--color-success)', color: 'var(--color-success)' }}>
                    🔄 Switch Innings
                  </button>
                )}
                <button onClick={() => {
                  setWinnerTeam(matchState.teamA);
                  setLoserTeam(matchState.teamB);
                  setShowEndForm(true);
                }} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#fff' }}>
                  💾 End & Save Match
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* End Match Form overlay / drawer */}
      {isLoggedIn && showEndForm && (
        <div className="glass-card" style={{ borderColor: 'var(--color-success)', marginBottom: '2.5rem' }}>
          <h3 className="title-gradient" style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Conclude Match Settings</h3>
          
          <form onSubmit={handleEndMatchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Winner Team</label>
              <select className="form-select" value={winnerTeam} onChange={(e) => {
                setWinnerTeam(e.target.value);
                setLoserTeam(e.target.value === matchState.teamA ? matchState.teamB : matchState.teamA);
              }}>
                <option value={matchState.teamA}>{matchState.teamA}</option>
                <option value={matchState.teamB}>{matchState.teamB}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Loser Team</label>
              <input type="text" className="form-input" value={loserTeam} readOnly style={{ background: 'rgba(0,0,0,0.3)', color: 'var(--text-muted)' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Player of the Match (POM)</label>
              <select className="form-select" value={pomPlayerId} onChange={(e) => setPomPlayerId(e.target.value)}>
                <option value="">Select POM player...</option>
                {matchState.playerStatsList.map(p => (
                  <option key={p.playerId} value={p.playerId}>{p.playerName} ({p.team})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Result Description Text</label>
              <input 
                type="text" 
                className="form-input" 
                value={resultText} 
                onChange={(e) => setResultText(e.target.value)} 
                placeholder="e.g. CSK won by 6 wickets" 
                required 
              />
            </div>

            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowEndForm(false)} className="btn btn-secondary">
                Go Back to Board
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingMatch} style={{ background: 'var(--color-success)', color: '#fff' }}>
                {savingMatch ? 'Saving Records...' : 'Conclude & Distribute Points 🏁'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Match Statistics Roster Display */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 className="title-gradient" style={{ marginBottom: '1.25rem', fontSize: '1.5rem' }}>Match Stats Overview</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          <div>
            <h4 style={{ color: 'var(--color-primary)', marginBottom: '0.75rem' }}>Batting Performers</h4>
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Player</th>
                    <th>Team</th>
                    <th>Runs</th>
                    <th>Balls</th>
                    <th>4s</th>
                    <th>6s</th>
                    <th>Strike Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {matchState.playerStatsList.filter(p => p.runsScored > 0 || p.ballsFaced > 0).map(p => (
                    <tr key={p.playerId}>
                      <td style={{ fontWeight: '600' }}>{p.playerName}</td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{p.team}</td>
                      <td style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{p.runsScored}</td>
                      <td>{p.ballsFaced}</td>
                      <td>{p.fours}</td>
                      <td>{p.sixes}</td>
                      <td>{p.ballsFaced > 0 ? ((p.runsScored / p.ballsFaced) * 100).toFixed(1) + '%' : '0.0%'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 style={{ color: 'var(--color-secondary)', marginBottom: '0.75rem' }}>Bowling Performers</h4>
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Player</th>
                    <th>Team</th>
                    <th>Overs</th>
                    <th>Conceded</th>
                    <th>Wickets</th>
                    <th>Economy</th>
                  </tr>
                </thead>
                <tbody>
                  {matchState.playerStatsList.filter(p => p.oversBowled > 0).map(p => (
                    <tr key={p.playerId}>
                      <td style={{ fontWeight: '600' }}>{p.playerName}</td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{p.team}</td>
                      <td>{p.oversBowled}</td>
                      <td>{p.runsConceded}</td>
                      <td style={{ fontWeight: '700', color: 'var(--color-secondary)' }}>{p.wicketsTaken}</td>
                      <td>
                        {(() => {
                          const whole = Math.floor(p.oversBowled);
                          const remaining = Math.round((p.oversBowled - whole) * 10);
                          const balls = whole * 6 + remaining;
                          return balls > 0 ? ((p.runsConceded / balls) * 6).toFixed(2) : '0.00';
                        })()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
