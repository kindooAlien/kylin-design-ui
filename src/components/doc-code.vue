<script setup lang="ts">
import { computed, ref } from 'vue'
import hljs from 'highlight.js/lib/core'
import xml from 'highlight.js/lib/languages/xml'
import css from 'highlight.js/lib/languages/css'
import scss from 'highlight.js/lib/languages/scss'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import bash from 'highlight.js/lib/languages/bash'
import KButton from '@/components/button/index'
import { message } from '@/components/message/useMessage'

// 按需注册高亮语言（与 demo-block 共用同一份 hljs 实例，重复注册同名语言会覆盖，无副作用）
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('css', css)
hljs.registerLanguage('scss', scss)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('bash', bash)

/**
 * DocCode —— 文档页「实现原理」里的代码片段块。
 * 与 demo-block 的区别：demo-block 展示的是可运行示例（上方预览 + 下方折叠源码），
 * 本组件只负责「一段关键代码 + 高亮 + 复制」，用于讲解实现细节。
 */
const props = defineProps<{
  /** 要高亮的代码原文 */
  code: string
  /** 语言：ts / js / vue / scss / css / bash */
  lang?: 'ts' | 'js' | 'vue' | 'scss' | 'css' | 'bash'
  /** 片段标题，例如「懒加载：IntersectionObserver 一次性观察」 */
  title?: string
}>()

const LANG_MAP: Record<string, string> = {
  ts: 'typescript',
  js: 'javascript',
  vue: 'xml',
  scss: 'scss',
  css: 'css',
  bash: 'bash',
}

const highlighted = computed(() => {
  try {
    return hljs.highlight(props.code, { language: LANG_MAP[props.lang ?? 'ts'] }).value
  } catch {
    return props.code
  }
})

const copied = ref(false)

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    message.success('代码已复制')
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    message.error('复制失败，请手动复制')
  }
}
</script>

<template>
  <div class="doc-code">
    <div class="doc-code__head">
      <span class="doc-code__title">{{ title || '关键代码' }}</span>
      <KButton size="mini" text @click="copy">{{ copied ? '已复制' : '复制' }}</KButton>
    </div>
    <pre class="doc-code__pre"><code class="hljs" v-html="highlighted"></code></pre>
  </div>
</template>

<style scoped lang="scss">
.doc-code {
  margin: 12px 0 20px;
  border: 1px solid var(--k-color-border);
  border-radius: 8px;
  overflow: hidden;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 8px 6px 14px;
    background: var(--k-color-bg-secondary);
    border-bottom: 1px solid var(--k-color-border);
  }

  &__title {
    font-size: 12px;
    line-height: 20px;
    color: var(--k-color-text-secondary);
  }

  &__pre {
    margin: 0;
    padding: 14px 16px;
    overflow-x: auto;
    background: var(--k-code-bg, var(--k-color-bg-tertiary));
  }

  code {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    font-size: 12.5px;
    line-height: 1.7;
    color: var(--k-code-text, var(--k-color-text));
    white-space: pre;
  }

  // ---- hljs 高亮 token 配色（同 demo-block，走全局 --k-code-* 变量，暗色自动切换）----
  :deep(.hljs-keyword),
  :deep(.hljs-selector-tag),
  :deep(.hljs-doctag),
  :deep(.hljs-deletion) {
    color: var(--k-code-keyword);
  }

  :deep(.hljs-string),
  :deep(.hljs-regexp),
  :deep(.hljs-addition),
  :deep(.hljs-attribute),
  :deep(.hljs-attr) {
    color: var(--k-code-string);
  }

  :deep(.hljs-comment),
  :deep(.hljs-quote) {
    color: var(--k-code-comment);
    font-style: italic;
  }

  :deep(.hljs-number),
  :deep(.hljs-literal),
  :deep(.hljs-symbol),
  :deep(.hljs-bullet) {
    color: var(--k-code-number);
  }

  :deep(.hljs-tag),
  :deep(.hljs-name),
  :deep(.hljs-built_in),
  :deep(.hljs-type) {
    color: var(--k-code-tag);
  }

  :deep(.hljs-title),
  :deep(.hljs-title.class_),
  :deep(.hljs-function .hljs-title) {
    color: var(--k-code-class);
    font-weight: 600;
  }

  :deep(.hljs-variable),
  :deep(.hljs-template-variable),
  :deep(.hljs-params) {
    color: var(--k-code-text);
  }
}
</style>
