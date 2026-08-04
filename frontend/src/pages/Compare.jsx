import React, { useState, useEffect } from 'react';
import api from '../api';

/**
 * Player Comparison Dashboard.
 * Renders side-by-side comparisons of batting and bowling metrics.
 * Dynamically highlights the stronger metric value (e.g., lower economy, higher strike rate).
 */
export default function Compare() {
  const [playerList, setPlayerList] = useState([]);
  const [player1Id, setPlayer1Id] = useState('');
  const [player2Id, setPlayer2Id] = useState('');
  
  const [player1, setPlayer1] = useState(null);
  const [player2, setPlayer2] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      // Fetch all players to fill the dropdown menus
      const response = await api.get('/api/players', {
        params: { page: 0, size: 100, sortBy: 'name', sortDir: 'asc' }
      });
      setPlayerList(response.data.content);
    } catch (err) {
      console.error('Error fetching player dropdowns:', err);
    }
  };

  const handleCompare = async () => {
    if (!player1Id || !player2Id) return;
    setLoading(true);
    try {
      const response = await api.get('/api/leaderboard/compare', {
        params: { player1: player1Id, player2: player2Id }
      });
      setPlayer1(response.data.player1);
      setPlayer2(response.data.player2);
    } catch (err) {
      alert(err.response?.data || 'Failed to fetch comparison.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to compare and highlight superior values (higher is better)
  const renderRow = (label, val1, val2, suffix = '', lowerIsBetter = false) => {
    let style1 = {};
    let style2 = {};

    const num1 = parseFloat(val1) || 0;
    const num2 = parseFloat(val2) || 0;

    if (num1 !== num2) {
      if (lowerIsBetter) {
        if (num1 < num2 && num1 > 0) {
          style1 = { color: 'var(--color-success)', fontWeight: '700' };
        } else if (num2 < num1 && num2 > 0) {
          style2 = { color: 'var(--color-success)', fontWeight: '700' };
        }
      } else {
        if (num1 > num2) {
          style1 = { color: 'var(--color-success)', fontWeight: '700' };
        } else {
          style2 = { color: 'var(--color-success)', fontWeight: '700' };
        }
      }
    }

    return (
      <tr key={label}>
        <td style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>{label}</td>
        <td style={style1}>{val1}{suffix}</td>
        <td style={style2}>{val2}{suffix}</td>
      </tr>
    );
  };

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Player Head-to-Head</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Select any two players to compare their career aggregates</p>
      </div>

      {/* Select Box Bar */}
      <div className="glass-card" style={{ display: 'flex', gap: '2rem', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
        <div style={{ flex: '1 1 250px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label className="form-label">Player 1</label>
          <select className="form-select" value={player1Id} onChange={(e) => setPlayer1Id(e.target.value)}>
            <option value="">Select a player...</option>
            {playerList.map(p => (
              <option key={p.id} value={p.id} disabled={p.id === player2Id}>{p.name} ({p.team})</option>
            ))}
          </select>
        </div>

        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-muted)' }}>VS</div>

        <div style={{ flex: '1 1 250px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label className="form-label">Player 2</label>
          <select className="form-select" value={player2Id} onChange={(e) => setPlayer2Id(e.target.value)}>
            <option value="">Select a player...</option>
            {playerList.map(p => (
              <option key={p.id} value={p.id} disabled={p.id === player1Id}>{p.name} ({p.team})</option>
            ))}
          </select>
        </div>

        <button 
          className="btn btn-primary" 
          onClick={handleCompare} 
          disabled={loading || !player1Id || !player2Id}
          style={{ height: '46px', marginTop: '1.6rem', alignSelf: 'flex-start' }}
        >
          {loading ? 'Comparing...' : 'Compare ⚔️'}
        </button>
      </div>

      {/* Comparison Grid */}
      {player1 && player2 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          {/* Header Avatars */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1.2fr', gap: '1rem', alignItems: 'center', textAlign: 'center' }}>
            <div className="glass-card" style={{ padding: '1rem' }}>
              <img 
                src={player1.imageUrl || 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=120&h=120&fit=crop'} 
                alt={player1.name} 
                style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-primary)' }} 
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=120&h=120&fit=crop';
                }}
              />
              <h3 style={{ marginTop: '0.5rem' }}>{player1.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{player1.team}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span className="badge badge-capped" style={{ alignSelf: 'center', background: 'rgba(245,158,11,0.15)', color: 'var(--color-warning)' }}>Metrics Battle</span>
            </div>

            <div className="glass-card" style={{ padding: '1rem' }}>
              <img 
                src={player2.imageUrl || 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=120&h=120&fit=crop'} 
                alt={player2.name} 
                style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-secondary)' }} 
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=120&h=120&fit=crop';
                }}
              />
              <h3 style={{ marginTop: '0.5rem' }}>{player2.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{player2.team}</p>
            </div>
          </div>

          {/* Metrics Table */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Stat / Metric</th>
                    <th>{player1.name}</th>
                    <th>{player2.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Bio Info */}
                  {renderRow('Age', player1.age, player2.age, ' yrs', true)}
                  {renderRow('Jersey Number', player1.jerseyNumber, player2.jerseyNumber)}
                  {renderRow('Auction Base Price', player1.basePrice, player2.basePrice, ' Cr')}
                  {renderRow('Matches Played', player1.totalMatches, player2.totalMatches)}
                  
                  {/* Batting Info */}
                  <tr style={{ background: 'rgba(56,189,248,0.03)' }}>
                    <td colSpan="3" style={{ fontWeight: '700', letterSpacing: '0.05em', color: 'var(--color-primary)', fontSize: '0.85rem' }}>BATTING STATS</td>
                  </tr>
                  {renderRow('Total Runs', player1.totalRuns, player2.totalRuns)}
                  {renderRow('Batting Average', player1.battingAverage, player2.battingAverage)}
                  {renderRow('Batting Strike Rate', player1.battingStrikeRate, player2.battingStrikeRate, '%')}
                  {renderRow('Sixes Hit', player1.sixesCount, player2.sixesCount)}
                  {renderRow('Fours Hit', player1.foursCount, player2.foursCount)}

                  {/* Bowling Info */}
                  <tr style={{ background: 'rgba(129,140,248,0.03)' }}>
                    <td colSpan="3" style={{ fontWeight: '700', letterSpacing: '0.05em', color: 'var(--color-secondary)', fontSize: '0.85rem' }}>BOWLING STATS</td>
                  </tr>
                  {renderRow('Wickets Taken', player1.wicketsTaken, player2.wicketsTaken)}
                  {renderRow('Bowling Economy', player1.bowlingEconomy, player2.bowlingEconomy, '', true)}
                  {renderRow('Overs Bowled', player1.oversBowled, player2.oversBowled)}
                  {renderRow('POM Awards', player1.playerOfMatchAwards, player2.playerOfMatchAwards, ' 🏆')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
