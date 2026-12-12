<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeStatus, codeIcon, codeLine } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import ErrorDemo from './demos/error.vue'
import errorCode from './demos/error.vue?raw'
import VerticalDemo from './demos/vertical.vue'
import verticalCode from './demos/vertical.vue?raw'
import ClickableDemo from './demos/clickable.vue'
import clickableCode from './demos/clickable.vue?raw'
import IconDemo from './demos/icon.vue'
import iconCode from './demos/icon.vue?raw'
import InlineDemo from './demos/inline.vue'
import inlineCode from './demos/inline.vue?raw'
import MiniDemo from './demos/mini.vue'
import miniCode from './demos/mini.vue?raw'
import GlobalStatusDemo from './demos/global-status.vue'
import globalStatusCode from './demos/global-status.vue?raw'
import { apiProps, apiEmits, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="steps-demo">
    <h1>Steps 组件用例</h1>
    <p>引导用户按照流程完成任务的导航条，参考 Ant Design Steps 设计。</p>
    <KTab v-model="tab" class="steps-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock
      title="基础用法"
      description="通过 :items 传入步骤数据，v-model:current 双向绑定当前步骤。"
      :code="basicCode"
    >
      <BasicDemo />
    </DemoBlock>

    <DemoBlock
      title="步骤运行错误"
      description="某一步出现错误时，将该项的 status 设为 error 即可。"
      :code="errorCode"
    >
      <ErrorDemo />
    </DemoBlock>

    <DemoBlock
      title="竖直方向的步骤条"
      description="direction 设为 vertical，圆点居左、文本在右侧，适合描述较长步骤信息。"
      :code="verticalCode"
    >
      <VerticalDemo />
    </DemoBlock>

    <DemoBlock
      title="可点击"
      description="clickable 开启后可直接点击任一步骤切换，配合 v-model:current 使用。"
      :code="clickableCode"
    >
      <ClickableDemo />
    </DemoBlock>

    <DemoBlock
      title="带图标的步骤条"
      description="items[].icon 指定 iconfont 图标名渲染在圆点内。"
      :code="iconCode"
    >
      <IconDemo />
    </DemoBlock>

    <DemoBlock
      title="左右结构"
      description="type 设为 inline，圆点居左、文本在右侧的水平排列。"
      :code="inlineCode"
    >
      <InlineDemo />
    </DemoBlock>

    <DemoBlock
      title="紧凑尺寸"
      description="size 设为 mini，圆形缩小到 20px，间距更紧凑。"
      :code="miniCode"
    >
      <MiniDemo />
    </DemoBlock>

    <DemoBlock
      title="全局状态"
      description="status 设为 success/error/warning 时，所有步骤统一为该状态，用于展示整体流程结果。"
      :code="globalStatusCode"
    >
      <GlobalStatusDemo />
    </DemoBlock>

    <section class="steps-demo__api">
      <h2>API</h2>
      <h3>KSteps Props</h3>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 状态优先级：五条规则逐层回退</h3>
        <p class="impl__p">
          每一步显示成什么状态，由优先级链决定：<b>单项 status → 全局 status（非 process）→
          索引小于当前 → 等于当前 → 其余</b>。
        </p>
        <p class="impl__p">
          关键细节：全局 status 必须<b>排除 process</b>。否则"当前步高亮"这条永远失效 ——
          所有步骤都会被覆盖成 process，看起来全是进行中。
        </p>
        <DocCode :code="codeStatus" lang="ts" title="算法：状态优先级" />

        <h3 class="impl__h3">02 图标与状态分离</h3>
        <p class="impl__p">
          状态决定语义（已完成/失败/进行中），图标只是表现层（<code>select-bold</code> 对勾等），
          分开维护后换视觉规范不用动状态逻辑。
          未完成的步骤显示<b>序号</b>而不是对勾 —— 序号承载"第几步"的导航信息。
        </p>
        <DocCode :code="codeIcon" lang="ts" title="实现：状态到图标" />

        <h3 class="impl__h3">03 连接线：跟左侧步骤的状态走</h3>
        <p class="impl__p">
          第 i 段连接线的颜色由第 i 个步骤是否 <code>finish</code> 决定。
          用同一个 <code>resolveStatus</code> 推导，保证<b>圆点与连接线永远一致</b>，
          不会出现"圆点是灰的、线却是蓝的"。
        </p>
        <DocCode :code="codeLine" lang="ts" title="实现：连接线联动" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有可点击导航</b>：步骤条只做展示，不能点某步跳转（需要业务自己加点击）。</li>
          <li><b>不支持分叉/回退分支</b>：线性流程之外的图形（如审批分支）要换流程图。</li>
          <li><b>竖向模式的连接线高度靠 CSS 撑</b>，内容高度不一致时会错位。</li>
          <li><b>无障碍缺失</b>：没有 <code>aria-current="step"</code>。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 步骤条的状态怎么推导？</dt>
          <dd>单项 status > 全局 status（排除 process）> 索引与当前比较，逐层回退。</dd>
          <dt>Q2 为什么全局 status 不能包含 process？</dt>
          <dd>process 是默认推导值，若当作覆盖会让"当前步高亮"失效，所有步骤都成进行中。</dd>
          <dt>Q3 连接线怎么和圆点保持一致？</dt>
          <dd>两者都调用同一个 resolveStatus，避免各算一遍导致状态错位。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.steps-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
  }

  :deep(.demo-block) {
    border: none;
    box-shadow: none;
  }

  &__api {
    margin-top: 56px;
    padding-top: 32px;
    border-top: 1px solid var(--k-color-border);

    h2 {
      margin: 0 0 20px;
      font-size: 20px;
      font-weight: 600;
    }

    h3 {
      margin: 0 0 12px;
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.steps-demo__tabs {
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