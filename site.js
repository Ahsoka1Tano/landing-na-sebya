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

// Each ribbon is drawn once at display size. Only the layers move during scrolling.
const canvas = document.querySelector('canvas')
const scene = canvas.parentElement
function drawField() {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = w * ratio
  canvas.height = h * ratio
  ctx.scale(ratio, ratio)
  const mobile = w < 768
  let seed = 134
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const start = mobile ? -.12 : .21
  const count = Math.ceil(w / 3.6)
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer ? '#ff5764' : '#f01629'
    for (let j = 0; j < 81; j++) {
      const t = j / 80
      const spread = Math.sin(t * Math.PI)
      for (let i = 0; i < count; i++) {
        const x = start + (i + t * 9) / count * (1.13 - start)
        const phase = (x - (mobile ? .08 : .43)) * (mobile ? 6 : 10) + t * 2.2
        const wave = layer
          ? .64 + .14 * Math.sin(phase + .3) - .23 * t + .052 * Math.cos(phase * 2)
          : .58 + .17 * Math.cos(phase - 1.65) - .18 * t + .09 * Math.sin(phase * 1.7)
        const y = wave - .37 * (x - .62) + (random() - .5) * .004
        const fade = mobile ? .84 : Math.max(0, Math.min(1, (x - .28) * 3.1))
        ctx.globalAlpha = fade * spread * (.18 + random() * .8) * (layer ? .72 : 1)
        const size = (.45 + random() * 1.3) * (mobile ? .82 : 1)
        ctx.fillRect(x * w, y * h, size, size)
      }
    }
  }
  for (let i = 0; i < w * 4; i++) {
    const x = random()
    const y = random()
    const size = .4 + 2.1 * random() ** 5
    ctx.globalAlpha = random() * (mobile ? .83 : Math.max(0, x - .26)) * Math.sin(y * Math.PI)
    ctx.fillStyle = i % 8 ? '#ff293e' : '#fff'
    ctx.fillRect(x * w, y * h, size, size)
  }
}
new ResizeObserver(drawField).observe(scene)

const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const desktop = matchMedia('(min-width: 768px) and (pointer: fine)')
const hero = document.querySelector('.hero')
function move(event) {
  if (!motion.matches || !desktop.matches) return
  scene.style.setProperty('--shift', (event.clientX / innerWidth - .5) * 32 + 'px')
  scene.style.setProperty('--lift', (event.clientY / innerHeight - .5) * 22 + 'px')
}
hero.addEventListener('pointermove', move)
hero.addEventListener('pointerleave', () => {
  scene.style.removeProperty('--shift')
  scene.style.removeProperty('--lift')
})

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    entry.target.classList.add('visible')
    reveal.unobserve(entry.target)
  }
})
for (const item of document.querySelectorAll('.reveal')) reveal.observe(item)
