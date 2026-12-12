/**
 * Transfer 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/transfer/index.tsx 保持一致。
 */

/** ① 核心设计：只有一个数据源，左右列表都是「派生」的 */
export const codeSingleSource = `/* modelValue 只存「目标侧的 key 数组」，这是唯一的数据源 */
const targetKeySet = computed(() => new Set(props.modelValue))

/* 左右列表不是两份数组，而是从 dataSource 过滤出来的视图：
   右边 = key 在 modelValue 里的，左边 = 其余的全部 */
const leftList = computed(() => props.dataSource.filter((i) => !targetKeySet.value.has(i.key)))
const rightList = computed(() => props.dataSource.filter((i) => targetKeySet.value.has(i.key)))

/**
 * 为什么不用「leftList / rightList 两个数组」维护？
 * 1. 两份数组必然出现同步问题：移动时忘了一边、顺序不一致、某次操作只改了一边；
 * 2. 单一来源下「移动」只是往 modelValue 里加/删 key，视图自动重算；
 * 3. 撤销/回滚只需还原 modelValue 一个值。
 */`

/** ② 勾选集合：用 Set 而不是数组 */
export const codeChecked = `/* 勾选状态与「哪些项在哪一侧」是两件独立的事，
   所以单独用 Set 存：增删查都是 O(1)，数组的 indexOf 是 O(n) */
const sourceChecked = ref(new Set<TransferKey>())
const targetChecked = ref(new Set<TransferKey>())

/* 注意：Set 是可变对象，Vue 3 对 Set/Map 的响应式是支持的，
   但「替换」比「原地 add/delete」更容易触发更新，
   团队里统一成「重新 new 一个 Set」更稳（避免浅比较漏更新）。 */`

/** ③ 搜索只影响展示，不影响勾选 */
export const codeFilter = `/* 过滤是「视图层」的事：filteredLeft 只是在 leftList 上再过一道 */
const matchItem = (query: string, item) =>
  props.filterOption
    ? props.filterOption(query, item)                       // 自定义优先
    : item.label.toLowerCase().includes(query.toLowerCase()) // 默认按 label 不区分大小写

const filteredLeft = computed(() => leftList.value.filter((i) => matchItem(sourceQuery.value, i)))

/* 关键：勾选集合不随搜索变化 ——
   用户勾了 A、再搜 B、再点「全选」，此时被移动的应该是「搜出来的那些」，
   而不是把之前勾的 A 也一起搬走（那是很容易写错的地方）。 */`

/** ④ 全选的范围：是「过滤后的可用项」，不是全量 */
export const codeSelectAll = `function toggleAll(direction: 'left' | 'right', checked: boolean) {
  /* 全选的作用域必须是「当前过滤结果 ∩ 可用项」，
     而不是整个 leftList —— 否则「搜索后全选」会把没显示出来的项也搬走，
     用户会觉得「我只选了两条，怎么过去十条」 */
  const scope = (direction === 'left' ? filteredLeft.value : filteredRight.value).filter(
    (i) => !i.disabled
  )
  const set = direction === 'left' ? sourceChecked.value : targetChecked.value
  scope.forEach((i) => (checked ? set.add(i.key) : set.delete(i.key)))
}

/* 半选（indeterminate）：勾选数 > 0 且 < 可用总数 */
const isIndeterminate = computed(() => srcCheckedCount.value > 0 && !isAllChecked.value)`

/** ⑤ 难点：过滤条件变化后要清理「已不可见」的勾选 */
export const codeCleanup = `/* 用户勾了 A 和 B，然后搜索只剩 A ——
   此时如果不清掉 B 的勾选，点「移动」会把看不见的 B 也搬走，
   用户完全无法理解发生了什么 */
watch(filteredLeft, (visible) => {
  const visibleKeys = new Set(visible.map((i) => i.key))
  sourceChecked.value = new Set([...sourceChecked.value].filter((k) => visibleKeys.has(k)))
})

/* 这是「过滤态 + 勾选态」组合时最容易漏的一步，
   本质是：勾选集合的可见性必须与当前视图一致 */`
