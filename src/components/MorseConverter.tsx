import { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { textToMorse, morseToText, validateMorseCode, playMorseCode } from '@/lib/morse';
import { createAudioFromText } from '@/lib/textToSpeech';
import { Copy, Play, Square, Volume2, RotateCcw, Settings, VolumeX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MorseConverter() {
  const [text, setText] = useState('');
  const [morse, setMorse] = useState('');
  const [isPlayingMorse, setIsPlayingMorse] = useState(false);
  const [isPlayingText, setIsPlayingText] = useState(false);
  const [activeSymbol, setActiveSymbol] = useState<number>(-1);
  const [apiKey, setApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const textAudioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  // Load API key from localStorage
  useEffect(() => {
    const savedApiKey = localStorage.getItem('elevenlabs_api_key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  // Save API key to localStorage
  const handleApiKeyChange = useCallback((value: string) => {
    setApiKey(value);
    localStorage.setItem('elevenlabs_api_key', value);
  }, []);

  // Convert text to morse
  const handleTextChange = useCallback((value: string) => {
    setText(value);
    if (value.trim()) {
      setMorse(textToMorse(value));
    } else {
      setMorse('');
    }
  }, []);

  // Convert morse to text
  const handleMorseChange = useCallback((value: string) => {
    setMorse(value);
    if (value.trim() && validateMorseCode(value)) {
      setText(morseToText(value));
    } else if (value.trim()) {
      setText('Invalid Morse Code');
    } else {
      setText('');
    }
  }, []);

  // Copy to clipboard
  const copyToClipboard = useCallback(async (content: string, type: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast({
        title: "Copied!",
        description: `${type} copied to clipboard`,
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Play morse code audio
  const handlePlayMorse = useCallback(async () => {
    if (!morse.trim() || isPlayingMorse) return;
    
    setIsPlayingMorse(true);
    setActiveSymbol(-1);
    
    await playMorseCode(
      morse,
      (symbol, index) => {
        setActiveSymbol(index);
      },
      () => {
        setIsPlayingMorse(false);
        setActiveSymbol(-1);
      }
    );
  }, [morse, isPlayingMorse]);

  // Play text-to-speech
  const handlePlayText = useCallback(async () => {
    if (!text.trim() || isPlayingText || !apiKey.trim()) {
      if (!apiKey.trim()) {
        toast({
          title: "API Key Required",
          description: "Please enter your ElevenLabs API key in settings",
          variant: "destructive",
        });
      }
      return;
    }
    
    try {
      setIsPlayingText(true);
      
      // Stop any currently playing text audio
      if (textAudioRef.current) {
        textAudioRef.current.pause();
        textAudioRef.current.currentTime = 0;
      }
      
      const audio = await createAudioFromText(text, apiKey);
      textAudioRef.current = audio;
      
      audio.onended = () => {
        setIsPlayingText(false);
        textAudioRef.current = null;
      };
      
      audio.onerror = () => {
        setIsPlayingText(false);
        textAudioRef.current = null;
        toast({
          title: "Playback Error",
          description: "Failed to play text audio. Check your API key.",
          variant: "destructive",
        });
      };
      
      await audio.play();
    } catch (error) {
      setIsPlayingText(false);
      toast({
        title: "Text-to-Speech Error",
        description: error instanceof Error ? error.message : "Failed to convert text to speech",
        variant: "destructive",
      });
    }
  }, [text, isPlayingText, apiKey, toast]);

  const handleStopMorse = useCallback(() => {
    setIsPlayingMorse(false);
    setActiveSymbol(-1);
  }, []);

  const handleStopText = useCallback(() => {
    if (textAudioRef.current) {
      textAudioRef.current.pause();
      textAudioRef.current.currentTime = 0;
    }
    setIsPlayingText(false);
  }, []);

  const handleClear = useCallback(() => {
    setText('');
    setMorse('');
    setActiveSymbol(-1);
    // Stop any playing audio
    if (textAudioRef.current) {
      textAudioRef.current.pause();
      textAudioRef.current.currentTime = 0;
    }
    setIsPlayingText(false);
    setIsPlayingMorse(false);
  }, []);

  // Render morse code with visual feedback
  const renderMorseCode = useCallback((morseCode: string) => {
    return morseCode.split('').map((char, index) => {
      const isActive = activeSymbol === index;
      const baseClasses = "inline-block transition-all duration-150 font-mono text-lg";
      
      if (char === '.') {
        return (
          <span
            key={index}
            className={`${baseClasses} w-2 h-2 rounded-full mx-1 ${
              isActive ? 'bg-morse-active shadow-[0_0_12px_hsl(var(--morse-active))]' : 'bg-morse-code'
            }`}
          />
        );
      } else if (char === '-') {
        return (
          <span
            key={index}
            className={`${baseClasses} w-6 h-2 rounded-full mx-1 ${
              isActive ? 'bg-morse-active shadow-[0_0_12px_hsl(var(--morse-active))]' : 'bg-morse-code'
            }`}
          />
        );
      } else if (char === ' ') {
        return <span key={index} className="inline-block w-4" />;
      } else if (char === '/') {
        return <span key={index} className="inline-block w-8 mx-2 text-center text-morse-inactive">|</span>;
      }
      return <span key={index} className="text-morse-inactive">{char}</span>;
    });
  }, [activeSymbol]);

  return (
    <div className="min-h-screen bg-morse-bg p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Volume2 className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Morse Code Converter
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Professional bidirectional Morse code translator with audio playback
          </p>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <Card className="p-6 bg-gradient-card border-border shadow-card">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-sm font-medium">
                  SETTINGS
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(false)}
                  className="h-8 px-2"
                >
                  ×
                </Button>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  ElevenLabs API Key (for text-to-speech)
                </label>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => handleApiKeyChange(e.target.value)}
                  placeholder="Enter your ElevenLabs API key..."
                  className="bg-input border-border"
                />
                <p className="text-xs text-muted-foreground">
                  Get your API key from{' '}
                  <a 
                    href="https://elevenlabs.io/app/settings/api-keys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    ElevenLabs Settings
                  </a>
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Main Converter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Text Input */}
          <Card className="p-6 bg-gradient-card border-border shadow-card">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-sm font-medium">
                  TEXT INPUT
                </Badge>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(text, 'Text')}
                    disabled={!text.trim()}
                    className="h-8 px-2"
                    title="Copy text"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  {isPlayingText ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleStopText}
                      className="h-8 px-2 text-destructive"
                      title="Stop voice playback"
                    >
                      <Square className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handlePlayText}
                      disabled={!text.trim() || !apiKey.trim()}
                      className="h-8 px-2 text-primary"
                      title={!apiKey.trim() ? "Enter API key in settings" : "Play text as voice"}
                    >
                      <Volume2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
              <Textarea
                value={text}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Type your message here..."
                className="min-h-[200px] bg-input border-border text-foreground font-mono resize-none"
              />
              <div className="text-xs text-muted-foreground">
                Characters: {text.length}
              </div>
            </div>
          </Card>

          {/* Morse Output */}
          <Card className="p-6 bg-gradient-card border-border shadow-card">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-sm font-medium">
                  MORSE CODE
                </Badge>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(morse, 'Morse code')}
                    disabled={!morse.trim()}
                    className="h-8 px-2"
                    title="Copy Morse code"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  {isPlayingMorse ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleStopMorse}
                      className="h-8 px-2 text-destructive"
                      title="Stop Morse audio"
                    >
                      <Square className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handlePlayMorse}
                      disabled={!morse.trim()}
                      className="h-8 px-2 text-primary"
                      title="Play Morse code audio"
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
              <Textarea
                value={morse}
                onChange={(e) => handleMorseChange(e.target.value)}
                placeholder="...  ---  ..."
                className="min-h-[120px] bg-input border-border text-foreground font-mono resize-none"
              />
              {/* Visual Morse Display */}
              {morse && (
                <div className="p-4 bg-morse-bg rounded-lg border border-border min-h-[60px] flex items-center justify-center flex-wrap gap-1">
                  {renderMorseCode(morse)}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4">
          <Button
            onClick={handleClear}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Clear All
          </Button>
          <Button
            onClick={() => setShowSettings(!showSettings)}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Button>
        </div>

        {/* Info Panel */}
        <Card className="p-6 bg-gradient-card border-border shadow-card">
          <h3 className="text-lg font-semibold mb-4 text-primary">About Morse Code</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted-foreground">
            <div>
              <p className="mb-2">
                <strong className="text-foreground">Timing:</strong> Dot (dit) = 1 unit, Dash (dah) = 3 units
              </p>
              <p className="mb-2">
                <strong className="text-foreground">Spacing:</strong> Between symbols = 1 unit, letters = 3 units, words = 7 units
              </p>
            </div>
            <div>
              <p className="mb-2">
                <strong className="text-foreground">Standard:</strong> International Morse Code (ITU-R M.1677-1)
              </p>
              <p className="mb-2">
                <strong className="text-foreground">Frequency:</strong> 800 Hz audio tone
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}