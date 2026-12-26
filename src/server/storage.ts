import "server-only"
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

const r2 = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEYID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
})

const Bucket = process.env.R2_BUCKET

export const presignedUpload = (key: string, contentType: string) => {
    return getSignedUrl(r2, new PutObjectCommand({ Bucket, Key: key, ContentType: contentType }), { expiresIn: 300 })
}

export const presignDownload = (key: string, filename: string, inline = false) => {
    return getSignedUrl(r2, new GetObjectCommand({
        Bucket, Key: key,
        ResponseContentDisposition: `${inline ? "inline" : "attachment"}; filename="${filename.replace(/[^\x20-\x7E]|"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(filename)}`
    }),
    { expiresIn: 60 }
)
}

export const statObject = async (key: string) => {
    try {
        const h = await r2.send(new HeadObjectCommand({ Bucket, Key: key }))
        return { size: h.ContentLength ?? 0, contentType: h.ContentType ?? "" }
    } catch (e: unknown) {
        if (( e as { name?: string } ).name === "NotFound") return null
        throw e
    }
}

export const deleteObject = (key: string) => r2.send(new DeleteObjectCommand({ Bucket, Key: key }))

export const getObjectBytes = async(key: string) => {
    const res = await r2.send(new GetObjectCommand({ Bucket, Key: key }))
    return res.Body!.transformToByteArray()
}

