import Link from "next/link";
import { buttonClass } from "@/components/Button";

export default function Landing() {
  return (
    <main className="bg-gradient-to-b from-frost/70 via-ice-100/45 to-snow/60">
      <div className="mx-auto grid min-h-[70vh] max-w-6xl items-center gap-12 px-6 py-16 sm:px-10 md:grid-cols-[1.1fr_1fr]">
        <section>
          <h1 className="max-w-lg font-display text-[28px] leading-[32px] sm:text-[40px] sm:leading-[44px]">Secret Santa, Sorted</h1>
          <p className="my-6 max-w-md text-lg leading-7 text-slate">Draw names privately and share your wish lists.</p>
          <Link href="/groups" className={buttonClass()}>Sign in</Link>
        </section>
        <div aria-hidden="true" className="relative mx-auto grid aspect-[4/3] w-full max-w-sm place-items-center">
          <div className="absolute inset-x-4 bottom-4 h-8 rounded-[50%] bg-ice-200/70 blur-md" />
          <div className="relative grid aspect-[4/3] w-4/5 -rotate-6 place-items-center rounded-soft border border-ice-200 bg-gradient-to-tr from-ice-100 via-white to-frost shadow-frost">
            <div className="absolute inset-x-0 top-0 h-[65%] bg-ice-200 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            <div className="absolute inset-x-0 top-0 h-[64%] bg-frost [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            <span className="relative top-[12%] grid size-12 place-items-center rounded-full border-4 border-double border-star bg-white text-3xl text-star">✦</span>
          </div>
        </div>
      </div>
    </main>
  );
}
