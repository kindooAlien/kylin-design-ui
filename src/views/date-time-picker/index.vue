<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeCompose, codeRange, codeHeight, codeDefault } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import BasicDemo from './demos/basic.vue'
import rangeCode from './demos/range.vue?raw'
import RangeDemo from './demos/range.vue'
import disabledCode from './demos/disabled.vue?raw'
import DisabledDemo from './demos/disabled.vue'
import clearableCode from './demos/clearable.vue?raw'
import ClearableDemo from './demos/clearable.vue'
import formatCode from './demos/format.vue?raw'
import FormatDemo from './demos/format.vue'
import sizesCode from './demos/sizes.vue?raw'
import SizesDemo from './demos/sizes.vue'

const tab = ref("demo")
</script>

<template>
  <section class="date-time-picker-demo">
    <h1>DateTimePicker 组件用例</h1>
    <p>
      基于 KInput + KPopper + KDatePickerPane（日历）+ KScroll（时/分/秒列）拼装。
      面板内选择只写草稿，点"确定"才合并提交并关闭，支持"此刻"快捷填充。
    </p>
    <KTab v-model="tab" class="dtp-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="v-model 双向绑定；format 时间段决定时/分/秒列（HH:mm 无秒列）；clearable 可清除" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="日期时间范围" description="range 开启双面板；v-model:start / v-model:end 绑定起止；两步点选成对后点「确定」提交，未成对不生效" :code="rangeCode">
      <RangeDemo />
    </DemoBlock>

    <DemoBlock title="禁用状态" description="disabled 后触发框不可交互、面板不可弹出（单选与范围两种形态）" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <DemoBlock title="可清除" description="clearable 开启后 hover 出现清除图标，点击清空并触发 clear 事件" :code="clearableCode">
      <ClearableDemo />
    </DemoBlock>

    <DemoBlock title="自定义格式与可选范围" description="format 控制触发框展示与时间列（HH:mm 无秒列）；minDate / maxDate 限制可选日期，超范围格子置灰禁点" :code="formatCode">
      <FormatDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="size 支持 small / default / large，与 KInput、KDatePicker 保持一致" :code="sizesCode">
      <SizesDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="date-time-picker-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 设计模式：组合器（Composite）</h3>
        <p class="impl__p">
          这个组件<b>自己不画日历也不画滚轮</b>：左侧复用 <code>KDatePickerPane</code>，
          右侧是时分秒列，各维护一份草稿，最后由它把两者<b>拼成一个完整时间点</b>再提交。
          好处是日期面板与时间列的能力只维护一份，改哪个都不会出现两套实现。
        </p>
        <DocCode :code="codeCompose" lang="ts" title="模式：组装与草稿" />

        <h3 class="impl__h3">02 痛点：点了日期，为什么值里会混进时间</h3>
        <p class="impl__p">
          面板内部用的是"当前时刻"的 dayjs 对象，直接取用会把
          <code>14:37:22</code> 这种没人选过的时间带进结果。
          <b>解法是 <code>date.startOf('day')</code> 把时分秒抹掉</b>，
          再由时间草稿单独补上 —— 日期管日期、时间管时间，职责不混。
        </p>
        <DocCode :code="codeHeight" lang="ts" title="实现：高度对齐" />

        <h3 class="impl__h3">03 范围模式：四个值的同步关系</h3>
        <p class="impl__p">
          范围对外是 <code>start</code> / <code>end</code> 两个字段，内部仍是两份草稿。
          难点在"改一端不能破坏另一端"：先把两端各自组装，
          再做<b>顺序保护</b>（终点早于起点时交换或拒绝），最后分别 emit。
          单值模式才用 <code>update:modelValue</code>，范围模式用 start/end ——
          混用会出现"到底谁为准"的歧义。
        </p>
        <DocCode :code="codeRange" lang="ts" title="实现：范围双端同步" />

        <h3 class="impl__h3">04 痛点：没选时间时该给什么默认值</h3>
        <p class="impl__p">
          只点了日期、没动时间列，结果应该是 <code>00:00:00</code> 还是"当前时刻"？
          本实现取 <code>00:00:00</code>：可预测 —— "选了 3 号"就一定得到
          <code>3 号 00:00:00</code>；若取当前时刻，用户会看到一个随机的小时分钟，像出了 bug。
          但"打开面板时草稿如何初始化"是另一个决策：有值用值、没值用当前时刻（从"现在"开始调整更省力）。
        </p>
        <DocCode :code="codeDefault" lang="ts" title="决策：默认值与初始化" />

        <h3 class="impl__h3">05 已知取舍</h3>
        <ul class="impl__list">
          <li><b>面板高度写死 256</b>（<code>panelHeight</code>）：换字号/换主题要同步调，否则左右错位。</li>
          <li><b>范围模式只支持同一天内的时间段语义</b>不清：跨天区间（今天 22:00 → 明天 02:00）需要业务自己校验。</li>
          <li><b>两端顺序保护是"自动交换"</b>：若业务要求"必须报错拒绝"，得自己包一层。</li>
          <li><b>没有「确认按钮」</b>：选完即提交，如果要"日期时间都选完才生效"，需要在业务侧用草稿包裹。</li>
        </ul>

        <h3 class="impl__h3">06 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 日期时间选择器怎么复用已有的日期面板与时间列？</dt>
          <dd>组合器模式：子组件各自维护草稿并回调，父组件只做"组装 + 顺序校验 + emit"。</dd>
          <dt>Q2 为什么选日期要 startOf('day')？</dt>
          <dd>避免把面板内部"当前时刻"的时分秒带进结果；日期部分与时间部分职责分离。</dd>
          <dt>Q3 范围模式的坑在哪？</dt>
          <dd>两端互相影响：要分别组装、做顺序保护，并用 start/end 而非单一 modelValue 表达。</dd>
          <dt>Q4 未选时间的默认值怎么定？</dt>
          <dd>取 00:00:00 保证可预测；而"打开面板时的初始化"可以用当前时刻降低调整成本。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.date-time-picker-demo {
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

.dtp-demo__tabs {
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
