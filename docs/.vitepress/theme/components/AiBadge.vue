<template>
  <span class="ai-badge" :title="disclaimer">
    AI
  </span>
</template>

<script setup>
const disclaimer =
  '本文由 AI 辅助生成/整理，可能存在不准确或偏差，欢迎指正与补充。'
</script>

<style scoped>
.ai-badge {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  margin-left: 0.45em;
  padding: 0.12em 0.55em;
  border-radius: 999px;

  font-size: 0.78em;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.02em;

  /* 对齐 VitePress 默认 Badge（tip）配色，避免手写颜色偏差 */
  background: var(--vp-c-tip-soft, var(--vp-c-brand-soft));
  border: 1px solid transparent;
  color: var(--vp-c-tip-1, var(--vp-c-brand-1, var(--vp-c-brand, #6e56cf)));

  white-space: nowrap;
}
</style>

