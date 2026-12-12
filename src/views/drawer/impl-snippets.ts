/**
 * Drawer 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/drawer/index.tsx 保持一致。
 */

/** ① 模块级栈：多层抽屉的真相 */
export const codeStack = `/* 抽屉可以叠多层（详情里再开抽屉），所以需要一个全局栈记录「谁在上面」 */
const drawerStack = ref<{ id: number; placement: DrawerPlacement }[]>([])
let seed = 0

const drawerId = ++seed

/* 打开时入栈、关闭时出栈 —— 出栈必须按 id 找，
   因为关闭顺序不一定与打开顺序一致（可以点遮罩关掉下面那层） */
function pushToStack() {
  drawerStack.value = [...drawerStack.value, { id: drawerId, placement: props.placement }]
}
function removeFromStack() {
  drawerStack.value = drawerStack.value.filter((it) => it.id !== drawerId)
}`

/** ② 只有栈顶响应 ESC */
export const codeIsTop = `function useIsTop(id: number) {
  return computed(() => {
    const stack = drawerStack.value
    /* 栈顶就是数组最后一个 */
    return stack.length > 0 && stack[stack.length - 1].id === id
  })
}

function onKeydown(e: KeyboardEvent) {
  /* 没有这个判断会出问题：两层抽屉都监听 ESC，一次按键把两层一起关掉，
     用户会觉得「我想关最上面那个，结果全没了」 */
  if (e.key === 'Escape' && props.closeOnPressEscape && isTop.value) close()
}`

/** ③ 多层叠加时「推开」下面那层 */
export const codePushed = `function usePushed(id: number, placement: () => DrawerPlacement, push: () => number) {
  return computed(() => {
    const stack = drawerStack.value
    const idx = stack.findIndex((it) => it.id === id)
    if (idx < 0) return 0

    /* 只要「我后面」还有同方向的抽屉，就把我往反方向推一段，
       让用户看到底下还压着一层（与 AntD 一致，多层只按一层距离处理） */
    const covered = stack.slice(idx + 1).some((it) => it.placement === placement())
    return covered ? push() : 0
  })
}

/* 用 transform 平移而不是改 left/right：
   位移走合成层，不触发重排，动画更稳 */`

/** ④ 遮罩与内容分属两层，层级靠 overlay 统一管 */
export const codeOverlay = `<KOverlay
  modelValue={visible.value}
  maskType={props.maskType}          /* dimmed 暗色 / blur 毛玻璃 */
  zIndex={props.overlayZIndex}       /* 不传时由 overlay 内部自增分配 */
  onClick={() => props.closeOnClickOverlay && close()}
>
  {/* 抽屉本体（内容层） */}
</KOverlay>

/* 关键点：遮罩与内容由同一个 overlay 容器管理 z-index，
   业务不需要自己算「我这次弹窗该给多少层」——
   否则多层弹窗时必然出现「后开的内容被先开的遮罩盖住」 */`
