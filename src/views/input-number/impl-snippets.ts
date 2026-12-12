/**
 * InputNumber 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/input-number/index.tsx 保持一致。
 */

/** ① 浮点误差：为什么 toFixed 之前要先 toFixed(10) */
export const codeFloat = `/* JavaScript 的浮点误差：0.1 + 0.2 === 0.30000000000000004
   点两次「+」按钮本该得到 0.3，结果输入框里出现一长串小数 */
const floatFix = (n: number) => Number(n.toFixed(10))

/* 为什么是「先 toFixed(10) 再 toFixed(precision)」两步？
   直接 n.toFixed(2) 看似也行，但 1.005 这类值的二进制表示偏小，
   toFixed(2) 会得到 1.00 而不是期望的 1.01；
   先做一次 10 位截断把误差压到 1e-10 以内，再按 precision 四舍五入就稳定了 */
emitValue(clamp(floatFix(stepBase + dir * props.step)))

/* 注意 floatFix 只是"抹平机器误差"，不能替代业务精度：
   金额场景仍应使用整数分或 decimal 库，组件层只能保证不出 0.30000000000000004 */`

/** ② 钳制：min/max 与 precision 的先后顺序 */
export const codeClamp = `const clamp = (n: number) => {
  /* 顺序很重要：先夹到 [min, max]，再按 precision 取整。
     反过来的话，取整可能把值推出边界
     （比如 max = 1.999、precision = 2，先取整得到 2.00，再夹就变成 1.999） */
  let v = Math.min(Math.max(n, props.min), props.max)
  if (props.precision != null) v = Number(v.toFixed(props.precision))
  return v
}

/* 另一个易漏点：min/max 默认是 ±Infinity，
   Math.max(n, -Infinity) 不会出错，所以不需要额外判空 */`

/** ③ 步进基准：空值和非法值时从哪开始加 */
export const codeStepBase = `/* 用户可能先清空输入框（值为 null），这时按「+」应该从 min 开始，
   而不是 NaN —— stepBase 就是处理这个的 */
const stepBase = computed(() => {
  const v = Number(currentValue.value)
  if (Number.isNaN(v)) {
    /* 空值：有 min 就从 min 起，否则从 0 起 */
    return props.min !== -Infinity ? props.min : 0
  }
  return v
})

function stepBy(dir: 1 | -1) {
  emitValue(clamp(floatFix(stepBase.value + dir * props.step)))
}

/* 没有这一步时的典型现象：清空输入框后点「+」，值变成 NaN 或直接不响应 */`

/** ④ 显示与存储分离：输入框里是字符串 */
export const codeDisplay = `/* v-model 是 number，但输入框里必须是字符串（否则用户没法输入 "1." "-" 这种中间态） */
const displayValue = computed(() => {
  const n = currentValue.value
  if (n == null || n === '') return ''
  /* 有 precision 就按位补齐：5 → "5.00"，符合金额/重量的展示习惯 */
  return props.precision != null ? Number(n).toFixed(props.precision) : String(n)
})

/* 输入过程中不要立刻规范化，否则用户敲 "1." 会被立即改成 "1" 导致无法继续输入小数；
   规范化应该发生在 blur / 失焦 或者按 step 时 */`
