import * as THREE from 'three';
import CameraSystem from './CameraSystem.js';
import World from './World/World.js';
import FaceTracker from './Utils/FaceTracker.js';

export default class Experience {
    constructor(container) {
        // Singleton pattern (optional but useful)
        if (Experience.instance) {
            return Experience.instance;
        }
        Experience.instance = this;

        this.container = container;
        this.canvas = document.createElement('canvas');
        this.container.appendChild(this.canvas);

        // Configuration
        this.config = {
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: Math.min(window.devicePixelRatio, 2)
        };

        this.init();
    }

    init() {
        console.log("Initializing Experience...");

        // 1. Setup Three.js Core
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000000, 0.02);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(this.config.width, this.config.height);
        this.renderer.setPixelRatio(this.config.pixelRatio);
        this.renderer.setClearColor(0x000000, 1);

        // 2. Setup Modules
        // Camera System handles the camera and its movement
        this.cameraSystem = new CameraSystem(this);

        // World handles objects and environment
        this.world = new World(this);

        // Face Tracker handles CV input
        this.faceTracker = new FaceTracker();

        // 3. Bind Events
        window.addEventListener('resize', this.resize.bind(this));

        // Start Loop
        this.update();

        // 4. Hook Face Tracker to Camera
        this.faceTracker.on('facefound', (position) => {
            // position is normalized Vector3 {x, y, z}
            this.cameraSystem.updateHeadPosition(position);

            // Update debug info
            const debug = document.getElementById('debug-info');
            if (debug) debug.innerText = `X: ${position.x.toFixed(2)} Y: ${position.y.toFixed(2)} Z: ${position.z.toFixed(2)}`;

            // Hide loading if active
            const loading = document.getElementById('loading');
            if (loading && loading.style.opacity !== '0') loading.style.opacity = '0';
        });

        this.faceTracker.on('facelost', () => {
            const debug = document.getElementById('debug-info');
            if (debug) debug.innerText = "Face not detected";
            this.cameraSystem.resetHeadPosition();
        });

        this.faceTracker.init();
    }

    resize() {
        this.config.width = window.innerWidth;
        this.config.height = window.innerHeight;
        this.config.pixelRatio = Math.min(window.devicePixelRatio, 2);

        this.renderer.setSize(this.config.width, this.config.height);
        this.renderer.setPixelRatio(this.config.pixelRatio);

        this.cameraSystem.resize();
    }

    update() {
        // Update Modules
        this.cameraSystem.update();
        this.world.update();

        // Render
        this.renderer.render(this.scene, this.cameraSystem.camera);

        window.requestAnimationFrame(this.update.bind(this));
    }
}
