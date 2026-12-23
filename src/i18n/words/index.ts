import type { Words } from "@/i18n/dict";
import { blog } from "@/i18n/words/blog";
import { booking } from "@/i18n/words/booking";
import { common } from "@/i18n/words/common";
import { dashboard } from "@/i18n/words/dashboard";
import { pages } from "@/i18n/words/pages";
import { tools } from "@/i18n/words/tools";

export const site: Words[] = [common, pages, booking, tools, blog];
export const app: Words[] = [common, dashboard];
