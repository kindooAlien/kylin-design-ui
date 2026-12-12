/** Switch 实现原理片段 */

export const codeControlled = `/* 受控组件：不持有状态，只 emit；
   是否选中完全由 modelValue 决定 */
function toggle() {
  if (props.disabled || props.loading) return
  emit('update:modelValue', !props.modelValue)
  emit('change', !props.modelValue)
}

/* 注意 disabled 与 loading 都要拦截：
   loading 表示「正在提交这次切换」，此时再点会发出两个互相矛盾的请求 */`

export const codeAria = `/* 视觉是自绘的圆点 + 轨道，但语义必须挂到 button 上：
   role="switch" + aria-checked，读屏器才知道这是开关以及当前状态 */
<button
  type="button"
  role="switch"
  aria-checked={props.modelValue ? 'true' : 'false'}
  disabled={props.disabled}
  onClick={toggle}
>
  <span class="k-switch__dot" />
</button>

/* 用原生 button 而不是 div：
   自带键盘可达（Tab / Enter / Space）与 disabled 语义，
   否则要自己补 tabindex + keydown + aria-disabled */`

export const codeSize = `/* 尺寸只影响三个数字：轨道宽、轨道高、圆点直径，
   全部走 CSS 变量，避免在 JS 里算样式 */
.k-switch {
  --k-switch-height: 20px;
  --k-switch-width: 40px;
  --k-switch-dot: 16px;

  &.k-switch--small { --k-switch-height: 16px; --k-switch-width: 32px; --k-switch-dot: 12px; }
  &.k-switch--large { --k-switch-height: 24px; --k-switch-width: 48px; --k-switch-dot: 20px; }
}`
