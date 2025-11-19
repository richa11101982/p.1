import React, { useState } from 'react';
import { remixImage } from '../services/geminiService';
import { Spinner } from './Spinner';
import { Image as ImageIcon, Sparkles } from 'lucide-react';

interface ImageRemixerProps {
  imageBase64: string | null;
  onImageRemixed: (newImageBase64: string) => void;
}

export const ImageRemixer: React.FC<ImageRemixerProps> = ({ imageBase64, onImageRemixed }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRemix = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBase64 || !prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const base64Data = imageBase64.split(',')[1];
      const rawBase64 = await remixImage(base64Data, prompt);
      const fullDataUrl = `data:image/png;base64,${rawBase64}`;
      onImageRemixed(fullDataUrl);
      setPrompt('');
    } catch (err) {
      setError("Failed to remix image. Try a different prompt.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!imageBase64) return null;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
        <ImageIcon size={16} /> 
        Remix Background
      </h3>
      
      <form onSubmit={handleRemix} className="relative">
        <input 
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Make it pixel art, add a retro filter, remove background..."
          className="w-full bg-gray-900 border border-gray-700 text-white text-sm rounded-lg p-3 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder-gray-600"
        />
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="absolute right-2 top-2 p-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
            {isLoading ? <Spinner className="w-4 h-4"/> : <Sparkles size={16} />}
        </button>
      </form>
      
      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex gap-2 flex-wrap">
        {['Make it cyberpunk', 'Pencil sketch style', 'Deep fry this meme'].map(suggestion => (
          <button
            key={suggestion}
            type="button"
            onClick={() => setPrompt(suggestion)}
            className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded-md hover:text-white hover:bg-gray-700 border border-gray-700"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};
