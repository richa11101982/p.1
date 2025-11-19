import React, { useState } from 'react';
import { generateFunnyCaptions } from '../services/geminiService';
import { Spinner } from './Spinner';
import { Wand2, Plus } from 'lucide-react';

interface CaptionGeneratorProps {
  imageBase64: string | null;
  onAddCaption: (text: string) => void;
}

export const CaptionGenerator: React.FC<CaptionGeneratorProps> = ({ imageBase64, onAddCaption }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [captions, setCaptions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!imageBase64) return;
    
    setIsLoading(true);
    setError(null);
    try {
      // Strip prefix for API
      const base64Data = imageBase64.split(',')[1];
      const results = await generateFunnyCaptions(base64Data);
      setCaptions(results);
    } catch (e) {
      setError("Failed to generate captions. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!imageBase64) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Magic Captions</h3>
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all
            ${isLoading 
              ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white shadow-lg shadow-purple-500/25'
            }
          `}
        >
          {isLoading ? <Spinner /> : <Wand2 size={16} />}
          {isLoading ? 'Thinking...' : 'Generate Ideas'}
        </button>
      </div>

      {error && (
        <div className="text-red-400 text-sm bg-red-900/20 p-3 rounded border border-red-900/50">
          {error}
        </div>
      )}

      {captions.length > 0 && (
        <div className="grid gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {captions.map((caption, idx) => (
            <button
              key={idx}
              onClick={() => onAddCaption(caption)}
              className="group flex items-center justify-between p-3 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-750 hover:border-purple-500/50 transition-all text-left"
            >
              <span className="text-gray-200 text-sm font-medium leading-tight flex-1 mr-2">"{caption}"</span>
              <div className="bg-gray-700 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-purple-400">
                <Plus size={14} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
