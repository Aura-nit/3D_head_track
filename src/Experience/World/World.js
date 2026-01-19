import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export default class World {
    constructor(experience) {
        this.experience = experience;
        this.scene = this.experience.scene;

        this.resources = {
            // Reliable CDN link for the DamagedHelmet
            helmet: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf/DamagedHelmet/glTF/DamagedHelmet.gltf'
        };

        this.setupLights();
        this.setupEnvironment();
        this.loadModel();
    }

    setupLights() {
        // PBR requires good environment lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
        directionalLight.position.set(5, 10, 7.5);
        this.scene.add(directionalLight);

        // Cyberpunk accents
        const pointLight = new THREE.PointLight(0x00ffff, 5, 20);
        pointLight.position.set(-5, 2, 5);
        this.scene.add(pointLight);

        const pointLight2 = new THREE.PointLight(0xff00ff, 5, 20);
        pointLight2.position.set(5, -2, 5);
        this.scene.add(pointLight2);
    }

    setupEnvironment() {
        // 1. Grids
        const gridHelper = new THREE.GridHelper(200, 100, 0x00ffff, 0x111111);
        gridHelper.position.y = -20;
        this.scene.add(gridHelper);

        const gridHelperTop = new THREE.GridHelper(200, 100, 0xff00ff, 0x111111);
        gridHelperTop.position.y = 20;
        this.scene.add(gridHelperTop);

        // 2. Reference Box Frame
        const boxGeom = new THREE.BoxGeometry(20, 20, 20);
        const boxEdges = new THREE.EdgesGeometry(boxGeom);
        const boxMat = new THREE.LineBasicMaterial({ color: 0x444444, linewidth: 2 });
        const boxFrame = new THREE.LineSegments(boxEdges, boxMat);
        boxFrame.position.z = -10;
        this.scene.add(boxFrame);

        // 3. Stars
        const starsGeom = new THREE.BufferGeometry();
        const starsCount = 2000;
        const posArray = new Float32Array(starsCount * 3);
        const sizeArray = new Float32Array(starsCount);

        for (let i = 0; i < starsCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 100;
            if (i % 3 === 0) sizeArray[i / 3] = Math.random();
        }

        starsGeom.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        starsGeom.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));

        const starsMat = new THREE.PointsMaterial({
            size: 0.1,
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });

        this.stars = new THREE.Points(starsGeom, starsMat);
        this.scene.add(this.stars);
    }

    loadModel() {
        const manager = new THREE.LoadingManager();
        const loader = new GLTFLoader(manager);

        loader.load(
            this.resources.helmet,
            (gltf) => {
                this.model = gltf.scene;
                this.model.position.set(0, 0, 0);
                this.model.rotation.y = 0; // Was PI. 0 usually faces Front in GLTF.
                this.model.scale.set(5, 5, 5);
                this.model.traverse((child) => {
                    if (child.isMesh && child.material.isMeshStandardMaterial) {
                        child.material.envMapIntensity = 1.0;
                    }
                });
                this.scene.add(this.model);
            },
            undefined,
            (error) => {
                console.error("An error happened loading the model:", error);
            }
        );
    }

    update() {
        if (this.model) {
            // No auto-rotation. 
            // The movement should come purely from the user's head position (Camera parallax).
        }

        if (this.stars) {
            this.stars.rotation.y += 0.0005;
        }
    }
}
