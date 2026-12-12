/** Breadcrumb 实现原理片段 */

/** ① 跳转优先级：href > to > path */
export const codePriority = `/* 三种跳转目标并存，优先级从高到低：
     href —— 外部链接（原生 <a>，可带 target）
     to   —— vue-router 目标（string 或 location 对象）
     path —— 路由字符串（等价于 to 的简化写法）
   这样既能跳站内路由，也能跳外链，业务不用判断环境 */
function resolveKind(item) {
  if (item.href) return 'external'
  if (item.to || item.path) return 'router'
  return 'text'
}

/* 不用一个统一 link 字段的原因：
   外部链接要走 <a href>（可被搜索引擎/新窗口识别），
   站内路由要走 <router-link>（不刷新页面），两者的语义本就不同 */`

/** ② 末项：自动高亮且不可点 */
export const codeLast = `/* 末项是「当前页」，无论数据里怎么写都不该可点 ——
   否则用户点最后一个会把当前页再 push 一次，history 里全是重复记录 */
const isLast = (index) => index === items.length - 1

/* 判断用「下标」而不是「有没有 to」：
   最后一项恰好配了 to 时也被强制降级为文本，避免自跳转 */`

/** ③ 分隔符：文本或图标二选一 */
export const codeSeparator = `/* separator 默认是斜杠；iconSeparator 为 true 时把它当图标名渲染 */
{!isLast(index) && (
  props.iconSeparator
    ? <KIcon name={props.separator} class={e('separator')} size={12} />
    : <span class={e('separator')}>{props.separator}</span>
)}

/* 分隔符只出现在项之间（最后一项后面不画），
   所以循环里要先判 isLast，而不是渲染完再 CSS 去掉最后一个 */
`
