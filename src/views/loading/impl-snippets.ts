/** Loading 实现原理片段 */

export const codeDirective = `/*
 * v-loading 指令的三步：
 *  1. mounted：在元素上创建一个容器 div，把 loading 组件 render 进去
 *  2. updated：只重新 render（不重建 vnode 容器），保证状态更新稳定
 *  3. unmounted：render(null, container) 卸载 —— 这是官方的销毁姿势，
 *     不能只把 DOM remove 掉，否则组件实例与事件监听都会泄漏
 */
const vLoading: Directive = {
  mounted(el, binding) {
    const container = document.createElement('div')
    container.className = 'k-loading__container'
    el.appendChild(container)
    render(createVNode(KLoading, { modelValue: !!binding.value }), container)
    el.__loading = container
  },
  updated(el, binding) {
    if (el.__loading) render(createVNode(KLoading, { modelValue: !!binding.value }), el.__loading)
  },
  unmounted(el) {
    if (el.__loading) {
      render(null, el.__loading)     // 正确的销毁方式
      el.__loading = null
    }
  },
}`

export const codeContainer = `/* 为什么要额外包一层容器而不是直接挂到 el 上：
   指令只能拿到 DOM，而组件需要独立的渲染根；
   包一层 div 后，卸载时 render(null) 只影响这层，不会把宿主的原有内容也清掉 */

/* 另外一个细节：容器必须定位（absolute + inset: 0 + 父级 relative），
   否则 loading 的遮罩会撑开宿主元素的高度 */
`

export const codeSpinner = `/* 三种菊花用同一套结构，靠 class 切换动画：
 *   spinner —— 双弧咬合旋转
 *   circle  —— 圆点脉冲
 *   arc     —— 弧形粗细呼吸
 * 用 CSS 动画而不是 JS 逐帧，才能交给合成线程，滚动时不掉帧 */
<div class={[e('mask'), themeClass]}>
  <span class={e('spinner')} style={{ color: activeColor }}>
    <svg class={[e('spinner-svg'), 'is-rotating']}>…</svg>
  </span>
</div>`
