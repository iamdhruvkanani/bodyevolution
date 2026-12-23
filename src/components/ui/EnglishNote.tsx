"use client";

import { useLang } from "@/i18n/client";

const notes = {
  legal: {
    hi: "यह पेज अभी सिर्फ़ अंग्रेज़ी में है, क्योंकि कानूनी शब्दों का अनुवाद वकील से जाँचना ज़रूरी है। कोई बात समझ न आए तो हमसे पूछें।",
    gu: "આ પેજ હાલ ફક્ત અંગ્રેજીમાં છે, કારણ કે કાનૂની શબ્દોનો અનુવાદ વકીલ પાસે તપાસાવવો જરૂરી છે. કંઈ ન સમજાય તો અમને પૂછો.",
  },
};

/** Tells Hindi and Gujarati readers why a page is in English. Nothing on English pages. */
export function EnglishNote({ kind }: { kind: keyof typeof notes }) {
  const lang = useLang();
  return lang === "en" ? null : <p className="mb-8 border-l-2 border-accent pl-5 text-lg leading-relaxed">{notes[kind][lang]}</p>;
}
