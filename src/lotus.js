import * as THREE from 'three';

// =====================================
// 1. PROCEDURAL PETAL
// =====================================

function createPetal(length, petalWidth) {

    const geometry = new THREE.PlaneGeometry(
        1, 1, 64, 64
    );

    const positions = geometry.attributes.position;
    const colors = [];

    const baseColor = new THREE.Color('#9e2458');
    const middleColor = new THREE.Color('#ed83ad');
    const tipColor = new THREE.Color('#ffc0d9');

    for (let i = 0; i < positions.count; i++) {

        const u = positions.getX(i) + 0.5;
        const v = positions.getY(i) + 0.5;

        const side = u * 2 - 1;

        const width = Math.pow(
            Math.sin(Math.PI * v), 0.85
        );

        // Natural petal silhouette
        const x =
            side * width * petalWidth * 0.5;

        const y = v * length;

        // Curved, cup-shaped petal
        const curvature =
            length * (
                0.28 * Math.sin(Math.PI * v)
                - 0.10 * v * v
            );

        // Curled edges
        const cup =
            -0.18 * side * side * width;

        // Fine surface ripples
        const ripple =
            Math.sin(v * 18 + side * 5)
            * 0.012 * width * side * side;

        const z = curvature + cup + ripple;

        positions.setXYZ(i, x, y, z);

        // Pink gradient
        const color = v < 0.45

            ? baseColor.clone().lerp(
                middleColor, v / 0.45
            )

            : middleColor.clone().lerp(
                tipColor, (v - 0.45) / 0.55
            );

        // Fine petal veins
        const veins = Math.pow(
            Math.abs(
                Math.cos(side * 22 + v * 2)
            ),
            18
        );

        color.multiplyScalar(
            1 - veins * 0.09 * width
        );

        // Slightly darker edges
        color.multiplyScalar(
            1 - Math.pow(Math.abs(side), 4) * 0.08
        );

        colors.push(
            color.r,
            color.g,
            color.b
        );
    }

    geometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(colors, 3)
    );

    geometry.computeVertexNormals();

    const material = new THREE.MeshPhysicalMaterial({

        vertexColors: true,

        side: THREE.DoubleSide,

        roughness: 0.72,

        metalness: 0,

        clearcoat: 0.08,

        clearcoatRoughness: 0.8,

        sheen: 0.5,

        sheenColor: new THREE.Color(0xffaacc),

        emissive: 0x9e2458,

        emissiveIntensity: 0.025

    });

    return new THREE.Mesh(geometry, material);
}

// =====================================
// 2. COMPLETE LOTUS
// =====================================

export function createLotus() {

    const lotus = new THREE.Group();

    const petals = [];

    const layers = [

        {
            count: 11,
            length: 1.40,
            width: 0.78,
            tilt: 1.05,
            closed: 0.02,
            radius: 0.09
        },

        {
            count: 9,
            length: 1.25,
            width: 0.65,
            tilt: 0.72,
            closed: -0.06,
            radius: 0.065
        },

        {
            count: 7,
            length: 1.08,
            width: 0.50,
            tilt: 0.38,
            closed: -0.12,
            radius: 0.04
        },

        {
            count: 5,
            length: 0.85,
            width: 0.38,
            tilt: 0.18,
            closed: -0.15,
            radius: 0.02
        }

    ];

    layers.forEach((layer, index) => {

        for (let i = 0; i < layer.count; i++) {

            const angle =
                i / layer.count * Math.PI * 2
                + index * 0.28;

            const pivot = new THREE.Group();

            pivot.rotation.y = angle;

            const petal = createPetal(
                layer.length,
                layer.width
            );

            petal.position.z = layer.radius;

            petal.userData.openAngle = layer.tilt;

            petal.userData.closedAngle = layer.closed;

            petal.userData.layer = index;

            // Start as closed bud
            petal.rotation.x = layer.closed;

            pivot.add(petal);

            lotus.add(pivot);

            petals.push(petal);
        }
    });
function createLeaf(radius) {

    const geometry = new THREE.CircleGeometry(
        radius, 96
    );

    // Add subdivisions for curved surface
    const vertices = [];
    const colors = [];
    const indices = [];

    const rings = 24;
    const segments = 96;

    const darkGreen = new THREE.Color(0x244b28);
    const lightGreen = new THREE.Color(0x71964c);

    for (let i = 0; i <= rings; i++) {

        const r = i / rings;

        for (let j = 0; j <= segments; j++) {

            const angle = j / segments * Math.PI * 2;

            const edge =
                1 + 0.045 * Math.sin(angle * 9);

            const x =
                Math.cos(angle) * radius * r * edge;

            const z =
                Math.sin(angle) * radius * r * edge;

            const y =
                0.13 * r * r +
                Math.sin(angle * 5) * 0.045 * r * r;

            vertices.push(x, y, z);

            const color = darkGreen.clone().lerp(
                lightGreen, r * 0.75
            );

            // Radial leaf veins
            const vein = Math.pow(
                Math.abs(Math.cos(angle * 9)),
                30
            );

            color.multiplyScalar(
                1 + vein * 0.25 * r
            );

            colors.push(color.r, color.g, color.b);
        }
    }

    for (let i = 0; i < rings; i++) {

        for (let j = 0; j < segments; j++) {

            const a = i * (segments + 1) + j;
            const b = a + segments + 1;

            indices.push(
                a, a + 1, b,
                b, a + 1, b + 1
            );
        }
    }

    const leafGeometry = new THREE.BufferGeometry();

    leafGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
    );

    leafGeometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(colors, 3)
    );

    leafGeometry.setIndex(indices);
    leafGeometry.computeVertexNormals();

    geometry.dispose();

    const material = new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.65,
        metalness: 0,
        clearcoat: 0.12
    });

    return new THREE.Mesh(
        leafGeometry,
        material
    );
}
    // =====================================
    // 3. GOLDEN CENTRE
    // =====================================

    const center = new THREE.Mesh(

        new THREE.SphereGeometry(
            0.20, 40, 32
        ),

        new THREE.MeshStandardMaterial({
            color: 0xe6b83e,
            roughness: 0.85,
            emissive: 0xffb52e,
            emissiveIntensity: 0.06
        })
    );

    center.scale.y = 0.55;

    center.position.y = 0.15;

    lotus.add(center);

    // =====================================
    // 4. GOLDEN STAMENS
    // =====================================

    const stamenMaterial =
        new THREE.MeshStandardMaterial({
            color: 0xffd66b,
            roughness: 0.75
        });

    const stamenGeometry =
        new THREE.SphereGeometry(
            0.022, 12, 12
        );

    for (let i = 0; i < 80; i++) {

        const angle = i * 2.399963;

        const radius =
            0.10 + Math.sqrt(i / 80) * 0.17;

        const stamen = new THREE.Mesh(
            stamenGeometry,
            stamenMaterial
        );

        stamen.position.set(

            Math.cos(angle) * radius,

            0.20 + Math.sin(i * 3) * 0.04,

            Math.sin(angle) * radius

        );

        stamen.scale.y = 1.6;

        lotus.add(stamen);
    }

    // =====================================
    // 5. NATURALLY CURVED STEM
    // =====================================

    const stemCurve = new THREE.CatmullRomCurve3([

        new THREE.Vector3(0, 0, 0),

        new THREE.Vector3(0.04, -0.5, 0),

        new THREE.Vector3(0.08, -1.1, 0),

        new THREE.Vector3(0.03, -1.8, 0)

    ]);

    const stem = new THREE.Mesh(

        new THREE.TubeGeometry(
            stemCurve, 48, 0.035, 16, false
        ),

        new THREE.MeshStandardMaterial({
            color: 0x426b39,
            roughness: 0.85
        })

    );

    lotus.add(stem);
// =====================================
// GREEN LOTUS LEAVES
// =====================================

// Left leaf
const leaf1 = createLeaf(0.65);

leaf1.position.set(-0.65, -1.25, 0.15);
leaf1.rotation.z = 0.28;
leaf1.rotation.x = 0.18;

lotus.add(leaf1);

// Right leaf
const leaf2 = createLeaf(0.48);

leaf2.position.set(0.48, -1.55, -0.15);
leaf2.rotation.z = -0.25;
leaf2.rotation.x = -0.15;

lotus.add(leaf2);

// Connect leaves to the main stem
function addLeafStem(start, end) {

    const curve = new THREE.QuadraticBezierCurve3(
        start,
        new THREE.Vector3(
            end.x * 0.5,
            start.y - 0.15,
            end.z * 0.5
        ),
        end
    );

    const stem = new THREE.Mesh(
        new THREE.TubeGeometry(
            curve, 32, 0.018, 12, false
        ),
        new THREE.MeshStandardMaterial({
            color: 0x426b39,
            roughness: 0.85
        })
    );

    lotus.add(stem);
}

addLeafStem(
    new THREE.Vector3(0.08, -1.6, 0),
    leaf1.position.clone()
);

addLeafStem(
    new THREE.Vector3(0.04, -1.75, 0),
    leaf2.position.clone()
);
    return { lotus, petals };
}