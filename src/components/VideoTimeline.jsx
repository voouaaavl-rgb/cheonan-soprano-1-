import React, { useRef, useEffect, useState, useCallback } from 'react';
import { formatTime } from '../utils/videoUtils';
import './VideoTimeline.css';

export default function VideoTimeline({
  videoEl,
  duration,
  currentTime,
  inPoint,
  outPoint,
  snapshotCount,
  frames,
  onSeek,
}) {
  const trackRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const getTimeFromEvent = useCallback((e) => {
    const rect = trackRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  }, [duration]);

  const handleMouseDown = (e) => {
    if (!duration) return;
    setDragging(true);
    onSeek(getTimeFromEvent(e));
  };

  useEffect(() => {
    if (!dragging) return;
    const move = (e) => onSeek(getTimeFromEvent(e));
    const up = () => setDragging(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }, [dragging, getTimeFromEvent, onSeek]);

  const currentPct = duration ? (currentTime / duration) * 100 : 0;
  const inPct = duration && inPoint !== null ? (inPoint / duration) * 100 : null;
  const outPct = duration && outPoint !== null ? (outPoint / duration) * 100 : null;

  const displayFrames = frames.slice(0, snapshotCount);

  return (
    <div className="timeline-container">
      {/* Snapshot strip */}
      <div className="snapshot-strip">
        {displayFrames.map((f, i) => (
          <div
            key={i}
            className="snapshot-cell"
            style={{ width: `${100 / snapshotCount}%` }}
            onClick={() => onSeek(f.time)}
            title={formatTime(f.time)}
          >
            {f.dataUrl ? (
              <img src={f.dataUrl} alt={`Frame ${i + 1}`} />
            ) : (
              <div className="snapshot-placeholder" />
            )}
            <span className="snapshot-time">{formatTime(f.time)}</span>
          </div>
        ))}
        {displayFrames.length === 0 && (
          <div className="snapshot-empty">Load a video to see frames</div>
        )}
      </div>

      {/* Scrub track */}
      <div
        ref={trackRef}
        className={`scrub-track ${dragging ? 'dragging' : ''}`}
        onMouseDown={handleMouseDown}
      >
        {/* Selected range overlay */}
        {inPct !== null && outPct !== null && (
          <div
            className="range-selected"
            style={{ left: `${inPct}%`, width: `${outPct - inPct}%` }}
          />
        )}
        {/* Dimmed regions */}
        {inPct !== null && (
          <div className="range-dim range-dim-left" style={{ width: `${inPct}%` }} />
        )}
        {outPct !== null && (
          <div className="range-dim range-dim-right" style={{ left: `${outPct}%`, width: `${100 - outPct}%` }} />
        )}

        {/* In/Out markers */}
        {inPct !== null && (
          <div className="in-marker" style={{ left: `${inPct}%` }}>
            <span className="marker-label in-label">I</span>
          </div>
        )}
        {outPct !== null && (
          <div className="out-marker" style={{ left: `${outPct}%` }}>
            <span className="marker-label out-label">O</span>
          </div>
        )}

        {/* Current bar */}
        <div className="current-bar" style={{ left: `${currentPct}%` }}>
          <div className="current-bar-head" />
        </div>

        {/* Progress track fill */}
        <div className="track-fill" style={{ width: `${currentPct}%` }} />
        <div className="track-bg" />
      </div>

      {/* Time labels below track */}
      <div className="timeline-labels">
        <span className="tl-start">00:00:00</span>
        {inPoint !== null && (
          <span className="tl-in">▶ {formatTime(inPoint)}</span>
        )}
        {outPoint !== null && (
          <span className="tl-out">{formatTime(outPoint)} ◀</span>
        )}
        <span className="tl-end">{formatTime(duration)}</span>
      </div>
    </div>
  );
}
