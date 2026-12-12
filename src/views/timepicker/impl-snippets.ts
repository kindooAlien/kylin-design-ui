/**
 * TimePicker 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/time-picker/index.tsx 保持一致。
 */

/** ① 列数由 format 推导（正则探测，而不是额外开关） */
export const codeFormat = `/* 列有几列不是独立配置，而是从 format 里「读」出来的：
   写了 s 才有秒列，写了 m 才有分列 */
const hasSecond = computed(() => /s/i.test(props.format))
const hasMinute = computed(() => /m/i.test(props.format))

/* 好处：HH:mm:ss / HH:mm / HH 三种展示天然对应三列 / 两列 / 一列，
   不会出现「format 里没有秒，但面板还让你选秒」这种不一致 */

/* 最后一列也由 format 决定：有秒则选完秒关闭，否则选完分，再否则选完时 */`

/** ② 核心算法：滚动位置 ↔ 索引的互转 */
export const codeScrollMath = `/* 固定项高：必须与 scss 里 .k-time-picker__item 的 height 一模一样，
   这是「滚动位置」和「第几项」之间唯一的换算基准 */
const ITEM_HEIGHT = 32

/* 定位：把第 N 项滚到顶 → N 项 × 项高 */
const scrollToSelected = () => {
  nextTick(() => {
    hourScrollRef.value?.scrollTo?.(draftHour.value * ITEM_HEIGHT)
    minuteScrollRef.value?.scrollTo?.(draftMinute.value * ITEM_HEIGHT)
  })
}

/* 反推：滚动位置 → 当前项。两个关键细节：
   ① 用 Math.round 而不是 Math.floor —— 用户滚到两项中间时取「更近的那一项」，
      floor 会一直偏向上一个，手感发滞；
   ② 结果必须夹取到 [0, list.length - 1]，否则滚到边界外会读到 undefined */
onScroll={({ scrollTop }) => {
  const row = Math.round(scrollTop / ITEM_HEIGHT)
  const value = list[Math.min(Math.max(row, 0), list.length - 1)]
  if (value !== undefined) setPreview(colKey, value)
}}`

/** ③ 草稿模式：打开面板不写值，确认才提交 */
export const codeDraft = `/* 面板里的选择先写进 draft，而不是直接 emit：
   打开 → 初始化草稿（有值用值，没值用「当前时刻」）→ 用户滚动只改草稿
   → 确认才 commit 并 emit；取消/关闭时草稿直接丢弃 */
const draftHour = ref(dayjs().hour())
const draftMinute = ref(0)
const draftSecond = ref(0)

const initDraft = () => {
  const base = currentValue.value ?? dayjs()      // 空值时给一个合理默认
  draftHour.value = base.hour()
  draftMinute.value = base.minute()
  draftSecond.value = base.second()
}

/* 这是「草稿态（draft state）」模式：编辑过程与提交解耦，
   天然支持「取消」—— 如果直接改 v-model，用户滚一下就变成修改，无法回退 */`

/** ④ 预览态：派生展示值，不污染数据 */
export const codePreview = `/* 悬停/滚动时只更新 preview（浅灰显示），不动 draft 更不动 modelValue */
const preview = ref<{ hour?: number; minute?: number; second?: number } | null>(null)

/* 展示文本用「合并」后的值：预览字段优先，缺失字段回落到已提交值 */
const previewTime = computed(() => {
  const p = preview.value
  if (!p) return null
  const base = currentValue.value ?? dayjs()
  return {
    hour: p.hour ?? base.hour(),
    minute: p.minute ?? base.minute(),
    second: p.second ?? base.second(),
  }
})

/* 好处：预览只是「另一条渲染路径」，与数据完全隔离；
   如果预览也写 modelValue，就会产生大量脏变更事件 */`

/** ⑤ 手动输入：按 format 解析 + 补零 */
export const codeManual = `const pad = (n: number) => String(n).padStart(2, '0')

/* 输入框与面板是「同一条数据的两种编辑方式」，必须双向对齐：
   - 面板 → 文本：dayjs.format(props.format) 生成展示串
   - 文本 → 面板：回车时 dayjs(text, props.format) 解析，
     解析失败要回滚到上一个有效值，不能把非法文本塞进 v-model */
function commitText() {
  const parsed = dayjs(inputText.value, props.format)
  if (!parsed.isValid()) {
    inputText.value = displayText.value
    return
  }
  emit('update:modelValue', parsed)
}

/* pad 的意义：面板里是数字 5 / 13，展示要 05 / 13；
   漏了补零会出现「5:3:9」这种不合格的时间串 */`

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
