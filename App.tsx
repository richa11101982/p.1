import React, { useState, useRef } from 'react';
import { MemeCanvas } from './components/MemeCanvas';
import { CaptionGenerator } from './components/CaptionGenerator';
import { ImageRemixer } from './components/ImageRemixer';
import { TextOverlay } from './types';
import { Upload, Download, Type, Trash2, RefreshCw, Github } from 'lucide-react';

export default function App() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [overlays, setOverlays] = useState<TextOverlay[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (typeof event.target?.result === 'string') {
          setImageSrc(event.target.result);
          setOverlays([]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addText = (text: string = "DOUBLE TAP TO EDIT") => {
    const newOverlay: TextOverlay = {
      id: Date.now().toString(),
      text,
      x: 250, // Center-ish default
      y: overlays.length === 0 ? 50 : 450, // Top for first, bottom for second
      fontSize: 40,
      color: '#FFFFFF',
      strokeColor: '#000000',
    };
    setOverlays([...overlays, newOverlay]);
    setSelectedId(newOverlay.id);
  };

  const updateSelectedText = (updates: Partial<TextOverlay>) => {
    if (!selectedId) return;
    setOverlays(overlays.map(o => o.id === selectedId ? { ...o, ...updates } : o));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setOverlays(overlays.filter(o => o.id !== selectedId));
    setSelectedId(null);
  };

  const selectedOverlay = overlays.find(o => o.id === selectedId);

  const downloadMeme = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'meme-gen-ai.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-2 rounded-lg">
              <Type className="text-white h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 hidden sm:block">
              MemeGen AI
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              <Upload size={18} />
              <span className="hidden sm:inline">Upload New</span>
            </button>
            
            <button 
              onClick={downloadMeme}
              disabled={!imageSrc}
              className="flex items-center gap-2 bg-white text-slate-900 px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Download size={18} />
              Export
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8 grid lg:grid-cols-[1fr_380px] gap-8">
        
        {/* Left Column: Canvas Area */}
        <div className="flex flex-col gap-4">
          <div className="relative group">
             <MemeCanvas 
                imageSrc={imageSrc} 
                overlays={overlays}
                onUpdateOverlays={setOverlays}
                selectedId={selectedId}
                onSelect={setSelectedId}
             />
             {/* Floating Action Bar for Canvas */}
             {imageSrc && (
                <div className="absolute top-4 right-4 flex gap-2">
                   <button 
                     onClick={() => addText()}
                     className="bg-slate-800/90 p-2 rounded-lg hover:bg-slate-700 text-white border border-slate-600 shadow-lg transition-all"
                     title="Add Text"
                   >
                     <Type size={20} />
                   </button>
                   <button 
                     onClick={() => setImageSrc(null)}
                     className="bg-slate-800/90 p-2 rounded-lg hover:bg-red-900/80 text-red-400 border border-slate-600 shadow-lg transition-all"
                     title="Clear Image"
                   >
                     <RefreshCw size={20} />
                   </button>
                </div>
             )}
          </div>

          {/* Basic Text Editor controls (when text is selected) */}
          {selectedOverlay && (
            <div className="bg-slate-900 border border-gray-800 rounded-xl p-4 flex flex-col gap-4 animate-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-200">Edit Text</h3>
                <button onClick={deleteSelected} className="text-red-400 hover:text-red-300 p-1">
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input 
                  type="text" 
                  value={selectedOverlay.text}
                  onChange={(e) => updateSelectedText({ text: e.target.value })}
                  className="sm:col-span-2 bg-slate-950 border border-gray-700 rounded-lg p-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <div>
                   <label className="text-xs text-gray-500 mb-1 block">Size</label>
                   <input 
                    type="range" 
                    min="20" 
                    max="120" 
                    value={selectedOverlay.fontSize}
                    onChange={(e) => updateSelectedText({ fontSize: Number(e.target.value) })}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                   />
                </div>
                <div>
                   <label className="text-xs text-gray-500 mb-1 block">Color</label>
                   <div className="flex gap-2">
                      {['#FFFFFF', '#000000', '#FF0000', '#FFFF00', '#00FF00'].map(c => (
                        <button 
                          key={c}
                          onClick={() => updateSelectedText({ color: c })}
                          className={`w-6 h-6 rounded-full border border-gray-600 ${selectedOverlay.color === c ? 'ring-2 ring-blue-500' : ''}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                   </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: AI Tools */}
        <div className="flex flex-col gap-6">
          
          {/* AI Panel 1: Analysis & Captioning */}
          <div className="bg-slate-900 border border-gray-800 rounded-xl p-6 shadow-xl">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-white">Smart Captions</h2>
              <p className="text-xs text-gray-400">Powered by Gemini 3 Pro Preview</p>
            </div>
            {imageSrc ? (
               <CaptionGenerator 
                  imageBase64={imageSrc} 
                  onAddCaption={(text) => addText(text)} 
               />
            ) : (
               <div className="text-center py-8 text-gray-600 text-sm border-2 border-dashed border-gray-800 rounded-lg">
                 Upload an image to generate captions
               </div>
            )}
          </div>

           {/* AI Panel 2: Visual Remixing */}
           <div className="bg-slate-900 border border-gray-800 rounded-xl p-6 shadow-xl">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-white">Visual Remix</h2>
              <p className="text-xs text-gray-400">Powered by Gemini 2.5 Flash Image</p>
            </div>
            {imageSrc ? (
              <ImageRemixer 
                imageBase64={imageSrc}
                onImageRemixed={(newSrc) => {
                  setImageSrc(newSrc);
                  setOverlays([]); // Clear overlays on new image
                }}
              />
            ) : (
              <div className="text-center py-8 text-gray-600 text-sm border-2 border-dashed border-gray-800 rounded-lg">
                 Upload an image to remix styles
               </div>
            )}
          </div>
          
          <div className="mt-auto text-center p-4 text-gray-600 text-xs">
            <p>Generated images are subject to Google AI Terms of Service.</p>
          </div>

        </div>
      </main>
    </div>
  );
}
