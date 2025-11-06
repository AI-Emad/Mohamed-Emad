
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import FeatureCard from './FeatureCard';
import { decode, decodeAudioData } from '../utils';
import { Loader } from './icons';

const TextToSpeech: React.FC = () => {
  const [text, setText] = useState<string>('Hello! I am Gemini, a large language model from Google. I can convert text into natural-sounding speech. Try typing something here!');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext on user interaction (handled in generateSpeech)
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  const generateSpeech = async () => {
    if (!text) {
      setError('Please enter some text to synthesize.');
      return;
    }
    setIsLoading(true);
    setError('');

    // Create AudioContext on first user gesture
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    // Resume context if it was suspended
    if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });
      
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioBytes = decode(base64Audio);
        const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current, 24000, 1);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start();
      } else {
        setError("Could not retrieve audio data from the response.");
      }
    } catch (err) {
      console.error(err);
      setError('Failed to generate speech. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Text-to-Speech"
      description="Convert text into high-quality, natural-sounding audio."
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="tts-text" className="block text-sm font-medium text-gray-300 mb-2">
            Text to Synthesize
          </label>
          <textarea
            id="tts-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text here..."
            rows={6}
            className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button
          onClick={generateSpeech}
          disabled={isLoading || !text}
          className="w-full bg-purple-600 text-white p-3 rounded-lg hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading ? <Loader /> : 'Generate Speech'}
        </button>

        {error && <p className="text-red-400">{error}</p>}
      </div>
    </FeatureCard>
  );
};

export default TextToSpeech;
