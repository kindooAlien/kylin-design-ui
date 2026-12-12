<script setup lang="ts">
import { ref } from "vue"
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import StateDemo from './demos/state.vue'
import stateCode from './demos/state.vue?raw'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import { codeFill, codeFillDrag, codeSelection, codeHistory, codeAutoFit, codeControlled, codeReadonly, codeEditable, codeResize, codeKeyboard } from './impl-snippets'
import BasicDemo from './demos/basic.vue'
import basicCode from './demos/basic.vue?raw'
import { apiProps, apiEmits, apiMethods, apiSlots, apiBuiltin } from './api-data'

const tab = ref("demo")
</script>

<template>
  <section class="supper-table-demo">
    <h1>SupperTable 组件用例</h1>
    <p>超级表格组件，集成分页、筛选与列配置等增强能力。</p>
    <KTab v-model="tab" class="st-demo__tabs">
      <KTabPane k="demo" label="组件用例">

    <DemoBlock
      title="超级表格"
      description="内置分页、筛选、列配置、右键菜单、树形子行、框选填充、撤销重做等增强能力，直接渲染开箱即用。"
      :code="basicCode"
    >
      <BasicDemo />
    </DemoBlock>

    <section class="supper-table-demo__api">
      <h2>API</h2>
      <APITable :props="apiProps" :emits="apiEmits" :slots="apiSlots" />
      <h3 class="st-api-title">Methods（ref 调用）</h3>
      <APITable :props="apiMethods" />
      <h3 class="st-api-title">内置交互（无需配置）</h3>
      <ul class="st-builtin">
        <li v-for="item in apiBuiltin" :key="item">{{ item }}</li>
      </ul>
    </section>
        <DemoBlock
          title="三态：disabled / readonly / loading"
          description="disabled 连选中都禁用并整体变淡；readonly 只禁止编辑与行列增删，选中/滚动/拖列宽照常；loading 盖遮罩挡住交互但数据仍可读。三者可叠加，也可配合 max-height 做滚动。"
          :code="stateCode"
        >
          <StateDemo />
        </DemoBlock>


      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <h3 class="impl__h3">01 填充柄算法：等差数列检测 + 循环重复</h3>
        <p class="impl__p">
          Excel 的填充本质是"猜意图"：<code>1 3 5</code> 往下拖得 7 9 11、
          <code>张三</code> 拖出全是张三、<code>A B</code> 拖出 A B A B。
          算法先判断<b>是否等差数列</b>（每一段差都相同才算），
          否则回落到<b>循环重复源序列</b>。
        </p>
        <p class="impl__p">
          关键细节：只看首两项算公差是不够的，<code>1 3 4</code> 会被误判成等差、
          填出 6 7 8。必须校验<b>每一段</b>的差都等于 step。
          生成器闭包持有游标，连续调用天然递增。
        </p>
        <DocCode :code="codeFill" lang="ts" title="算法：填充值生成" />

        <h3 class="impl__h3">02 拖拽只预览，松手才落数据</h3>
        <p class="impl__p">
          <code>selection</code>（源区域）与 <code>fillTarget</code>（拖拽中预览）两个状态分开，
          只有 <code>mouseup</code> 才真正写数据 —— 拖错了松手前还能反悔。
          扩展只能沿一个轴进行：二维斜向填充的语义不清晰。
        </p>
        <DocCode :code="codeFillDrag" lang="ts" title="实现：拖拽与提交" />

        <h3 class="impl__h3">03 选区建模：四种状态必须互斥</h3>
        <p class="impl__p">
          表格里有四种"选中"：复选框（可多选）、整行、整列、活动单元格。
          它们必须互斥，否则会出现"选中了行又高亮了某列"的矛盾状态。
          复选用 <code>Set</code>（O(1) 且天然去重），全选/半选由 computed 派生，
          不额外存布尔值 —— 避免两份状态打架。
        </p>
        <DocCode :code="codeSelection" lang="ts" title="设计：选区状态机" />

        <h3 class="impl__h3">04 撤销栈：快照 + 上限 + 输入合并</h3>
        <p class="impl__p">
          不用 <code>contentEditable</code> 的原生 undo（只回滚文本、不认表格结构），
          改用<b>整表快照</b>：push 前深拷贝，撤销取栈顶还原。
          代价是内存，所以限制 200 步，超出丢最早的。
        </p>
        <p class="impl__p">
          体验关键：连续在同一个单元格打字不能每字符一步，否则撤销一次只退一个字母 ——
          所以按<b>编辑会话</b>合并（开始编辑时 push 一次）。
        </p>
        <DocCode :code="codeHistory" lang="ts" title="设计：快照式历史栈" />

        <h3 class="impl__h3">05 列宽自适应：必须实测，且要控制测量次数</h3>
        <p class="impl__p">
          中文/英文/数字/图标宽度差异巨大，字号字重内边距都影响结果，
          <b>按字符数估算一定不准</b>。只能把真实内容塞进隐藏容器量一次。
          实践上先算出每列最长内容再统一测量，而不是"每列每行各建一个探针"——
          后者是 O(行×列) 次回流。
        </p>
        <DocCode :code="codeAutoFit" lang="ts" title="实现：宽度测量" />

        <h3 class="impl__h3">06 架构：751 行主文件靠 9 个 composable 拆开</h3>
        <p class="impl__p">
          这个组件的复杂度远超普通表格：编辑态、填充柄、选区、列宽、列显隐、
          右键菜单、树形行、撤销栈、列设置弹窗 —— 每一块都能独立成模块，
          所以拆成 <code>useSelection</code> / <code>useFillDrag</code> /
          <code>useHistory</code> / <code>useColumnResize</code> /
          <code>useColumnModal</code> / <code>useContextMenu</code> /
          <code>useTreeRows</code> 等。
        </p>
        <p class="impl__p">
          这和 Table 拆 <code>base/virtual/tree/selection</code> 四个入口是同一思路：
          <b>把「按功能分支的 if」变成「按能力拆的模块」</b>，
          改填充逻辑时不用读完整份 751 行。
        </p>

        <h3 class="impl__h3">07 受控 vs 非受控：一个 prop 决定数据源</h3>
        <p class="impl__p">
          <b>非受控</b>：只给 <code>defaultColumns / defaultRows</code>，组件自己持有数据；
          <b>受控</b>：给 <code>columns / data</code>，外部持有，组件改完抛
          <code>update:data / update:columns / change</code>。
          判断方式与 <code>v-model</code> 一致 —— 看有没有传受控 prop。
        </p>
        <p class="impl__p">
          两个方向都要管：<b>external → internal</b> 用 watch 同步进来；
          <b>internal → external</b> 每次变更后抛<b>深拷贝</b>。
          抛引用会让外部直接改到内部对象、绕过 watch，快照式撤销栈也会被污染。
        </p>
        <DocCode :code="codeControlled" lang="ts" title="实现：受控与非受控" />

        <h3 class="impl__h3">08 只读：守卫下沉到数据层</h3>
        <p class="impl__p">
          写操作有五条入口：单元格编辑、填充柄、右键菜单、列弹窗、键盘快捷键。
          逐个在 UI 上禁用不仅麻烦，而且一定会漏 —— 所以把 <code>guard()</code>
          放在「唯一的写入口」（数据层），13 个写操作统一拦截。
        </p>
        <p class="impl__p">
          这就是<b>兜底式权限</b>：UI 负责「看起来不能点」，数据层负责「真的改不了」。
          将来新增入口忘了禁用，也不会写出脏数据。
        </p>
        <DocCode :code="codeReadonly" lang="ts" title="实现：只读守卫" />

        <h3 class="impl__h3">09 编辑态：contentEditable 的两种模式</h3>
        <p class="impl__p">
          普通列用 <code>contentEditable="plaintext-only"</code>，富文本列才用
          <code>"true"</code> —— <b>plaintext-only 会让粘贴自动剥离 HTML</b>，
          从源头挡住「粘进一段带样式的网页」。编辑态是显式状态机：聚焦进入、
          Enter 提交、Esc 回滚、失焦提交。
        </p>
        <p class="impl__p">
          用 contentEditable 而不是 input 是为了支持换行与富文本，
          代价是粘贴/光标/撤销都得自己处理（这也是历史栈自己实现快照的原因）。
        </p>
        <DocCode :code="codeEditable" lang="ts" title="实现：编辑态" />

        <h3 class="impl__h3">10 列宽拖拽与键盘导航</h3>
        <p class="impl__p">
          列宽拖拽的关键是<b>起点快照</b>：记录按下时的 <code>startX / startW</code>，
          之后每帧按 <code>起点 + 总位移</code> 重算并夹下限 ——
          写成「宽度 += 1」会累积误差且无法回滚。
        </p>
        <p class="impl__p">
          键盘要对齐 Excel 直觉：方向键移动单元格、Enter 提交并向下、Esc 取消。
          难点在 contentEditable 里方向键默认移光标，要「有内容先编辑、空单元格才导航」。
        </p>
        <DocCode :code="codeResize" lang="ts" title="实现：列宽拖拽" />
        <DocCode :code="codeKeyboard" lang="vue" title="交互：键盘导航" />

        <h3 class="impl__h3">11 已知取舍</h3>
        <ul class="impl__list">
          <li><b>撤销是整表快照</b>：大表（几千格）深拷贝开销明显，应改为「操作记录 + 反向应用」。</li>
          <li><b>填充只支持单轴</b>，不支持二维区域填充与公式填充。</li>
          <li><b>列宽测量用临时 DOM</b>：频繁自适应会触发多次回流，需要节流。</li>
          <li><b>编辑态用 contentEditable 类组件</b>，粘贴富文本时需要自己清洗。</li>
          <li><b>没有虚拟滚动</b>：大表仍全量渲染，与 Table 的 virtual 入口是两套实现。</li>
          <li><b>受控模式每次变更都深拷贝整表</b>：几千格时开销明显，应改为只抛变更部分或增量 patch。</li>
          <li><b><code>readonly</code> 只拦写操作</b>：选中/滚动/列宽拖拽仍可用（只读不等于冻结）。</li>
        </ul>

        <h3 class="impl__h3">12 面试速记</h3>
        <dl class="impl__qa">
          <dt>Q1 表格的填充柄怎么实现？</dt>
          <dd>拖拽得到目标矩形的预览，松手时用生成器逐格产出值：先判等差（每段差相同），否则循环重复源序列。</dd>
          <dt>Q2 为什么不能只用首两项算公差？</dt>
          <dd><code>1 3 4</code> 会被误判成等差而填出 6 7 8；必须校验每一段的差都相同。</dd>
          <dt>Q3 撤销栈为什么用快照而不是命令模式？</dt>
          <dd>实现简单、不用为每种操作写反向逻辑；代价是内存与拷贝开销，所以限制步数。</dd>
          <dt>Q4 连续输入怎么避免每字符一个 undo 步？</dt>
          <dd>按编辑会话合并：进入编辑时 push 一次，编辑过程中的 input 不再入栈。</dd>
          <dt>Q5 列宽自适应为什么不按字符数算？</dt>
          <dd>中英文/数字/图标宽度差异大，字号字重内边距都会影响，只能实测；并要控制测量次数避免 O(行×列) 回流。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped>
.supper-table-demo {
  padding: 24px;
}

.supper-table-demo :deep(.demo-block__body) {
  width: 100%;
}

.supper-table-demo__api {
  margin-top: 32px;
}

.st-demo__tabs {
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

.st-api-title {
  margin: 20px 0 10px;
  font-size: 14px;
  font-weight: 600;
}

.st-builtin {
  margin: 0 0 16px;
  padding-left: 20px;

  li {
    margin: 6px 0;
    font-size: 13px;
    line-height: 1.9;
    color: var(--k-color-text);
  }
}
</style>
