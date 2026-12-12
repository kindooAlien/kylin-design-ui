<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeEllipsis, codeControlled, codeCalc } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import DataAmountsDemo from './demos/data-amounts.vue'
import dataAmountsCode from './demos/data-amounts.vue?raw'
import WithTableDemo from './demos/with-table.vue'
import withTableCode from './demos/with-table.vue?raw'
import DynamicTotalDemo from './demos/dynamic-total.vue'
import dynamicTotalCode from './demos/dynamic-total.vue?raw'
import CustomLabelDemo from './demos/custom-label.vue'
import customLabelCode from './demos/custom-label.vue?raw'
import CustomSummaryDemo from './demos/custom-summary.vue'
import customSummaryCode from './demos/custom-summary.vue?raw'
import EventsDemo from './demos/events.vue'
import eventsCode from './demos/events.vue?raw'
import ExtensionsDemo from './demos/extensions.vue'
import extensionsCode from './demos/extensions.vue?raw'
import SimpleDemo from './demos/simple.vue'
import simpleCode from './demos/simple.vue?raw'
import { apiProps, apiEvents, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="pagination-demo">
    <h1>Pagination 组件用例</h1>
    <p>当数据量过多时，使用分页分解数据，支持页码导航、总览信息展示。</p>
    <KTab v-model="tab" class="pagination-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="最基本的页码导航，默认每页 10 条，支持 @change 和 @page-change 两种事件" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="不同数据量" description="少量 / 中等 / 大量数据的分页展示差异" :code="dataAmountsCode">
      <DataAmountsDemo />
    </DemoBlock>

    <DemoBlock title="与表格联动" description="分页与表格数据联动，切换页码更新表格数据" :code="withTableCode">
      <WithTableDemo />
    </DemoBlock>

    <DemoBlock title="动态切换数据总量" description="切换数据总量时自动重置到第一页" :code="dynamicTotalCode">
      <DynamicTotalDemo />
    </DemoBlock>

    <DemoBlock title="自定义文案" description="通过 entity-label 自定义数据条目名称" :code="customLabelCode">
      <CustomLabelDemo />
    </DemoBlock>

    <DemoBlock title="自定义 summary" description="通过 #summary slot 完全自定义左侧文案" :code="customSummaryCode">
      <CustomSummaryDemo />
    </DemoBlock>

    <DemoBlock title="交互事件" description="监听 change 事件，获取 { page, pageSize } 对象" :code="eventsCode">
      <EventsDemo />
    </DemoBlock>

    <DemoBlock title="扩展功能" description="showQuickJumper 显示首尾页快速跳转，showSizeChanger 显示每页条数下拉切换" :code="extensionsCode">
      <ExtensionsDemo />
    </DemoBlock>

    <DemoBlock
      title="极简模式"
      description="simple 开启后仅保留「< 输入页码 / 总页数 >」，适合穿梭框等窄空间场景；输入页码后回车或失焦跳转，超范围自动夹取"
      :code="simpleCode"
    >
      <SimpleDemo />
    </DemoBlock>

    <section class="pagination-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 省略号：先算页码列表，再决定在哪省略</h3>
        <p class="impl__p">
          页码不是「全部渲染再 CSS 隐藏」，而是先算出一串要显示的页码，
          中间用省略号占位：当前页左右各保留 <b>siblings</b> 个，首尾各保留 1 个。
        </p>
        <DocCode :code="codeEllipsis" lang="vue" title="实现：页码与省略号" />

        <h3 class="impl__h3">02 完全受控：页码只是「显示值」</h3>
        <p class="impl__p">
          <code>currentPage / pageSize / total</code> 三个必填 props，组件内部不持有页码状态，
          翻页只 <code>emit</code>，由外部改值。好处是页码能直接进 URL 或全局 store；
          代价是业务必须接住事件，否则「点了没反应」。
        </p>
        <DocCode :code="codeControlled" lang="ts" title="实现：受控约定" />

        <h3 class="impl__h3">03 边界：总页数与 pageSize 变更</h3>
        <p class="impl__p">
          <code>total = 0</code> 时总页数兜底为 1，避免出现「第 0 页」或空白；
          改 <code>pageSize</code> 后当前页可能超出范围，这一步<b>组件不自动修正</b>，
          由业务在事件里重置 —— 受控组件不应和外部抢状态。
        </p>
        <DocCode :code="codeCalc" lang="ts" title="实现：总页数与边界" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有内置「pageSize 变更后重置到第一页」</b>：需要业务自己处理，漏做就会停在空页。</li>
          <li><b>没有「总条数/页码跳转」之外的快捷能力</b>（如每页条数选择器需业务自行组合）。</li>
          <li><b>页码算法是固定 siblings</b>，没有暴露「最多显示几个页码」的配置。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 分页的省略号是怎么算的？</dt>
          <dd>先算总页数，再按「当前页左右各 siblings 个 + 首尾各 1 个」生成页码数组，间隔处插入省略号。</dd>
          <dt>Q2 为什么页码要做成完全受控？</dt>
          <dd>页码常需要与 URL、路由、列表查询联动，受控才能保证单一数据源；代价是业务必须接住事件。</dd>
          <dt>Q3 改 pageSize 有什么坑？</dt>
          <dd>当前页可能超出新范围变成空页，必须在业务侧同时重置到第 1 页。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.pagination-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 32px;
  }
}

.pagination-demo__tabs {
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
