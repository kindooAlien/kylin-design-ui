/**
 * Progress 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/progress/index.tsx 保持一致。
 */

/** ① 环形几何：半径为什么要减 strokeWidth */
export const codeGeometry = `/* 环宽是"沿半径方向"占用的宽度，所以半径要减掉 strokeWidth 的一半再乘 2 ——
   否则描边会溢出到 svg 视口外，被裁掉一部分 */
const radius = (props.width - props.strokeWidth) / 2

/* 周长决定"整圈"对应多长的虚线 */
const circumference = 2 * Math.PI * radius

/* dashboard 只画 3/4 圈（缺口在下方），circle 画整圈 */
const trackArc = props.type === 'dashboard' ? circumference * 0.75 : circumference

/* 进度弧长 = 轨道弧长 × 百分比 —— 这一步把"百分比"翻译成"虚线段长度" */
const progressArc = trackArc * (pct / 100)

/* 渲染时用 stroke-dasharray = 弧长 + 剩余空白，stroke-dashoffset 控制起点偏移，
   这样进度条只需改一个数值，不用重算路径 */`

/** ② 起始角度：circle 与 dashboard 的差异 */
export const codeAngle = `/* circle：从正上方开始（-90°），顺时针画；
   dashboard：从左下 135° 开始，顺时针画 3/4 圈，缺口朝下 —— 这是仪表盘的视觉习惯 */
const startAngle = props.type === 'dashboard' ? 135 : -90

/* 角度 → 坐标要自己做三角换算（SVG 没有"从某个角度开始画弧"的直接参数）：
   x = cx + r * cos(rad), y = cy + r * sin(rad) */
const pointAt = (deg: number) => {
  const rad = (deg * Math.PI) / 180
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) }
}

/* 这也是为什么"进度条不转过 100%"的细节很重要：
   超过 100% 时弧长会大于周长，描边自己叠一圈，看起来像已经满了 ——
   所以 pct 必须先 clamp 到 [0, 100] */`

/** ③ 渐变陷阱：CSS 渐变对 SVG stroke 无效 */
export const codeGradient = `/* 直线进度用 CSS 渐变就能搞定，但 SVG 的 stroke 不认 CSS 渐变串，
   必须生成 <linearGradient> 再用 url(#id) 引用 */
const circleStroke = gradientStops
  ? \`url(#\${gradId})\`          // SVG 引用
  : barColor                     // 纯色直接给 stroke

<defs>
  <linearGradient id={gradId} x1="100%" y1="0%" x2="0%" y2="100%">
    {gradientStops.map(([p, c]) => <stop offset={\`\${p}%\`} stop-color={c} />)}
  </linearGradient>
</defs>

/* 这里踩过的坑：直接把 background-image 的渐变串赋给 stroke，
   浏览器静默失效（不报错、就是不变色），排查成本很高 */`

/** ④ indeterminate：条是"动画"，数字也要跟着动 */
export const codeIndeterminate = `/* 不确定态下，条的宽度恒为 100%、靠 CSS 动画循环滑动，
   此时根本没有"真实百分比"可言。
   如果数字钉死在 0%，视觉上会非常违和（条在跑、数字不动） */

/* 解法：用一个与动画同周期的定时器，让数字 0 → 99 循环递增 */
const flowPct = ref(0)
let flowTimer = null

watch(() => props.indeterminate, (on) => {
  if (!on) { clearInterval(flowTimer); return }
  const period = props.duration * 1000
  const started = Date.now()
  flowTimer = setInterval(() => {
    const ratio = ((Date.now() - started) % period) / period
    flowPct.value = Math.min(99, Math.floor(ratio * 100))   // 封顶 99，不显示 100%
  }, 100)
}, { immediate: true })

onBeforeUnmount(() => clearInterval(flowTimer))

/* 封顶 99 是有意的：显示 100% 会让人以为已经完成 */`
