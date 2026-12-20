
import gsap from 'gsap';

export function createExpressions(eyes, ears) {

    let nextBlink = performance.now() + 2000;
    let nextEarMovement = performance.now() + 3000;

    let blinking = false;

    // Store original ear rotations
    const earRotations = ears.map(ear => ({
        x: ear.rotation.x,
        z: ear.rotation.z
    }));

    // =====================================
    // NATURAL EYE BLINK
    // =====================================

    function blink() {

        if (blinking) return;

        blinking = true;

        const timeline = gsap.timeline({
            onComplete: () => {
                blinking = false;
            }
        });

        eyes.forEach(item => {

            timeline.to(item.eye.scale, {
                y: item.originalScaleY * 0.05,
                duration: 0.09,
                ease: 'power2.in'
            }, 0);

            timeline.to(item.highlight.scale, {
                y: item.highlightScaleY * 0.05,
                duration: 0.09
            }, 0);

            timeline.to(item.reflection.scale, {
                y: item.reflectionScaleY * 0.05,
                duration: 0.09
            }, 0);

            timeline.to(item.eye.scale, {
                y: item.originalScaleY,
                duration: 0.14,
                ease: 'power2.out'
            }, 0.12);

            timeline.to(item.highlight.scale, {
                y: item.highlightScaleY,
                duration: 0.14
            }, 0.12);

            timeline.to(item.reflection.scale, {
                y: item.reflectionScaleY,
                duration: 0.14
            }, 0.12);

        });
    }

    // =====================================
    // EAR TWITCH
    // =====================================

    function twitchEar() {

        if (!ears.length) return;

        const index = Math.floor(
            Math.random() * ears.length
        );

        const ear = ears[index];
        const original = earRotations[index];

        gsap.to(ear.rotation, {

            z: original.z + 0.12,

            duration: 0.15,

            repeat: 1,

            yoyo: true,

            ease: 'sine.inOut',

            overwrite: 'auto'

        });
    }

    // =====================================
    // CURIOUS EXPRESSION
    // =====================================

    function curious() {

        ears.forEach((ear, index) => {

            gsap.to(ear.rotation, {

                z: earRotations[index].z + 0.08,

                duration: 0.4,

                repeat: 1,

                yoyo: true,

                repeatDelay: 1.2,

                overwrite: 'auto',

                ease: 'sine.inOut'

            });

        });
    }

    // =====================================
    // UPDATE EXPRESSIONS
    // =====================================

    function update(now) {

        if (now >= nextBlink) {

            blink();

            nextBlink =
                now + 2500 + Math.random() * 3500;

        }

        if (now >= nextEarMovement) {

            twitchEar();

            nextEarMovement =
                now + 4000 + Math.random() * 5000;

        }
    }

    return {
        update,
        blink,
        curious
    };
}
