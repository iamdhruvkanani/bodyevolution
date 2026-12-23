"use client";

import type { ComponentType } from "react";
import { Clock, Instagram, Mail, Phone, Pin, Shield, Whatsapp, YouTube } from "@/components/ui/Icons";
import { business, siteConfig } from "@/config/site";
import { ourWhatsapp } from "@/lib/share";
import { track } from "@/lib/track";

type Way = { id: string; Icon: ComponentType<{ width?: number; height?: number; className?: string }>; title: string; value: string; href?: string; always?: boolean };

/** Every way to reach us, from src/config/site.ts. WhatsApp and email always have a row; the rest appear once filled in. */
export function ContactWays() {
  const { whatsapp, contactEmail, phone, hours, social } = siteConfig;
  const pretty = whatsapp && `+${whatsapp.slice(0, 2)} ${whatsapp.slice(2, 7)} ${whatsapp.slice(7)}`;
  const ways: Way[] = [
    { id: "whatsapp", Icon: Whatsapp, title: "WhatsApp", value: pretty, href: ourWhatsapp(), always: true },
    { id: "email", Icon: Mail, title: "Email", value: contactEmail, href: contactEmail && `mailto:${contactEmail}`, always: true },
    { id: "phone", Icon: Phone, title: "Call", value: phone, href: phone && `tel:${phone.replace(/[^\d+]/g, "")}` },
    { id: "hours", Icon: Clock, title: "We reply", value: hours },
    { id: "instagram", Icon: Instagram, title: "Instagram", value: social.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, "@").replace(/\/$/, ""), href: social.instagram },
    { id: "youtube", Icon: YouTube, title: "YouTube", value: social.youtube.replace(/^https?:\/\/(www\.)?youtube\.com\//, "").replace(/\/$/, ""), href: social.youtube },
    { id: "address", Icon: Pin, title: "Address", value: [business.legalName, business.address].filter(Boolean).join(", ") },
    { id: "complaints", Icon: Shield, title: "Complaints", value: business.grievanceOfficer && [business.grievanceOfficer, business.grievanceEmail || contactEmail].filter(Boolean).join(", ") },
  ];
  return (
    <ul className="divide-y divide-line border-y border-line">
      {ways.filter((w) => w.value || w.always).map(({ id, Icon, title, value, href }) => {
        const inner = (
          <>
            <Icon width={24} height={24} className="mt-0.5 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-muted">{title}</span>
              {value ? <span className="mt-0.5 block break-words font-display text-xl font-extrabold leading-snug transition-colors group-hover:text-accent-text md:text-2xl">{value}</span> : <span className="mt-0.5 block font-display text-xl font-extrabold leading-snug text-muted md:text-2xl">Coming soon</span>}
            </span>
          </>
        );
        const cls = "group flex min-h-20 items-start gap-5 py-5";
        return (
          <li key={id} data-reveal="up">
            {href ? <a href={href} onClick={() => track("contact", { via: id })} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={cls}>{inner}</a> : <div className={cls}>{inner}</div>}
          </li>
        );
      })}
    </ul>
  );
}
