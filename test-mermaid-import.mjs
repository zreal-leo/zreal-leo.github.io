/**
 * Minimal pre-flight check for Mermaid diagram support.
 *
 * TDD "RED" step: before we add Mermaid to dependencies, this should fail.
 * TDD "GREEN" step: after adding dependencies + wiring VitePress, this should pass.
 */
async function main() {
  try {
    const mod = await import('mermaid');
    const mermaid = mod?.default ?? mod;

    if (!mermaid) throw new Error('mermaid module not found');

    // Keep the test intentionally lightweight: importability is the first gate.
    console.log('✅ mermaid import ok');
    process.exit(0);
  } catch (err) {
    console.error('❌ mermaid import failed:', err?.message ?? err);
    process.exit(1);
  }
}

main();

