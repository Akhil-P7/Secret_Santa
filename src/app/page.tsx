"use client";

import { Gift, Lock, Share2, Sparkles } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { GiftBox, SnowyScene } from "@/components/art";
import { useAuthUser } from "@/lib/auth";

const steps = [
  { Icon: Share2, title: "Invite your people", body: "Create a group, set a ₹ budget range and share the link on WhatsApp." },
  { Icon: Gift, title: "Wish for three things", body: "Everyone adds up to 3 wishes with a store link, plus a private budget vote." },
  { Icon: Lock, title: "A fair, secret draw", body: "Only you see your giftee. Nobody, not even the organiser, sees the pairs." },
];

export default function Landing() {
  const user = useAuthUser();
  const signedIn = Boolean(user);
  return (
    <main className="mx-auto w-full max-w-[1100px] px-4 pb-16 sm:px-6">
      <section aria-labelledby="hero-title" className="frosted overflow-hidden !bg-gradient-to-b from-ice-100 via-frost to-white !p-0">
        <div className="flex flex-col items-center px-6 pt-8 text-center sm:pt-12">
          <GiftBox size={64} />
          <h1 id="hero-title" className="mt-3 font-display text-[44px] leading-[48px] font-semibold tracking-tight text-midnight sm:text-[64px] sm:leading-[68px]">
            Secret Santa,
            <span className="block italic text-glacier">Sorted</span>
          </h1>
          <p className="mt-3 max-w-[30ch] text-[17px] leading-6 text-midnight text-balance sm:text-lg">
            A fair, private gift swap for friends in different cities.
          </p>
          <div className="mt-6 flex w-full flex-col items-center gap-1">
            <Link href="/groups" className={`${buttonClass()} w-full max-w-[300px]`}>
              <Sparkles aria-hidden="true" className="size-4" />
              {signedIn ? "Go to my groups" : "Get started"}
            </Link>
            {!signedIn && (
              <p className="text-[15px] text-slate">
                Already joined?{" "}
                <Link href="/groups" className="inline-flex min-h-11 items-center font-bold text-glacier underline-offset-4 hover:underline">
                  Sign in
                </Link>
              </p>
            )}
          </div>
        </div>
        <SnowyScene bare height={150} cabin className="-mt-8 sm:-mt-4" />
      </section>

      <section aria-labelledby="how-title" className="mt-10">
        <h2 id="how-title" className="text-center font-display text-2xl leading-8 font-semibold">How it works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {steps.map(({ Icon, title, body }, i) => (
            <li key={title} className="frosted flex gap-4 p-5 md:flex-col">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ice-100 text-glacier">
                <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="font-bold">
                  <span className="sr-only">Step {i + 1}: </span>
                  {title}
                </h3>
                <p className="mt-1 text-slate">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
