const menu = document.querySelector('.menu')

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? 'Закрыть' : 'Меню'
}

document.addEventListener('click', event => {
  if (menu.contains(event.target)) setMenu(menu.getAttribute('aria-expanded') === 'false')
  else if (menu.getAttribute('aria-expanded') === 'true') setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})

const ribbon = document.querySelector('.ribbon')
const track = ribbon.querySelector('.track')
const pause = ribbon.querySelector('button')

for (const project of document.querySelectorAll('article')) {
  const title = project.querySelector('h3')
  const link = document.createElement('a')
  link.textContent = title.textContent || title.querySelector('img').alt
  link.href = '#' + project.id
  link.append(document.querySelector('.contact svg').cloneNode(true))
  track.append(link)
}

// Repeat whole groups so the halfway point is always a seamless cut.
const group = Array.from(track.children)
for (let i = 1; i < 4; i++) {
  for (const link of group) {
    const copy = link.cloneNode(true)
    copy.className = 'repeat'
    copy.tabIndex = -1
    copy.setAttribute('aria-hidden', 'true')
    track.append(copy)
  }
}

track.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) {
    event.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
  }
})

ribbon.hidden = false
pause.addEventListener('click', () => {
  const stopped = ribbon.classList.toggle('paused')
  pause.setAttribute('aria-label', stopped ? 'Запустить строку проектов' : 'Приостановить строку проектов')
  pause.querySelector('path').setAttribute('d', stopped ? 'M6 3l14 9-14 9z' : 'M6 4h4v16H6zm8 0h4v16h-4z')
})
