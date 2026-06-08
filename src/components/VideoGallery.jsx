import React, { useRef, useState } from 'react';
import './VideoGallery.css';

export default function VideoGallery({ orderedVideos, currentIndex, videos, onSelect, onReorder }) {
  const [dragOver, setDragOver] = useState(null);
  const dragId = useRef(null);

  const handleDragStart = (id) => {
    dragId.current = id;
  };

  const handleDrop = (toId) => {
    if (dragId.current && dragId.current !== toId) {
      onReorder(dragId.current, toId);
    }
    dragId.current = null;
    setDragOver(null);
  };

  return (
    <div className="video-gallery">
      <div className="gallery-header">
        <span className="gallery-title">Playlist</span>
        <span className="gallery-count">{orderedVideos.length}</span>
      </div>
      <div className="gallery-list">
        {orderedVideos.length === 0 && (
          <div className="gallery-empty">No videos yet</div>
        )}
        {orderedVideos.map((video, idx) => {
          // Find real index in videos array for selection
          const realIdx = videos.findIndex(v => v.id === video.id);
          const isSelected = realIdx === currentIndex;
          const hasSegment = video.inPoint !== null && video.outPoint !== null;

          return (
            <div
              key={video.id}
              className={`gallery-item ${isSelected ? 'selected' : ''} ${dragOver === video.id ? 'drag-over' : ''}`}
              onClick={() => onSelect(realIdx)}
              draggable
              onDragStart={() => handleDragStart(video.id)}
              onDragOver={e => { e.preventDefault(); setDragOver(video.id); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => handleDrop(video.id)}
            >
              <div className="gallery-thumb">
                {video.thumbnail ? (
                  <img src={video.thumbnail} alt={video.name} />
                ) : (
                  <div className="thumb-placeholder">▶</div>
                )}
                {hasSegment && <div className="segment-badge">✂</div>}
              </div>
              <div className="gallery-info">
                <span className="gallery-num">{idx + 1}</span>
                <span className="gallery-name" title={video.name}>{video.name}</span>
                {hasSegment && (
                  <span className="gallery-segment">
                    {formatT(video.inPoint)} → {formatT(video.outPoint)}
                  </span>
                )}
              </div>
              {isSelected && <div className="selected-indicator" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatT(s) {
  if (!s && s !== 0) return '--';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}
