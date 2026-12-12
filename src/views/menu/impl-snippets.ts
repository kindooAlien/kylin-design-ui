/**
 * Menu 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/menu 保持一致。
 */

/** ① 数据驱动 + 递归渲染：一套函数处理任意层级 */
export const codeRecursive = `/* 菜单不靠"写几层 <KSubMenu>"，而是一份 items 数据 + 一个递归渲染函数：
   每个节点自己判断「是叶子项还是子菜单」，是子菜单就继续渲染 children */
function renderItem(item: MenuItem, level: number) {
  const hasChildren = !!item.children?.length

  if (!hasChildren) {
    return <MenuItemNode item={item} level={level} />
  }

  /* 有 children 就是子菜单：渲染标题 + 递归渲染下一层。
     层级 level 用来控制缩进与弹出方向（深层菜单往侧边弹） */
  return (
    <SubMenu level={level}>
      {item.children!.map((child) => renderItem(child, level + 1))}
    </SubMenu>
  )
}

/* 好处：3 层还是 10 层都不用改代码；新增字段（如 badge）也只改一处 */`

/** ② router 模式的判定顺序 */
export const codeRouter = `/* 判定顺序很重要：先看「有没有子节点」，再看「有没有 path」。
   如果先判 path，一个有 path 又有 children 的项会被渲染成链接，
   点它就直接跳走，子菜单永远打不开 */
const isLeafLink = props.router && !!item.path && !hasChildren

const node = isLeafLink ? (
  <router-link to={item.path} class={e('item')}>{label}</router-link>
) : (
  <div class={e('item')} onClick={() => handleSelect(item)}>{label}</div>
)

/* 非 router 模式下，点击只是 emit('select', item)，跳转交给业务 */`

/** ③ disabled 的推导：路由模式下「没 path 又没子级」等于不可点 */
export const codeDisabled = `/* 这条规则很实用：router 模式下，一个既没有 path、也没有 children 的项
   点了不会有任何反应 —— 与其让用户点了没反应，不如直接渲染成禁用态 */
const disabled =
  item.disabled || (props.router && !item.path && !hasChildren)

/* 注意 disabled 必须在「点击」处也拦一次：
   只加 is-disabled 类只改样式，事件照样会触发 */`

/** ④ 激活样式：用 CSS 变量注入，而不是拼类名 */
export const codeActiveStyle = `/* 业务常要自定义「选中项」的背景色/文字色/左侧色条。
   如果为每种组合生成类名，会爆炸；这里改用 CSS 变量在行内注入：
   只有激活项才带这些变量，其余项走默认样式 */
const style = {
  ...(active && props.activeBg ? { '--k-menu-active-bg': props.activeBg } : {}),
  ...(active && props.activeColor ? { '--k-menu-active-color': props.activeColor } : {}),
  ...(active && props.barColor ? { '--k-menu-bar-color': props.barColor } : {}),
}

/* 样式层统一消费：
   .is-active { background: var(--k-menu-active-bg, var(--k-color-primary-light)); }
   这样「主题默认值 + 业务覆盖」天然兼容，不需要写 !important */`
