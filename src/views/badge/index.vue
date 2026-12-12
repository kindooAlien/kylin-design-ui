<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeVisible, codeOverflow, codeStandalone, codeStatus } from './impl-snippets'
import { apiProps, apiEvents, apiSlots } from './api-data'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import StandaloneDemo from './demos/standalone.vue'
import standaloneCode from './demos/standalone.vue?raw'
import StatusDemo from './demos/status.vue'
import statusCode from './demos/status.vue?raw'
import DynamicDemo from './demos/dynamic.vue'
import dynamicCode from './demos/dynamic.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="badge-demo">
    <h1>Badge 徽标数</h1>
    <p>
      图标右上角的圆形徽标数字，一般出现在通知图标或头像的右上角，
      用于显示需要处理的消息条数。支持封顶数字（99+）、小红点、
      状态点（processing 带光环动画）、位置偏移与独立使用。
    </p>
    <KTab v-model="tab" class="badge-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock
      title="基本"
      description="count 为 0 默认隐藏（showZero 显示）；超过 overflowCount 显示 99+；dot 小红点；offset 偏移；size 小号；count 插槽可完全自定义徽标内容"
      :code="basicCode"
    >
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="独立使用" description="不包裹任何元素即是独立展示，color / style 自定义颜色" :code="standaloneCode">
      <StandaloneDemo />
    </DemoBlock>

    <DemoBlock title="状态点" description="status 表示不同状态，配 text 显示说明文字；processing 有扩散光环动画" :code="statusCode">
      <StatusDemo />
    </DemoBlock>

    <DemoBlock title="动态" description="展示数字与红点的动态变化效果" :code="dynamicCode">
      <DynamicDemo />
    </DemoBlock>

    <section class="badge-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 可见性：三种形态三条判定路</h3>
        <p class="impl__p">
          状态点恒显；红点看「有没有传 count / 是否大于 0 / showZero」；数字看
          <code>count &gt; 0 || showZero</code>。三条路混在一起写必然出错。
        </p>
        <p class="impl__p">
          <b>0 默认隐藏</b>是有意的：未读 0 条还挂个"0"是最常见的视觉噪音，
          <code>showZero</code> 留给"确实要表达 0"的场景。
        </p>
        <DocCode :code="codeVisible" lang="ts" title="实现：可见性判定" />

        <h3 class="impl__h3">02 溢出截断：99+ 是展示层的事</h3>
        <p class="impl__p">
          超长数字会把角标撑宽、盖住内容，所以封顶成 <code>99+</code>。
          注意判断用 <code>&gt;</code> 而不是 <code>&gt;=</code>：
          <code>overflowCount=99</code> 时 99 显示 "99"、100 才显示 "99+"。
          <b>只截断展示值</b>，<code>count</code> 本身不变，业务拿到的仍是真实数值。
        </p>
        <DocCode :code="codeOverflow" lang="ts" title="实现：封顶展示" />

        <h3 class="impl__h3">03 易错点：独立使用会绝对定位跑飞</h3>
        <p class="impl__p">
          包在内容外时要 <code>position: relative</code> + 角标绝对定位；
          没有内容时若还绝对定位，角标会去找"最近的非 static 祖先"，
          <b>跑到页面角落</b>。所以必须先判断有没有默认插槽。
        </p>
        <DocCode :code="codeStandalone" lang="ts" title="实现：两种用法" />

        <h3 class="impl__h3">04 语义分离：status 不是 count 的另一种样式</h3>
        <p class="impl__p">
          <code>status</code> 是「状态点 + 文字」（运行中/异常），与数字角标是两套语义，
          样式也不共用。processing 的扩散光环用 <code>transform + opacity</code> 动画，
          不改宽高，避免每帧重排。
        </p>
        <DocCode :code="codeStatus" lang="vue" title="实现：状态点" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>角标位置只有右上</b>，不支持自定义 offset（需业务用 <code>style</code> 覆盖）。</li>
          <li><b>没有动画进出的数字切换</b>，count 变化是直接替换。</li>
          <li><b>status 文案只有 <code>text</code> 一个属性</b>，复杂内容要自己拼。</li>
          <li><b>无 <code>aria-label</code></b>，读屏器读不到"有 3 条未读"这类信息。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 徽标 0 为什么不显示？</dt>
          <dd>0 角标是视觉噪音，默认隐藏；需要明确表达 0 时用 showZero。</dd>
          <dt>Q2 99+ 是怎么做的？</dt>
          <dd>展示层截断：count &gt; overflowCount 时渲染 <code>\${overflowCount}+</code>，数据本身不截断。</dd>
          <dt>Q3 单独使用 Badge 为什么会跑到页面角落？</dt>
          <dd>角标是绝对定位，没有内容容器时参照了最近的非 static 祖先；要先判断有无默认插槽。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped>
.badge-demo {
  padding: 24px;
}

.badge-demo h1 {
  margin-bottom: 8px;
}

.badge-demo > p {
  margin: 0 0 24px;
  color: #666;
}

.badge-demo__api {
  margin-top: 32px;
}

.badge-demo__tabs {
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
