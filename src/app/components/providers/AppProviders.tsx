"use client";

import { ThemeProvider } from "next-themes";
import { MotionConfig } from "motion/react";
import { Toaster } from "@/app/components/ui/toast";
import { TooltipProvider } from "@/app/components/ui/tooltip";
import Providers from "@/app/providers";

const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <Providers>
      <ThemeProvider
        attribute="class"
        // Light unless the user picks another theme in Settings or the user menu; "System" stays available as an explicit choice
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <MotionConfig reducedMotion="user">
          <TooltipProvider delay={300}>
            <Toaster limit={3}>{children}</Toaster>
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </Providers>
  );
};

export default AppProviders;
