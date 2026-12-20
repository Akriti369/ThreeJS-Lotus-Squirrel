
import gsap from 'gsap';
import { bloomLotus } from './animation.js';

let isRunning = false;
let hasAwakened = false;

export function awakenLotus(
    squirrel,
    head,
    tail,
    arms,
    petals,
    onAwaken
) {

    if (isRunning || hasAwakened) return;

    isRunning = true;

    const paw = arms[1];

    const startX = squirrel.position.x;
    const startY = squirrel.position.y;

    const timeline = gsap.timeline({

        onComplete: () => {
            isRunning = false;
            hasAwakened = true;
        }

    });

    // =====================================
    // 1. NOTICE THE LOTUS
    // =====================================

    timeline.to(head.rotation, {
        z: -0.12,
        duration: 0.5,
        ease: 'sine.inOut'
    });

    // =====================================
    // 2. APPROACH THE LOTUS
    // =====================================

    timeline.to(squirrel.position, {
        x: 1.35,
        duration: 1.8,
        ease: 'power1.inOut'
    }, 'walk');

    // Gentle hopping
    timeline.to(squirrel.position, {
        y: startY + 0.12,
        duration: 0.15,
        repeat: 11,
        yoyo: true,
        ease: 'sine.inOut'
    }, 'walk');

    // Front paw movement
    timeline.to(arms[0].rotation, {
        z: 0.25,
        duration: 0.15,
        repeat: 11,
        yoyo: true,
        ease: 'sine.inOut'
    }, 'walk');

    timeline.to(arms[1].rotation, {
        z: -0.65,
        duration: 0.15,
        repeat: 11,
        yoyo: true,
        ease: 'sine.inOut'
    }, 'walk');

    // =====================================
    // 3. RISE SLIGHTLY
    // =====================================

    timeline.to(squirrel.position, {
        y: -1.45,
        duration: 0.5,
        ease: 'sine.inOut'
    });

    // Keep face slightly away from lotus
    timeline.to(head.rotation, {
        z: -0.08,
        duration: 0.3,
        ease: 'sine.inOut'
    });

    // =====================================
    // 4. GENTLE PAW TOUCH
    // =====================================

    timeline.to(paw.rotation, {
        z: -1.85,
        duration: 0.7,
        ease: 'sine.inOut'
    });

    // Very brief contact
    timeline.to(paw.rotation, {
        z: -1.85,
        duration: 0.12
    });

    // =====================================
    // 5. WITHDRAW PAW IMMEDIATELY
    // =====================================

    timeline.to(paw.rotation, {
        z: -0.25,
        duration: 0.4,
        ease: 'sine.inOut'
    }, 'retreat');

    // Move away from the lotus
    timeline.to(squirrel.position, {
        x: startX,
        y: startY,
        duration: 0.85,
        ease: 'power2.out'
    }, 'retreat');

    // =====================================
    // 6. AWAKEN THE LOTUS
    // =====================================

    // Bloom starts during retreat
    timeline.call(() => {

        bloomLotus(petals);

        if (typeof onAwaken === 'function') {
            onAwaken();
        }

    }, [], 'retreat+=0.25');

    // =====================================
    // 7. WATCH THE BLOOMING LOTUS
    // =====================================

    timeline.to(head.rotation, {
        z: -0.18,
        duration: 0.6,
        ease: 'sine.inOut'
    });

    // Hold curious expression
    timeline.to(head.rotation, {
        z: -0.18,
        duration: 1.2
    });

    // Return to relaxed posture
    timeline.to(head.rotation, {
        z: 0,
        duration: 0.8,
        ease: 'sine.inOut'
    });

}

export function isSquirrelAnimating() {
    return isRunning;
}
