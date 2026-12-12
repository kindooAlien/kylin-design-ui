<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeType, codeRange, codeMultiple, codeFlip, codeClamp } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import clearableCode from './demos/clearable.vue?raw'
import sizesCode from './demos/sizes.vue?raw'
import disabledCode from './demos/disabled.vue?raw'
import limitedCode from './demos/limited.vue?raw'
import renderDateCode from './demos/render-date.tsx?raw'
import renderDateLabelCode from './demos/render-date-label.tsx?raw'
import typesCode from './demos/types.vue?raw'
import rangeCode from './demos/range.vue?raw'
import prefixSuffixCode from './demos/prefix-suffix.vue?raw'
import panelExtraCode from './demos/panel-extra.vue?raw'
import cellCode from './demos/cell.vue?raw'
import headerCustomCode from './demos/header-custom.tsx?raw'
import multipleCode from './demos/multiple.vue?raw'

import BasicDemo from './demos/basic.vue'
import PrefixSuffixDemo from './demos/prefix-suffix.vue'
import PanelExtraDemo from './demos/panel-extra.vue'
import CellDemo from './demos/cell.vue'
import HeaderCustomDemo from './demos/header-custom.tsx'
import MultipleDemo from './demos/multiple.vue'
import ClearableDemo from './demos/clearable.vue'
import SizesDemo from './demos/sizes.vue'
import DisabledDemo from './demos/disabled.vue'
import LimitedDemo from './demos/limited.vue'
import RenderDateDemo from './demos/render-date.tsx'
import RenderDateLabelDemo from './demos/render-date-label.tsx'
import TypesDemo from './demos/types.vue'
import RangeDemo from './demos/range.vue'

const tab = ref("demo")
</script>

<template>
  <section class="datepicker-demo">
    <h1>DatePicker 组件用例</h1>
    <p>基于 KInput + KPopper + KDatePickerPane 拼装。支持 v-model 双向绑定、日期范围限制、可清除等。</p>
    <KTab v-model="tab" class="dpane-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="v-model 双向绑定，支持默认选中" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="可清除" description="clearable 开启清除按钮" :code="clearableCode">
      <ClearableDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="small / default / large 三种尺寸，与 KInput/KSelect 保持一致" :code="sizesCode">
      <SizesDemo />
    </DemoBlock>

    <DemoBlock title="禁用状态" description="disabled 禁用选择器" :code="disabledCode">
      <DisabledDemo />
    </DemoBlock>

    <DemoBlock title="限制日期范围" description="minDate / maxDate 限制可选日期" :code="limitedCode">
      <LimitedDemo />
    </DemoBlock>

    <DemoBlock title="自定义节日标记" description="renderDate 配合 KTooltip 实现小红点标记，hover 显示节日名称" :code="renderDateCode">
      <RenderDateDemo />
    </DemoBlock>

    <DemoBlock title="自定义日程文字" description="renderDate 直接返回文字，显示在日期下方，hover 可查看完整内容" :code="renderDateLabelCode">
      <RenderDateLabelDemo />
    </DemoBlock>

    <DemoBlock title="多种选择类型" description="支持 date / week / month / year / quarter 五种选择类型" :code="typesCode">
      <TypesDemo />
    </DemoBlock>

    <DemoBlock title="日期范围选择" description="range 开启范围选择：默认左右两块联动面板；加上 unlink-panels 则改为单个独立面板，也能选择起止日期" :code="rangeCode">
      <RangeDemo />
    </DemoBlock>

    <DemoBlock title="前后缀内容" description="prefixIcon / suffixIcon / prefix / suffix 自定义触发框内容，suffix 插槽可替换默认 calendar 图标" :code="prefixSuffixCode">
      <PrefixSuffixDemo />
    </DemoBlock>

    <DemoBlock title="面板内容区与快捷选项" description="cardPanel 卡片式面板（左侧快捷导航 + 右侧蓝边日期面板）+ confirm 手动确认模式：开启后需点“确定”才生效、点“取消”回滚" :code="panelExtraCode">
      <PanelExtraDemo />
    </DemoBlock>

    <DemoBlock title="自定义单元格" description="#cell 作用域插槽替换默认日期数字，可拿到 date / isSelected / isToday 等状态" :code="cellCode">
      <CellDemo />
    </DemoBlock>

    <DemoBlock title="自定义头部" description="renderHeaderPrev / renderHeaderNext 自定义单箭头（上一月/下一月），renderHeaderPrevYear / renderHeaderNextYear 自定义双箭头（上一年/下一年），renderHeaderTitle 自定义标题，对齐 Element Plus 的 prefix-icon 机制；返回空则回落默认" :code="headerCustomCode">
      <HeaderCustomDemo />
    </DemoBlock>

    <DemoBlock title="日期多选" description="multiple 开启多选，可在面板中点击多个日期/月份/年份（支持 date / month / year，与 range 互斥），v-model:values 绑定集合；搭配 confirm 可改为手动确认提交" :code="multipleCode">
      <MultipleDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="datepicker-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 一个面板，五种粒度</h3>
        <p class="impl__p">
          <code>date / week / month / year / quarter</code> 共用一套面板，
          由 <code>type</code> 决定渲染哪种子面板、输出什么格式。
          取值语义不同（年的值是年份数字、月是年月索引、日是天），
          所以没有做成「一个 format 字符串搞定」。
        </p>
        <DocCode :code="codeType" lang="ts" title="实现：粒度与取值" />

        <h3 class="impl__h3">02 范围选择：两个月面板联动</h3>
        <p class="impl__p">
          范围模式渲染两个月面板，右面板 = 左面板 + 1 个月；
          左面板翻月时右面板跟着走。并非所有类型都支持范围（周、季度暂不纳入）。
        </p>
        <DocCode :code="codeRange" lang="ts" title="实现：双面板联动" />

        <h3 class="impl__h3">03 多选：判重精度必须跟着类型走</h3>
        <p class="impl__p">
          多选用 <code>values</code> 数组且与 <code>range</code> 互斥。
          判重时按类型分别用 <code>isSame(…, 'month' | 'year' | 'day')</code> ——
          精度搞错的话「2026-02」会被当成和「2026-02-01」相同。
        </p>
        <DocCode :code="codeMultiple" lang="ts" title="实现：多选判重" />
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



        <h3 class="impl__h3">04 已知取舍</h3>
        <ul class="impl__list">
          <li><b>单选与多选是两套字段</b>（<code>modelValue</code> / <code>values</code>），
            混用会留下脏状态。</li>
          <li><b>周 / 季度不支持范围选择</b>，语义与 UI 都不好对齐。</li>
          <li><b>没有时区处理</b>：一律按本地时区，跨时区业务需要自己转换。</li>
          <li><b>面板未内建虚拟化</b>：年份选择跨度很大时（如 year 面板一次列 12 个）尚可，
            但十年视图需要自行控制。</li>
        </ul>

        <h3 class="impl__h3">05 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 日期选择器怎么统一处理五种粒度？</dt>
          <dd>一个面板按 type 切换子面板与取值/格式映射；不能只靠 format 字符串，因为 week/quarter 语义不同。</dd>
          <dt>Q2 范围选择的两个面板怎么联动？</dt>
          <dd>右面板固定为左面板 + 1 个月，左面板翻月时同步右面板；不支持的类型直接禁用范围模式。</dd>
          <dt>Q3 多选判重为什么要按类型？</dt>
          <dd>不同粒度的「相等」定义不同（同年/同月/同天），精度错了会把不同日期当成同一个。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.datepicker-demo {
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

.dpane-demo__tabs {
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