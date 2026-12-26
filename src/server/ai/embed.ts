import "server-only"
import { openai } from "./client"


export const EMBED_MODEL = "text-embedding-3-small"

const BATCH = 100

export async function embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return []

    const out: number[][] = []

    for (let i = 0; i < texts.length; i += BATCH) {
        const res = await openai.embeddings.create({ 
            model: EMBED_MODEL,
            input: texts.slice(i, i + BATCH)
         })

         out.push(...res.data.sort((a, b) => a.index - b.index).map((d) => d.embedding))
    }
    return out
}