/** Button 实现原理片段 */

/** 1 属性正交：type × size × 形状 */
export const codeLayers = `/* 四组正交属性，类名两两组合，不做 3×4×5 的枚举：
     type  语义色：default / primary / success / warning / error / info
     size  尺寸：large / middle / small / mini
     修饰  plain 描边 / round 圆角 / circle 圆形 / square 方形
     状态  disabled / loading / text / link
   这样新增一种语义色只需加颜色 token，不用再补尺寸/形状的组合 */
class={[b(), m(props.type), m(props.size), props.plain && m('plain'), ...]}

/* 顺序上「形状/修饰」要能覆盖「语义」，所以样式里
   .is-plain.is-primary 这类双类选择器要写在单类之后 */`

/** 2 loading：禁用点击 + 图标替换 */
export const codeLoading = `/* loading 不是"加个转圈"这么简单，三件事必须一起做：
   1. 阻止重复点击（否则提交两次）
   2. loading 图标替换原图标（而不是并排挤在一起）
   3. 保留原宽度，避免按钮在 loading 时"缩水"导致布局跳动 */
const isLoading = computed(() => props.loading)

<button
  disabled={props.disabled || isLoading.value}
  onClick={(e) => { if (props.disabled || isLoading.value) return; emit('click', e) }}
>
  {isLoading.value
    ? <KLoading local modelValue size={14} background="transparent" />
    : slots.icon && <span class={e('icon')}>{slots.icon()}</span>}
  <span class={e('text')}>{slots.default?.()}</span>
</button>

/* 样式和事件两处都要拦：disabled 属性只管原生按钮行为，
   自定义组件（如渲染成 a）时要靠 handler 早退货 */`

/** 3 link 按钮：下划线的两种状态 */
export const codeUnderline = `/* link 默认只有 hover 下划线；underline 让它常显。
   实现是两条规则：is-link:hover 与 is-link.is-underline。
   内置文案里的「点击上传」也复用它，避免各处自己写 text-decoration */
.k-btn.is-link { text-decoration: none; margin-inline-start: var(--k-btn-link-gap, 4px); }
.k-btn.is-link:hover { text-decoration: underline; }
.k-btn.is-link.is-underline { text-decoration: underline; text-underline-offset: 2px; }

/* margin-inline-start 用变量而不是写死 4px：
   放进 flex 容器时业务可置 0，避免 gap + margin 双倍间距 */`
