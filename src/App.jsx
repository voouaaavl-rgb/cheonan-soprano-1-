import React, { useRef, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import VideoEditor from './components/VideoEditor';
import VideoGallery from './components/VideoGallery';
import PreviewPlayer from './components/PreviewPlayer';
import { useVideoStore } from './store/useVideoStore';
import './App.css';

export default function App() {
  const fileInputRef = useRef(null);
  const {
    videos,
    orderedVideos,
    currentIndex,
    setCurrentIndex,
    snapshotCount,
    setSnapshotCount,
    addVideos,
    removeVideo,
    setInPoint,
    setOutPoint,
    clearPoints,
    setThumbnail,
    reorderVideos,
  } = useVideoStore();

  const currentVideo = videos[currentIndex] || null;

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      // Don't trigger shortcuts in inputs/selects
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();

      if (key === 'f') {
        e.preventDefault();
        fileInputRef.current?.click();
      } else if (key === 'i' && currentVideo) {
        // We need to get current time from the video element
        const vid = document.querySelector('.video-player');
        if (vid) {
          const t = vid.currentTime;
          const outP = currentVideo.outPoint;
          if (outP !== null && t >= outP) return; // Can't set in after out
          setInPoint(currentIndex, t);
        }
      } else if (key === 'o' && currentVideo) {
        const vid = document.querySelector('.video-player');
        if (vid) {
          const t = vid.currentTime;
          const inP = currentVideo.inPoint;
          if (inP !== null && t <= inP) return; // Can't set out before in
          setOutPoint(currentIndex, t);
        }
      } else if (key === 'r' && currentVideo) {
        clearPoints(currentIndex);
      } else if (key === 'd' && currentVideo) {
        removeVideo(currentIndex);
      } else if (key === 'arrowleft') {
        if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
      } else if (key === 'arrowright') {
        if (currentIndex < videos.length - 1) setCurrentIndex(currentIndex + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentVideo, currentIndex, videos.length, setInPoint, setOutPoint, clearPoints, removeVideo, setCurrentIndex]);

  const handleFileChange = (e) => {
    if (e.target.files?.length) {
      addVideos(e.target.files);
      e.target.value = '';
    }
  };

  const handleSetIn = useCallback((time) => {
    if (!currentVideo) return;
    if (currentVideo.outPoint !== null && time >= currentVideo.outPoint) return;
    setInPoint(currentIndex, time);
  }, [currentVideo, currentIndex, setInPoint]);

  const handleSetOut = useCallback((time) => {
    if (!currentVideo) return;
    if (currentVideo.inPoint !== null && time <= currentVideo.inPoint) return;
    setOutPoint(currentIndex, time);
  }, [currentVideo, currentIndex, setOutPoint]);

  return (
    <div className="app-layout">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        multiple
        onChange={handleFileChange}
      />

      <Header videoCount={videos.length} />

      <div className="app-body">
        {/* Left: Gallery */}
        <aside className="panel-gallery">
          <VideoGallery
            orderedVideos={orderedVideos}
            videos={videos}
            currentIndex={currentIndex}
            onSelect={setCurrentIndex}
            onReorder={reorderVideos}
          />
        </aside>

        {/* Center: Editor */}
        <main className="panel-editor">
          <VideoEditor
            video={currentVideo}
            videoIndex={currentIndex}
            totalVideos={videos.length}
            snapshotCount={snapshotCount}
            onSnapshotCountChange={setSnapshotCount}
            onPrev={() => setCurrentIndex(i => Math.max(0, i - 1))}
            onNext={() => setCurrentIndex(i => Math.min(videos.length - 1, i + 1))}
            onSetIn={handleSetIn}
            onSetOut={handleSetOut}
            onClearPoints={() => clearPoints(currentIndex)}
            onDelete={() => removeVideo(currentIndex)}
            onThumbnailCapture={setThumbnail}
          />
        </main>

        {/* Right: Preview */}
        <aside className="panel-preview">
          <PreviewPlayer orderedVideos={orderedVideos} />
        </aside>
      </div>

      <Footer />
    </div>
  );
}
