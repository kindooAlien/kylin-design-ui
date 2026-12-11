/**
 * Input 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/input/index.tsx 保持一致，组件改动时请同步这里。
 */

/** ① 受控输入：显示值由 props 派生，但输入后要手动写回 DOM */
export const codeControlled = `/** 显示值永远是「props 派生」的，不在组件里另存一份 state */
const displayValue = computed(() => {
  const v = String(currentValue.value ?? '')
  return props.formatter ? props.formatter(v) : v
})

/**
 * 关键：value 绑的是 displayValue，输入框却被用户改成了别的字符串。
 * 如果只 emit 不写回 DOM，在「规范化后与原始输入不一致」的场景（trim / 限长 /
 * formatter / 数字转换）下，Vue 会因为「新值 === 旧值」而不更新真实 DOM，
 * 于是输入框里留着的还是用户敲的原始内容。
 * 所以处理完必须把规范化结果手动写回去。
 */
function handleInput(e: Event) {
  const target = e.target as HTMLInputElement
  const parsed = syncValue(target.value)          // 规范化并 emit
  target.value = props.formatter ? props.formatter(parsed) : parsed
}`

/** ② 输入法：composition 三态 + 超时兜底 */
export const codeComposition = `const composing = ref(false)
let compositionTimer: ReturnType<typeof setTimeout> | null = null

function handleInput(e: Event) {
  if (composing.value) {
    /* 兜底：部分浏览器在中文输入法下输入单个 ASCII 字符后不触发 compositionend，
       这里用 1s 超时强制退出组合态，否则输入框会「卡死」不再响应 */
    if (!compositionTimer) {
      compositionTimer = setTimeout(() => {
        composing.value = false
        compositionTimer = null
        handleInput(e)
      }, 1000)
    }
    return
  }
  ...
}

function handleCompositionEnd(e: CompositionEvent) {
  composing.value = false
  const raw = target.value
    .normalize('NFKC')                       // 全角转半角（中文输入法常见）
    .replace(/[​-‍﻿]/g, '')   // 去掉零宽字符
    .trim()
  const parsed = syncValue(raw)
  target.value = props.formatter ? props.formatter(parsed) : parsed
}`

/** ③ formatter / parser：显示值与存储值分离 */
export const codeFormatter = `/* 两个方向、各管一头：
 *  formatter：存储值 → 显示值（如 13800138000 → 138 0013 8000）
 *  parser   ：用户输入 → 存储值（把空格、分隔符去掉）
 * 只做其中一半，就会出现「显示好看但 v-model 里带格式」或「存的是干净值但显示乱」 */
const displayValue = computed(() => {
  const v = String(currentValue.value ?? '')
  return props.formatter ? props.formatter(v) : v
})

function syncValue(raw: string) {
  let parsed = props.parser ? props.parser(raw) : raw
  ...
}`

/** ④ v-model 修饰符：trim / lazy / number 都是自己实现的 */
export const codeModifiers = `function handleInput(e: Event) {
  // .lazy：输入过程中不更新，交给 change
  if (props.modelModifiers?.lazy) return
  ...
}

function syncValue(raw: string) {
  let parsed = props.parser ? props.parser(raw) : raw
  if (props.trim || props.modelModifiers?.trim) parsed = parsed.trim()
  if (props.modelModifiers?.number) {
    const num = Number(parsed)
    if (!isNaN(num)) parsed = String(num)
  }
  currentValue.value = parsed      // → emit('update:modelValue')
  return parsed
}

function handleChange(e: Event) {
  // .lazy 模式下，真正的 update:modelValue 在这里发
  if (props.modelModifiers?.lazy) emit('update:modelValue', finalValue)
}`

/** ⑤ maxlength 双轨：原生属性与手动截断 */
export const codeMaxlength = `/**
 * 没有 formatter 时，直接把 maxlength 交给原生 input —— 原生限长能阻止输入，
 * 体验最好（不会先打进去再被删掉）。
 * 一旦有 formatter，显示值长度 ≠ 存储长度（比如加了分隔符），
 * 原生 maxlength 会按「显示长度」算，必须改为在数据层截断。
 */
const nativeMaxLength = !props.formatter && props.maxlength ? Number(props.maxlength) : undefined

function syncValue(raw: string) {
  ...
  if (safeMaxLen.value < Infinity) parsed = parsed.slice(0, safeMaxLen.value)
}`

/** ⑥ 密码显隐：切换后要还原光标 */
export const codePassword = `function togglePasswordVisibility(e: MouseEvent) {
  e.stopPropagation()
  e.preventDefault()
  const input = inputRef.value as HTMLInputElement | null
  /* type 从 password 切成 text 会让浏览器重置光标位置，
     先记下来，切换完成后在 nextTick 里还原，否则光标会跳到末尾 */
  const pos = input ? { start: input.selectionStart, end: input.selectionEnd } : null

  isPasswordVisible.value = !isPasswordVisible.value
  nextTick(() => {
    if (input && pos) {
      input.focus()
      input.setSelectionRange(pos.start, pos.end)
    }
  })
}`
