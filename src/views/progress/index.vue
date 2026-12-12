<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeGeometry, codeAngle, codeGradient, codeIndeterminate } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import insideCode from './demos/inside.vue?raw'
import colorsCode from './demos/colors.vue?raw'
import circleCode from './demos/circle.vue?raw'
import customCode from './demos/custom.vue?raw'
import marksCode from './demos/marks.vue?raw'
import batteryCode from './demos/battery.vue?raw'
import gradientCode from './demos/gradient.vue?raw'
import stepsCode from './demos/steps.vue?raw'

import BasicDemo from './demos/basic.vue'
import InsideDemo from './demos/inside.vue'
import ColorsDemo from './demos/colors.vue'
import CircleDemo from './demos/circle.vue'
import CustomDemo from './demos/custom.vue'
import MarksDemo from './demos/marks.vue'
import BatteryDemo from './demos/battery.vue'
import GradientDemo from './demos/gradient.vue'
import StepsDemo from './demos/steps.vue'

const tab = ref("demo")
</script>

<template>
  <section class="progress-demo">
    <h1>Progress 组件用例</h1>
    <p>展示操作进度，告知用户当前状态和预期。percentage 必填（0-100），支持直线、环形、仪表盘三种形态。</p>
    <KTab v-model="tab" class="prog-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="percentage 控制进度；format 自定义文字；status 切换 success / warning / exception 语义色" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="进度条内显示百分比" description="text-inside 内嵌文字，不占额外空间，适合文件上传等场景；需配合较大的 strokeWidth" :code="insideCode">
      <InsideDemo />
    </DemoBlock>

    <DemoBlock title="自定义颜色" description="color 支持字符串、按进度分档的数组与函数三种方式，优先于 status 语义色" :code="colorsCode">
      <ColorsDemo />
    </DemoBlock>

    <DemoBlock title="环形与仪表盘" description="type 切换 circle / dashboard；width 控制直径、strokeWidth 控制环宽；status 时中心显示状态图标" :code="circleCode">
      <CircleDemo />
    </DemoBlock>

    <DemoBlock title="自定义内容与流动动画" description="默认插槽替换文字区域（作用域 { percentage }）；indeterminate 开启流动动画，适合未知进度的加载" :code="customCode">
      <CustomDemo />
    </DemoBlock>

    <DemoBlock title="打点" description="marks 在直线进度条上标记档位（如 60 及格、80 良好）；markPlacement 控制详情展示方式：hover 悬浮 / 打点上、下方文字；已达到的打点自动染进度色" :code="marksCode">
      <MarksDemo />
    </DemoBlock>

    <DemoBlock title="电量示例" description="color 函数按电量分档绿/黄/红，textInside 内嵌文字；充电中的电池用插槽把闪电图标替换进条内" :code="batteryCode">
      <BatteryDemo />
    </DemoBlock>

    <DemoBlock title="渐变色" description="color 传百分比键对象：line 生成 CSS 渐变、circle/dashboard 生成 SVG linearGradient；也支持直接传 CSS 渐变串（仅 line）" :code="gradientCode">
      <GradientDemo />
    </DemoBlock>

    <DemoBlock title="步骤进度" description="steps 开启步骤模式：line 变为分断步骤条（gap 控制间隔），circle 变为步骤进度圈（gapDegree 控制段间角度）；填充段数 = floor(steps × 百分比 / 100)" :code="stepsCode">
      <StepsDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="progress-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 环形几何：半径为什么要减 strokeWidth</h3>
        <p class="impl__p">
          环宽沿半径方向占用空间，所以 <code>radius = (width - strokeWidth) / 2</code> ——
          不减的话描边会溢出视口被裁掉。周长 <code>2πr</code> 决定整圈长度，
          <b>进度弧长 = 轨道弧长 × 百分比</b>，这一步把百分比翻译成「虚线段长度」。
          dashboard 只画 <b>3/4 圈</b>（缺口朝下），弧长乘 0.75。
        </p>
        <DocCode :code="codeGeometry" lang="ts" title="算法：环形几何" />

        <h3 class="impl__h3">02 起始角度：circle 与 dashboard 的差异</h3>
        <p class="impl__p">
          circle 从正上方 <code>-90°</code> 顺时针；dashboard 从左下 <code>135°</code> 起画 3/4 圈。
          SVG 没有「按角度画弧」的参数，角度要用 <code>cos/sin</code> 换成坐标。
          另外百分比必须先 clamp 到 [0,100]：超过 100% 时弧长大于周长，
          描边自己叠一圈，看起来像「已经满了」。
        </p>
        <DocCode :code="codeAngle" lang="ts" title="实现：角度与坐标" />

        <h3 class="impl__h3">03 踩坑：CSS 渐变对 SVG stroke 无效</h3>
        <p class="impl__p">
          直线进度用 CSS 渐变可以，但 <code>stroke</code> 不认 CSS 渐变串：
          必须生成 <code>linearGradient</code> 再用 <code>url(#id)</code> 引用。
          直接把 background-image 的渐变赋给 stroke 会<b>静默失效</b>（不报错、就是不变色）。
        </p>
        <DocCode :code="codeGradient" lang="vue" title="实现：SVG 渐变" />

        <h3 class="impl__h3">04 indeterminate：条在动，数字也得动</h3>
        <p class="impl__p">
          不确定态下条宽恒为 100%、靠 CSS 动画循环滑动，此时没有真实百分比。
          数字若钉死在 0% 会非常违和。解法是<b>用与动画同周期的定时器</b>让数字 0→99 循环，
          并<b>封顶 99</b>（显示 100% 会让人以为已完成）。
        </p>
        <DocCode :code="codeIndeterminate" lang="ts" title="实现：流动百分比" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>环形数字是「仿真」</b>：与真实动画可能存在 ±100ms 相位差。</li>
          <li><b>steps 与 indeterminate 互斥</b>：分断进度条无法表达不确定态。</li>
          <li><b>没有 role/aria</b>：缺 <code>role="progressbar"</code> 与 <code>aria-valuenow</code>。</li>
          <li><b>渐变只支持线性</b>，环形渐变方向固定为对角，不能沿弧线走向。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 环形进度怎么实现？</dt>
          <dd>SVG 圆 + <code>stroke-dasharray / dashoffset</code>，周长 <code>2πr</code>，进度弧长 = 周长 × 百分比。</dd>
          <dt>Q2 半径为什么要减环宽？</dt>
          <dd>描边沿半径方向占宽，不减会溢出视口被裁切。</dd>
          <dt>Q3 SVG 渐变为什么要 linearGradient？</dt>
          <dd>stroke 不认 CSS 渐变串，必须 defs 定义 + url(#id) 引用，否则静默失效。</dd>
          <dt>Q4 不确定态数字怎么处理？</dt>
          <dd>同周期定时器让数字循环递增并封顶 99，避免「条动数字不动」。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.progress-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin: 0 0 24px;
    color: var(--k-color-text-secondary);
  }

  :deep(.demo-block__body) {
    display: flex;
    flex-direction: column;
    gap: 16px;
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

.prog-demo__tabs {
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
