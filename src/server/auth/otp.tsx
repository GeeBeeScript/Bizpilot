import { hashOTP, verifyOTP, generateOTP } from "@/lib/password";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import "server-only"
import { sendEmail } from "../email/send";
import { OtpEmail } from "@/emails/components/OtpEmail";

const OTP_MINUTES= 2
const otpExpiry = () => new Date(Date.now() + OTP_MINUTES * 1000 * 60 ) 
const OTP_MAX_AGE= 15 * 60

export const otpVerification = async (otp: string) => {
  const cookieStore = await cookies();
  const otpHash = cookieStore.get("otp-hash")?.value;
  if (!otpHash) {
    return { error: "OTP was not sent" };
  }

  const otpIsValid = verifyOTP(otp, otpHash);
  if (!otpIsValid) {
    return { error: "Wrong code" };
  }

  try {
    const otpObj = await prisma.otpObject.findFirst({
      where: {
        otp: otpHash,
        expiresAt: {
          gt: new Date(),
        },
      },
    });
    if (!otpObj) {
      return { error: "OTP is expired" };
    }
    return otpObj
  } catch (error) {
    console.log(error);
    return { error: "There was an error during verification" };
  }
};

export const addOTPandSetCookie = async (email: string, name?: string, hashedPassword?: string) => {
  const otp = generateOTP()
  const hashedOTP = hashOTP(otp)
  try {
    const addOTP = await prisma.otpObject.upsert({
    where: { email: email },
    update: {
      otp: hashedOTP,
      expiresAt: otpExpiry(),
      attempts: {
        increment: 1
      },
    },
    create: {
      name: name ?? "",
      email: email,
      password: hashedPassword ?? "",
      otp: hashedOTP,
      expiresAt: otpExpiry(),
    },
  })
  const cookieStore = await cookies()
  cookieStore.set("otp-hash", hashedOTP, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: OTP_MAX_AGE,
  })

  const res = await sendEmail({
    to: addOTP.email,
    subject: "Your BizPilot verification code",
    react: <OtpEmail code={otp} minutes={2} />
  })

  if (!res.ok) {
    console.log("[otp]: email failed, ", res.error)
    return { error: "OTP failed to send" }
  }

  return addOTP
  } catch (error: any) {
    console.error("otpcookie ", error.message)
    return { error: error.message }
  }
}

export const resendOTP = async () => {
    const hash = (await cookies()).get("otp-hash")?.value
    if (!hash) return { error: "Your otp session expired. Start again" }
    const row = await prisma.otpObject.findFirst({
      where: { otp: hash },
      select: { email: true }
    })
    if (!row) return { error: "Your otp session expired. Start again" }
    const setOTP = await addOTPandSetCookie(row.email)
    if (!setOTP || "error" in setOTP) {
      return { error: "We could not send a code. Try again" }
    }
    return { ok: true }
}
