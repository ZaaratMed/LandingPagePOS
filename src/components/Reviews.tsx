"use client";

import { reviews, reviewSummary } from "@/config/reviews";
import { StarIcon } from "./icons";
import { useSite } from "./SiteProvider";
import { SectionHead } from "./ui";

function Stars({ label, size, className = "" }: { label: string; size: number; className?: string }) {
  return (
    <span role="img" aria-label={label} className={`flex gap-0.5 ${className}`}>
      {Array.from({ length: 5 }, (_, index) => <StarIcon key={index} width={size} height={size} />)}
    </span>
  );
}

/** Reviews in the reader's language, as the customers wrote them. On phones they slide sideways, so the page stays short. */
export function Reviews() {
  const { t, lang } = useSite();
  return (
    <section id="avis" className="section">
      <div className="shell">
        <SectionHead title={t.reviews.title} lead={t.reviews.lead} />
        <div className="mt-7 md:mt-12 md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-3">
          <div className="on-cobalt flex items-center justify-between gap-4 rounded-md bg-cobalt px-5 py-4 text-white md:flex-col md:items-start md:justify-center md:p-7">
            <div className="flex items-center gap-4 md:block">
              <p className="text-[2.75rem] leading-none font-semibold md:text-[4rem]">{reviewSummary.rating}</p>
              <div className="md:mt-4">
                <Stars label={t.reviews.stars} size={20} className="text-star-light" />
                <p className="mt-1 text-[0.9375rem] leading-snug md:mt-2 md:text-[1.0625rem]">{t.reviews.count}</p>
              </div>
            </div>
            <a href={reviewSummary.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold underline underline-offset-4 hover:no-underline">{t.reviews.all}</a>
          </div>
          <ul tabIndex={0} aria-label={t.reviews.title} className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-3 md:contents">
            {reviews[lang].map(({ author, text }) => (
              <li key={author} className="flex w-[82%] max-w-[21rem] shrink-0 snap-start flex-col rounded-md border border-line bg-canvas p-5 md:w-auto md:max-w-none md:p-6">
                <Stars label={t.reviews.stars} size={18} className="text-star" />
                {/* Isolated: a review or a name can be written in the other alphabet. */}
                <p className="mt-3 grow leading-relaxed whitespace-pre-line text-ink"><bdi>{text}</bdi></p>
                <p className="mt-4 text-[0.9375rem] font-semibold text-ink"><bdi>{author}</bdi></p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
