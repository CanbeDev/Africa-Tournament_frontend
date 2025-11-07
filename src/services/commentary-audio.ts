let enabled = true;
let queue: SpeechSynthesisUtterance[] = [];
let speaking = false;

type Settings = {
  rate: number;
  pitch: number;
  volume: number;
  queueLimit: number;
  interruptOnHigh: boolean;
  voice?: SpeechSynthesisVoice;
  excitedMode: boolean;
};

const settings: Settings = {
  rate: 1.35,
  pitch: 1.05,
  volume: 1.0,
  queueLimit: 5,
  interruptOnHigh: true,
  voice: undefined,
  excitedMode: true,
};

function selectBestVoice(): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return undefined;
  const byGoogleEn = voices.find(v => /en/i.test(v.lang) && /Google/i.test(v.name));
  if (byGoogleEn) return byGoogleEn;
  const byMicrosoftEn = voices.find(v => /en/i.test(v.lang) && /Microsoft|Neural/i.test(v.name));
  if (byMicrosoftEn) return byMicrosoftEn;
  const anyEn = voices.find(v => /en/i.test(v.lang));
  return anyEn || voices[0];
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  // Try to set a good default voice when voices are loaded
  window.speechSynthesis.onvoiceschanged = () => {
    if (!settings.voice) settings.voice = selectBestVoice();
  };
}

function playNext(): void {
  if (!enabled || queue.length === 0) {
    speaking = false;
    return;
  }
  speaking = true;
  const next = queue.shift()!;
  next.onend = () => {
    speaking = false;
    playNext();
  };
  window.speechSynthesis.speak(next);
}

export function speak(
  text: string,
  options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
    voice?: SpeechSynthesisVoice;
    priority?: 'normal' | 'high';
    excited?: boolean;
  }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !enabled || !text) return;
  const u = new SpeechSynthesisUtterance(text);
  const excited = options?.excited ?? settings.excitedMode;
  u.rate = options?.rate ?? (excited ? settings.rate + 0.1 : settings.rate);
  u.pitch = options?.pitch ?? (excited ? settings.pitch + 0.1 : settings.pitch);
  u.volume = options?.volume ?? settings.volume;
  u.voice = options?.voice ?? settings.voice ?? selectBestVoice();

  // Enforce queue limit
  if (queue.length >= settings.queueLimit) {
    // drop the oldest non-speaking item
    queue.shift();
  }

  const high = options?.priority === 'high';
  if (high && settings.interruptOnHigh) {
    window.speechSynthesis.cancel();
    queue = [];
    speaking = false;
  }

  if (high) queue.unshift(u); else queue.push(u);
  if (!speaking && !window.speechSynthesis.speaking) playNext();
}

export function setEnabled(value: boolean): void {
  enabled = value;
  if (!value) {
    window.speechSynthesis.cancel();
    queue = [];
    speaking = false;
  }
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export function isEnabled(): boolean {
  return enabled;
}

export function setRate(value: number): void {
  settings.rate = Math.max(0.8, Math.min(2.0, value));
}

export function setPitch(value: number): void {
  settings.pitch = Math.max(0.5, Math.min(2.0, value));
}

export function setVolume(value: number): void {
  settings.volume = Math.max(0, Math.min(1, value));
}

export function setVoiceByName(name: string): void {
  const v = getVoices().find(v => v.name === name);
  if (v) settings.voice = v;
}

export function setQueueLimit(limit: number): void {
  settings.queueLimit = Math.max(1, Math.min(20, limit));
}

export function setInterruptOnHigh(value: boolean): void {
  settings.interruptOnHigh = value;
}

export function setExcitedMode(value: boolean): void {
  settings.excitedMode = value;
}


