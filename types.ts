export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  strokeColor: string;
  isDragging?: boolean;
}

export interface MemeState {
  imageSrc: string | null;
  overlays: TextOverlay[];
  selectedOverlayId: string | null;
  isGenerating: boolean;
}

export enum AIModelType {
  CAPTIONING = 'CAPTIONING',
  EDITING = 'EDITING',
}
