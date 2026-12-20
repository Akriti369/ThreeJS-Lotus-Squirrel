
import * as THREE from 'three';
import { createFur } from './fur.js';

export function createSquirrel() {

    const squirrel = new THREE.Group();

    const eyes = [];
    const ears = [];
    const arms = [];

    // =====================================
    // 1. MATERIALS
    // =====================================

    const fur = new THREE.MeshStandardMaterial({
        color: 0x99552b,
        roughness: 0.95,
        metalness: 0
    });

    const lightFur = new THREE.MeshStandardMaterial({
        color: 0xc58b50,
        roughness: 0.9
    });

    const cream = new THREE.MeshStandardMaterial({
        color: 0xeed7b5,
        roughness: 0.95
    });

    const innerEarMaterial = new THREE.MeshStandardMaterial({
        color: 0xb97568,
        roughness: 0.9
    });

    const eyeMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x100805,
        roughness: 0.12,
        metalness: 0,
        clearcoat: 0.8
    });

    const noseMaterial = new THREE.MeshStandardMaterial({
        color: 0x35201b,
        roughness: 0.45
    });

    const white = new THREE.MeshBasicMaterial({
        color: 0xffffff
    });

    // =====================================
    // 2. REUSABLE GEOMETRY
    // =====================================

    const sphereGeometry = new THREE.SphereGeometry(
        1, 48, 32
    );

    function ellipsoid(
        sx, sy, sz,
        x, y, z,
        material
    ) {

        const mesh = new THREE.Mesh(
            sphereGeometry,
            material
        );

        mesh.scale.set(sx, sy, sz);
        mesh.position.set(x, y, z);

        return mesh;
    }

    // =====================================
    // 3. BODY
    // =====================================

    const body = ellipsoid(
        0.34, 0.48, 0.29,
        0.02, 0.61, 0,
        fur
    );

    body.rotation.z = 0.15;

    squirrel.add(body);

    // Cream belly
    const belly = ellipsoid(
        0.15, 0.35, 0.235,
        -0.255, 0.60, 0,
        cream
    );

    belly.rotation.z = 0.15;

    squirrel.add(belly);

    // Neck
    const neck = ellipsoid(
        0.24, 0.23, 0.23,
        -0.15, 0.99, 0,
        lightFur
    );

    squirrel.add(neck);

    // =====================================
    // 4. HEAD
    // =====================================

    const head = new THREE.Group();

    head.position.set(-0.19, 1.23, 0);

    const skull = ellipsoid(
        0.345, 0.31, 0.29,
        0, 0, 0,
        fur
    );

    head.add(skull);

    // Forehead
    const forehead = ellipsoid(
        0.25, 0.23, 0.25,
        -0.09, 0.07, 0,
        fur
    );

    head.add(forehead);

    // Chin
    const chin = ellipsoid(
        0.17, 0.105, 0.17,
        -0.23, -0.19, 0,
        cream
    );

    head.add(chin);

    // =====================================
    // 5. CHEEKS AND MUZZLE
    // =====================================

    for (const side of [-1, 1]) {

        const cheek = ellipsoid(
            0.18, 0.135, 0.13,
            -0.19, -0.105, side * 0.14,
            cream
        );

        head.add(cheek);

        const muzzle = ellipsoid(
            0.145, 0.105, 0.105,
            -0.30, -0.085, side * 0.075,
            cream
        );

        head.add(muzzle);
    }

    // Nose
    const nose = ellipsoid(
        0.047, 0.039, 0.058,
        -0.435, -0.045, 0,
        noseMaterial
    );

    head.add(nose);

    // =====================================
    // 6. EYES — CORRECTED
    // =====================================

    for (const side of [-1, 1]) {

        const eyeSocket = ellipsoid(
            0.112, 0.125, 0.045,
            -0.145, 0.045, side * 0.251,
            lightFur
        );

        head.add(eyeSocket);

        const eye = ellipsoid(
            0.083, 0.099, 0.052,
            -0.15, 0.055, side * 0.279,
            eyeMaterial
        );

        head.add(eye);

        // Primary highlight
        const highlight = ellipsoid(
            0.020, 0.023, 0.009,
            -0.175, 0.091, side * 0.325,
            white
        );

        head.add(highlight);

        // Secondary reflection
        const reflection = ellipsoid(
            0.009, 0.009, 0.006,
            -0.12, 0.025, side * 0.327,
            white
        );

        head.add(reflection);

        // Store references AFTER initialization
        eyes.push({
            eye,
            highlight,
            reflection,

            originalScaleY: eye.scale.y,

            highlightScaleY: highlight.scale.y,

            reflectionScaleY: reflection.scale.y
        });
    }

    // =====================================
    // 7. ROUNDED EARS
    // =====================================

    for (const side of [-1, 1]) {

        const earGroup = new THREE.Group();

        earGroup.position.set(
            0.075, 0.245, side * 0.19
        );

        earGroup.rotation.z = -0.18;
        earGroup.rotation.x = side * 0.18;

        const ear = ellipsoid(
            0.095, 0.145, 0.075,
            0, 0.09, 0,
            fur
        );

        earGroup.add(ear);

        const innerEar = ellipsoid(
            0.025, 0.105, 0.048,
            -0.077, 0.09, 0,
            innerEarMaterial
        );

        earGroup.add(innerEar);

        head.add(earGroup);

        ears.push(earGroup);
    }

    // =====================================
    // 8. MOUTH
    // =====================================

    const mouthMaterial =
        new THREE.LineBasicMaterial({
            color: 0x654032
        });

    for (const side of [-1, 1]) {

        const mouthCurve =
            new THREE.QuadraticBezierCurve3(

                new THREE.Vector3(
                    -0.419, -0.105, 0
                ),

                new THREE.Vector3(
                    -0.397, -0.165, side * 0.065
                ),

                new THREE.Vector3(
                    -0.35, -0.13, side * 0.12
                )
            );

        const mouthGeometry =
            new THREE.BufferGeometry()
                .setFromPoints(
                    mouthCurve.getPoints(20)
                );

        head.add(
            new THREE.Line(
                mouthGeometry,
                mouthMaterial
            )
        );
    }

    // =====================================
    // 9. WHISKERS
    // =====================================

    const whiskerMaterial =
        new THREE.LineBasicMaterial({
            color: 0xd8bda0,
            transparent: true,
            opacity: 0.55
        });

    for (const side of [-1, 1]) {

        for (let i = 0; i < 4; i++) {

            const curve =
                new THREE.QuadraticBezierCurve3(

                    new THREE.Vector3(
                        -0.32,
                        -0.10 + i * 0.02,
                        side * 0.13
                    ),

                    new THREE.Vector3(
                        -0.40,
                        -0.10 + i * 0.03,
                        side * 0.27
                    ),

                    new THREE.Vector3(
                        -0.45,
                        -0.16 + i * 0.045,
                        side * 0.42
                    )
                );

            const geometry =
                new THREE.BufferGeometry()
                    .setFromPoints(
                        curve.getPoints(24)
                    );

            head.add(
                new THREE.Line(
                    geometry,
                    whiskerMaterial
                )
            );
        }
    }

    squirrel.add(head);

    // =====================================
    // 10. HIND LEGS AND FEET
    // =====================================

    for (const side of [-1, 1]) {

        const thigh = ellipsoid(
            0.245, 0.26, 0.18,
            0.10, 0.29, side * 0.21,
            fur
        );

        thigh.rotation.z = -0.20;

        squirrel.add(thigh);

        const foot = ellipsoid(
            0.21, 0.075, 0.115,
            -0.105, 0.075, side * 0.22,
            lightFur
        );

        squirrel.add(foot);

        // Toes
        for (let i = 0; i < 3; i++) {

            const toe = ellipsoid(
                0.065, 0.039, 0.033,
                -0.265,
                0.055,
                side * 0.22 + (i - 1) * 0.055,
                lightFur
            );

            squirrel.add(toe);
        }
    }

    // =====================================
    // 11. FRONT PAWS
    // =====================================

    for (const side of [-1, 1]) {

        const arm = new THREE.Group();

        arm.position.set(
            -0.24, 0.86, side * 0.225
        );

        const upperArm = ellipsoid(
            0.082, 0.16, 0.085,
            0, -0.12, 0,
            fur
        );

        arm.add(upperArm);

        const forearm = ellipsoid(
            0.067, 0.14, 0.073,
            -0.035, -0.25, 0,
            lightFur
        );

        forearm.rotation.z = -0.20;

        arm.add(forearm);

        const paw = ellipsoid(
            0.085, 0.065, 0.077,
            -0.045, -0.36, 0,
            lightFur
        );

        arm.add(paw);

        // Fingers
        for (let i = 0; i < 3; i++) {

            const finger = ellipsoid(
                0.034, 0.048, 0.023,
                -0.055,
                -0.405,
                (i - 1) * 0.043,
                lightFur
            );

            arm.add(finger);
        }

        arm.rotation.z = -0.25;

        squirrel.add(arm);

        arms.push(arm);
    }

    // =====================================
    // 12. CONTINUOUS CURVED TAIL
    // =====================================

    const tail = new THREE.Group();

    tail.position.set(0.27, 0.28, 0);

    const tailCurve = new THREE.CatmullRomCurve3([

        new THREE.Vector3(0, 0, 0),

        new THREE.Vector3(0.28, 0.16, 0),

        new THREE.Vector3(0.53, 0.43, 0),

        new THREE.Vector3(0.65, 0.82, 0),

        new THREE.Vector3(0.61, 1.23, 0),

        new THREE.Vector3(0.42, 1.51, 0),

        new THREE.Vector3(0.15, 1.54, 0),

        new THREE.Vector3(0.01, 1.37, 0)

    ]);

    const segments = 100;
    const radialSegments = 40;

    const vertices = [];
    const colors = [];
    const indices = [];

    const frames = tailCurve.computeFrenetFrames(
        segments,
        false
    );

    const rootColor = new THREE.Color(0x79401f);

    const middleColor = new THREE.Color(0xb47740);

    const tipColor = new THREE.Color(0xd2a16a);

    for (let i = 0; i <= segments; i++) {

        const t = i / segments;

        const center = tailCurve.getPointAt(t);

        const radius =

            0.075 * (1 - t) +

            0.255 * Math.pow(
                Math.sin(Math.PI * t),
                0.8
            ) + 0.002;

        const normal = frames.normals[i];

        const binormal = frames.binormals[i];

        for (let j = 0; j <= radialSegments; j++) {

            const angle =
                j / radialSegments * Math.PI * 2;

            const vertex = center.clone();

            vertex.addScaledVector(
                normal,
                Math.cos(angle) * radius
            );

            vertex.addScaledVector(
                binormal,
                Math.sin(angle) * radius * 0.85
            );

            vertices.push(
                vertex.x,
                vertex.y,
                vertex.z
            );

            const color = t < 0.55

                ? rootColor.clone().lerp(
                    middleColor,
                    t / 0.55
                )

                : middleColor.clone().lerp(
                    tipColor,
                    (t - 0.55) / 0.45
                );

            const variation =
                0.94 +
                Math.sin(angle * 3 + t * 12) * 0.06;

            color.multiplyScalar(variation);

            colors.push(
                color.r,
                color.g,
                color.b
            );
        }
    }

    // Connect tail vertices
    for (let i = 0; i < segments; i++) {

        for (let j = 0; j < radialSegments; j++) {

            const a =
                i * (radialSegments + 1) + j;

            const b =
                a + radialSegments + 1;

            indices.push(

                a, a + 1, b,

                b, a + 1, b + 1

            );
        }
    }

    const tailGeometry =
        new THREE.BufferGeometry();

    tailGeometry.setAttribute(

        'position',

        new THREE.Float32BufferAttribute(
            vertices, 3
        )

    );

    tailGeometry.setAttribute(

        'color',

        new THREE.Float32BufferAttribute(
            colors, 3
        )

    );

    tailGeometry.setIndex(indices);

    tailGeometry.computeVertexNormals();

    const tailMaterial =
        new THREE.MeshStandardMaterial({

            vertexColors: true,

            roughness: 0.95,

            metalness: 0,

            side: THREE.DoubleSide

        });

    const tailMesh = new THREE.Mesh(
        tailGeometry,
        tailMaterial
    );

    tail.add(tailMesh);

    squirrel.add(tail);

    // =====================================
    // 13. SOFT PROCEDURAL FUR
    // =====================================

    // Body
    createFur(body, 12000, 0.014);

    // Head
    createFur(skull, 9000, 0.010);

    // Forehead
    createFur(forehead, 4000, 0.009);

    // Belly
    createFur(belly, 5000, 0.009);

    // Neck
    createFur(neck, 4000, 0.012);

    // Bushy tail
    createFur(tailMesh, 22000, 0.025);

    // =====================================
    // 14. EXPORT MOVABLE PARTS
    // =====================================

    return {

        squirrel,

        head,

        body,

        tail,

        arms,

        eyes,

        ears

    };
}
