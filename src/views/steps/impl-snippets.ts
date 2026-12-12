/**
 * Steps 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/steps/index.tsx 保持一致。
 */

/** 1 状态优先级：四层回退 */
export const codeStatus = `/* 一个步骤显示成什么状态，由四条规则按优先级决定 */
function resolveStatus(index: number, item: StepItem) {
  if (item.status) return item.status              // 1. 单项显式指定，最高优先
  if (props.status !== 'process') return props.status  // 2. 全局 status 覆盖所有步骤
  if (index < current.value) return 'finish'       // 3. 当前步之前 = 已完成
  if (index === current.value) return 'process'    // 4. 当前步 = 进行中
  return 'wait'                                    // 5. 之后 = 未开始
}

/* 为什么全局 status 要排除 process？
   因为 process 是"默认的逐项推导"，如果全局 process 也当覆盖，
   「当前步高亮」这条逻辑就永远失效了 —— 所有步骤都会变成 process */`

/** 2 图标与状态分离 */
export const codeIcon = `/* 状态决定"语义"，图标只是"表现"。分开维护后，
   业务想换图标（或换一整套视觉规范）不用改状态逻辑 */
const statusIconMap: Record<string, string> = {
  finish: 'select-bold',     // 已完成：对勾
  error: 'error',            // 失败
  success: 'success',
  warning: 'warning',
}

/* 未完成/进行中的步骤不显示图标，而是显示序号 ——
   序号本身承载"第几步"的信息，比对勾更有导航价值 */`

/** 3 连接线：位置由索引推导 */
export const codeLine = `/* 连接线的"完成度"跟左侧步骤的状态走：
   第 i 段线的颜色 = 第 i 个步骤是否已 finish */
const lineActive = (index: number) => resolveStatus(index, items.value[index]) === 'finish'

/* 用 index 推导而不是每个步骤自己算一遍，
   保证"圆点状态"和"连接线状态"永远一致（不会出现圆点是灰的、线却是蓝的） */
`
