# Languages

| Language | Address |
| --- | --- |
| English | `/about` |
| Hindi | `/hi/about` |
| Gujarati | `/gu/about` |

The dashboard and login have one address each. They use the language last chosen on the website, or in the name menu of the dashboard.

## How it works

Pages are written once, in English. When someone reads in Hindi or Gujarati, each piece of text is looked up in `src/i18n/words/`. If a phrase is not there, the English is shown, so nothing breaks.

```ts
["Pick your time", "अपना समय चुनें", "તમારો સમય પસંદ કરો"],
```

- `common.ts`: names, dates, units, menus, buttons (website and dashboard)
- `pages.ts`, `booking.ts`, `tools.ts`, `blog.ts`: website
- `dashboard.ts`: login and dashboard

## Changing words

The easy way: `/admin/words`. Search for any text and change it in all three languages. Text you wrote in the admin that has no Hindi or Gujarati yet is listed there. To change it in the code instead:

- **Fix a translation:** change the Hindi or Gujarati part of its line.
- **Change English text:** change it in the page **and** in the first part of its line here. Otherwise that phrase shows in English on the Hindi and Gujarati pages.
- **Numbers** are written as `#`: `"# of # done"` covers "3 of 5 done". An amount such as ₹500 also counts as one number, sign included. To change their order, use `{1}` and `{2}`: `"{2} में से {1} पूरे"`.
- **Names in the middle of a sentence** use `{name}` and `useT()`: `t("Next: {name}", { name })`.
- `translate="no"` on an element leaves its text alone. Use it for codes and anything a visitor typed.

## Finding missing phrases

```bash
NEXT_PUBLIC_I18N_DEBUG=1 npm run build && npm start
```

Open a Hindi page and type `[...__i18nMissed]` in the browser console. It lists what was shown in English.

## Not translated on purpose

- **Legal pages.** A lawyer should approve each language. A short note says they are in English.
- **Sanskrit verses.** They are background only and carry no translation.
- **The original Home page** and **ready-made diet plans**, which are switched off.

The translations were written by Claude. Ask a native speaker of each language to read them before launch, health questions and consent lines first.
