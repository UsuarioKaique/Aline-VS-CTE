/* =========================================================
   MAGALOG TRUCO BOARD — script.js
   Funcionalidades:
   - localStorage para persistência dos pontos
   - Contador regressivo até 22/06/2026
   - Animações de +1 (partículas flutuantes)
   - Tela de vitória com confetes ao atingir a data
   ========================================================= */

'use strict';

/* ──────────────────────────────────────────────
   CONFIG
────────────────────────────────────────────── */
const TARGET_DATE = new Date('2026-06-22T00:00:00');
const STORAGE_KEY_ALINE = 'magalog_truco_aline';
const STORAGE_KEY_CTE   = 'magalog_truco_cte';

/* ──────────────────────────────────────────────
   ESTADO
────────────────────────────────────────────── */
let scores = {
  aline: parseInt(localStorage.getItem(STORAGE_KEY_ALINE) || '0', 10),
  cte:   parseInt(localStorage.getItem(STORAGE_KEY_CTE)   || '0', 10),
};

let confettiAnimationId = null;
let confettiParticles   = [];
let countdownInterval   = null;

/* ──────────────────────────────────────────────
   INIT
────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderScores();
  checkVictoryCondition();
  startCountdown();
});

/* ──────────────────────────────────────────────
   PLACAR — RENDER
────────────────────────────────────────────── */
function renderScores() {
  setScoreEl('aline', scores.aline);
  setScoreEl('cte',   scores.cte);
}

function setScoreEl(side, value) {
  const el = document.getElementById('score-' + side);
  if (el) el.textContent = value;
}

/* ──────────────────────────────────────────────
   PLACAR — ADICIONAR / REMOVER PONTO
────────────────────────────────────────────── */
function addPoint(side) {
  if (document.body.classList.contains('is-victory')) return;

  scores[side]++;
  saveScore(side);
  renderScores();
  animateScoreNumber(side);
  animateCardFlash(side);
  spawnParticle(side, '+1');
}

function removePoint(side) {
  if (document.body.classList.contains('is-victory')) return;
  if (scores[side] <= 0) return;

  scores[side]--;
  saveScore(side);
  renderScores();
  animateScoreNumber(side);
}

function saveScore(side) {
  const key = side === 'aline' ? STORAGE_KEY_ALINE : STORAGE_KEY_CTE;
  localStorage.setItem(key, scores[side].toString());
}

/* ──────────────────────────────────────────────
   ANIMAÇÕES DE PONTUAÇÃO
────────────────────────────────────────────── */
function animateScoreNumber(side) {
  const el = document.getElementById('score-' + side);
  if (!el) return;
  el.classList.remove('bump');
  void el.offsetWidth; // reflow para reiniciar animação
  el.classList.add('bump');
  el.addEventListener('animationend', () => el.classList.remove('bump'), { once: true });
}

function animateCardFlash(side) {
  const card = document.getElementById('card-' + side);
  if (!card) return;
  card.classList.remove('scoring-flash');
  void card.offsetWidth;
  card.classList.add('scoring-flash');
  card.addEventListener('animationend', () => card.classList.remove('scoring-flash'), { once: true });

  // Ativa o brilho de fundo
  card.classList.add('pulse');
  setTimeout(() => card.classList.remove('pulse'), 600);
}

/* ──────────────────────────────────────────────
   PARTÍCULAS FLUTUANTES
────────────────────────────────────────────── */
function spawnParticle(side, text) {
  const host  = document.getElementById('particles-host');
  const card  = document.getElementById('card-' + side);
  if (!host || !card) return;

  const rect = card.getBoundingClientRect();

  // Gera até 3 partículas por clique com posições aleatórias no card
  const count = 3;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = i === 0 ? text : (Math.random() > 0.5 ? '🔥' : '⚠️');
      p.style.fontSize = i === 0 ? '2.4rem' : '1.5rem';

      const x = rect.left + Math.random() * rect.width;
      const y = rect.top + rect.height * 0.3 + Math.random() * (rect.height * 0.4);

      p.style.left = x + 'px';
      p.style.top  = y + 'px';

      host.appendChild(p);
      p.addEventListener('animationend', () => p.remove(), { once: true });
    }, i * 80);
  }
}

/* ──────────────────────────────────────────────
   CONTADOR REGRESSIVO
────────────────────────────────────────────── */
function startCountdown() {
  updateCountdown(); // chama imediatamente
  countdownInterval = setInterval(updateCountdown, 1000);
}

const prevValues = { days: null, hours: null, minutes: null, seconds: null };

function updateCountdown() {
  const now  = new Date();
  const diff = TARGET_DATE - now;

  if (diff <= 0) {
    // Chegar à data alvo: zera e dispara vitória (se ainda não foi disparada)
    ['days','hours','minutes','seconds'].forEach(u => {
      const el = document.getElementById('cd-' + u);
      if (el) el.textContent = '00';
    });
    clearInterval(countdownInterval);
    return;
  }

  const days    = Math.floor(diff / 86400000);
  const hours   = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000)  / 60000);
  const seconds = Math.floor((diff % 60000)    / 1000);

  const units = { days, hours, minutes, seconds };

  for (const [unit, val] of Object.entries(units)) {
    const el = document.getElementById('cd-' + unit);
    if (!el) continue;
    const padded = String(val).padStart(2, '0');
    if (prevValues[unit] !== padded) {
      el.textContent = padded;
      el.classList.remove('flip');
      void el.offsetWidth;
      el.classList.add('flip');
      prevValues[unit] = padded;
    }
  }
}

/* ──────────────────────────────────────────────
   LÓGICA DE VITÓRIA
────────────────────────────────────────────── */
function checkVictoryCondition() {
  const now = new Date();
  if (now >= TARGET_DATE) {
    triggerVictory();
  }
}

function triggerVictory() {
  document.body.classList.add('is-victory');

  // Preenche o placar na tela de vitória
  document.getElementById('v-score-aline').textContent = scores.aline;
  document.getElementById('v-score-cte').textContent   = scores.cte;
  document.getElementById('victory-judge-text').textContent = buildJudgeText();

  const victoryScreen = document.getElementById('victory-screen');
  victoryScreen.classList.remove('hidden');

  // Inicia confetes
  const canvas = document.getElementById('confetti-canvas');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  initConfetti(canvas);
}

function buildJudgeText() {
  const a = scores.aline;
  const c = scores.cte;
  if (a === 0 && c === 0) return '🏆 Placar limpo! Os dois seguraram a barra! Respeito! 👏';
  if (a === c)  return `Empatou! ${a} × ${c} — Ninguém ganhou, ninguém perdeu. 🤝`;
  if (a < c)   return `Aline segurou mais firme! ${a} × ${c} — CTE vacilou mais! 😅`;
  return `CTE foi mais disciplinado! ${c} × ${a} — Aline deu mais trabalho! 😂`;
}

/* ──────────────────────────────────────────────
   SISTEMA DE CONFETES (canvas puro)
────────────────────────────────────────────── */
const CONFETTI_COLORS = [
  '#FFD100', '#0083ca', '#E8002D', '#ffffff',
  '#5bc8ff', '#ffec6e', '#ff6b9d', '#a8edea',
];

const CONFETTI_SHAPES = ['rect', 'circle', 'triangle'];

function initConfetti(canvas) {
  const ctx = canvas.getContext('2d');
  confettiParticles = [];

  // Gera lote inicial
  for (let i = 0; i < 160; i++) {
    confettiParticles.push(makeConfettiParticle(canvas, true));
  }

  // Gera novos confetes continuamente por 8 segundos
  let spawnTime = 0;
  const spawnDuration = 8000;
  let lastTime = performance.now();

  function loop(now) {
    const dt = now - lastTime;
    lastTime = now;
    spawnTime += dt;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Adiciona novos confetes durante o período de spawn
    if (spawnTime < spawnDuration && Math.random() < 0.4) {
      confettiParticles.push(makeConfettiParticle(canvas, false));
    }

    confettiParticles = confettiParticles.filter(p => p.y < canvas.height + 50);

    for (const p of confettiParticles) {
      updateConfettiParticle(p, dt);
      drawConfettiParticle(ctx, p);
    }

    confettiAnimationId = requestAnimationFrame(loop);
  }

  confettiAnimationId = requestAnimationFrame(loop);
}

function makeConfettiParticle(canvas, scattered) {
  return {
    x:      Math.random() * canvas.width,
    y:      scattered ? Math.random() * canvas.height * -1 : -10,
    w:      6 + Math.random() * 10,
    h:      4 + Math.random() * 6,
    color:  CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    shape:  CONFETTI_SHAPES[Math.floor(Math.random() * CONFETTI_SHAPES.length)],
    vx:     (Math.random() - 0.5) * 3,
    vy:     2 + Math.random() * 4,
    rot:    Math.random() * Math.PI * 2,
    rotV:   (Math.random() - 0.5) * 0.15,
    opacity:0.7 + Math.random() * 0.3,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.05 + Math.random() * 0.05,
  };
}

function updateConfettiParticle(p, dt) {
  const scale = dt / 16;
  p.x      += p.vx * scale;
  p.y      += p.vy * scale;
  p.rot    += p.rotV * scale;
  p.wobble += p.wobbleSpeed * scale;
  p.vx     += Math.sin(p.wobble) * 0.05 * scale;
  p.vy     += 0.02 * scale; // gravidade leve
}

function drawConfettiParticle(ctx, p) {
  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.fillStyle = p.color;

  if (p.shape === 'rect') {
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
  } else if (p.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // triângulo
    ctx.beginPath();
    ctx.moveTo(0, -p.h);
    ctx.lineTo(p.w / 2, p.h / 2);
    ctx.lineTo(-p.w / 2, p.h / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/* ──────────────────────────────────────────────
   EXPÕE FUNÇÕES GLOBAIS PARA O HTML
────────────────────────────────────────────── */
window.addPoint    = addPoint;
window.removePoint = removePoint;