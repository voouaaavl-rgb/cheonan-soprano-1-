import React, { useRef, useState, useEffect, useCallback } from 'react';
import VideoTimeline from './VideoTimeline';
import { captureFrames } from '../utils/videoUtils';
import { formatTime } from '../utils/videoUtils';
import './VideoEditor.css';

export default function VideoEditor({
  video,
  videoIndex,
  totalVideos,
  snapshotCount,
  onSnapshotCountChange,
  onPrev,
  onNext,
  onSetIn,
  onSetOut,
  onClearPoints,
  onDelete,
  onThumbnailCapture,
}) {
  const videoRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [frames, setFrames] = useState([]);
  const [loadingFrames, setLoadingFrames] = useState(false);

  // Capture frames whenever video/snapshotCount changes
  const doCapture = useCallback(async () => {
    if (!videoRef.current || !duration) return;
    setLoadingFrames(true);
    // Always capture 10 base frames then slice
    const captured = await captureFrames(videoRef.current, 10);
    setFrames(captured);
    // Thumbnail = second of 10 frames
    if (captured[1] && onThumbnailCapture) {
      onThumbnailCapture(videoIndex, captured[1].dataUrl);
    }
    setLoadingFrames(false);
  }, [duration, videoIndex, onThumbnailCapture]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !video) return;

    const onLoaded = () => {
      setDuration(vid.duration);
      setCurrentTime(0);
      setPlaying(false);
    };
    const onTimeUpdate = () => setCurrentTime(vid.currentTime);
    const onEnded = () => setPlaying(false);

    vid.addEventListener('loadedmetadata', onLoaded);
    vid.addEventListener('timeupdate', onTimeUpdate);
    vid.addEventListener('ended', onEnded);
    return () => {
      vid.removeEventListener('loadedmetadata', onLoaded);
      vid.removeEventListener('timeupdate', onTimeUpdate);
      vid.removeEventListener('ended', onEnded);
    };
  }, [video?.id]);

  useEffect(() => {
    if (duration) doCapture();
  }, [duration, doCapture]);

  const seek = useCallback((time) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
      setPlaying(false);
    } else {
      videoRef.current.play();
      setPlaying(true);
    }
  };

  if (!video) {
    return (
      <div className="editor-empty">
        <div className="empty-icon">▶</div>
        <div className="empty-title">No Video Loaded</div>
        <div className="empty-sub">Press <kbd>F</kbd> to add videos</div>
      </div>
    );
  }

  return (
    <div className="video-editor">
      {/* Top bar */}
      <div className="editor-topbar">
        <div className="video-counter">
          <span className="counter-badge">{videoIndex + 1} / {totalVideos}</span>
          <span className="video-name" title={video.name}>{video.name}</span>
        </div>
        <div className="editor-time">
          <span className="time-current">{formatTime(currentTime)}</span>
          <span className="time-sep">/</span>
          <span className="time-total">{formatTime(duration)}</span>
        </div>
        <div className="editor-actions-top">
          <select
            value={snapshotCount}
            onChange={e => onSnapshotCountChange(Number(e.target.value))}
            title="Snapshot count"
          >
            <option value={5}>5 frames</option>
            <option value={10}>10 frames</option>
            <option value={15}>15 frames</option>
          </select>
          {loadingFrames && <span className="loading-badge">Capturing…</span>}
        </div>
      </div>

      {/* Video player */}
      <div className="video-wrapper">
        <video
          ref={videoRef}
          src={video.url}
          className="video-player"
          onClick={togglePlay}
        />
        {!playing && (
          <div className="play-overlay" onClick={togglePlay}>
            <div className="play-btn-big">▶</div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="editor-controls">
        <div className="nav-controls">
          <button
            className="ctrl-btn"
            onClick={onPrev}
            disabled={videoIndex === 0}
            title="Previous video"
          >◀ Prev</button>
          <button className={`ctrl-btn play-ctrl ${playing ? 'active' : ''}`} onClick={togglePlay}>
            {playing ? '⏸' : '▶'}
          </button>
          <button
            className="ctrl-btn"
            onClick={onNext}
            disabled={videoIndex >= totalVideos - 1}
            title="Next video"
          >Next ▶</button>
        </div>

        <div className="edit-controls">
          <button
            className="ctrl-btn in-btn"
            onClick={() => onSetIn(currentTime)}
            title="Set In Point (I)"
          >
            <span>◀|</span> In
            {video.inPoint !== null && <span className="point-time">{formatTime(video.inPoint)}</span>}
          </button>
          <button
            className="ctrl-btn out-btn"
            onClick={() => onSetOut(currentTime)}
            title="Set Out Point (O)"
          >
            Out <span>|▶</span>
            {video.outPoint !== null && <span className="point-time">{formatTime(video.outPoint)}</span>}
          </button>
          <button
            className="ctrl-btn reset-btn"
            onClick={onClearPoints}
            title="Reset In/Out (R)"
          >
            ✕ Reset
          </button>
          <button
            className="ctrl-btn delete-btn"
            onClick={onDelete}
            title="Delete video (D)"
          >
            🗑 Delete
          </button>
        </div>
      </div>

      {/* Timeline */}
      <VideoTimeline
        videoEl={videoRef.current}
        duration={duration}
        currentTime={currentTime}
        inPoint={video.inPoint}
        outPoint={video.outPoint}
        snapshotCount={snapshotCount}
        frames={frames}
        onSeek={seek}
      />
    </div>
  );
}
