import React, { useState } from 'react';
import { Feature } from './types';
import { ChatIcon, CodeIcon, FastChatIcon, ImageIcon, ImageEditIcon, LiveIcon, MusicIcon, TtsIcon, VideoIcon, VisionIcon, EmailIcon, PhoneIcon } from './components/icons';
import Chat from './components/Chat';
import ImageAnalyzer from './components/ImageAnalyzer';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import VideoAnalyzer from './components/VideoAnalyzer';
import AudioAnalyzer from './components/AudioAnalyzer';
import TextToSpeech from './components/TextToSpeech';
import ComplexSolver from './components/ComplexSolver';
import LiveConversation from './components/LiveConversation';

const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<Feature>(Feature.Chat);

  const features = [
    { id: Feature.Chat, name: 'Chat Bot', icon: <ChatIcon />, model: 'gemini-2.5-flash' },
    { id: Feature.FastChat, name: 'Low-Latency Chat', icon: <FastChatIcon />, model: 'gemini-flash-lite-latest' },
    { id: Feature.ImageAnalysis, name: 'Image Understanding', icon: <VisionIcon />, model: 'gemini-2.5-flash' },
    { id: Feature.ImageGeneration, name: 'Image Generation', icon: <ImageIcon />, model: 'imagen-4.0-generate-001' },
    { id: Feature.ImageEditing, name: 'Image Editing', icon: <ImageEditIcon />, model: 'gemini-2.5-flash-image' },
    { id: Feature.VideoAnalysis, name: 'Video Analysis', icon: <VideoIcon />, model: 'gemini-2.5-pro' },
    { id: Feature.AudioAnalysis, name: 'Audio Analysis', icon: <MusicIcon />, model: 'gemini-2.5-flash' },
    { id: Feature.TTS, name: 'Text-to-Speech', icon: <TtsIcon />, model: 'gemini-2.5-flash-preview-tts' },
    { id: Feature.ComplexSolver, name: 'Complex Tasks', icon: <CodeIcon />, model: 'gemini-2.5-pro' },
    { id: Feature.Live, name: 'Live Conversation', icon: <LiveIcon />, model: 'gemini-2.5-flash-native-audio-preview-09-2025' },
  ];

  const renderFeature = () => {
    switch (activeFeature) {
      case Feature.Chat:
        return <Chat model="gemini-2.5-flash" title="Chat Bot" />;
      case Feature.FastChat:
        return <Chat model="gemini-flash-lite-latest" title="Low-Latency Chat" />;
      case Feature.ImageAnalysis:
        return <ImageAnalyzer />;
      case Feature.ImageGeneration:
        return <ImageGenerator />;
      case Feature.ImageEditing:
        return <ImageEditor />;
      case Feature.VideoAnalysis:
        return <VideoAnalyzer />;
      case Feature.AudioAnalysis:
        return <AudioAnalyzer />;
      case Feature.TTS:
        return <TextToSpeech />;
      case Feature.ComplexSolver:
        return <ComplexSolver />;
      case Feature.Live:
        return <LiveConversation />;
      default:
        return <Chat model="gemini-2.5-flash" title="Chat Bot" />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
      <nav className="w-16 md:w-64 bg-gray-900 border-r border-gray-700 flex flex-col p-2">
        <div className="flex items-center justify-center md:justify-start mb-6 pt-4 px-2">
          <svg className="w-8 h-8 text-purple-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.5C12 2.5 6.5 5.5 6.5 12C6.5 18.5 12 21.5 12 21.5C12 21.5 17.5 18.5 17.5 12C17.5 5.5 12 2.5 12 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path><path d="M12 2.5C12 2.5 17.5 5.5 17.5 12C17.5 18.5 12 21.5 12 21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
          <span className="hidden md:block ml-3 text-xl font-bold">Me Ai</span>
        </div>
        <ul className="space-y-2 flex-grow">
          {features.map((feature) => (
            <li key={feature.id}>
              <button
                onClick={() => setActiveFeature(feature.id)}
                className={`w-full flex items-center p-3 rounded-lg transition-colors ${
                  activeFeature === feature.id
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {feature.icon}
                <span className="hidden md:block ml-4">{feature.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-4 border-t border-gray-800">
          <ul className="space-y-2">
            <li>
                <a href="mailto:info@mremad.com" className="w-full flex items-center p-3 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
                    <EmailIcon />
                    <span className="hidden md:block ml-4 text-sm">info@mremad.com</span>
                </a>
            </li>
            <li>
                <a href="tel:+9710564550925" className="w-full flex items-center p-3 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
                    <PhoneIcon />
                    <span className="hidden md:block ml-4 text-sm">+9710564550925</span>
                </a>
            </li>
          </ul>
          <div className="text-center mt-4 pt-4 border-t border-gray-800">
            <p className="text-gray-500 text-xs hidden md:block">Developed by</p>
            <p className="text-gray-400 font-bold hidden md:block">Mohamed Emad</p>
            <p className="text-gray-400 font-bold md:hidden text-lg">Me</p>
          </div>
        </div>
      </nav>
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {renderFeature()}
      </main>
    </div>
  );
};

export default App;