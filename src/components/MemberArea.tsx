"use client";

import { Amplify } from "aws-amplify";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import "./auth.css";
import Link from "next/link";
import type { ReactNode } from "react";
import Button from "./Button";
import Card from "./Card";

const auth = JSON.parse(process.env.NEXT_PUBLIC_COGNITO_CONFIG ?? "null");
if (auth) Amplify.configure({ version: "1.3", auth });

export default function MemberArea({ children }: { children: ReactNode }) {
  if (!auth) return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <Card>
        <h1 className="font-display text-3xl">Sign in</h1>
        <p className="my-4 text-slate">Sign-in is unavailable until this app is connected to Cognito.</p>
        <Link href="/" className="inline-flex min-h-11 items-center font-bold text-glacier">Back to home</Link>
      </Card>
    </main>
  );
  return (
    <div className="member-area mx-auto max-w-4xl px-5 py-10">
      <Authenticator loginMechanisms={["email"]} signUpAttributes={["email"]}>
        {({ signOut }) => (
          <>
            <nav aria-label="Account" className="mb-8 flex items-center justify-between">
              <Link href="/groups" className="inline-flex min-h-11 items-center font-bold text-glacier">My groups</Link>
              <Button variant="secondary" onClick={signOut}>Sign out</Button>
            </nav>
            {children}
          </>
        )}
      </Authenticator>
    </div>
  );
}
