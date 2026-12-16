import z from "zod";

export const uploadFileSchema = z.object({
    fileName: z.string().min(2).max(100),
    fileDescription: z.string().min(2).max(200).optional(),
    projectId: z.string().min(2).max(100),
    indexed: z.boolean(),
    clientVisible: z.boolean(),
    contentType: z.string().min(2).max(100),
    size: z.number().min(0).max(100000000)
})