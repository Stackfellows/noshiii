import './style.css';

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════
interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  size: number; opacity: number;
  color: string; life: number;
  isHeart: boolean;
}

// ═══════════════════════════════════════════════════════════
// PARTICLE CANVAS
// ═══════════════════════════════════════════════════════════
const canvas = document.getElementById('particle-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

let particles: Particle[] = [];
const COLORS = ['#ff3d7f','#ff6eb4','#c46eff','#ffb3d1','#9b2fe0','#ff80b0'];

function resizeCanvas(): void {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function spawnParticle(): void {
  const isHeart = Math.random() < 0.35;
  particles.push({
    x:       Math.random() * canvas.width,
    y:       canvas.height + 20,
    vx:      (Math.random() - 0.5) * 1.2,
    vy:      -(Math.random() * 1.5 + 0.5),
    size:    isHeart ? Math.random() * 14 + 8 : Math.random() * 3 + 1,
    opacity: Math.random() * 0.7 + 0.3,
    color:   COLORS[Math.floor(Math.random() * COLORS.length)],
    life:    1,
    isHeart,
  });
}

function drawHeart(cx: number, cy: number, size: number, color: string, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle   = color;
  ctx.shadowColor = color;
  ctx.shadowBlur  = 12;
  ctx.beginPath();
  const s = size * 0.035;
  ctx.moveTo(cx, cy + s * 3);
  ctx.bezierCurveTo(cx - s * 10, cy - s * 2, cx - s * 18, cy + s * 10, cx, cy + s * 18);
  ctx.bezierCurveTo(cx + s * 18, cy + s * 10, cx + s * 10, cy - s * 2, cx, cy + s * 3);
  ctx.fill();
  ctx.restore();
}

function animateParticles(): void {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (Math.random() < 0.25) spawnParticle();

  particles = particles.filter(p => p.y > -50 && p.opacity > 0.02);

  for (const p of particles) {
    p.x  += p.vx;
    p.y  += p.vy;
    p.vy *= 0.998;
    p.life -= 0.003;
    p.opacity = Math.max(0, p.life * 0.9);

    if (p.isHeart) {
      drawHeart(p.x, p.y, p.size, p.color, p.opacity);
    } else {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle   = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ═══════════════════════════════════════════════════════════
// CURSOR GLOW + HEART TRAIL
// ═══════════════════════════════════════════════════════════
const cursorGlow = document.getElementById('cursor-glow')!;
let lastTrail = 0;

document.addEventListener('mousemove', (e: MouseEvent) => {
  cursorGlow.style.left = `${e.clientX}px`;
  cursorGlow.style.top  = `${e.clientY}px`;

  const now = Date.now();
  if (now - lastTrail > 80) {
    lastTrail = now;
    const trail = document.createElement('div');
    trail.className    = 'cursor-trail';
    trail.textContent  = ['❤️','💕','💗','💖'][Math.floor(Math.random() * 4)];
    trail.style.left   = `${e.clientX}px`;
    trail.style.top    = `${e.clientY}px`;
    trail.style.fontSize = `${Math.random() * 10 + 12}px`;
    document.body.appendChild(trail);
    setTimeout(() => trail.remove(), 850);
  }
});

// ═══════════════════════════════════════════════════════════
// FLOATING HEARTS IN HERO
// ═══════════════════════════════════════════════════════════
const floatingContainer = document.getElementById('floating-hearts')!;
const heartEmojis = ['❤️','💕','💗','💖','💓','💞','🌹','✨'];

function createFloatingHeart(): void {
  const el = document.createElement('div');
  el.className   = 'float-heart';
  el.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
  const size  = Math.random() * 20 + 16;
  const delay = Math.random() * 8;
  const dur   = Math.random() * 8 + 10;
  el.style.cssText = `
    left: ${Math.random() * 100}%;
    bottom: -40px;
    font-size: ${size}px;
    animation-duration: ${dur}s;
    animation-delay: ${delay}s;
    animation-name: float-up;
  `;
  floatingContainer.appendChild(el);
  setTimeout(() => el.remove(), (dur + delay) * 1000);
}

// Spawn floating hearts continuously
setInterval(createFloatingHeart, 600);
for (let i = 0; i < 12; i++) createFloatingHeart();

// ═══════════════════════════════════════════════════════════
// TYPING ANIMATION
// ═══════════════════════════════════════════════════════════
const typedEl = document.getElementById('typed-text')!;
const message = 'Noshiiii, you are my life and my love. I love you ❤️';
let charIdx = 0;
let typingStarted = false;

function startTyping(): void {
  if (typingStarted) return;
  typingStarted = true;
  function type(): void {
    if (charIdx < message.length) {
      typedEl.textContent += message[charIdx++];
      setTimeout(type, 65 + Math.random() * 45);
    }
  }
  setTimeout(type, 1200);
}
startTyping();

// ═══════════════════════════════════════════════════════════
// BACKGROUND MUSIC (Web Audio API – Soft Romantic Tone)
// ═══════════════════════════════════════════════════════════
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null   = null;
let musicPlaying = false;
const musicBtn   = document.getElementById('music-control')!;

function buildAmbientMusic(): void {
  if (audioCtx) return;
  audioCtx  = new AudioContext();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0;
  masterGain.connect(audioCtx.destination);

  // Chord notes for a soft romantic progression
  const chords: number[][] = [
    [261.63, 329.63, 392.00],  // C major
    [293.66, 369.99, 440.00],  // D minor
    [329.63, 415.30, 493.88],  // E minor
    [349.23, 440.00, 523.25],  // F major
  ];

  let beatTime = audioCtx.currentTime + 0.5;

  function scheduleChord(notes: number[], startTime: number, duration: number): void {
    for (const freq of notes) {
      const osc  = audioCtx!.createOscillator();
      const gain = audioCtx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.06, startTime + 0.3);
      gain.gain.linearRampToValueAtTime(0.04, startTime + duration - 0.3);
      gain.gain.linearRampToValueAtTime(0, startTime + duration);
      osc.connect(gain);
      gain.connect(masterGain!);
      osc.start(startTime);
      osc.stop(startTime + duration);
    }
  }

  // Loop the chord progression
  function loopChords(): void {
    if (!musicPlaying || !audioCtx) return;
    for (let i = 0; i < chords.length; i++) {
      scheduleChord(chords[i], beatTime + i * 3, 3.2);
    }
    beatTime += chords.length * 3;
    setTimeout(loopChords, chords.length * 3 * 1000 - 500);
  }
  loopChords();
}

function toggleMusic(): void {
  if (!audioCtx) buildAmbientMusic();
  musicPlaying = !musicPlaying;

  masterGain!.gain.cancelScheduledValues(audioCtx!.currentTime);
  if (musicPlaying) {
    if (audioCtx!.state === 'suspended') audioCtx!.resume();
    masterGain!.gain.linearRampToValueAtTime(1, audioCtx!.currentTime + 1);
    musicBtn.classList.remove('paused');
    (document.getElementById('music-icon')! as HTMLElement).textContent = '🎵';
  } else {
    masterGain!.gain.linearRampToValueAtTime(0, audioCtx!.currentTime + 1);
    musicBtn.classList.add('paused');
    (document.getElementById('music-icon')! as HTMLElement).textContent = '🔇';
  }
}

musicBtn.addEventListener('click', toggleMusic);

// ═══════════════════════════════════════════════════════════
// SURPRISE BUTTON – HEARTS EXPLOSION + HIDDEN MESSAGE
// ═══════════════════════════════════════════════════════════
const surpriseBtn      = document.getElementById('surprise-btn')!;
const overlay          = document.getElementById('explosion-overlay')!;
const explosionHeartsEl = document.getElementById('explosion-hearts')!;
const closeBtn         = document.getElementById('close-overlay')!;

function launchExplosion(): void {
  overlay.classList.remove('hidden', 'fade-out');
  explosionHeartsEl.innerHTML = '';

  const cx = window.innerWidth  / 2;
  const cy = window.innerHeight / 2;
  const emojiList = ['❤️','💕','💗','💖','💓','💞','💝','🌹','✨','💫'];

  for (let i = 0; i < 60; i++) {
    const el  = document.createElement('div');
    el.className = 'exp-heart';
    el.textContent = emojiList[Math.floor(Math.random() * emojiList.length)];
    const angle = Math.random() * Math.PI * 2;
    const dist  = 100 + Math.random() * 380;
    const tx    = Math.cos(angle) * dist;
    const ty    = Math.sin(angle) * dist;
    el.style.cssText = `
      left: ${cx}px; top: ${cy}px;
      font-size: ${16 + Math.random() * 20}px;
      --tx: ${tx}px; --ty: ${ty}px;
      animation-delay: ${Math.random() * 0.3}s;
    `;
    explosionHeartsEl.appendChild(el);
  }
}

surpriseBtn.addEventListener('click', () => {
  launchExplosion();
  if (!musicPlaying) toggleMusic();
});

closeBtn.addEventListener('click', () => {
  overlay.classList.add('fade-out');
  setTimeout(() => overlay.classList.add('hidden'), 400);
});

// ═══════════════════════════════════════════════════════════
// TIMELINE & GALLERY SCROLL REVEAL (Intersection Observer)
// ═══════════════════════════════════════════════════════════
const cards = document.querySelectorAll<HTMLElement>('.timeline-card, .polaroid');

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target as HTMLElement;
      let delay = 0;
      if (el.classList.contains('timeline-card')) {
        delay = parseInt(el.dataset['index'] ?? '0') * 120;
      } else {
        // Polaroids delay based on child index
        delay = Array.from(el.parentElement!.children).indexOf(el) * 150;
      }
      setTimeout(() => el.classList.add('visible'), delay);
      cardObserver.unobserve(el);
    }
  });
}, { threshold: 0.15 });

cards.forEach(card => cardObserver.observe(card));

// ═══════════════════════════════════════════════════════════
// POLAROID 3D TILT EFFECT
// ═══════════════════════════════════════════════════════════
const polaroids = document.querySelectorAll<HTMLElement>('.polaroid');

polaroids.forEach(polaroid => {
  polaroid.addEventListener('mousemove', (e) => {
    if (!polaroid.classList.contains('visible')) return;
    const rect = polaroid.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -15; // Max 15deg
    const rotateY = ((x - centerX) / centerX) * 15;
    
    polaroid.style.transform = `scale(1.15) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  polaroid.addEventListener('mouseleave', () => {
    if (!polaroid.classList.contains('visible')) return;
    // Reset back to normal hover scale or let CSS take over by removing inline transform
    polaroid.style.transform = '';
  });
});

// ═══════════════════════════════════════════════════════════
// PARALLAX SCROLL EFFECT
// ═══════════════════════════════════════════════════════════
const parallaxBg = document.querySelector<HTMLElement>('.parallax-bg');

function handleParallax(): void {
  if (!parallaxBg) return;
  const section  = document.getElementById('parallax-quote')!;
  const rect     = section.getBoundingClientRect();
  const center   = rect.top + rect.height / 2 - window.innerHeight / 2;
  const offset   = center * 0.3;
  parallaxBg.style.transform = `translateY(${offset}px)`;
}

window.addEventListener('scroll', handleParallax, { passive: true });

// ═══════════════════════════════════════════════════════════
// SMOOTH SCROLL – Scroll Indicator
// ═══════════════════════════════════════════════════════════
document.querySelector<HTMLElement>('.scroll-indicator')?.addEventListener('click', () => {
  document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' });
});
