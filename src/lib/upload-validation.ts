import { DocumentItemKind } from "@/app/generated/prisma/enums"

const KIND_BY_MIME: Record<string, DocumentItemKind> = {
    "application/pdf": "pdf",
    "application/msword": "docx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "application/vnd.ms-excel": "xlsx",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "text/csv": "xlsx",
    "text/plain": "other",
    "image/jpeg": "image",
    "image/png": "image",
    "image/webp": "image",
}

export const ALLOWED_DOCUMENT_TYPES = Object.keys(KIND_BY_MIME)
export const kindFromMime = (mime: string): DocumentItemKind => KIND_BY_MIME[mime] ?? "other" 

export const MAX_FILE_SIZE = 50 * 1024 * 1024

export const validateDocument = (fileType: string, fileSize: number) => {
    if (!ALLOWED_DOCUMENT_TYPES.includes(fileType)) {
        return {
            valid: false,
            error: "Unsupported document format"
        }
    }

    if (fileSize > MAX_FILE_SIZE) {
        return {
            valid: false,
            error: "File exceeds 50MB upload limit per document"
        }
    }

    return {
        valid: true,
        error: null
    }
} 