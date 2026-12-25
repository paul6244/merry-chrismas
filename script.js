// ---------- Customize this message ----------
const LETTER = `Merry Christmas, Amanda ✨

I hope you are having a lovely day today.

I just wanted to wish you a Merry Christmas and say thank you for being so kind yesterday.

I wish you joy, peace, and good moments with your family today, and a wonderful year ahead.

Enjoy your Christmas 🎄

From Paul`;

// ---------- DOM ----------
const intro = document.getElementById('intro');
const letterScreen = document.getElementById('letter');
const letterBody = document.getElementById('letterBody');
const openBtn = document.getElementById('openGift');
const musicBtn = document.getElementById('playMusic');

// ---------- Snow ----------
const snowCanvas = document.getElementById('snow');
const fwCanvas = document.getElementById('fireworks');
const snow = snowCanvas.getContext('2d');
const fw = fwCanvas.getContext('2d');

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  snowCanvas.width = window.innerWidth * dpr;
  snowCanvas.height = window.innerHeight * dpr;
  fwCanvas.width = window.innerWidth * dpr;
  fwCanvas.height = window.innerHeight * dpr;
  snow.scale(dpr, dpr);
  fw.scale(dpr, dpr);
  W = window.innerWidth;
  H = window.innerHeight;
}
let W, H;
resizeCanvas();
addEventListener('resize', resizeCanvas);

const flakes = Array.from({ length: 140 }, () => ({
  x: Math.random() * W, y: Math.random() * H,
  r: Math.random() * 3 + 1,
  s: Math.random() * 1.2 + 0.4,
  drift: Math.random() * 1.5 - 0.75
}));

function drawSnow() {
  snow.clearRect(0, 0, W, H);
  snow.fillStyle = 'rgba(255,255,255,.9)';
  flakes.forEach(f => {
    snow.beginPath();
    snow.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    snow.fill();
    f.y += f.s;
    f.x += f.drift * 0.4;
    if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
    if (f.x > W) f.x = 0;
    if (f.x < 0) f.x = W;
  });
  requestAnimationFrame(drawSnow);
}
drawSnow();

// ---------- Fireworks ----------
let rockets = [];
let particles = [];
const colors = ['#ff6b9d', '#ffd700', '#4da6ff', '#7bff9e', '#ff9d4d', '#c77dff'];

function launch() {
  rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -(H * 0.012 + Math.random() * 4), target: H * (0.15 + Math.random() * 0.35) });
  setTimeout(launch, 700 + Math.random() * 900);
}
launch();

function explode(x, y) {
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < 60; i++) {
    const a = (Math.PI * 2 * i) / 60;
    const sp = Math.random() * 3 + 1.5;
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
  }
}

function drawFireworks() {
  fw.clearRect(0, 0, W, H);
  rockets = rockets.filter(r => {
    r.y += r.vy;
    if (r.y <= r.target) { explode(r.x, r.y); return false; }
    fw.fillStyle = '#fff';
    fw.fillRect(r.x, r.y, 2, 6);
    return true;
  });
  particles = particles.filter(p => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life -= 0.012;
    if (p.life <= 0) return false;
    fw.globalAlpha = p.life;
    fw.fillStyle = p.color;
    fw.beginPath(); fw.arc(p.x, p.y, 2.2, 0, Math.PI * 2); fw.fill();
    fw.globalAlpha = 1;
    return true;
  });
  requestAnimationFrame(drawFireworks);
}
drawFireworks();

// ---------- Gift open + typed letter ----------
let audioCtx = null, musicPlaying = false, musicNodes = [];

function playChime(freq, when, dur = 1.2) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(0.18, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, when + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(when);
  osc.stop(when + dur);
}

function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function startMusic() {
  if (musicPlaying) return;
  ensureAudio();
  musicPlaying = true;
  musicBtn.textContent = '🔊 Sound on';
  // simple looping Christmas-y melody (Jingle Bells-ish phrase)
  const notes = [392, 392, 440, 392, 523, 494, 440, 392, 440, 392, 330, 294, 262];
  const beat = 0.42;
  let t = audioCtx.currentTime + 0.1;
  const loop = () => {
    if (!musicPlaying) return;
    notes.forEach((n, i) => {
      playChime(n * (i % 2 ? 2 : 1) / 2, t + i * beat, 1.6);
    });
    t += notes.length * beat;
    musicNodes.push(setTimeout(loop, (notes.length * beat * 1000) - 50));
  };
  loop();
}

function stopMusic() {
  musicPlaying = false;
  musicNodes.forEach(clearTimeout);
  musicNodes = [];
  musicBtn.textContent = '🔇 Sound off';
}

musicBtn.addEventListener('click', () => {
  ensureAudio();
  musicPlaying ? stopMusic() : startMusic();
});
musicBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  musicBtn.click();
}, { passive: false });

function typeLetter() {
  letterBody.innerHTML = '<span class="cursor"></span>';
  let i = 0;
  const speed = 28;
  function step() {
    if (i < LETTER.length) {
      letterBody.innerHTML = LETTER.slice(0, i + 1).replace(/\n/g, '<br>') + '<span class="cursor"></span>';
      i++;
      setTimeout(step, LETTER[i - 1] === '\n' ? 350 : speed + Math.random() * 30);
    } else {
      letterBody.innerHTML = LETTER.replace(/\n/g, '<br>');
      startMusic();
    }
  }
  step();
}
window.typeLetter = typeLetter;

openBtn.addEventListener('click', () => {
  intro.classList.add('fade-out');
  // little gift burst
  for (let i = 0; i < 5; i++) {
    setTimeout(() => explode(W / 2 + (Math.random() - 0.5) * 300, H * 0.3 + Math.random() * 150), i * 120);
  }
  setTimeout(() => {
    intro.classList.add('hidden');
    letterScreen.classList.remove('hidden');
    musicBtn.hidden = false;
    typeLetter();
  }, 800);
});
openBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  openBtn.click();
}, { passive: false });

// ---------- Click tree lights for fun ----------
const bulbs = document.querySelectorAll('.bulb');
bulbs.forEach(bulb => {
  const handleTap = (e) => {
    e.preventDefault();
    ensureAudio();
    // Play a little sparkly chord
    const now = audioCtx.currentTime;
    playChime(523.25, now, 0.8);      // C5
    playChime(659.25, now + 0.08, 0.8); // E5
    playChime(783.99, now + 0.16, 1.0); // G5
    playChime(1046.50, now + 0.24, 1.2); // C6
    // Trigger a firework from the bulb
    const rect = bulb.getBoundingClientRect();
    explode(rect.left + rect.width / 2, rect.top + rect.height / 2);
  };
  bulb.addEventListener('click', handleTap);
  bulb.addEventListener('touchstart', handleTap, { passive: false });
});
