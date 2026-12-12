import type { ApiPropRow, ApiEventRow } from '@/components/api-table/types'

/** KSupTable Props 表格数据 */
export const apiProps: ApiPropRow[] = [
  {
    name: 'columns',
    type: 'Column[]',
    default: 'undefined',
    required: false,
    desc: '受控列定义（结构 { name, type }），传了就以它为准，配合 @update:columns 使用；不传则走 defaultColumns 的非受控模式。',
  },
  {
    name: 'data',
    type: 'RowNode[]',
    default: 'undefined',
    required: false,
    desc: '受控行数据（RowNode 树），传了就以它为准，配合 @update:data 使用；不传则内部维护。',
  },
  {
    name: 'defaultColumns',
    type: 'Column[]',
    default: 'DEFAULT_COLUMNS',
    required: false,
    desc: '非受控模式下的初始列定义；type 支持 text / number / percent / currency / radio / checkbox / date。',
  },
  {
    name: 'defaultRows',
    type: 'number',
    default: '7',
    required: false,
    desc: '非受控模式下的初始行数。',
  },
  {
    name: 'readonly',
    type: 'boolean',
    default: 'false',
    required: false,
    desc: '只读：禁止单元格编辑与行列增删，但仍可选中、滚动、拖列宽（只读不等于冻结）。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    required: false,
    desc: '禁用：比 readonly 更彻底，连选中、右键菜单、拖拽填充都不可用，整体降透明度。',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    required: false,
    desc: '加载中：叠加遮罩挡住交互，底层数据仍保留（避免骨架屏跳变）。',
  },
  {
    name: 'height',
    type: 'number | string',
    default: 'undefined',
    required: false,
    desc: '固定高度（数字按 px，也可传 60vh 等），超出部分滚动；与 maxHeight 同时存在时以 height 为准。',
  },
  {
    name: 'showRowNumber',
    type: 'boolean',
    default: 'true',
    required: false,
    desc: '是否显示左侧行号列（悬停时该列变成勾选框）；关闭时列结构保留、宽度归零，避免 colspan 错位。',
  },
  {
    name: 'bordered',
    type: 'boolean',
    default: 'false',
    required: false,
    desc: '是否显示单元格竖线（默认只有横线）。',
  },
  {
    name: 'size',
    type: "'default' | 'small'",
    default: "'default'",
    required: false,
    desc: '尺寸：small 为紧凑模式（行高 28px、内边距更小、字号 12px）。',
  },
  {
    name: 'maxHeight',
    type: 'number | string',
    default: 'undefined',
    required: false,
    desc: '最大高度（数字按 px），内容超出才滚动、不足时不占满——适合"表格随行数长高但有上限"的场景。',
  },
]

/** KSupTable Emits */
export const apiEmits: ApiEventRow[] = [
  {
    name: 'update:data',
    desc: '行数据变化（编辑单元格、增删行列、填充）后触发，参数为深拷贝后的 RowNode[]；用于 v-model:data。',
  },
  {
    name: 'update:columns',
    desc: '列定义变化（新增 / 编辑 / 复制 / 删除列）后触发，参数为深拷贝后的 Column[]；用于 v-model:columns。',
  },
  {
    name: 'change',
    desc: '任意变更后触发，参数为 { rows, columns } 快照，适合统一做"有未保存修改"的提示。',
  },
  {
    name: 'cell-change',
    desc: '单个单元格值变化时触发，参数为 (rowId, colIndex, value)，用于埋点或联动校验。',
  },
]

/** 实例方法（ref 调用） */
export const apiMethods: ApiPropRow[] = [
  { name: 'getData()', type: '() => RowNode[]', default: '-', required: false, desc: '取当前行数据快照（深拷贝，外部修改不影响表内）。' },
  { name: 'getColumns()', type: '() => Column[]', default: '-', required: false, desc: '取当前列定义快照。' },
  { name: 'addRow()', type: '() => void', default: '-', required: false, desc: '在末尾追加一行空行（只读 / 禁用时无效）。' },
  { name: 'undo()', type: '() => void', default: '-', required: false, desc: '撤销上一步（同 Ctrl+Z）。' },
  { name: 'redo()', type: '() => void', default: '-', required: false, desc: '重做（同 Ctrl+Y）。任何新编辑会清空重做分支。' },
  { name: 'canUndo() / canRedo()', type: '() => boolean', default: '-', required: false, desc: '查询是否可撤销 / 可重做，用于禁用按钮。' },
  { name: 'clear()', type: '() => void', default: '-', required: false, desc: '清空所有行（保留列定义），只读 / 禁用时无效。' },
  { name: 'removeRow(index)', type: '(index: number) => void', default: '-', required: false, desc: '删除顶层第 index 行，只读 / 禁用时无效。' },
]

/** 内置交互（无需配置即可用） */
/** 插槽 */
export const apiSlots = [
  { name: 'empty', desc: '无数据时的空态内容，默认显示「暂无数据」。' },
]

export const apiBuiltin: string[] = [
  '单元格编辑：双击 / 聚焦进入，Enter 提交并下移，Esc 取消，失焦提交',
  '方向键导航单元格；Ctrl+Z 撤销',
  '行 / 列右键菜单：上方插入、下方插入、复制、删除、添加子行',
  '单元格框选 + 右下角填充柄拖拽（等差数列自动递增，否则循环复制）',
  '列宽拖拽（带辅助线）、列显隐与列设置弹窗',
  '行勾选 / 全选、复制选中行、删除选中行',
  'Excel 粘贴：从剪贴板按 \\t / \\n 解析成区域写入',
]
