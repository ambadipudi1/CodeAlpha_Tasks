export interface Detection {
  bbox: [number, number, number, number]; // [x, y, width, height]
  class: string;
  score: number;
}

export interface Tracker {
  id: number;
  class: string;
  bbox: [number, number, number, number]; // [x, y, width, height]
  velocity: [number, number, number, number]; // [dx, dy, dw, dh]
  history: [number, number][]; // Array of [cx, cy] center coordinates
  color: string; // Dynamic hex/hsl color code for rendering
  age: number; // For how many frames has this tracker been alive
  timeSinceUpdate: number; // How many frames since it was last associated with a detection
  speed: number; // Pixels per frame of movement
}

export interface TrackingLog {
  id: string;
  timestamp: string; // Formatting HH:mm:ss.SS
  type: 'create' | 'update' | 'delete' | 'info';
  message: string;
  trackerId: number;
  class: string;
}

export interface TrackerStats {
  totalObjectsTracked: number;
  activeTrackersCount: number;
  classCounts: Record<string, number>;
  fps: number;
  detectionTimeMs: number;
  trackingTimeMs: number;
}

export interface DemoSceneObject {
  id: string;
  class: string;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  scaleX?: number; // oscillating scale for walk/drive animation
  phase?: number;  // phase for animation
}

export interface DemoScene {
  id: string;
  name: string;
  emoji: string;
  description: string;
  backgroundColor: string;
  objects: DemoSceneObject[];
}
