<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeFloat, codeClamp, codeStepBase, codeDisplay } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import controlsPositionCode from './demos/controls-position.vue?raw'
import sizeCode from './demos/size.vue?raw'
import stepCode from './demos/step.vue?raw'
import minMaxCode from './demos/min-max.vue?raw'
import precisionCode from './demos/precision.vue?raw'
import formatterCode from './demos/formatter.vue?raw'
import prefixSuffixCode from './demos/prefix-suffix.vue?raw'
import statusCode from './demos/status.vue?raw'
import disabledReadonlyCode from './demos/disabled-readonly.vue?raw'

import BasicDemo from './demos/basic.vue'
import ControlsPositionDemo from './demos/controls-position.vue'
import SizeDemo from './demos/size.vue'
import StepDemo from './demos/step.vue'
import MinMaxDemo from './demos/min-max.vue'
import PrecisionDemo from './demos/precision.vue'
import FormatterDemo from './demos/formatter.vue'
import PrefixSuffixDemo from './demos/prefix-suffix.vue'
import StatusDemo from './demos/status.vue'
import DisabledReadonlyDemo from './demos/disabled-readonly.vue'

const tab = ref("demo")
</script>

<template>
  <section class="input-number-demo">
    <h1>InputNumber 组件用例</h1>
    <p>仅允许输入数字，带增减按钮；支持左右灰底按钮与右侧上下箭头两种控件形态、step 步长、min / max 范围收敛、precision 精度、formatter 格式化展示与前缀后缀插槽，基于 KInput 组合实现。</p>
    <KTab v-model="tab" class="in-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="v-model 直接绑定 number，可通过按钮或键盘输入；清空时值为 null" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="按钮位置" description="controls-position 为 right 时上下箭头堆叠在右侧，hover 或聚焦时出现；默认左右两侧灰底按钮" :code="controlsPositionCode">
      <ControlsPositionDemo />
    </DemoBlock>

    <DemoBlock title="三种尺寸" description="size 控制整体高度，按钮宽度随尺寸收窄" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="步长 step" description="点击增减按钮按步长变化，支持小数步长" :code="stepCode">
      <StepDemo />
    </DemoBlock>

    <DemoBlock title="范围 min / max" description="输入超出范围时失焦自动收敛回边界，步进到边界后对应按钮禁用" :code="minMaxCode">
      <MinMaxDemo />
    </DemoBlock>

    <DemoBlock title="精度 precision" description="展示与步进结果都按 precision 取齐小数位" :code="precisionCode">
      <PrecisionDemo />
    </DemoBlock>

    <DemoBlock title="格式化展示" description="formatter 只改非输入态的展示，parser 负责把输入还原成数值，适合千分位、百分比等场景" :code="formatterCode">
      <FormatterDemo />
    </DemoBlock>

    <DemoBlock title="前缀后缀" description="#prefix / #suffix 插槽自定义输入框前后缀内容，可与右侧箭头等形态组合" :code="prefixSuffixCode">
      <PrefixSuffixDemo />
    </DemoBlock>

    <DemoBlock title="状态 status" description="status 为 primary / error / warning / success / info 时边框与聚焦阴影变色，适合表单校验场景" :code="statusCode">
      <StatusDemo />
    </DemoBlock>

    <DemoBlock title="禁用 / 只读 / 隐藏按钮" description="disabled 整体禁用；readonly 只读且隐藏增减按钮；controls 为 false 隐藏按钮纯手输" :code="disabledReadonlyCode">
      <DisabledReadonlyDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="input-number-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 浮点误差：toFixed 之前要先 toFixed(10)</h3>
        <p class="impl__p">
          <code>0.1 + 0.2 === 0.30000000000000004</code>，点两次「+」输入框里就出现一长串小数。
          解法是 <code>Number(n.toFixed(10))</code> 把机器误差压到 1e-10 以内，再按
          <code>precision</code> 四舍五入。
        </p>
        <p class="impl__p">
          为什么不直接 <code>n.toFixed(2)</code>？<code>1.005</code> 这类值的二进制表示偏小，
          直接取两位会得到 <code>1.00</code>；先做一次 10 位截断就稳定了。
          但这只是抹平机器误差，<b>不是业务精度</b> —— 金额仍应用整数分或 decimal 库。
        </p>
        <DocCode :code="codeFloat" lang="ts" title="算法：浮点修正" />

        <h3 class="impl__h3">02 钳制：先夹边界再按精度取整</h3>
        <p class="impl__p">
          顺序必须<b>先钳制后取整</b>。反过来的话取整可能把值推出边界
          （<code>max = 1.999</code>、<code>precision = 2</code> 时先取整得 <code>2.00</code>，再夹变成 1.999）。
        </p>
        <DocCode :code="codeClamp" lang="ts" title="算法：钳制顺序" />

        <h3 class="impl__h3">03 步进基准：空值时从哪开始加</h3>
        <p class="impl__p">
          用户可能先清空输入框（值为 <code>null</code>），按「+」时应从 <code>min</code> 起，
          而不是算成 <code>NaN</code>。<code>stepBase</code> 就是处理这个边界。
        </p>
        <DocCode :code="codeStepBase" lang="ts" title="实现：步进基准" />

        <h3 class="impl__h3">04 显示与存储分离：输入框里是字符串</h3>
        <p class="impl__p">
          <code>v-model</code> 是数字，输入框里必须是字符串，否则用户无法输入
          <code>1.</code>、<code>-</code> 这类中间态。所以<b>输入过程中不规范化</b>，
          规范化放到 blur 或按步进时 —— 否则敲个小数点就被吃掉。
        </p>
        <DocCode :code="codeDisplay" lang="ts" title="实现：显示与存储" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>只支持 number 精度</b>：无 decimal，金额场景应用整数分。</li>
          <li><b>长按连加没有加速</b>，匀速步进。</li>
          <li><b>不支持科学计数法/千分位输入</b>，大数值展示不友好。</li>
          <li><b><code>null</code> 与 <code>0</code> 展示上都可能是空串</b>，业务需自行区分。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 步进怎么避免 0.30000000000000004？</dt>
          <dd>每次运算后 <code>Number(n.toFixed(10))</code> 抹平机器误差，再按 precision 取整。</dd>
          <dt>Q2 toFixed 有什么坑？</dt>
          <dd>二进制表示导致 1.005 这类值舍入方向错误；先 toFixed(10) 再取整可规避。</dd>
          <dt>Q3 为什么输入过程中不规范化？</dt>
          <dd>会把 <code>1.</code> 立刻改成 <code>1</code>，小数无法输入；应在 blur/步进时处理。</dd>
          <dt>Q4 清空后点「+」为什么不能是 NaN？</dt>
          <dd>需要步进基准（min 或 0）兜底，否则 NaN 会写进 v-model。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.input-number-demo {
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

.in-demo__tabs {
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
