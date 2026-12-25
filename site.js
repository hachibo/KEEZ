const root = document.documentElement;
const video = document.querySelector('video');
const motion = document.querySelector('.motion');
const scene = document.querySelector('.scene');
const drift = document.querySelector('.drift');
const portrait = document.querySelector('.portrait');
const tilt = document.querySelector('.tilt');
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const dialog = document.querySelector('dialog');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const panels = {
  about: ['Обо мне', 'Я keez. Связаться со мной можно в Telegram или ВКонтакте.'],
  projects: ['Проекты', 'Здесь появятся мои работы.'],
  services: ['Услуги', 'Напиши мне, чтобы обсудить задачу и сроки.'],
  reviews: ['Отзывы', 'Ссылки на отзывы появятся здесь.']
};

document.querySelector('.enter').addEventListener('click', () => {
  root.classList.remove('intro');
  document.querySelector('main').focus({ preventScroll: true });
});

dialog.append(document.querySelector('.socials').cloneNode(true));

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
for (const button of nav.querySelectorAll('button')) {
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    const [title, description] = panels[button.dataset.panel];
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('p').textContent = description;
    if (nav.classList.contains('open')) menu.focus();
    dialog.showModal();
  });
}
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

// Нечётные элементы остаются на узких экранах.
const lanes = [6, 27, 86, 69, 17, 74, 92, 23, 9, 79, 81, 32, 13, 64, 89, 20];
for (const [i, left] of lanes.entries()) {
  const sign = document.createElement('b');
  const depth = (i * 7) % 5;
  sign.textContent = '$';
  sign.style.left = left + '%';
  sign.style.fontSize = 'clamp(' + (16 + depth * 3) + 'px, ' + (1.25 + depth * .62) + 'vw, 58px)';
  sign.style.filter = 'blur(' + [1.4, .45, 0, .6, 2.4][depth] + 'px)';
  sign.style.setProperty('--alpha', [.25, .48, .54, .38, .32][depth]);
  sign.style.setProperty('--time', (33 - depth * 4) + 's');
  sign.style.setProperty('--offset', -(33 - depth * 4) * ((i * .382 + .16) % 1) + 's');
  sign.style.setProperty('--side', (i % 3 ? -3 : 3) + 'vw');
  drift.append(sign);
}

function resetTilt() {
  tilt.style.transform = '';
}
function setPaused(paused) {
  root.classList.toggle('paused', paused);
  motion.title = paused ? 'Включить анимацию' : 'Остановить анимацию';
  motion.setAttribute('aria-label', motion.title);
  if (paused) {
    video.pause();
    resetTilt();
    scene.removeAttribute('style');
  } else {
    video.play().catch(() => {
      // При блокировке автовоспроизведения остаётся кадр леса.
      if (video.paused && !video.error) setPaused(true);
    });
  }
}
video.muted = true;
video.playbackRate = .78;
video.addEventListener('timeupdate', () => {
  if (Number.isFinite(video.duration)) {
    video.style.opacity = Math.min(1, Math.max(0, (video.duration - video.currentTime) / 1.1));
  }
});
motion.addEventListener('click', () => setPaused(!root.classList.contains('paused')));
reduced.addEventListener('change', () => setPaused(reduced.matches));
setPaused(reduced.matches);

let lastDotTime = -Infinity;
function drawTrail(event) {
  if (dialog.open || event.timeStamp - lastDotTime < 16) return;
  lastDotTime = event.timeStamp;
  const dot = document.createElement('i');
  dot.className = 'trail-dot';
  dot.setAttribute('aria-hidden', 'true');
  dot.style.left = event.clientX + 'px';
  dot.style.top = event.clientY + 'px';
  dot.addEventListener('animationend', () => dot.remove(), { once: true });
  document.body.append(dot);
}

document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || root.classList.contains('paused')) return;
  drawTrail(event);
  scene.style.setProperty('--x', (event.clientX / innerWidth - .5) * 12 + 'px');
  scene.style.setProperty('--y', (event.clientY / innerHeight - .5) * 10 + 'px');
}, { passive: true });
portrait.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || root.classList.contains('paused')) return;
  const box = portrait.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - .5;
  const y = (event.clientY - box.top) / box.height - .5;
  tilt.style.transform = 'rotateX(' + (-y * 19) + 'deg) rotateY(' + (x * 19) + 'deg)';
});
portrait.addEventListener('pointerleave', resetTilt);
window.addEventListener('blur', resetTilt);
