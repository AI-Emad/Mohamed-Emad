
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import FeatureCard from './FeatureCard';
import { fileToBase64 } from '../utils';
import { Loader } from './icons';

const ImageAnalyzer: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('What do you see in this image?');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageUrl(URL.createObjectURL(file));
      setResult('');
      setError('');
    }
  };

  const analyzeImage = async () => {
    if (!imageFile || !prompt) {
      setError('Please upload an image and provide a prompt.');
      return;
    }
    setIsLoading(true);
    setResult('');
    setError('');

    try {
      const base64Image = await fileToBase64(imageFile);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: imageFile.type,
                data: base64Image,
              },
            },
            { text: prompt },
          ],
        },
      });

      setResult(response.text);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the image. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Image Understanding"
      description="Upload an image and ask Gemini to analyze its content."
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="image-upload" className="block text-sm font-medium text-gray-300 mb-2">
            Upload Image
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
          />
        </div>

        {imageUrl && (
          <div className="mt-4">
            <img src={imageUrl} alt="Preview" className="max-w-sm mx-auto rounded-lg shadow-lg" />
          </div>
        )}

        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
            Your Question
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., What is this, describe it for me"
            rows={3}
            className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button
          onClick={analyzeImage}
          disabled={isLoading || !imageFile}
          className="w-full bg-purple-600 text-white p-3 rounded-lg hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading ? <Loader /> : 'Analyze Image'}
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

export default ImageAnalyzer;
