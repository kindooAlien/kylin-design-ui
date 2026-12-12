<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeLabelCache, codeComposition, codeRemote, codeKeyboard, codeTags, codeFlip, codeClamp } from './impl-snippets'
import { apiProps, apiEmits, apiSlots } from './api-data'

// 用 ?raw 导入各用例源码
import basicCode from './demos/basic.vue?raw'
import sizesCode from './demos/sizes.vue?raw'
import searchableCode from './demos/searchable.vue?raw'
import iconsCode from './demos/icons.vue?raw'
import disabledReadonlyCode from './demos/disabled-readonly.vue?raw'
import tooltipCode from './demos/tooltip.vue?raw'
import remoteCode from './demos/remote.vue?raw'
import customStylesCode from './demos/custom-styles.vue?raw'
import eventsCode from './demos/events.vue?raw'
import slotOptionsCode from './demos/slot-options.vue?raw'
import multipleCode from './demos/multiple.vue?raw'
import extraCode from './demos/extra.vue?raw'

import BasicDemo from './demos/basic.vue'
import SizesDemo from './demos/sizes.vue'
import SearchableDemo from './demos/searchable.vue'
import IconsDemo from './demos/icons.vue'
import DisabledReadonlyDemo from './demos/disabled-readonly.vue'
import TooltipDemo from './demos/tooltip.vue'
import RemoteDemo from './demos/remote.vue'
import CustomStylesDemo from './demos/custom-styles.vue'
import EventsDemo from './demos/events.vue'
import SlotOptionsDemo from './demos/slot-options.vue'
import MultipleDemo from './demos/multiple.vue'
import ExtraDemo from './demos/extra.vue'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref("demo")
</script>

<template>
  <section class="select-demo">
    <h1>Select 组件用例</h1>
    <p>下拉选择器，支持搜索、远程搜索、分组、多选等功能。适用于各种选择场景。</p>
    <KTab v-model="tab" class="select-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock title="基础用法" description="支持单选下拉选择，基本的选项配置" :code="basicCode">
      <BasicDemo />
    </DemoBlock>

    <DemoBlock title="不同尺寸" description="small（小）、default（默认）、large（大）三种尺寸" :code="sizesCode">
      <SizesDemo />
    </DemoBlock>

    <DemoBlock title="可搜索" description="filterable 属性开启搜索过滤功能" :code="searchableCode">
      <SearchableDemo />
    </DemoBlock>

    <DemoBlock title="带图标的输入框" description="prefix-icon（前置图标）、suffix-icon（后置图标）" :code="iconsCode">
      <IconsDemo />
    </DemoBlock>

    <DemoBlock title="禁用与只读" description="disabled（禁用）、readonly（只读）状态控制" :code="disabledReadonlyCode">
      <DisabledReadonlyDemo />
    </DemoBlock>

    <DemoBlock title="带提示的选项" description="选项支持 tooltip 提示，鼠标悬停显示详细信息" :code="tooltipCode">
      <TooltipDemo />
    </DemoBlock>

    <DemoBlock title="远程搜索" description="remote 属性开启远程搜索，输入关键词后异步加载数据（模拟美国各州搜索，支持 label/value 模糊匹配）" :code="remoteCode">
      <RemoteDemo />
    </DemoBlock>

    <DemoBlock title="自定义样式" description="popper-class 属性自定义下拉菜单样式" :code="customStylesCode">
      <CustomStylesDemo />
    </DemoBlock>

    <DemoBlock title="事件监听" description="支持 change、visible-change、clear 等事件" :code="eventsCode">
      <EventsDemo />
    </DemoBlock>

    <DemoBlock title="插槽式选项 (KOption)" description="使用 KOption 组件定义选项，支持更灵活的配置" :code="slotOptionsCode">
      <SlotOptionsDemo />
    </DemoBlock>

    <DemoBlock title="多选模式" description="multiple 属性开启多选，使用 Tag 组件展示已选选项" :code="multipleCode">
      <MultipleDemo />
    </DemoBlock>

    <DemoBlock title="高级功能" description="no-match-text、no-data-text、default-first-option、placement 等高级 API" :code="extraCode">
      <ExtraDemo />
    </DemoBlock>

    <!-- API 文档表格 -->
    <section class="select-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
    </section>

      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 labelCache：只有 value 的时候 label 从哪来</h3>
        <p class="impl__p">
          <code>v-model</code> 里只有 <code>value</code>，但输入框要显示 <code>label</code>。
          正常情况下从 <code>options</code> 里能找到；<b>找不到时必须有兜底</b> ——
          异步 options 还没回来、或者初始值根本不在候选列表里，
          没有缓存就会出现「输入框显示一个 id」或一片空白。
        </p>
        <DocCode :code="codeLabelCache" lang="ts" title="实现：标签缓存兜底" />

        <h3 class="impl__h3">02 输入法：清理零宽字符，并绕开 debounce</h3>
        <p class="impl__p">
          搜索框同样要处理 IME：组合期不触发搜索，<code>compositionend</code> 后先
          <code>normalize('NFKC')</code> + 清零宽字符，再<b>直接</b>发起远程搜索。
          为什么不走 debounce？因为组合期间 timer 被反复重置，最后一次输入可能永远等不到触发，
          表现为「拼音打完了，结果不出来」。
        </p>
        <DocCode :code="codeComposition" lang="ts" title="实现：composition 与强制搜索" />

        <h3 class="impl__h3">03 远程搜索：debounce、两种返回值、空关键词</h3>
        <p class="impl__p">
          <code>remoteMethod</code> 同时支持「直接返回数组」和「返回 Promise」；
          关键词清空时按 <code>reserveKeyword</code> 决定是保留上次结果还是清空列表 ——
          没有这个开关，用户删完关键字后会看到一份「和当前输入无关」的旧列表。
        </p>
        <DocCode :code="codeRemote" lang="ts" title="实现：远程搜索" />

        <h3 class="impl__h3">04 键盘导航：首尾环绕 + 高亮索引</h3>
        <p class="impl__p">
          <code>↑/↓</code> 在<b>拍平后的可见列表</b>上移动（因为分组是嵌套结构），
          到边界时环绕而不是卡住；<code>Enter</code> 要
          <code>preventDefault</code>（否则会连带提交表单）；<code>Esc</code> 关闭面板。
        </p>
        <DocCode :code="codeKeyboard" lang="ts" title="实现：键盘交互" />

        <h3 class="impl__h3">05 多选标签：折叠、溢出、事件冒泡</h3>
        <p class="impl__p">
          多选时输入框里是标签列表：<code>maxTags</code> 限制展示数、
          <code>collapseTags</code> 折叠成「+N」（配 tooltip 看全量）。
          一个细节：标签的关闭按钮必须 <code>stopPropagation</code>，
          否则会冒泡到外层、顺带把下拉打开。
        </p>
        <DocCode :code="codeTags" lang="vue" title="实现：多选标签" />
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
          <li><b>没有虚拟滚动</b>：上千选项会一次性渲染，长列表需要业务分批或后续补虚拟列表。</li>
          <li><b>远程搜索没有竞态保护</b>：先发起的请求若后返回，会覆盖后发起的结果
            （应带请求序号只采纳最新一次）。</li>
          <li><b>面板定位复用 KPopper</b>，但 <code>fitInputWidth</code> 只在打开时算一次，
            面板打开期间窗口缩放不会跟随（除非 KPopper 的 resize 监听覆盖到）。</li>
          <li><b>没有 <code>option-group</code> 之外的层级</b>：不支持嵌套多级选择（那是 Cascader 的职责）。</li>
        </ul>

        <h3 class="impl__h3">07 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 Select 只存 value，为什么能显示 label？</dt>
          <dd>从 options 反查 + <code>labelCache</code> 缓存兜底；异步候选或历史值不在列表里时靠缓存。</dd>
          <dt>Q2 远程搜索要注意什么？</dt>
          <dd>防抖、空关键词策略（<code>reserveKeyword</code>）、请求竞态（只采纳最新）、以及 IME 组合期绕过防抖。</dd>
          <dt>Q3 键盘导航怎么实现？</dt>
          <dd>维护 <code>highlightIndex</code>，在拍平的可见项上移动并首尾环绕，Enter 时取该项提交，Esc 关闭。</dd>
          <dt>Q4 多选标签为什么会「点关闭却打开了面板」？</dt>
          <dd>关闭按钮的 click 冒泡到触发器，需要 <code>stopPropagation</code>。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.select-demo {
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

  .demo-group {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .demo-item {
    display: flex;
    align-items: center;
    gap: 12px;

    label {
      min-width: 120px;
      font-size: 14px;
      color: var(--k-color-text-secondary);
      flex-shrink: 0;
    }

    :deep(.k-select) {
      width: 300px;
    }

    .event-log {
      font-family: monospace;
      color: var(--k-color-primary);
      font-size: 14px;
    }
  }

  /* Popper class custom styles */
  :deep(.custom-select-dropdown .k-select-dropdown) {
    border: 2px solid #0a96e6 !important;
    border-radius: 4px !important;
    box-shadow: 0 6px 20px rgba(10, 150, 230, 0.2) !important;
  }

  :deep(.custom-select-dropdown .k-select-dropdown__item.is-selected) {
    background: var(--k-color-primary-light) !important;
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

.select-demo__tabs {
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