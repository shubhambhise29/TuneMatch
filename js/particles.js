const particlesContainer = document.querySelector(".particles");

const PARTICLE_COUNT = 50;

for (let i = 0; i < PARTICLE_COUNT; i++) {
    const particle = document.createElement("span");
    particlesContainer.appendChild(particle);
}