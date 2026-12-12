<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeControlled, codeAria, codeSize } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import DisabledDemo from './demos/disabled.vue'
import disabledCode from './demos/disabled.vue?raw'
import SizesDemo from './demos/sizes.vue'
import sizesCode from './demos/sizes.vue?raw'
import LabelDemo from './demos/label.vue'
import labelCode from './demos/label.vue?raw'
import ColorDemo from './demos/color.vue'
import colorCode from './demos/color.vue?raw'
import ChangeEventDemo from './demos/change-event.vue'
import changeEventCode from './demos/change-event.vue?raw'
import AccessibilityDemo from './demos/accessibility.vue'
import accessibilityCode from './demos/accessibility.vue?raw'
import CombinationsDemo from './demos/combinations.vue'
import combinationsCode from './demos/combinations.vue?raw'
import { apiProps, apiEvents } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="switch-demo">
    <h1>Switch 组件用例</h1>
    <p>开关选择器。用于在两个互斥的状态之间进行切换。
      支持不同尺寸、禁用状态、自定义颜色、标签文本等丰富的配置选项。</p>
    <KTab v-model="tab" class="switch-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="v-model 双向绑定，最简单的开关用法。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="禁用状态" description="disabled 为 true 时，开关不可点击，显示为灰色禁用状态。" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <DemoBlock title="不同尺寸" description="size 属性提供 small（小）、default（默认）、large（大）三种尺寸，适配不同的使用场景。" :code="sizesCode">
      <SizesDemo />
    </DemoBlock>

    <DemoBlock
      title="显示标签"
      description="showLabel 控制是否显示标签文本，通过 activeText 和 inactiveText 自定义标签内容。"
      :code="labelCode"
    >
      <LabelDemo />
    </DemoBlock>

    <DemoBlock
      title="自定义颜色"
      description="通过 activeColor 和 inactiveColor 自定义开关的背景颜色，创造个性化的主题效果。"
      :code="colorCode"
    >
      <ColorDemo />
    </DemoBlock>

    <DemoBlock title="change 事件" description="switch 状态改变时触发 change 事件，可以通过事件处理器响应用户的切换操作。" :code="changeEventCode">
      <ChangeEventDemo />
    </DemoBlock>

    <DemoBlock
      title="无障碍访问"
      description="Switch 组件支持 aria-checked 和 aria-label 属性，为屏幕阅读器用户提供更好的无障碍体验。"
      :code="accessibilityCode"
    >
      <AccessibilityDemo />
    </DemoBlock>

    <DemoBlock
      title="不同组合展示"
      description="各种属性和状态的组合效果，展示 Switch 组件的灵活性和多样性。"
      :code="combinationsCode"
    >
      <CombinationsDemo />
    </DemoBlock>

    <section class="switch-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 受控：只 emit，不自己改状态</h3>
        <p class="impl__p">
          是否选中完全由 <code>modelValue</code> 决定，点击只 <code>emit</code>。
          一个容易漏的点：<b><code>loading</code> 也要拦截</b> ——
          它表示「正在提交这次切换」，此时再点会发出两个互相矛盾的请求。
        </p>
        <DocCode :code="codeControlled" lang="ts" title="实现：受控切换" />

        <h3 class="impl__h3">02 语义：外观自绘，语义挂原生 button</h3>
        <p class="impl__p">
          视觉是自绘的圆点 + 轨道，但根元素用原生 <code>button</code> 并加
          <code>role="switch"</code> + <code>aria-checked</code>：
          自带键盘可达（Tab / Enter / Space）与 disabled 语义。
          换成 <code>div</code> 就要自己补 <code>tabindex</code>、
          <code>keydown</code>、<code>aria-disabled</code>，很容易漏。
        </p>
        <DocCode :code="codeAria" lang="vue" title="实现：语义与可访问性" />

        <h3 class="impl__h3">03 尺寸：只改三个 CSS 变量</h3>
        <p class="impl__p">
          尺寸只影响「轨道宽、轨道高、圆点直径」，全部走 CSS 变量，
          不在 JS 里算样式 —— 这样换主题/尺寸时不用重渲染。
        </p>
        <DocCode :code="codeSize" lang="scss" title="实现：尺寸变量" />

        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>没有 <code>beforeChange</code> 钩子</b>：无法实现「异步确认后再切换」
            （AntD 的 <code>beforeChange</code> 可以返回 Promise 拦截）。</li>
          <li><b>没有 loading 时只留一个圆点的过渡效果</b>，只有禁用态。</li>
          <li><b>文案用 <code>activeText / inactiveText</code></b>，长文案会撑破轨道宽度。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 开关为什么要用 button 而不是 div？</dt>
          <dd>原生 button 自带键盘可达与 disabled 语义，再补 <code>role="switch"</code> + <code>aria-checked</code> 即可；div 要自己实现全部。</dd>
          <dt>Q2 受控开关要注意什么？</dt>
          <dd>只 emit 不自改；disabled 与 loading 都要拦截点击，避免并发冲突。</dd>
          <dt>Q3 想做「异步确认后再切换」怎么办？</dt>
          <dd>当前没有 beforeChange 钩子，只能业务侧包一层：先弹确认，成功后再改 modelValue。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.switch-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  .switch-demo__api {
    margin-top: 32px;
  }

  > p {
    margin: 0 0 24px;
    color: #666;
  }

  :deep(.demo-block__body) {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
}

.switch-demo__tabs {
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
