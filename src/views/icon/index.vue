<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import { iconNames } from './icon-names'
import APITable from '@/components/api-table/index.vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeFont, codeColor } from './impl-snippets'
import { apiProps, apiEvents } from './api-data'
// 各用例 SFC 与其源码（?raw），供 DemoBlock 展示/复制
import BasicUsageDemo from './demos/basic-usage.vue'
import basicUsageCode from './demos/basic-usage.vue?raw'
import SizeDemo from './demos/size.vue'
import sizeCode from './demos/size.vue?raw'
import ColorDemo from './demos/color.vue'
import colorCode from './demos/color.vue?raw'
import IconGridDemo from './demos/icon-grid.vue'
import iconGridCode from './demos/icon-grid.vue?raw'
import FigmaIconsDemo from './demos/figma-icons.vue'
import figmaIconsCode from './demos/figma-icons.vue?raw'

const tab = ref("demo")
</script>

<template>
  <section class="icon-demo">
    <h1>Icon 组件用例</h1>
    <p>语义化图标组件，支持自定义尺寸、颜色与图标集检索。</p>
    <KTab v-model="tab" class="icon-demo__tabs">
      <KTabPane k="demo" label="组件用例">
    <DemoBlock title="基础用法" description='<KIcon name="check-item-filling" />，默认跟随文字大小和颜色。' :code="basicUsageCode">
      <BasicUsageDemo />
    </DemoBlock>

    <DemoBlock title="尺寸" description="size 控制字号（px 数字或任意 font-size 字符串）。" :code="sizeCode">
      <SizeDemo />
    </DemoBlock>

    <DemoBlock title="颜色" description="color 控制颜色；不传则 currentColor 跟随文字色。" :code="colorCode">
      <ColorDemo />
    </DemoBlock>

    <DemoBlock
      :title="`图标集（共 ${iconNames.length} 个）`"
      description="输入关键词过滤图标名，点击单元格复制名字。"
      :code="iconGridCode"
    >
      <IconGridDemo />
    </DemoBlock>

    <DemoBlock
      title="特色图标（Figma 导入）"
      description="把 Figma 导出的 .svg 放进 src/assets/icons-figma/ 自动识别；原色保留，如需跟随 color 把 svg 的 fill 改成 currentColor。示例 sample-star 可删。"
      :code="figmaIconsCode"
    >
      <FigmaIconsDemo />
    </DemoBlock>

    <section class="icon-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEvents" />
    </section>
      </KTabPane>
      <KTabPane k="impl" label="实现原理">

        <h3 class="impl__h3">01 字体图标：一个类名就是一个字形</h3>
        <p class="impl__p">
          iconfont 把字形放进自定义字体，<code>&lt;i class="k-icon icon-success"&gt;</code>
          通过 <code>::before</code> 的 content 指向码位。体积小、天然随文字排版；
          代价是不支持多色/路径动画，<b>图标名拼错时静默不显示</b>（没有编译期校验）。
        </p>
        <DocCode :code="codeFont" lang="vue" title="实现：字体图标" />

        <h3 class="impl__h3">02 颜色与尺寸：继承 currentColor</h3>
        <p class="impl__p">
          图标默认吃 <code>currentColor</code>，所以放在任何颜色的按钮/标签里都自动跟随，
          不需要为每种语义色各配一遍图标色。<code>size</code> 同时接受数字（px 快捷）
          与 CSS 字符串（em / rem / calc）。
        </p>
        <DocCode :code="codeColor" lang="ts" title="实现：继承与覆盖" />

        <h3 class="impl__h3">03 已知取舍</h3>
        <ul class="impl__list">
          <li><b>单色</b>：字体图标无法做双色/渐变（要做只能用 SVG）。</li>
          <li><b>无编译校验</b>：<code>name</code> 拼错只会在视觉上消失，没有类型提示。</li>
          <li><b>首屏依赖字体加载</b>：字体未到达时会出现空白或方框（FOUT）。</li>
        </ul>

        <h3 class="impl__h3">04 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 字体图标和 SVG 图标各有什么取舍？</dt>
          <dd>字体图标体积小、随文字排版但单色且不能路径动画；SVG 支持多色/动画但体积与节点数更大。</dd>
          <dt>Q2 为什么图标默认 currentColor？</dt>
          <dd>让图标自动跟随父级文字颜色，避免为每种语义色单独配置图标色。</dd>
        </dl>

      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.icon-demo {
  padding: 24px;

  code {
    padding: 1px 4px;
    background: #f0f5fc;
    border-radius: 3px;
    font-size: 12px;
  }

  &__api {
    margin-top: 32px;
  }
}

.icon-demo__tabs {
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
