/**
 * DateTimePicker 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/date-time-picker/index.tsx 保持一致。
 */

/** ① 组合器模式：两个面板，一份草稿，最后组装 */
export const codeCompose = `/* 这个组件本身不画日历也不画滚轮，它只做「组装」：
   左侧复用 KDatePickerPane，右侧是时分秒列，各自维护自己的草稿 */
const draftDate = ref<Dayjs | null>(null)
const draftTime = ref({ hour: 0, minute: 0, second: 0 })

/* 面板点选只改草稿，不 emit */
const onPaneSelect = (date: Dayjs) => {
  /* 关键：必须 startOf('day') 把时分秒抹掉。
     否则「点了 3 号」会带上面板初始化时的当前时间（比如 14:37:22），
     用户明明只选了日期，结果值里混进了一个谁也没选过的时间 */
  draftDate.value = date.startOf('day')
}

/* 组装：日期部分取年月日，时间部分取草稿，拼成一个完整时间点再 emit */
function compose() {
  const d = draftDate.value
  if (!d) return null
  return d
    .hour(draftTime.value.hour)
    .minute(draftTime.value.minute)
    .second(draftTime.value.second)
}`

/** ② 范围模式：四个值之间的同步关系 */
export const codeRange = `/* 范围模式对外是 start / end 两个字段，内部仍是两份草稿，
   难点在「改一端不能破坏另一端」： */
function commitRange() {
  const s = composeStart()   // 起点的日期 + 起点的时间
  const e = composeEnd()     // 终点同理

  /* 顺序保护：终点早于起点时自动交换（或者直接拒绝并提示，二选一）。
     这里选择交换 —— 用户的意图通常是「这段区间」，方向反了不影响语义 */
  const [from, to] = s.isAfter(e) ? [e, s] : [s, e]

  emit('update:start', from)
  emit('update:end', to)
}

/* 只有单值模式才 emit update:modelValue，
   范围模式用 start/end 两个字段 —— 混用会出现「v-model 和 start/end 谁为准」的歧义 */`

/** ③ 高度对齐：组合面板最容易视觉翻车的地方 */
export const codeHeight = `/* 左日历固定 6 行 42 格，右时间列固定行高，
   两边高度必须显式对齐，否则会出现「左边高、右边矮」的断层 */
panelHeight: { type: [String, Number], default: 256 }

/* 做法：给面板容器一个固定高度，内部各自 overflow 处理；
   而不是让两边「自然撑开再对齐」—— 内容一多就会错位 */`

/** ④ 痛点：还没选时间时的默认值 */
export const codeDefault = `/* 只选了日期、没动时间列时，时间应该是 00:00:00 还是「当前时刻」？
   本实现取 00:00:00（草稿初始化为 0），理由：
   ① 可预测——「选了 3 号」得到的一定是 3 号 00:00:00；
   ② 如果取当前时刻，用户选完会看到一个随机的小时分钟，像是出了 bug。

   反过来，「打开面板时草稿怎么初始化」是另一个决策：
   有值就用值，没值用当前时刻（让用户从"现在"开始调整更省力）。 */
const draftTime = ref({ hour: 0, minute: 0, second: 0 })   // 未选择时的默认值
`
