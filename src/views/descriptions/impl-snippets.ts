/** Descriptions 实现原理片段 */

/** ① 列数与末行补满 */
export const codeColumn = `/* 一行放 column 组"标签+内容"。最后一行不满时要补满，
   否则边框模式下会出现缺角（少了几格边框，视觉像被削掉一块） */
const rows = chunk(items, props.column)          // 按列数切行
const lastRow = rows[rows.length - 1]
const placeholders = lastRow ? props.column - lastRow.length : 0

/* 补位元素不是"空 td"：它要拿到正确的 span，
   并且在 bordered 模式下一起画边框，否则表格线会断 */`

/** ② bordered：标签列浅底 + 单元格全边框 */
export const codeBordered = `/* 两种呈现：
   非 bordered —— 无边框，靠列宽与间距分隔，适合信息稀疏的场景
   bordered   —— 标签列浅底 + 每个单元格都画边框，像表格，适合密集信息
   两者的 DOM 结构相同，只靠修饰符切换样式，避免维护两套模板 */
<div class={[b(), props.bordered && m('bordered')]}>
  <div class={e('row')}>
    <div class={e('label')}>{label}</div>
    <div class={e('content')}>{content}</div>
  </div>
</div>

/* 标签列宽度用 flex-basis 固定，内容列 flex: 1 ——
   这样多行之间标签是对齐的 */`
