import type { Metadata } from "next";
import Link from "next/link";
import { RiseText } from "@/components/motion/RiseText";
import { Accordion } from "@/components/ui/Accordion";
import { ArrowRight, Calendar, Instagram, Mail, Phone, YouTube } from "@/components/ui/Icons";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { homeFaqs } from "@/content/home";
import { whispers } from "@/content/quotes";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Body Evolution, or book a one-to-one consultation with your coach.",
  alternates: { canonical: "/contact" },
};

/** Ways to reach us. WhatsApp, email and social appear once they are set in src/config/site.ts. */
export default function ContactPage() {
  const { whatsapp, contactEmail, social } = siteConfig;
  const ways = [
    { Icon: Phone, title: "WhatsApp", body: "The quickest way to ask a question.", href: whatsapp && `https://wa.me/${whatsapp}` },
    { Icon: Mail, title: "Email", body: contactEmail, href: contactEmail && `mailto:${contactEmail}` },
    { Icon: Instagram, title: "Instagram", body: "Follow along or send a message.", href: social.instagram },
    { Icon: YouTube, title: "YouTube", body: "Watch and learn.", href: social.youtube },
  ].filter((w) => w.href);
  return (
    <>
      <PageHero crumb="Contact" title="Talk to us." intro="Have a question about coaching, programs or membership? Start here." verse={whispers.faq.sa} />
      <Section className="py-14 md:py-20" containerClassName="grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="space-y-4">
          <Link href="/book-consultation" data-reveal="up" className="group flex items-center gap-5 rounded-2xl bg-[#c53a37] p-6 text-white md:p-8">
            <span className="grid size-12 shrink-0 place-items-center rounded-[3px] bg-white text-[#c53a37]"><Calendar width={22} height={22} /></span>
            <span className="flex-1"><span className="block font-display text-2xl font-extrabold">Book a consultation</span><span className="mt-1 block leading-relaxed">Best for anything about your body, food or training. One to one on Google Meet.</span></span>
            <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
          {ways.map(({ Icon, title, body, href }) => (
            <a key={title} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group flex items-center gap-5 rounded-2xl border border-line-strong p-6 transition-colors hover:border-accent">
              <Icon width={24} height={24} className="shrink-0 text-accent" />
              <span className="min-w-0 flex-1"><span className="block font-display text-lg font-extrabold">{title}</span><span className="block break-words text-sm text-muted">{body}</span></span>
              <ArrowRight className="shrink-0 text-muted transition-transform group-hover:translate-x-1" />
            </a>
          ))}
          {ways.length === 0 && <p className="px-1 pt-2 text-muted">Our WhatsApp and email will be listed here soon.</p>}
        </div>
        <div>
          <h2 data-reveal="words" className="font-display text-3xl font-extrabold tracking-tight md:text-5xl"><RiseText text="Common questions" /></h2>
          <div className="mt-6"><Accordion items={homeFaqs} firstOpen={false} /></div>
        </div>
      </Section>
    </>
  );
}
