import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

/**
 * Player Listing & Directory Page.
 * Handles paginated listings with search and drop-down filters.
 */
export default function PlayerList({ isLoggedIn }) {
  const [players, setPlayers] = useState([]);
  const [nameFilter, setNameFilter] = useState('');
  const [teamFilter, setTeamFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 8; // 8 players per page fits perfectly in standard layouts
  
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const teams = [
    'All',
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

  const roles = ['All', 'Batsman', 'Bowler', 'All-Rounder', 'Wicket-keeper'];

  useEffect(() => {
    fetchPlayers();
  }, [nameFilter, teamFilter, roleFilter, currentPage]);

  const fetchPlayers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/players', {
        params: {
          name: nameFilter,
          team: teamFilter === 'All' ? '' : teamFilter,
          role: roleFilter === 'All' ? '' : roleFilter,
          page: currentPage,
          size: pageSize,
          sortBy: 'name',
          sortDir: 'asc'
        }
      });
      setPlayers(response.data.content);
      setTotalPages(response.data.totalPages);
      setTotalElements(response.data.totalElements);
    } catch (err) {
      console.error('Error fetching players:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setCurrentPage(0); // Reset to first page on filter adjustment
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Player Profiles</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Explore stats and profiles of {totalElements} cricket players</p>
        </div>
        {isLoggedIn && (
          <button onClick={() => navigate('/admin/player/new')} className="btn btn-primary">
            ➕ Add Player
          </button>
        )}
      </div>

      {/* Filter Racks */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '2 1 250px' }}>
          <input 
            type="text" 
            placeholder="Search players by name..." 
            className="form-input"
            value={nameFilter}
            onChange={handleFilterChange(setNameFilter)}
          />
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <select className="form-select" value={teamFilter} onChange={handleFilterChange(setTeamFilter)}>
            <option disabled value="">Select Team</option>
            {teams.map(team => <option key={team} value={team}>{team}</option>)}
          </select>
        </div>
        <div style={{ flex: '1 1 150px' }}>
          <select className="form-select" value={roleFilter} onChange={handleFilterChange(setRoleFilter)}>
            <option disabled value="">Select Role</option>
            {roles.map(role => <option key={role} value={role}>{role}</option>)}
          </select>
        </div>
      </div>

      {/* Roster Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>⚡ Loading Player Directory...</div>
        </div>
      ) : players.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <h3>No players matching criteria found!</h3>
          <p style={{ marginTop: '0.5rem' }}>Try clearing your filters or search terms.</p>
        </div>
      ) : (
        <>
          <div className="grid-4">
            {players.map(player => (
              <div key={player.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                <span style={{ 
                  position: 'absolute', 
                  top: '12px', 
                  right: '12px', 
                  background: 'rgba(255,255,255,0.06)', 
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  color: 'var(--color-primary)'
                }} title="Jersey Number">
                  #{player.jerseyNumber}
                </span>

                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                  <img 
                    src={player.imageUrl || 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop'} 
                    alt={player.name}
                    style={{ 
                      width: '90px', 
                      height: '90px', 
                      borderRadius: '50%', 
                      objectFit: 'cover',
                      border: '2px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-lg)'
                    }} 
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop';
                    }}
                  />
                </div>

                <div style={{ textAlign: 'center', flexGrow: 1 }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{player.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                    {player.team}
                  </p>
                  
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.25rem' }}>
                    <span className="badge badge-capped">{player.role}</span>
                    <span className={`badge ${player.isCapped ? 'badge-capped' : 'badge-uncapped'}`}>
                      {player.isCapped ? 'Capped' : 'Uncapped'}
                    </span>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-around', 
                    background: 'rgba(0,0,0,0.2)', 
                    borderRadius: '8px', 
                    padding: '0.6rem 0.3rem', 
                    marginBottom: '1.25rem',
                    border: '1px solid rgba(255,255,255,0.02)'
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Matches</div>
                      <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{player.totalMatches}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Runs</div>
                      <div style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{player.totalRuns}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Wickets</div>
                      <div style={{ fontWeight: '700', color: 'var(--color-secondary)' }}>{player.wicketsTaken}</div>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => navigate(`/players/${player.id}`)} 
                  className="btn btn-secondary" 
                  style={{ width: '100%', fontSize: '0.85rem', padding: '0.5rem' }}
                >
                  View Profile 🔍
                </button>
              </div>
            ))}
          </div>

          {/* Pagination Drawer */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2.5rem' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
                style={{ padding: '0.5rem 1rem' }}
              >
                ◀ Prev
              </button>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                Page <strong style={{ color: 'var(--text-primary)' }}>{currentPage + 1}</strong> of {totalPages}
              </span>
              <button 
                className="btn btn-secondary" 
                onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                disabled={currentPage === totalPages - 1}
                style={{ padding: '0.5rem 1rem' }}
              >
                Next ▶
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
