import { ClientStatus, Health, ToneOptions } from "@/app/generated/prisma/enums";
import z from "zod";

export const clientSubmissionSchema = z.object({
    name: z.string().min(2).max(100),
    industry: z.string().min(2).max(100),
    tone: z.enum(ToneOptions),
    website: z.string().min(2).max(100).optional(),
    size: z.string().min(2).max(100),
    phone: z.string().min(2).max(100).optional(),
    address: z.string().min(2).max(100).optional(),
    status: z.enum(ClientStatus),
    health: z.enum(Health),
    primaryContactId: z.string().min(2).max(100).optional(),
    accountManagerId: z.string().min(2).max(100).optional(),
    tags: z.string().array(),
    contractValue: z.number().min(1).max(1000000000).optional(),
    renewalDate: z.coerce.date().optional(),
    summary: z.string().min(2).max(200).optional(),
})

export const updateClientSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    industry: z.string().min(2).max(100).optional(),
    tone: z.enum(ToneOptions).optional(),
    website: z.string().min(2).max(100).optional().nullable(),
    size: z.string().min(2).max(100).optional(),
    phone: z.string().min(2).max(100).optional().nullable(),
    address: z.string().min(2).max(100).optional().nullable(),
    status: z.enum(ClientStatus).optional(),
    health: z.enum(Health).optional(),
    contacts: z.string().array().optional(),
    primaryContactId: z.string().min(2).max(100).optional(),
    accountManagerId: z.string().min(2).max(100).optional().nullable(),
    tags: z.string().array().optional(),
    contractValue: z.number().min(1).max(1000000000).optional().nullable(),
    renewalDate: z.coerce.date().optional().nullable(),
    summary: z.string().min(2).max(200).optional().nullable(),
    members: z.string().array().optional()
})