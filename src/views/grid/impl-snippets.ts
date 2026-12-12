/** Grid 实现原理片段 */

/** 1 24 栅格：span 是分子，类名是载体 */
export const codeSpan = `/* 24 栅格的核心就是「分子 / 24」：span=8 表示占 8/24。
   组件不直接算百分比，而是把 span 变成类名（k-col-8），
   由样式层统一生成 1~24 的宽度，避免行内样式泛滥 */
if (props.span != null) classes.push(v(String(props.span), true))       // k-col-8
if (Number(props.offset) > 0) classes.push(v(\`offset-\${props.offset}\`, true))

/* 为什么用类名而不是 style={{ width: '33.33%' }}：
   1. 24 种宽度只写一次，复用到所有列；
   2. 响应式需要用媒体查询覆盖，媒体查询只能写在样式里；
   3. 行内样式的优先级会挡住这些覆盖，导致响应式失效 */`

/** 2 gutter：行下发，列消费 */
export const codeGutter = `/* 间距由 Row 统一下发（provide/inject），而不是每个 Col 自己配 ——
   同一行的列必须共享同一个 gutter，否则间距会不齐 */
const gutter = computed(() => row?.gutter.value ?? 0)

/* 实现上通常用「行负 margin + 列正 padding」抵消：
   这样最左/最右列的 padding 不会破坏行宽，也不会出现右侧多出一截 */
.k-row { margin-left: calc(var(--gutter) / -2); margin-right: calc(var(--gutter) / -2); }
.k-col { padding-left: calc(var(--gutter) / 2); padding-right: calc(var(--gutter) / 2); }`

/** 3 响应式：五个断点的覆盖顺序 */
export const codeResponsive = `/* xs/sm/md/lg/xl 各接受 number 或 { span, offset }，
   生成 k-col-md-12、k-col-md-offset-4 这类类名，交给媒体查询生效 */
for (const bp of ['xs', 'sm', 'md', 'lg', 'xl']) {
  const val = props[bp]
  if (val == null) continue
  if (typeof val === 'number') classes.push(\`\${bp}-\${val}\`)
  else {
    if (val.span != null) classes.push(\`\${bp}-\${val.span}\`)
    if (val.offset != null) classes.push(\`\${bp}-offset-\${val.offset}\`)
  }
}

/* 断点必须按从小到大的顺序在样式里声明，
   且用 min-width 媒体查询 —— 否则小屏规则会覆盖大屏规则 */`
