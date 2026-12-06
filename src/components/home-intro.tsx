import { HOME } from "@/lib/home-content";

/** The home page's heading block. Server-rendered: the page's one h1. */
export function HomeIntro() {
  return (
    <header className="flex max-w-3xl flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-[0.04em] text-ink-secondary">{HOME.eyebrow}</p>
      <h1 className="text-[32px] leading-[38px] font-extrabold tracking-[-0.02em] text-ink md:text-[40px] md:leading-[46px]">
        {HOME.title}
      </h1>
      <p className="text-[15px] leading-[22px] text-ink-secondary">{HOME.intro}</p>
    </header>
  );
}
