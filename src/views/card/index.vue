<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeStructure, codeShadow, codeBodyStyle } from './impl-snippets'
import { apiProps, apiSlots } from './api-data'
// 各用例 SFC 与其源码（?raw），供 DemoBlock 展示/复制
import BasicUsageDemo from './demos/basic-usage.vue'
import basicUsageCode from './demos/basic-usage.vue?raw'
import HeaderFooterDemo from './demos/header-footer.vue'
import headerFooterCode from './demos/header-footer.vue?raw'
import CustomHeaderFooterDemo from './demos/custom-header-footer.vue'
import customHeaderFooterCode from './demos/custom-header-footer.vue?raw'
import ShadowDemo from './demos/shadow.vue'
import shadowCode from './demos/shadow.vue?raw'
import BodyStyleDemo from './demos/body-style.vue'
import bodyStyleCode from './demos/body-style.vue?raw'
import SizeDemo from './demos/size.vue'
import sizeCode from './demos/size.vue?raw'
import BorderDemo from './demos/border.vue'
import borderCode from './demos/border.vue?raw'
import WrapContentDemo from './demos/wrap-content.vue'
import wrapContentCode from './demos/wrap-content.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="card-demo">
    <h1>Card 组件用例</h1>
    <p>通用卡片容器，可承载标题、内容、页脚，支持自定义阴影和样式。</p>
    <KTab v-model="tab" class="card-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="最简单的卡片，只有内容区域" :code="basicUsageCode">
      <BasicUsageDemo />
    </DemoBlock>

    <DemoBlock title="带标题和页脚" description="通过 header / footer prop 或 slot 自定义顶部和底部" :code="headerFooterCode">
      <HeaderFooterDemo />
    </DemoBlock>

    <DemoBlock title="自定义头部和底部" description="通过 #header / #footer slot 传入任意内容" :code="customHeaderFooterCode">
      <CustomHeaderFooterDemo />
    </DemoBlock>

    <DemoBlock title="阴影效果" description="shadow 属性控制阴影显示时机：always / hover / never" :code="shadowCode">
      <ShadowDemo />
    </DemoBlock>

    <DemoBlock title="body 样式自定义" description="通过 bodyStyle 自定义 body 区域的 CSS 样式" :code="bodyStyleCode">
      <BodyStyleDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="size 控制内边距：small / default / large" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="边框" description="border 属性控制是否显示边框" :code="borderCode">
      <BorderDemo />
    </DemoBlock>

    <DemoBlock title="在卡片中使用 KDatePickerPane" description="KCard 作为容器包裹其他组件" :code="wrapContentCode">
      <WrapContentDemo />
    </DemoBlock>

    <section class="card-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 三段式：先算存在性，再决定渲染</h3>
        <p class="impl__p">
          卡片只有 header / body / footer 三段，前后两段是可选的，所以先算
          <code>hasHeader / hasFooter</code> 再渲染，否则会出现空高度与多余的边框线。
          判定是「slot 优先、prop 兜底」。
        </p>
        <DocCode :code="codeStructure" lang="vue" title="实现：三段结构" />

        <h3 class="impl__h3">02 shadow：用修饰符 + token，不用内联值</h3>
        <p class="impl__p">
          三档语义（always / hover / never）做成修饰符，投影值走 token。
          这样暗色模式下可以整体调弱投影，业务代码一行都不用改 ——
          内联写死的 <code>box-shadow</code> 做不到这种适配。
        </p>
        <DocCode :code="codeShadow" lang="scss" title="实现：投影档位" />

        <h3 class="impl__h3">03 只开放 bodyStyle：边界要划清</h3>
        <p class="impl__p">
          外框、圆角、边框属于设计规范，不该被业务随手改；而 body 的内边距/背景是内容区的事，
          业务经常需要调。所以只给 body 开放内联样式，整体样式仍走 <code>class</code> 覆盖 ——
          比开放任意内联样式更可控，也更容易在 review 里被看到。
        </p>
        <DocCode :code="codeBodyStyle" lang="vue" title="设计：样式边界" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>只支持上下三段</b>：没有左右分栏（侧栏+主区）的变体，需要业务自己用 Grid 拼。</li>
          <li><b>没有 loading / 骨架态</b>，需要配合 <code>v-loading</code> 或 Skeleton 自己处理。</li>
          <li><b>header 槽返回空节点时仍会渲染空 header</b>，组件不做事后探测。</li>
          <li><b>没有可点击/可折叠</b>等交互变体，卡片刻意保持"纯容器"。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 卡片为什么要先判断 header/footer 是否存在？</dt>
          <dd>直接渲染会留下空高度与多余边框线；先算 hasHeader/hasFooter 才能保证视觉干净。</dd>
          <dt>Q2 shadow 为什么不用内联样式？</dt>
          <dd>投影需要跟随主题（暗色更弱），走修饰符 + token 才能整体换肤；内联死值无法适配。</dd>
          <dt>Q3 为什么只开放 bodyStyle？</dt>
          <dd>外框属于设计规范不该随意改，内容区样式才是业务高频需求；整体改样式仍走 class 覆盖。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.card-demo {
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

.card-demo__tabs {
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