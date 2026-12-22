// "Watch and read": for each month, the best few things made by other people. Each entry is [title, address, what it is, why it is worth the time].
// The first in each list is the one to pick when time is short. Give a length only where the page itself states one.
const LIBRARY = {
  models: {
    watch: [["Intro to Large Language Models", "https://www.youtube.com/watch?v=zjkBMFhNj_g", "Talk by Andrej Karpathy, 2023, 1 hour", "The whole subject for a general audience, from training to security"],
      ["Neural networks series", "https://www.3blue1brown.com/topics/neural-networks", "Video series by 3Blue1Brown", "The clearest pictures of what training does. Watch all the chapters over the month"],
      ["Neural Networks: Zero to Hero, lecture 1", "https://karpathy.ai/zero-to-hero.html", "Coding lecture by Andrej Karpathy", "Type one small file by hand as you follow"]],
    read: [["How GPT3 Works", "https://jalammar.github.io/how-gpt3-works-visualizations-animations/", "Illustrated article by Jay Alammar, 2020", "Training and prediction in a few animations. The model is old but the idea hasn't changed"],
      ["How AI assistance impacts the formation of coding skills", "https://www.anthropic.com/research/AI-assistance-coding-skills", "Research article, Anthropic", "In the trial, the AI-assisted group averaged 50% on the quiz and the hand-coding group 67%. A reason to do the labs yourself"]]
  },
  transformer: {
    watch: [["Attention in transformers, step-by-step", "https://www.3blue1brown.com/lessons/attention/", "Video and text by 3Blue1Brown, 2024", "Queries, keys and values, drawn out one step at a time"],
      ["Interpretability: understanding how AI models think", "https://www.youtube.com/watch?v=fGKNUvivvnc", "Discussion with three Anthropic researchers, 2025, 1 hour", "What people find when they look inside a model"],
      ["Let's build GPT: from scratch, in code, spelled out", "https://www.youtube.com/watch?v=kCc8FmEb1nY", "Coding lecture by Andrej Karpathy, 2023", "For anyone comfortable with Python. You finish with a small working model"]],
    read: [["The Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/", "Illustrated article by Jay Alammar, 2018", "Read this before the original paper"],
      ["Transformer Explainer", "https://poloclub.github.io/transformer-explainer/", "Interactive page, Georgia Tech", "Type a sentence and follow it through a real GPT-2 running in your browser"],
      ["Attention Is All You Need", "https://arxiv.org/abs/1706.03762", "Paper, 2017", "The paper that introduced the transformer. Section 3 is the part to study"],
      ["Tracing the thoughts of a large language model", "https://www.anthropic.com/research/tracing-thoughts-language-model", "Research article, Anthropic", "Planning ahead, mental arithmetic and invented reasoning, seen from the inside"]]
  },
  context: {
    watch: [["Prompting 101", "https://www.youtube.com/watch?v=ysPbXH0LpIE", "Talk by Hannah Moran and Christian Ryan, Anthropic, 2025", "Two people who write prompts for a living show how they do it"],
      ["Deep Dive into LLMs like ChatGPT", "https://www.youtube.com/watch?v=7xTGNNLPyMI", "Lecture by Andrej Karpathy, 2025", "A long one. It explains why a model does better with the facts in front of it than from memory"]],
    read: [["Effective context engineering for AI agents", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", "Article, Anthropic, 2025", "Prompts, tools, compaction and note-taking as one job"],
      ["Contextual Retrieval", "https://www.anthropic.com/research/contextual-retrieval", "Article, Anthropic, 2024", "A worked improvement to document search, with failure rates before and after"],
      ["Lost in the Middle", "https://arxiv.org/abs/2307.03172", "Paper, 2023", "The evidence that where you put a fact changes whether it is used"]]
  },
  harness: {
    watch: [["Software Is Changing (Again)", "https://www.youtube.com/watch?v=LCEmiRjPEtQ", "Talk by Andrej Karpathy, Y Combinator, 2025", "Models as a new kind of computer, and what that asks of the software around them"],
      ["Claude Code best practices", "https://www.youtube.com/watch?v=gv0WHhKelSE", "Talk by Cal Rueb, Anthropic, 2025", "One team's advice on working with its own coding agent"]],
    read: [["How to Build an Agent", "https://ampcode.com/notes/how-to-build-an-agent", "Tutorial by Thorsten Ball, 2025", "A working code-editing agent in under 400 lines of Go. The best way to see how small the loop is"],
      ["Harness engineering for coding agent users", "https://martinfowler.com/articles/harness-engineering.html", "Article by Birgitta Böckeler, 2026", "Guides that steer an agent beforehand, and sensors that check it afterwards"],
      ["How Claude Code works", "https://code.claude.com/docs/en/how-claude-code-works", "Documentation", "The loop, tools and context of a production harness"],
      ["Improving deep agents with harness engineering", "https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering", "Article, LangChain, 2026", "The Terminal Bench result, where checking its own work helped most"],
      ["Harness design for long-running application development", "https://www.anthropic.com/engineering/harness-design-long-running-apps", "Article, Anthropic, 2026", "The $9 and $200 comparison"]]
  },
  evals: {
    watch: [["LLM Evals: Common Mistakes", "https://www.youtube.com/watch?v=GL0XhAj5LPE", "Talk by Shreya Shankar and Hamel Husain, 2025", "Why off-the-shelf scores mislead, and what to do first"],
      ["Evals, error analysis, and better prompts", "https://www.youtube.com/watch?v=PgzOBNse2EA", "Interview with Hamel Husain, How I AI, 2025", "Error analysis on examples from client work"]],
    read: [["AI Evals: Everything You Need to Know", "https://hamel.dev/blog/posts/evals-faq/", "Questions and answers by Hamel Husain and Shreya Shankar, 2026", "Dip into the question you have today"],
      ["Evals for AI Engineers", "https://www.oreilly.com/library/view/evals-for-ai/9798341660717/", "Book by Shreya Shankar and Hamel Husain, O'Reilly, 2026, 240 pages", "The error-analysis method in full. Paid"]]
  },
  graphs: {
    watch: [["GraphRAG: LLM-Derived Knowledge Graphs for RAG", "https://www.youtube.com/watch?v=r09tJfON6kE", "Talk by Jonathan Larson, Microsoft, 2024", "The research explained by one of the people who did it"],
      ["Knowledge Graphs for RAG", "https://www.deeplearning.ai/courses/knowledge-graphs-rag", "Short course by Andreas Kollegger, Neo4j, 2 hours", "Write graph queries and connect them to a model"]],
    read: [["From Local to Global: a GraphRAG approach", "https://arxiv.org/abs/2404.16130", "Paper, 2024", "The original account of community summaries"],
      ["Knowledge Graphs", "https://arxiv.org/abs/2003.02320", "Survey paper by Aidan Hogan and others, 2020", "A long, careful reference. Read the introduction, then use it to look things up"]]
  },
  voice: {
    watch: [["Building AI Voice Agents for Production", "https://www.deeplearning.ai/courses/building-ai-voice-agents-for-production", "Short course by LiveKit and RealAvatar, 1 hour", "Build the whole pipeline, then measure its delays and cut them"],
      ["Building Voice AI Agents That Don't Suck", "https://twimlai.com/podcast/twimlai/building-voice-ai-agents-that-dont-suck/", "Interview with Kwindla Kramer, TWIML AI, 2025, to watch or listen to", "Turn-taking, interruptions and why the pieces are hard to join up"]],
    read: [["Voice AI and Voice Agents: an illustrated primer", "https://voiceaiandvoiceagents.com/", "Free online guide, updated June 2026", "The fullest single guide to latency, turn detection and testing"],
      ["Turn detection and interruption handling", "https://livekit.com/blog/turn-detection-and-interruption-handling", "Article, LiveKit", "How end-of-turn decisions work in practice"],
      ["Universals and cultural variation in turn-taking", "https://pmc.ncbi.nlm.nih.gov/articles/PMC2705608/", "Paper", "The study of gaps between speakers, across ten languages"]]
  },
  attacks: {
    watch: [["AI Red Teaming 101", "https://learn.microsoft.com/en-us/security/ai-red-team/training", "Video series, Microsoft, ten episodes", "Episodes 3 to 7 match this month"],
      ["Prompt injection explained", "https://simonwillison.net/2023/May/2/prompt-injection-explained/", "Talk by Simon Willison, 2023, with slides and transcript", "Why filtering is not enough. The argument still holds"]],
    read: [["The lethal trifecta", "https://simonwillison.net/2025/Aug/9/bay-area-ai/", "Annotated talk by Simon Willison, 2025", "Private data, untrusted content and a way out. The most useful test for any agent design"],
      ["OWASP Top 10 for Agentic Applications", "https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/", "Reference list, OWASP", "Category names in this month's lab follow the official list. The ten findings are invented examples"]]
  },
  guardrails: {
    watch: [["Safe and reliable AI via guardrails", "https://www.deeplearning.ai/courses/safe-and-reliable-ai-via-guardrails", "Short course by Shreya Rajpal, Guardrails AI, 1 hour 42 minutes", "Build input and output checks around a chatbot. The teacher's company makes the tool it uses"],
      ["Model Armor: Securing AI Deployments", "https://www.skills.google/course_templates/1385", "Google Skills course, about two and a half hours", "The same ideas in one cloud provider's product"]],
    read: [["Design Patterns for Securing LLM Agents against Prompt Injections", "https://arxiv.org/abs/2506.08837", "Paper, 2025", "Designs that limit the damage when a filter misses, with what each one costs you"],
      ["Comparing LLM guardrails", "https://unit42.paloaltonetworks.com/comparing-llm-guardrails-across-genai-platforms.md", "Article, Unit 42, 2025", "Measured block rates and false alarms. The platforms are anonymised"],
      ["Model Armor overview", "https://docs.cloud.google.com/model-armor/overview?hl=en", "Documentation, Google Cloud", "Read the limitations section closely"]]
  },
  rules: {
    watch: [["21 fairness definitions and their politics", "https://www.youtube.com/watch?v=jIXIuYdnyyk", "Tutorial by Arvind Narayanan, 2018", "Why no single number settles whether a system is fair"],
      ["The future of AI regulation: insights from the ICO", "https://www.youtube.com/watch?v=n6V8GctyRyg", "Conference session with Stephen Almond, ICO, June 2025", "How a UK regulator thinks. The law has moved since, so check dates against this month's lesson"]],
    read: [["AI in financial services: good practice and areas for improvement", "https://www.fca.org.uk/publications/good-and-poor-practice/ai-financial-services-good-practice-and-areas-improvement", "Regulator's findings, FCA, October 2026, updated December", "The sorted practices in the lab are paraphrased, so check the original wording before quoting"],
      ["AI Consortium report", "https://www.bankofengland.co.uk/report/2026/artificial-intelligence-consortium-report-2026", "Report, Bank of England and FCA, December 2026", "What firms and regulators agree on, and what they don't"],
      ["Generative AI Profile", "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence", "Guidance, NIST, 2024", "A checklist of risks and actions from the United States, useful in any country"],
      ["Fairness and Machine Learning", "https://fairmlbook.org/", "Free online book by Barocas, Hardt and Narayanan", "The standard textbook. Start with chapter 2, on when automated decisions are legitimate"]]
  },
  production: {
    watch: [["How We Build Effective Agents", "https://www.youtube.com/watch?v=D7_ipDqhtwk", "Talk by Barry Zhang, Anthropic, 2025, 15 minutes", "When not to build an agent, and how to keep one simple"],
      ["12-Factor Agents: patterns of reliable LLM applications", "https://ai.engineer/talks/12-factor-agents", "Talk by Dex Horthy, 2025, 17 minutes", "Keep control flow, state and prompts in code you own"]],
    read: [["Building effective agents", "https://www.anthropic.com/research/building-effective-agents", "Article, Anthropic", "Workflow patterns, and when to use an agent"],
      ["12-Factor Agents", "https://github.com/humanlayer/12-factor-agents", "Free online guide by Dex Horthy", "Twelve principles, such as owning your prompts and your control flow"],
      ["Postmortem culture: learning from failure", "https://sre.google/sre-book/postmortem-culture/", "Book chapter, Google, free online", "How to review an incident without blaming anyone. It applies to agents unchanged"]]
  },
  together: {
    watch: [["Building when it feels like there's nothing left to build", "https://www.youtube.com/watch?v=5nMa3p3qw1w", "Talk by Chip Huyen, The Pragmatic Summit, 2026", "What is left for people to do well, and how the work is changing"],
      ["AI Engineering with Chip Huyen", "https://www.youtube.com/watch?v=98o_L3jlixw", "Interview, The Pragmatic Engineer, 2025", "A good test of the year. See how much of it you could now explain"]],
    read: [["Rules of Machine Learning", "https://developers.google.com/machine-learning/guides/rules-of-ml", "Guide by Martin Zinkevich, Google", "Older than chat models and still right. The first rule is not to be afraid to launch without machine learning"],
      ["AI Engineering", "https://github.com/chiphuyen/aie-book", "Book by Chip Huyen, O'Reilly, 2025", "The best single book on this year's subjects. The book is paid, and the chapter summaries at this link are free"],
      ["Building effective agents", "https://www.anthropic.com/research/building-effective-agents", "Article, Anthropic", "Worth reading again now, to see how much more you notice"]]
  }
};
// A month's remaining sources are its documentation and evidence, so nothing is listed twice.
COURSE.forEach(m => { m.watch = LIBRARY[m.id].watch; m.read = LIBRARY[m.id].read; });
