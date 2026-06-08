import React from 'react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="app-footer">
      <span>© 2025 Cheonan City Tourism · Travel Video Manager</span>
      <span className="footer-keys">
        <kbd>I</kbd> In Point &nbsp; <kbd>O</kbd> Out Point &nbsp; <kbd>R</kbd> Reset &nbsp; <kbd>D</kbd> Delete &nbsp; <kbd>F</kbd> Add Video
      </span>
    </footer>
  );
}
