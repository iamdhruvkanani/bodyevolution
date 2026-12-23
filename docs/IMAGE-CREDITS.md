# Stock photo placeholders

The photos in `public/images/stock/` are **temporary stock photos from [Pexels](https://www.pexels.com/license/)**, used only so we can judge the design with real imagery. Pexels photos are free for commercial use and need no attribution, but credit is recorded here so each one can be found and replaced.

**Replace all of these with your own photos before launch.** Stock models are not your coach, clients or food, and a real business site should show real people and real meals.

| File | Used for | Pexels photo | Photographer |
| --- | --- | --- | --- |
| `hero-coach.jpg` | Hero panel | [6551078](https://www.pexels.com/photo/a-personal-trainer-next-to-a-woman-exercising-on-rowing-machine-6551078/) | Andres Ayrton |
| `plan-12-week-fat-loss.jpg` | 12-Week Fat Loss cover | [8996122](https://www.pexels.com/photo/plate-of-white-rice-with-chicken-and-vegetable-8996122/) | I Own My Food Art |
| `plan-4-week-kickstart.jpg` | 4-Week Kickstart cover | [33343732](https://www.pexels.com/photo/healthy-breakfast-bowl-with-fresh-berries-33343732/) | see Pexels page |
| `plan-8-week-lean-muscle.jpg` | 8-Week Lean Muscle cover | [30635702](https://www.pexels.com/photo/grilled-chicken-meal-in-takeout-container-30635702/) | Iara Melo |
| `plan-veg-muscle-builder.jpg` | Vegetarian Muscle Builder cover, Home page hero | [6546429](https://www.pexels.com/photo/food-healthy-vegetables-dinner-6546429/) | see Pexels page |
| `plan-pcos-reset.jpg` | PCOS Reset cover | [5560763](https://www.pexels.com/photo/a-pair-of-tosei-on-a-wooden-tray-with-banana-leaf-5560763/) | see Pexels page |
| `plan-diabetes-balance.jpg` | Diabetes-Friendly Balance cover, About page | [32287751](https://www.pexels.com/photo/healthy-lunch-box-with-rice-and-vegetables-32287751/) | David Balbino |
| `program-home-starter.jpg` | Home Starter, About page, dashboard | [6593718](https://www.pexels.com/photo/woman-exercising-at-home-6593718/) | Anna Shvets |
| `program-gym-foundations.jpg` | Gym Foundations thumbnail | [3775599](https://www.pexels.com/photo/woman-in-red-tank-top-doing-exercise-3775599/) | Andrea Piacquadio |
| `program-dumbbell-home.jpg` | Dumbbell at Home, Membership page | [8846456](https://www.pexels.com/photo/man-in-black-crew-neck-t-shirt-exercising-using-dumbbells-8846456/) | see Pexels page |
| `program-strength-builder.jpg` | Strength Builder thumbnail, login page | [5327530](https://www.pexels.com/photo/a-man-doing-squats-5327530/) | Tima Miroshnichenko |
| `program-athlete-engine.jpg` | Athlete Engine thumbnail | [20817818](https://www.pexels.com/photo/man-in-dead-lift-at-gym-20817818/) | see Pexels page |
| `program-calisthenics-pro.jpg` | Calisthenics Pro, Membership page | [13993541](https://www.pexels.com/photo/a-man-doing-pull-ups-at-the-park-13993541/) | see Pexels page |

## Not done on purpose
The Transformations before/after photos are **not** filled with stock photos. Putting stock models next to made-up names, quotes and weight-loss numbers would present real people in an invented client story. Those photos must come from real clients who have given written permission (add them in `src/content/client-results.ts`).

## How to replace a photo
Put your file in `public/images/` and change the path in the matching content file: `src/content/plans.ts`, `src/content/programs.ts`, `src/content/home.ts` (Home page hero) or `src/content/hero.ts` (original Home page). Set `photoPosition` (for example `"50% 30%"`) to choose which part stays in view when the photo is cropped.
