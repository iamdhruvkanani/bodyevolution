# Sanskrit quotes: how to change them

All quotes live in one file: **`src/content/quotes.ts`**. You never need to touch the section components.

There are two kinds:

## Tier 1: Statements (3 big verses)
A large verse that **writes itself in, word by word**, when you scroll to it. The translation and source fade in after, and a **Meaning** button opens the transliteration and a short note on why the verse fits.

| Key | Where it appears |
| --- | --- |
| `statements.open` | Directly under the hero |
| `statements.mid` | Mid-page, after "How it works" |
| `statements.close` | Inside the final call to action |

Statements have two extra fields:
- `key`: the word(s) to colour. Copy them exactly from `sa` (e.g. `"उद्यमेन"`). It can be part of a word.
- `note`: one or two sentences shown under "Meaning".

Keep statements short (up to about 6 words) so they stay large.

```ts
mid: {
  sa: "उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः",
  iast: "Udyamena hi sidhyanti kāryāṇi na manorathaiḥ",
  en: "Work is accomplished through effort, not by wishing.",
  src: "Hitopadeśa",
  key: "उद्यमेन",
  note: "A plan or a video changes nothing by itself...",
},
```

## Tier 2: Whispers (one per section)
One quiet line of Sanskrit next to the section label. **Hover it (or tap on a phone)** to see the translation, source and transliteration. Whispers only need `sa`, `en`, `src` (and optionally `iast`).

Sections: `goals`, `plans`, `programs`, `howItWorks`, `transformations`, `membership`, `reviews`, `tools`, `faq`.

## Change a quote
Replace the text inside its entry in `quotes.ts`. Keep `sa` as real Devanagari text, not an image.

## Remove a whisper
Set it to `null`:

```ts
faq: null,
```
The line next to that section label disappears.

## Add a whisper to a new section
1. Add a key under `whispers` in `quotes.ts`.
2. Pass it to the section heading:

```tsx
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whispers } from "@/content/quotes";

<SectionHeading eyebrow="Blog" title="Read and learn." verse={whispers.blogIntro} />
```

## Add another statement
1. Add a key under `statements` (with `key` and `note`).
2. Place it anywhere on a page:

```tsx
import { VerseStatement } from "@/components/ui/VerseStatement";
import { statements } from "@/content/quotes";

<VerseStatement verse={statements.myNewOne} tone="surface" />   // light band
<VerseStatement verse={statements.myNewOne} tone="panel" />     // navy band
```
Inside another block (like the coral call to action) use `tone="accent" variant="inline"`.

## Notes
- The first batch was chosen to match each section's meaning. Please check the text, translations and references against your own sources.
- The Devanagari is real text marked `lang="sa"`, so screen readers and search engines handle it properly.
- People who prefer reduced motion see statements fully written, with no animation. Without JavaScript they are also fully visible.
- Idea for later: add an `audio` recording per verse so visitors can tap to hear it chanted.
