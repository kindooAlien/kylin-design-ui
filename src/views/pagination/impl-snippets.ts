/** Pagination 实现原理片段 */

export const codeEllipsis = `/* 页码不是「全部渲染 + CSS 隐藏」，而是先算出一串「要显示的页码」，
   中间用省略号占位。核心是「当前页左右各保留 siblings 个」+ 首尾各保留 1 个 */
{pageList.map((p, i) =>
  p === 'ellipsis'
    ? <span key={\`e-\${i}\`} class={e('ellipsis')}><KIcon name="elipsis" size={14} /></span>
    : <button key={p} class={[e('item'), p === current && 'is-active']}>{p}</button>
)}`

export const codeControlled = `/* 三个必填 props：currentPage / pageSize / total —— 完全受控，
   组件自己不持有页码状态，翻页只 emit，由外部改值 */
emit('update:currentPage', next)
emit('current-change', next)

/* 好处：页码可以直接放进 URL / 全局 store；
   代价：业务必须自己接住事件，否则「点了没反应」 */`

export const codeCalc = `/* 总页数要先算出来，再决定省略号放哪 */
const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

/* 边界：total=0 时 pageCount 兜底为 1，避免出现「第 0 页」或空白 */
/* 改 pageSize 时页码要重置（否则可能停在超出范围的一页），
   这一步通常由业务侧在事件里处理 —— 组件不自动改，避免和受控方抢状态 */`
