const particlesContainer =
    document.querySelector(".particles");

const PARTICLE_COUNT = 100;

for (let i = 0; i < PARTICLE_COUNT; i++) {

    const particle =
        document.createElement("span");

    // Random horizontal position
    particle.style.left =
        `${Math.random() * 100}%`;

    // Random starting delay
    particle.style.animationDelay =
        `${Math.random() * 18}s`;

    particlesContainer.appendChild(
        particle
    );
}