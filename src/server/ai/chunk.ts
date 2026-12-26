import "server-only"
import { PageText } from "./extract";


const SIZE = 3200, OVERLAP = 400

export function chunkPages(pages: PageText[]) {
    const out: { page: number | null, content: string }[] = []
    for (const p of pages) {
        const text = p.text.replace(/\s+/g, " ").trim()
        for (let start = 0; start < text.length; start += SIZE - OVERLAP) {
            const content = text.slice(start, start + SIZE).trim()
            if (content.length > 40) out.push({ page: p.page, content })
            if (start + SIZE >= text.length) break
        }
    }
    return out
}
