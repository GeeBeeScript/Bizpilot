import AuthNavigation from "@/app/components/elements/AuthNav";
import AuthBackdrop, { AuthCardFrame } from "@/app/components/marketing/AuthBackdrop";
import LoginSection from "@/app/components/elements/LoginSection";
import React from "react";
import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { checkCookies } from "@/actions/auth-actions";

export const metadata = { title: "Sign in" };

const LoginPage = async () => {
  const session = await auth();
  await checkCookies()

  console.log(session?.user, session?.user?.name);

  // if (session?.user) redirect("/u/dashboard");

  return (
    <section className="mk-art relative isolate flex min-h-dvh flex-1 w-full min-w-0 flex-col overflow-x-clip">
      <AuthBackdrop />
      <AuthNavigation />
      <div className="font-noto font-bold flex-1 content-center px-4 py-12 sm:py-16">
        <AuthCardFrame variant="login" className="max-w-md">
          <LoginSection />
        </AuthCardFrame>
      </div>
    </section>
  );
};

export default LoginPage;
