import AuthNavigation from "@/app/components/elements/AuthNav";
import { AuthBackdropSoft, SoftCardFrame } from "@/app/components/marketing/AuthBackdrop";
import { ResetPasswordSection } from "@/app/components/elements/PasswordResetSection";
import React from "react";

export const metadata = { title: "Choose a new password" };

const Page = () => {
  return (
    <section className="mk-art relative isolate flex min-h-dvh flex-1 w-full min-w-0 flex-col overflow-x-clip">
      <AuthBackdropSoft />
      <AuthNavigation />
      <div className="font-noto font-bold flex-1 content-center px-4 py-12 sm:py-16">
        <SoftCardFrame variant="reset" className="max-w-md">
          <ResetPasswordSection />
        </SoftCardFrame>
      </div>
    </section>
  );
};

export default Page;
