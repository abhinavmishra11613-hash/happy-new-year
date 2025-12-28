// ===== DOM Elements =====
const unlockScreen = document.getElementById('unlock-screen');
const unlockBtn = document.getElementById('unlock-btn');
const mainContent = document.getElementById('main-content');
const confettiCanvas = document.getElementById('confetti-canvas');
const typewriterText = document.getElementById('typewriter-text');
const cursor = document.getElementById('cursor');
const bgMusic = document.getElementById('bg-music');
const floatingHeartsContainer = document.getElementById('floating-hearts');

// ===== Configuration =====
const MESSAGE = "To the most beautiful girl in the world, Rijak. Let's make more memories this year. 💖";
const TYPING_SPEED = 60; // milliseconds per character

// ===== Confetti System =====
class ConfettiSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.colors = [
            '#ff6b9d', '#ff8fab', '#ffd700', '#a855f7',
            '#22d3ee', '#ff69b4', '#ff1493', '#ffa500',
            '#00ff88', '#ff4757', '#7bed9f', '#70a1ff'
        ];
        this.shapes = ['circle', 'square', 'star', 'heart'];
        this.animationId = null;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle(x, y) {
        const angle = Math.random() * Math.PI * 2;
        const velocity = 8 + Math.random() * 12;
        return {
            x: x,
            y: y,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity - 5,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            size: 8 + Math.random() * 8,
            shape: this.shapes[Math.floor(Math.random() * this.shapes.length)],
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            gravity: 0.15,
            friction: 0.99,
            opacity: 1,
            fadeSpeed: 0.005 + Math.random() * 0.01
        };
    }

    explode(x, y, count = 150) {
        for (let i = 0; i < count; i++) {
            this.particles.push(this.createParticle(x, y));
        }
    }

    burst() {
        // Multiple explosion points for dramatic effect
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        this.explode(centerX, centerY, 200);

        setTimeout(() => {
            this.explode(centerX - 200, centerY - 100, 80);
            this.explode(centerX + 200, centerY - 100, 80);
        }, 200);

        setTimeout(() => {
            this.explode(centerX, centerY + 100, 100);
        }, 400);

        setTimeout(() => {
            this.explode(centerX - 300, centerY, 60);
            this.explode(centerX + 300, centerY, 60);
        }, 600);
    }

    drawShape(particle) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate((particle.rotation * Math.PI) / 180);
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;

        switch (particle.shape) {
            case 'circle':
                ctx.beginPath();
                ctx.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'square':
                ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
                break;
            case 'star':
                this.drawStar(ctx, 0, 0, 5, particle.size / 2, particle.size / 4);
                break;
            case 'heart':
                this.drawHeart(ctx, 0, 0, particle.size);
                break;
        }
        ctx.restore();
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = (Math.PI / 2) * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);

        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }

        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }

    drawHeart(ctx, x, y, size) {
        const s = size / 10;
        ctx.beginPath();
        ctx.moveTo(x, y + s * 3);
        ctx.bezierCurveTo(x, y, x - s * 5, y, x - s * 5, y + s * 3);
        ctx.bezierCurveTo(x - s * 5, y + s * 6, x, y + s * 9, x, y + s * 10);
        ctx.bezierCurveTo(x, y + s * 9, x + s * 5, y + s * 6, x + s * 5, y + s * 3);
        ctx.bezierCurveTo(x + s * 5, y, x, y, x, y + s * 3);
        ctx.fill();
    }

    update() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            p.vy += p.gravity;
            p.vx *= p.friction;
            p.vy *= p.friction;
            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;
            p.opacity -= p.fadeSpeed;

            if (p.opacity <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.drawShape(p);
        }

        if (this.particles.length > 0) {
            this.animationId = requestAnimationFrame(() => this.update());
        }
    }

    start() {
        this.burst();
        this.update();
    }
}

// ===== Floating Hearts Generator =====
function createFloatingHearts() {
    const hearts = ['💕', '💖', '💗', '💓', '💝', '❤️', '🩷', '✨'];

    function createHeart() {
        const heart = document.createElement('span');
        heart.classList.add('floating-heart');
        heart.innerText = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.animationDuration = (6 + Math.random() * 6) + 's';
        heart.style.animationDelay = Math.random() * 2 + 's';
        heart.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
        floatingHeartsContainer.appendChild(heart);

        // Remove heart after animation
        setTimeout(() => {
            heart.remove();
        }, 14000);
    }

    // Create initial hearts
    for (let i = 0; i < 15; i++) {
        setTimeout(createHeart, i * 200);
    }

    // Continue creating hearts
    setInterval(createHeart, 800);
}

// ===== Typewriter Effect =====
function typeMessage(message, element, speed = TYPING_SPEED) {
    return new Promise((resolve) => {
        let index = 0;

        function type() {
            if (index < message.length) {
                element.textContent += message.charAt(index);
                index++;
                setTimeout(type, speed);
            } else {
                // Hide cursor after typing is complete
                setTimeout(() => {
                    cursor.style.display = 'none';
                }, 1000);
                resolve();
            }
        }

        // Start typing after a delay
        setTimeout(type, 2500);
    });
}

// ===== Play Background Music =====
function playMusic() {
    if (bgMusic) {
        bgMusic.volume = 0.6;
        bgMusic.currentTime = 0; // Start from beginning

        // Try to play the music
        const playPromise = bgMusic.play();

        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    console.log('🎵 Music is playing!');
                })
                .catch(error => {
                    console.log('Music autoplay was prevented:', error);
                    // Music will play on next user interaction
                });
        }
    }
}

// ===== Main Unlock Handler =====
function handleUnlock() {
    // Add click effect to button
    unlockBtn.style.transform = 'scale(0.95)';

    setTimeout(() => {
        // Fade out unlock screen
        unlockScreen.classList.add('fade-out');

        // Show main content
        setTimeout(() => {
            mainContent.classList.remove('hidden');

            // Initialize confetti
            const confetti = new ConfettiSystem(confettiCanvas);
            confetti.start();

            // Additional confetti bursts
            setTimeout(() => confetti.burst(), 2000);
            setTimeout(() => confetti.burst(), 4000);

            // Start floating hearts
            createFloatingHearts();

            // Play music
            playMusic();

            // Start typewriter effect
            typeMessage(MESSAGE, typewriterText);

        }, 800);

    }, 150);
}

// ===== Event Listeners =====
unlockBtn.addEventListener('click', handleUnlock);

// Add hover sound effect (optional visual feedback)
unlockBtn.addEventListener('mouseenter', () => {
    unlockBtn.style.transform = 'scale(1.05)';
});

unlockBtn.addEventListener('mouseleave', () => {
    unlockBtn.style.transform = 'scale(1)';
});

// Keyboard accessibility
unlockBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleUnlock();
    }
});

// ===== Surprise Gift Section =====
const surpriseBtn = document.getElementById('surprise-btn');
const surpriseMessageContainer = document.getElementById('surprise-message-container');
let surpriseOpened = false;
let confettiInstance = null;

// Store confetti instance globally for reuse
function setConfettiInstance(instance) {
    confettiInstance = instance;
}

// ===== Surprise Gift Handler =====
function handleSurpriseGift() {
    if (surpriseOpened) return;
    surpriseOpened = true;

    // Mark button as clicked
    surpriseBtn.classList.add('clicked');
    surpriseBtn.innerHTML = '<span class="gift-icon">💝</span> Gift Opened! <span class="gift-icon">💝</span>';

    // Trigger another confetti burst
    if (confettiInstance) {
        confettiInstance.burst();
        setTimeout(() => confettiInstance.burst(), 500);
    }

    // Show the message container
    surpriseMessageContainer.classList.add('active');

    // Get all letter lines
    const letterLines = document.querySelectorAll('.letter-line');

    // Reveal lines one by one with staggered timing
    letterLines.forEach((line, index) => {
        setTimeout(() => {
            line.classList.add('visible');
        }, 600 * (index + 1)); // 600ms delay between each line
    });

    // Scroll to the message smoothly
    setTimeout(() => {
        surpriseMessageContainer.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }, 300);
}

// Surprise button event listeners
if (surpriseBtn) {
    surpriseBtn.addEventListener('click', handleSurpriseGift);

    surpriseBtn.addEventListener('mouseenter', () => {
        if (!surpriseOpened) {
            surpriseBtn.style.transform = 'scale(1.08)';
        }
    });

    surpriseBtn.addEventListener('mouseleave', () => {
        if (!surpriseOpened) {
            surpriseBtn.style.transform = 'scale(1)';
        }
    });

    // Keyboard accessibility for surprise button
    surpriseBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSurpriseGift();
        }
    });
}

// ===== Modified Unlock Handler to store confetti instance =====
const originalHandleUnlock = handleUnlock;
handleUnlock = function () {
    // Add click effect to button
    unlockBtn.style.transform = 'scale(0.95)';

    setTimeout(() => {
        // Fade out unlock screen
        unlockScreen.classList.add('fade-out');

        // Show main content
        setTimeout(() => {
            mainContent.classList.remove('hidden');

            // Initialize confetti and store instance
            const confetti = new ConfettiSystem(confettiCanvas);
            setConfettiInstance(confetti);
            confetti.start();

            // Additional confetti bursts
            setTimeout(() => confetti.burst(), 2000);
            setTimeout(() => confetti.burst(), 4000);

            // Start floating hearts
            createFloatingHearts();

            // Play music
            playMusic();

            // Start typewriter effect
            typeMessage(MESSAGE, typewriterText);

        }, 800);

    }, 150);
};

// ===== Console Love Message =====
console.log('%c💖 Happy New Year, Rijak! 💖', 'font-size: 24px; color: #ff6b9d; font-weight: bold;');
console.log('%cMade with love for you ✨', 'font-size: 14px; color: #a855f7;');

