
import React, { useState } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import FeatureCard from './FeatureCard';
import { fileToBase64 } from '../utils';
import { Loader } from './icons';

const ImageEditor: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [editedImageUrl, setEditedImageUrl] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('Add a retro, vintage filter to this image.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setEditedImageUrl('');
      setError('');
    }
  };

  const editImage = async () => {
    if (!imageFile || !prompt) {
      setError('Please upload an image and provide an editing instruction.');
      return;
    }
    setIsLoading(true);
    setEditedImageUrl('');
    setError('');

    try {
      const base64Image = await fileToBase64(imageFile);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Image,
                mimeType: imageFile.type,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      if (part?.inlineData) {
        const editedBase64 = part.inlineData.data;
        setEditedImageUrl(`data:${part.inlineData.mimeType};base64,${editedBase64}`);
      } else {
        setError("Couldn't extract the edited image from the response.");
      }
    } catch (err) {
      console.error(err);
      setError('Failed to edit the image. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FeatureCard
      title="Image Editing"
      description="Use text prompts to edit your images with Gemini."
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

        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
            Editing Instruction
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Remove the person in the background"
            rows={3}
            className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button
          onClick={editImage}
          disabled={isLoading || !imageFile}
          className="w-full bg-purple-600 text-white p-3 rounded-lg hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading ? <Loader /> : 'Edit Image'}
        </button>

        {error && <p className="text-red-400">{error}</p>}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-center">
            <div>
                <h3 className="font-bold text-lg mb-2">Original</h3>
                <div className="bg-gray-900 rounded-lg p-2 min-h-[200px] flex items-center justify-center">
                    {originalImageUrl ? <img src={originalImageUrl} alt="Original" className="max-w-full max-h-[40vh] rounded-md" /> : <p className="text-gray-500">Original image</p>}
                </div>
            </div>
            <div>
                <h3 className="font-bold text-lg mb-2">Edited</h3>
                <div className="bg-gray-900 rounded-lg p-2 min-h-[200px] flex items-center justify-center">
                    {isLoading ? <Loader /> : editedImageUrl ? <img src={editedImageUrl} alt="Edited" className="max-w-full max-h-[40vh] rounded-md" /> : <p className="text-gray-500">Edited image will appear here</p>}
                </div>
            </div>
        </div>
      </div>
    </FeatureCard>
  );
};

export default ImageEditor;
