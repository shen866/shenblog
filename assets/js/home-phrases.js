const stage = document.querySelector('[data-home-phrases]')
const phrases = stage.querySelectorAll('[data-phrase]')
const typing = stage.querySelector('.journal-typing')
const output = typing.firstElementChild
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let current = 0
let typingTimer

function finishTyping() {
  clearInterval(typingTimer)
  typing.hidden = true
  stage.classList.remove('is-typing')
}

reducedMotion.addEventListener('change', finishTyping)

setInterval(() => {
  if (document.hidden || reducedMotion.matches) return

  finishTyping()
  phrases[current].classList.remove('is-current')
  phrases[current].setAttribute('aria-hidden', 'true')
  current = (current + 1) % phrases.length
  phrases[current].removeAttribute('aria-hidden')
  phrases[current].classList.add('is-current')

  const characters = [...phrases[current].textContent]
  let typed = 1
  output.textContent = characters[0]
  typing.hidden = false
  stage.classList.add('is-typing')

  typingTimer = setInterval(() => {
    if (typed === characters.length) {
      finishTyping()
      return
    }
    output.textContent += characters[typed++]
  }, 65)
}, 4000)
