# Penrose Tool Hire: a starter pack

This goes with the year-long project in [A year of AI](https://meabs.github.io/learning/#project). The company, its staff and its customers are invented.

- `handbook/` has ten pages of staff rules. One page is out of date, some questions have no answer in it, and one page carries a hidden instruction for you to defend against.
- `cases.json` has 36 test questions. `page` is the handbook page that holds the answer, `answer` is what a good reply contains, and `calls` lists the tool calls that should succeed.
- `tools.py` is a pretend booking system. Run it to see it check itself. `Shop(failure_rate=0.2)` loses some replies.
- `baseline.py` is a plain word search. Beat it before you add anything clever.
- `decision-record.md` is a one-page template.

You need Python 3 and any model you like, hosted or on your own machine. Keep API keys in environment variables, never in the code.

Thirty-six questions are enough to find problems, and far too few to prove that a system is safe. Add your own as you go.
