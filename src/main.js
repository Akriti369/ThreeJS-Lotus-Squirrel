
import * as THREE from 'three';
import gsap from 'gsap';

import {
    awakenLotus,
    isSquirrelAnimating
} from './squirrelAnimation.js';

import { createExpressions } from './expressions.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createLotus } from './lotus.js';
import { createSquirrel } from './squirrel.js';
import { createParticles } from './particles.js';

import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import './style.css';

// ========================================
// 1. SCENE
// ========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x000000);

// ========================================
// 2. CAMERA
// ========================================

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0.9, 1.5, 9);

// ========================================
// 3. RENDERER
// ========================================

const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#scene'),
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;

renderer.toneMappingExposure = 0.85;

// ========================================
// 4. POST PROCESSING
// ========================================

const composer = new EffectComposer(renderer);

composer.setSize(
    window.innerWidth,
    window.innerHeight
);

composer.addPass(
    new RenderPass(scene, camera)
);

const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(
        window.innerWidth,
        window.innerHeight
    ),
    0.25,
    0.3,
    0.95
);

composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ========================================
// 5. CAMERA CONTROLS
// ========================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enablePan = false;
controls.enableZoom = true;

controls.minDistance = 5;
controls.maxDistance = 24;

controls.target.set(0.9, -0.2, 0);

controls.update();

// ========================================
// 6. CINEMATIC LIGHTING
// ========================================

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.35
);

scene.add(ambientLight);

// Main light
const mainLight = new THREE.DirectionalLight(
    0xfff1e8,
    1.5
);

mainLight.position.set(3, 5, 4);
scene.add(mainLight);

// Pink rim light
const rimLight = new THREE.DirectionalLight(
    0xff70ae,
    0.7
);

rimLight.position.set(-3, 2, -4);
scene.add(rimLight);

// Cool fill light
const fillLight = new THREE.DirectionalLight(
    0xb8caff,
    0.4
);

fillLight.position.set(-4, 1, 3);
scene.add(fillLight);

// Warm squirrel light
const squirrelLight = new THREE.DirectionalLight(
    0xffd3a1,
    0.8
);

squirrelLight.position.set(4, 3, 2);
scene.add(squirrelLight);

// Soft fur lighting
const furLight = new THREE.DirectionalLight(
    0xffbd75,
    0.6
);

furLight.position.set(4, 4, -3);
scene.add(furLight);

// ========================================
// 7. CREATE LOTUS
// ========================================

const { lotus, petals } = createLotus();

scene.add(lotus);

petals.forEach(petal => {

    petal.material.emissive.set(0xff408f);

    petal.material.emissiveIntensity = 0;

});

// ========================================
// 8. CREATE SQUIRREL
// ========================================

const {
    squirrel,
    head,
    body,
    tail,
    arms,
    eyes,
    ears
} = createSquirrel();

squirrel.position.set(2.3, -1.8, 0);

squirrel.scale.setScalar(1.3);

scene.add(squirrel);

// Facial expressions
const expressions = createExpressions(
    eyes,
    ears
);

// Store original body scale
const originalBodyScaleY = body.scale.y;

// ========================================
// 9. MAGIC PARTICLES
// ========================================

const magicParticles = createParticles(scene);

const magicLight = new THREE.PointLight(
    0xff70ad,
    0,
    4,
    2
);

magicLight.position.set(0, 0.6, 0.3);

scene.add(magicLight);

// ========================================
// 10. INTERFACE
// ========================================

const instruction = document.querySelector(
    '.footer p'
);

const replayButton = document.getElementById(
    'replay'
);

if (replayButton) {
    replayButton.style.visibility = 'hidden';
}

// ========================================
// 11. RESPONSIVE CAMERA DISTANCE
// ========================================

function getCameraDistance(baseDistance) {

    const aspect =
        window.innerWidth / window.innerHeight;

    return Math.min(
        23,
        baseDistance * Math.max(1, 1.15 / aspect)
    );
}

camera.position.z = getCameraDistance(9);

controls.update();

// ========================================
// 12. ACTIVATE MAGIC
// ========================================

let magicActivated = false;

function activateMagic() {

    if (magicActivated) return;

    magicActivated = true;

    // Start magical particles
    magicParticles.start();

    // Curious squirrel expression
    expressions.curious();

    // Update instruction
    if (instruction) {

        instruction.textContent =
            'And curiosity awakened the magic.';

    }

    // ====================================
    // CINEMATIC CAMERA MOVEMENT
    // ====================================

    controls.enabled = false;

    const cameraTimeline = gsap.timeline({

        onComplete: () => {

            controls.enabled = true;

            if (replayButton) {

                replayButton.style.visibility =
                    'visible';

            }
        }

    });

    cameraTimeline.to(camera.position, {

        x: 0.9,
        y: 2.1,
        z: getCameraDistance(8.2),

        duration: 3.5,

        ease: 'sine.inOut'

    }, 0);

    cameraTimeline.to(controls.target, {

        x: 0.6,
        y: 0.1,
        z: 0,

        duration: 3.5,

        ease: 'sine.inOut'

    }, 0);

    // ====================================
    // MAGICAL LIGHTING
    // ====================================

    gsap.to(magicLight, {

        intensity: 2,

        duration: 2.5,

        ease: 'sine.inOut'

    });

    // Gentle petal glow
    petals.forEach(petal => {

        gsap.to(petal.material, {

            emissiveIntensity: 0.08,

            duration: 2.5,

            ease: 'sine.inOut'

        });

    });

    // Controlled bloom
    gsap.to(bloomPass, {

        strength: 0.35,

        duration: 1.5,

        ease: 'sine.inOut'

    });
}

// ========================================
// 13. USER INTERACTION
// ========================================

let pointerStartX = 0;
let pointerStartY = 0;

renderer.domElement.addEventListener(
    'pointerdown',
    (event) => {

        pointerStartX = event.clientX;
        pointerStartY = event.clientY;

    }
);

renderer.domElement.addEventListener(
    'click',
    (event) => {

        const distance = Math.hypot(

            event.clientX - pointerStartX,

            event.clientY - pointerStartY

        );

        // Prevent accidental activation
        // while rotating the camera
        if (distance > 6) return;

        if (
            isSquirrelAnimating() ||
            magicActivated
        ) return;

        if (instruction) {

            instruction.textContent =
                'A little curiosity...';

        }

        awakenLotus(

            squirrel,

            head,

            tail,

            arms,

            petals,

            activateMagic

        );

    }
);

// ========================================
// 14. REPLAY BUTTON
// ========================================

if (replayButton) {

    replayButton.addEventListener(
        'click',
        () => {

            window.location.reload();

        }
    );
}

// ========================================
// 15. ANIMATION LOOP
// ========================================

let previousTime = performance.now();

function animate() {

    requestAnimationFrame(animate);

    const now = performance.now();

    const delta = Math.min(

        (now - previousTime) / 1000,

        0.05

    );

    previousTime = now;

    const time = now * 0.001;

    // Gentle tail movement
    tail.rotation.z =

        Math.sin(time * 1.5) * 0.035;

    // Idle animations
    if (!isSquirrelAnimating()) {

        // Natural head movement
        head.rotation.z =

            Math.sin(time * 1.2) * 0.025;

        // Breathing
        body.scale.y =

            originalBodyScaleY +

            Math.sin(time * 2) * 0.005;

    }

    // Update particles
    magicParticles.update(delta);

    // Eye blinking and ear movements
    expressions.update(now);

    // Update camera
    controls.update();

    // Render final scene
    composer.render();
}

animate();

// ========================================
// 16. RESPONSIVE SCREEN
// ========================================

window.addEventListener('resize', () => {

    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setPixelRatio(

        Math.min(window.devicePixelRatio, 1.5)

    );

    renderer.setSize(width, height);

    composer.setPixelRatio(

        renderer.getPixelRatio()

    );

    composer.setSize(width, height);

    // Keep both models visible on mobile
    if (!isSquirrelAnimating() && controls.enabled) {

        camera.position.z = getCameraDistance(
            magicActivated ? 8.2 : 9
        );

        controls.update();

    }

});
