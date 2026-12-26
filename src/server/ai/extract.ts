import "server-only"

import { DocumentItemKind } from "@/app/generated/prisma/enums";

export type PageText = {
    page: number | null;
    text: string;
}

export async function extractText(bytes: Uint8Array, kind: DocumentItemKind): Promise<PageText[]> {
    if (kind === "pdf") {
        const { extractText:pdfText, getDocumentProxy } = await import("unpdf")
        const pdf = await getDocumentProxy(bytes)
        const { text } = await pdfText(pdf, { mergePages: false })
        return text.map((t, i) => ({ page: i + 1, text: t }))
    }
    if (kind === "docx") {
        const mammoth = await import("mammoth")
        const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) })
        return [{ page: null, text: value }]
    }
    return []
}