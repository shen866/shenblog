const wall = document.querySelector('[data-quote-wall]')
const canMove = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
let frame = 0

function resetDepth() {
  cancelAnimationFrame(frame)
  frame = 0
  wall.style.removeProperty('--wall-pan-x')
  wall.style.removeProperty('--wall-pan-y')
}

wall.addEventListener('pointermove', (event) => {
  if (!canMove.matches || event.pointerType !== 'mouse') return

  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    const bounds = wall.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width * 2 - 1
    const y = (event.clientY - bounds.top) / bounds.height * 2 - 1
    wall.style.setProperty('--wall-pan-x', x.toFixed(3))
    wall.style.setProperty('--wall-pan-y', y.toFixed(3))
  })
})

wall.addEventListener('pointerleave', resetDepth)
wall.addEventListener('pointercancel', resetDepth)
canMove.addEventListener('change', resetDepth)
