# VisiTrack AI: Real-Time Client-Side Object Detection & SORT Tracking Sandbox

An interactive, serverless, client-side Computer Vision (CV) sandbox and real-time computer vision tracker. This application lets you plug in your webcam stream, upload an MP4/WebM video file, or run high-fidelity interactive physical simulations while watching deep convolutional neural networks extract coordinates, calculate Intersection-over-Union (IoU) matrices, and apply SORT (Simple Online and Realtime Tracking) identity mapping.

The entire interface is styled with a **Sleek Cyber-HUD** theme, using premium Inter/Space Grotesk typography, compact multi-column statistical displays, running log terminals, and slider configuration adjustments. No server backend or external API connections are used—all neural network executions and linear prediction math are performed right inside your local web browser.

---

## 🚀 Key Architectural Pipeline Stages

1. **State-of-the-Art Deep Learning Bounding Boxes (SSD-MobileNetv2)**
   - Leverages a compiled convolutional neural network (`@tensorflow-models/coco-ssd`) running client-side with full WebGL hardware acceleration to extract relative coordinates, classes, and confidence indexes with minimal latency.
2. **Linear Motion Velocity Projection [dx, dy]**
   - Implements state vectors that track translational velocity over multiple frame history intervals. This allows the sandbox to anticipate an object's upcoming position, simulating the predictive properties of a Kalman Filter.
3. **Overlap Intersection-over-Union (IoU) Association**
   - Automatically builds a matching cost grid comparing predicted linear tracks against newly computed detections. A greedy matching solver pairs tracks containing the highest mutual overlap.
4. **Res resilient Coasting Lifecycles**
   - When detections suffer temporary dropouts (occlusion, shadow interference), the tracker continues to propagate the item in "coasting memory" using prior velocities. If the item goes undetected for more than the configurable max buffers limit, the tracking identifier is safely terminated.

---

## 🛠️ Step-by-Step Guide: Running in VS Code

Follow these instructions to run the application on your own personal computer inside VS Code.

### 📋 Prerequisites
Ensure that you have **Node.js** (v18.0.0 or higher) and **npm** installed on your system:
```bash
node -v
npm -v
```

### 1. Open the Project in VS Code
1. Open the **VS Code** editor.
2. Select **File > Open Folder...** from the top menu, navigate to the extracted project folder, and press Open.

### 2. Install Package Dependencies
Open an integrated terminal inside VS Code (``Ctrl + ` `` or **Terminal > New Terminal**) and run:
```bash
npm install
```
*This downloads React 19, Tailwind CSS v4, Lucide Icons, and `@tensorflow/tfjs`.*

### 3. Boot Up the Development Server
Launch Vite's instant HMR bundler to run and preview your website locally:
```bash
npm run dev
```

### 4. Open in Your Browser
- In your browser of choice (Chrome, Safari, Edge, or Firefox), navigate to:
  `http://localhost:3000` (or the specific port shown in your terminal logs).
- Click **"Demos / Physics"** to play interactive simulations instantly, or **"Webcam Feed"** / **"Video Upload"** to test with customized real-life footage!

---

## 📦 Production Builds & Compilation
To generate a highly optimized static build suited for static cloud serving (like Netlify, Vercel, or AWS S3), run:
```bash
npm run build
```
*(Static build outputs compile cleanly into the local `dist/` workspace directory.)*
