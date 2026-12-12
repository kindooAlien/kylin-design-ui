/**
 * DatePickerPane（日期面板）「实现原理」页展示的关键代码片段。
 * 与 src/components/date-picker/index.tsx 保持一致。
 */

/** ① 核心算法：42 格网格 + 月首补位 */
export const codeGrid = `/* 日期面板永远是固定 6 行 × 7 列 = 42 格：
   固定行数的好处是「切换月份时面板高度不跳动」，用户不会看到日历忽高忽低 */
const first = month.startOf('month')

/* 关键的一步：算出这个月 1 号是星期几，前面要补几个空位。
   dayjs 的 day() 周日 = 0，所以 (first.day() + 7) % 7 得到的就是
   「本月 1 号在第几列」；下标 0 对应周日开始的日历 */
const pad = (first.day() + 7) % 7

const cells: (Dayjs | null)[] = []
/* 前面补上个月的尾巴 */
for (let i = pad; i > 0; i--) cells.push(first.subtract(i, 'day'))

/* 本月日期 */
const daysInMonth = month.daysInMonth()
for (let d = 1; d <= daysInMonth; d++) cells.push(first.date(d))

/* 后面补下个月的头，凑满 42 格；实在不够（理论上不会）就补 null */
while (cells.length < 42) cells.push(first.add(cells.length - pad, 'day'))`

/** ② 跨月格子：显示但不属于本月 */
export const codeOutside = `/* 42 格里必然有「上个月/下个月」的日期。
   它们要显示（保证网格连续），但必须打标记，
   否则用户点一下会莫名其妙跳到别的月份 */
const isOutside = (d: Dayjs) => !d.isSame(month, 'month')

<span class={[e('cell'), isOutside(d) && 'is-outside']}>{d.date()}</span>

/* 视觉上把跨月日期调淡（is-outside 降透明度），
   点击仍然生效 —— 这是符合直觉的：点了就切到那个月的那天 */`

/** ③ 格子状态的优先级 */
export const codeCellState = `/* 一个格子可能同时是「今天 + 选中 + 跨月 + 禁用」，
   样式必须定好优先级，否则会出现「选中了但看起来没选中」 */
const cellClass = (d: Dayjs) => ({
  'is-outside': isOutside(d),                    // 最低：跨月
  'is-today': d.isSame(today, 'day'),            // 今天
  'is-selected': isSelected(d),                  // 选中（最高视觉权重）
  'is-disabled': isDisabled(d),                  // 禁用（同时要拦住 click）
})

/* 顺序上 is-disabled 与 is-selected 会同时出现（禁用区间里的历史选中），
   CSS 里要让 is-disabled 的样式覆盖 is-selected，否则用户会以为还能点 */`

/** ④ 设计模式：viewMonth 与选中值分离 */
export const codeViewMonth = `/* 「当前看到哪个月」和「选中了哪一天」是两份状态：
   翻月不应该改变选中值，选中也不应该强制翻月（除非需要） */
const viewMonth = ref(selected.value.startOf('month'))
watch(viewMonth, (m) => emit('update:viewMonth', m.startOf('month')))

/* viewMonth 也支持受控（外部传入），这样父组件可以控制「打开时显示哪个月」，
   比如「生日选择器默认显示 2000 年」 */

/* 这是「视图状态 vs 数据状态」的分离模式：
   混成一个状态时，翻月会把选中值清掉，或者选中会强制跳月，体验很怪 */`

/** 边界反转（flip）：判断依据与算法 —— 与 src/components/popper/index.tsx 一致 */
export const codeFlip = `/* 1. 先量出四个方向各自还能放多少 */
const space = {
  top: rect.top,                // 触发器上方到视口顶
  bottom: vh - rect.bottom,     // 触发器下方到视口底
  left: rect.left,
  right: vw - rect.right,
}

/* 2. 面板要占多少：面板尺寸 + 与触发器的间距 + 安全边距 */
const need = ph + gap + margin

/* 3. 三个分支的决策（flip 的核心） */
const pickDirection = (a, b) => {
  if (!placement.startsWith(a) && !placement.startsWith(b)) return
  const current  = placement.startsWith(a) ? a : b
  const opposite = current === a ? b : a
  const curSpace = space[current]
  const oppSpace = space[opposite]

  if (curSpace < need && oppSpace >= need) {
    // 分支 1：当前不够、对侧够 → 翻
    placement = placement.replace(current, opposite)
  } else if (curSpace < need && oppSpace > curSpace) {
    // 分支 2：两边都不够，但对侧更宽敞 → 翻到更宽敞的一侧
    placement = placement.replace(current, opposite)
  }
  // 分支 3：两边都够 → 保持不动（防抖关键）
}

pickDirection('bottom', 'top')
pickDirection('left', 'right')

/* 4. 翻转只改方向，不改对齐变体：
   bottom-start 翻成 top-start 而不是 top，否则面板会横向跳位 */`

/** 翻转之后仍可能放不下：靠边界夹取兜底 */
export const codeClamp = `/* flip 解决「方向」，clamp 解决「位置」，两者必须配合：
   只翻转不夹取，极窄屏下面板依然溢出视口 */
if (left < margin) left = margin
else if (left + pw > vw - margin) left = vw - margin - pw

/* 夹取会让面板偏离触发器中心，此时箭头要单独偏移补偿，
   保证「箭头仍然指着触发器」 */`
