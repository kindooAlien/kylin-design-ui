<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeFormat, codeScrollMath, codeDraft, codePreview, codeManual, codeFlip, codeClamp } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

import basicCode from './demos/basic.vue?raw'
import formatsCode from './demos/formats.vue?raw'
import sizesCode from './demos/sizes.vue?raw'
import clearableCode from './demos/clearable.vue?raw'
import confirmCode from './demos/confirm.vue?raw'

import BasicDemo from './demos/basic.vue'
import FormatsDemo from './demos/formats.vue'
import SizesDemo from './demos/sizes.vue'
import ClearableDemo from './demos/clearable.vue'
import ConfirmDemo from './demos/confirm.vue'

const tab = ref("demo")
</script>

<template>
  <section class="timepicker-demo">
    <h1>TimePicker 组件用例</h1>
    <p>基于 KInput + KPopper + KScroll 拼装。时分秒三列滚动选择，format 决定展示列，支持手动输入回车解析。</p>
    <KTab v-model="tab" class="tp-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="v-model 双向绑定，面板时分秒滚动选择，点选某项即时生效并自动关闭" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="时间格式" description="format 决定面板渲染的列：HH:mm:ss 三列、HH:mm 无秒列、HH 仅小时列" :code="formatsCode">
      <FormatsDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="small / default / large 三种尺寸，与 KInput/KSelect 保持一致" :code="sizesCode">
      <SizesDemo />
    </DemoBlock>

    <DemoBlock title="清除 / 禁用 / 只读" description="clearable 可清除、disabled 禁用、readonly 只读（禁止输入但仍可点选）" :code="clearableCode">
      <ClearableDemo />
    </DemoBlock>

    <DemoBlock title="手动确认模式" description="confirm 开启后选择仅记录草稿不生效，面板显示「此刻 | 确认」底部栏，点确认才提交生效；同时支持 hover/滚动浅灰实时预览" :code="confirmCode">
      <ConfirmDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="timepicker-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 列数由 format 推导，不额外配置</h3>
        <p class="impl__p">
          <b>算法：正则探测 format。</b><code>/s/i.test(format)</code> 决定有没有秒列，
          <code>/m/i</code> 决定有没有分列 —— 列数与展示格式永远一致，
          不会出现「format 里没有秒，面板却让你选秒」。
          最后一列同样由 format 推导：有秒则选完秒关闭。
        </p>
        <DocCode :code="codeFormat" lang="ts" title="算法：从 format 推导列" />

        <h3 class="impl__h3">02 核心算法：滚动位置 ↔ 索引互转</h3>
        <p class="impl__p">
          三列滚动的本质是一个换算：<code>scrollTop / ITEM_HEIGHT</code>。
          两个细节决定手感：
        </p>
        <ul class="impl__list">
          <li><b>用 <code>Math.round</code> 而不是 <code>Math.floor</code></b>：
            滚到两项中间时取更近的一项，floor 会一直停在上一个，手感发滞；</li>
          <li><b>结果必须夹取 <code>[0, len-1]</code></b>，否则边界外会读到 <code>undefined</code>，
            表现为「滚到底部突然变成空值」。</li>
        </ul>
        <p class="impl__p">
          <code>ITEM_HEIGHT</code> 必须与 scss 里的行高严格一致，这是唯一的换算基准。
        </p>
        <DocCode :code="codeScrollMath" lang="ts" title="算法：滚动与索引换算" />

        <h3 class="impl__h3">03 设计模式：草稿态（draft state）</h3>
        <p class="impl__p">
          打开面板时不直接改 <code>modelValue</code>，而是放进
          <code>draftHour/Minute/Second</code>，确认才提交。
          这样「滚一下就算修改」的问题被消除，取消/关闭时草稿直接丢弃。
          空值时还要给一个合理默认（当前时刻），否则面板一打开三列全是 00:00:00。
        </p>
        <DocCode :code="codeDraft" lang="ts" title="模式：编辑与提交解耦" />

        <h3 class="impl__h3">04 设计模式：预览态（派生展示值）</h3>
        <p class="impl__p">
          悬停/滚动时只更新 <code>preview</code>（浅灰显示），
          展示文本用「预览字段优先、缺失字段回落到已提交值」的合并结果。
          好处是预览与数据完全隔离 —— 如果预览也写 <code>modelValue</code>，
          会刷出大量无意义的 change 事件。
        </p>
        <DocCode :code="codePreview" lang="ts" title="模式：派生展示值" />

        <h3 class="impl__h3">05 痛点：面板与手动输入的双向对齐</h3>
        <p class="impl__p">
          同一个值有「滚轮选」和「手动输」两条编辑路径，必须双向对齐：
          面板 → 文本用 <code>format</code>，文本 → 面板用
          <code>dayjs(text, format)</code> 解析，<b>解析失败要回滚到上一个有效值</b>，
          否则非法文本会进 v-model。另外展示要补零（<code>pad</code>），
          否则会出现「5:3:9」这种不合格串。
        </p>
        <DocCode :code="codeManual" lang="ts" title="痛点：双向对齐与容错" />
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



        <h3 class="impl__h3">06 已知取舍</h3>
        <ul class="impl__list">
          <li><b>滚动不是「吸附」而是「取最近项」</b>：松开手后停在两项之间时，
            视觉上可能没有精确对齐（需要补 scroll-snap 或手动 scrollTo 回正）。</li>
          <li><b>小时列固定 0-23</b>，不支持 12 小时制（<code>h</code>）与 AM/PM 列。</li>
          <li><b>没有 <code>disabledHours</code> 这类禁用区间</b>，无法做「只能选工作时间」。</li>
          <li><b>项高写死 32px</b>：换主题/字号要同步改 scss，否则换算全错。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 滚动选择器怎么知道选中了第几项？</dt>
          <dd><code>Math.round(scrollTop / ITEM_HEIGHT)</code> 反推索引，再夹取到合法范围；项高必须与样式严格一致。</dd>
          <dt>Q2 为什么用 round 不用 floor？</dt>
          <dd>滚到两项中间时取更近的一项，floor 会一直偏向上一个，操作手感发滞。</dd>
          <dt>Q3 面板里的选择为什么不直接改 v-model？</dt>
          <dd>需要「取消」语义：改 draft、确认才 commit，避免用户滚一下就被判定为修改。</dd>
          <dt>Q4 手动输入与滚轮怎么保持一致？</dt>
          <dd>双向转换（format / 解析 + 补零），解析失败回滚到上一个有效值。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.timepicker-demo {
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
  }
}

.tp-demo__tabs {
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