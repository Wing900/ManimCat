import assert from 'node:assert/strict'
import { getApiRagService } from '../src/knowledge/api-rag'
import { miniLmModelDirectory } from '../src/knowledge/api-rag/mini-lm-embedding'

// ready() loads the stored indexes. A text query also exercises the lazy ONNX session.
console.log('MiniLM directory', miniLmModelDirectory())
const service = getApiRagService()
await service.ready()
for (const [pkg, query, expected] of [
  ['manim', 'draw a circle', 'manimgx.Circle'],
  ['matplotlib', 'scatter plot', 'matplotlib.pyplot.scatter']
] as const) {
  const { candidates } = await service.search(pkg, { query })
  assert.ok(candidates.length && candidates.every(hit => Number.isFinite(hit.score)),
    `Expected finite search scores for ${pkg}`)
  assert.equal(candidates[0].symbol, expected)
  console.log(pkg, candidates[0].symbol, candidates[0].score)
}
