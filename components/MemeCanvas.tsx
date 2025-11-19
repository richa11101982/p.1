import React, { useRef, useEffect, useState } from 'react';
import { TextOverlay } from '../types';

interface MemeCanvasProps {
  imageSrc: string | null;
  overlays: TextOverlay[];
  onUpdateOverlays: (overlays: TextOverlay[]) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export const MemeCanvas: React.FC<MemeCanvasProps> = ({
  imageSrc,
  overlays,
  onUpdateOverlays,
  selectedId,
  onSelect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Load image object when source changes
  useEffect(() => {
    if (!imageSrc) {
      setImageObj(null);
      return;
    }
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => setImageObj(img);
  }, [imageSrc]);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !imageObj) return;

    // Calculate aspect ratio fit
    const containerWidth = containerRef.current?.clientWidth || 500;
    const scale = Math.min(containerWidth / imageObj.width, 1);
    
    canvas.width = imageObj.width;
    canvas.height = imageObj.height;

    // Draw Image
    ctx.drawImage(imageObj, 0, 0);

    // Draw Text
    overlays.forEach((overlay) => {
      ctx.save();
      ctx.font = `900 ${overlay.fontSize}px 'Anton', sans-serif`;
      ctx.fillStyle = overlay.color;
      ctx.strokeStyle = overlay.strokeColor;
      ctx.lineWidth = overlay.fontSize / 15;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Simple word wrap
      const words = overlay.text.toUpperCase().split(' ');
      let line = '';
      const maxWidth = canvas.width * 0.9;
      const lines: string[] = [];
      
      for(let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
          lines.push(line);
          line = words[n] + ' ';
        } else {
          line = testLine;
        }
      }
      lines.push(line);

      const lineHeight = overlay.fontSize * 1.1;
      const totalHeight = lines.length * lineHeight;
      
      // If selected, draw a subtle box behind to indicate selection
      if (selectedId === overlay.id) {
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = '#3b82f6'; // Blue selection
        // Approximate bounding box
        ctx.fillRect(
           overlay.x - maxWidth/2 - 20, 
           overlay.y - totalHeight/2 - 20, 
           maxWidth + 40, 
           totalHeight + 40
        );
        ctx.globalAlpha = 1.0;
        ctx.fillStyle = overlay.color; // Reset fill style
      }

      lines.forEach((l, i) => {
        const yOffset = (i - (lines.length - 1) / 2) * lineHeight;
        ctx.strokeText(l, overlay.x, overlay.y + yOffset);
        ctx.fillText(l, overlay.x, overlay.y + yOffset);
      });

      ctx.restore();
    });

  }, [imageObj, overlays, selectedId]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    // Simple hit detection (check distance to center of text)
    // In a real app, calculate accurate bounding box
    const hit = overlays.find(o => {
      const dist = Math.sqrt(Math.pow(mouseX - o.x, 2) + Math.pow(mouseY - o.y, 2));
      return dist < 100; // Hit radius
    });

    if (hit) {
        onSelect(hit.id);
        setIsDragging(true);
        setDragStart({ x: mouseX, y: mouseY });
    } else {
        onSelect(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !selectedId) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const deltaX = mouseX - dragStart.x;
    const deltaY = mouseY - dragStart.y;

    onUpdateOverlays(overlays.map(o => {
        if (o.id === selectedId) {
            return { ...o, x: o.x + deltaX, y: o.y + deltaY };
        }
        return o;
    }));

    setDragStart({ x: mouseX, y: mouseY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div ref={containerRef} className="w-full flex justify-center bg-gray-900/50 rounded-lg overflow-hidden border border-gray-700 min-h-[400px] items-center">
      {imageSrc ? (
        <canvas 
          ref={canvasRef} 
          className="max-w-full h-auto cursor-move touch-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      ) : (
        <div className="text-gray-500 flex flex-col items-center p-10">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Upload an image to start</span>
        </div>
      )}
    </div>
  );
};
