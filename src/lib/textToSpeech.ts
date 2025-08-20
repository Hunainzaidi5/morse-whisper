// ElevenLabs Text-to-Speech integration
const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1/text-to-speech';
const DEFAULT_VOICE_ID = 'nPczCjzI2devNBz1zQrb'; // Brian - professional male voice
const MODEL_ID = 'eleven_turbo_v2_5'; // High quality, low latency model

interface TTSOptions {
  voiceId?: string;
  modelId?: string;
  stability?: number;
  similarityBoost?: number;
}

export async function convertTextToSpeech(
  text: string,
  apiKey: string,
  options: TTSOptions = {}
): Promise<ArrayBuffer> {
  const {
    voiceId = DEFAULT_VOICE_ID,
    modelId = MODEL_ID,
    stability = 0.5,
    similarityBoost = 0.75
  } = options;

  const response = await fetch(`${ELEVENLABS_API_URL}/${voiceId}`, {
    method: 'POST',
    headers: {
      'Accept': 'audio/mpeg',
      'Content-Type': 'application/json',
      'xi-api-key': apiKey,
    },
    body: JSON.stringify({
      text,
      model_id: modelId,
      voice_settings: {
        stability,
        similarity_boost: similarityBoost,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
  }

  return response.arrayBuffer();
}

export async function playTextToSpeech(
  text: string,
  apiKey: string,
  options: TTSOptions = {}
): Promise<void> {
  try {
    const audioBuffer = await convertTextToSpeech(text, apiKey, options);
    
    // Create audio context and play the audio
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const audioBufferDecoded = await audioContext.decodeAudioData(audioBuffer);
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBufferDecoded;
    source.connect(audioContext.destination);
    
    return new Promise((resolve, reject) => {
      source.onended = () => resolve();
      source.onerror = () => reject(new Error('Audio playback failed'));
      source.start();
    });
  } catch (error) {
    throw new Error(`Text-to-speech failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Create audio element for easier control
export async function createAudioFromText(
  text: string,
  apiKey: string,
  options: TTSOptions = {}
): Promise<HTMLAudioElement> {
  const audioBuffer = await convertTextToSpeech(text, apiKey, options);
  const blob = new Blob([audioBuffer], { type: 'audio/mpeg' });
  const audioUrl = URL.createObjectURL(blob);
  
  const audio = new Audio(audioUrl);
  
  // Clean up URL when audio is done
  audio.addEventListener('ended', () => {
    URL.revokeObjectURL(audioUrl);
  });
  
  return audio;
}