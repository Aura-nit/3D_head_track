import * as THREE from 'three';

export default class CameraSystem {
    constructor(experience) {
        this.experience = experience;
        this.scene = this.experience.scene;
        this.config = this.experience.config;

        // Configuration for "Physical Window" effect
        // 1 Virtual Unit = X cm. 
        // We define Virtual Screen Height = 20 units.
        this.virtualHeight = 20;

        // Calibration Params (Assumptions)
        this.calibration = {
            monitorWidthCm: 50,          // Standard 24-27 inch monitor width
            // Heuristic for depth estimation
            avgIrisDistCm: 6.3,
            webcamFovDeg: 60
        };

        this.initCamera();
    }

    initCamera() {
        this.camera = new THREE.PerspectiveCamera(45, this.config.width / this.config.height, 1, 1000);
        // Initial fallback position
        this.camera.position.set(0, 0, 40);
        this.scene.add(this.camera);

        this.currentPos = new THREE.Vector3(0, 0, 40);
        this.targetPos = new THREE.Vector3(0, 0, 40);
    }

    updateHeadPosition(data) {
        // data: { x, y, z, irisDistance }

        // 1. Estimate Real Depth (Z cm)
        // Heuristic: At 60cm distance, irisDist is approx 0.06 (normalized).
        const refDistCm = 60;
        const refIrisNorm = 0.06;

        let distCm = refDistCm;
        if (data.irisDistance > 0.001) {
            distCm = refDistCm * (refIrisNorm / data.irisDistance);
        }

        // Clamp reasonable range (20cm to 150cm)
        distCm = Math.max(20, Math.min(distCm, 150));

        // 2. Physical Head Position (X, Y in cm)
        // Calculate frustum width at face distance
        const tanHalfFov = Math.tan((this.calibration.webcamFovDeg * Math.PI / 180) / 2);
        const visibleWidthCm = 2 * distCm * tanHalfFov;
        const visibleHeightCm = visibleWidthCm * (480 / 640); // Aspect ratio of webcam input

        // Convert normalized x/y to cm offsets from center
        // INVERTED X Logic: (0.5 - x) is positive when moving Right (if mirrored)
        const realHeadXCm = (0.5 - data.x) * visibleWidthCm;
        const realHeadYCm = (0.5 - data.y) * visibleHeightCm;

        // 3. Convert Real CM to Virtual Units
        const aspect = this.config.width / this.config.height;
        const virtualWidth = this.virtualHeight * aspect;

        // Ratio: Virtual Units / Real CM
        const virtPerCm = virtualWidth / this.calibration.monitorWidthCm;

        this.targetPos.x = realHeadXCm * virtPerCm;
        this.targetPos.y = realHeadYCm * virtPerCm;
        this.targetPos.z = distCm * virtPerCm;
    }

    resetHeadPosition() {
        this.targetPos.set(0, 0, 40); // Default fallback
    }

    resize() {
        this.camera.aspect = this.config.width / this.config.height;
        this.camera.updateProjectionMatrix();
    }

    update() {
        // Smooth movement
        // Use faster smoothing for depth, slower for lateral?
        this.currentPos.lerp(this.targetPos, 0.1);

        this.camera.position.copy(this.currentPos);

        // IMPORTANT: Prevent rotation.
        this.camera.rotation.set(0, 0, 0);
        this.camera.updateMatrixWorld();

        this.updateOffAxisProjection();
    }

    updateOffAxisProjection() {
        const aspect = this.config.width / this.config.height;
        const viewHeight = this.virtualHeight;
        const viewWidth = viewHeight * aspect;

        const halfW = viewWidth / 2;
        const halfH = viewHeight / 2;

        const p = this.camera.position;

        let dist = Math.abs(p.z);
        if (dist < 0.1) dist = 0.1;

        const near = 0.1;
        const far = 1000;

        const scale = near / dist;

        const left = (-halfW - p.x) * scale;
        const right = (halfW - p.x) * scale;
        const top = (halfH - p.y) * scale;
        const bottom = (-halfH - p.y) * scale;

        this.camera.projectionMatrix.makePerspective(left, right, top, bottom, near, far);
    }
}
