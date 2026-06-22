import { DemoScene } from '../types';

export const DEMO_SCENES: DemoScene[] = [
  {
    id: 'traffic',
    name: 'Metropolitan Intersect',
    emoji: '🚗',
    description: 'Autonomous vehicle viewpoint showing multi-lane road traffic: cars overtaking, slowing down, and motorcycles filtering lanes with high directional linear flow.',
    backgroundColor: '#1e293b', // Deep Slate
    objects: [
      { id: 't-car1', class: 'car', x: 20, y: 140, width: 90, height: 50, vx: 2.2, vy: 0 },
      { id: 't-car2', class: 'car', x: 180, y: 155, width: 85, height: 48, vx: 2.4, vy: 0 },
      { id: 't-car3', class: 'car', x: 500, y: 220, width: 95, height: 52, vx: -2.8, vy: 0 },
      { id: 't-truck1', class: 'truck', x: 350, y: 235, width: 140, height: 65, vx: -1.9, vy: 0 },
      { id: 't-motor1', class: 'motorcycle', x: 50, y: 270, width: 45, height: 40, vx: 3.5, vy: 0.1 },
      { id: 't-car4', class: 'car', x: 640, y: 160, width: 80, height: 46, vx: -2.0, vy: 0 },
      { id: 't-bicycle1', class: 'bicycle', x: 120, y: 90, width: 40, height: 35, vx: 1.0, vy: 0 }
    ]
  },
  {
    id: 'pedestrians',
    name: 'Sleek Retail Walkway',
    emoji: '🚶',
    description: 'Top-down surveillance of a vibrant pedestrian mall. Overlapping walking paths, crossing coordinates, and carrying baggage show complex spatial tracking occlusion.',
    backgroundColor: '#0f172a', // Zinc Dark
    objects: [
      { id: 'p-person1', class: 'person', x: 50, y: 110, width: 40, height: 80, vx: 0.9, vy: 0.2, phase: 0 },
      { id: 'p-bag1', class: 'backpack', x: 52, y: 130, width: 25, height: 30, vx: 0.9, vy: 0.2 },
      { id: 'p-person2', class: 'person', x: 550, y: 140, width: 42, height: 75, vx: -0.7, vy: -0.1, phase: Math.PI / 4 },
      { id: 'p-person3', class: 'person', x: 120, y: 240, width: 38, height: 80, vx: 1.2, vy: -0.3, phase: Math.PI / 2 },
      { id: 'p-handbag1', class: 'handbag', x: 135, y: 260, width: 18, height: 22, vx: 1.2, vy: -0.3 },
      { id: 'p-person4', class: 'person', x: 420, y: 290, width: 44, height: 78, vx: -1.0, vy: 0.1, phase: Math.PI },
      { id: 'p-person5', class: 'person', x: 280, y: 80, width: 41, height: 78, vx: 0.4, vy: 0.8, phase: Math.PI * 1.5 }
    ]
  },
  {
    id: 'smarthome',
    name: 'Smart Office Hub',
    emoji: '💻',
    description: 'Overhead workspace camera analyzing human computer interactions, spotting personal cell phones, notebooks, cups, and digital laptops in use.',
    backgroundColor: '#111827', // Gray-900
    objects: [
      { id: 's-person1', class: 'person', x: 80, y: 100, width: 130, height: 180, vx: 0.1, vy: -0.05, phase: 0 },
      { id: 's-laptop1', class: 'laptop', x: 140, y: 210, width: 65, height: 45, vx: 0.1, vy: -0.05 },
      { id: 's-phone1', class: 'cell phone', x: 220, y: 240, width: 15, height: 25, vx: 0.05, vy: -0.05 },
      { id: 's-person2', class: 'person', x: 450, y: 155, width: 140, height: 190, vx: -0.05, vy: 0.05, phase: Math.PI },
      { id: 's-laptop2', class: 'laptop', x: 410, y: 230, width: 70, height: 50, vx: -0.05, vy: 0.05 },
      { id: 's-tv1', class: 'tv', x: 270, y: 30, width: 120, height: 75, vx: 0, vy: 0 }
    ]
  }
];
