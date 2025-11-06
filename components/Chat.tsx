
import { GoogleGenAI, Chat as GeminiChat } from '@google/genai';
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import FeatureCard from './FeatureCard';
import { Loader } from './icons';

interface ChatProps {
  model: 'gemini-2.5-flash' | 'gemini-flash-lite-latest';
  title: string;
}

const Chat: React.FC<ChatProps> = ({ model, title }) => {
  const [chat, setChat] = useState<GeminiChat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    const newChat = ai.chats.create({
      model: model,
      history: [],
    });
    setChat(newChat);
    setMessages([]);
  }, [model]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !chat) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await chat.sendMessageStream({ message: input });
      let modelResponse = '';
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: '' }] }]);
      
      for await (const chunk of result) {
        modelResponse += chunk.text;
        setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].parts[0].text = modelResponse;
            return newMessages;
        });
      }

    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: 'Sorry, something went wrong.' }] };
      setMessages(prev => [...prev.slice(0, -1), errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard title={title} description={`A conversational chatbot powered by ${model}.`}>
      <div className="flex flex-col h-full">
        <div className="flex-grow overflow-y-auto pr-4 space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-lg p-3 rounded-lg ${msg.role === 'user' ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                <pre className="whitespace-pre-wrap font-sans">{msg.parts[0].text}</pre>
              </div>
            </div>
          ))}
          {isLoading && messages[messages.length-1].role === 'user' && (
             <div className="flex justify-start">
                <div className="max-w-lg p-3 rounded-lg bg-gray-700 text-gray-200">
                    <Loader />
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSendMessage} className="mt-4 flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something..."
            disabled={isLoading}
            className="flex-grow p-3 bg-gray-700 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
          />
          <button type="submit" disabled={isLoading || !input.trim()} className="bg-purple-600 text-white p-3 rounded-r-lg hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed">
            Send
          </button>
        </form>
      </div>
    </FeatureCard>
  );
};

export default Chat;
