/**
 * Avatar 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/avatar/index.tsx 保持一致。
 */

/** ① Group 上下文：子项继承默认值，局部优先 */
export const codeGroupCtx = `/* Group 用 provide 下发「默认 size / shape」，子 Avatar 用 inject 取。
   注意取值顺序：props 显式设置的优先，没设才继承 group 的，最后才回落组件默认 */
const AVATAR_GROUP_CTX = Symbol('k-avatar-group')

const groupCtx = inject<GroupContext | null>(AVATAR_GROUP_CTX, null)
const resolvedSize = computed(() => props.size ?? groupCtx?.size ?? 'default')
const resolvedShape = computed(
  () => props.shape ?? groupCtx?.shape ?? 'circle'
)

/* 用 Symbol 做 key 而不是字符串：避免和业务自己的 provide 撞名。
   这是"默认值继承"型组件的标准做法 ——
   比让业务给每个子项都传一遍 size 干净得多 */`

/** ② 字符自适应：测量后按比例缩放字号 */
export const codeTextScale = `/* 头像是个固定尺寸的方框，但字符长度不定：
   "张" 一个字很宽松，"张三丰" 三个字可能就溢出。
   纯 CSS 无法让字号自动适应容器宽度，所以必须量一次文字宽度再缩放 */
const textScale = ref(1)

onMounted(() => {
  const textWidth = measureText()          // 用 canvas / 临时节点量实际宽度
  const available = boxSize - padding * 2  // 容器可用宽度
  /* 关键：取下限 0.25 —— 否则超长文案会把字号缩到看不见（0.01px） */
  textScale.value = Math.max(available / textWidth, 0.25)
})

/* 字号 = 基准字号 × textScale。
   为什么不用 CSS 的 font-size: min(...) 之类的技巧？
   因为需要"文字实际渲染宽度"这个测量值，CSS 拿不到 */`

/** ③ 形态优先级与失败回退 */
export const codeFallback = `/* 三种形态按优先级取，并且有明确的回退链：
     src（图片）> character（字符）> icon（图标）> 默认 user 图标
   图片加载失败时 emit('error') 并回退到字符/图标，避免出现破图 */
if (props.src && !failed.value) {
  return <img src={props.src} onError={onError} />
}
if (props.character) {
  return <span style={{ fontSize: textFontSize }}>{props.character}</span>
}
return <KIcon name={props.icon ?? 'user'} style={{ fontSize: iconFontSize }} />

/* 关键点：failed 是内部状态 —— 图片挂了要记住，
   否则每次重渲染都会再试一次、闪一下破图 */`

/** ④ 溢出折叠：maxCount 之后统一显示 +N */
export const codeOverflow = `/* Group 只渲染前 maxCount 个子项，剩下的折成一个 "+N" 头像
   N = 总数 - maxCount（不是剩余元素逐个渲染，那样会撑爆容器） */
const visible = props.maxCount ? children.slice(0, props.maxCount) : children
const rest = children.length - visible.length

/* 折叠项复用 Avatar 本身（字符形态），所以尺寸/形状自动跟 group 一致，
   不需要为 "+N" 单独写一套样式 */`
