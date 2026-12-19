"use client";

import { Authenticator, useAuthenticator } from "@aws-amplify/ui-react";
import { I18n } from "aws-amplify/utils";
import "@aws-amplify/ui-react/styles.css";
import type { ReactNode } from "react";
import { configureAmplify } from "@/lib/amplify";
import { PREVIEW } from "@/lib/auth";
import "./auth.css";
import { SnowyScene } from "./art";

configureAmplify();

// Sentence case and warmer words for the Amplify sign-in screens (theme.md: sentence case everywhere).
I18n.putVocabulariesForLanguage("en", {
  "Sign In": "Sign in",
  "Sign in": "Sign in",
  "Create Account": "Create account",
  "Enter your Email": "you@example.com",
  "Enter your email": "you@example.com",
  "Enter your Password": "Your password",
  "Enter your password": "Your password",
  "Confirm Password": "Confirm password",
  "Please confirm your Password": "Type your password again",
  "Forgot your password?": "Forgot your password?",
  "Reset Password": "Reset your password",
  "Send code": "Send code",
  "Back to Sign In": "Back to sign in",
  "Confirm Sign Up": "Confirm your email",
  "Confirmation Code": "Code from your email",
  "Enter your code": "6-digit code",
  "Resend Code": "Send a new code",
  "Incorrect username or password.": "That email and password don't match. Try again.",
  "User does not exist.": "That email and password don't match. Try again.",
  "User already exists": "There's already an account with this email. Try signing in.",
  "Your passwords must match": "The two passwords don't match.",
});
I18n.setLanguage("en");

const components = {
  Header() {
    return (
      <div className="px-6 pt-6 text-center">
        <h1 className="font-display text-[28px] leading-[34px] font-semibold text-balance">Welcome in from the cold</h1>
        <p className="mt-1 mb-2 text-balance text-slate">Sign in with your email, or create an account in a minute.</p>
      </div>
    );
  },
};

/** Everything behind sign-in. In the dev preview (never in production) it shows the mock world directly. */
export default function MemberArea({ children }: { children: ReactNode }) {
  if (PREVIEW) return <>{children}</>;
  return (
    <Authenticator.Provider>
      <Gate>{children}</Gate>
    </Authenticator.Provider>
  );
}

function Gate({ children }: { children: ReactNode }) {
  const { authStatus } = useAuthenticator(ctx => [ctx.authStatus]);
  if (authStatus === "authenticated") return <>{children}</>;
  return (
    <main className="mx-auto max-w-[480px] px-4 pb-16">
      <div className="frosted overflow-hidden">
        <SnowyScene height={120} snowman />
        <div className="member-area">
          {authStatus === "configuring" ? (
            <p role="status" className="p-8 text-center text-slate">
              Checking your sign-in…
            </p>
          ) : (
            <Authenticator loginMechanisms={["email"]} signUpAttributes={["email"]} components={components} />
          )}
        </div>
      </div>
    </main>
  );
}
