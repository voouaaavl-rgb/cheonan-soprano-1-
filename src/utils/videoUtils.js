/**
 * Capture a single frame from a video element at a given time
 */
export function captureFrame(videoEl, time, width = 160, height = 90) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const originalTime = videoEl.currentTime;
    const handler = () => {
      ctx.drawImage(videoEl, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
      videoEl.currentTime = originalTime;
      resolve(dataUrl);
    };

    videoEl.addEventListener('seeked', handler, { once: true });
    videoEl.currentTime = time;
  });
}

/**
 * Capture N evenly-spaced frames from a video
 */
export async function captureFrames(videoEl, count = 10) {
  const duration = videoEl.duration;
  if (!duration || isNaN(duration)) return [];
  const frames = [];
  for (let i = 0; i < count; i++) {
    const time = (duration / count) * i + (duration / count) * 0.01;
    const dataUrl = await captureFrame(videoEl, Math.min(time, duration - 0.01));
    frames.push({ time, dataUrl });
  }
  return frames;
}

export function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '00:00:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [h, m, s].map(n => String(n).padStart(2, '0')).join(':');
}
