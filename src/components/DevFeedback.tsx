"use client";

import dynamic from "next/dynamic";

function NoFeedback() {
  return null;
}

// Decided at build time, so production builds drop the feedback tool entirely.
export const DevFeedback =
  process.env.NODE_ENV === "development"
    ? dynamic(
        () =>
          import("agentation").then((m) => {
            const Feedback = () => <m.Agentation endpoint="http://localhost:4747" />;
            Feedback.displayName = "DevFeedback";
            return Feedback;
          }),
        { ssr: false },
      )
    : NoFeedback;
