/**
 * SANSKRIT QUOTES: edit this file to change, add or remove any quote.
 *
 * There are two kinds, shown differently on the Home page:
 *
 *  1. STATEMENTS (3): big verses that write themselves in as you scroll.
 *     One after the hero, one mid-page, one inside the final call to action.
 *     Keep these short (up to about 6 words). They carry extra fields:
 *       key   the word(s) to highlight in colour (copied exactly from `sa`)
 *       note  one or two sentences on why this verse fits (shown under "Meaning")
 *
 *  2. WHISPERS (one per section): a single line next to the section label.
 *     Hover or tap it to see the translation. They only need sa, en, src.
 *
 * TO CHANGE A QUOTE   Replace the text inside its entry.
 * TO REMOVE A WHISPER Set the entry to null  (e.g.  faq: null,).
 * TO ADD ONE          See docs/QUOTES.md.
 *
 * Fields
 *   sa    The Sanskrit in Devanagari.
 *   en    The English translation.
 *   src   Where it comes from, e.g. "Bhagavad Gītā 2.50".
 *   iast  Optional transliteration (Latin letters). Shown under "Meaning" and
 *         in the whisper's hover card.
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
  /** Statements only: word(s) from `sa` to highlight. */
  key?: string;
  /** Statements only: why this verse fits, shown under "Meaning". */
  note?: string;
};

/** Tier 1: big, animated verses. */
export const statements = {
  // Directly under the hero: the body as the first tool of everything else
  open: {
    sa: "शरीरमाद्यं खलु धर्मसाधनम्",
    iast: "Śarīram ādyaṃ khalu dharma-sādhanam",
    en: "The body is, indeed, the first instrument of every duty.",
    src: "Kālidāsa, Kumārasambhava 5.33",
    key: "शरीर",
    note: "Work, family and practice all depend on the body you carry them out with. Training is not vanity; it is the groundwork for everything else.",
  },

  // Mid-page, after "How it works": effort over wishing
  mid: {
    sa: "उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः",
    iast: "Udyamena hi sidhyanti kāryāṇi na manorathaiḥ",
    en: "Work is accomplished through effort, not by wishing.",
    src: "Hitopadeśa",
    key: "उद्यमेन",
    note: "A plan or a video changes nothing by itself. The change happens on the days you show up and do the work.",
  },

  // Inside the final call to action: wake up and begin
  close: {
    sa: "उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत",
    iast: "Uttiṣṭhata jāgrata prāpya varān nibodhata",
    en: "Arise, awake; seek out the best guides and understand.",
    src: "Kaṭha Upaniṣad 1.3.14",
    key: "उत्तिष्ठत जाग्रत",
    note: "A call to begin, and to find good guidance along the way. That is what a plan and a coach are for.",
  },
} satisfies Record<string, Verse>;

/** Tier 2: one quiet line next to each section label. null = none. */
export const whispers = {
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

  // Workout programs: strength
  programs: {
    sa: "नायमात्मा बलहीनेन लभ्यः",
    iast: "Nāyam ātmā balahīnena labhyaḥ",
    en: "This Self is not won by one without strength.",
    src: "Muṇḍaka Upaniṣad 3.2.4",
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
} satisfies Record<string, Verse | null>;
