# A year of AI

This is my own learning plan, shared in case it helps someone else. It's a foundations course: broad, and not a guide to any one product or tool.

It's a free, interactive AI course in twelve monthly parts, with labs that run in the browser, judgement calls, and an optional project that runs all year. Each month has a plain-English layer, a technical layer and an optional level 400 section for experts.

The course itself has no build step. To run it locally:

    python3 -m http.server 8000

Then open http://localhost:8000.

- `js/content.js`, `js/content-more.js` and `js/content-technical.js` hold the lessons, plans, maths and glossary.
- `js/content-advanced.js` holds the level 400 section: topics, problems with checked answers, and design briefs.
- `js/content-quiz.js` holds the checks and judgement calls, `js/content-focus.js` the subjects in focus, and `js/content-project.js` the year-long project.
- `js/content-steps.js` holds the illustrated step by step walk that opens each month, and the small kit that draws its pictures.
- `js/content-library.js` holds each month's lists of things to watch and read.
- `project/` is the project's starter pack, with its own README.
- `js/art.js` draws the picture for each month. The twelve colours are at the top of `css/course.css`, under `data-mo`.
- `js/notes.js` handles study times, downloads and the colour setting.
- `read/`, `sitemap.xml` and part of `index.html` are a plain version for search engines and people without JavaScript. They are written by `tools/build.js`.
- `js/labs-*.js` hold the labs, one function each on `Labs`.
- `js/tracker.js` is the progress page, and `js/store.js` keeps progress in the browser.
- `code/` holds one short Python program for each month, with its saved output beside it. `02_attention.py` needs numpy. The rest need only Python 3.
- `code/advanced/` holds the level 400 programs. `03_vector_index.py` needs numpy.
- `tests/check.js` drives every lab in a browser with Playwright.

After any change to a lesson, or to a file in `css/` or `js/`, rebuild, then run the tests. The build also gives the files new addresses, so browsers load the update:

    node tools/build.js && node tests/check.js

The tests need Node 22 and Playwright. `npm ci && npx playwright install chromium` sets up the same versions that run on GitHub, and `npm test` runs them there and here. `python3 tests/programs.py` checks every Python program against its saved output.

To refresh the saved output after changing a program:

    cd code && for f in *.py; do python3 $f > ${f%.py}.txt; done

## Where things are kept apart

The lessons are plain data, in the `js/content*.js` files. They hold text and settings, and no page logic. `tools/build.js` reads them without a browser and writes the plain pages from them. They are scripts and not JSON so that the site needs no build step and the text can span lines.

Progress is checked against the rules at the top of `js/store.js`. If you add a new kind of saved item, add its rule there.

## Licence

- **Code** is under the [MIT licence](LICENSE).
- **Content** is under [CC BY 4.0](LICENSE-CONTENT.txt): the lessons, questions, lab text, plain pages, and the handbook, questions and templates in `project/`. Credit "A year of AI" and link to https://meabs.github.io/learning/.
- Works that the course links to, quotes or summarises stay under their own terms.
