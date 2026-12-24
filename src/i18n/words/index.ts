import type { Words } from "@/i18n/dict";
import { account } from "@/i18n/words/account";
import { blog } from "@/i18n/words/blog";
import { booking } from "@/i18n/words/booking";
import { common } from "@/i18n/words/common";
import { dashboard } from "@/i18n/words/dashboard";
import { email } from "@/i18n/words/email";
import { pages } from "@/i18n/words/pages";
import { reviews } from "@/i18n/words/reviews";
import { tools } from "@/i18n/words/tools";

export const site: Words[] = [reviews, common, pages, booking, tools, blog, [["My account", "मेरा अकाउंट", "મારું એકાઉન્ટ"], ["Your account", "आपका अकाउंट", "તમારું એકાઉન્ટ"], ["Your account, new message", "आपका अकाउंट, नया मैसेज", "તમારું એકાઉન્ટ, નવો મેસેજ"]]];
export const app: Words[] = [reviews, common, dashboard, account, email];
