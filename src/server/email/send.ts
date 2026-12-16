import "server-only"
import { Resend } from "resend"
import { ReactElement } from "react"

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export async function sendEmail(o: { to: string, subject: string, react: ReactElement, key?: string }) {
    if (!resend) {
        console.info(`[email:dev] ${o.subject} -> ${o.to}`)
        return { ok: true as const }
    }
    const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM!,
        to: process.env.EMAIL_DEV_TO ?? o.to,
        subject: o.subject,
        react: o.react,
    },
    o.key ? { idempotencyKey: o.key } : undefined
)
    return error ? { ok: false as const, error: error.message } : { ok: true as const }
}