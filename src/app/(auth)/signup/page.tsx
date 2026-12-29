import AuthNavigation from "@/app/components/elements/AuthNav";
import AuthBackdrop, { AuthCardFrame } from "@/app/components/marketing/AuthBackdrop";
import SignupSection from "@/app/components/elements/SignupSection";
import React, { Suspense } from "react";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Sign up",
  description: "Create your Managely workspace. Start a 14-day free trial, no card required.",
  path: "/signup",
});

const SignupPage = () => {
  return (
    <section className="mk-art relative isolate flex min-h-dvh flex-1 w-full min-w-0 flex-col overflow-x-clip">
      <AuthBackdrop />
      <AuthNavigation />
      <div className="font-noto font-bold flex-1 content-center px-4 py-12 sm:py-16">
        <AuthCardFrame variant="signup" className="max-w-lg">
          {/* useSearchParams needs a Suspense boundary or the page fails to prerender */}
          <Suspense>
            <SignupSection />
          </Suspense>
        </AuthCardFrame>
      </div>
    </section>
  );
};

export default SignupPage;
