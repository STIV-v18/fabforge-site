const canvas = document.querySelector('#printer');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const layerCount = 26;
const passTime = 390;
const cycle = layerCount * passTime + 2500;
const span = i => 42 + 14 * Math.sin(i / 5) - i * .36;

function box(x, y, w, h, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function draw(time) {
  const progress = Math.min(time / passTime, layerCount);
  const row = Math.min(Math.floor(progress), layerCount - 1);
  const fraction = progress - row;
  const direction = row % 2 ? -1 : 1;
  const start = 260 - direction * span(row);
  let x = start + direction * 2 * span(row) * fraction;
  let y = 287 - row * 3.6;
  ctx.clearRect(0, 0, 520, 400);
  box(99, 52, 16, 271, 6, '#443857');
  box(405, 52, 16, 271, 6, '#443857');
  box(92, 48, 336, 17, 7, '#302940');
  box(95, 308, 330, 26, 10, '#302940');
  box(122, 290, 276, 11, 5, '#817497');
  box(141, 301, 12, 9, 3, '#544762');
  box(366, 301, 12, 9, 3, '#544762');
  for (let i = 0; i <= row; i++) {
    const half = span(i);
    const width = 2 * half * (i === row ? fraction : 1);
    const left = i % 2 ? 260 + half - width : 260 - half;
    if (width > 0) box(left, 287 - i * 3.6, width, 3.9, 1.6, i % 2 ? '#8557dc' : '#6a42bb');
  }
  if (progress === layerCount) {
    const park = Math.min(1, (time - layerCount * passTime) / 650);
    y -= 18 * park;
    x += (359 - x) * park;
  }
  box(103, y - 41, 312, 8, 3, '#948aab');
  box(x - 19, y - 53, 38, 38, 8, '#342a49');
  box(x - 11, y - 46, 22, 6, 3, '#ac99de');
  box(x - 8, y - 19, 16, 10, 2, '#776688');
  ctx.fillStyle = '#c38637';
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 10);
  ctx.lineTo(x + 7, y - 10);
  ctx.lineTo(x, y);
  ctx.fill();
}

let frame;
let elapsed = 0;
let previous;
function tick(now) {
  if (previous !== undefined) elapsed += now - previous;
  previous = now;
  draw(elapsed % cycle);
  frame = requestAnimationFrame(tick);
}
function refresh() {
  cancelAnimationFrame(frame);
  previous = undefined;
  if (reduced.matches) draw(cycle - 1);
  else if (!document.hidden && !canvas.hidden) frame = requestAnimationFrame(tick);
}
new ResizeObserver(() => {
  const scale = canvas.clientWidth * devicePixelRatio / 520;
  canvas.width = Math.max(1, Math.round(520 * scale));
  canvas.height = Math.max(1, Math.round(400 * scale));
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  draw(reduced.matches ? cycle - 1 : elapsed % cycle);
}).observe(canvas);
reduced.addEventListener('change', refresh);
document.addEventListener('visibilitychange', refresh);
const sceneButtons = document.querySelectorAll('.scene-switch button');
sceneButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    canvas.hidden = index === 1;
    document.querySelector('.layer-stack').hidden = index === 0;
    sceneButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    refresh();
  });
});
refresh();

// Production process previews in the service cards.
document.querySelectorAll('.card').forEach((card, index) => {
  const visual = document.createElement('div');
  visual.className = 'machine inline-machine';
  const kind = ['printer', 'cnc', 'laser'][index];
  const label = ['3D-принтер', 'ЧПУ-фрезер', 'Лазерный станок'][index];
  visual.innerHTML = `<div class="machine-top"><span>${label}</span><button type="button" aria-pressed="false">Пауза</button></div><canvas width="1000" height="560" data-kind="${kind}" role="img" aria-label="Анимация работы: ${label}"></canvas><div class="caption"><span>Рабочий цикл</span></div>`;
  card.prepend(visual);
  const pageLink = document.createElement('a');
  pageLink.href = ['printing.html', 'cnc.html', 'laser.html'][index];
  pageLink.className = 'service-link';
  pageLink.textContent = 'Подробнее об услуге';
  card.appendChild(pageLink);
});
const machinesScript = document.createElement('script');
machinesScript.src = 'machines.js';
document.body.appendChild(machinesScript);
