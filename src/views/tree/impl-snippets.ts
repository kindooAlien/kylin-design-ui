/**
 * Tree 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/tree/index.tsx 保持一致。
 */

/** ① 字段映射：数据长得不一样怎么办 */
export const codeFieldProps = `/* 后端给的树字段名五花八门：id/key、label/name/title、children/sub。
   组件不要求调用方改造数据，而是把「取哪个字段」抽成配置 */
const field = {
  id: props.fieldProps?.id ?? 'id',
  label: props.fieldProps?.label ?? 'label',
  children: props.fieldProps?.children ?? 'children',
  icon: props.fieldProps?.icon ?? 'icon',
  disabled: props.fieldProps?.disabled ?? 'disabled',
  leaf: props.fieldProps?.leaf ?? 'leaf',
}

/* 所有取值都走这一层，而不是在每处写 node.label / node.name 猜字段。
   好处：换一份数据只改配置，不用改组件内部任何逻辑。 */`

/** ② 内部数据源：从 props 深拷贝一分出来 */
export const codeInternal = `/**
 * 内部维护一份树数据（初始化与外部 data 变化时深拷贝同步）。
 *
 * 为什么要拷贝而不是直接用 props.data：
 * 1. 展开状态、懒加载回来的子节点都需要往树上写数据 —— 直接改 props 违反单向数据流；
 * 2. 外部可能传不可变数据（每次请求都换新引用），内部需要稳定的对象引用做缓存。
 */
watch(
  () => props.data,
  (val) => { innerData.value = deepClone(val) },
  { immediate: true, deep: true }
)`

/** ③ 懒加载：load 函数存在即进入懒加载模式 */
export const codeLazy = `/* 判断方式很直接：传了 load 就是懒加载模式，否则一次性拿全量数据 */
const isLazyMode = computed(() => typeof props.load === 'function')

async function expandLazyNode(node) {
  /* 已经有 children 就别再请求（避免重复拉取） */
  if (node.children?.length) return
  const children = await props.load(node)
  node.children = children ?? []      // 挂到内部拷贝的节点上，不污染 props
}`
