export async function boundedBody(response: Response, maxBytes: number): Promise<Buffer> {
  if (!response.ok || !response.body) throw new Error(`Catalog download failed (${response.status})`)
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.length
      if (length > maxBytes) throw new Error('Catalog exceeds the download size limit')
      chunks.push(value)
    }
  } finally {
    await reader.cancel()
  }
  return Buffer.concat(chunks, length)
}
