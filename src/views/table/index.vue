<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import BasicTable from './demos/BasicTable.vue'
import basicTableCode from './demos/BasicTable.vue?raw'
import ZebraTable from './demos/ZebraTable.vue'
import zebraTableCode from './demos/ZebraTable.vue?raw'
import BorderedTable from './demos/BorderedTable.vue'
import borderedTableCode from './demos/BorderedTable.vue?raw'
import DarkThemeTable from './demos/DarkThemeTable.vue'
import darkThemeTableCode from './demos/DarkThemeTable.vue?raw'
import OverflowTooltipTable from './demos/OverflowTooltipTable.vue'
import overflowTooltipTableCode from './demos/OverflowTooltipTable.vue?raw'
import FixedHeaderTable from './demos/FixedHeaderTable.vue'
import fixedHeaderTableCode from './demos/FixedHeaderTable.vue?raw'
import FixedColumnTable from './demos/FixedColumnTable.vue'
import fixedColumnTableCode from './demos/FixedColumnTable.vue?raw'
import FixedBothTable from './demos/FixedBothTable.vue'
import fixedBothTableCode from './demos/FixedBothTable.vue?raw'
import FluidHeightTable from './demos/FluidHeightTable.vue'
import fluidHeightTableCode from './demos/FluidHeightTable.vue?raw'
import GroupHeaderTable from './demos/GroupHeaderTable.vue'
import groupHeaderTableCode from './demos/GroupHeaderTable.vue?raw'
import CustomHeaderTable from './demos/CustomHeaderTable.vue'
import customHeaderTableCode from './demos/CustomHeaderTable.vue?raw'
import ResizableTable from './demos/ResizableTable.vue'
import resizableTableCode from './demos/ResizableTable.vue?raw'
import CustomIndexTable from './demos/CustomIndexTable.vue'
import customIndexTableCode from './demos/CustomIndexTable.vue?raw'
import SummaryTable from './demos/SummaryTable.vue'
import summaryTableCode from './demos/SummaryTable.vue?raw'
import SpanTable from './demos/SpanTable.vue'
import spanTableCode from './demos/SpanTable.vue?raw'
import SelectableTable from './demos/SelectableTable.vue'
import selectableTableCode from './demos/SelectableTable.vue?raw'
import MultiSelectTable from './demos/MultiSelectTable.vue'
import multiSelectTableCode from './demos/MultiSelectTable.vue?raw'
import SelectionTable from './demos/SelectionTable.vue'
import selectionTableCode from './demos/SelectionTable.vue?raw'
import SortTable from './demos/SortTable.vue'
import sortTableCode from './demos/SortTable.vue?raw'
import PaginationTable from './demos/PaginationTable.vue'
import paginationTableCode from './demos/PaginationTable.vue?raw'
import StatusTable from './demos/StatusTable.vue'
import statusTableCode from './demos/StatusTable.vue?raw'
import CustomStyleTable from './demos/CustomStyleTable.vue'
import customStyleTableCode from './demos/CustomStyleTable.vue?raw'
import CellStyleByData from './demos/CellStyleByData.vue'
import cellStyleByDataCode from './demos/CellStyleByData.vue?raw'
import CustomColumnTable from './demos/CustomColumnTable.vue'
import customColumnTableCode from './demos/CustomColumnTable.vue?raw'
import LoadingTable from './demos/LoadingTable.vue'
import loadingTableCode from './demos/LoadingTable.vue?raw'
import EmptyTable from './demos/EmptyTable.vue'
import emptyTableCode from './demos/EmptyTable.vue?raw'
import EditableCellTable from './demos/EditableCellTable.vue'
import editableCellTableCode from './demos/EditableCellTable.vue?raw'
import ExpandableTable from './demos/ExpandableTable.vue'
import expandableTableCode from './demos/ExpandableTable.vue?raw'
import TreeTableDemo from './demos/TreeTableDemo.vue'
import treeTableDemoCode from './demos/TreeTableDemo.vue?raw'
import VirtualScrollTable from './demos/VirtualScrollTable.vue'
import virtualScrollTableCode from './demos/VirtualScrollTable.vue?raw'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeVirtual, codeFixed, codeWidth, codeCompose, codeSort } from './impl-snippets'
import { apiProps, apiEvents, apiSlots } from './api-data'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref("demo")
</script>

<template>
  <section class="index">
    <h1>Table 组件用例</h1>
    <p>基于 admin-school-dashboard 的 BaseTable，参考 Element 官网 Table 风格的演示。</p>
    <KTab v-model="tab" class="table-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础表格" description="最简用法，columns + data。" :code="basicTableCode">
      <BasicTable />
    </DemoBlock>

    <DemoBlock title="带斑马纹表格" description="zebra 属性，行交替底色。" :code="zebraTableCode">
      <ZebraTable />
    </DemoBlock>

    <DemoBlock title="带边框表格" description="border prop，所有单元格四边边框。" :code="borderedTableCode">
      <BorderedTable />
    </DemoBlock>

    <DemoBlock title="深色模式表格" description="完整的深色主题支持，展示在深色和浅色模式下的表格效果。" :code="darkThemeTableCode">
      <DarkThemeTable />
    </DemoBlock>

    <DemoBlock title="显示溢出工具提示的表格" description="show-overflow-tooltip，单元格内容溢出时 hover 显示完整 tooltip。" :code="overflowTooltipTableCode">
      <OverflowTooltipTable />
    </DemoBlock>

    <DemoBlock title="固定表头" description="height 固定容器高度，表头 sticky，内容滚动。" :code="fixedHeaderTableCode">
      <FixedHeaderTable />
    </DemoBlock>

    <DemoBlock title="固定列" description="fixed left/right，列宽超出横向滚动，首尾列固定。" :code="fixedColumnTableCode">
      <FixedColumnTable />
    </DemoBlock>

    <DemoBlock title="固定列和表头" description="fixed 首尾列 + max-height，表头和列同时固定。" :code="fixedBothTableCode">
      <FixedBothTable />
    </DemoBlock>

    <DemoBlock title="流体高度" description="max-height，内容少不撑高，多则滚动 + 表头固定。" :code="fluidHeightTableCode">
      <FluidHeightTable />
    </DemoBlock>

    <DemoBlock title="多级表头" description="children 两层表头 + 3 组列，照 admin Educator Usage。外层 div 演示只设外边框。" :code="groupHeaderTableCode">
      <GroupHeaderTable />
    </DemoBlock>

    <DemoBlock title="自定义表头" description="#header-{field} slot 替换表头内容（如图标、徽标）。" :code="customHeaderTableCode">
      <CustomHeaderTable />
    </DemoBlock>

    <DemoBlock title="拖动表头调整列宽" description="resizable 启用，拖动表头右边缘调列宽（内存态，刷新恢复）。" :code="resizableTableCode">
      <ResizableTable />
    </DemoBlock>

    <DemoBlock title="自定义索引" description="cell slot 自定义序号列（默认从 1、可设起点从 0）。" :code="customIndexTableCode">
      <CustomIndexTable />
    </DemoBlock>

    <DemoBlock title="表尾合计行" description="summary prop 传 { field: text } 显示合计行（外部预算好文本）。" :code="summaryTableCode">
      <SummaryTable />
    </DemoBlock>

    <DemoBlock
      title="合并行或列"
      description="span-method 返回 [rowspan, colspan]，被覆盖单元格跳过。role 列连续相同合并行，第 3 行 status+age 合并列。"
      :code="spanTableCode"
    >
      <SpanTable />
    </DemoBlock>

    <DemoBlock title="单选" description="selectable + v-model:selected-key，点击行触发 rowClick。" :code="selectableTableCode">
      <SelectableTable />
    </DemoBlock>

    <DemoBlock title="多选" description="multiple + v-model:selectedKeys，首列 cell slot 自建 checkbox（admin svg），表头全选支持部分态。" :code="multiSelectTableCode">
      <MultiSelectTable />
    </DemoBlock>

    <DemoBlock title="简化多选表格" description="基于 BaseTable 的 selection-column 属性，自动生成多选列，减少 60% 代码量。" :code="selectionTableCode">
      <SelectionTable />
    </DemoBlock>

    <DemoBlock title="排序" description="三态循环：默认 → 正序 → 逆序 → 默认。defaultSort 设默认正序，点列头切换，Shift 多列。" :code="sortTableCode">
      <SortTable />
    </DemoBlock>

    <DemoBlock title="分页" description="pagination + total，受控分页，监听 pageChange 切片数据。" :code="paginationTableCode">
      <PaginationTable />
    </DemoBlock>

    <DemoBlock title="自定义行样式" description="row-class-name 函数返回 class，CSS 里定义行级样式（整行变色）。" :code="statusTableCode">
      <StatusTable />
    </DemoBlock>

    <DemoBlock title="自定义列样式" description="column.cellStyle 传样式对象，随心所欲设置列样式（背景 + 文字色 + 加粗，应用到 th + td）。" :code="customStyleTableCode">
      <CustomStyleTable />
    </DemoBlock>

    <DemoBlock
      title="按数据动态单元格样式"
      description="column.cellStyle 传函数 (row) => style，基于行数据动态渲染单元格（state=success 浅蓝蓝粗，state=danger 浅红红粗）。"
      :code="cellStyleByDataCode"
    >
      <CellStyleByData />
    </DemoBlock>

    <DemoBlock title="自定义列内容" description="#cell-{field} slot 自定义单元格：状态 Tag + 操作按钮（编辑/删除）。" :code="customColumnTableCode">
      <CustomColumnTable />
    </DemoBlock>

    <DemoBlock title="加载中骨架屏" description="loading prop，骨架条 shimmer 动画（admin Analytics 同款样式）。" :code="loadingTableCode">
      <LoadingTable />
    </DemoBlock>

    <DemoBlock title="暂无数据" description="data 为空时显示空态。" :code="emptyTableCode">
      <EmptyTable />
    </DemoBlock>

    <DemoBlock title="可编辑单元格" description="#cell-{field} slot 渲染 input/select，v-model 直接改行数据。" :code="editableCellTableCode">
      <EditableCellTable />
    </DemoBlock>

    <DemoBlock title="展开行" description="expandable + v-model:expandedKeys，cell slot toggle 按钮，#expand slot 展开内容（colspan 跨整行）。" :code="expandableTableCode">
      <ExpandableTable />
    </DemoBlock>

    <DemoBlock
      title="树形数据与懒加载"
      description="另开 tree-table 组件（BaseTable 不支持树形）。flatten 树 + toggle + 层级缩进 + lazy load（分公司A 异步加载子节点）。"
      :code="treeTableDemoCode"
    >
      <TreeTableDemo />
    </DemoBlock>

    <DemoBlock title="虚拟滚动（大表格）" description="另开 virtual-table 组件。1000 行只渲染可见区（固定行高 + scrollTop 切片 + spacer 占位）。" :code="virtualScrollTableCode">
      <VirtualScrollTable />
    </DemoBlock>

    <section class="index__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 虚拟滚动：只渲染可视窗口 + 上下缓冲</h3>
        <p class="impl__p">
          一万行数据的表格如果全量渲染，DOM 节点数会直接压垮页面。虚拟滚动只渲染
          「当前看得见的行 + 上下各 5 行缓冲」，其余用两个 spacer 撑高度。
        </p>
        <p class="impl__p">
          几个关键细节：<b>缓冲行</b>用来兜住快速滚动时的白边；
          <b>spacer 必须有</b>，否则滚动条总高度只有可视区那么高、根本滚不动；
          行高需要固定（本实现假设 <code>rowHeight</code> 一致），变高行会让定位算错。
        </p>
        <DocCode :code="codeVirtual" lang="ts" title="实现：可视窗口计算" />

        <h3 class="impl__h3">02 固定列：sticky + 累计宽度 + 边界阴影</h3>
        <p class="impl__p">
          固定列用 <code>position: sticky</code>，难点在 <code>left</code> 值：
          第二列固定列的偏移 = 第一列宽度，所以必须<b>累计前面的固定列宽度</b>，不能写死 0。
          另外最后一列左固定 / 第一列右固定要单独打标记加阴影，
          否则内容滚到固定列底下时会像「贴在一起」。
        </p>
        <DocCode :code="codeFixed" lang="ts" title="实现：固定列偏移与边界" />

        <h3 class="impl__h3">03 列宽：能手算就手算，不能就交给 flex</h3>
        <p class="impl__p">
          给了 <code>width</code> 的列用 <code>flex: 0 0 Npx</code>（不放大不收缩），
          没给的用 <code>flex: 1</code> 平分剩余。只写 <code>width</code> 而不写
          <code>flex-shrink: 0</code>，在 flex 容器里会被别的列挤扁 —— 这是最常见的坑。
        </p>
        <DocCode :code="codeWidth" lang="ts" title="实现：列宽策略" />

        <h3 class="impl__h3">04 拆 composable：842 行主文件怎么控制住</h3>
        <p class="impl__p">
          表格的复杂度天然分散：列配置/固定列偏移、排序状态、勾选集合是三件互不相干的事。
          所以按能力拆成 <code>useTableColumns</code> / <code>useTableSort</code> /
          <code>useSelection</code>，主组件只负责把数据拼成 DOM。
        </p>
        <p class="impl__p">
          入口也按用途拆成 <code>base-table</code> / <code>virtual-table</code> /
          <code>tree-table</code> / <code>selection-table</code>，而不是在一个组件里写
          「是不是树、要不要虚拟化」的互斥分支 —— 否则改一个功能要读完整份文件。
        </p>
        <DocCode :code="codeCompose" lang="ts" title="实现：能力拆分" />

        <h3 class="impl__h3">05 受控约定：先 emit，再决定要不要自更新</h3>
        <p class="impl__p">
          排序、勾选这类状态都支持「受控 / 非受控」：
          外部传了对应字段就视为受控（只 emit、由父组件回传），
          没传就内部更新。两条路径都只维护一份真相，避免内外两份状态打架。
        </p>
        <DocCode :code="codeSort" lang="ts" title="实现：受控与非受控" />

        <h3 class="impl__h3">06 已知取舍</h3>
        <ul class="impl__list">
          <li><b>虚拟滚动要求等高行</b>：行内容换行会导致实际高度 ≠ <code>rowHeight</code>，
            定位逐行累积误差；变高行需要改成动态高度测量方案。</li>
          <li><b>虚拟滚动与固定列是两个实现</b>：<code>virtual-table</code> 是独立入口，
            不支持树形 + 虚拟 + 固定列三者叠加。</li>
          <li><b>按内容自适应列宽要读 <code>getBoundingClientRect</code></b>，
            会触发一次强制布局，因此不适合在滚动/拖拽过程中实时计算。</li>
          <li><b>树形表格的展开状态</b>由行数据 id 维护，同一行数据在两次请求里 id 变化会导致展开状态丢失。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 虚拟滚动的核心是什么？</dt>
          <dd>按 <code>scrollTop / rowHeight</code> 算出可视区间，只渲染区间（含缓冲），再用 spacer 撑出总高度。</dd>
          <dt>Q2 固定列怎么实现？</dt>
          <dd><code>sticky</code> + 累计前面固定列的宽度算 <code>left</code>；固定区边界加阴影提示可滚动。</dd>
          <dt>Q3 为什么给列写 width 还要写 flex-shrink: 0？</dt>
          <dd>flex 容器里默认允许收缩，只写 width 会被压缩；<code>flex: 0 0 Npx</code> 才能严格占位。</dd>
          <dt>Q4 表格组件为什么要拆 composable / 多入口？</dt>
          <dd>列、排序、勾选职责独立，拆开后每块可单测可复用；多入口避免 render 里堆互斥分支。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.index {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  .index__api {
    margin-top: 32px;
  }

  > p {
    margin: 0 0 24px;
    color: #666;
  }
}

.table-demo__tabs {
  margin-bottom: 24px;
}

.impl__h3 {
  margin: 28px 0 10px;
  padding-left: 10px;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  border-left: 3px solid var(--k-color-primary);
}

.impl__p {
  margin: 0 0 12px;
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--k-color-text);
}

.impl__list {
  margin: 0 0 12px;
  padding-left: 20px;

  li {
    margin: 6px 0;
    font-size: 13.5px;
    line-height: 1.9;
  }
}

.impl__p code,
.impl__list code,
.impl__qa code {
  padding: 1px 5px;
  font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
  font-size: 12.5px;
  color: var(--k-color-primary);
  background: var(--k-color-bg-secondary);
  border-radius: 4px;
}

.impl__qa {
  margin: 0 0 12px;

  dt {
    margin-top: 14px;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.9;
  }

  dd {
    margin: 4px 0 0;
    padding-left: 12px;
    font-size: 13.5px;
    line-height: 1.9;
    color: var(--k-color-text-secondary);
    border-left: 2px solid var(--k-color-border);
  }
}
</style>
