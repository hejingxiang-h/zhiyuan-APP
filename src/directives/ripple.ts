/**
 * v-ripple — Material 涟漪动效指令
 *
 * 用法：
 *   <button v-ripple>点击我</button>
 *   <button v-ripple.light>浅色涟漪（深色按钮用）</button>
 *
 * 点击时从触点扩散一个半透明圆形涟漪。
 * 依赖 .ripple-container（CSS 中已定义 overflow:hidden）。
 */

import type { Directive } from 'vue'

function createRipple(event: MouseEvent, el: HTMLElement, light = false) {
  // 确保容器可以定位涟漪
  const position = getComputedStyle(el).position
  if (position === 'static') {
    el.style.position = 'relative'
  }
  el.style.overflow = 'hidden'

  const rect = el.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 2

  const ripple = document.createElement('span')
  ripple.className = 'ripple-effect' + (light ? ' ripple-effect--light' : '')
  ripple.style.width = ripple.style.height = `${size}px`
  ripple.style.left = `${event.clientX - rect.left - size / 2}px`
  ripple.style.top = `${event.clientY - rect.top - size / 2}px`

  el.appendChild(ripple)

  // 动画结束后清理 DOM
  ripple.addEventListener('animationend', () => {
    ripple.remove()
  })
}

export const vRipple: Directive = {
  mounted(el: HTMLElement, binding) {
    el.classList.add('ripple-container')

    const light = binding.arg === 'light' || binding.modifiers?.light

    const handler = (e: MouseEvent) => createRipple(e, el, light)
    ;(el as any).__rippleHandler = handler
    el.addEventListener('click', handler)
  },

  unmounted(el: HTMLElement) {
    const handler = (el as any).__rippleHandler
    if (handler) {
      el.removeEventListener('click', handler)
    }
  },
}
