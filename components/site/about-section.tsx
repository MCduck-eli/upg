"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import team from "@/public/team/upgrade-team.webp";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const MODEL_AUTHORS =
  "MUSHROOM_BUILDS, M E U, Temoor, Yolala3D, Astrien, Vivien Deroche, Moonway 3D, Up1x, Ryan_Nein, Karlos, Turtle_Flipper, BlackCube, Prokyovec, DatSketch, TheGiwi, KaramellGlass";

export const ABOUT_ANCHOR_ID = "biz-haqimizda";

export function AboutSection() {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section.current,
            start: "top 80%",
            end: "top top",
            scrub: true,
          },
        })
        .from("[data-about-photo]", { clipPath: "inset(18% 0% 18% 0%)", duration: 1 }, 0)
        .from("[data-about-photo] img", { scale: 1.14, duration: 1 }, 0)
        .from("[data-about-text] > *", { autoAlpha: 0, y: 32, duration: 0.5, stagger: 0.1 }, 0.15);
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      id={ABOUT_ANCHOR_ID}
      aria-labelledby="about-title"
      className="relative flex min-h-svh flex-col justify-center border-t border-white/[0.07] bg-coal px-5 pb-10 pt-28 md:px-10"
    >
      <div className="mx-auto grid w-full max-w-[1360px] items-center gap-10 md:landscape:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-20">
        <div data-about-photo className="overflow-hidden">
          <Image
            src={team}
            alt="Shaxzod Qosimov va UPGRADE jamoasi do‘konda"
            unoptimized
            className="max-h-[72svh] w-full object-cover object-[50%_40%]"
          />
        </div>
        <div data-about-text>
          <h2
            id="about-title"
            className="font-wide text-[clamp(2rem,4.2vw,4rem)] font-extrabold uppercase leading-[1.02]"
          >
            Biz haqimizda
          </h2>
          <h3 className="mt-8 text-lg font-semibold text-pink-soft md:mt-10">Kompaniya haqida</h3>
          <p className="mt-3 max-w-[54ch] text-lg leading-relaxed">
            UPGRADE — O‘zbekistonda kompyuter va kompyuter komponentlari savdosi bilan
            shug‘ullanuvchi kompaniya.
          </p>
          <p className="mt-4 max-w-[54ch] leading-relaxed text-white/70">
            Biz mijozlarimizga sifatli kompyuter uskunalari, zamonaviy texnologiyalar va ishonchli
            xizmatni taklif qilamiz.
          </p>
          <p className="mt-4 max-w-[54ch] leading-relaxed text-white/70">
            Maqsadimiz — har bir mijozga o‘z ehtiyojiga mos texnologiyani topishda yordam berish.
          </p>
        </div>
      </div>
      <p className="mx-auto mt-16 w-full max-w-[1360px] border-t border-white/10 pt-5 text-xs leading-relaxed text-muted">
        3D modellar mualliflari: {MODEL_AUTHORS} (Sketchfab,{" "}
        <a
          className="underline underline-offset-2 hover:text-white"
          href="https://creativecommons.org/licenses/by/4.0/"
        >
          CC BY 4.0
        </a>
        ). Modellar sayt uchun moslashtirilgan.{" "}
        <a className="underline underline-offset-2 hover:text-white" href="/models/CREDITS.md">
          To‘liq ro‘yxat
        </a>
      </p>
    </section>
  );
}
