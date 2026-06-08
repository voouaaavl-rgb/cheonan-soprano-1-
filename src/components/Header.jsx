import React from 'react';
import './Header.css';

export default function Header({ videoCount }) {
  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-icon">✦</span>
          <span className="logo-text">Cheonan<span className="logo-accent">Cut</span></span>
        </div>
        <span className="logo-sub">Travel Video Manager</span>
      </div>
      <div className="header-center">
        <span className="header-tag">천안시 관광</span>
        <span className="header-divider">·</span>
        <span className="header-tag-en">Cheonan City Tourism</span>
      </div>
      <div className="header-right">
        <div className="header-stat">
          <span className="stat-num">{videoCount}</span>
          <span className="stat-label">Reels</span>
        </div>
        <div className="header-dot" />
        <span className="header-hint">Press <kbd>F</kbd> to add video</span>
      </div>
    </header>
  );
}
