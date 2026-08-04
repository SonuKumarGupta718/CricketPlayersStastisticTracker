import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

/**
 * Player Create / Edit Form Page.
 * Handles form validation, player fields, and avatar uploading.
 */
export default function PlayerForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  // Form Fields State
  const [name, setName] = useState('');
  const [team, setTeam] = useState('Chennai Super Kings');
  const [role, setRole] = useState('Batsman');
  const [nationality, setNationality] = useState('Indian');
  const [battingStyle, setBattingStyle] = useState('Right-hand bat');
  const [bowlingStyle, setBowlingStyle] = useState('None');
  const [age, setAge] = useState(25);
  const [jerseyNumber, setJerseyNumber] = useState(1);
  const [basePrice, setBasePrice] = useState(1.0);
  const [description, setDescription] = useState('');
  const [isCapped, setIsCapped] = useState(true);
  const [countryFlagCode, setCountryFlagCode] = useState('IN');
  const [imageUrl, setImageUrl] = useState('');

  // Uploading status
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const roles = ['Batsman', 'Bowler', 'All-Rounder', 'Wicket-keeper'];
  const battingStyles = ['Right-hand bat', 'Left-hand bat'];
  
  useEffect(() => {
    if (isEditMode) {
      fetchPlayerDetails();
    }
  }, [id]);

  const fetchPlayerDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/players/${id}`);
      const p = response.data;
      setName(p.name);
      setTeam(p.team);
      setRole(p.role);
      setNationality(p.nationality);
      setBattingStyle(p.battingStyle);
      setBowlingStyle(p.bowlingStyle);
      setAge(p.age);
      setJerseyNumber(p.jerseyNumber);
      setBasePrice(p.basePrice);
      setDescription(p.description);
      setIsCapped(p.isCapped);
      setCountryFlagCode(p.countryFlagCode);
      setImageUrl(p.imageUrl);
    } catch (err) {
      console.error('Error fetching player details:', err);
      alert('Failed to load player information.');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    
    setUploading(true);
    try {
      const response = await api.post('/api/players/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      // Set image URL relative path received from server
      setImageUrl(response.data.imageUrl);
    } catch (err) {
      console.error('Error uploading image:', err);
      alert(err.response?.data || 'Failed to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name,
      team,
      role,
      nationality,
      battingStyle,
      bowlingStyle,
      age: parseInt(age),
      jerseyNumber: parseInt(jerseyNumber),
      basePrice: parseFloat(basePrice),
      description,
      isCapped,
      countryFlagCode,
      imageUrl
    };

    try {
      if (isEditMode) {
        await api.put(`/api/players/${id}`, payload);
      } else {
        await api.post('/api/players', payload);
      }
      navigate(isEditMode ? `/players/${id}` : '/');
    } catch (err) {
      alert(err.response?.data || 'Failed to save player details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Loading profile information...</h2></div>;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate(isEditMode ? `/players/${id}` : '/')} className="btn btn-secondary" style={{ marginBottom: '1.5rem' }}>
        Cancel
      </button>

      <div className="glass-card">
        <h2 className="title-gradient" style={{ fontSize: '2.2rem', marginBottom: '2rem' }}>
          {isEditMode ? `Edit Player: ${name}` : 'Register New Player'}
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="player-name">Full Name</label>
            <input 
              id="player-name"
              type="text" 
              className="form-input" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g. MS Dhoni"
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="player-team">IPL Team</label>
            <select id="player-team" className="form-select" value={team} onChange={(e) => setTeam(e.target.value)}>
              {teams.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="player-role">Primary Role</label>
            <select id="player-role" className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
              {roles.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="batting-style">Batting Style</label>
            <select id="batting-style" className="form-select" value={battingStyle} onChange={(e) => setBattingStyle(e.target.value)}>
              {battingStyles.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bowling-style">Bowling Style</label>
            <input 
              id="bowling-style"
              type="text" 
              className="form-input" 
              value={bowlingStyle} 
              onChange={(e) => setBowlingStyle(e.target.value)} 
              placeholder="e.g. Right-arm fast, Left-arm spin, None" 
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="player-age">Age</label>
            <input 
              id="player-age"
              type="number" 
              className="form-input" 
              min="15" 
              max="50" 
              value={age} 
              onChange={(e) => setAge(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="jersey-number">Jersey Number</label>
            <input 
              id="jersey-number"
              type="number" 
              className="form-input" 
              min="1" 
              max="999" 
              value={jerseyNumber} 
              onChange={(e) => setJerseyNumber(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="base-price">Base Price (in Crores)</label>
            <input 
              id="base-price"
              type="number" 
              step="0.05" 
              min="0" 
              className="form-input" 
              value={basePrice} 
              onChange={(e) => setBasePrice(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="flag-code">Country Flag Code (2 letters)</label>
            <input 
              id="flag-code"
              type="text" 
              className="form-input" 
              maxLength="3"
              value={countryFlagCode} 
              onChange={(e) => setCountryFlagCode(e.target.value.toUpperCase())} 
              placeholder="e.g. IN, AU, ENG"
              required 
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="player-desc">Biography / Description</label>
            <textarea 
              id="player-desc"
              className="form-textarea" 
              rows="4" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter some career description highlights..."
            ></textarea>
          </div>

          {/* Avatar Upload Area */}
          <div className="form-group" style={{ gridColumn: '1 / -1', background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '12px', border: '1px dashed var(--border-subtle)' }}>
            <span className="form-label">Player Profile Image</span>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginTop: '0.75rem' }}>
              <div>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  style={{ display: 'none' }} 
                  id="avatar-upload" 
                />
                <label htmlFor="avatar-upload" className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                  {uploading ? 'Uploading...' : '📁 Choose Photo'}
                </label>
              </div>
              
              {imageUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img 
                    src={imageUrl.startsWith('http') ? imageUrl : `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}${imageUrl}`} 
                    alt="Preview" 
                    style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--color-primary)' }} 
                  />
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-success)' }}>Upload complete!</span>
                </div>
              )}
            </div>
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={isCapped} 
                onChange={(e) => setIsCapped(e.target.checked)} 
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span className="form-label" style={{ margin: 0 }}>Capped Player (Represented national team)</span>
            </label>
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={() => navigate(isEditMode ? `/players/${id}` : '/')} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
              {saving ? 'Saving Profile...' : isEditMode ? 'Save Changes' : 'Register Player'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
