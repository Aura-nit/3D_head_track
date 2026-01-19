import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

export default class FaceTracker {
    constructor() {
        this.videoElement = document.getElementById('input-video');
        this.callbacks = {};
        this.initialized = false;
    }

    on(event, callback) {
        this.callbacks[event] = callback;
    }

    trigger(event, data) {
        if (this.callbacks[event]) {
            this.callbacks[event](data);
        }
    }

    async init() {
        if (!this.videoElement) {
            console.error("Video element not found");
            return;
        }

        const faceMesh = new FaceMesh({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
            }
        });

        faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        faceMesh.onResults(this.onResults.bind(this));

        const camera = new Camera(this.videoElement, {
            onFrame: async () => {
                await faceMesh.send({ image: this.videoElement });
            },
            width: 640,
            height: 480
        });

        try {
            await camera.start();
            console.log("Camera started");
            this.initialized = true;
        } catch (error) {
            console.error("Error starting camera:", error);
            alert("Camera access denied or failed. Please allow camera usage.");
        }
    }

    onResults(results) {
        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            const landmarks = results.multiFaceLandmarks[0];

            // Use point between eyes (Glabella / approx index 168)
            const point = landmarks[168];

            // Calculate Iris Distance for Depth Estimation
            // Left Iris Center: 468, Right Iris Center: 473
            const leftIris = landmarks[468];
            const rightIris = landmarks[473];

            let irisDistance = 0;
            if (leftIris && rightIris) {
                const dx = leftIris.x - rightIris.x;
                const dy = leftIris.y - rightIris.y;
                irisDistance = Math.sqrt(dx * dx + dy * dy);
            }

            this.trigger('facefound', {
                x: point.x,
                y: point.y,
                z: point.z,
                irisDistance: irisDistance
            });
        } else {
            this.trigger('facelost');
        }
    }
}
