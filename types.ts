import { Vector3 } from "three";

export enum TemplateType {
  HEARTS = 'HEARTS',
  FLOWERS = 'FLOWERS',
  SATURN = 'SATURN',
  FIREWORKS = 'FIREWORKS',
  CUSTOM = 'CUSTOM'
}

export interface ParticleConfig {
  count: number;
  color: string;
  size: number;
  speed: number;
  spread: number;
  noiseStrength: number;
  shapeType: 'circle' | 'star' | 'heart' | 'ring';
  gravity: number;
}

export interface HandData {
  isOpen: number; // 0 to 1 (closed to open)
  position: { x: number; y: number }; // Normalized -1 to 1
  pinchDistance: number; // 0 to 1
  detected: boolean;
}
