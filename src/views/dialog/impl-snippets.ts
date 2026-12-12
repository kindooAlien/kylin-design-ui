/** Dialog 实现原理片段 */

export const codeOverlay = `/* 遮罩 + 内容由 KOverlay 统一管理层级，业务不用自己算 z-index */
<KOverlay modelValue={visible.value} maskType={props.maskType} zIndex={props.overlayZIndex}>
  <div class="k-dialog" role="dialog" aria-modal="true">…</div>
</KOverlay>

/* aria-modal="true" 只是告诉读屏器「只读这一层」，
   它并不会真的阻止 Tab 跑到背景元素上 —— 那是焦点陷阱的活 */`

export const codeEscape = `function onKeydown(e: KeyboardEvent) {
  /* 与 Drawer 不同：Dialog 用「单实例 + 自己关」的朴素做法，
     没有全局栈。多层 Dialog 同时打开时，每层都会响应 ESC，
     会一次把叠着的弹窗全部关掉 —— 这是与 Drawer 的已知差异 */
  if (e.key === 'Escape' && props.closeOnPressEscape) close()
}`

export const codeOpenClose = `/* 打开：挂 window keydown + 渲染内容；关闭：移除监听
   注意要在 onBeforeUnmount 里也移除一次，
   否则「父组件 v-if 直接把弹窗干掉」时监听会残留 */
watch(() => props.modelValue, (v) => {
  if (v) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))`
