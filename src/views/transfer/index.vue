<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeSingleSource, codeChecked, codeFilter, codeSelectAll, codeCleanup } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import SearchDemo from './demos/search.vue'
import DisabledDemo from './demos/disabled.vue'
import CustomRenderDemo from './demos/custom-render.vue'
import AdvancedDemo from './demos/advanced.vue'
import ActionsDemo from './demos/actions.vue'
import PaginationDemo from './demos/pagination.vue'
import StatusDemo from './demos/status.vue'
import TreeTransferDemo from './demos/tree-transfer.vue'
import TableTransferDemo from './demos/table-transfer.vue'
import basicCode from './demos/basic.vue?raw'
import searchCode from './demos/search.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import customRenderCode from './demos/custom-render.vue?raw'
import advancedCode from './demos/advanced.vue?raw'
import actionsCode from './demos/actions.vue?raw'
import paginationCode from './demos/pagination.vue?raw'
import statusCode from './demos/status.vue?raw'
import treeTransferCode from './demos/tree-transfer.vue?raw'
import tableTransferCode from './demos/table-transfer.vue?raw'
import { apiProps, apiEvents, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="transfer-demo">
    <h1>Transfer 组件用例</h1>
    <p>
    双栏穿梭选择框；左栏为源列表、右栏为目标列表，勾选后通过中间按钮穿梭，
    展示顺序始终按 dataSource 原始顺序；支持搜索、禁用与自定义渲染。
    </p>
    <KTab v-model="tab" class="transfer-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="勾选数据项后点击中间按钮穿梭；表头 KCheckbox 支持全选与半选，标题旁显示已勾选数。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="带搜索框" description="showSearch 开启后每栏顶部显示搜索框，默认按 label 不区分大小写匹配；全选范围是过滤后的可用项。" :code="searchCode">
      <SearchDemo />
    </DemoBlock>

    <DemoBlock title="禁用项" description="数据项 disabled 为 true 时不可勾选、不可穿梭；titles 自定义两栏标题。" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <DemoBlock title="自定义渲染" description="item 插槽自定义行内容，配合 filterOption 自定义过滤（label 或描述命中即可）。" :code="customRenderCode">
      <CustomRenderDemo />
    </DemoBlock>

    <DemoBlock title="高级用法" description="actions 配置操作文案，listStyle 定制宽高，footer 插槽自定义底部渲染。" :code="advancedCode">
      <AdvancedDemo />
    </DemoBlock>

    <DemoBlock title="自定义操作按钮" description="actions 传元素数组时直接作为操作按钮渲染（组件注入 disabled / onClick）。" :code="actionsCode">
      <ActionsDemo />
    </DemoBlock>

    <DemoBlock title="分页" description="showPagination 开启分页适配大数据量，两栏各自独立翻页；搜索后自动回到第一页。" :code="paginationCode">
      <PaginationDemo />
    </DemoBlock>

    <DemoBlock title="自定义状态" description="status 为 error 或 warning 时面板边框着色。" :code="statusCode">
      <StatusDemo />
    </DemoBlock>

    <DemoBlock title="树穿梭框" description="默认作用域插槽完全接管列表体：接收 filteredItems / selectedKeys / onItemSelect，配合 KTree 组装树形穿梭框。" :code="treeTransferCode">
      <TreeTransferDemo />
    </DemoBlock>

    <DemoBlock title="表格穿梭框" description="使用 Table 组件作为自定义渲染列表：勾选列直接对账穿梭勾选（全选用 onItemSelectAll 批量一次同步），equal-width 两栏均分宽度，list-style height 100% 填满外层容器（配合固定高度的内容区），每页 10 条独立翻页，分页贴底。" :code="tableTransferCode">
      <TableTransferDemo />
    </DemoBlock>

    <section class="transfer-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 核心设计：单一数据源，左右都是派生视图</h3>
        <p class="impl__p">
          <code>modelValue</code> 只存<b>目标侧的 key 数组</b>，左右列表都从
          <code>dataSource</code> 过滤得出：右边 = key 在 <code>modelValue</code> 里的，
          左边 = 其余全部。<b>「移动」只是往这个数组里加/删 key</b>，视图自动重算。
        </p>
        <p class="impl__p">
          如果维护左右两个数组，必然出现同步问题（忘了改一边、顺序不一致、某次操作只改了一侧）；
          单一来源下撤销/回滚也只需还原一个值。
        </p>
        <DocCode :code="codeSingleSource" lang="ts" title="设计：单一数据源" />

        <h3 class="impl__h3">02 勾选集合为什么用 Set</h3>
        <p class="impl__p">
          勾选状态与「项在哪一侧」是两件独立的事，单独存。
          用 <code>Set</code> 是因为增删查都是 <b>O(1)</b>，而数组的
          <code>indexOf</code> 是 O(n)：几百项、每次勾选都扫一遍会明显卡手。
        </p>
        <DocCode :code="codeChecked" lang="ts" title="实现：勾选集合" />

        <h3 class="impl__h3">03 搜索只影响展示，不影响勾选</h3>
        <p class="impl__p">
          过滤是视图层的事：<code>filteredLeft</code> 只是在 <code>leftList</code> 上再过一道，
          <code>filterOption</code> 可自定义匹配规则（默认按 label 不区分大小写 includes）。
          勾选集合不随搜索变化 —— 这决定了「搜索后全选」的语义（见下一条）。
        </p>
        <DocCode :code="codeFilter" lang="ts" title="实现：过滤与勾选解耦" />

        <h3 class="impl__h3">04 易错点：全选的作用域是「过滤后的可用项」</h3>
        <p class="impl__p">
          全选必须限定在<b>当前过滤结果 ∩ 未禁用项</b>。
          直接对 <code>leftList</code> 全选，会让"搜索后全选"把没显示出来的项也搬走，
          用户会觉得"我只选了两条，怎么过去十条"。
          半选（indeterminate）= 勾选数 &gt; 0 且未全选。
        </p>
        <DocCode :code="codeSelectAll" lang="ts" title="实现：全选与半选" />

        <h3 class="impl__h3">05 难点：过滤条件变化后要清理失效勾选</h3>
        <p class="impl__p">
          用户勾了 A 和 B，然后搜索只剩 A —— 如果不清掉 B 的勾选，
          点"移动"会把看不见的 B 也搬走，用户完全无法理解。
          所以过滤结果变化时要<b>剔除不可见的勾选键</b>：
          勾选集合的可见性必须与当前视图一致。
        </p>
        <DocCode :code="codeCleanup" lang="ts" title="难点：勾选与视图同步" />

        <h3 class="impl__h3">06 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有虚拟滚动</b>：几千项的双列表会一次性渲染，需要业务分批或后续补虚拟化。</li>
          <li><b>目标侧顺序 = <code>modelValue</code> 顺序</b>：如果希望"按数据源顺序展示"，要自己排序。</li>
          <li><b>移动是同步的</b>：没有 <code>beforeMove</code> 之类的拦截钩子，异步校验要靠 <code>change</code> 返回 false 兜。</li>
          <li><b>勾选状态不随 <code>dataSource</code> 变化自动收缩</b>（只有过滤会触发清理），
            数据整批替换时需要业务注意。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 穿梭框的数据该怎么存？</dt>
          <dd>只存「目标侧 key 数组」，左右列表都由数据源过滤派生；移动即增删 key，避免两数组同步问题。</dd>
          <dt>Q2 勾选为什么要用 Set？</dt>
          <dd>增删查 O(1)；数组 indexOf 是 O(n)，项多时每次勾选都要扫一遍。</dd>
          <dt>Q3 「搜索后全选」应该选中哪些？</dt>
          <dd>当前过滤结果里的可用项，而不是全量 —— 否则会把没显示出来的项也搬走。</dd>
          <dt>Q4 过滤与勾选组合最容易出什么 bug？</dt>
          <dd>勾了不可见的项后被一起移动，需要在过滤变化时剔除不可见的勾选键。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.transfer-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin-bottom: 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 24px;

    h2 {
      margin-bottom: 12px;
    }
  }
}

.transfer-demo__tabs {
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
