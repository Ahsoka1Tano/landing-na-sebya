const menu = document.querySelector('.menu')
const header = menu.closest('header')
menu.hidden = false
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
}
document.addEventListener('click', event => {
  setMenu(menu.contains(event.target) && menu.getAttribute('aria-expanded') === 'false')
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false)
})

const dialog = document.querySelector('dialog')
const controls = dialog.querySelector('.controls')
const original = dialog.querySelector('.original')
const picture = new Image()
original.append(picture)
let screens = []
let current = 0

function showScreen(index) {
  current = (index + screens.length) % screens.length
  const [src, caption] = screens[current]
  original.href = src
  picture.src = src
  picture.alt = caption
  dialog.querySelector('figcaption').textContent = caption
  controls.querySelector('span').textContent = (current + 1) + ' / ' + screens.length
  controls.hidden = screens.length === 1
}

for (const link of document.querySelectorAll('.preview, .extra')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !dialog.showModal) return
    event.preventDefault()
    const article = link.closest('article')
    const images = article.querySelectorAll('.preview img:not(.wordmark)')
    screens = Array.from(images, img => [img.src, img.alt])
    for (const extra of article.querySelectorAll('.extra')) {
      if (!screens.some(([src]) => src === extra.href)) screens.push([extra.href, extra.dataset.caption])
    }
    showScreen(screens.findIndex(([src]) => src === link.href))
    dialog.showModal()
  })
}
controls.firstElementChild.onclick = () => showScreen(current - 1)
controls.lastElementChild.onclick = () => showScreen(current + 1)
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') showScreen(current - 1)
  if (event.key === 'ArrowRight') showScreen(current + 1)
}
dialog.onclick = event => {
  if (event.target === dialog || event.target.tagName === 'FIGURE') dialog.close()
}

const canvas = document.querySelector('canvas')
const scene = canvas.parentElement
const hero = document.querySelector('.hero')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const pause = hero.querySelector('.particles')
const ctx = canvas.getContext('2d')
const cursor = { x: 0, y: 0, active: false, strength: 0 }
let points = []
let width, height, mobile, radius
let inView = false
let paused = false
let frame, lastTime = 0, time = 0

// Seed once per layout so the same dots travel through both waves without flicker.
function resizeField() {
  width = canvas.clientWidth
  height = canvas.clientHeight
  mobile = width < 768
  radius = Math.min(205, width * .23)
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = width * ratio
  canvas.height = height * ratio
  ctx.scale(ratio, ratio)
  points = []
  let seed = 134
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const count = Math.min(320, Math.ceil(width / 5))
  const rows = mobile ? 32 : 40
  for (let layer = 0; layer < 2; layer++) {
    for (let j = 0; j < rows; j++) {
      const t = (j + .5) / rows
      for (let i = 0; i < count; i++) {
        const x = (mobile ? -.1 : .26) + (i + random()) / count * (mobile ? 1.2 : .86)
        const phase = (x - (mobile ? .08 : .43)) * (mobile ? 6 : 10) + t * 2.2
        const wave = layer
          ? .64 + .14 * Math.sin(phase + .3) - .23 * t + .052 * Math.cos(phase * 2)
          : .58 + .17 * Math.cos(phase - 1.65) - .18 * t + .09 * Math.sin(phase * 1.7)
        const fade = mobile ? .9 : Math.min(1, Math.max(0, (x - .28) * 3.1))
        points.push({
          x: x * width, y: (wave - .37 * (x - .62) + (random() - .5) * .007) * height,
          phase: phase + layer * 2.1, size: (.7 + random() * 1.55) * (mobile ? .78 : 1),
          alpha: fade * Math.sin(t * Math.PI) * (.25 + random() * .72), layer
        })
      }
    }
  }
  for (let i = 0; i < Math.min(width * 2, 3000); i++) {
    const x = random()
    const y = random()
    points.push({ x: x * width, y: y * height, phase: random() * 12,
      alpha: random() * (mobile ? .8 : x) * Math.sin(y * Math.PI), size: .6 + 2.3 * random() ** 4, layer: 2 })
  }
  drawField()
}

function drawField() {
  ctx.clearRect(0, 0, width, height)
  const amplitude = Math.min(height * .058, 54)
  const reach = radius * radius
  const colors = ['#fa172c', '#ff4758', '#ff354a']
  let layer = -1
  for (const p of points) {
    if (p.layer !== layer) {
      layer = p.layer
      ctx.fillStyle = colors[layer]
    }
    const phase = p.phase + time * (layer === 1 ? .78 : -1)
    let x = p.x + amplitude * .53 * Math.cos(phase)
    let y = p.y + amplitude * (Math.sin(phase) + .32 * Math.sin(phase * 1.7 + p.x / width * 6))
    let intensity = 0
    if (cursor.strength > .001) {
      const dx = x - cursor.x
      const dy = y - cursor.y
      const distance = dx * dx + dy * dy
      if (distance < reach) {
        const r = Math.sqrt(distance / reach)
        intensity = cursor.strength * (1 - r) ** 2
        const force = intensity * .35 / (r + .012)
        x += (dx - dy * .45) * force
        y += (dy + dx * .45) * force
      }
    }
    ctx.globalAlpha = Math.min(1, p.alpha + intensity * .88)
    const size = p.size + intensity * 1.7
    ctx.fillRect(x, y, size, size)
  }
}

function tick(now) {
  frame = requestAnimationFrame(tick)
  const delta = Math.min(50, now - lastTime)
  if (delta < (mobile ? 31 : 15)) return
  lastTime = now
  time += delta * .001
  cursor.strength += (Number(cursor.active) - cursor.strength) * (1 - Math.exp(-delta / 120))
  drawField()
}

function syncField() {
  cancelAnimationFrame(frame)
  pause.hidden = !motion.matches
  if (!motion.matches) {
    release()
    time = cursor.strength = 0
    drawField()
  } else if (inView && !document.hidden && !paused) {
    lastTime = performance.now()
    frame = requestAnimationFrame(tick)
  }
}
function release() {
  cursor.active = false
  scene.style.removeProperty('--shift')
  scene.style.removeProperty('--lift')
}
function move(event) {
  if (!motion.matches || paused) return
  const bounds = canvas.getBoundingClientRect()
  cursor.x = (event.clientX - bounds.left) * width / bounds.width
  cursor.y = (event.clientY - bounds.top) * height / bounds.height
  cursor.active = true
  if (event.pointerType === 'mouse') {
    scene.style.setProperty('--shift', (cursor.x / width - .5) * 32 + 'px')
    scene.style.setProperty('--lift', (cursor.y / height - .5) * 22 + 'px')
  }
}
if (ctx) {
  new ResizeObserver(resizeField).observe(scene)
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (!inView) release()
    syncField()
  }).observe(scene)
  hero.addEventListener('pointermove', move)
  hero.addEventListener('pointerdown', move)
  hero.addEventListener('pointerleave', release)
  hero.addEventListener('pointercancel', release)
  document.addEventListener('visibilitychange', syncField)
  motion.addEventListener('change', syncField)
  pause.onclick = () => {
    paused = !paused
    pause.setAttribute('aria-label', paused ? 'Запустить частицы' : 'Остановить частицы')
    pause.querySelector('path').setAttribute('d', paused ? 'M6 4l13 8-13 8z' : 'M6 5h4v14H6zm8 0h4v14h-4z')
    release()
    syncField()
  }
}

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    entry.target.classList.add('visible')
    reveal.unobserve(entry.target)
  }
})
for (const item of document.querySelectorAll('.reveal')) reveal.observe(item)
