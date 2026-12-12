<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeAlign, codeNormalize, codeRange, codeDots, codePercent } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import EventDemo from './demos/event.vue'
import TooltipDemo from './demos/tooltip.vue'
import MarksDemo from './demos/marks.vue'
import VerticalDemo from './demos/vertical.vue'
import DifficultyDemo from './demos/difficulty.vue'
import EditableDemo from './demos/editable.vue'
import DisabledHandleDemo from './demos/disabled-handle.vue'
import DisabledDemo from './demos/disabled.vue'
import basicCode from './demos/basic.vue?raw'
import eventCode from './demos/event.vue?raw'
import tooltipCode from './demos/tooltip.vue?raw'
import marksCode from './demos/marks.vue?raw'
import verticalCode from './demos/vertical.vue?raw'
import difficultyCode from './demos/difficulty.vue?raw'
import editableCode from './demos/editable.vue?raw'
import disabledHandleCode from './demos/disabled-handle.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import { apiProps, apiEmits, apiSlots } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="slider-demo">
    <h1>Slider 组件用例</h1>
    <p>
      滑动型输入器，在数值区间内通过拖动滑块选取值；支持单值 / 双滑块、步长对齐、
      刻度标记、值提示与垂直方向。
    </p>
    <KTab v-model="tab" class="sl-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="v-model 绑定当前值，拖动滑块或点击轨道直接定位；悬浮 / 拖动时显示当前值提示。" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="事件" description="拖动过程中持续触发 change，松手后触发 afterChange —— 表单提交时机建议放在 afterChange。" :code="eventCode">
      <EventDemo />
    </DemoBlock>

    <DemoBlock title="自定义提示" description="formatTooltip 自定义 tooltip 内容；tooltipOpen 让气泡常显（配合 range 双滑块）；step 步长下取值自动对齐。" :code="tooltipCode">
      <TooltipDemo />
    </DemoBlock>

    <DemoBlock title="带标签的滑块" description="marks 在指定数值位置显示刻度点与标签，点击标签可定位；dots 按 step 在轨道上铺开刻度点（已选区间内高亮）。" :code="marksCode">
      <MarksDemo />
    </DemoBlock>

    <DemoBlock title="分阶段配色" description="color 支持按当前值取色的函数，轨道 / 滑块 / 激活刻度点随阶段变色；marks 每个标签可用 style 单独配色。" :code="difficultyCode">
      <DifficultyDemo />
    </DemoBlock>

    <DemoBlock title="动态增减节点" description="editable（配合 range）开启后：点击轨道添加节点，把节点拖出轨道两端、或对节点按 Delete / Backspace 删除；minCount / maxCount 限制节点数量。" :code="editableCode">
      <EditableDemo />
    </DemoBlock>

    <DemoBlock title="禁用指定滑块" description="disabled 传 boolean 数组可单独禁用 range 下指定下标的滑块；被禁用的滑块不可拖动，作为移动边界存在，其他滑块无法越过。" :code="disabledHandleCode">
      <DisabledHandleDemo />
    </DemoBlock>

    <DemoBlock title="垂直" description="vertical 开启垂直模式，需显式给组件设置高度；与 range 组合可做双端区间选择。" :code="verticalCode">
      <VerticalDemo />
    </DemoBlock>

    <DemoBlock title="禁用" description="disabled 后不可拖动、点击与键盘调整，仅展示当前值。" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <!-- API 文档 -->
    <section class="slider-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 吸附算法：为什么要先减 min</h3>
        <p class="impl__p">
          核心公式 <code>min + Math.round((n - min) / step) * step</code>。
          <b>必须先减 <code>min</code></b>：直接 <code>round(n / step) * step</code> 时，
          若 <code>min</code> 不是 step 的整数倍（如 min=5、step=10），
          吸附结果会落在 0、10、20… 上，全部跑出合法区间。
        </p>
        <DocCode :code="codeAlign" lang="ts" title="算法：按 step 吸附" />

        <h3 class="impl__h3">02 归一化四道关：外部值不可信</h3>
        <p class="impl__p">
          外部值要按顺序过：数值转换（非法值兜底）→ 钳制 → 按 step 对齐 → range 保持升序。
          <b>顺序不能反</b>：先对齐再钳制可能把值顶出边界（对齐会上下推动数值）。
        </p>
        <DocCode :code="codeNormalize" lang="ts" title="算法：归一化" />

        <h3 class="impl__h3">03 双滑块：不能交叉，也不能交换</h3>
        <p class="impl__p">
          拖动时把值夹在「邻居与边界」之间。用<b>夹住</b>而不是交换两个值 ——
          交换会让把手在越界瞬间跳位，体验很怪。
        </p>
        <DocCode :code="codeRange" lang="ts" title="实现：range 限制" />

        <h3 class="impl__h3">04 dots 刻度：1e-9 容差不是随手写的</h3>
        <p class="impl__p">
          <code>for (v = min; v &lt;= max + 1e-9; v += step)</code>：
          浮点累加会让最后一次比较失败（min=0、step=0.1、max=1 时累加到 0.9999999999999999），
          最后一个刻度就丢了。更稳的是用整数索引循环再乘 step。
        </p>
        <DocCode :code="codeDots" lang="ts" title="痛点：浮点累加与容差" />

        <h3 class="impl__h3">05 位置换算：百分比是唯一布局依据</h3>
        <p class="impl__p">
          点击轨道时：坐标 → 比例 → 值 → 对齐 → 钳制，<b>顺序必须与 normalize 一致</b>，
          否则会出现「点这里却跳到别处」。
        </p>
        <DocCode :code="codePercent" lang="ts" title="实现：坐标换算" />

        <h3 class="impl__h3">06 已知取舍</h3>
        <ul class="impl__list">
          <li><b>只有水平/垂直</b>，不支持 3 个以上节点的区间选择。</li>
          <li><b>拖拽用鼠标/触摸事件模拟</b>，触屏跨元素拖动可能丢事件（应改 Pointer Events）。</li>
          <li><b>marks 标签重叠未避让</b>，刻度密集时会挤在一起。</li>
          <li><b>无障碍缺失</b>：无 <code>role="slider"</code> / <code>aria-valuenow</code>，键盘无法调节。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 滑块怎么吸附到 step？</dt>
          <dd><code>min + Math.round((n - min) / step) * step</code>，先减 min 才能适配非零起点。</dd>
          <dt>Q2 双滑块怎么防止交叉？</dt>
          <dd>拖动时夹在邻居与边界之间；不要用交换（会把手上跳位）。</dd>
          <dt>Q3 浮点 step 为什么少一个刻度？</dt>
          <dd>累加误差导致边界比较失败，加 1e-9 容差或用整数索引循环。</dd>
          <dt>Q4 点击轨道定位要注意什么？</dt>
          <dd>坐标→比例→值→对齐→钳制，顺序必须与外部值归一化一致。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.slider-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin-bottom: 24px;
    color: var(--k-color-text-secondary);
  }

  &__api {
    margin-top: 24px;

    h2 {
      margin-bottom: 12px;
    }
  }
}

.sl-demo__tabs {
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
