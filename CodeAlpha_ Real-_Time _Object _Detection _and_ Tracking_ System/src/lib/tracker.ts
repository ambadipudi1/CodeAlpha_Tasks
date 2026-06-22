import { Detection, Tracker, TrackingLog } from '../types';

// Let's generate a unique distinct color based on a tracker ID
export function getTrackerColor(id: number): string {
  const hues = [
    0,   // Red
    120, // Green
    220, // Blue
    45,  // Yellow/Orange
    280, // Purple
    180, // Cyan
    320, // Magenta
    15,  // Coral
    160, // Teal
    80,  // Lime
  ];
  const hue = hues[id % hues.length];
  return `hsl(${hue}, 90%, 55%)`;
}

// Compute Intersection-over-Union (IoU) of two bounding boxes in [x, y, w, h] format
export function computeIoU(boxA: [number, number, number, number], boxB: [number, number, number, number]): number {
  const [xA1, yA1, wA, hA] = boxA;
  const [xB1, yB1, wB, hB] = boxB;

  const xA2 = xA1 + wA;
  const yA2 = yA1 + hA;
  const xB2 = xB1 + wB;
  const yB2 = yB1 + hB;

  // Determine coordinates of the intersection rectangle
  const xInt1 = Math.max(xA1, xB1);
  const yInt1 = Math.max(yA1, yB1);
  const xInt2 = Math.min(xA2, xB2);
  const yInt2 = Math.min(yA2, yB2);

  // Compute intersection area
  const intW = Math.max(0, xInt2 - xInt1);
  const intH = Math.max(0, yInt2 - yInt1);
  const interArea = intW * intH;

  if (interArea === 0) return 0;

  // Compute union area
  const areaA = wA * hA;
  const areaB = wB * hB;
  const unionArea = areaA + areaB - interArea;

  return unionArea > 0 ? interArea / unionArea : 0;
}

// Predict next position of a tracker based on its linear velocity
export function predictTrackerBox(tracker: Tracker): [number, number, number, number] {
  const [x, y, w, h] = tracker.bbox;
  const [dx, dy, dw, dh] = tracker.velocity;
  
  // Note: Add a damping factor to velocity predictions to avoid wild expansion/drifts
  const damping = 0.85;
  return [
    x + dx * damping,
    y + dy * damping,
    Math.max(10, w + dw * damping),
    Math.max(10, h + dh * damping)
  ];
}

interface MatchResult {
  activeTrackers: Tracker[];
  logs: TrackingLog[];
  nextId: number;
}

// Associating the detected bounding boxes with existing active trackers (SORT style)
export function updateTrackerPipeline(
  currentTrackers: Tracker[],
  detections: Detection[],
  iouThreshold: number,
  maxAge: number,
  nextTrackerId: number,
  canvasWidth: number,
  canvasHeight: number
): MatchResult {
  const logs: TrackingLog[] = [];
  const timestamp = () => {
    const d = new Date();
    const pad = (n: number, size = 2) => n.toString().padStart(size, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(Math.floor(d.getMilliseconds() / 10), 2)}`;
  };

  let localNextId = nextTrackerId;

  // 1. Predict new positions for all existing trackers
  const predictions = currentTrackers.map(t => ({
    tracker: t,
    predictedBox: predictTrackerBox(t)
  }));

  // 2. Compute IoU matrix between predictions and new detections (matching classes must match)
  interface CandidatePair {
    trackerIdx: number;
    detectionIdx: number;
    iou: number;
  }

  const pairs: CandidatePair[] = [];
  for (let tIdx = 0; tIdx < predictions.length; tIdx++) {
    const pred = predictions[tIdx];
    for (let dIdx = 0; dIdx < detections.length; dIdx++) {
      const det = detections[dIdx];
      // Only track if classes are identical
      if (pred.tracker.class === det.class) {
        const iou = computeIoU(pred.predictedBox, det.bbox);
        if (iou > 0) {
          pairs.push({ trackerIdx: tIdx, detectionIdx: dIdx, iou });
        }
      }
    }
  }

  // Sort candidate pairs by descending IoU
  pairs.sort((a, b) => b.iou - a.iou);

  const matchedTrackers = new Set<number>();
  const matchedDetections = new Set<number>();

  const updatedTrackers: Tracker[] = [];

  // Greedy tracker assignment
  for (const pair of pairs) {
    if (matchedTrackers.has(pair.trackerIdx) || matchedDetections.has(pair.detectionIdx)) {
      continue;
    }

    if (pair.iou >= iouThreshold) {
      matchedTrackers.add(pair.trackerIdx);
      matchedDetections.add(pair.detectionIdx);

      const oldTracker = predictions[pair.trackerIdx].tracker;
      const det = detections[pair.detectionIdx];

      // Calculate instantaneous velocity
      const [oldX, oldY, oldW, oldH] = oldTracker.bbox;
      const [newX, newY, newW, newH] = det.bbox;

      // Filter velocity changes to reduce high-frequency jitter
      const alpha = 0.5; // EMA constant
      const curDx = newX - oldX;
      const curDy = newY - oldY;
      const curDw = newW - oldW;
      const curDh = newH - oldH;

      const newVelocity: [number, number, number, number] = [
        oldTracker.velocity[0] * (1 - alpha) + curDx * alpha,
        oldTracker.velocity[1] * (1 - alpha) + curDy * alpha,
        oldTracker.velocity[2] * (1 - alpha) + curDw * alpha,
        oldTracker.velocity[3] * (1 - alpha) + curDh * alpha,
      ];

      // Calculate translation speed
      const speed = Math.sqrt(curDx * curDx + curDy * curDy);

      // Save history center point
      const centerX = Math.round(newX + newW / 2);
      const centerY = Math.round(newY + newH / 2);
      const newHistory = [...oldTracker.history, [centerX, centerY] as [number, number]].slice(-25); // cap at 25 points trailing

      const updated: Tracker = {
        ...oldTracker,
        bbox: det.bbox,
        velocity: newVelocity,
        history: newHistory,
        age: oldTracker.age + 1,
        timeSinceUpdate: 0,
        speed: speed
      };

      updatedTrackers.push(updated);

      if (oldTracker.timeSinceUpdate > 0) {
        logs.push({
          id: `log-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: timestamp(),
          type: 'update',
          message: `Track ID ${updated.id} (${updated.class}) re-acquired (IoU: ${(pair.iou * 100).toFixed(0)}%)`,
          trackerId: updated.id,
          class: updated.class
        });
      }
    }
  }

  // 3. Handle unmatched existing trackers (missed detections in this frame)
  for (let tIdx = 0; tIdx < predictions.length; tIdx++) {
    if (!matchedTrackers.has(tIdx)) {
      const t = predictions[tIdx].tracker;
      const ageIncr = t.timeSinceUpdate + 1;

      if (ageIncr <= maxAge) {
        // Tracker is temporarily coasting (propagating position using prior velocity)
        const predictedBox = predictions[tIdx].predictedBox;
        
        // Ensure standard boundary bounds
        const [px, py, pw, ph] = predictedBox;
        const clampedBox: [number, number, number, number] = [
          Math.max(0, Math.min(px, canvasWidth - 10)),
          Math.max(0, Math.min(py, canvasHeight - 10)),
          pw,
          ph
        ];

        updatedTrackers.push({
          ...t,
          bbox: clampedBox,
          // Fade velocity towards zero while unmatched
          velocity: [t.velocity[0] * 0.5, t.velocity[1] * 0.5, t.velocity[2] * 0.5, t.velocity[3] * 0.5],
          timeSinceUpdate: ageIncr
        });
      } else {
        logs.push({
          id: `log-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: timestamp(),
          type: 'delete',
          message: `Track ID ${t.id} (${t.class}) expired after ${maxAge} frames without detection`,
          trackerId: t.id,
          class: t.class
        });
      }
    }
  }

  // 4. Handle unmatched new detections (instantiate new Tracker IDs)
  for (let dIdx = 0; dIdx < detections.length; dIdx++) {
    if (!matchedDetections.has(dIdx)) {
      const det = detections[dIdx];
      const trackerId = localNextId++;

      const [x, y, w, h] = det.bbox;
      const centerX = Math.round(x + w / 2);
      const centerY = Math.round(y + h / 2);

      const newTracker: Tracker = {
        id: trackerId,
        class: det.class,
        bbox: det.bbox,
        velocity: [0, 0, 0, 0],
        history: [[centerX, centerY]],
        color: getTrackerColor(trackerId),
        age: 1,
        timeSinceUpdate: 0,
        speed: 0
      };

      updatedTrackers.push(newTracker);

      logs.push({
        id: `log-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: timestamp(),
        type: 'create',
        message: `Track ID ${trackerId} initialized for new object (${det.class}, score: ${(det.score * 100).toFixed(0)}%)`,
        trackerId,
        class: det.class
      });
    }
  }

  return {
    activeTrackers: updatedTrackers,
    logs,
    nextId: localNextId
  };
}
