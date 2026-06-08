import React, { useRef, useState, useEffect, useCallback } from 'react';
import { formatTime } from '../utils/videoUtils';
import './PreviewPlayer.css';

export default function PreviewPlayer({ orderedVideos }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const segments = orderedVideos.filter(v => v.inPoint !== null && v.outPoint !== null);

  const playSegment = useCallback((idx) => {
    const seg = segments[idx];
    if (!seg || !videoRef.current) return;
    const vid = videoRef.current;
    vid.src = seg.url;
    vid.currentTime = seg.inPoint;
    vid.play().then(() => setPlaying(true)).catch(() => {});
    setSegmentIndex(idx);
  }, [segments]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    const onTimeUpdate = () => {
      setCurrentTime(vid.currentTime);
      const seg = segments[segmentIndex];
      if (seg && vid.currentTime >= seg.outPoint) {
        if (segmentIndex < segments.length - 1) {
          playSegment(segmentIndex + 1);
        } else {
          vid.pause();
          setPlaying(false);
          setSegmentIndex(0);
          // Reset to first segment start
          if (segments[0]) {
            vid.src = segments[0].url;
            vid.currentTime = segments[0].inPoint;
          }
        }
      }
    };

    vid.addEventListener('timeupdate', onTimeUpdate);
    return () => vid.removeEventListener('timeupdate', onTimeUpdate);
  }, [segmentIndex, segments, playSegment]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
      setPlaying(false);
    } else {
      if (segments.length === 0) return;
      playSegment(segmentIndex < segments.length ? segmentIndex : 0);
    }
  };

  const currentSeg = segments[segmentIndex];

  return (
    <div className="preview-player">
      <div className="preview-header">
        <div className="preview-title">
          <span className="preview-icon">🎬</span>
          <span>Preview</span>
        </div>
        {segments.length > 0 ? (
          <span className="preview-info">{segments.length} segment{segments.length > 1 ? 's' : ''}</span>
        ) : (
          <span className="preview-none">No segments — set In/Out points</span>
        )}
        {currentSeg && (
          <span className="preview-seg">
            {segmentIndex + 1}/{segments.length} · {currentSeg.name?.replace(/\.[^.]+$/, '')}
          </span>
        )}
      </div>

      <div className="preview-body">
        <div className="preview-video-wrap">
          <video ref={videoRef} className="preview-video" />
          {!playing && segments.length > 0 && (
            <div className="preview-overlay" onClick={togglePlay}>
              <div className="preview-play">▶</div>
            </div>
          )}
          {segments.length === 0 && (
            <div className="preview-placeholder">
              <span>Set In / Out points on videos to preview</span>
            </div>
          )}
        </div>

        <div className="preview-controls">
          <button
            className={`prev-play-btn ${playing ? 'playing' : ''}`}
            onClick={togglePlay}
            disabled={segments.length === 0}
          >
            {playing ? '⏸ Pause' : '▶ Play Preview'}
          </button>

          {currentSeg && (
            <div className="preview-timeline">
              {segments.map((seg, i) => (
                <div
                  key={seg.id}
                  className={`seg-block ${i === segmentIndex ? 'active' : ''}`}
                  onClick={() => { playSegment(i); }}
                  title={seg.name}
                  style={{ flex: seg.outPoint - seg.inPoint }}
                >
                  {seg.thumbnail && <img src={seg.thumbnail} alt="" />}
                  <span className="seg-num">{i + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
