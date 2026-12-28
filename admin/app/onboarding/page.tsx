import { Suspense } from "react";
import { OnboardingPage } from "@/components/pages/OnboardingPage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <OnboardingPage />
    </Suspense>
  );
}
