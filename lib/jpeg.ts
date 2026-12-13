import fs from "node:fs"

/**
 * Width and height of a baseline or progressive JPEG, read from its SOF
 * marker. Returns undefined if the file isn't a JPEG. Synchronous and
 * dependency-free, so posts can be loaded without sharp.
 */
export function jpegSize(
  file: string,
): { width: number; height: number } | undefined {
  const buf = fs.readFileSync(file)
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return undefined

  let i = 2
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return undefined
    const marker = buf[i + 1]
    // Fill bytes before a marker.
    if (marker === 0xff) {
      i++
      continue
    }
    const length = buf.readUInt16BE(i + 2)
    // SOF0–SOF15, except DHT (C4), JPG (C8) and DAC (CC).
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
    }
    i += 2 + length
  }
  return undefined
}
