import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const outputPath = resolve('dist/index.html')
const html = readFileSync(outputPath, 'utf8')
const rootStart = html.indexOf('<div id="root">')
if (rootStart < 0) throw new Error('dist/index.html is missing #root')

const tagPattern = /<\/?div\b[^>]*>/g
 tagPattern.lastIndex = rootStart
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
const rootHtml = html.slice(rootStart, rootEnd)

const required = [
  '<h1', '<h2', '<h3', '<p', '<ul', '<details',
  'PDF work.', 'Merge PDF files', 'Split a PDF', 'Compress a PDF',
  'Rotate PDF pages', 'Delete PDF pages', 'Extract PDF pages',
  'Convert images to PDF', 'Convert PDF to PNG',
  'Frequently asked questions', 'No PDF file upload',
]
const missing = required.filter((item) => !rootHtml.includes(item))
if (missing.length) throw new Error(`Pre-rendered #root is missing expected HTML/content: ${missing.join(', ')}`)
if (rootHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length < 1000) {
  throw new Error('Pre-rendered #root does not contain enough readable text content')
}
console.log(`SSG verification passed: dist/index.html contains ${rootHtml.length.toLocaleString()} characters of pre-rendered #root HTML and all expected SEO content.`)
