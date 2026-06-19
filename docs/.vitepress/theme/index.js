import DefaultTheme from 'vitepress/theme'
import { inBrowser, onContentUpdated } from 'vitepress'
import AiBadge from './components/AiBadge.vue'

export default {
  extends: DefaultTheme,
  async enhanceApp({ app }) {
    // Make markdown usage like: `# Title <AiBadge />` work consistently (SSR + CSR).
    app.component('AiBadge', AiBadge)

    if (!inBrowser) return

    let mermaid
    let mermaidInitPromise

    const initMermaid = async () => {
      if (mermaidInitPromise) return mermaidInitPromise
      mermaidInitPromise = (async () => {
        const mod = await import('mermaid')
        mermaid = mod?.default ?? mod

        mermaid.initialize({
          startOnLoad: false,
        })
      })()
      return mermaidInitPromise
    }

    let rendering = false
    let queued = false

    const renderMermaidBlocks = async () => {
      await initMermaid()

      const blocks = Array.from(
        document.querySelectorAll('div.language-mermaid:not([data-mermaid-processed="true"])')
      )
      if (blocks.length === 0) return

      for (const block of blocks) {
        const codeEl = block.querySelector('pre code')
        const source = codeEl?.textContent?.trim()
        if (!source) continue

        // Create a mermaid target node; mermaid.run() will replace its content with SVG.
        const mermaidEl = document.createElement('div')
        mermaidEl.className = 'mermaid'
        mermaidEl.textContent = source

        block.dataset.mermaidProcessed = 'true'
        block.replaceWith(mermaidEl)

        try {
          await mermaid.run({ nodes: [mermaidEl] })
        } catch (err) {
          // If one diagram fails, restore the original code block for easier debugging.
          console.error('[mermaid] render failed:', err)
          mermaidEl.replaceWith(block)
        }
      }
    }

    const scheduleRender = () => {
      if (rendering) {
        queued = true
        return
      }
      rendering = true

      Promise.resolve()
        .then(renderMermaidBlocks)
        .catch((err) => console.error('[mermaid] renderMermaidBlocks error:', err))
        .finally(() => {
          rendering = false
          if (queued) {
            queued = false
            scheduleRender()
          }
        })
    }

    onContentUpdated(() => {
      scheduleRender()
    })

    // Initial render (in case onContentUpdated doesn't fire for the first paint).
    scheduleRender()
  },
}

