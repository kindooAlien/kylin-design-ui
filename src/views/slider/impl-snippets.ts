/**
 * Slider 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/slider/index.tsx 保持一致。
 */

/** ① 对齐算法：为什么是 (n - min) / step 而不是 n / step */
export const codeAlign = `/* 按 step 吸附到刻度上 */
const alignValue = (n: number) => {
  const step = props.step > 0 ? props.step : 1   // 防御：step 不能为 0
  /* 关键：先减去 min 再取整，最后加回 min。
     如果直接 Math.round(n / step) * step，
     当 min 不是 step 的整数倍时（比如 min=5、step=10），
     吸附结果会落在 0、10、20… 上，全都跑出合法区间 */
  const snapped = props.min + Math.round((n - props.min) / step) * step
  return snapped
}

/* 例：min=5、step=10、当前 12 → (12-5)/10 = 0.7 → round → 1 → 5 + 10 = 15 ✓ */`

/** ② 归一化：外部值进来要过四道关 */
export const codeNormalize = `/* 外部传进来的值不可信，必须按顺序处理：
   1. Number(x) 转换（可能是字符串，或非法值 → 用 || min 兜底）
   2. 钳制到 [min, max]
   3. 按 step 对齐
   4. range 模式下保持升序，且至少两个节点
*/
const normalize = (v) =>
  alignValue(Math.min(Math.max(Number(x) || props.min, props.min), props.max))

/* 顺序不能反：先对齐再钳制，可能把值顶到 max 之外（对齐会把值往上/往下推） */`

/** ③ 双滑块：不能交叉 */
export const codeRange = `/* range 模式有两个节点，拖动任一节点都要限制在「邻居」之间 */
const idx = activeIndex.value
const prev = idx > 0 ? inner.value[idx - 1] : props.min
const next = idx < inner.value.length - 1 ? inner.value[idx + 1] : props.max

/* 左滑块不能超过右滑块、右滑块不能小于左滑块 —— 
   少了这层限制，两个把手会交叉，后续所有百分比计算都会错乱 */
v = Math.min(Math.max(v, prev), next)

/* 注意不要用「交换」策略（把两个值对调）：拖动时把手会突然跳位，体验很差；
   应该直接夹住，让把手停在邻居位置 */`

/** ④ dots 刻度点：1e-9 容差 */
export const codeDots = `/* 按 step 铺满轨道生成刻度点 */
const list = []
for (let v = props.min; v <= props.max + 1e-9; v += props.step) list.push(v)

/* 为什么是 max + 1e-9 而不是 max？
   浮点累加会让最后一次比较失败：min=0、step=0.1、max=1 时，
   v 累加到 0.9999999999999999 < 1，最后一个点就丢了 */
/* 这也是「用浮点做步进」的通病：所有 for 循环的边界比较都该带一个小容差，
   或者干脆用整数索引循环再乘 step */`

/** ⑤ 位置换算：百分比是唯一布局依据 */
export const codePercent = `/* 轨道上任何位置都由百分比表达，样式层用 left/width 消费 */
const toPercent = (v: number) =>
  ((v - props.min) / (props.max - props.min)) * 100

/* 点击轨道定位：先由坐标反算百分比，再换算成值、对齐、钳制
   —— 顺序与 normalize 一致，否则会出现「点这里却跳到别处」 */
const fromClientX = (clientX: number) => {
  const rect = trackRef.value!.getBoundingClientRect()
  const ratio = (clientX - rect.left) / rect.width
  return alignValue(props.min + ratio * (props.max - props.min))
}`
