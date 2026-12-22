# A year of AI

A free, interactive AI course in twelve monthly parts, with 38 labs that run in the browser. Each month has a plain-English layer, a technical layer and an optional level 400 section for experts.

There is no build step. To run it locally:

    python3 -m http.server 8000

Then open http://localhost:8000.

- `js/content.js`, `js/content-more.js` and `js/content-technical.js` hold the lessons, plans, maths and glossary.
- `js/content-advanced.js` holds the level 400 section: topics, problems with checked answers, and design briefs.
- `js/labs-*.js` hold the labs, one function each on `Labs`.
- `js/tracker.js` is the progress page, and `js/store.js` keeps progress in the browser.
- `code/` holds one short Python program for each month, with its saved output beside it. `02_attention.py` needs numpy. The rest need only Python 3.
- `code/advanced/` holds the level 400 programs. `03_vector_index.py` needs numpy.
- `tests/check.js` drives every lab in a browser with Playwright.

To refresh the saved output after changing a program:

    cd code && for f in *.py; do python3 $f > ${f%.py}.txt; done
