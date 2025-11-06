
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import FeatureCard from './FeatureCard';
import { Loader } from './icons';

const ComplexSolver: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Explain the theory of relativity as if you were explaining it to a 12-year-old, including analogies. Then, write a short Python script to calculate the relativistic time dilation for a given velocity.');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const solveTask = async () => {
    if (!prompt) {
      setError('Please provide a prompt.');
      return;
    }
    setIsLoading(true);
    setResult('');
    setError('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 32768 },
        },
      });
      setResult(response.text);
    } catch (err) {
      console.error(err);
      setError('Failed to process the request. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Complex Task Solver (Thinking Mode)"
      description="Leverage Gemini 2.5 Pro with maximum thinking budget for advanced reasoning, coding, and multi-step tasks."
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="complex-prompt" className="block text-sm font-medium text-gray-300 mb-2">
            Your Complex Prompt
          </label>
          <textarea
            id="complex-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter a complex task or question..."
            rows={8}
            className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button
          onClick={solveTask}
          disabled={isLoading || !prompt}
          className="w-full bg-purple-600 text-white p-3 rounded-lg hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading ? <Loader /> : 'Engage Thinking Mode'}
        </button>

        {error && <p className="text-red-400">{error}</p>}
        {result && (
          <div className="mt-4 p-4 bg-gray-700 rounded-lg">
            <h3 className="font-bold text-lg mb-2">Result:</h3>
            <pre className="text-gray-200 whitespace-pre-wrap font-sans">{result}</pre>
          </div>
        )}
      </div>
    </FeatureCard>
  );
};

export default ComplexSolver;
