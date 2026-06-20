let tabSwitchCount = 0;
let eyeMovementWarnings = 0;
let faceNotDetectedCount = 0;
let multipleFaceDetectedCount = 0;
let voiceWarnings = 0;
let suspiciousLog = [];
let sessionEvents = [];
let videoStream = null;
let audioContext = null;
let analyser = null;
let microphone = null;
let detector = null;
let detectionInterval = null;
let visibilityHandler = null;
let antiCheatHandler = (e) => e.preventDefault();
let active = false;
let startTime = null;

function recordEvent(type, message) {
  const now = new Date();
  const elapsed = startTime ? Math.floor((now - startTime) / 1000) : 0;
  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');
  const timeStr = `${mins}:${secs}`;
  sessionEvents.push({ time: timeStr, type, message });
  suspiciousLog.push(`[${timeStr}] ${message}`);
}

export async function startProctoring(onEvent = () => {}, onAutoSubmit = () => {}) {
  if (active) return;
  active = true;
  startTime = new Date();
  tabSwitchCount = 0;
  eyeMovementWarnings = 0;
  faceNotDetectedCount = 0;
  multipleFaceDetectedCount = 0;
  voiceWarnings = 0;
  suspiciousLog = [];
  sessionEvents = [];

  recordEvent('test_start', 'Test session started');

  // 1. Tab Switch — 3 Strike Logic
  visibilityHandler = () => {
    if (document.hidden) {
      tabSwitchCount += 1;
      if (tabSwitchCount === 1) {
        const msg = 'Warning: Tab switching is not allowed.';
        recordEvent('tab_switch', msg);
        onEvent('tab_switch', msg);
      } else if (tabSwitchCount === 2) {
        const msg = 'Final Warning! Next tab switch will submit test.';
        recordEvent('tab_switch_warning2', msg);
        onEvent('tab_switch', msg);
      } else {
        const msg = 'Test auto-submitted due to excessive tab switching.';
        recordEvent('auto_submit', msg);
        onEvent('auto_submit', msg);
        onAutoSubmit();
      }
    }
  };
  document.addEventListener('visibilitychange', visibilityHandler);

  // 2. Anti-Cheat Enforcement (Right Click, Copy, Paste)
  document.addEventListener('contextmenu', antiCheatHandler);
  document.addEventListener('copy', antiCheatHandler);
  document.addEventListener('paste', antiCheatHandler);

  // 3. Webcam + Face Detection + Voice Detection
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    videoStream = stream;

    // A. Voice Detection (Simple Volume Monitor)
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioContext.createAnalyser();
      microphone = audioContext.createMediaStreamSource(stream);
      microphone.connect(analyser);
      analyser.fftSize = 512;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const checkVolume = () => {
        if (!active) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const average = sum / dataArray.length;
        if (average > 45) { // Threshold for "noise"
          voiceWarnings++;
          const msg = 'High voice/noise level detected.';
          recordEvent('voice_alert', msg);
          onEvent('voice', msg);
        }
        setTimeout(checkVolume, 3000);
      };
      checkVolume();
    } catch (err) { console.error('Audio init failed', err); }

    // B. Face Detection logic (TF.js or Fallback)
    try {
      const faceLandmarksDetection = await import('@tensorflow-models/face-landmarks-detection');
      const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
      detector = await faceLandmarksDetection.createDetector(model, { runtime: 'mediapipe', solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh' });

      const videoEl = document.createElement('video');
      videoEl.srcObject = videoStream;
      videoEl.muted = true; // CRITICAL: Mute to prevent loopback/echo
      await videoEl.play();

      detectionInterval = setInterval(async () => {
        if (!detector || !videoEl) return;
        try {
          const faces = await detector.estimateFaces(videoEl);
          if (faces.length === 0) {
            faceNotDetectedCount++;
            const msg = 'Face not detected — stay in camera view.';
            recordEvent('face_absent', msg);
            onEvent('face_absence', msg);
          } else if (faces.length > 1) {
            multipleFaceDetectedCount++;
            const msg = `Multiple faces detected (${faces.length}).`;
            recordEvent('multiple_faces', msg);
            onEvent('multiple_faces', msg);
          } else {
            // Eye tracking mockup via keypoints
            const kp = faces[0].keypoints;
            const nose = kp[1], leftEye = kp[33], rightEye = kp[263];
            const distL = Math.abs(nose.x - leftEye.x);
            const distR = Math.abs(nose.x - rightEye.x);
            const ratio = distL / (distR + 0.001);
            if (ratio < 0.4 || ratio > 2.5) {
              eyeMovementWarnings++;
              const msg = 'Suspicious eye movement detected.';
              recordEvent('eye_movement', msg);
              onEvent('eye_movement', msg);
            }
          }
        } catch { }
      }, 2500);
    } catch (err) {
      console.warn('Face detection AI fallback', err);
    }
  } catch (err) {
    const msg = 'Camera/Mic access denied. Secure proctoring unavailable.';
    recordEvent('error', msg);
    onEvent('danger', msg);
  }
}

export function stopProctoring() {
  active = false;
  recordEvent('test_end', 'Test session ended');

  document.removeEventListener('visibilitychange', visibilityHandler);
  document.removeEventListener('contextmenu', antiCheatHandler);
  document.removeEventListener('copy', antiCheatHandler);
  document.removeEventListener('paste', antiCheatHandler);

  if (detectionInterval) clearInterval(detectionInterval);
  if (videoStream) videoStream.getTracks().forEach(t => t.stop());
  if (audioContext) audioContext.close();
  
  analyser = null;
  microphone = null;
  videoStream = null;
  detector = null;
}

export function getStats() {
  return {
    tabSwitchCount,
    eyeMovementWarnings,
    faceNotDetectedCount,
    multipleFaceDetected: multipleFaceDetectedCount,
    voiceWarnings,
    suspiciousLog: [...suspiciousLog],
    sessionEvents: [...sessionEvents],
  };
}

export function getStream() { return videoStream; }
export function getTimeTaken() { return startTime ? Math.floor((Date.now() - startTime) / 1000) : 0; }
