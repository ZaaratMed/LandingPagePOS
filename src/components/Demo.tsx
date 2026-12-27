"use client";

import { useState } from "react";
import { demoVideo } from "@/config/images";
import { PlayIcon } from "./icons";
import { useSite } from "./SiteProvider";
import { PendingNote, Photo, SectionHead } from "./ui";

/** The video is loaded only when someone presses play. Without a video, only the placeholder shows. */
export function Demo() {
  const { t, showPlaceholders } = useSite();
  const [playing, setPlaying] = useState(false);
  const { source, poster } = demoVideo;
  if (!source && !showPlaceholders) return null;

  return (
    <section id="demonstration" className="section bg-ink text-cobalt-soft [&_h2]:text-white">
      <div className="shell grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
        <SectionHead title={t.demo.title} lead={t.demo.lead} />
        <div className="relative aspect-video overflow-hidden rounded-md bg-black">
          {source && playing ? (
            source.type === "youtube" ? (
              <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${source.id}?autoplay=1&rel=0`} title={t.demo.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            ) : (
              <video className="h-full w-full" src={source.src} poster={poster.src} controls autoPlay playsInline />
            )
          ) : (
            <>
              <Photo asset={poster} label={Boolean(source)} sizes="(min-width: 1024px) 60vw, 100vw" className="h-full" imageClassName={source ? "" : "brightness-50"} />
              {source ? (
                <button type="button" onClick={() => setPlaying(true)} className="absolute inset-0 grid place-items-center">
                  <span className="btn btn-invert"><PlayIcon />{t.demo.play}</span>
                </button>
              ) : (
                <p className="absolute inset-0 grid place-items-center p-6 text-center"><PendingNote label={t.demo.pending} /></p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
