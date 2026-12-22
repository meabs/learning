# A year of AI

A free, interactive AI course in twelve monthly parts, with labs that run in the browser, judgement calls, and an optional project that runs all year. Each month has a plain-English layer, a technical layer and an optional level 400 section for experts.

The course itself has no build step. To run it locally:

    python3 -m http.server 8000

Then open http://localhost:8000.

- `js/content.js`, `js/content-more.js` and `js/content-technical.js` hold the lessons, plans, maths and glossary.
- `js/content-advanced.js` holds the level 400 section: topics, problems with checked answers, and design briefs.
- `js/content-quiz.js` holds the checks and judgement calls, `js/content-focus.js` the subjects in focus, and `js/content-project.js` the year-long project.
- `project/` is the project's starter pack, with its own README.
- `js/notes.js` handles study times, downloads and the colour setting.
- `read/`, `sitemap.xml` and part of `index.html` are a plain version for search engines and people without JavaScript. They are written by `tools/build.js`.
- `js/labs-*.js` hold the labs, one function each on `Labs`.
- `js/tracker.js` is the progress page, and `js/store.js` keeps progress in the browser.
- `code/` holds one short Python program for each month, with its saved output beside it. `02_attention.py` needs numpy. The rest need only Python 3.
- `code/advanced/` holds the level 400 programs. `03_vector_index.py` needs numpy.
- `tests/check.js` drives every lab in a browser with Playwright.

After changing any lesson, rebuild the plain pages, then run the tests:

    node tools/build.js && node tests/check.js

To refresh the saved output after changing a program:

    cd code && for f in *.py; do python3 $f > ${f%.py}.txt; done
