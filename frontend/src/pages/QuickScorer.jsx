import React, { useState } from 'react';
import './QuickScorer.css';

/**
 * Client-Side Quick Scorer Utility.
 * Allows quick tracking of custom matches in-memory with Undo, Reset, Target, and Overs options.
 */
export default function QuickScorer() {
  const [runs, setRuns] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [balls, setBalls] = useState(0);
  const [maxOvers, setMaxOvers] = useState(20);
  const [target, setTarget] = useState(0);
  const [history, setHistory] = useState([]); // Stack of previous states for Undo

  // Convert balls to overs decimal format
  const getOversDecimal = (totalBalls) => {
    const whole = Math.floor(totalBalls / 6);
    const rem = totalBalls % 6;
    return `${whole}.${rem}`;
  };

  const currentOversStr = getOversDecimal(balls);

  const saveStateToHistory = (eventText, currentRuns, currentWickets, currentBalls) => {
    const logItem = {
      id: Date.now() + Math.random().toString(36).substr(2, 9),
      overStr: getOversDecimal(currentBalls),
      eventText,
      runs: currentRuns,
      wickets: currentWickets,
      balls: currentBalls
    };
    setHistory((prev) => [logItem, ...prev]);
  };

  const handleAction = (type, actionRuns = 0) => {
    let nextRuns = runs;
    let nextWickets = wickets;
    let nextBalls = balls;
    let eventText = '';

    // Wickets cap at 10
    if (type === 'WICKET' && wickets >= 10) {
      alert('All out! Maximum 10 wickets reached.');
      return;
    }

    // Overs limit check
    if (type !== 'WIDE' && type !== 'NO_BALL' && balls >= maxOvers * 6) {
      alert(`Maximum overs limit (${maxOvers}) reached!`);
      return;
    }

    switch (type) {
      case 'DOT':
        nextBalls += 1;
        eventText = `Over ${getOversDecimal(nextBalls)}: Dot ball`;
        break;
      case 'RUNS':
        nextRuns += actionRuns;
        nextBalls += 1;
        eventText = `Over ${getOversDecimal(nextBalls)}: ${actionRuns} run${actionRuns > 1 ? 's' : ''}`;
        break;
      case 'WIDE':
        nextRuns += 1 + actionRuns; // 1 penalty + runs run
        eventText = `Over ${currentOversStr}: Wide (+${1 + actionRuns} extra)`;
        break;
      case 'NB':
        nextRuns += 1 + actionRuns; // 1 penalty + runs off bat
        eventText = `Over ${currentOversStr}: No Ball (+${1 + actionRuns} run/extra)`;
        break;
      case 'WICKET':
        nextWickets += 1;
        nextBalls += 1;
        eventText = `Over ${getOversDecimal(nextBalls)}: WICKET! 🔴`;
        break;
      default:
        return;
    }

    setRuns(nextRuns);
    setWickets(nextWickets);
    setBalls(nextBalls);
    saveStateToHistory(eventText, runs, wickets, balls);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    
    // The top log in history represents the action we just performed,
    // and its runs/wickets/balls store the state *before* that action.
    const lastState = history[0];
    setRuns(lastState.runs);
    setWickets(lastState.wickets);
    setBalls(lastState.balls);
    setHistory((prev) => prev.slice(1));
  };

  const handleReset = () => {
    if (window.confirm('Reset scorecard back to 0.0 overs?')) {
      setRuns(0);
      setWickets(0);
      setBalls(0);
      setTarget(0);
      setHistory([]);
    }
  };

  const handleSetTarget = () => {
    const val = prompt('Enter target runs (e.g. 150):', target || '');
    if (val === null) return;
    const parsed = parseInt(val);
    if (!isNaN(parsed) && parsed >= 0) {
      setTarget(parsed);
    } else {
      setTarget(0);
    }
  };

  const handleSetOvers = () => {
    const val = prompt('Enter maximum overs (e.g. 20, 5):', maxOvers);
    if (val === null) return;
    const parsed = parseInt(val);
    if (!isNaN(parsed) && parsed > 0) {
      setMaxOvers(parsed);
    }
  };

  const runsNeeded = target - runs;
  const totalBallsLimit = maxOvers * 6;
  const ballsRemaining = totalBallsLimit - balls;

  return (
    <div className="quick-scorer-page">
      <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Quick Scorer</h1>
        <p style={{ color: 'var(--text-secondary)' }}>A client-side in-memory scoring engine for custom matches</p>
      </div>

      <div className="quick-scorer-card">
        {/* Left Glow Display Panel */}
        <div className="scorer-display-panel">
          <div className="overs-header">
            OVERS {currentOversStr} / {maxOvers}.0
          </div>
          <div className="score-neon">
            {runs}/{wickets}
          </div>
          {target > 0 && (
            <div className="target-badge">
              {runsNeeded <= 0 ? (
                <span style={{ color: 'var(--color-success)' }}>Target Chased! 🎉</span>
              ) : ballsRemaining <= 0 ? (
                <span style={{ color: 'var(--color-danger)' }}>Defended Successfully! 🏁</span>
              ) : (
                <span>Need {runsNeeded} runs in {ballsRemaining} balls</span>
              )}
            </div>
          )}
          <div className="current-over-label">Current Over</div>
        </div>

        {/* Right Button Panel */}
        <div className="scorer-control-panel">
          {/* Controls Grid */}
          <div className="controls-grid">
            <button onClick={() => handleAction('DOT')} className="control-btn run-btn">Dot</button>
            <button onClick={() => handleAction('RUNS', 1)} className="control-btn run-btn">1</button>
            <button onClick={() => handleAction('RUNS', 2)} className="control-btn run-btn">2</button>
            <button onClick={() => handleAction('RUNS', 3)} className="control-btn run-btn">3</button>
            <button onClick={() => handleAction('RUNS', 4)} className="control-btn boundary-btn">4</button>
            <button onClick={() => handleAction('RUNS', 6)} className="control-btn boundary-btn">6</button>
            
            <button onClick={() => handleAction('WIDE')} className="control-btn extra-btn">Wide</button>
            <button onClick={() => handleAction('NB')} className="control-btn extra-btn">NB</button>
            <button onClick={() => handleAction('WICKET')} className="control-btn wicket-btn">Wicket</button>
          </div>

          {/* Action Row */}
          <div className="action-row">
            <button onClick={handleUndo} disabled={history.length === 0} className="action-btn">Undo</button>
            <button onClick={handleSetTarget} className="action-btn">Target</button>
            <button onClick={handleSetOvers} className="action-btn">Overs</button>
            <button onClick={handleReset} className="action-btn">Reset</button>
          </div>

          {/* Match Log */}
          <div className="log-section">
            <div className="log-header">
              <span>MATCH LOG</span>
              <span className="log-subtitle">LATEST FIRST</span>
            </div>
            <div className="log-list">
              {history.length === 0 ? (
                <div className="log-empty">No history yet</div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="log-item">
                    <span className="log-over">[{item.overStr}]</span>
                    <span className="log-text">{item.eventText}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
