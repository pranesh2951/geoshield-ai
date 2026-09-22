// Web Audio API emergency alert siren generator
let audioCtx: AudioContext | null = null;
let isPlaying = false;
let osc1: OscillatorNode | null = null;
let osc2: OscillatorNode | null = null;
let gainNode: GainNode | null = null;

export function playEmergencySiren(): void {
  try {
    if (isPlaying) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    audioCtx = new AudioCtx();
    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime); // Safe, controlled tactical volume
    gainNode.connect(audioCtx.destination);

    osc1 = audioCtx.createOscillator();
    osc2 = audioCtx.createOscillator();

    osc1.type = 'sawtooth';
    osc2.type = 'sine';

    // Tactical two-tone alternating siren (960Hz / 770Hz)
    const now = audioCtx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.4;
      osc1.frequency.setValueAtTime(i % 2 === 0 ? 960 : 770, t);
      osc2.frequency.setValueAtTime(i % 2 === 0 ? 480 : 385, t);
    }

    osc1.connect(gainNode);
    osc2.connect(gainNode);

    osc1.start(now);
    osc2.start(now);

    isPlaying = true;

    setTimeout(() => {
      stopEmergencySiren();
    }, 2400);
  } catch (err) {
    console.warn('Audio siren unavailable', err);
  }
}

export function stopEmergencySiren(): void {
  try {
    if (osc1) {
      osc1.stop();
      osc1.disconnect();
      osc1 = null;
    }
    if (osc2) {
      osc2.stop();
      osc2.disconnect();
      osc2 = null;
    }
    if (gainNode) {
      gainNode.disconnect();
      gainNode = null;
    }
    if (audioCtx) {
      audioCtx.close();
      audioCtx = null;
    }
    isPlaying = false;
  } catch (e) {
    console.warn('Error stopping siren', e);
  }
}
