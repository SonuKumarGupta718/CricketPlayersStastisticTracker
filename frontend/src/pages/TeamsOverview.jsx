import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

/**
 * Teams Overview Page.
 * Aggregates player stats dynamically into team profiles.
 * Features expanding accordion rosters.
 */
export default function TeamsOverview() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTeam, setExpandedTeam] = useState(null);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/tournaments/teams');
      setTeams(response.data);
    } catch (err) {
      console.error('Error fetching teams overview:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (teamName) => {
    if (expandedTeam === teamName) {
      setExpandedTeam(null);
    } else {
      setExpandedTeam(teamName);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Loading teams overview...</h2></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>IPL Teams Directory</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Click on any team to view their roster details and squad statistics</p>
      </div>

      {teams.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No teams registered or players seeded yet!</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {teams.map((team) => {
            const isExpanded = expandedTeam === team.teamName;
            
            return (
              <div 
                key={team.teamName} 
                className="glass-card" 
                style={{ 
                  padding: '1.5rem',
                  borderColor: isExpanded ? 'var(--color-primary)' : 'var(--border-subtle)'
                }}
              >
                {/* Accordion Trigger Header */}
                <div 
                  onClick={() => toggleExpand(team.teamName)}
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{team.teamName}</h2>
                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Squad Size: <strong style={{ color: 'var(--color-primary)' }}>{team.totalPlayers} Players</strong>
                      </span>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Average Age: <strong style={{ color: 'var(--color-secondary)' }}>{team.averageAge} Years</strong>
                      </span>
                    </div>
                  </div>
                  
                  <span style={{ 
                    fontSize: '1.5rem', 
                    color: 'var(--color-primary)',
                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease-in-out'
                  }}>
                    ▶
                  </span>
                </div>

                {/* Collapsible squad table panel */}
                {isExpanded && (
                  <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Squad Roster</h3>
                    
                    <div className="table-container">
                      <table className="glass-table">
                        <thead>
                          <tr>
                            <th>Jersey</th>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Age</th>
                            <th>Base Price</th>
                            <th>Type</th>
                            <th>Profile</th>
                          </tr>
                        </thead>
                        <tbody>
                          {team.players.map((player) => (
                            <tr key={player.id}>
                              <td style={{ fontWeight: '700' }}>#{player.jerseyNumber}</td>
                              <td>{player.name}</td>
                              <td>
                                <span className="badge badge-capped">{player.role}</span>
                              </td>
                              <td>{player.age} yrs</td>
                              <td>{player.basePrice} Cr</td>
                              <td>
                                <span className={`badge ${player.isCapped ? 'badge-capped' : 'badge-uncapped'}`}>
                                  {player.isCapped ? 'Capped' : 'Uncapped'}
                                </span>
                              </td>
                              <td>
                                <Link to={`/players/${player.id}`} className="btn btn-secondary" style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}>
                                  View profile
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
