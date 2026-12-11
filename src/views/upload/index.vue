<script setup lang="ts">
import { ref } from 'vue'
import KTab from '@/components/tab/index'
import KTabPane from '@/components/tab/pane'
import DocCode from '@/components/doc-code.vue'
import DemoBlock from '@/components/demo-block.vue'
import APITable from '@/components/api-table/index.vue'
import { apiProps, apiEvents, apiSlots } from './api-data'
import {
  codeState,
  codeAddFiles,
  codeLimit,
  codeBlob,
  codeDrag,
  codeCard,
  codeUpload,
  codeStates,
} from './impl-snippets'

import BasicDemo from './demos/basic.vue'
import CardDemo from './demos/card.vue'
import DragDemo from './demos/drag.vue'
import CardDragDemo from './demos/card-drag.vue'
import StatusDemo from './demos/status.vue'
import CustomTextDemo from './demos/custom-text.vue'
import ManualDemo from './demos/manual.vue'
import basicCode from './demos/basic.vue?raw'
import cardCode from './demos/card.vue?raw'
import dragCode from './demos/drag.vue?raw'
import cardDragCode from './demos/card-drag.vue?raw'
import statusCode from './demos/status.vue?raw'
import customTextCode from './demos/custom-text.vue?raw'
import manualCode from './demos/manual.vue?raw'

/** 内容区两个页签：用例（默认）/ 实现原理 */
const tab = ref('demo')
</script>

<template>
  <section class="upload-demo">
    <h1>Upload 组件用例</h1>
    <p>
      支持点击选择与拖拽上传：文件进入列表后按 ready / uploading / success / fail 流转并展示进度；
      列表形态可选文件名列表（text）或圆角方形图片卡片（picture-card），支持限制张数与整体禁用。
    </p>

    <KTab v-model="tab" class="upload-demo__tabs">
      <KTabPane k="demo" label="组件用例">
        <DemoBlock
          title="基础用法"
          description="点击按钮选择文件自动上传，上传中显示进度条，成功 / 失败展示状态图标；limit 限制个数，超出触发 exceed。"
          :code="basicCode"
        >
          <BasicDemo />
        </DemoBlock>

        <DemoBlock
          title="图片卡片（picture-card）"
          description="圆角方形缩略图网格，末尾「+」块既是点击入口也是上传占位；悬停图片显示预览 / 删除，达到 limit 后「+」自动隐藏。disabled 变淡并禁用光标，readonly 外观不变、只是不能改（预览仍可用）。"
          :code="cardCode"
        >
          <CardDemo />
        </DemoBlock>

        <DemoBlock
          title="拖拽上传（drag）"
          description="触发区变成拖拽框：拖入文件时边框高亮，松手即加入列表；拖拽与点击选择走同一条添加链路。注意拖入的文件不受 accept 约束，格式校验要放在 before-upload。"
          :code="dragCode"
        >
          <DragDemo />
        </DemoBlock>

        <DemoBlock
          title="状态演示（模拟）"
          description="直接给 file-list 里的 status 模拟五种状态：idle 灰虚线、uploading 蓝底 + 菊花、success 绿底、warning 黄底、error 红底；框内统一用 KResult 展示。"
          :code="statusCode"
        >
          <StatusDemo />
        </DemoBlock>

        <DemoBlock
          title="自定义文案"
          description="四种方式：text 改拖拽框主文案、text 改卡片「+」块文案、#dragger 插槽换掉整块内容、#result 插槽改状态区文案。不传则全部走内置默认文案。"
          :code="customTextCode"
        >
          <CustomTextDemo />
        </DemoBlock>

        <DemoBlock
          title="卡片 + 拖拽"
          description="list-type=picture-card 与 drag 组合：「+」块同时是拖放目标，拖进来直接变成缩略图卡片。"
          :code="cardDragCode"
        >
          <CardDragDemo />
        </DemoBlock>

        <DemoBlock
          title="手动上传"
          description="auto-upload 为 false 时选择后不立即上传，通过 ref 调用 submit() 上传、clearFiles() + handleStart() 实现新文件覆盖旧文件；before-upload 校验格式与大小。"
          :code="manualCode"
        >
          <ManualDemo />
        </DemoBlock>

        <section class="upload-demo__api">
          <h2>API</h2>
          <APITable :props="apiProps" :emits="apiEvents" :slots="apiSlots" />
          <h3>Methods（ref 调用）</h3>
          <p class="upload-demo__methods">
            submit()：上传所有 ready 状态文件；clearFiles()：清空列表并中断上传；
            abort(file?)：中断指定（不传则全部）上传；handleStart(file)：手动把原始 File 加入列表。
          </p>
        </section>
      </KTabPane>

      <KTabPane k="impl" label="实现原理">
        <!-- ==================== 01 ==================== -->
        <h3 class="impl__h3">01 一个内部列表 + 一个状态机</h3>
        <p class="impl__p">
          上传组件最容易写乱的地方是"文件状态存在哪"。这里的原则是：
          <b>内部维护 <code>uploadFiles</code> 作为唯一数据源，<code>file-list</code> 只是对外的镜像</b>。
        </p>
        <p class="impl__p">
          原因很直接：上传过程中会持续修改 <code>status</code> 与 <code>percentage</code>，
          这些都是组件内部状态，直接改 <code>props.fileList</code> 违反单向数据流。
          所以内部维护一份，每次变更后 <code>emit('update:fileList')</code> 回写。
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>状态</th>
              <th>含义</th>
              <th>列表表现</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>ready</code></td><td>已入列，等上传（autoUpload=false 时停留在此）</td><td>文件名 / 缩略图</td></tr>
            <tr><td><code>uploading</code></td><td>请求中，<code>percentage</code> 才有意义</td><td>进度条 / 环形进度遮罩</td></tr>
            <tr><td><code>success</code></td><td>2xx 返回</td><td>绿色对勾</td></tr>
            <tr><td><code>fail</code></td><td>网络错误或非 2xx</td><td>红色叉号 / 红色边框</td></tr>
          </tbody>
        </table>
        <p class="impl__p">
          监听 <code>fileList</code> 时有一个关键判断：<b>按 uid 比对</b>。
          父组件用 <code>v-model</code> 时，会把我们刚 emit 出去的数据再回传回来；
          如果无条件重建内部对象，正在上传的那个对象就被替换掉了，进度会瞬间归零。
        </p>
        <DocCode :code="codeState" lang="ts" title="实现：内部数据源与回写" />

        <!-- ==================== 02 ==================== -->
        <h3 class="impl__h3">02 唯一入口：点击选择和拖拽上传共用一条链路</h3>
        <p class="impl__p">
          加了拖拽以后，最常见的坑是<b>写两套添加逻辑</b>：一套在 <code>input.change</code> 里，
          一套在 <code>drop</code> 里。结果是 limit 校验、<code>beforeUpload</code>、自动上传
          在某一条路径上漏掉（比如拖拽进去了但没校验大小）。
        </p>
        <p class="impl__p">
          这里的做法是把 <code>addFiles(files)</code> 作为唯一入口，两个事件只负责"取出 File 数组"：
        </p>
        <ul class="impl__list">
          <li><code>handleChange</code>：从 <code>input.files</code> 取，取完 <code>input.value = ''</code>
            （否则同一个文件第二次选不会触发 change）。</li>
          <li><code>handleDrop</code>：从 <code>dataTransfer.files</code> 取，<code>Array.from</code> 转成数组
            （FileList 不是数组，没有 forEach 的可靠语义）。</li>
        </ul>
        <p class="impl__p">
          还有一个细节：<code>uid</code> 用 <code>Object.defineProperty</code> 写入，且必须
          <code>configurable: true</code> —— 否则把<b>同一个 File 对象</b>拖进来两次时，
          第二次定义 <code>uid</code> 会抛 TypeError。
        </p>
        <DocCode :code="codeAddFiles" lang="ts" title="实现：addFiles 单一入口" />

        <!-- ==================== 03 ==================== -->
        <h3 class="impl__h3">03 limit：默认整体拒绝，需要"覆盖"就交给业务</h3>
        <p class="impl__p">
          <code>limit</code> 校验刻意做成<b>整体拒绝</b>而不是"能加几个加几个"：
          一次选 5 个但只剩 2 个名额时，偷偷只加 2 个会让用户以为都传上去了。
          所以直接一个都不加，抛 <code>exceed</code> 事件把"超出的那些 File"给业务。
        </p>
        <p class="impl__p">
          业务想实现"新图覆盖旧图"，就在 <code>exceed</code> 里
          <code>clearFiles()</code> + <code>handleStart(files[0])</code> —— 这也是 Element Plus 的官方推荐写法。
          卡片模式另外加了一层<b>视觉限制</b>：达到上限直接不渲染「+」块，
          比"点了才告诉你超限"体验好得多。
        </p>
        <DocCode :code="codeLimit" lang="ts" title="实现：两种 limit 策略" />

        <!-- ==================== 04 ==================== -->
        <h3 class="impl__h3">04 卡片模式的核心难点：blob 地址的生命周期</h3>
        <p class="impl__p">
          文件名列表模式下，没上传完的文件只需要显示名字；但卡片模式必须<b>立刻显示刚选的那张图</b>，
          而此时服务端还没有返回 URL。所以给图片文件造一个
          <code>URL.createObjectURL(file)</code> 的临时地址存在 <code>thumbUrl</code> 上。
        </p>
        <p class="impl__p">
          这个地址指向的是浏览器内存，<b>不回收就会泄漏</b>，而它恰恰是最容易漏的一步。
          组件里管了四个回收时机：删除单个文件、清空列表、外部整体换数据、组件卸载。
        </p>
        <p class="impl__p">
          为什么不用 <code>FileReader.readAsDataURL</code>？因为 base64 会让体积膨胀约 1/3，
          而且要把整个文件读进内存里；<code>createObjectURL</code> 只是登记一个引用，代价小得多。
        </p>
        <DocCode :code="codeBlob" lang="ts" title="实现：createObjectURL 与四处 revoke" />

        <!-- ==================== 05 ==================== -->
        <h3 class="impl__h3">05 拖拽上传：四个事件，两个坑</h3>
        <p class="impl__p">
          拖放的事件链是 <code>dragenter → dragover（持续触发）→ dragleave → drop</code>。两个坑必须处理：
        </p>
        <ul class="impl__list">
          <li><b><code>dragover</code> 必须 <code>preventDefault()</code></b>：不阻止默认行为，
            浏览器会认为这个区域"不接收"，<code>drop</code> 永远不会触发，
            而是直接把文件当成一次页面导航打开（整个页面被图片替换掉）。</li>
          <li><b><code>dragleave</code> 会在子元素之间移动时触发</b>：拖拽框里有图标和文字，
            指针从框移到图标上就会触发一次 leave。直接用布尔值高亮会疯狂闪烁，
            所以用"进入次数"计数，归零才算真的离开。</li>
        </ul>
        <p class="impl__p">
          另外两个容易忽略的点：<code>dataTransfer.dropEffect</code> 要设成
          <code>copy</code> / <code>none</code>，用户才知道这里能不能放；
          拖入的文件<b>不受 <code>accept</code> 约束</b>（浏览器只在文件选择框里做过滤），
          格式校验必须放在 <code>beforeUpload</code> 里。
        </p>
        <DocCode :code="codeDrag" lang="ts" title="实现：拖拽事件链与计数高亮" />

        <!-- ==================== 06 ==================== -->
        <h3 class="impl__h3">06 卡片网格：固定方块 + 复用 KImage</h3>
        <p class="impl__p">
          卡片用 <code>flex-wrap</code> + <code>gap</code> + <b>固定 96×96</b> 的方块。
          这里没有做"按容器宽度自动算列数"（瀑布流那种），因为缩略图是等大方块，
          尺寸稳定比塞满更重要，否则每张图位置都在变。
        </p>
        <p class="impl__p">
          缩略图直接复用 <code>KImage</code>：<code>width="100%"</code> + <code>ratio={1}</code>
          + <code>fit="cover"</code> —— 比例占位、居中裁剪、加载失败兜底全都是现成的，
          不用再写一套图片逻辑（这也是瀑布流那次纠正后的统一做法）。
        </p>
        <p class="impl__p">
          hover 操作层用 <code>position: absolute; inset: 0</code> + <code>opacity 0 → 1</code>；
          里面的预览 / 删除按钮点击时必须 <code>stopPropagation()</code>，
          否则事件冒泡到卡片上，会触发外层的点击行为。
        </p>
        <DocCode :code="codeCard" lang="vue" title="实现：卡片渲染与操作层" />

        <!-- ==================== 07 ==================== -->
        <h3 class="impl__h3">07 上传请求：为什么是 XHR 而不是 fetch</h3>
        <p class="impl__p">
          <code>fetch</code> 目前<b>没有上传进度事件</b>（<code>ReadableStream</code> 只能读下载进度）。
          要做进度条只能用 <code>XMLHttpRequest</code> 的 <code>upload.onprogress</code>，
          而且必须先判断 <code>lengthComputable</code>，否则 <code>total</code> 是 0、会算出 Infinity。
        </p>
        <p class="impl__p">
          abort 句柄存在 <code>Map&lt;uid, () =&gt; xhr.abort()&gt;</code> 里，
          这样既能单文件中断（<code>abort(file)</code>），也能在清空列表 / 组件卸载时统一中断，
          避免"组件都销毁了请求还在跑，回调去改一个已经不存在的对象"。
        </p>
        <DocCode :code="codeUpload" lang="ts" title="实现：XHR 上传、进度与中断" />

        <!-- ==================== 08 ==================== -->
        <h3 class="impl__h3">08 三种交互态：normal / readonly / disabled</h3>
        <p class="impl__p">
          一开始只有 <code>disabled</code>，但在「详情页展示已上传附件」这种场景里很别扭：
          文件是正常的业务数据，只是不该改，变成半透明加禁用光标会让人以为组件坏了。
          所以补了 <code>readonly</code>：<b>外观完全正常，只是不能改</b>。
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>能力</th>
              <th>normal</th>
              <th>readonly</th>
              <th>disabled</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>选择文件 / 拖拽 / 删除</td><td>✓</td><td>✗</td><td>✗</td></tr>
            <tr><td>「+」添加块</td><td>✓</td><td>保留（点不动）</td><td>保留（点不动）</td></tr>
            <tr><td>hover 边框变主色</td><td>✓</td><td>✗</td><td>✗</td></tr>
            <tr><td>预览</td><td>✓</td><td>✓</td><td>✓</td></tr>
            <tr><td>外观</td><td>正常</td><td><b>与正常一致</b></td><td>降透明度 0.6</td></tr>
            <tr><td>光标</td><td>pointer</td><td>default</td><td>not-allowed</td></tr>
          </tbody>
        </table>
        <p class="impl__p">
          两个态都<b>不隐藏任何元素</b>：文件卡片外的「+」块、拖拽框都保留——
          它本身就是信息（“这里可以传文件”），删掉反而像是页面坏了。
          不可操作靠三层表达：光标（not-allowed / default）、hover 不再变主色、点击无效。
        </p>
        <p class="impl__p">
          实现上不写两个开关，而是派生一个 <code>notEditable = disabled || readonly</code>，
          所有交互入口统一用它拦——<b>关键是入口要全</b>：
          点击（触发区 / 「+」块）、<code>addFiles</code>（选择与拖拽的公共入口）、
          <code>dragenter</code>（连高亮也不该亮）、<code>handleRemove</code>。
          漏一个就会出「看着只读却能拖进来」这类漏洞。
          视觉差异则完全交给 class（<code>is-disabled</code> / <code>is-readonly</code>），不混进逻辑。
        </p>
        <DocCode :code="codeStates" lang="ts" title="实现：一个开关拦四个入口，视觉交给 class" />

        <!-- ==================== 09 ==================== -->
        <h3 class="impl__h3">09 状态区：为什么是 KResult + KLoading + KButton</h3>
        <p class="impl__p">
          拖拽框不只是「接收文件」的容器，它还是**状态显示器**。五档状态的判定规则是：
          列表为空 → <code>idle</code>；有失败 → <code>error</code>；还在传 → <code>uploading</code>；
          有文件被拦截或超出数量 → <code>warning</code>；其余 → <code>success</code>。
        </p>
        <p class="impl__p">
          界面全部由库内组件拼装，不自己画图标和文字：
        </p>
        <ul class="impl__list">
          <li><b>边框与背景</b>：状态类（<code>is-uploading / is-success / is-warning / is-fail</code>）
            同时决定边框色和浅色背景，颜色一律取 token
            （<code>--k-color-primary-light</code> 等），暗色主题自动跟随。</li>
          <li><b>内容</b>：统一用 <code>KResult</code>。上传中把 <code>KLoading</code>（primary 菊花）
            塞进 <code>#icon</code> 插槽，标题里带百分比；成功 / 异常 / 失败直接用
            <code>icon="success | warning | error"</code>。</li>
          <li><b>操作按钮</b>：走 <code>KResult</code> 的 <code>#extra</code> 插槽，用
            <code>KButton</code>，且 <code>type</code> 跟着状态走 ——
            success 绿「继续上传」、warning 橙 / error 红「重新上传」、uploading 蓝「取消上传」。</li>
        </ul>
        <p class="impl__p">
          这些按钮都必须 <code>stopPropagation()</code>：整个拖拽框本身是「点击选择文件」的区域，
          不拦冒泡就会出现「点取消上传，结果又弹出了文件选择框」。
        </p>

        <!-- ==================== 10 ==================== -->
        <h3 class="impl__h3">10 尺寸、边框与文案：全部走变量 + 插槽</h3>
        <p class="impl__p">
          这几项都做成「一处声明、样式层消费」，避免在 JSX 里散落魔法数字：
        </p>
        <table class="impl__table">
          <thead>
            <tr>
              <th>属性</th>
              <th>下发的 CSS 变量</th>
              <th>消费方</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>borderType</code>（solid / dashed / dotted，默认 dashed）</td><td><code>--k-upload-border-style</code></td><td>卡片与拖拽框</td></tr>
            <tr><td><code>borderWidth</code></td><td><code>--k-upload-border-width</code></td><td>卡片与拖拽框</td></tr>
            <tr><td><code>size</code>（small 72 / middle 96 / large 128 / 数字）</td><td><code>--k-upload-card-size</code>、<code>--k-upload-min-height</code></td><td>卡片边长、拖拽框最小高度</td></tr>
            <tr><td><code>width</code> / <code>height</code></td><td><code>width</code>、<code>--k-upload-height</code></td><td>根元素宽度、拖拽框固定高度</td></tr>
          </tbody>
        </table>
        <p class="impl__p">
          一个坑：传了 <code>height</code> 必须把 <code>min-height</code> 同步设成同值，
          否则会被 <code>size</code> 推算出的最小高度顶大（写死 <code>height: 84px</code> 却渲染成 96px）。
        </p>
        <p class="impl__p">
          文案的自定义优先级是
          <code>#default &gt; #dragger &gt; #result &gt; 内置默认</code>：
          <code>#default</code> 接管整块内容，<code>#dragger</code> 只换拖拽框，
          <code>#result</code> 接收 <code>{ state, percent }</code> 只换状态区；
          而 <code>text</code> 是最轻量的入口，同时作用于拖拽框主文案与卡片「+」块。
          内置文案里的「点击上传」也不再写死 <code>span</code>，而是
          <code>KButton type="primary" link underline</code>。
        </p>
        <p class="impl__p">
          卡片预览同理：不在卡里另开弹层，而是给内部 <code>KImage</code> 传
          <code>preview-src-list</code>，并调用它暴露的 <code>openPreview()</code> ——
          缩放、旋转、1:1、左右切换全部复用 <code>KImageViewer</code>。
        </p>

        <!-- ==================== 11 ==================== -->
        <h3 class="impl__h3">11 已知取舍（以及可以继续补的）</h3>
        <ul class="impl__list">
          <li><b>没有自定义请求</b>：只支持内置 XHR。<code>httpRequest</code> 钩子（EP 有）能让业务接管上传，
            比如接阿里云 OSS 直传、加签名、走 GraphQL。</li>
          <li><b>没有 <code>on-exceed</code> 之外的裁剪</b>：不做"自动丢弃多余文件"，需要业务自己组合。</li>
          <li><b>没有图片压缩 / 剪裁</b>：图片卡片模式常见需求，需要在 <code>beforeUpload</code> 里自己做 canvas 处理。</li>
          <li><b>没有分片上传与断点续传</b>：大文件场景需要另做，核心是切片（File.slice）+ 并发控制 + 合并请求。</li>
          <li><b>没有 <code>picture</code>（小图列表）形态</b>：目前只有 text 与 picture-card 两种。</li>
          <li><b>卡片尺寸固定 96px</b>，不提供 <code>cardSize</code> 之类的自定义入口。</li>
        </ul>

        <!-- ==================== 12 ==================== -->
        <h3 class="impl__h3">12 面试速记：能被追问的 8 个问题</h3>
        <dl class="impl__qa">
          <dt>Q1 卡片模式在图片没上传完时怎么显示缩略图？</dt>
          <dd><code>URL.createObjectURL(file)</code> 造 blob 地址，配合 <code>revokeObjectURL</code> 在删除 / 清空 / 换数据 / 卸载时回收；不用 base64 是为了避免体积膨胀与整文件进内存。</dd>

          <dt>Q2 拖拽上传必须处理哪两个事件细节？</dt>
          <dd><code>dragover</code> 要 <code>preventDefault</code>（否则 drop 不触发、浏览器直接打开文件）；<code>dragleave</code> 要按进入次数计数（否则子元素间移动会闪烁）。</dd>

          <dt>Q3 点击选择和拖拽怎么保证行为一致？</dt>
          <dd>两个事件只负责取出 <code>File[]</code>，其余（limit / beforeUpload / 入列 / 自动上传）统一走 <code>addFiles</code> 一个入口。</dd>

          <dt>Q4 limit 超出时为什么不"能加几个加几个"？</dt>
          <dd>部分添加会让用户误以为全部成功；整体拒绝 + <code>exceed</code> 事件语义更清晰，覆盖旧文件交给业务用 <code>clearFiles</code> + <code>handleStart</code> 组合。</dd>

          <dt>Q5 为什么用 XHR 不用 fetch？</dt>
          <dd><code>fetch</code> 没有上传进度事件；要进度条只能用 <code>xhr.upload.onprogress</code>，并注意 <code>lengthComputable</code>。</dd>

          <dt>Q6 上传中的文件列表状态怎么不被父组件回写冲掉？</dt>
          <dd>内部 <code>uploadFiles</code> 是唯一数据源；监听外部 <code>fileList</code> 时按 <code>uid</code> 比对，同一批数据直接跳过，不重建对象。</dd>

          <dt>Q7 大文件上传怎么做？</dt>
          <dd>分片（<code>File.slice</code>）+ 并发控制 + 断点续传（记录已完成分片）+ 服务端合并；再配秒传（文件 hash 预检）。</dd>

          <dt>Q8 <code>disabled</code> 和 <code>readonly</code> 怎么分？</dt>
          <dd>两者都不能改（不能选择 / 拖拽 / 删除、不渲染「+」块），区别在视觉语义：disabled 表示功能不可用（降透明度 + not-allowed），readonly 表示数据不该改（外观完全正常）。实现上派生一个 <code>notEditable</code> 统一拦入口，视觉差异交给 class。</dd>
        </dl>
      </KTabPane>
    </KTab>
  </section>
</template>

<style scoped lang="scss">
.upload-demo {
  padding: 24px;

  h1 {
    margin-bottom: 8px;
  }

  > p {
    margin-bottom: 16px;
    color: var(--k-color-text-secondary);
  }

  &__tabs {
    margin-bottom: 24px;
  }

  &__api {
    margin-top: 32px;

    h2 {
      margin-bottom: 12px;
    }

    h3 {
      margin: 20px 0 8px;
      font-size: 14px;
    }
  }

  &__methods {
    font-size: 13px;
    line-height: 1.9;
    color: var(--k-color-text-secondary);
  }
}

/* ==================== 实现原理页排版 ==================== */
.impl {
  &__h3 {
    margin: 32px 0 12px;
    padding-left: 10px;
    font-size: 15px;
    font-weight: 600;
    line-height: 22px;
    border-left: 3px solid var(--k-color-primary);

    &:first-child {
      margin-top: 16px;
    }
  }

  &__p {
    margin: 0 0 12px;
    font-size: 13.5px;
    line-height: 1.9;
    color: var(--k-color-text);
  }

  &__list {
    margin: 0 0 12px;
    padding-left: 20px;

    li {
      margin: 6px 0;
      font-size: 13.5px;
      line-height: 1.9;
      color: var(--k-color-text);
    }
  }

  &__p,
  &__list {
    code {
      padding: 1px 5px;
      margin: 0 1px;
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
      font-size: 12.5px;
      color: var(--k-color-primary);
      background: var(--k-color-bg-secondary);
      border-radius: 4px;
    }
  }

  &__table {
    width: 100%;
    margin: 4px 0 14px;
    border-collapse: collapse;
    font-size: 12.5px;

    th,
    td {
      padding: 8px 10px;
      text-align: left;
      line-height: 1.7;
      border: 1px solid var(--k-color-border);
      color: var(--k-color-text);
    }

    th {
      font-weight: 600;
      background: var(--k-color-bg-secondary);
      color: var(--k-color-text-secondary);
    }

    code {
      padding: 1px 4px;
      font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
      font-size: 12px;
      background: var(--k-color-bg-secondary);
      border-radius: 3px;
    }
  }

  &__qa {
    margin: 0 0 12px;

    dt {
      margin-top: 14px;
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.9;
      color: var(--k-color-text);
    }

    dd {
      margin: 4px 0 0;
      padding-left: 12px;
      font-size: 13.5px;
      line-height: 1.9;
      color: var(--k-color-text-secondary);
      border-left: 2px solid var(--k-color-border);

      code {
        padding: 1px 5px;
        font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
        font-size: 12.5px;
        color: var(--k-color-primary);
        background: var(--k-color-bg-secondary);
        border-radius: 4px;
      }
    }
  }
}
</style>
