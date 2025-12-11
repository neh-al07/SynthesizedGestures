import { FilesetResolver, HandLandmarker, DrawingUtils } from "@mediapipe/tasks-vision";

export class HandTrackerService {
  private handLandmarker: HandLandmarker | null = null;
  private video: HTMLVideoElement | null = null;
  private lastVideoTime = -1;
  private requestRef: number | null = null;
  private onResults: (result: any) => void;

  constructor(onResults: (result: any) => void) {
    this.onResults = onResults;
  }

  async initialize() {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );
      
      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2
      });

      await this.setupCamera();
    } catch (error) {
      console.error("Failed to init hand tracking:", error);
    }
  }

  async setupCamera() {
    this.video = document.createElement("video");
    this.video.setAttribute("playsinline", "true"); // Critical for mobile
    
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: 640,
        height: 480
      }
    });

    this.video.srcObject = stream;
    await new Promise<void>((resolve) => {
      if (this.video) {
        this.video.onloadedmetadata = () => {
          this.video?.play();
          resolve();
        };
      }
    });

    this.startLoop();
  }

  startLoop() {
    const loop = () => {
      if (this.video && this.handLandmarker && this.video.currentTime !== this.lastVideoTime) {
        const startTimeMs = performance.now();
        const results = this.handLandmarker.detectForVideo(this.video, startTimeMs);
        this.lastVideoTime = this.video.currentTime;
        this.onResults(results);
      }
      this.requestRef = requestAnimationFrame(loop);
    };
    loop();
  }

  stop() {
    if (this.requestRef) cancelAnimationFrame(this.requestRef);
    if (this.video && this.video.srcObject) {
      (this.video.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    }
    this.handLandmarker?.close();
  }
}
