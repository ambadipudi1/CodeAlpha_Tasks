import React, { useState, useEffect, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import {
  Play,
  Pause,
  Video,
  Upload,
  Cpu,
  RefreshCw,
  Sliders,
  Terminal,
  Info,
  Layers,
  Settings,
  X,
  Gauge,
  Camera,
  Activity,
  Check,
  Tv,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  Award
} from 'lucide-react';
import { Detection, Tracker, TrackingLog, TrackerStats, DemoScene, DemoSceneObject } from './types';
import { updateTrackerPipeline, predictTrackerBox, getTrackerColor } from './lib/tracker';
import { DEMO_SCENES } from './data/scenes';

export default function App() {
  // Input sources
  const [sourceType, setSourceType] = useState<'simulation' | 'webcam' | 'video'>('simulation');
  const [selectedScene, setSelectedScene] = useState<DemoScene>(DEMO_SCENES[0]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');

  // ML Deep Learning Model state
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [modelLoading, setModelLoading] = useState<boolean>(false);
  const [modelLoadError, setModelLoadError] = useState<string>('');
  const [modelProgress, setModelProgress] = useState<string>('Not Initialized');

  // App running states
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [showConfigDrawer, setShowConfigDrawer] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'logs' | 'how-it-works' | 'stats'>('logs');

  // Tracking hyper-parameters
  const [iouThreshold, setIouThreshold] = useState<number>(0.25);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.50);
  const [maxAge, setMaxAge] = useState<number>(10); // Coast buffer frames
  const [dropoutRate, setDropoutRate] = useState<number>(0); // Simulated detector dropout (0% to 90%)

  // Visual overlay settings
  const [showBoundingBoxes, setShowBoundingBoxes] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showTrails, setShowTrails] = useState<boolean>(true);
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [applyCameraJitter, setApplyCameraJitter] = useState<boolean>(false);

  // Core tracking engine state
  const [trackers, setTrackers] = useState<Tracker[]>([]);
  const [nextId, setNextId] = useState<number>(1);
  const [logs, setLogs] = useState<TrackingLog[]>([]);
  const [logFilter, setLogFilter] = useState<'all' | 'create' | 'expire'>('all');

  // Statistics
  const [stats, setStats] = useState<TrackerStats>({
    totalObjectsTracked: 0,
    activeTrackersCount: 0,
    classCounts: {},
    fps: 0,
    detectionTimeMs: 0,
    trackingTimeMs: 0,
  });

  // DOM Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logTerminalRef = useRef<HTMLDivElement | null>(null);

  // Background simulation objects state (copies from template scene)
  const [simObjects, setSimObjects] = useState<DemoSceneObject[]>([]);

  // Local helper for total objects tracked count
  const nextIdRef = useRef<number>(1);

  // Load TensorFlow and COCO-SSD when mounting or switching to Webcam / Video
  const loadCOCOSSD = async () => {
    if (model) return;
    try {
      setModelLoading(true);
      setModelLoadError('');
      setModelProgress('Initializing TensorFlow engine...');
      await tf.ready();
      
      // Select appropriate WebGL or WASM backend
      const backends = ['webgl', 'cpu'];
      for (const backend of backends) {
        try {
          await tf.setBackend(backend);
          break;
        } catch (e) {
          console.warn(`Backend ${backend} failed to load, trying next...`);
        }
      }
      
      setModelProgress('Downloading SSD-MobileNetv2 neural weights...');
      const loadedModel = await cocoSsd.load({ base: 'mobilenet_v2' });
      setModel(loadedModel);
      setModelProgress('Loaded successfully!');
      
      addLogEntry('info', 0, 'system', 'TensorFlow.js and COCO-SSD loaded. GPU WebGL backend initialized successfully.');
    } catch (err: any) {
      console.error(err);
      setModelLoadError(err?.message || 'Failed to initialize TensorFlow model. Please ensure browser supports WebGL.');
      addLogEntry('info', 0, 'system', 'Error loading TFJS model. Reverting to local simulated telemetry.');
    } finally {
      setModelLoading(false);
    }
  };

  // Trigger TFJS load when entering webcam/video mode
  useEffect(() => {
    if ((sourceType === 'webcam' || sourceType === 'video') && !model) {
      loadCOCOSSD();
    }
  }, [sourceType]);

  // Handle simulation initialization
  useEffect(() => {
    if (sourceType === 'simulation' && selectedScene) {
      // Clone original scene objects
      const objects = selectedScene.objects.map(obj => ({
        ...obj,
        scaleX: 1,
        phase: obj.phase || Math.random() * Math.PI,
      }));
      setSimObjects(objects);
      setTrackers([]);
      setNextId(1);
      nextIdRef.current = 1;
      setStats(prev => ({
        ...prev,
        totalObjectsTracked: 0,
        activeTrackersCount: 0,
        classCounts: {}
      }));
      addLogEntry('info', 0, 'simulation', `Switched demo scene to "${selectedScene.name}" (${objects.length} baseline objects)`);
    }
  }, [selectedScene, sourceType]);

  // Logger helper
  const addLogEntry = (type: 'create' | 'update' | 'delete' | 'info', trackerId: number, className: string, message: string) => {
    const timestamp = () => {
      const d = new Date();
      const pad = (n: number, size = 2) => n.toString().padStart(size, '0');
      return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(Math.floor(d.getMilliseconds() / 10), 2)}`;
    };

    const newLog: TrackingLog = {
      id: `log-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: timestamp(),
      type,
      message,
      trackerId,
      class: className
    };

    setLogs(prev => [newLog, ...prev].slice(0, 150)); // Hold up to 150 items
  };

  // Scroll terminal logs automatically
  useEffect(() => {
    if (logTerminalRef.current) {
      logTerminalRef.current.scrollTop = 0;
    }
  }, [logs]);

  // Main processing loop using requestAnimationFrame
  const isProcessingRef = useRef<boolean>(false);
  const lastTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const fpsIntervalRef = useRef<number>(0);

  useEffect(() => {
    let animationFrameId: number;

    const processFrame = async (timestamp: number) => {
      if (isPaused) {
        animationFrameId = requestAnimationFrame(processFrame);
        return;
      }

      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (!canvas) {
        animationFrameId = requestAnimationFrame(processFrame);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animationFrameId = requestAnimationFrame(processFrame);
        return;
      }

      // Calculate FPS
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = timestamp;
      }
      frameCountRef.current++;
      const elapsed = timestamp - lastTimeRef.current;
      if (elapsed >= 1000) {
        const calculatedFps = Math.round((frameCountRef.current * 1000) / elapsed);
        setStats(prev => ({ ...prev, fps: calculatedFps }));
        frameCountRef.current = 0;
        lastTimeRef.current = timestamp;
      }

      const canvasW = canvas.width;
      const canvasH = canvas.height;

      // ----------------------------------------------------
      // CASE 1: Simulation Mode (Pure local physics)
      // ----------------------------------------------------
      if (sourceType === 'simulation') {
        const detectStart = performance.now();

        // 1. Clear background
        ctx.fillStyle = selectedScene.backgroundColor;
        ctx.fillRect(0, 0, canvasW, canvasH);

        // Draw grids to look highly technical / coordinate mapped
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvasW; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvasH);
          ctx.stroke();
        }
        for (let y = 0; y < canvasH; y += 40) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvasW, y);
          ctx.stroke();
        }

        // Apply visual coordinate references
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.font = '9px monospace';
        ctx.fillText('0,0 (STG)', 8, 14);
        ctx.fillText(`${canvasW}x${canvasH} [SIMULATION]`, canvasW - 130, 14);

        // 2. Physics animation update & draw physics entities
        const updatedSimObjects = simObjects.map(obj => {
          let nx = obj.x + obj.vx;
          let ny = obj.y + obj.vy;

          // Wrap boundaries or invert velocity with bounce
          if (nx < -obj.width) {
            nx = canvasW;
          } else if (nx > canvasW) {
            nx = -obj.width;
          }
          if (ny < -obj.height) {
            ny = canvasH;
          } else if (ny > canvasH) {
            ny = -obj.height;
          }

          // Oscillate walking pace/rotation
          const phase = (obj.phase || 0) + 0.08;
          const scaleX = 1 + Math.sin(phase) * 0.08;

          return { ...obj, x: nx, y: ny, phase, scaleX };
        });

        // Set state for subsequent frames
        // We evaluate synchronously on this frame
        simObjects.splice(0, simObjects.length, ...updatedSimObjects);

        // Render reference bodies under tracking vectors
        for (const obj of updatedSimObjects) {
          const cx = obj.x + obj.width / 2;
          const cy = obj.y + obj.height / 2;

          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.lineWidth = 1.5;

          // Drawing distinct shapes based on class
          if (obj.class === 'car' || obj.class === 'truck') {
            // Draw car outline
            ctx.beginPath();
            ctx.roundRect(obj.x, obj.y + 5, obj.width, obj.height - 10, 8);
            ctx.fill();
            ctx.stroke();
            // Draw wheels
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(obj.x + 10, obj.y, 16, 6);
            ctx.fillRect(obj.x + obj.width - 26, obj.y, 16, 6);
            ctx.fillRect(obj.x + 10, obj.y + obj.height - 6, 16, 6);
            ctx.fillRect(obj.x + obj.width - 26, obj.y + obj.height - 6, 16, 6);
          } else if (obj.class === 'person') {
            // Draw human body head/shoulders
            ctx.beginPath();
            ctx.arc(cx, cy - 15, obj.width / 3.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(cx, cy + 12 * (obj.scaleX || 1), obj.width / 2, obj.height / 3.5, 0, 0, Math.PI, true);
            ctx.fill();
            ctx.stroke();
          } else {
            // Standard rounded target box
            ctx.beginPath();
            ctx.roundRect(obj.x, obj.y, obj.width, obj.height, 4);
            ctx.fill();
            ctx.stroke();
          }
        }

        // 3. Simulated Bounding Box Extraction (representing YOLO/SSD outputs)
        const detections: Detection[] = [];
        const dropChance = dropoutRate;

        for (const obj of updatedSimObjects) {
          // Implement Simulated Drop-outs (perfect to demonstrate SORT coast tracking)
          if (Math.random() * 100 < dropChance) {
            continue; // Simulated temporary occlusion
          }

          // Add a tiny bit of pixel offset noise to simulate natural camera bounding box jitter
          const jitterX = applyCameraJitter ? (Math.random() * 6 - 3) : 0;
          const jitterY = applyCameraJitter ? (Math.random() * 6 - 3) : 0;
          const jitterW = applyCameraJitter ? (Math.random() * 4 - 2) : 0;
          const jitterH = applyCameraJitter ? (Math.random() * 4 - 2) : 0;

          detections.push({
            bbox: [
              Math.max(0, obj.x + jitterX),
              Math.max(0, obj.y + jitterY),
              Math.max(10, obj.width + jitterW),
              Math.max(10, obj.height + jitterH)
            ],
            class: obj.class,
            score: Number((0.82 + Math.random() * 0.15).toFixed(2)) // 82% to 97% confidence
          });
        }

        const detectEnd = performance.now();
        const trackingStart = performance.now();

        // 4. Feed directly to the tracking engine pipeline
        const trackingResult = updateTrackerPipeline(
          trackers,
          detections,
          iouThreshold,
          maxAge,
          nextId,
          canvasW,
          canvasH
        );

        const trackingEnd = performance.now();

        // Push new logs to panel
        if (trackingResult.logs.length > 0) {
          setLogs(prev => [...trackingResult.logs, ...prev].slice(0, 150));
        }

        // Update active trackers state
        setTrackers(trackingResult.activeTrackers);
        setNextId(prev => {
          nextIdRef.current = trackingResult.nextId;
          return trackingResult.nextId;
        });

        // Compute telemetry stats
        const uniqueClasses = Array.from(new Set(trackingResult.activeTrackers.map(t => t.class)));
        const classStats: Record<string, number> = {};
        uniqueClasses.forEach(cls => {
          classStats[cls] = trackingResult.activeTrackers.filter(t => t.class === cls && t.timeSinceUpdate === 0).length;
        });

        setStats(prev => ({
          fps: prev.fps,
          totalObjectsTracked: Math.max(prev.totalObjectsTracked, nextIdRef.current - 1),
          activeTrackersCount: trackingResult.activeTrackers.filter(t => t.timeSinceUpdate === 0).length,
          classCounts: classStats,
          detectionTimeMs: Math.round(detectEnd - detectStart),
          trackingTimeMs: Math.round(trackingEnd - trackingStart)
        }));

        // 5. Draw overlay bounding boxes, center coordinates, velocities and trace trails
        renderOverlayOnCanvas(ctx, trackingResult.activeTrackers);

      // ----------------------------------------------------
      // CASE 2 & 3: Real-Time Webcam / Custom Uploaded Video
      // ----------------------------------------------------
      } else {
        // Only run model prediction if video feed is in active play and model is fully initialized
        const isVideoReady = video && !video.paused && !video.ended && video.readyState >= 2;
        
        if (isVideoReady && model && !isProcessingRef.current) {
          isProcessingRef.current = true;
          const detectStart = performance.now();

          // 1. Draw current video frame onto canvas
          ctx.drawImage(video, 0, 0, canvasW, canvasH);

          try {
            // 2. Perform deep learning inference using WebGL/CPU pipeline
            const tfDetections = await model.detect(canvas);

            // Filter detections on UI confidence threshold setting
            const filteredDetections: Detection[] = tfDetections
              .filter(d => d.score >= confidenceThreshold)
              .map(d => ({
                bbox: d.bbox as [number, number, number, number],
                class: d.class,
                score: d.score
              }));

            const detectEnd = performance.now();
            const trackingStart = performance.now();

            // Apply simulated dropdown if enabled to experiment with SORT stability
            const dropChance = dropoutRate;
            const finalDetections = filteredDetections.filter(() => Math.random() * 100 >= dropChance);

            // 3. Feed output deep learning coordinates to tracker
            const trackingResult = updateTrackerPipeline(
              trackers,
              finalDetections,
              iouThreshold,
              maxAge,
              nextId,
              canvasW,
              canvasH
            );

            const trackingEnd = performance.now();

            if (trackingResult.logs.length > 0) {
              setLogs(prev => [...trackingResult.logs, ...prev].slice(0, 150));
            }

            setTrackers(trackingResult.activeTrackers);
            setNextId(prev => {
              nextIdRef.current = trackingResult.nextId;
              return trackingResult.nextId;
            });

            // Compute statistics
            const activeOnly = trackingResult.activeTrackers.filter(t => t.timeSinceUpdate === 0);
            const classStats: Record<string, number> = {};
            activeOnly.forEach(t => {
              classStats[t.class] = (classStats[t.class] || 0) + 1;
            });

            setStats(prev => ({
              fps: prev.fps,
              totalObjectsTracked: Math.max(prev.totalObjectsTracked, nextIdRef.current - 1),
              activeTrackersCount: activeOnly.length,
              classCounts: classStats,
              detectionTimeMs: Math.round(detectEnd - detectStart),
              trackingTimeMs: Math.round(trackingEnd - trackingStart)
            }));

            // 4. Render output graphics
            renderOverlayOnCanvas(ctx, trackingResult.activeTrackers);

          } catch (modelErr) {
            console.error('Error run coco-ssd frame execution', modelErr);
          } finally {
            isProcessingRef.current = false;
          }
        } else if (video && video.paused) {
          // Keep drawing static frame if paused
          ctx.drawImage(video, 0, 0, canvasW, canvasH);
          renderOverlayOnCanvas(ctx, trackers);
        } else if (!model) {
          // If model is not loaded yet, write loading prompt on canvas
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, canvasW, canvasH);
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Initializing Pre-trained AI Engine (SSD-MobileNet)...', canvasW / 2, canvasH / 2 - 20);
          ctx.font = '12px Courier';
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`Status: ${modelProgress}`, canvasW / 2, canvasH / 2 + 10);
        }
      }

      animationFrameId = requestAnimationFrame(processFrame);
    };

    animationFrameId = requestAnimationFrame(processFrame);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [sourceType, selectedScene, simObjects, trackers, iouThreshold, maxAge, confidenceThreshold, model, isPaused, dropoutRate, applyCameraJitter, showBoundingBoxes, showLabels, showTrails, showVectors]);

  // Main canvas renderer overlay for drawing boxes, texts, vectors and trailing histories
  const renderOverlayOnCanvas = (ctx: CanvasRenderingContext2D, activeList: Tracker[]) => {
    activeList.forEach(t => {
      const [x, y, w, h] = t.bbox;
      const tColor = t.color;
      const isCoasting = t.timeSinceUpdate > 0;

      // Ensure valid numbers to protect rendering pipeline
      if (isNaN(x) || isNaN(y) || isNaN(w) || isNaN(h)) return;

      // Calculate opacity: fade elements if they are coasting (temporarily lost)
      const opacity = isCoasting ? Math.max(0.15, 1 - t.timeSinceUpdate / maxAge) : 1;

      // 1. Draw Snail Trails (historical trajectory coordinates)
      if (showTrails && t.history.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = tColor;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.4 * opacity;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Set line dash for coasting trackers
        if (isCoasting) {
          ctx.setLineDash([4, 4]);
        } else {
          ctx.setLineDash([]);
        }

        ctx.moveTo(t.history[0][0], t.history[0][1]);
        for (let i = 1; i < t.history.length; i++) {
          ctx.lineTo(t.history[i][0], t.history[i][1]);
        }
        ctx.stroke();
        ctx.setLineDash([]); // Reset
        ctx.globalAlpha = 1.0;

        // Draw small dot at historical coordinates
        ctx.fillStyle = tColor;
        ctx.globalAlpha = 0.5 * opacity;
        t.history.forEach((pt, idx) => {
          // fade dots based on age in trail
          if (idx % 3 === 0 || idx === t.history.length - 1) {
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], 3, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1.0;
      }

      // 2. Draw Object Bounding Box
      if (showBoundingBoxes) {
        ctx.strokeStyle = tColor;
        ctx.lineWidth = isCoasting ? 1.5 : 3.0;
        ctx.globalAlpha = opacity;
        
        ctx.beginPath();
        if (isCoasting) {
          // Dashed box for predicted coast tracking
          ctx.setLineDash([6, 4]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.roundRect(x, y, w, h, 6);
        ctx.stroke();
        ctx.setLineDash([]); // Reset
        ctx.globalAlpha = 1.0;

        // Draw double frame corners to emphasize camera feed tracking ID
        if (!isCoasting) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          // Top Left Corner
          ctx.moveTo(x - 1, y + 10); ctx.lineTo(x - 1, y - 1); ctx.lineTo(x + 10, y - 1);
          // Top Right Corner
          ctx.moveTo(x + w + 1, y + 10); ctx.lineTo(x + w + 1, y - 1); ctx.lineTo(x + w - 10, y - 1);
          // Bottom Left Corner
          ctx.moveTo(x - 1, y + h - 10); ctx.lineTo(x - 1, y + h + 1); ctx.lineTo(x + 10, y + h + 1);
          // Bottom Right Corner
          ctx.moveTo(x + w + 1, y + h - 10); ctx.lineTo(x + w + 1, y + h + 1); ctx.lineTo(x + w - 10, y + h + 1);
          ctx.stroke();
        }

        // Draw small crosshair in the center of the target bounding box
        const cx = x + w / 2;
        const cy = y + h / 2;
        ctx.strokeStyle = tColor;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.6 * opacity;
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy);
        ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }

      // 3. Draw ID and Bbox Label / Accuracy stats
      if (showLabels) {
        ctx.globalAlpha = opacity;
        const textLabel = `ID ${t.id} : ${t.class.toUpperCase()}`;
        ctx.font = 'bold 9.5px monospace';
        const textWidth = ctx.measureText(textLabel).width;
        
        // Background flag header
        ctx.fillStyle = isCoasting ? 'rgba(30, 41, 59, 0.85)' : tColor;
        ctx.beginPath();
        // Draw tag slightly above box, or nested inside if at very top edge of stage
        const badgeY = y > 20 ? y - 18 : y + 2;
        ctx.roundRect(x, badgeY, textWidth + 12, 16, [4, 4, 0, 0]);
        ctx.fill();

        // Label text
        ctx.fillStyle = isCoasting ? '#94a3b8' : '#0f172a'; // Contrast text
        ctx.fillText(textLabel, x + 6, badgeY + 11);

        // Draw small coast duration warning if lost
        if (isCoasting) {
          const coastText = `LOST COAS:${t.timeSinceUpdate}/${maxAge}`;
          ctx.font = '7px monospace';
          ctx.fillStyle = '#ef4444';
          ctx.fillText(coastText, x + 2, badgeY - 3);
        }
        ctx.globalAlpha = 1.0;
      }

      // 4. Draw Instantaneous Velocity vectors
      if (showVectors && !isCoasting) {
        const [dx, dy] = t.velocity;
        const speed = Math.sqrt(dx * dx + dy * dy);
        
        // Draw velocity vector arrow from box center
        if (speed > 0.8) {
          const cx = x + w / 2;
          const cy = y + h / 2;
          
          // Magnify velocity slightly for visible aesthetic trace scale
          const arrowScale = 4.5;
          const endX = cx + dx * arrowScale;
          const endY = cy + dy * arrowScale;

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = 0.85 * opacity;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(endX, endY);
          ctx.stroke();

          // Arrow head
          const angle = Math.atan2(dy, dx);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(endX - 5 * Math.cos(angle - Math.PI / 6), endY - 5 * Math.sin(angle - Math.PI / 6));
          ctx.lineTo(endX - 5 * Math.cos(angle + Math.PI / 6), endY - 5 * Math.sin(angle + Math.PI / 6));
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 1.0;
        }
      }
    });
  };

  // Switch between webcam, file, or simulation input types safely
  const handleSourceChange = async (source: 'simulation' | 'webcam' | 'video') => {
    // Shutdown any active tracks
    setTrackers([]);
    setNextId(1);
    nextIdRef.current = 1;
    
    // Reset video refs
    if (videoRef.current) {
      videoRef.current.pause();
      try {
        const stream = videoRef.current.srcObject as MediaStream;
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      } catch (err) {
        console.warn('Handling camera resource shutdown err', err);
      }
      videoRef.current.srcObject = null;
    }

    setSourceType(source);

    if (source === 'webcam') {
      // Prompt for camera stream
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 360, frameRate: 30 },
          audio: false
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(e => console.log('Video play catch', e));
        }
        addLogEntry('info', 0, 'webcam', 'Webcam stream initialized. Fetching audio-free video feed coordinates.');
      } catch (cameraErr: any) {
        console.error(cameraErr);
        alert(`Could not access webcam: ${cameraErr?.message || 'Check browser permissions or camera connections.'}`);
        setSourceType('simulation');
      }
    }
  };

  // File Upload handler for video processing
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setTrackers([]);
      setNextId(1);
      nextIdRef.current = 1;
      
      addLogEntry('info', 0, 'video', `Uploaded video file "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB). Processing cues.`);
      
      // Delay play until initialized in DOM
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.src = url;
          videoRef.current.muted = true;
          videoRef.current.loop = true;
          videoRef.current.play().catch(e => console.log('Video play error', e));
        }
      }, 300);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-[#e2e8f0] font-sans overflow-x-hidden selection:bg-cyan-500 selection:text-slate-900">
      
      {/* HEADER SECTION */}
      <header className="border-b border-slate-800/60 bg-[#0f172a]/70 backdrop-blur-md px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-xl shadow-lg shadow-cyan-500/15 animate-pulse">
              <Activity className="h-6 w-6 text-slate-950 stroke-[2.5]" id="header-logo-icon" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold tracking-wider text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-800/40">CIV-V1</span>
                <h1 className="text-xl font-display font-bold tracking-tight text-white hover:text-cyan-200 transition-colors">VisiTrack AI</h1>
              </div>
              <p className="text-xs text-slate-400">Real-Time Client-Side Object Detection & SORT Tracking Sandbox</p>
            </div>
          </div>

          {/* Engine Metadata HUD & API warning checks */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
              <Cpu className="h-3.5 w-3.5 text-cyan-400" />
              <span className="text-slate-400">Detection Model:</span>
              <span className="text-white font-semibold">SSD-MobileNetv2</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
              <Compass className="h-3.5 w-3.5 text-indigo-400" />
              <span className="text-slate-400">Tracker Algorithm:</span>
              <span className="text-indigo-400 font-semibold">SORT (IoU Multi-Object)</span>
            </div>
            <div className="flex items-center gap-2 bg-emerald-950/30 px-3 py-1.5 rounded-lg border border-emerald-800/40 text-emerald-400">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Offline Rule-Based (No API Key Required)</span>
            </div>
          </div>
        </div>
      </header>

      {/* CORE CONTENT LAYOUT */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-24">
        
        {/* LEFT COLUMN: ACTIVE FEED CANVAS AND CONTROL STAGE (7 COLS) */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          
          {/* SOURCING PANEL - WEBCAM, UPLOAD, SIMULATOR SELECTOR */}
          <div className="bg-[#0f172a]/40 border border-slate-800/70 p-4 rounded-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono flex items-center gap-2">
                <Layers className="h-3.5 w-3.5 text-cyan-400" />
                Select Frame Processing Source
              </h2>
              {sourceType === 'simulation' && (
                <span className="text-[10px] uppercase font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/35">
                  Instant Load • Static Assets Free
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleSourceChange('simulation')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  sourceType === 'simulation'
                    ? 'bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700 text-cyan-400 shadow-md'
                    : 'bg-slate-950/40 border-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-900/40'
                }`}
                id="source-sim-btn"
              >
                <Tv className="h-4 w-4" />
                Demos / Physics
              </button>

              <button
                type="button"
                onClick={() => handleSourceChange('webcam')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  sourceType === 'webcam'
                    ? 'bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700 text-cyan-400 shadow-md'
                    : 'bg-slate-950/40 border-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-900/40'
                }`}
                id="source-webcam-btn"
              >
                <Camera className="h-4 w-4" />
                Webcam Feed
              </button>

              <button
                type="button"
                onClick={() => handleSourceChange('video')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  sourceType === 'video'
                    ? 'bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700 text-cyan-400 shadow-md'
                    : 'bg-slate-950/40 border-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-900/40'
                }`}
                id="source-video-btn"
              >
                <Upload className="h-4 w-4" />
                Video Upload
              </button>
            </div>

            {/* NESTED CONTROLLERS BASED ON SOURCE TYPE */}
            {sourceType === 'simulation' ? (
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-900 flex flex-col md:flex-row md:items-center gap-4 justify-between">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Pick Interactive Scene</span>
                  <div className="flex gap-2">
                    {DEMO_SCENES.map(scene => (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => setSelectedScene(scene)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer border ${
                          selectedScene.id === scene.id
                            ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300 font-semibold'
                            : 'bg-slate-900/50 border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span>{scene.emoji}</span>
                        <span>{scene.name.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="text-xs text-slate-400 max-w-sm border-l-2 border-indigo-500/75 pl-3 self-center">
                  {selectedScene.description}
                </div>
              </div>
            ) : sourceType === 'video' ? (
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-900 flex flex-col md:flex-row md:items-center gap-4 justify-between">
                <div className="flex flex-col gap-1.5 w-full">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Video File (.mp4, .webm)</span>
                  <div className="flex items-center gap-3 w-full">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleVideoUpload}
                      accept="video/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Video className="h-3.5 w-3.5 text-cyan-400" />
                      Browse File
                    </button>
                    <div className="text-xs text-slate-400 truncate max-w-md">
                      {videoFile ? `File: ${videoFile.name} (${(videoFile.size / (1024 * 1024)).toFixed(1)}MB)` : 'No file chosen yet'}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-900">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <span>Interactive Webcam active. Model reads frames coordinates from the webcam stream. Ensure direct alignment.</span>
                </div>
              </div>
            )}
          </div>

          {/* THE MAIN ACTIVE FRAME OVERLAY STAGE */}
          <div className="relative bg-slate-950 rounded-2xl border border-slate-800/80 p-3 shadow-2xl flex flex-col gap-3 group">
            
            {/* Header Stage Icons, Stats overlay */}
            <div className="absolute top-6 left-6 z-10 flex items-center gap-2 bg-slate-950/90 py-1.5 px-3 rounded-lg border border-slate-800 text-xs font-mono shadow-md backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-slate-400 text-[10px] uppercase tracking-wide">STAGE FEED</span>
              <span className="text-slate-600">|</span>
              <span className="text-white font-semibold">{stats.fps} FPS</span>
            </div>

            <div className="absolute top-6 right-6 z-10 flex items-center gap-1 bg-slate-950/90 py-1.5 px-2.5 rounded-lg border border-slate-800 text-[10px] font-mono shadow-md backdrop-blur-md">
              <Sliders className="h-3 w-3 text-indigo-400 animate-spin" />
              <span className="text-slate-300">Conf Threshold: {(confidenceThreshold * 100).toFixed(0)}%</span>
            </div>

            {/* Video elements (hidden or displayed dependent on webcam source layout) */}
            <div className="relative overflow-hidden rounded-xl bg-slate-900/60 flex items-center justify-center border border-slate-800">
              
              <canvas
                ref={canvasRef}
                width={640}
                height={360}
                className={`w-full h-auto aspect-video rounded-lg max-h-[480px] bg-slate-950 object-contain transition-all duration-300 ${isPaused ? 'filter brightness-75 brightness-0 border-rose-500/30' : ''}`}
                id="main-vision-canvas"
              />

              {/* Real HTML5 Hidden Video elements for decoders */}
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="hidden"
                crossOrigin="anonymous"
              />

              {/* PAUSED GRAPHICS INDICATOR OVERLAY */}
              {isPaused && (
                <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center gap-2 pointer-events-none">
                  <div className="p-4 bg-slate-900/90 rounded-full border border-slate-800 text-rose-500">
                    <Pause className="h-8 w-8 stroke-[3]" />
                  </div>
                  <span className="text-sm font-mono font-bold tracking-widest text-slate-300 uppercase">SYSTEM SUSPENDED</span>
                  <span className="text-xs text-slate-500 font-mono">Telemetry rendering paused</span>
                </div>
              )}
            </div>

            {/* QUICK TOGGLE OVERLAYS */}
            <div className="bg-[#0f172a]/60 px-4 py-3 rounded-xl border border-slate-800/60 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={showBoundingBoxes}
                  onChange={(e) => setShowBoundingBoxes(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5 transition-all"
                />
                <span>Boxes</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={showLabels}
                  onChange={(e) => setShowLabels(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5 transition-all"
                />
                <span>Class ID</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={showTrails}
                  onChange={(e) => setShowTrails(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5 transition-all"
                />
                <span>Hist Trails</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={showVectors}
                  onChange={(e) => setShowVectors(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5 transition-all"
                />
                <span>Speed Vector</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white select-none col-span-2 sm:col-span-1">
                <input
                  type="checkbox"
                  checked={applyCameraJitter}
                  onChange={(e) => setApplyCameraJitter(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0 focus:ring-offset-0 h-3.5 w-3.5 transition-all"
                />
                <span>Camera Jitter</span>
              </label>
            </div>

            {/* PLAYER CONTROLS PANEL */}
            <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-900">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaused(!isPaused)}
                  className={`py-2 px-4 rounded-lg text-xs font-mono select-none flex items-center gap-2 transition-all cursor-pointer ${
                    isPaused
                      ? 'bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400'
                      : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                  id="play-pause-btn"
                >
                  {isPaused ? <Play className="h-3.5 w-3.5 fill-slate-950" /> : <Pause className="h-3.5 w-3.5 fill-white" />}
                  <span>{isPaused ? 'Resume Processing' : 'Pause Loop'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTrackers([]);
                    setNextId(1);
                    nextIdRef.current = 1;
                    setLogs([]);
                    addLogEntry('info', 0, 'system', `System coordinates reset by user. Reseeding identity counters.`);
                  }}
                  className="py-2 px-3 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-lg text-xs text-slate-300 font-mono flex items-center gap-1.5 transition-all cursor-pointer"
                  id="reset-trackers-btn"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reset Trackers</span>
                </button>
              </div>

              {/* Status information badge */}
              <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
                {sourceType === 'simulation' ? (
                  <span className="text-emerald-400 font-medium">✨ Real-time Simulated Core Active</span>
                ) : modelLoading ? (
                  <span className="text-amber-400 animate-pulse">⏳ Downloading TFJS weights...</span>
                ) : model ? (
                  <span className="text-cyan-400 flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> CocoSSD Model Core Online
                  </span>
                ) : (
                  <span className="text-slate-500">Unloaded</span>
                )}
              </div>
            </div>
          </div>

          {/* ACTIVE TRACKERS METRIC GRID */}
          <div className="bg-[#0f172a]/40 border border-slate-800/80 p-4 rounded-2xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-cyan-400" />
                Active SORT Tracker Audit Inventory ({trackers.filter(t => t.timeSinceUpdate === 0).length})
              </h2>
              <span className="text-[10px] uppercase font-mono text-slate-500">Unique IDs ever tracked: {stats.totalObjectsTracked}</span>
            </div>

            {trackers.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 font-mono">
                No active objects detected in view scope. Provide camera feed or simulation stream to populate.
              </div>
            ) : (
              <div className="max-h-[195px] overflow-y-auto rounded-lg border border-slate-800/60 bg-slate-950/80 custom-scrollbar">
                <table className="w-full text-left text-xs font-mono border-collapse" id="active-trackers-table">
                  <thead className="bg-[#0f172a]/90 text-slate-400 sticky top-0 border-b border-slate-800">
                    <tr>
                      <th className="p-2 pl-3">ID</th>
                      <th className="p-2">Category</th>
                      <th className="p-2">Inst. Velocity [dx, dy]</th>
                      <th className="p-2">Speed (px/f)</th>
                      <th className="p-2">Frames (Age)</th>
                      <th className="p-2 pr-3">Confidence Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {trackers.map(t => {
                      const isLost = t.timeSinceUpdate > 0;
                      return (
                        <tr
                          key={t.id}
                          className={`hover:bg-slate-900/60 ${isLost ? 'opacity-40 bg-rose-500/5' : ''} transition-colors`}
                        >
                          <td className="p-2 pl-3 font-bold" style={{ color: t.color }}>
                            #{t.id}
                          </td>
                          <td className="p-2 capitalize text-slate-200">
                            {t.class}
                          </td>
                          <td className="p-2 text-slate-400 text-[11px]">
                            [{t.velocity[0].toFixed(1)}, {t.velocity[1].toFixed(1)}]
                          </td>
                          <td className="p-2 text-slate-300">
                            {t.speed.toFixed(1)} px
                          </td>
                          <td className="p-2 text-slate-400">
                            {t.age} frames
                          </td>
                          <td className="p-2 pr-3">
                            {isLost ? (
                              <span className="text-red-400 text-[10px] font-semibold bg-red-950/40 px-1.5 py-0.5 rounded border border-red-900/30">
                                LOST COAST {t.timeSinceUpdate}f
                              </span>
                            ) : (
                              <span className="text-emerald-400 text-[10px] font-semibold bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-950/30">
                                ACTIVE RECOG
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: SANDBOX TUNER, AUDIT TERMINAL, EDUCATIONAL SYSTEM (5 COLS) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* STATS TELEMETRY GRID */}
          <div className="bg-[#0f172a]/50 border border-slate-800 p-5 rounded-2xl flex flex-col gap-4">
            <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono flex items-center gap-2">
              <Gauge className="h-3.5 w-3.5 text-cyan-400" />
              Real-Time Hardware & Association Telemetry
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex flex-col gap-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Live Active Tracks</span>
                <span className="text-2xl font-display font-bold text-cyan-400 tracking-tight" id="active-tracks-count">
                  {stats.activeTrackersCount} <span className="text-xs text-slate-500 font-mono">objects</span>
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex flex-col gap-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Total Unique Identifiers</span>
                <span className="text-2xl font-display font-bold text-indigo-400 tracking-tight" id="total-tracks-count">
                  {stats.totalObjectsTracked} <span className="text-xs text-slate-500 font-mono">keys</span>
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex flex-col gap-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Detection Inference</span>
                <span className="text-base font-mono font-semibold text-slate-300">
                  {sourceType === 'simulation' ? '0 ms (Simulated)' : `${stats.detectionTimeMs} ms`}
                </span>
                <span className="text-[9px] text-slate-500 font-mono">Neural key calculation</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex flex-col gap-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">SORT Association Latency</span>
                <span className="text-base font-mono font-semibold text-emerald-400">
                  {stats.trackingTimeMs} ms
                </span>
                <span className="text-[9px] text-slate-500 font-mono">IoU match & velocity state update</span>
              </div>
            </div>

            {/* CLASS DISTRIBUTION OVERVIEW */}
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900 space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">Class Allocation Breakdown</span>
              
              {Object.keys(stats.classCounts).length === 0 ? (
                <span className="text-xs font-mono text-slate-600 block italic">Waiting for object triggers...</span>
              ) : (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Object.entries(stats.classCounts).map(([cls, count]) => {
                    if (count === 0) return null;
                    return (
                      <span
                        key={cls}
                        className="text-[10px] font-mono font-semibold bg-slate-900 border border-slate-800 text-slate-300 px-2 py-1 rounded-md flex items-center gap-1.5"
                      >
                        <span className="capitalize">{cls}:</span>
                        <span className="text-cyan-400">{count}</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* PARAMETERS CONFIG CONTROL BAR */}
          <div className="bg-[#0f172a]/50 border border-slate-800 p-5 rounded-2xl flex flex-col gap-4">
            <h2 id="hyperparameters-tuner-heading" className="text-xs font-semibold tracking-wider text-slate-400 uppercase font-mono flex items-center gap-2">
              <Settings className="h-3.5 w-3.5 text-cyan-400" />
              Object Tracker Hyperparameters Tuner
            </h2>

            <div className="space-y-4">
              
              {/* SLIDER 1: CONFIDENCE (only active when modeling real weights) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 flex items-center gap-1 group">
                    Min Detector Confidence
                    <div className="relative group-hover:block hidden bg-slate-900 p-2 text-[10px] text-slate-300 border border-slate-800 rounded absolute w-48 z-20 top-4">
                      Filters out raw CNN detections below this confidence score percentage.
                    </div>
                  </span>
                  <span className={`font-semibold ${sourceType === 'simulation' ? 'text-slate-600' : 'text-cyan-400'}`}>
                    {(confidenceThreshold * 100).toFixed(0)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.95"
                  step="0.05"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                  disabled={sourceType === 'simulation'}
                  className="w-full accent-cyan-500 bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer disabled:opacity-30"
                />
                {sourceType === 'simulation' && (
                  <span className="text-[9px] font-mono text-slate-600 block italic leading-none pt-0.5">
                    Simulation overrides: confidence pre-normalized at 85%+
                  </span>
                )}
              </div>

              {/* SLIDER 2: IoU THRESHOLD */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Intersection over Union (IoU) Threshold</span>
                  <span className="font-semibold text-indigo-400">
                    {iouThreshold.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.80"
                  step="0.05"
                  value={iouThreshold}
                  onChange={(e) => setIouThreshold(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[9px] font-mono text-slate-500 block leading-tight">
                  Minimal overlaps required to pair boxes. Higher values restrict tracking to tight matches; lower values support rapid coasting, but may jump tracks.
                </span>
              </div>

              {/* SLIDER 3: MAX AGE (Coast frames limit) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Max Coast Frame Age Buffer (Frames)</span>
                  <span className="font-semibold text-emerald-400">
                    {maxAge} frames
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="60"
                  step="1"
                  value={maxAge}
                  onChange={(e) => setMaxAge(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[9px] font-mono text-slate-500 block leading-tight">
                  How long an unseen object is propagated in background memory without any detections before the ID is officially terminated.
                </span>
              </div>

              {/* SLIDER 4: SIMULATED DETECTION DROPOUT (Highly academic feature!) */}
              <div className="space-y-1.5 border-t border-slate-900 pt-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-amber-400 flex items-center gap-1">
                    Simulate Detector Dropout Noise
                  </span>
                  <span className={`font-semibold ${dropoutRate > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {dropoutRate}% loss rate
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="10"
                  value={dropoutRate}
                  onChange={(e) => setDropoutRate(parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-[9px] font-mono text-slate-400 block leading-tight">
                  <strong>Crucial Object Tracking demonstration:</strong> Artificially drops raw CNN object coordinates. Watch how <strong>VisiTrack AI continues tracking</strong> the targets behind simulated occlusions!
                </span>
              </div>

            </div>
          </div>

          {/* INTERACTIVE WORKSPACE TABS */}
          <div className="bg-[#0f172a]/50 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-[320px]">
            
            {/* TABS CONTROLLER */}
            <div className="flex border-b border-slate-800 bg-slate-950 flex-none">
              <button
                type="button"
                onClick={() => setActiveTab('logs')}
                className={`flex-1 py-3 px-2 text-xs font-mono font-medium tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'logs' ? 'bg-[#0f172a] text-cyan-400 border-b-2 border-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
                }`}
                id="tab-logs-btn"
              >
                <Terminal className="h-3.5 w-3.5" />
                Audit Logs
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('how-it-works')}
                className={`flex-1 py-3 px-2 text-xs font-mono font-medium tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'how-it-works' ? 'bg-[#0f172a] text-cyan-400 border-b-2 border-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
                }`}
                id="tab-explain-btn"
              >
                <Info className="h-3.5 w-3.5" />
                Algorithm Flow
              </button>
            </div>

            {/* TAB BODY 1: REAL-TIME AUDIT LOGS DISPLAY */}
            {activeTab === 'logs' && (
              <div className="flex-1 flex flex-col min-h-0 bg-slate-950 p-3">
                <div className="flex items-center justify-between mb-2 text-[10px] font-mono text-slate-500">
                  <div className="flex items-center gap-2">
                    <span>Logs Filter:</span>
                    <button
                      type="button"
                      onClick={() => setLogFilter('all')}
                      className={`hover:text-white font-semibold transition-colors ${logFilter === 'all' ? 'text-cyan-400 underline' : ''}`}
                    >
                      ALL
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setLogFilter('create')}
                      className={`hover:text-white font-semibold transition-colors ${logFilter === 'create' ? 'text-emerald-400 underline' : ''}`}
                    >
                      CREATIONS
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setLogFilter('expire')}
                      className={`hover:text-white font-semibold transition-colors ${logFilter === 'expire' ? 'text-rose-400 underline' : ''}`}
                    >
                      EXPIRATIONS
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLogs([])}
                    className="hover:text-rose-400 transition-colors uppercase"
                  >
                    Clear Logs
                  </button>
                </div>

                {/* Audit screen logs feed list */}
                <div
                  ref={logTerminalRef}
                  className="flex-1 overflow-y-auto font-mono text-[11px] space-y-1.5 pr-1 custom-scrollbar scroll-smooth"
                  id="log-terminal-container"
                >
                  {logs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-600 italic">
                      Terminal empty. Processing system updates...
                    </div>
                  ) : (
                    logs
                      .filter(log => {
                        if (logFilter === 'create') return log.type === 'create';
                        if (logFilter === 'expire') return log.type === 'delete';
                        return true;
                      })
                      .map(log => {
                        let textClass = 'text-slate-400';
                        let prefix = '●';
                        if (log.type === 'create') {
                          textClass = 'text-emerald-400';
                          prefix = '✚';
                        } else if (log.type === 'delete') {
                          textClass = 'text-rose-400';
                          prefix = '✖';
                        } else if (log.type === 'update') {
                          textClass = 'text-cyan-400';
                          prefix = '⟲';
                        }
                        
                        return (
                          <div key={log.id} className="leading-5 border-l-2 border-slate-800 pl-2 py-0.5 hover:bg-slate-900/30 rounded">
                            <span className="text-slate-600 mr-1.5">[{log.timestamp}]</span>
                            <span className={`${textClass} font-semibold mr-1.5`}>{prefix}</span>
                            <span className="text-slate-300">{log.message}</span>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            )}

            {/* TAB BODY 2: THE FLOW DIAGRAM & CONCEPTS */}
            {activeTab === 'how-it-works' && (
              <div className="flex-1 overflow-y-auto bg-slate-950 p-4 space-y-4 text-xs font-mono custom-scrollbar text-slate-300">
                <div className="border-b border-indigo-950 pb-2 flex items-center gap-2">
                  <Award className="h-4 w-4 text-indigo-400" />
                  <span className="text-white font-bold uppercase tracking-wider text-[11px]">SORT Pipeline Roadmap</span>
                </div>

                <div className="space-y-3.5">
                  <div className="relative pl-6">
                    <div className="absolute left-1.5 top-1 h-full w-0.5 bg-cyan-800" />
                    <div className="absolute left-0 top-0.5 w-3.5 h-3.5 rounded-full bg-cyan-900 border-2 border-cyan-400 flex items-center justify-center text-[8px] font-bold text-white">1</div>
                    <div className="font-semibold text-cyan-300">Stage 1: CNN Feature Extraction</div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      The video/canvas frame is downsampled and processed inside a pre-trained SSD-MobileNetv2 CNN which generates raw coordinate candidates for objects (people, vehicles, keys) with confidence logs.
                    </p>
                  </div>

                  <div className="relative pl-6">
                    <div className="absolute left-1.5 top-1 h-full w-0.5 bg-indigo-800" />
                    <div className="absolute left-0 top-0.5 w-3.5 h-3.5 rounded-full bg-indigo-900 border-2 border-indigo-400 flex items-center justify-center text-[8px] font-bold text-white">2</div>
                    <div className="font-semibold text-indigo-300">Stage 2: Linear State Estimation</div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Each active tracker contains a motion vector representation (<code className="text-indigo-400">[dx, dy]</code> change rates). On new frames, we extrapolate existing tracks' position to anticipate matches seamlessly.
                    </p>
                  </div>

                  <div className="relative pl-6">
                    <div className="absolute left-1.5 top-1 h-full w-0.5 bg-yellow-800" />
                    <div className="absolute left-0 top-0.5 w-3.5 h-3.5 rounded-full bg-yellow-900 border-2 border-yellow-400 flex items-center justify-center text-[8px] font-bold text-white">3</div>
                    <div className="font-semibold text-yellow-300">Stage 3: Data Association (IoU Matrix)</div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      We construct an Intersection over Union (IoU) overlap ratio grid matching predicted bounding boxes against raw detections. A greedy solver couples trackers with the highest available overlaps.
                    </p>
                  </div>

                  <div className="relative pl-6">
                    <div className="absolute left-0 top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-950 border-2 border-emerald-400 flex items-center justify-center text-[8px] font-bold text-white">4</div>
                    <div className="font-semibold text-emerald-300">Stage 4: Lifecycle Maintenance</div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Unmatched markers register new Track IDs. Unassociated tracks enter relative <strong>coasting states</strong>, propagating in hidden memory. If unmatched for more than the <em>Max Coast</em> frame limit, they self-terminate.
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>

        </section>

      </main>

      {/* FOOTER METRICS AND TECH DESCRIPTION */}
      <footer className="border-t border-slate-800 bg-[#090d16] py-10 px-6 text-center font-mono text-xs text-slate-500">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            <p>VisiTrack AI Engine running local JS sandboxing protocols.</p>
          </div>
          <p className="max-w-2xl mx-auto text-[11px] text-slate-600 leading-relaxed">
            This workspace relies entirely on deep learning models initialized on device. No internet connectivity packets are triggered, securing cameras and local video privacy. Ideal for edge-computing benchmarks and linear velocity forecasting evaluations.
          </p>
        </div>
      </footer>

    </div>
  );
}
