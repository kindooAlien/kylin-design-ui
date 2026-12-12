/** Container 实现原理片段 */

/** 1 布局方向：有 aside 就是横向 */
export const codeDirection = `/* 不强制业务传 direction：检测子节点里有没有 KAside，
   有就横向（aside + main 并排），没有就纵向（header/main/footer 堆叠） */
const hasAside = computed(() =>
  (slots.default?.() ?? []).some((n) => n.type?.name === 'KAside')
)
const dir = computed(() => props.direction ?? (hasAside.value ? 'horizontal' : 'vertical'))

/* 探测 vnode 的 type.name 是"约定式 API"的常见做法：
   代价是要给组件定好 name，并且 Fragments / v-for 包裹时需要递归穿透 */`

/** 2 五个槽位各自成段 */
export const codeSlots = `/* 结构完全由插槽决定：header / aside / main / footer 各自渲染，
   没传的段不渲染（不留空 div），所以布局高度天然正确 */
<header class={e('header')}>{slots.header?.()}</header>
<aside class={e('aside')}>{slots.aside?.()}</aside>
<main class={e('main')}>{slots.default?.()}</main>
<footer class={e('footer')}>{slots.footer?.()}</footer>

/* main 必须 flex: 1 且 min-width: 0，
   否则 aside 固定宽度 + main 内容过长时会撑破横向布局 */`
