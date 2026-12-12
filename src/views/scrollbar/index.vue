<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeCustom, codeThumb, codeHide } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import HorizontalDemo from './demos/horizontal.vue'
import horizontalCode from './demos/horizontal.vue?raw'
import BothDirectionsDemo from './demos/both-directions.vue'
import bothDirectionsCode from './demos/both-directions.vue?raw'
import TypeDemo from './demos/type.vue'
import typeCode from './demos/type.vue?raw'
import ThumbColorDemo from './demos/thumb-color.vue'
import thumbColorCode from './demos/thumb-color.vue?raw'
import ProgrammaticDemo from './demos/programmatic.vue'
import programmaticCode from './demos/programmatic.vue?raw'
import HideDelayDemo from './demos/hide-delay.vue'
import hideDelayCode from './demos/hide-delay.vue?raw'
import MaxHeightDemo from './demos/max-height.vue'
import maxHeightCode from './demos/max-height.vue?raw'
import { apiProps, apiEvents, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="scrollbar-demo">
    <h1>ScrollBar 组件用例</h1>
    <p>参考 Element Plus 风格，自定义滚动条提供更好的视觉效果和交互体验。</p>

    <!-- 基础用法 -->
    <KTab v-model="tab" class="sb__tabs">
      <KTabPane k="demo" label="组件用例">
    <DemoBlock title="基础用法" description="固定高度，超出时显示滚动条。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <!-- 水平滚动 -->
    <DemoBlock title="横向滚动" description="内容宽度超出容器时显示水平滚动条。" :code="horizontalCode">
      <HorizontalDemo />
    </DemoBlock>

    <!-- 双向滚动 -->
    <DemoBlock title="双向滚动" description="同时支持水平和垂直滚动。" :code="bothDirectionsCode">
      <BothDirectionsDemo />
    </DemoBlock>

    <!-- Type 类型 -->
    <DemoBlock title="Type 类型" description="通过 type 属性快速设置主题色滚动条。" :code="typeCode">
      <TypeDemo />
    </DemoBlock>

    <!-- 自定义滚动条颜色 -->
    <DemoBlock title="自定义滚动条颜色" description="通过 thumbColor 属性自定义滚动条颜色。" :code="thumbColorCode">
      <ThumbColorDemo />
    </DemoBlock>

    <!-- 编程式控制 -->
    <DemoBlock title="编程式控制" description="通过 expose 的方法控制滚动位置。" :code="programmaticCode">
      <ProgrammaticDemo />
    </DemoBlock>

    <!-- 滚动条隐藏延迟 -->
    <DemoBlock title="滚动条隐藏延迟" description="通过 hideDelay 属性设置鼠标离开后滚动条隐藏的延迟时间。" :code="hideDelayCode">
      <HideDelayDemo />
    </DemoBlock>

    <!-- 最大高度自适应 -->
    <DemoBlock title="最大高度自适应" description="使用 maxHeight 属性，内容较少时自适应高度。" :code="maxHeightCode">
      <MaxHeightDemo />
    </DemoBlock>

    <section class="scrollbar-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 为什么自绘滚动条</h3>
        <p class="impl__p">
          原生滚动条在各平台样式差异大、无法统一到设计规范，所以容器隐藏原生条
          （<code>scrollbar-width: none</code> + <code>::-webkit-scrollbar{display:none}</code>），
          再用绝对定位的 thumb 自己画。隐藏后滚动能力仍在，只是"看得见的条"换了实现。
        </p>
        <DocCode :code="codeCustom" lang="scss" title="实现：隐藏原生条" />

        <h3 class="impl__h3">02 核心算法：thumb 的比例换算</h3>
        <p class="impl__p">
          thumb 高度 = <code>视口高 / 内容总高 × 轨道高</code>，
          位置 = <code>scrollTop / (内容总高 - 视口高) × (轨道高 - thumb 高)</code>。
          thumb 高度要设下限（内容极长时否则细如发丝）；两个分母都要防 0。
          拖拽则是反向换算：thumb 移 1px 对应的 scrollTop 增量是
          <code>(内容高 - 视口高) / (轨道高 - thumb高)</code>。
        </p>
        <DocCode :code="codeThumb" lang="ts" title="算法：比例与反算" />

        <h3 class="impl__h3">03 延迟隐藏：macOS 风格</h3>
        <p class="impl__p">
          滚动时显示、停止后延迟隐藏（默认 400ms），避免滚动条常驻挡内容。
          定时器必须在卸载时清掉，否则组件销毁后回调仍会改状态。
        </p>
        <DocCode :code="codeHide" lang="ts" title="实现：延迟隐藏" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>内容高度变化不会自动重算</b>：图片异步加载撑高容器后，thumb 比例会失准，需要 ResizeObserver 补。</li>
          <li><b>触摸板/触屏的原生惯性滚动</b>与自绘条可能不同步（滚动位置靠 scroll 事件回读）。</li>
          <li><b>水平滚动条的样式与竖直共用一套</b>，复杂布局下可能需要分别定制。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 自定义滚动条的 thumb 尺寸怎么算？</dt>
          <dd><code>视口高 / 内容高 × 轨道高</code>，位置按 <code>scrollTop</code> 占比映射，并设最小高度。</dd>
          <dt>Q2 隐藏原生滚动条后还能滚吗？</dt>
          <dd>能，<code>overflow: auto</code> 仍在，只是隐藏了可见的条，滚动能力不受影响。</dd>
          <dt>Q3 拖拽 thumb 怎么换算到 scrollTop？</dt>
          <dd>按 <code>(内容高-视口高)/(轨道高-thumb高)</code> 的比例反向乘，注意分母为 0 的边界。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.scrollbar-demo {
  padding: 24px;


  .scrollbar-demo__api {
    margin-top: 32px;
  }

  > p {
    margin: 0 0 32px;
    color: var(--k-color-text-secondary);
    font-size: 14px;
  }
}

.sb__tabs {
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
