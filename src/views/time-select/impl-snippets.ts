/**
 * TimeSelect 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/time-select/index.tsx 保持一致。
 */

/** ① 核心算法：时间字符串 → 分钟数，再按步进枚举 */
export const codeMinutes = `/* 关键思路：把 "HH:mm" 转成「当天第几分钟」的整数再运算。
   直接对字符串做加法会跨小时出错（09:40 + 30min ≠ 09:70），
   统一量纲之后一切都变成整数加减 */
const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return -1
  return h * 60 + m
}

const options = computed(() => {
  const startM = toMinutes(props.start)   // 09:00 → 540
  const endM = toMinutes(props.end)       // 18:00 → 1080
  const stepM = toMinutes(props.step)     // 00:30 → 30

  /* 用 for 循环从 start 步进到 end，再把分钟数格式化回 "HH:mm" */
  const list = []
  for (let t = startM; t <= endM; t += stepM) list.push(toTime(t))
  return list
})`

/** ② 边界与防御：非法参数必须提前拦住 */
export const codeGuard = `if (startM < 0 || endM < 0 || stepM <= 0 || startM > endM) return []

/* 这四个判断缺一不可，尤其是 stepM <= 0：
   如果 step 传成 "00:00"，for 循环的 t 永远不增长 —— 直接死循环卡死页面。
   这类「参数非法导致死循环」是时间类组件最危险的坑，
   必须在进入循环之前拦掉，而不是循环里加计数兜底。 */

/* 是否包含终点单独一个开关（includeEndTime）：
   09:00-18:00 每隔 30 分钟，到不到 18:00 是业务语义差异，
   默认不含结束时（limit = endM - 1），避免出现「下班时间点」。 */`

/** ③ 置灰而不是过滤：minTime / maxTime */
export const codeDisabled = `/* 超出 minTime / maxTime 的选项保留在列表里但禁用，
   而不是从列表里删掉 ——
   过滤掉会让用户困惑「为什么 10:00 之后跳到 14:00」，
   保留 + 置灰能传达「这些时间存在但你不能选」 */
const isDisabled = (t: number) =>
  (props.minTime && t < toMinutes(props.minTime)) ||
  (props.maxTime && t > toMinutes(props.maxTime))

/* 复用 KSelect 渲染候选列表，本组件只负责「生成候选 + 禁用判定」 */`

/** ④ 格式化：补零还原成展示串 */
export const codeFormat = `const toTime = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return \`\${pad(h)}:\${pad(m)}\`
}

/* 整数 → 展示串必须补零：9:0 要变成 09:00。
   这个函数是 toMinutes 的逆运算，两者必须严格互逆，
   否则「生成的选项」与「回显的值」会对不上。 */`
