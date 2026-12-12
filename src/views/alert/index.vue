<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeTypeEffect, codeIconMap, codeClosable, codeLayout } from './impl-snippets'
import { apiProps, apiEvents, apiSlots } from './api-data'
import VariantsDemo from './demos/variants.vue'
import variantsCode from './demos/variants.vue?raw'
import TypesLightDemo from './demos/types-light.vue'
import typesLightCode from './demos/types-light.vue?raw'
import TypesDarkDemo from './demos/types-dark.vue'
import typesDarkCode from './demos/types-dark.vue?raw'
import SizeDemo from './demos/size.vue'
import sizeCode from './demos/size.vue?raw'
import ClosableDemo from './demos/closable.vue'
import closableCode from './demos/closable.vue?raw'
import ArrowActionDemo from './demos/arrow-action.vue'
import arrowActionCode from './demos/arrow-action.vue?raw'
import CenterDemo from './demos/center.vue'
import centerCode from './demos/center.vue?raw'
import TitleDescriptionDemo from './demos/title-description.vue'
import titleDescriptionCode from './demos/title-description.vue?raw'
import IconDescriptionDemo from './demos/icon-description.vue'
import iconDescriptionCode from './demos/icon-description.vue?raw'
import CustomStyleDemo from './demos/custom-style.vue'
import customStyleCode from './demos/custom-style.vue?raw'
import CustomEffectDemo from './demos/custom-effect.vue'
import customEffectCode from './demos/custom-effect.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="alert-demo">
    <h1>Alert 组件用例</h1>
    <p>抽离自 admin-school-dashboard 的 Alert。</p>
    <KTab v-model="tab" class="alert-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock
      title="四种变体"
      description="effect: light（白底+阴影）/ plain（浅底+深字）/ dark（实色+白字）/ dark+border。"
      :code="variantsCode"
    >
      <VariantsDemo />
    </DemoBlock>

    <DemoBlock title="类型（浅色背景）" description="effect=plain，type 浅底 + 深字。" :code="typesLightCode">
      <TypesLightDemo />
    </DemoBlock>

    <DemoBlock
      title="类型（深色背景）"
      description="effect=dark，type 实色 + 白字（参考 button type 色）。"
      :code="typesDarkCode"
    >
      <TypesDarkDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="size: mini / small / medium / large。" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="可关闭" description="closable + @close。" :code="closableCode">
      <ClosableDemo />
    </DemoBlock>

    <DemoBlock title="带箭头 / 操作" description="show-arrow + #action slot。" :code="arrowActionCode">
      <ArrowActionDemo />
    </DemoBlock>

    <DemoBlock title="文字居中" description="center prop，content 居中。" :code="centerCode">
      <CenterDemo />
    </DemoBlock>

    <DemoBlock title="文字描述" description="slot 内 alert__title + alert__description 两行式。" :code="titleDescriptionCode">
      <TitleDescriptionDemo />
    </DemoBlock>

    <DemoBlock title="带图标和描述" description="icon + title + description。" :code="iconDescriptionCode">
      <IconDescriptionDemo />
    </DemoBlock>

    <DemoBlock title="自定义样式" description="custom-class 附加到 Alert 根，用 :deep 覆盖外观。" :code="customStyleCode">
      <CustomStyleDemo />
    </DemoBlock>

    <DemoBlock
      title="无type背景版"
      description="effect 默认为空或 custom，默认白底+描边+文字，无type色背景。"
      :code="customEffectCode"
    >
      <CustomEffectDemo />
    </DemoBlock>

    <section class="alert-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 语义与视觉分离：type × effect 两个正交维度</h3>
        <p class="impl__p">
          <code>type</code> 管语义（5 种），<code>effect</code> 管呈现强度（浅底 / 描边 / 深底 / 自定义）。
          拆成两个维度后，5 × 4 的组合不需要 20 个枚举值，新增一种语义色也不用为四种呈现各写一遍样式。
        </p>
        <DocCode :code="codeTypeEffect" lang="ts" title="设计：两个正交维度" />

        <h3 class="impl__h3">02 语义到图标：映射表，不是 if 分支</h3>
        <p class="impl__p">
          图标只跟 <code>type</code> 有关，与 <code>effect</code> / <code>size</code> 无关，
          所以用一张静态映射表。业务可用 <code>icon</code> 覆盖图形而保留配色 ——
          语义与表现依然分离。
        </p>
        <DocCode :code="codeIconMap" lang="ts" title="实现：图标映射" />

        <h3 class="impl__h3">03 closable：只通知，不自己消失</h3>
        <p class="impl__p">
          组件<b>不维护"我是否可见"</b>，点关闭只 <code>emit('close')</code>，
          由业务决定 <code>v-if</code> / <code>v-show</code> / 从数组移除。
          内置内部 <code>visible</code> 会让"关闭前二次确认""关闭后可恢复"这类需求无法实现，
          控制权应留在外部。
        </p>
        <DocCode :code="codeClosable" lang="ts" title="实现：关闭语义" />

        <h3 class="impl__h3">04 布局：图标 / 内容 / 操作三段式</h3>
        <p class="impl__p">
          主体是三段 flex：图标 → 内容（<b><code>flex: 1</code></b> 撑开）→ 操作区。
          内容必须能撑开，否则多行文案会把 action 挤到奇怪位置；
          <code>center</code> 只改对齐方式，不引入新的 DOM 层级。
        </p>
        <DocCode :code="codeLayout" lang="vue" title="实现：三段布局" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有自动关闭</b>：Alert 是内联横幅，不像 Notice 那样定时消失。</li>
          <li><b>没有动画</b>：关闭是立即移除，没有高度收起过渡。</li>
          <li><b>无障碍不完整</b>：缺 <code>role="alert"</code> / <code>aria-live</code>，
            动态出现的告警不会被读屏器主动播报。</li>
          <li><b>effect="custom" 需要业务自己写全套颜色</b>，组件不提供部分覆盖（比如只改底色）。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 为什么把 type 和 effect 拆开？</dt>
          <dd>语义与呈现正交：拆开后组合不需要枚举，新增语义色只加一个色相 token，四种呈现自动复用。</dd>
          <dt>Q2 closable 为什么不做内部 visible？</dt>
          <dd>会让组件自己消失，业务无法做二次确认或恢复；只 emit 才能把控制权留给外部。</dd>
          <dt>Q3 内容区为什么必须 flex: 1？</dt>
          <dd>多行文案时撑开中间段，避免操作区被挤到中间或换行错位。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.alert-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: #666;
  }

  &__api {
    margin-top: 32px;
  }

  :deep(.demo-block__body) {
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  :deep(.alert__title) {
    display: block;
    font-weight: 600;
  }

  :deep(.alert__description) {
    display: block;
    font-weight: 400;
    color: #666;
  }

  :deep(.alert.my-alert) {
    background: #6c5ce7;
    color: #fff;
    border-color: #6c5ce7;
  }
}

.alert-demo__tabs {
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
