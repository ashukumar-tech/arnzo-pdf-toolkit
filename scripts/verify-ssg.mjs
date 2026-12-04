import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const outputPath = resolve('dist/index.html')
const html = readFileSync(outputPath, 'utf8')

// vite-react-ssg may add attributes to the root element, so match the
// container by its id instead of assuming an exact opening tag.
const rootOpen = html.match(/<div\b[^>]*\bid=["']root["'][^>]*>/)
if (!rootOpen || rootOpen.index === undefined) {
  throw new Error('dist/index.html is missing the #root container')
}

const tagPattern = /<\/?div\b[^>]*>/g
tagPattern.lastIndex = rootOpen.index
let depth = 0
let rootEnd = -1
for (const match of html.matchAll(tagPattern)) {
  if (match[0].startsWith('</')) depth -= 1
  else depth += 1
  if (depth === 0) {
    rootEnd = match.index + match[0].length
    break
  }
}
if (rootEnd < 0) throw new Error('Could not find the closing #root element')

const rootHtml = html.slice(rootOpen.index, rootEnd)
const assetPaths = [...html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g)].map((match) => match[1])
const missingAssets = [...new Set(assetPaths)].filter((asset) => !existsSync(resolve('dist', asset.slice(1))))
if (missingAssets.length) {
  throw new Error(\`Built HTML references missing assets: \${missingAssets.join(', ')}\`)
}

const required = [
  '<h1', '<h2', '<h3', '<p', '<ul', '<details',
  'PDF work.', 'Merge PDF files', 'Split a PDF', 'Compress a PDF',
  'Rotate PDF pages', 'Delete PDF pages', 'Extract PDF pages',
  'Convert images to PDF', 'Convert PDF to PNG',
  'Frequently asked questions', 'No PDF file upload',
]
const missing = required.filter((item) => !rootHtml.includes(item))
if (missing.length) {
  throw new Error(\`Pre-rendered #root is missing expected HTML/content: \${missing.join(', ')}\`)
}

const readableText = rootHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
if (readableText.length < 1000) {
  throw new Error('Pre-rendered #root does not contain enough readable text content')
}

console.log(\`SSG verification passed: dist/index.html contains \${rootHtml.length.toLocaleString()} characters of pre-rendered #root HTML and \${readableText.length.toLocaleString()} characters of readable text. All expected SEO content and asset paths are present.\`)
