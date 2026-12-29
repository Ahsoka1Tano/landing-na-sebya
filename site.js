const menu = document.querySelector('.menu')

menu.hidden = false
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

menu.closest('header').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false)
})

const ribbon = document.querySelector('.ribbon')
const track = ribbon.querySelector('.track')
const pause = ribbon.querySelector('button')

// The source links include each brand, name and destination, even without JS.
const repeat = track.cloneNode(true)
repeat.classList.add('repeat')
repeat.setAttribute('aria-hidden', 'true')
for (const link of repeat.children) link.tabIndex = -1
track.after(repeat)
ribbon.classList.add('running')
pause.hidden = false

track.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) {
    event.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
  }
})

new IntersectionObserver(([entry]) => {
  ribbon.classList.toggle('idle', !entry.isIntersecting)
}).observe(ribbon)

pause.addEventListener('click', () => {
  const stopped = ribbon.classList.toggle('paused')
  pause.setAttribute('aria-label', stopped ? 'Запустить строку проектов' : 'Приостановить строку проектов')
  pause.querySelector('path').setAttribute('d', stopped ? 'M6 3l14 9-14 9z' : 'M6 4h4v16H6zm8 0h4v16h-4z')
})
