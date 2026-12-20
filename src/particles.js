import * as THREE from 'three';

export function createParticles(scene) {

    const count = 100;

    const positions = new Float32Array(count * 3);
    const velocities = [];

    let active = false;

    for (let i = 0; i < count; i++) {

        positions[i * 3] = 0;
        positions[i * 3 + 1] = 0.2;
        positions[i * 3 + 2] = 0;

        velocities.push({
            x: (Math.random() - 0.5) * 0.8,
            y: 0.2 + Math.random() * 0.9,
            z: (Math.random() - 0.5) * 0.8
        });
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
    );

    // Generate glowing particle texture
    const canvas = document.createElement('canvas');

    canvas.width = 64;
    canvas.height = 64;

    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(
        32, 32, 0,
        32, 32, 32
    );

    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,230,140,1)');
    gradient.addColorStop(0.5, 'rgba(255,170,40,0.4)');
    gradient.addColorStop(1, 'rgba(255,100,0,0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
        color: 0xffd477,
        size: 0.045,
        map: texture,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particles = new THREE.Points(
        geometry,
        material
    );

    particles.visible = false;

    scene.add(particles);

    function start() {
        active = true;
        particles.visible = true;
    }

    function update(delta) {

        if (!active) return;

        for (let i = 0; i < count; i++) {

            const index = i * 3;

            positions[index] += velocities[i].x * delta;
            positions[index + 1] += velocities[i].y * delta;
            positions[index + 2] += velocities[i].z * delta;

            if (positions[index + 1] > 3.5) {

                positions[index] =
                    (Math.random() - 0.5) * 0.5;

                positions[index + 1] = 0.2;

                positions[index + 2] =
                    (Math.random() - 0.5) * 0.5;
            }
        }

        geometry.attributes.position.needsUpdate = true;
    }

    return { start, update };
}