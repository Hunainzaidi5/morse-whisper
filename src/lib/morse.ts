// Morse code dictionary - International Morse Code standard
const MORSE_CODE_MAP: Record<string, string> = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
    'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
    'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
    'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
    'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--',
    '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..',
    '9': '----.', '0': '-----', ' ': '/', '.': '.-.-.-', ',': '--..--',
    '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.',
    ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
    '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-',
    '@': '.--.-.'
  };
  
  // Reverse mapping for Morse to text conversion
  const TEXT_MAP: Record<string, string> = Object.fromEntries(
    Object.entries(MORSE_CODE_MAP).map(([key, value]) => [value, key])
  );
  
  export function textToMorse(text: string): string {
    return text
      .toUpperCase()
      .split('')
      .map(char => MORSE_CODE_MAP[char] || char)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  export function morseToText(morse: string): string {
    return morse
      .split(' ')
      .map(code => {
        if (code === '/') return ' ';
        return TEXT_MAP[code] || code;
      })
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  export function validateMorseCode(morse: string): boolean {
    const validChars = /^[.\-\s\/]+$/;
    return validChars.test(morse);
  }
  
  // Audio context for playing Morse code
  let audioContext: AudioContext | null = null;
  
  const DOT_DURATION = 100; // milliseconds
  const DASH_DURATION = DOT_DURATION * 3;
  const SYMBOL_GAP = DOT_DURATION;
  const LETTER_GAP = DOT_DURATION * 3;
  const WORD_GAP = DOT_DURATION * 7;
  const FREQUENCY = 800; // Hz
  
  function initAudioContext() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContext;
  }
  
  function playTone(frequency: number, duration: number, startTime: number) {
    const ctx = initAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0.3, startTime + duration - 0.01);
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  }
  
  export async function playMorseCode(
    morse: string, 
    onSymbolStart?: (symbol: string, index: number) => void,
    onComplete?: () => void
  ): Promise<void> {
    const ctx = initAudioContext();
    
    // Resume audio context if it's suspended (required by some browsers)
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    
    let currentTime = ctx.currentTime + 0.1; // Small delay to start
    let symbolIndex = 0;
    
    for (const char of morse) {
      if (char === '.') {
        onSymbolStart?.('.', symbolIndex);
        playTone(FREQUENCY, DOT_DURATION / 1000, currentTime);
        currentTime += (DOT_DURATION + SYMBOL_GAP) / 1000;
      } else if (char === '-') {
        onSymbolStart?.('-', symbolIndex);
        playTone(FREQUENCY, DASH_DURATION / 1000, currentTime);
        currentTime += (DASH_DURATION + SYMBOL_GAP) / 1000;
      } else if (char === ' ') {
        currentTime += LETTER_GAP / 1000;
      } else if (char === '/') {
        currentTime += WORD_GAP / 1000;
      }
      symbolIndex++;
    }
    
    // Call onComplete after all audio has finished
    if (onComplete) {
      setTimeout(onComplete, (currentTime - ctx.currentTime) * 1000);
    }
  }