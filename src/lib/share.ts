/** Links that open WhatsApp or the email app with a message ready. Nothing is sent until the visitor presses send there. */
import { siteConfig } from "@/config/site";

/** To our number when `to` is given, otherwise WhatsApp asks who to send it to */
export const whatsappLink = (text: string, to = "") => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
export const emailLink = (subject: string, body: string, to = "") => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const ourWhatsapp = (text?: string) => (siteConfig.whatsapp ? (text ? whatsappLink(text, siteConfig.whatsapp) : `https://wa.me/${siteConfig.whatsapp}`) : "");
