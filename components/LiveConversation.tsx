
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import FeatureCard from './FeatureCard';
import { createPcmBlob, decode, decodeAudioData } from '../utils';

const LiveConversation: React.FC = () => {
    const [isSessionActive, setIsSessionActive] = useState<boolean>(false);
    const [statusMessage, setStatusMessage] = useState<string>('Ready to connect.');
    const [error, setError] = useState<string>('');
    const [transcription, setTranscription] = useState<string[]>([]);
    
    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const nextStartTimeRef = useRef<number>(0);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    const cleanup = useCallback(() => {
        streamRef.current?.getTracks().forEach(track => track.stop());
        scriptProcessorRef.current?.disconnect();
        mediaStreamSourceRef.current?.disconnect();
        inputAudioContextRef.current?.close();
        outputAudioContextRef.current?.close();
        
        scriptProcessorRef.current = null;
        mediaStreamSourceRef.current = null;
        inputAudioContextRef.current = null;
        outputAudioContextRef.current = null;
        streamRef.current = null;

        sourcesRef.current.forEach(source => source.stop());
        sourcesRef.current.clear();
        nextStartTimeRef.current = 0;
    }, []);

    const stopSession = useCallback(async () => {
        setStatusMessage('Disconnecting...');
        if (sessionPromiseRef.current) {
            try {
                const session = await sessionPromiseRef.current;
                session.close();
            } catch (e) {
                console.error("Error closing session:", e);
            }
        }
        cleanup();
        setIsSessionActive(false);
        setStatusMessage('Disconnected. Ready to connect.');
        sessionPromiseRef.current = null;
    }, [cleanup]);

    useEffect(() => {
        return () => {
            if (isSessionActive) {
                stopSession();
            }
        };
    }, [isSessionActive, stopSession]);


    const startSession = async () => {
        setIsSessionActive(true);
        setStatusMessage('Connecting...');
        setError('');
        setTranscription([]);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            nextStartTimeRef.current = 0;
            sourcesRef.current.clear();

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: async () => {
                        setStatusMessage('Connection open. Starting microphone...');
                        
                        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
                        mediaStreamSourceRef.current = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
                        scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createPcmBlob(inputData);
                            if (sessionPromiseRef.current) {
                                sessionPromiseRef.current.then((session) => {
                                    session.sendRealtimeInput({ media: pcmBlob });
                                });
                            }
                        };

                        mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(inputAudioContextRef.current.destination);
                        setStatusMessage('Microphone active. You can start speaking.');
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (base64Audio && outputAudioContextRef.current) {
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
                            const source = outputAudioContextRef.current.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContextRef.current.destination);
                            source.addEventListener('ended', () => {
                                sourcesRef.current.delete(source);
                            });
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            sourcesRef.current.add(source);
                        }

                        if (message.serverContent?.interrupted) {
                            sourcesRef.current.forEach(source => source.stop());
                            sourcesRef.current.clear();
                            nextStartTimeRef.current = 0;
                        }

                        let newTranscript = '';
                        if (message.serverContent?.inputTranscription) {
                            newTranscript = `You: ${message.serverContent.inputTranscription.text}`;
                        } else if (message.serverContent?.outputTranscription) {
                            newTranscript = `Gemini: ${message.serverContent.outputTranscription.text}`;
                        }
                        if (newTranscript) {
                            setTranscription(prev => [...prev, newTranscript]);
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        setError('An error occurred with the session.');
                        stopSession();
                    },
                    onclose: (e: CloseEvent) => {
                        console.log('Session closed');
                        stopSession();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                },
            });
            await sessionPromiseRef.current;
        } catch (err) {
            console.error(err);
            setError('Failed to start session. Please check permissions and console for details.');
            setIsSessionActive(false);
            setStatusMessage('Connection failed.');
        }
    };
    
    return (
        <FeatureCard title="Live Conversation" description="Have a real-time, voice-based conversation with Gemini.">
            <div className="flex flex-col items-center justify-center h-full space-y-6">
                <button
                    onClick={isSessionActive ? stopSession : startSession}
                    className={`px-8 py-4 text-lg font-bold text-white rounded-full transition-all duration-300 ${isSessionActive ? 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-500/50' : 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/50'}`}
                >
                    {isSessionActive ? 'Stop Conversation' : 'Start Conversation'}
                </button>
                <p className="text-gray-400">{statusMessage}</p>
                {error && <p className="text-red-400">{error}</p>}
                <div className="w-full max-w-lg h-64 bg-gray-900 rounded-lg p-4 overflow-y-auto border border-gray-700">
                    <h3 className="text-lg font-semibold mb-2 text-gray-300">Live Transcription</h3>
                    <div className="space-y-2 text-sm text-gray-200">
                        {transcription.map((line, index) => (
                            <p key={index}>{line}</p>
                        ))}
                    </div>
                </div>
            </div>
        </FeatureCard>
    );
};

export default LiveConversation;

