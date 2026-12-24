# Sanskrit verses: how to change them

**The easy way:** open `/admin/verses`. Pick a page, then change the verse of any section, hide it, or set how strongly it shows. It is on the website as soon as you save.

- Verses are background only. No meaning, translation or source is shown to visitors, and screen readers skip them.
- A verse has to be in Devanagari letters.
- The same verse shows on the English, Hindi and Gujarati pages.

## In the code

- `src/content/verses.ts` has one entry for every place, such as `home.hero` or `about.cta`. These are the starting values. A verse saved in the admin wins over them.
- To add a place: add it to `versePlaces` and `verses` there, then draw it with `<VerseGhost at="your.id" />`. It appears in the admin by itself.
- `src/content/quotes.ts` holds the first set of verses. The original Home page (`homeVersion: "v1"`) still uses it with its old design.

Please have someone who knows Sanskrit check the text before launch.
