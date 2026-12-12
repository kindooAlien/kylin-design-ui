/** DatePicker 实现原理片段 */

export const codeType = `/* 同一个面板支撑五种选择粒度：date / week / month / year / quarter，
   通过 type 切换「渲染哪种子面板 + 输出什么格式」 */
const cellKey = (d: Dayjs) => {
  switch (props.type) {
    case 'month': return 'month'      // 年月为键
    case 'year': return 'year'
    case 'quarter': return 'quarter'
    default: return 'day'             // 按天
  }
}

/* 输出格式也随类型变：year → 2026；month → 2026-02；date → 常规 format。
   这层映射没有做成「一个 format 字符串搞定」，
   因为 week/quarter 的取值语义与 day 不同，硬套 format 会算错 */`

export const codeRange = `/* 范围选择渲染「两个月面板」，右面板 = 左面板 + 1 个月，两者联动：
   左面板翻月，右面板跟着走 */
const leftMonth = ref(...)
const rightMonth = ref(leftMonth.value.add(1, 'month'))

/* 不是所有类型都支持范围：周与季度暂不纳入（语义与 UI 都不好对齐） */
const isRangeTypeSupported = (t: string) => t === 'date' || t === 'month' || t === 'year'`

export const codeMultiple = `/* 多选：用 values 数组，且与 range 互斥；
   判重精度必须跟着类型走，否则「2026-02」会被当成和「2026-02-01」同一个 */
const same = (a: Dayjs, b: Dayjs) => {
  switch (props.type) {
    case 'month': return a.isSame(b, 'month')
    case 'year': return a.isSame(b, 'year')
    default: return a.isSame(b, 'day')
  }
}

/* 单选用 modelValue、多选用 values，两套字段互不干扰；
   混用会出现「多选时单选值还在」的脏状态 */`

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
