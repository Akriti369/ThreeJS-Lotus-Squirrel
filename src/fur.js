
import * as THREE from 'three';
import { MeshSurfaceSampler } from
    'three/addons/math/MeshSurfaceSampler.js';

export function createFur(
    mesh,
    count = 6000,
    length = 0.018
) {

    const sampler = new MeshSurfaceSampler(mesh)
        .build();

    const positions = [];
    const colors = [];

    const point = new THREE.Vector3();
    const normal = new THREE.Vector3();

    const baseColor = new THREE.Color();
    const scale = mesh.scale.clone();

    const direction = new THREE.Vector3(0, -1, 0);

    for (let i = 0; i < count; i++) {

        sampler.sample(point, normal, baseColor);

        if (!mesh.geometry.attributes.color) {
            baseColor.copy(
                mesh.material.color
            );
        }

        const hairLength =
            length * (0.6 + Math.random() * 0.7);

        const root = point.clone().multiply(scale);

        const surfaceNormal = normal.clone()
            .divide(scale)
            .normalize();

        // Hair follows the surface
        const tangent = direction.clone()
            .addScaledVector(
                surfaceNormal,
                -direction.dot(surfaceNormal)
            ).normalize();

        const middle = root.clone()
            .addScaledVector(
                surfaceNormal, hairLength * 0.45
            )
            .addScaledVector(
                tangent, hairLength * 0.25
            );

        const tip = root.clone()
            .addScaledVector(
                surfaceNormal, hairLength * 0.65
            )
            .addScaledVector(
                tangent, hairLength * 0.85
            );

        positions.push(
            ...root.toArray(),
            ...middle.toArray(),
            ...middle.toArray(),
            ...tip.toArray()
        );

        const rootColor = baseColor.clone()
            .multiplyScalar(0.65);

        const middleColor = baseColor.clone()
            .multiplyScalar(0.95);

        const tipColor = baseColor.clone()
            .lerp(
                new THREE.Color(0xd8b18b),
                Math.random() * 0.2
            );

        colors.push(
            ...rootColor.toArray(),
            ...middleColor.toArray(),
            ...middleColor.toArray(),
            ...tipColor.toArray()
        );
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions, 3
        )
    );

    geometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(
            colors, 3
        )
    );

    const material = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        depthWrite: false
    });

    const strands = new THREE.LineSegments(
        geometry,
        material
    );

    strands.scale.set(
        1 / scale.x,
        1 / scale.y,
        1 / scale.z
    );

    mesh.add(strands);

    return strands;
}
