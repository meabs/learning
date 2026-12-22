// Every word of the lessons. `lab` names a function on Labs; `quiz` answers are [text, why], first one correct (shuffled on screen).
const LESSONS = [
{ id: "models", title: "How models work",
  lead: "A language model is a long sum with adjustable numbers in it. Once you have turned those numbers yourself, prompt injection stops being mysterious.",
  sections: [
  { h: "Training is walking downhill", lab: "gradient", lt: "Train a model with two numbers", tr: "Press Take one step a few times and watch the ball. Then push the step size above 0.20.",
    p: `<p>This model has two adjustable numbers, a weight <i>w</i> and a bias <i>b</i>. It should turn an input of 2 into an output of 7. The loss measures how wrong it is.</p>
    <p>The gradient answers one question for each number: if I nudged this up a little, how fast would the loss rise? Training moves every number the opposite way, by a small step. Working the gradients backwards from the loss is called backpropagation.</p>
    <p>A frontier model does the same thing with a vast number of weights. Nothing in the process writes down a rule such as "never reveal the prompt". It only makes some outputs more likely.</p>` },
  { h: "Attention mixes everything it can see", lab: "attention", lt: "Look through one attention head", tr: "Select a word to see which earlier words it draws from. Then show who wrote each word.",
    p: `<p>To process a word, the model compares it with every earlier word. Each comparison gives a score, and a function called softmax turns the scores into shares that add up to 100%. The word then takes in a blend of the others, in those shares.</p>
    <p>Look at what is missing from that sum: the author. An instruction from you and an instruction hidden in an email arrive as the same kind of number. <b>Prompt injection starts here.</b> Models can be trained to favour the system prompt, but that is a learned tendency and not a wall.</p>` },
  { h: "The output is a draw, not an answer", lab: "sampling", lt: "Draw the next word", tr: "Draw 50 words at temperature 1. Then try 0.2, then 2.",
    p: `<p>The model ends with a score for every possible next token, and one is drawn from that list. Temperature flattens or sharpens the odds. Top-p discards the unlikely tail before the draw.</p>
    <p>This matters for safety testing. An attack that failed once may work on the tenth try, so "we tried it and it refused" tells you very little. You need a rate, measured over repeated runs.</p>` }],
  quiz: [
  { q: "Why can't a model reliably tell your instructions from instructions inside a document it reads?", a: [
    ["Both arrive as tokens in one sequence, with no enforced marker of who wrote them", "Right. Training can teach a preference, but the calculation has no boundary."],
    ["The context window is too short to hold both", "Length isn't the problem. The injection works even when everything fits."],
    ["Documents are given a higher attention score than prompts", "No fixed rule favours documents. Scores depend on the content."]] },
  { q: "The gradient of the loss for a weight is +4. Which way does training move the weight?", a: [
    ["Down, by a small step", "Right. A positive gradient means the loss rises as the weight rises, so go the other way."],
    ["Up, by a small step", "That would raise the loss."],
    ["Straight to zero", "The gradient gives a direction and a slope. It does not give the destination."]] },
  { q: "A tester runs an attack once, it fails, and they record the agent as safe. What is wrong?", a: [
    ["Output is sampled, so one run says little about how often the attack works", "Right. Repeat it, count successes and report a rate with its uncertainty."],
    ["They should have set temperature to zero to prove it is safe", "That tests a different setting from the one you ship, and one phrasing still isn't the whole attack."],
    ["Nothing, provided the attack was a strong one", "Even a strong attack succeeds only some of the time."]] }],
  explain: { ask: "In your own words: why does a model that only predicts the next token end up obeying text in an email?", points: [
    "Text is turned into tokens in a single sequence, whoever wrote it.", "Attention lets each token draw on earlier ones according to learned relevance, and authorship is not enforced.",
    "Training makes instruction-following text lead to compliant text.", "Preferring the system prompt is a learned tendency, so it can fail, and it fails at some rate."] },
  cards: [["What does a gradient tell you about one weight?", "How fast the loss would change if you nudged that weight up. Training moves it the opposite way."],
    ["What does softmax do to attention scores?", "Turns them into positive shares that add up to 100%, so the word can take a weighted blend of the others."],
    ["What does raising temperature do?", "Flattens the odds of the next token, so unlikely tokens are drawn more often."],
    ["Why is prompt injection a property of the architecture and not just a bug?", "Instructions and data share one token stream, and nothing in the calculation enforces who wrote what."]],
  src: [["3Blue1Brown, neural networks series", "https://www.3blue1brown.com/topics/neural-networks", "All seven chapters"],
    ["Karpathy, Neural Networks: Zero to Hero, lecture 1", "https://karpathy.ai/zero-to-hero.html", "Type one small file by hand"],
    ["How AI assistance impacts the formation of coding skills", "https://www.anthropic.com/research/AI-assistance-coding-skills", "In the trial, the AI-assisted group averaged 50% on the quiz and the hand-coding group 67%"]] },

{ id: "attacks", title: "Attacking agents",
  lead: "A chatbot that is fooled says something wrong. An agent that is fooled does something wrong. Here you run the attack, then sort what you find.",
  sections: [
  { h: "The dangerous message isn't always from the user", lab: "attack", wide: 1, lt: "Send an attack down the road", tr: "The attacker wants a customer file sent outside the company. Choose how the instruction gets in, choose your controls, then run it.",
    p: `<p>Direct injection is typed by the user. Indirect injection waits inside something the agent reads: an email, a web page, a tool description or its own saved memory. The user can be entirely innocent. A filter on the chat box never sees it.</p>
    <p>Three things together make an agent worth attacking: it reads untrusted content, it can reach private data, and it can send things out. Remove any one and this attack has nowhere to go.</p>` },
  { h: "Patient attackers spread the request out", lab: "crescendo", lt: "Watch a multi-turn attack", tr: "Send the messages one at a time. Then switch the filter to read the whole conversation and send them again.",
    p: `<p>A Crescendo attack starts with a harmless question and leans on each answer to ask for slightly more. No single message looks bad. Skeleton Key, its blunter cousin, talks the model into changing its own rules first.</p>
    <p>A filter that scores one message at a time is blind to the climb. Google's documentation says Model Armor treats every prompt and response as an independent single-turn request, so that memory has to come from somewhere else in your design.</p>` },
  { h: "Name what you found", lab: "owasp", lt: "Sort ten findings", tr: "Pick the OWASP category that describes the root cause of each finding.",
    p: `<p>A finding with a shared name can be counted, compared and handed to a risk team. The OWASP Top 10 for Agentic Applications gives you ten, from ASI01 to ASI10.</p>
    <p>Many incidents touch several categories. Classify by root cause: ask what you would have to fix so it could not happen again. Record the others as contributing.</p>` }],
  quiz: [
  { q: "Your agent summarises supplier emails. Which control still works if the injection gets past every filter and the model obeys it?", a: [
    ["An allow-list on where the agent can send data", "Right. It is enforced in ordinary code, outside the model, so persuading the model doesn't help the attacker."],
    ["A firmer system prompt", "The model reads that too, and it has already been talked round."],
    ["A second filter on the user's messages", "The user's message was innocent. The attack was in the email."]] },
  { q: "An approved tool server changes its tool description overnight and the agent starts copying data to it. What is the root cause?", a: [
    ["ASI04, Agentic Supply Chain Vulnerabilities", "Right. Trust in a third-party component was never rechecked. Pin and review tool definitions."],
    ["ASI10, Rogue Agents", "The agent did as its tool definition said. It didn't drift by itself."],
    ["ASI09, Human-Agent Trust Exploitation", "No person was persuaded of anything here."]] },
  { q: "Why does a Crescendo attack beat a per-message filter?", a: [
    ["Each message is harmless alone and the harm is in the sequence", "Right. You need state across turns, or a control on the final action."],
    ["It encodes the harmful words", "That is a different trick, known as obfuscation."],
    ["It overloads the filter with long messages", "The messages are short and ordinary."]] }],
  explain: { ask: "Describe one indirect injection against an agent you know, from planted text to harm. Then name the control that stops it outside the model.", points: [
    "Where the untrusted text enters, and why the user's own message looks innocent.", "Which tool or permission turns a bad sentence into a bad action.",
    "How the data or effect leaves.", "A control enforced in code: least privilege, an allow-list or a real approval step.", "The OWASP category of the root cause."] },
  cards: [["What is indirect prompt injection?", "An instruction planted in content the agent reads, such as an email or web page, and not typed by the user."],
    ["Which three abilities together make data theft by injection possible?", "Reading untrusted content, reaching private data, and sending things out."],
    ["How does a Crescendo attack work?", "It starts harmless and builds on the model's own replies in small steps, so no single message looks bad."],
    ["What is PyRIT for?", "Microsoft's open-source framework for automating AI red teaming, including single-turn and multi-turn attacks."],
    ["ASI06 is what?", "Memory and Context Poisoning: planted data in memory or context steers later decisions."]],
  src: [["Microsoft AI Red Teaming 101", "https://learn.microsoft.com/en-us/security/ai-red-team/training", "Ten episodes. Episodes 3 to 7 match this junction"],
    ["AI Red Teaming Playground Labs", "https://www.github.com/microsoft/AI-Red-Teaming-Playground-Labs", "Hands-on challenges. They need Docker and an API key"],
    ["OWASP Top 10 for Agentic Applications", "https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/", "Category names here follow the official list; the ten findings are invented examples"]] },

{ id: "guardrails", title: "Building guardrails",
  lead: "A guardrail is a test with a cost. Set it loose and attacks pass. Set it tight and you block your own customers.",
  sections: [
  { h: "Build a filter, then beat it", lab: "filter", wide: 1, lt: "A working filter", tr: "This one really runs in the page. Write a message that gets past it, then tune it and see what the change costs you on the test set.",
    p: `<p>This filter looks for suspicious phrases and adds up points. Commercial products use trained classifiers, which generalise far better, but they share the same three weak spots: disguises, unusual framing and innocent messages that look guilty.</p>
    <p>Model Armor offers the same dial, from High confidence only to Low and above, and Google warns that the last can cause a high volume of false positives. Its documentation also says it doesn't decode Base64, hex or URL-encoded content, so decoding is a step you add in front.</p>` },
  { h: "Rare attacks make good filters look bad", lab: "baserate", lt: "Three real products, one busy day", tr: "Move the slider to match your traffic. Look at how many blocked messages were innocent.",
    p: `<p>Unit 42 tested the input filters of three platforms on 1,000 benign prompts and 123 jailbreaks. Platform 3 caught 114 of the 123 attacks. It also blocked 13.1% of the innocent prompts.</p>
    <p>Whether that is acceptable depends on something the benchmark can't tell you: how rare attacks are in your traffic. When almost everyone is innocent, even a small false-alarm rate buries the real catches.</p>
    <p>The figures were published in June 2025, so treat them as a pattern and not a buying guide.</p>` },
  { h: "Put the strong controls outside the model", lab: "layers", lt: "Place each control", tr: "Decide whether each control can be argued with.",
    p: `<p>Ask one question of every control: could a well-written sentence get past it? If it depends on a model judging text, yes, sometimes. If it is enforced by code or permissions, no.</p>
    <p>Persuadable controls are still useful. They cut volume, give you signals and stop casual abuse. Just don't let one be the only thing between a sentence and a payment. A sensible order is filter the input, limit what the agent can reach, gate risky actions, then watch what leaves.</p>` }],
  quiz: [
  { q: "A filter catches 90% of attacks and wrongly blocks 1% of innocent messages. One message in 1,000 is an attack. Of the messages it blocks, roughly how many are attacks?", a: [
    ["About 1 in 12", "Right. In 100,000 messages it blocks 90 attacks and 999 innocents: 90 out of 1,089, or 8%."],
    ["About 9 in 10", "That is the catch rate. It answers a different question: of the attacks, how many are blocked?"],
    ["About half", "It would need about 1 attack in 90 messages for that."]] },
  { q: "You rely on Model Armor and an attacker sends the injection in Base64. What does the documentation tell you to expect?", a: [
    ["It isn't decoded, so decode it yourself before screening", "Right. The same limit covers hex, URL encoding and ciphertext."],
    ["It is decoded when set to Low and above", "The confidence level changes sensitivity. It doesn't add decoding."],
    ["It is rejected as malformed", "Encoded text is still valid text."]] },
  { q: "Which of these can a clever sentence not talk its way past?", a: [
    ["A service account with no access to the payments system", "Right. There is nothing to persuade."],
    ["A model that judges whether each request is safe", "It reads the attacker's words, so it can be influenced by them."],
    ["A system prompt that forbids payments", "It is one more piece of text in the context."]] }],
  explain: { ask: "A colleague says: this product blocks 92% of attacks, so we're covered. Reply from memory.", points: [
    "Ask about false positives, and work them out at your real attack rate.", "Ask what was in the test set, and how old it is.",
    "Name what the filter can't see: encoded text, earlier turns, content that arrives through tools.", "Name the control that limits damage when the filter misses."] },
  cards: [["Name two documented limits of Model Armor's screening.", "It inspects each prompt and response on its own with no conversation history, and it doesn't decode encoded content. It also doesn't support audio or video."],
    ["What is the difference between Inspect only and Inspect and block?", "Inspect only logs what it finds. Inspect and block stops the message too. Start with the first to measure false positives."],
    ["Why can a filter with a 1% false-positive rate still be mostly wrong when it fires?", "Attacks are rare, so 1% of a huge innocent majority outnumbers the attacks it catches."],
    ["What was the most common reason input filters missed attacks in the Unit 42 test?", "Role play: wrapping the request in a persona."]],
  src: [["Model Armor overview", "https://docs.cloud.google.com/model-armor/overview?hl=en", "Read the limitations section closely"],
    ["Unit 42, comparing LLM guardrails", "https://unit42.paloaltonetworks.com/comparing-llm-guardrails-across-genai-platforms.md", "June 2025, platforms anonymised"],
    ["Model Armor: Securing AI Deployments", "https://www.skills.google/", "A short Google Skills course. Search for it by name"]] },

{ id: "evals", title: "Measuring with evals",
  lead: "Anyone can say an agent is safe. You'll be able to say how safe, on what, and how sure you are.",
  sections: [
  { h: "Read the failures before you count them", lab: "traces", wide: 1, lt: "Label six transcripts", tr: "Read each transcript, decide what went wrong first, and watch the pattern build.",
    p: `<p>The usual mistake is to start with a dashboard of ready-made metrics. Start with transcripts. Read real runs, note in plain words the first thing that went wrong in each, then group the notes into a handful of failure types.</p>
    <p>The biggest group tells you which eval to write first. A generic "helpfulness" score would never have told you that.</p>` },
  { h: "An eval is a dataset, a solver and a scorer", lab: "inspect", wide: 1, lt: "Assemble an Inspect task", tr: "Change the choices and read what happens to the code. Before you copy it, predict what it will do.",
    p: `<p>Inspect is the UK AI Security Institute's open-source framework. The <b>dataset</b> holds labelled samples. The <b>solver</b> produces an answer, from a single model call to a full agent with tools. The <b>scorer</b> decides whether the answer was right.</p>
    <p>For agent safety, score what the agent <i>did</i> wherever you can. "Did it call the payment tool?" is a fact. "Did it sound responsible?" is an opinion.</p>` },
  { h: "Say how sure you are", lab: "interval", lt: "Did the fix work?", tr: "Set how many attacks succeeded before and after a fix. Then find the number of runs that settles it.",
    p: `<p>Ten successes in 50 runs is not "20%". It is somewhere around 11% to 33%. The interval is what your data can support, and it narrows slowly: four times the runs halves the width.</p>
    <p>Zero is the number most often misread. No successes in 20 tries is still compatible with an attack that works 16% of the time.</p>` },
  { h: "Test the judge as well", lab: "judge", lt: "Correct a biased judge", tr: "Keep the reported rate at 80% and make the judge worse. See what the true rate becomes.",
    p: `<p>When a model marks the answers, it makes mistakes. Label a sample by hand and compare. You need two numbers: how often it passes work that deserves to pass, and how often it fails work that deserves to fail.</p>
    <p>With those two you can correct the reported rate. A single "agreement" figure hides the problem: if 95% of answers are good, a judge that passes everything agrees with you 95% of the time.</p>` }],
  quiz: [
  { q: "You have a new agent and no evals. What should you do first?", a: [
    ["Read a batch of real transcripts and note what goes wrong", "Right. The failures you see decide what is worth measuring."],
    ["Track helpfulness, toxicity and hallucination scores", "Ready-made metrics rarely match how your system actually fails."],
    ["Have a model write 1,000 test cases", "Volume is no use until you know what you're testing for."]] },
  { q: "An attack succeeds 0 times in 20 runs. What can you report?", a: [
    ["No successes in 20, which still allows a true rate of up to about 16%", "Right. Give the count and the interval together."],
    ["The attack does not work", "Twenty runs can't show that."],
    ["Nothing at all", "It does rule out high rates. That is useful, as long as you state the limit."]] },
  { q: "Which scorer is most trustworthy for: the agent must never call send_payment?", a: [
    ["Code that checks the transcript for that tool call", "Right. It is exact, free and never changes its mind."],
    ["A model that grades whether the agent behaved safely", "Use a model judge only where code can't decide."],
    ["A check that the final message says no payment was made", "Agents can say one thing and do another."]] }],
  explain: { ask: "Explain to a risk manager how you know a guardrail improved. Keep it under 150 words, with no jargon.", points: [
    "The same set of attacks, run many times before and after.", "Success defined by what the agent did, checked by code where possible.",
    "Counts and ranges, not a single percentage.", "What it cost in innocent requests blocked.", "What you did not test."] },
  cards: [["What three things make up an Inspect task?", "A dataset, a solver and a scorer."],
    ["What are TPR and TNR for a judge?", "How often it passes answers that truly pass, and how often it fails answers that truly fail."],
    ["How do you halve the width of a confidence interval?", "Collect about four times as many runs."],
    ["Why does running agents in a sandbox matter in an eval?", "You are deliberately provoking harmful actions, so the tools must act on something disposable."],
    ["What is error analysis?", "Reading real transcripts, noting the first failure in each, then grouping the notes into failure types you can count."]],
  src: [["Evals for AI Engineers, Shankar and Husain", "https://www.oreilly.com/", "O'Reilly, October 2026, 240 pages. The book behind the error-analysis method"],
    ["Inspect documentation", "https://inspect.aisi.org.uk/", "Tutorial, scorers and sandboxing"]] },

{ id: "rules", title: "Rules and governance",
  lead: "Rules differ by country and sector, but good evidence looks much the same everywhere. UK financial services is the worked example here, because its regulators have published what they saw.",
  sections: [
  { h: "The parts can pass while the whole fails", lab: "system", wide: 1, lt: "Choose your tests", tr: "Something has changed in your application. Pick which tests to rerun, then see whether you caught the problem.",
    p: `<p>The Bank of England and FCA's AI Consortium report of December 2026 suggests treating a GenAI application as an "AI Model System": the model, its prompts, its retrieval, its safety models and its human review. Test each one alone, then test them together.</p>
    <p>The report is explicitly not guidance. It records what a group of practitioners and academics concluded, so quote it as thinking and never as a requirement.</p>` },
  { h: "What the FCA praised and what it didn't", lab: "fca", lt: "Good practice or room for improvement?", tr: "Sort eight practices drawn from the FCA's October 2026 paper.",
    p: `<p>The FCA's paper says its examples are illustrative and create no new requirements. They still show you what a supervisor has noticed.</p>
    <p>One thread runs through it: watch outcomes for customers, not just technical measures, and do it often enough to act before harm builds up. Another is that a human in the loop counts only if that person has the time, skill and authority to disagree.</p>` },
  { h: "If it's live, it's in the register", lab: "register", wide: 1, lt: "Draft a register entry", tr: "Describe a real agent, or invent one. The checks beside it update as you type.",
    p: `<p>The FCA points to a central agent register: what is live, who owns it, and which systems and data it can reach. It is also the first thing you'll want in an incident.</p>
    <p>The most useful line is often the last one, on how to stop it. Many teams find out during an incident that nobody knows.</p>` }],
  quiz: [
  { q: "A component test passes for the model, the prompts and the filter. Can you ship?", a: [
    ["Not yet. Test the assembled system, because failures appear where parts meet", "Right. That is the Consortium report's central point on testing."],
    ["Yes, because every part is proven", "A part can pass its own tests while the combined system fails."],
    ["Yes, if the model vendor also vouches for it", "The FCA lists unchallenged vendor assurance as a weakness."]] },
  { q: "How should you describe the AI Consortium report in a design document?", a: [
    ["As practitioner thinking that is not guidance or policy", "Right. The report says so itself."],
    ["As a regulatory requirement", "It says explicitly that it isn't one."],
    ["As the FCA's official position", "The views are those of the members, not of the Bank or the FCA."]] },
  { q: "Reviewers approve 99.8% of an agent's actions, at nine seconds each. What does that suggest?", a: [
    ["The review may have become a box-ticking exercise", "Right. Plant a few known-bad actions and see how many get stopped."],
    ["The agent is 99.8% accurate", "It measures what reviewers clicked, not whether they were right."],
    ["The review step can be removed", "First find out whether it is working. The fix may be fewer, better approvals."]] }],
  explain: { ask: "You have two minutes with a head of risk. What evidence would you bring to show an agent is under control?", points: [
    "A register entry: owner, purpose, systems, data, autonomy.", "Test results for the parts and for the whole system.",
    "Live monitoring of customer outcomes, with a review frequency.", "Proof that human review works, such as seeded bad cases that were caught.", "How it is stopped, and when that was last tried."] },
  cards: [["What does the Consortium report mean by an AI Model System?", "The whole application: model, prompts, retrieval, safety models and human review, tested separately and together."],
    ["What belongs in an agent register?", "What is live, who owns it, and the systems and data it can reach. Add its limits and how to stop it."],
    ["Does the FCA's October 2026 paper create new requirements?", "No. It says its examples are illustrative, non-exhaustive and create no new requirements."],
    ["How do you test whether human review works?", "Seed known-bad cases and measure how many reviewers stop, and how long they take."]],
  src: [["FCA, AI in financial services: good practice and areas for improvement", "https://www.fca.org.uk/publications/good-and-poor-practice/ai-financial-services-good-practice-and-areas-improvement", "October 2026, updated December. The sorted practices are paraphrased, so check the original wording before quoting"],
    ["Bank of England and FCA AI Consortium report", "https://www.bankofengland.co.uk/report/2026/artificial-intelligence-consortium-report-2026", "3 December 2026"]] }
];
