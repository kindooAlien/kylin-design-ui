<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeGrid, codeOutside, codeCellState, codeViewMonth, codeFlip, codeClamp } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import rangeCode from './demos/range.vue?raw'
import limitedCode from './demos/limited.vue?raw'
import advancedCode from './demos/advanced.vue?raw'
import cardPropsCode from './demos/card-props.vue?raw'
import otherMonthCode from './demos/other-month.vue?raw'
import segmentsCode from './demos/segments.vue?raw'

import BasicDemo from './demos/basic.vue'
import RangeDemo from './demos/range.vue'
import LimitedDemo from './demos/limited.vue'
import AdvancedDemo from './demos/advanced.vue'
import CardPropsDemo from './demos/card-props.vue'
import OtherMonthDemo from './demos/other-month.vue'
import SegmentsDemo from './demos/segments.vue'

const tab = ref("demo")
</script>

<template>
  <section class="date-picker-demo">
    <h1>DatePickerPane 组件用例</h1>
    <p>基于 KCard 容器，支持 :value + @select 双向绑定，单日期 / 范围选择。</p>
    <KTab v-model="tab" class="dp-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="支持基础选择、默认选中、交互选中" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="范围选择" description=":start / :end + @select 手动管理起止日期，支持默认范围" :code="rangeCode">
      <RangeDemo />
    </DemoBlock>

    <DemoBlock title="限制日期范围" description="minDate / maxDate 限制可选日期" :code="limitedCode">
      <LimitedDemo />
    </DemoBlock>

    <DemoBlock title="自定义初始月份" description="defaultMonth 控制面板初始显示月份" :code="advancedCode">
      <AdvancedDemo />
    </DemoBlock>

    <DemoBlock title="卡片属性控制" description="shadow / border / size 控制内部 KCard 样式" :code="cardPropsCode">
      <CardPropsDemo />
    </DemoBlock>

    <DemoBlock title="不展示剩余日期" description="showOtherMonth=false 隐藏上/下月灰色日期，只显示当前月" :code="otherMonthCode">
      <OtherMonthDemo />
    </DemoBlock>

    <DemoBlock title="分段多段范围" description="segment 开启分段模式：两步点选成段，点段内日期截断移除（如 2~10 号取消 4、5 号 → 拆成 2~3 号、6~10 号），重叠段自动合并" :code="segmentsCode">
      <SegmentsDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="date-picker-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 核心算法：固定 42 格 + 月首补位</h3>
        <p class="impl__p">
          日期面板永远渲染 <b>6 行 × 7 列 = 42 格</b>。固定行数的意义不是"凑整齐"，
          而是<b>切换月份时面板高度不跳动</b>（有的月 5 行、有的月 6 行，不固定就会看到日历忽高忽低）。
        </p>
        <p class="impl__p">
          补位算法是 <code>pad = (first.day() + 7) % 7</code>：
          dayjs 里周日是 0，这一步直接得到"本月 1 号落在第几列"，
          前面补上个月的尾巴、后面补下个月的头。
        </p>
        <DocCode :code="codeGrid" lang="ts" title="算法：42 格网格" />

        <h3 class="impl__h3">02 跨月格子：显示但标记</h3>
        <p class="impl__p">
          42 格里必然混入上月/下月的日期。它们要显示（保证网格连续），
          但必须打 <code>is-outside</code> 标记调淡，否则用户会误以为那不是可点的日期；
          点击仍然生效 —— 点了就切到那个月的那天，这符合直觉。
        </p>
        <DocCode :code="codeOutside" lang="ts" title="实现：跨月标记" />

        <h3 class="impl__h3">03 难点：格子状态的优先级</h3>
        <p class="impl__p">
          一个格子可能同时是"今天 + 选中 + 跨月"，甚至是"禁用区间里的历史选中值"。
          样式必须定好覆盖顺序，<b>禁用要压过选中</b> ——
          否则用户会看到一个高亮格子、点下去却没反应。
          另外 <code>is-disabled</code> 除了改样式，还必须拦住 <code>click</code>（样式拦不住事件）。
        </p>
        <DocCode :code="codeCellState" lang="ts" title="难点：状态优先级" />

        <h3 class="impl__h3">04 设计模式：视图状态与数据状态分离</h3>
        <p class="impl__p">
          「当前看到哪个月」（<code>viewMonth</code>）与「选中了哪一天」（<code>modelValue</code>）
          是两份独立状态。翻月不改选中值，选中也不强制翻月。
          混成一份状态时会出现两种怪现象：翻个月把已选值清掉，或者想翻月却被拉回选中月份。
          <code>viewMonth</code> 同时支持受控，让父组件能指定"打开时显示哪个月"（如生日选 2000 年）。
        </p>
        <DocCode :code="codeViewMonth" lang="ts" title="模式：视图与数据分离" />
        <h3 class="impl__h3">附：边界反转（flip）的判断依据与算法</h3>
        <p class="impl__p">
          面板靠近视口边缘要不要翻到对侧，不是一个 if 能拍出来的。
          Popper 的做法是<b>先量四个方向的可用空间，再和「面板需要占的空间」比较</b>，
          然后走三个分支。
        </p>
        <p class="impl__p">
          判断依据：<code>space[dir]</code> 是该方向从触发器边缘到视口边缘的距离，
          <code>need = 面板高度 + gap + margin</code>，两者比较决定翻不翻。
        </p>
        <DocCode :code="codeFlip" lang="ts" title="算法：三支决策" />
        <ul class="impl__list">
          <li><b>分支 1</b>：当前方向不够、对侧够 → 翻（最常见）；</li>
          <li><b>分支 2</b>：两侧都不够但对侧更宽敞 → 也翻，至少露出更多内容，
            好过死挤在窄边；</li>
          <li><b>分支 3</b>：两侧都够 → <b>不动</b>。这是<b>防抖关键</b>：
            没有它，临界位置会随 1px 滚动来回翻，视觉上疯狂跳动。</li>
        </ul>
        <p class="impl__p">
          细节：翻转只改方向、<b>不改对齐变体</b> ——
          <code>bottom-start</code> 翻成 <code>top-start</code> 而不是 <code>top</code>，
          否则面板会横向跳位。
        </p>
        <p class="impl__p">
          翻转解决「朝哪边」，<b>夹取（clamp）解决「落在哪」</b>，两者必须配合：
          只翻转不夹取，极窄屏下面板依然会溢出。
        </p>
        <DocCode :code="codeClamp" lang="ts" title="兜底：夹取与箭头补偿" />



        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>周起始固定为周日</b>：没有 <code>firstDayOfWeek</code> 配置，国际化场景需要改。</li>
          <li><b>不会因为某月只需 5 行就渲染 35 格</b>：始终 42 格，视觉稳定但多渲染 7 格。</li>
          <li><b>时区按本地处理</b>：跨时区业务需要自己在 <code>modelValue</code> 上做转换。</li>
          <li><b>禁用规则是「区间 + 单点」</b>，不支持按工作日/节假日等业务规则，需用 <code>cellRender</code> 自己判断。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 日历面板为什么要固定 42 格？</dt>
          <dd>月有 28~31 天，行数会变；固定 6 行能让切换月份时面板高度稳定，不产生跳动。</dd>
          <dt>Q2 怎么算出本月 1 号前面要补几天？</dt>
          <dd><code>(first.day() + 7) % 7</code>：dayjs 周日为 0，取模得到 1 号所在列，前面补上月尾巴。</dd>
          <dt>Q3 跨月日期为什么显示却要标记？</dt>
          <dd>保证网格连续；标记后调淡避免误认，点击仍可切到对应月份，符合直觉。</dd>
          <dt>Q4 视图月份和选中值为什么要分开？</dt>
          <dd>翻月不该改选中、选中也不该强制翻月；分开后还能让父组件控制初始展示月份。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.date-picker-demo {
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

.dp-demo__tabs {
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