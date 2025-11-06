import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import FeatureCard from './FeatureCard';
import { fileToBase64 } from '../utils';
import { Loader } from './icons';

const AudioAnalyzer: React.FC = () => {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('What is the name of this music?');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      setAudioUrl(URL.createObjectURL(file));
      setResult('');
      setError('');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], "recording.webm", { type: "audio/webm" });
        setAudioFile(audioFile);
        setAudioUrl(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setError('');
    } catch (err) {
      console.error("Error starting recording:", err);
      setError("Could not start recording. Please ensure microphone permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const analyzeAudio = async () => {
    if (!audioFile || !prompt) {
      setError('Please provide audio and a prompt.');
      return;
    }
    setIsLoading(true);
    setResult('');
    setError('');

    try {
      const base64Audio = await fileToBase64(audioFile);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: audioFile.type,
                data: base64Audio,
              },
            },
            { text: prompt },
          ],
        },
      });

      setResult(response.text);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze audio. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Audio Analysis & Transcription"
      description="Upload or record audio to transcribe speech or ask questions (e.g., 'What is this music?')."
    >
      <div className="space-y-4">
        <div className="flex gap-4">
            <button onClick={isRecording ? stopRecording : startRecording} className={`w-full p-3 rounded-lg text-white font-semibold ${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {isRecording ? 'Stop Recording' : 'Start Recording'}
            </button>
            <label className="w-full cursor-pointer bg-gray-600 hover:bg-gray-700 text-white font-semibold p-3 rounded-lg text-center">
                <span>Upload Audio File</span>
                <input type="file" accept="audio/*" onChange={handleFileChange} className="hidden" />
            </label>
        </div>

        {audioUrl && (
          <div className="mt-4">
            <audio src={audioUrl} controls className="w-full" />
          </div>
        )}

        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
            Your Question / Instruction
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Transcribe this audio or 'What song is this?'"
            rows={3}
            className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button
          onClick={analyzeAudio}
          disabled={isLoading || !audioFile}
          className="w-full bg-purple-600 text-white p-3 rounded-lg hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading ? <Loader /> : 'Analyze Audio'}
        </button>

        {error && <p className="text-red-400">{error}</p>}
        {result && (
          <div className="mt-4 p-4 bg-gray-700 rounded-lg">
            <h3 className="font-bold text-lg mb-2">Analysis Result:</h3>
            <pre className="text-gray-200 whitespace-pre-wrap font-sans">{result}</pre>
          </div>
        )}
      </div>
    </FeatureCard>
  );
};

export default AudioAnalyzer;