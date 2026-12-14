// @vitest-environment node
import { describe, expect, it } from 'vitest'
import Image, { size } from './opengraph-image'

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

// The link-preview image is drawn while the response streams, so a layout
// mistake doesn't fail the build: the route answers 200 with an empty body.
// Reading the whole body here surfaces the error.
describe('link preview image', () => {
  it('renders a PNG of the declared size', async () => {
    const response = await Image()
    const bytes = new Uint8Array(await response.arrayBuffer())

    expect(Array.from(bytes.subarray(0, 8))).toEqual(PNG_SIGNATURE)
    // The IHDR chunk holds the width and height at bytes 16–23.
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    expect({ width: view.getUint32(16), height: view.getUint32(20) }).toEqual(size)
  })
})
