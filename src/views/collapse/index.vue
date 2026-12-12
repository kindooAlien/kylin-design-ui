<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeAccordion, codeControlled, codeHeight } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import accordionCode from './demos/accordion.vue?raw'
import ghostCode from './demos/ghost.vue?raw'
import nestedCode from './demos/nested.vue?raw'
import extraCode from './demos/extra.vue?raw'
import customIconCode from './demos/custom-icon.vue?raw'
import iconPlacementCode from './demos/icon-placement.vue?raw'
import noIconCode from './demos/no-icon.vue?raw'
import iconCollapsibleCode from './demos/icon-collapsible.vue?raw'

import BasicDemo from './demos/basic.vue'
import AccordionDemo from './demos/accordion.vue'
import GhostDemo from './demos/ghost.vue'
import NestedDemo from './demos/nested.vue'
import ExtraDemo from './demos/extra.vue'
import CustomIconDemo from './demos/custom-icon.vue'
import IconPlacementDemo from './demos/icon-placement.vue'
import NoIconDemo from './demos/no-icon.vue'
import IconCollapsibleDemo from './demos/icon-collapsible.vue'

const tab = ref("demo")
</script>

<template>
  <section class="collapse-demo">
    <h1>Collapse 组件用例</h1>
    <p>对复杂区域进行分组和隐藏，保持页面的整洁。items 数据驱动，v-model 支持多开与手风琴两种模式；内容区高度平滑过渡，交互样式与 Ant Design Collapse 对齐。</p>
    <KTab v-model="tab" class="collapse-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="items 数据驱动，v-model 绑定 key 数组允许多个面板同时展开；item 支持 disabled 禁用" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="手风琴模式" description="accordion 开启后同一时刻最多展开一个面板，v-model 为单个 key（全部收起时为 ''）" :code="accordionCode">
      <AccordionDemo />
    </DemoBlock>

    <DemoBlock title="幽灵折叠面板" description="ghost 模式下根节点与面板分割线全部无边框、完全透明，适合嵌在有背景色的容器里" :code="ghostCode">
      <GhostDemo />
    </DemoBlock>

    <DemoBlock title="面板嵌套" description="面板内容里再放一层 KCollapse；外层 items 不传 children 时可用默认作用域插槽按 item 渲染" :code="nestedCode">
      <NestedDemo />
    </DemoBlock>

    <DemoBlock title="面板额外内容" description="extra 渲染在标题栏右侧（箭头之前），交互元素记得阻止点击冒泡" :code="extraCode">
      <ExtraDemo />
    </DemoBlock>

    <DemoBlock title="自定义图标" description="expandIcon 作用域插槽自定义切换图标，参数 { item, active }" :code="customIconCode">
      <CustomIconDemo />
    </DemoBlock>

    <DemoBlock title="图标位置" description="expandIconPlacement 控制箭头位置：start 标题左侧（AntD 默认）/ end 整行最右（extra 之后）" :code="iconPlacementCode">
      <IconPlacementDemo />
    </DemoBlock>

    <DemoBlock title="无图标" description="showExpandIcon 为 false 时不渲染切换图标（默认箭头与 expandIcon 插槽都受控制）" :code="noIconCode">
      <NoIconDemo />
    </DemoBlock>

    <DemoBlock title="仅点击图标折叠" description="collapsible 为 icon 时点击标题栏无效，仅点击箭头才展开/收起；disabled 则完全不可交互折叠" :code="iconCollapsibleCode">
      <IconCollapsibleDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="collapse-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 手风琴不是另一种模式，而是「数组只留一个」</h3>
        <p class="impl__p">
          内部永远用<b>数组</b>表达"展开了哪些"，手风琴只是在写入时
          <code>arr.slice(0, 1)</code> 把数组截成 1 个。
          这样受控/非受控、单选/多选共用同一份状态模型。
          如果给手风琴单开一个 <code>ref&lt;string&gt;</code>，
          切换模式时就要写两套同步逻辑，必然出现"切到手风琴后面板还开着两个"。
        </p>
        <DocCode :code="codeAccordion" lang="ts" title="实现：状态模型" />

        <h3 class="impl__h3">02 受控与非受控：一个 ref，两种来源</h3>
        <p class="impl__p">
          <code>modelValue</code> 有值就跟外部走，没有就用 <code>defaultValue</code> 初始化。
          点击时先算 <code>next</code> 再 emit —— 注意 <b>emit 的形态跟着模式变</b>：
          手风琴发单值、多选发数组，贴合使用者的直觉，但内部始终是数组。
        </p>
        <DocCode :code="codeControlled" lang="ts" title="实现：双向绑定与切换" />

        <h3 class="impl__h3">03 难点：高度动画不能靠 height: auto</h3>
        <p class="impl__p">
          CSS 无法从 <code>height: 0</code> 过渡到 <code>auto</code>。三种解法各有代价：
          读 <code>scrollHeight</code> 显式设高（需 JS，结束后要还原 auto）、
          <code>grid-template-rows: 0fr → 1fr</code>（纯 CSS 但老浏览器不支持）、
          <code>max-height</code> 猜一个值（简单但超限会截断、速度不均）。
        </p>
        <DocCode :code="codeHeight" lang="scss" title="难点：展开动画" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>过渡中被再次点击</b>会产生竞态：高度还没走到位就反向，容易出现"卡在半高"。</li>
          <li><b>手风琴不支持"强制至少保持一个展开"</b>，点开着的那个会全部收起。</li>
          <li><b>没有动画完成事件</b>，业务想在展开后滚动定位需要自己用 setTimeout 兜。</li>
          <li><b>无障碍缺失</b>：没有 <code>aria-expanded</code> / <code>aria-controls</code>。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 手风琴怎么实现？</dt>
          <dd>内部仍用数组存展开项，手风琴在写入时只保留一个（slice(0,1)），emit 时按模式发单值或数组。</dd>
          <dt>Q2 height: auto 为什么不能过渡？</dt>
          <dd>auto 不是可插值的长度值；需要显式像素或 grid-template-rows 的 0fr→1fr 技巧。</dd>
          <dt>Q3 受控与非受控怎么统一？</dt>
          <dd>一个内部 ref 作为唯一状态，modelValue 有值就同步外部；点击只算 next 再 emit。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.collapse-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 56px;
    padding-top: 32px;
    border-top: 1px solid var(--k-color-border);

    h2 {
      margin: 0 0 16px;
      font-size: 20px;
      font-weight: 600;
    }
  }
}

.collapse-demo__tabs {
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
