
import gsap from 'gsap';

let isBloomed = false;
let isAnimating = false;

export function bloomLotus(petals) {

    if (isBloomed || isAnimating) return;

    isAnimating = true;

    const timeline = gsap.timeline({
        onComplete: () => {
            isBloomed = true;
            isAnimating = false;
        }
    });

    petals.forEach((petal, index) => {
            const delay =
    petal.userData.layer * 0.35 +
    (index % 5) * 0.06;

        timeline.to(petal.rotation, {

            x: petal.userData.openAngle,

            duration: 2.5,

            ease: 'sine.inOut'

        }, delay);

    });
}

export function closeLotus(petals) {

    if (!isBloomed || isAnimating) return;

    isAnimating = true;

    const timeline = gsap.timeline({
        onComplete: () => {
            isBloomed = false;
            isAnimating = false;
        }
    });

    petals.forEach((petal) => {

        timeline.to(petal.rotation, {

            x: petal.userData.closedAngle,

            duration: 2,

            ease: 'sine.inOut'

        }, 
        (3 - petal.userData.layer) * 0.3);

    });
}

export function toggleLotus(petals) {

    if (isAnimating) return;

    if (isBloomed) {
        closeLotus(petals);
    } else {
        bloomLotus(petals);
    }
}