"use client";

import { Authenticator, useAuthenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import type { ReactNode } from "react";
import { configureAmplify } from "@/lib/amplify";
import { PREVIEW } from "@/lib/auth";
import "./auth.css";
import { SnowyScene } from "./art";

configureAmplify();

const components = {
  Header() {
    return (
      <div className="px-6 pt-6 text-center">
        <h1 className="font-display text-[28px] leading-[34px] font-semibold">Welcome in from the cold</h1>
        <p className="mt-1 text-slate">Sign in with your email, or create an account in a minute.</p>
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
