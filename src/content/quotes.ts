/**
 * SANSKRIT QUOTES: edit this file to change, add or remove any quote.
 *
 * Each Home section has one entry below. The verse is shown twice: as a small
 * background texture and as a readable caption (Devanagari + translation +
 * source) under the section heading.
 *
 * TO CHANGE A QUOTE   Replace the text inside that section's entry.
 * TO REMOVE A QUOTE   Set the entry to null  (e.g.  faq: null,).
 * TO ADD A QUOTE      Give a new section its own key here, then pass it to
 *                     <Section verse={quotes.yourKey}> (see docs/QUOTES.md).
 *
 * Fields
 *   sa    The Sanskrit in Devanagari. Shown big in the caption, repeated in the
 *         background. Shorter (under ~8 words) looks best.
 *   en    The English translation shown in the caption.
 *   src   Where it comes from, e.g. "Bhagavad Gītā 2.50".
 *   iast  Optional transliteration (Latin letters). Not shown yet; kept for
 *         the quote bands and future use.
 *
 * NOTE: these are suggestions chosen to fit each section's meaning. Please
 * check the text, translations and references against your own sources and
 * replace anything you prefer.
 */
export type Verse = {
  sa: string;
  en: string;
  src: string;
  iast?: string;
};

export const quotes = {
  // Hero: the body as the first tool of everything else
  hero: {
    sa: "शरीरमाद्यं खलु धर्मसाधनम्",
    iast: "Śarīram ādyaṃ khalu dharma-sādhanam",
    en: "The body is, indeed, the first instrument of every duty.",
    src: "Kālidāsa, Kumārasambhava 5.33",
  },

  // "What do you want to change?": self-transformation
  goals: {
    sa: "उद्धरेदात्मनात्मानं नात्मानमवसादयेत्",
    iast: "Uddhared ātmanātmānaṃ nātmānam avasādayet",
    en: "Lift yourself by your own effort; do not let yourself sink.",
    src: "Bhagavad Gītā 6.5",
  },

  // Diet plans: food as the source of life
  plans: {
    sa: "अन्नं ब्रह्मेति व्यजानात्",
    iast: "Annaṃ brahmeti vyajānāt",
    en: "He realised that food is the source of all life.",
    src: "Taittirīya Upaniṣad 3.2.1",
  },

  // Workout programs: effort over wishing
  programs: {
    sa: "उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः",
    iast: "Udyamena hi sidhyanti kāryāṇi na manorathaiḥ",
    en: "Work is accomplished through effort, not by wishing.",
    src: "Hitopadeśa",
  },

  // How it works: skill and method
  howItWorks: {
    sa: "योगः कर्मसु कौशलम्",
    iast: "Yogaḥ karmasu kauśalam",
    en: "Yoga is skill in action.",
    src: "Bhagavad Gītā 2.50",
  },

  // Transformations: progress comes to those who keep moving
  transformations: {
    sa: "चरन् वै मधु विन्दति",
    iast: "Caran vai madhu vindati",
    en: "One who keeps moving finds the honey.",
    src: "Aitareya Brāhmaṇa 7.15",
  },

  // Membership: steady, long practice
  membership: {
    sa: "स तु दीर्घकालनैरन्तर्यसत्कारासेवितो दृढभूमिः",
    iast: "Sa tu dīrgha-kāla-nairantarya-satkārāsevito dṛḍha-bhūmiḥ",
    en: "Practice becomes firmly rooted when kept up for a long time, without break, and with devotion.",
    src: "Patañjali, Yoga Sūtra 1.14",
  },

  // Reviews: truth
  reviews: {
    sa: "सत्यमेव जयते",
    iast: "Satyam eva jayate",
    en: "Truth alone triumphs.",
    src: "Muṇḍaka Upaniṣad 3.1.6",
  },

  // Free tools: know your numbers, protect your health
  tools: {
    sa: "स्वस्थस्य स्वास्थ्यरक्षणम्",
    iast: "Svasthasya svāsthya-rakṣaṇam",
    en: "Protect the health of the healthy.",
    src: "Caraka Saṃhitā, Sūtrasthāna 30.26",
  },

  // FAQ: from doubt to clarity
  faq: {
    sa: "तमसो मा ज्योतिर्गमय",
    iast: "Tamaso mā jyotir gamaya",
    en: "Lead me from darkness to light.",
    src: "Bṛhadāraṇyaka Upaniṣad 1.3.28",
  },

  // Final call to action: wake up and begin
  cta: {
    sa: "उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत",
    iast: "Uttiṣṭhata jāgrata prāpya varān nibodhata",
    en: "Arise, awake; seek out the best guides and understand.",
    src: "Kaṭha Upaniṣad 1.3.14",
  },
} satisfies Record<string, Verse | null>;

export type SectionKey = keyof typeof quotes;
