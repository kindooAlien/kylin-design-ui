<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeLayer, codeIntensity, codeColors, codeClose } from './impl-snippets'
import { apiProps, apiEvents, apiSlots } from './api-data'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import SizeDemo from './demos/size.vue'
import sizeCode from './demos/size.vue?raw'
import ThemeDemo from './demos/theme.vue'
import themeCode from './demos/theme.vue?raw'
import ClosableDemo from './demos/closable.vue'
import closableCode from './demos/closable.vue?raw'
import IconDemo from './demos/icon.vue'
import iconCode from './demos/icon.vue?raw'
import RoundedDemo from './demos/rounded.vue'
import roundedCode from './demos/rounded.vue?raw'
import DisabledDemo from './demos/disabled.vue'
import disabledCode from './demos/disabled.vue?raw'
import CustomColorDemo from './demos/custom-color.vue'
import customColorCode from './demos/custom-color.vue?raw'
import ClickEventDemo from './demos/click-event.vue'
import clickEventCode from './demos/click-event.vue?raw'
import SlotsDemo from './demos/slots.vue'
import slotsCode from './demos/slots.vue?raw'
import CombinationDemo from './demos/combination.vue'
import combinationCode from './demos/combination.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="tag-demo">
    <h1>Tag 组件用例</h1>
    <p>用于标记和选择的标签组件。支持多种类型、尺寸、状态和自定义样式。适合用于分类、标签选择、状态标记等场景。</p>
    <KTab v-model="tab" class="tag-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="type 类型：default / primary / success / info / warning / error" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock
      title="尺寸"
      description="size：small（紧凑）、default（标准）、large（大标签）；可通过 sizeNum 自定义字体大小"
      :code="sizeCode"
    >
      <SizeDemo />
    </DemoBlock>

    <DemoBlock
      title="主题模式"
      description="dark（实心）、plain（线框）、默认（浅底白字）"
      :code="themeCode"
    >
      <ThemeDemo />
    </DemoBlock>

    <DemoBlock
      title="可关闭标签"
      description="closable 属性开启关闭功能，右上角显示关闭图标，点击时触发 close 事件"
      :code="closableCode"
    >
      <ClosableDemo />
    </DemoBlock>

    <DemoBlock
      title="带图标"
      description="icon 属性传 iconfont 名称，通过 slot + KIcon 组件展示"
      :code="iconCode"
    >
      <IconDemo />
    </DemoBlock>

    <DemoBlock
      title="圆角"
      description="rounded 属性开启圆角，使标签呈现更圆润的视觉效果"
      :code="roundedCode"
    >
      <RoundedDemo />
    </DemoBlock>

    <DemoBlock
      title="禁用状态"
      description="disabled 设置为 true，标签变透明、不可交互，禁用 close 和 click"
      :code="disabledCode"
    >
      <DisabledDemo />
    </DemoBlock>

    <DemoBlock
      title="自定义颜色"
      description="color 文字颜色，backgroundColor 背景色，适合自定义主题或品牌色"
      :code="customColorCode"
    >
      <CustomColorDemo />
    </DemoBlock>

    <DemoBlock
      title="点击事件"
      description="click 事件处理交互，点击 Tag 时触发，disabled 时不会触发"
      :code="clickEventCode"
    >
      <ClickEventDemo />
    </DemoBlock>

    <DemoBlock
      title="自定义内容（Slots）"
      description="支持使用 slots 添加自定义内容，prefix 和 suffix slot 用于在主内容前后添加额外元素"
      :code="slotsCode"
    >
      <SlotsDemo />
    </DemoBlock>

    <DemoBlock
      title="标签组合展示"
      description="综合运用不同属性，展示多种风格的标签，适配各类设计场景"
      :code="combinationCode"
    >
      <CombinationDemo />
    </DemoBlock>

    <section class="tag-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 属性分层：语义 / 强度 / 尺寸三层正交</h3>
        <p class="impl__p">
          <code>type</code>（6 种语义）× <code>dark/plain</code>（强度）× <code>size</code>（三档尺寸）
          各管一件事，互不干扰。拆开后不需要 54 个枚举值；
          <code>sizeNum</code> 还能覆盖 <code>size</code>，用于「字号跟父级一致」这类精细控制。
        </p>
        <DocCode :code="codeLayer" lang="ts" title="设计：三层正交" />

        <h3 class="impl__h3">02 三种强度：取同一语义色的不同位置</h3>
        <p class="impl__p">
          默认是浅底深字（背景取 <code>*-light</code> token）、<code>dark</code> 是深底白字、
          <code>plain</code> 是透明底 + 同色描边与文字。
          样式层用「语义类 + 强度类」组合，<b>不给每种组合各写一条</b>，
          否则增删语义色时要改 3 处。
        </p>
        <DocCode :code="codeIntensity" lang="scss" title="实现：强度组合" />

        <h3 class="impl__h3">03 自定义颜色：三色分开传</h3>
        <p class="impl__p">
          <code>color</code> / <code>backgroundColor</code> / <code>borderColor</code>
          三个独立属性，而不是一个 color 包打天下 ——
          「只改背景」「只改描边」都是常见需求，单属性表达不了，业务就只能写内联样式绕开组件。
          自定义色属于完全接管，不再参与 dark/plain 推导。
        </p>
        <DocCode :code="codeColors" lang="ts" title="实现：自定义颜色" />

        <h3 class="impl__h3">04 易错点：关闭按钮必须阻断冒泡</h3>
        <p class="impl__p">
          标签本身常可点击（如点击筛选），关闭按钮在内部，不
          <code>stopPropagation</code> 会<b>同时触发「关闭」和「点击标签」</b>。
          另外 <code>disabled</code> 只加样式拦不住事件，必须在 handler 里再判一次。
        </p>
        <DocCode :code="codeClose" lang="ts" title="实现：关闭与冒泡" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>不做内部隐藏</b>：<code>closable</code> 只 emit，移除由业务负责（同 Alert）。</li>
          <li><b>自定义色与主题解耦</b>：暗色模式下传死色值不会自动适配，需业务自己判断。</li>
          <li><b>没有长文本截断策略</b>：超长 label 会撑开容器，需外部限制宽度 + ellipsis。</li>
          <li><b>无 <code>aria-label</code> 描述关闭动作</b>，读屏器只会读到图标。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 Tag 的样式维度怎么拆？</dt>
          <dd>type（语义）× dark/plain（强度）× size（尺寸）三层正交，避免枚举爆炸，新增语义色只加一处。</dd>
          <dt>Q2 为什么自定义颜色要三个属性？</dt>
          <dd>「只改背景/只改描边」是常见需求，单 color 无法表达，会逼业务写内联样式绕过组件。</dd>
          <dt>Q3 关闭按钮为什么要 stopPropagation？</dt>
          <dd>标签通常可点击，不阻断冒泡会同时触发关闭与点击两个动作。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.tag-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  .tag-demo__api {
    margin-top: 32px;
  }

  > p {
    margin: 0 0 24px;
    color: #666;
  }

  :deep(.demo-block__body) {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
}

.tag-demo__tabs {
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
