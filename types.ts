
export enum Feature {
  Chat,
  FastChat,
  ImageAnalysis,
  ImageGeneration,
  ImageEditing,
  VideoAnalysis,
  AudioAnalysis,
  TTS,
  ComplexSolver,
  Live,
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}
