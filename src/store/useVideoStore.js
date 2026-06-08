import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'cheonan_video_manager';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function useVideoStore() {
  // videos: array of { id, name, url, inPoint, outPoint, thumbnail }
  const [videos, setVideos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [snapshotCount, setSnapshotCount] = useState(10);
  const [order, setOrder] = useState([]); // array of video ids for drag & drop order

  // Load persisted metadata on mount
  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) {
      if (saved.snapshotCount) setSnapshotCount(saved.snapshotCount);
      if (saved.order) setOrder(saved.order);
    }
  }, []);

  // Persist metadata whenever it changes
  useEffect(() => {
    const meta = {
      snapshotCount,
      order,
      videoMeta: videos.map(v => ({
        id: v.id,
        name: v.name,
        inPoint: v.inPoint,
        outPoint: v.outPoint,
      })),
    };
    saveToStorage(meta);
  }, [videos, snapshotCount, order]);

  const addVideos = useCallback((files) => {
    const newVideos = Array.from(files).map((file) => ({
      id: `${file.name}_${Date.now()}_${Math.random()}`,
      name: file.name,
      url: URL.createObjectURL(file),
      inPoint: null,
      outPoint: null,
      thumbnail: null,
    }));
    setVideos(prev => {
      const updated = [...prev, ...newVideos];
      setOrder(o => [...o, ...newVideos.map(v => v.id)]);
      if (prev.length === 0) setCurrentIndex(0);
      return updated;
    });
  }, []);

  const removeVideo = useCallback((index) => {
    setVideos(prev => {
      const removed = prev[index];
      const updated = prev.filter((_, i) => i !== index);
      setOrder(o => o.filter(id => id !== removed.id));
      return updated;
    });
    setCurrentIndex(prev => {
      if (videos.length <= 1) return 0;
      if (prev >= videos.length - 1) return videos.length - 2;
      return prev;
    });
  }, [videos.length]);

  const setInPoint = useCallback((index, time) => {
    setVideos(prev => prev.map((v, i) =>
      i === index ? { ...v, inPoint: time } : v
    ));
  }, []);

  const setOutPoint = useCallback((index, time) => {
    setVideos(prev => prev.map((v, i) =>
      i === index ? { ...v, outPoint: time } : v
    ));
  }, []);

  const clearPoints = useCallback((index) => {
    setVideos(prev => prev.map((v, i) =>
      i === index ? { ...v, inPoint: null, outPoint: null } : v
    ));
  }, []);

  const setThumbnail = useCallback((index, dataUrl) => {
    setVideos(prev => prev.map((v, i) =>
      i === index ? { ...v, thumbnail: dataUrl } : v
    ));
  }, []);

  const reorderVideos = useCallback((fromId, toId) => {
    setOrder(prev => {
      const from = prev.indexOf(fromId);
      const to = prev.indexOf(toId);
      if (from === -1 || to === -1) return prev;
      const updated = [...prev];
      const [removed] = updated.splice(from, 1);
      updated.splice(to, 0, removed);
      return updated;
    });
  }, []);

  // videos sorted by order
  const orderedVideos = order.length
    ? order.map(id => videos.find(v => v.id === id)).filter(Boolean)
    : videos;

  return {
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
    order,
  };
}
