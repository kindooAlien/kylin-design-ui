<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeSpan, codeGutter, codeResponsive } from './impl-snippets'
import { apiProps, apiSlots } from './api-data'
// 各用例 SFC 与其源码（?raw），供 DemoBlock 展示/复制
import BasicUsageDemo from './demos/basic-usage.vue'
import basicUsageCode from './demos/basic-usage.vue?raw'
import GutterDemo from './demos/gutter.vue'
import gutterCode from './demos/gutter.vue?raw'
import MixedLayoutDemo from './demos/mixed-layout.vue'
import mixedLayoutCode from './demos/mixed-layout.vue?raw'
import OffsetDemo from './demos/offset.vue'
import offsetCode from './demos/offset.vue?raw'
import JustifyAlignDemo from './demos/justify-align.vue'
import justifyAlignCode from './demos/justify-align.vue?raw'
import ResponsiveDemo from './demos/responsive.vue'
import responsiveCode from './demos/responsive.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="grid-demo">
    <h1>Grid 组件用例</h1>
    <p>24 栅格布局组件，通过 Row 与 Col 实现灵活的分栏排版。</p>
    <KTab v-model="tab" class="grid-demo__tabs">
      <KTabPane k="demo" label="组件用例">
    <DemoBlock title="基础栅格" description="span 占 24 列中的份数。" :code="basicUsageCode">
      <BasicUsageDemo />
    </DemoBlock>

    <DemoBlock title="分栏间隔 gutter" description="gutter 列间距（px）。" :code="gutterCode">
      <GutterDemo />
    </DemoBlock>

    <DemoBlock title="混合布局" description="通过基础的 1/24 分栏任意扩展组合形成较为复杂的混合布局。" :code="mixedLayoutCode">
      <MixedLayoutDemo />
    </DemoBlock>

    <DemoBlock title="偏移 offset" description="offset 左侧空出列数。" :code="offsetCode">
      <OffsetDemo />
    </DemoBlock>

    <DemoBlock title="对齐 justify / align" description="justify 水平，align 垂直。" :code="justifyAlignCode">
      <JustifyAlignDemo />
    </DemoBlock>

    <DemoBlock title="响应式" description="xs 全宽、sm 两列、md 三列（缩放窗口看变化）。" :code="responsiveCode">
      <ResponsiveDemo />
    </DemoBlock>

    <section class="grid-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 24 栅格：span 变类名，不变行内样式</h3>
        <p class="impl__p">
          <code>span=8</code> 表示占 8/24。组件不直接算百分比写行内样式，而是把 span 变成类名
          （<code>k-col-8</code>），由样式层统一生成 1~24 的宽度。
        </p>
        <p class="impl__p">
          原因三条：24 种宽度只写一次可全局复用；响应式要靠媒体查询覆盖，而媒体查询只能写在样式里；
          <b>行内样式优先级更高，会把响应式覆盖挡住</b>。
        </p>
        <DocCode :code="codeSpan" lang="ts" title="实现：类名载体" />

        <h3 class="impl__h3">02 gutter：行下发、列消费</h3>
        <p class="impl__p">
          间距由 Row 通过 provide/inject 统一下发，同一行的列共享同一个 gutter，
          否则会出现间距不齐。实现上用「行负 margin + 列正 padding」抵消，
          这样最左/最右列的 padding 不会破坏行宽。
        </p>
        <DocCode :code="codeGutter" lang="scss" title="实现：间距与抵消" />

        <h3 class="impl__h3">03 响应式：断点与覆盖顺序</h3>
        <p class="impl__p">
          <code>xs/sm/md/lg/xl</code> 各接受数字或 <code>{ span, offset }</code>，
          生成 <code>k-col-md-12</code> 这类类名交给媒体查询。
          <b>断点必须按从小到大声明且用 min-width</b>，否则小屏规则会覆盖大屏。
        </p>
        <DocCode :code="codeResponsive" lang="ts" title="实现：响应式类名" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>只有 24 等分</b>，不支持 12/16 栅格混用（需要业务自己算 span）。</li>
          <li><b>gutter 不支持横纵不同值</b>（只有一个 gutter 值）。</li>
          <li><b>push / pull 用 position 位移</b>，会脱离文档流顺序，无障碍阅读顺序可能与视觉不一致。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 栅格为什么用类名不用行内样式？</dt>
          <dd>类名可复用、能被媒体查询覆盖；行内样式优先级高会挡住响应式规则。</dd>
          <dt>Q2 gutter 为什么由 Row 统一下发？</dt>
          <dd>同一行必须共享同一间距；行负 margin + 列正 padding 抵消，避免破坏行宽。</dd>
          <dt>Q3 响应式断点顺序为什么重要？</dt>
          <dd>必须从小到大 + min-width，否则小屏规则覆盖大屏，出现「宽屏变成小屏布局」。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.grid-demo {
  padding: 24px;

  &__api {
    margin-top: 32px;
  }
}

.grid-demo__tabs {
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
