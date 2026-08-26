// 将多个尺寸的 PNG 打包为 ICO（PNG 内嵌格式，Vista+ 全浏览器支持）
import fs from 'node:fs'

const sizes = [16, 32, 48, 64, 128, 256]
const pngs = sizes.map((s) => fs.readFileSync(`/tmp/favicon/favicon-${s}.png`))

const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(sizes.length, 4)

const entries = []
let offset = 6 + sizes.length * 16
for (let i = 0; i < sizes.length; i++) {
  const entry = Buffer.alloc(16)
  entry.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], 0)
  entry.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], 1)
  entry.writeUInt8(0, 2) // colors
  entry.writeUInt8(0, 3) // reserved
  entry.writeUInt16LE(1, 4) // planes
  entry.writeUInt16LE(32, 6) // bpp
  entry.writeUInt32LE(pngs[i].length, 8)
  entry.writeUInt32LE(offset, 12)
  offset += pngs[i].length
  entries.push(entry)
}

fs.writeFileSync(
  'docs/public/favicon.ico',
  Buffer.concat([header, ...entries, ...pngs])
)
console.log('favicon.ico 生成完成')
