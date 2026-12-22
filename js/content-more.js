// New months, the deeper reading and four-week plan for every month, and the running order for the year.
const MORE = [
{ id: "transformer", title: "Inside a transformer",
  lead: "Last month you met the pieces. This month you put them together: text becomes tokens, tokens become vectors, and a tall stack of identical layers turns those vectors into a prediction.",
  sections: [
  { h: "Models read tokens, not words", lab: "bpe", lt: "Train a tokeniser", tr: "Press Merge and watch common pairs join up. Then change the text and start again.",
    p: `<p>A tokeniser splits text into pieces from a fixed list. Byte-pair encoding, a widely used method, builds that list by repeatedly joining the most frequent neighbouring pair.</p>
    <p>That explains several oddities. Common words cost one token and rare names cost several, so unusual languages cost more to process. A model struggles to count the letters in a word because it never sees the letters.</p>` },
  { h: "Meaning becomes a direction", lab: "embed", lt: "Explore a map of meaning", tr: "Pick a word and see which others point the same way.",
    p: `<p>Each token is looked up in a table and becomes a long list of numbers, called an embedding. Training pushes tokens used in similar ways towards similar directions, so closeness can be measured with the angle between them.</p>
    <p>Real embeddings have hundreds or thousands of dimensions. Two are enough to see the idea, and to see its limit: one spot on the map can't hold both meanings of a word like "bank". Attention fixes that by blending in the neighbours.</p>` },
  { h: "Size is simple arithmetic", lab: "size", wide: 1, lt: "Size a model", tr: "Change the shape of the model and see what happens to its weights and its memory.",
    p: `<p>Each layer does two jobs. Attention moves information between positions. A feed-forward network then processes each position on its own, and in the classic design it holds about two thirds of the layer's weights. Each layer adds its result to a running total, so information can flow straight through.</p>
    <p>While writing, a model stores the keys and values of every earlier token so it needn't recompute them. This KV cache grows with every token and every user, and it is often what limits how many people one machine can serve.</p>` }],
  explain: { ask: "Follow the sentence \"The cat sat\" through a transformer, from text to the prediction of the next word.", points: ["Text is split into tokens and each becomes a vector.", "Position information is included so that order matters.", "Each layer mixes positions with attention, then processes each one separately.", "Each layer adds to a running total.", "The final vector is turned into a score for every token in the vocabulary, then into odds."] },
  cards: [["How does byte-pair encoding build its vocabulary?", "By repeatedly merging the most frequent neighbouring pair of tokens."], ["What is an embedding?", "A token's list of numbers. Tokens used in similar ways end up pointing in similar directions."], ["What does the KV cache store, and why?", "Keys and values of earlier tokens, so they needn't be recomputed for each new token."], ["What are the two main jobs inside a transformer layer?", "Attention mixes information between positions. The feed-forward network processes each position."]],
  src: [] },

{ id: "context", title: "Prompts and context",
  lead: "A model knows what it learned in training and what is in front of it now. You control the second part completely, and it is usually where the quality is won.",
  sections: [
  { h: "The window is a budget", lab: "budget", lt: "Fill a context window", tr: "Move the sliders until everything fits, with room left for an answer.",
    p: `<p>Everything competes for the same space: instructions, tool descriptions, history, documents and the answer itself. A chat model has no memory between calls, so the application sends the whole conversation again every time.</p>
    <p>More isn't always better. Irrelevant text costs money, slows the reply and can draw attention away from what matters. Ask what the smallest set of useful text would be.</p>` },
  { h: "Retrieval decides what the model gets to see", lab: "search", wide: 1, lt: "Search a small library", tr: "Try the three suggested searches. One of them fails, and it's worth knowing why.",
    p: `<p>Retrieval-augmented generation finds relevant passages first and puts them in the prompt. If the right passage isn't found, the model can't use it, however clever it is. So measure the search on its own before you judge the answers.</p>
    <p>Keyword search is exact and great for names and codes. Vector search compares meanings and copes with different wording. Many systems run both and then rerank the results.</p>` },
  { h: "Long jobs need careful forgetting", lab: "compact", wide: 1, lt: "Compact a session", tr: "Keep up to four notes. Then see whether the next worker can finish the job.",
    p: `<p>When a long task fills the window, something has to go. Compaction swaps the history for a summary. The trick is to keep what can't be found again: decisions, constraints, open problems and exact names.</p>
    <p>Facts that must survive belong outside the window, in a file or a database, so that no summary can lose them.</p>` }],
  explain: { ask: "A colleague wants to paste a 300-page manual into every prompt. Explain the trade-off and what you'd do instead.", points: ["Cost and delay grow with every token sent, on every call.", "Irrelevant text can distract the model.", "Retrieval sends only the relevant passages, but can miss them.", "Measure retrieval separately from answers.", "A small, stable document may be fine to include whole, especially with caching."] },
  cards: [["What is retrieval-augmented generation?", "Finding relevant passages first, then giving them to the model with the question."], ["When does keyword search beat vector search?", "For exact names, codes and rare terms."], ["What is compaction?", "Replacing a long history with a shorter summary so that work can continue."], ["Does a chat model remember your last message by itself?", "No. The application sends the conversation again with each call."]],
  src: [] },

{ id: "harness", title: "Coding harnesses",
  lead: "A model on its own can only write text. The harness is everything around it that turns text into work: the loop, the tools, the limits and the checks.",
  sections: [
  { h: "An agent is a loop", lab: "loop", wide: 1, lt: "Run a coding agent", tr: "Switch the harness parts on and off, then run the same model on the same bug.",
    p: `<p>The loop is short. Send the context to the model. If it asks for a tool, run the tool and add the result. Repeat until it says it has finished. Reading files, editing them and running commands are all tools.</p>
    <p>The interesting decisions surround that loop. What does the model see first? What happens when output is too long? Who checks that "finished" is true? The strongest single improvement is usually a way for the agent to <b>check its own work</b>, such as running the tests.</p>` },
  { h: "Same model, different score", lab: "guess", lt: "Guess the difference", tr: "Make your guess before you reveal each result. Being wrong here is the useful part.",
    p: `<p>People compare models as if the harness didn't matter. Several published comparisons kept the model fixed and changed only the code around it. In one controlled test, changing the harness moved scores by 8.5 to 13 points, and changing the model moved them by 2.5 to 5.</p>
    <p>Read these with care. They come from different teams and test sets, and the effect shrinks when the context window is generous. They still make the point: a benchmark score belongs to a model <i>and</i> a harness.</p>` },
  { h: "Decide what it may do alone", lab: "perms", lt: "Write a permission policy", tr: "Choose allow, ask or block for each command.",
    p: `<p>Asking about everything sounds safe, but people soon approve without reading. Allowing everything is fast until it isn't. A good policy lets harmless actions through, asks when an action is hard to undo, and blocks what should never happen.</p>
    <p>Put a sandbox underneath. Rules decide what the agent should do. The sandbox decides what it can do when a rule is wrong.</p>` }],
  explain: { ask: "Two teams use the same model and one gets far better results. Explain why, without mentioning prompts.", points: ["The tools and how clearly they report errors.", "What goes into the context, and what gets trimmed.", "Whether the agent can check its own work.", "How the loop handles repeated failure.", "Limits that stop damage without constant interruptions."] },
  cards: [["What are the four steps of the agent loop?", "Send context, get a reply or tool request, run the tool, add the result. Repeat until done."], ["What is a hook in a coding harness?", "Your own code that runs at a set point, such as before a command, whatever the model decides."], ["Why use a subagent?", "It explores in its own context window and returns only a summary, so the main window stays clear."], ["What is the difference between a guide and a sensor?", "A guide steers the agent before it acts. A sensor checks the result afterwards."]],
  src: [["Same Model, Different Harness", "https://arxiv.org/abs/2608.26218", "The 169-task comparison, at small and large context windows"],
    ["Stop Comparing LLM Agents Without Disclosing the Harness", "https://arxiv.org/abs/2605.23950", "Source of the controlled test. It ran on 100 tasks with three models"]] },

{ id: "graphs", title: "Knowledge graphs",
  lead: "Search finds passages that resemble your question. A knowledge graph follows connections, so it can answer questions that no single passage contains.",
  sections: [
  { h: "Facts as three-part statements", lab: "triples", wide: 1, lt: "Draw a graph from facts", tr: "Edit the facts, one per line. The graph redraws as you type. Select a dot to see its links.",
    p: `<p>A knowledge graph stores facts as triples: a subject, a relation and an object. "Ada, works for, Northwind." Subjects and objects become dots, called nodes, and relations become the lines between them, called edges.</p>
    <p>The agreed list of node types and relations is the schema, or ontology. Keep it small. Ten relations that people use consistently beat a hundred that nobody can remember.</p>` },
  { h: "Following a chain", lab: "hops", wide: 1, lt: "Search against graph", tr: "Ask each question both ways. Watch what happens when the answer is spread across documents.",
    p: `<p>"Which customers are affected if the Hull port closes?" No document says. One says which supplier ships through Hull, another says what that supplier makes, and a third says who buys it. A multi-hop question needs all three, in order.</p>
    <p>Text search returns whatever resembles the question, so it finds the first step and misses the rest. A graph walks from step to step. It can also show its route, which makes the answer easy to check.</p>` },
  { h: "The hard part is building it", lab: "entities", lt: "Clean up the names", tr: "Select every name that means the same company. Then see how the graph changes.",
    p: `<p>Language models can now extract triples from text, which made graphs far cheaper to start. They also miss facts and invent some. And they record the same company under four names, which quietly breaks every chain that passes through it.</p>
    <p>Matching those names is called entity resolution. It usually takes more effort than choosing a database.</p>` },
  { h: "Often, you don't need one", lab: "kgfit", lt: "Graph or search?", tr: "Choose the better starting point for each question.",
    p: `<p>In the GraphRAG-Bench study, on a set of novels, plain retrieval with reranking was slightly ahead on simple fact lookup, at 61% against 49 to 60% for graph methods. On complex reasoning the best graph method led, at 53% against 43%. On medical guidelines the picture was closer: the best graph method led by about two points on facts and three on reasoning. Your own documents may behave like neither.</p>
    <p>GraphRAG combines the two. One well-known version groups the graph into communities and summarises each, which helps with "what are the main themes?" questions. Building the graph costs far more than embedding text, so start with search and look at which questions fail.</p>` }],
  explain: { ask: "Explain to a sceptical colleague when a knowledge graph is worth the effort, and when it isn't.", points: ["Worth it when answers join facts across documents.", "It can show the path behind an answer.", "It costs more to build, and names must be matched.", "It must be kept up to date.", "Not worth it if most questions are single lookups. Check real questions first."] },
  cards: [["What is a triple?", "A fact as subject, relation and object, such as: Ada, works for, Northwind."], ["What is a multi-hop question?", "One whose answer needs several facts joined in order, often from different documents."], ["What is entity resolution?", "Deciding which names refer to the same real thing, and merging them."], ["How does GraphRAG differ from plain retrieval?", "It retrieves through a graph of entities and relations, and may add summaries of related groups."]],
  src: [["GraphRAG, Microsoft Research", "https://microsoft.github.io/graphrag/", "Documentation and a getting-started guide"],
    ["GraphRAG-Bench", "https://arxiv.org/abs/2506.05690", "Source of the accuracy figures, in its Table 3"]] },

{ id: "voice", title: "Voice",
  lead: "People will wait three seconds for text. On a call, one second feels like something has gone wrong. Voice is the same AI with a stopwatch running.",
  sections: [
  { h: "Sound becomes numbers", lab: "wave", lt: "Sample a sound wave", tr: "Raise the pitch until the dots stop following the wave. Press Play to hear the tone.",
    p: `<p>A microphone measures air pressure thousands of times a second. To capture a tone you need more than two samples in each cycle. With fewer, the dots trace a slower wave that was never there, which is called aliasing.</p>
    <p>Traditional phone calls use 8,000 samples a second, so nothing above 4,000 Hz survives. That is why "s" and "f" are easy to confuse on the phone. Many speech models work at 16,000 and first turn the wave into a picture of pitch over time, called a spectrogram.</p>` },
  { h: "Every stage spends time", lab: "latency", wide: 1, lt: "Spend a latency budget", tr: "Get the reply under one second. Find out which slider matters most.",
    p: `<p>The usual design is a chain: speech to text, then a language model, then text to speech. Each part can be swapped and tested, and you get a transcript to screen and store. The delays add up, though.</p>
    <p>Speech-to-speech models take audio in and give audio out. They can be quicker and they hear tone of voice, but they are harder to inspect and control. In one large study of recorded conversations, the average gap between speakers was about 200 milliseconds, and the commonest gap was none at all, because people predict when a turn will end.</p>` },
  { h: "Knowing when someone has finished", lab: "turns", lt: "Set the silence limit", tr: "Find a setting that doesn't interrupt the caller. Then see how long they wait.",
    p: `<p>The simplest rule is to reply after a fixed silence. Set it short and you cut people off while they think. Set it long and every reply drags. No setting is right for both.</p>
    <p>Better systems also judge the words: "my number is" plainly isn't the end of a turn. They must handle barge-in as well, so that when the caller speaks over the agent it stops talking at once and remembers how much it had actually said.</p>` },
  { h: "Count the mistakes that matter", lab: "wer", lt: "Score a transcript", tr: "Edit either box. The score updates as you type.",
    p: `<p>Word error rate counts the words wrongly swapped, missed or added, divided by the words actually spoken. It is useful for comparing systems on the same recordings.</p>
    <p>It treats every word alike, which people don't. Missing "um" is harmless. Missing "not" reverses the meaning. So also measure names, numbers and dates separately, and test with the accents and background noise of your real callers.</p>` }],
  explain: { ask: "A caller says the voice agent feels rude and slow. Describe how you'd find the cause.", points: ["Measure time from the end of speech to the first sound, stage by stage.", "Listen for cut-off callers and check the end-of-turn rule.", "Check that the agent stops when interrupted.", "Check transcripts for errors in names and numbers.", "Test on real phone lines, accents and noise."] },
  cards: [["What is aliasing?", "Sampling too slowly, so a high tone shows up as a lower one that was never there."], ["What is barge-in?", "The caller speaking over the agent. The agent should stop at once."], ["How is word error rate calculated?", "Words swapped, missed and added, divided by the number of words actually spoken."], ["What does a chained voice pipeline give you that speech-to-speech makes harder?", "Swappable parts, and a text transcript at each step to inspect and screen."]],
  src: [["LiveKit voice agent documentation", "https://docs.livekit.io/agents/voice-agent", "An open-source framework you can build with"],
    ["Real-time and chained voice agents compared", "https://softcery.com/lab/ai-voice-agents-real-time-vs-turn-based-tts-stt-architecture", "Updated April 2026"]] },

{ id: "production", title: "Agents in production",
  lead: "A demo has to work once. A service has to work on a wet Tuesday, for the thousandth person, at a price you can defend.",
  sections: [
  { h: "Small errors multiply", lab: "chain", lt: "Chain some steps", tr: "Set each step to 95% reliable and add steps. Then add a check that catches mistakes.",
    p: `<p>If each step works 95% of the time and a task needs ten steps, the whole task works about 60% of the time. This is why agents that look brilliant in a demo disappoint on longer jobs.</p>
    <p>You have three ways out: fewer steps, more reliable steps, or a check that notices a failure and tries again. The check is often cheapest. It must be independent, because a model that made a mistake often approves it too.</p>` },
  { h: "Use the simplest thing that works", lab: "pattern", lt: "Workflow or agent?", tr: "Pick the simplest design that would do each job.",
    p: `<p>A workflow follows steps you wrote. An agent chooses its own steps. Agents suit problems where you can't predict the path, and you pay for that freedom in cost, delay and surprises.</p>
    <p>Many good systems are workflows with one or two decisions handed to a model. If you can draw the flowchart, write the flowchart.</p>` },
  { h: "Know what a task costs", lab: "cost", wide: 1, lt: "Cut the bill", tr: "Start with the defaults and halve the cost. There is more than one way.",
    p: `<p>Price per token matters less than cost per <i>finished task</i>. A cheap model that needs four attempts isn't cheap. Agents also resend their growing history at every step, so long runs cost far more than they appear to.</p>
    <p>Three levers do most of the work. Cache the part of the prompt that never changes. Send easy requests to a small model. Stop runs that are going nowhere. Then log every step, because you can't fix a run that you can't see.</p>` }],
  explain: { ask: "Your agent works in the demo. List what you'd need before real people depend on it, and why.", points: ["Success rates over many runs, not one.", "A record of every step and tool call.", "Limits on steps, spending and access.", "A gradual release and a way back.", "An owner who gets told when it breaks."] },
  cards: [["What is 0.95 to the power of 10, and why does it matter?", "About 0.60. Ten fairly reliable steps make an unreliable task."], ["What is a trajectory evaluation?", "A check of the steps and tool calls an agent took, as well as its answer."], ["When should you choose a workflow over an agent?", "When you already know the order of the steps."], ["What does prompt caching save?", "The cost of processing the same opening text again on every call."]],
  src: [["LangGraph overview", "https://docs.langchain.com/oss/python/langgraph/overview", "One way to build long-running agents with saved state"]] },

{ id: "together", title: "Bring it together",
  lead: "Eleven months of parts. This month you design one whole system, defend it, and find out what has stuck.",
  sections: [
  { h: "Design something real", lab: "design", wide: 1, lt: "Design review", tr: "Choose a brief and pick the parts you'd include. The review tells you what you missed, and what you didn't need.",
    p: `<p>Good designs are as much about what you leave out. Every part you add has to be built, tested, paid for and explained. Start with the job, name the worst thing that could happen, and let those two decide the parts.</p>` },
  { h: "Find out what stuck", lab: "mixed", wide: 1, lt: "Twelve questions, one from each month", tr: "The draw changes each time. Note which months catch you out, and go back to those.",
    p: `<p>Mixing topics is harder than revising one at a time, and that is why it works. You have to recognise what kind of question it is before you can answer it, as you would in real life.</p>` }],
  explain: { ask: "Present your design from the first lab in under 200 words: the job, the parts, the biggest risk, and how you'd know it works.", points: ["The job in one sentence, with who it serves.", "Only the parts it needs, each with a reason.", "The worst outcome, and the control in code that limits it.", "How you'd measure success before and after launch.", "What you chose to leave out."] },
  cards: [["What two questions come first in any AI design?", "What job does it do, and what is the worst thing it could do?"], ["Why keep your own evaluation set?", "So you can judge every new model or tool on the cases that matter to you."], ["Why mix topics when you revise?", "You have to work out what kind of problem it is, which is what real work asks of you."]],
  src: [["Inspect documentation", "https://inspect.aisi.org.uk/", "Use it to test the system you designed"]] }
];

// "More depth" for every month: [heading, paragraph] pairs, then one task a week.
const DEPTH = {
models: { more: [
  ["From raw model to assistant", "Pre-training teaches a model to continue text. It learns grammar, facts and habits of reasoning, because all of them help it predict. The result will happily continue a question with more questions. Post-training then shows it good conversations and rewards preferred answers, which is where the helpful manner comes from."],
  ["What reasoning models add", "Some models are trained to write a long private working-out before they answer. It helps on problems with several steps, because each written step becomes input for the next. It also costs more and takes longer, so save it for problems that need it."],
  ["Why models make things up", "The model always produces a likely continuation. If it lacks the fact, a plausible invention may still be the likeliest text. Giving it sources, letting it say it doesn't know and checking claims all help. None of them removes the problem entirely."]],
  weeks: ["Work through the three labs, and predict each result before you look.", "Watch the first four chapters of the 3Blue1Brown series.", "Watch the rest of the series, then draw a neuron and an attention head from memory.", "Take the check, write your explanation and review your recall cards."] },
transformer: { more: [
  ["What researchers see inside", "Anthropic traced the internal steps of one of its models. Asked for a rhyming couplet, it chose the rhyme word before writing the line that led to it. Asked for the opposite of \"small\" in different languages, it used many of the same internal features."],
  ["A model's account of itself can be wrong", "In the same work, the model added two numbers by combining a rough estimate with an exact last digit. Asked how it did it, it described carrying the one, as taught at school. An explanation from a model is more text, and not a reading of its own workings. The researchers stress that their method captures only part of what happens."],
  ["Variations on the design", "Modern models change the details. Some share keys and values between attention heads, which shrinks the KV cache. Mixture-of-experts models hold many feed-forward blocks and use only a few for each token. Storing weights with fewer bits, called quantisation, saves memory at a small cost in quality."]],
  weeks: ["Work through the labs. Size a model that would fit on your own computer.", "Read the introduction and the diagrams in Attention Is All You Need. Skip the maths at first.", "Follow the opening of Karpathy's lecture on building GPT, and type out one small part by hand.", "Take the check, then draw the full path from text to prediction on one page."] },
context: { more: [
  ["What a good prompt contains", "State the job, who it's for and what a good result looks like. Give the material, clearly separated from the instructions. Say what to do when something is missing. One or two well-chosen examples often do more than another paragraph of rules."],
  ["How to split documents", "Passages that are too small lose their meaning, and passages that are too large blur several topics together. Split along the document's own structure, such as headings, and keep the title with each piece so that it makes sense alone."],
  ["Tools take up space too", "Every tool description sits in the window on every call. Twenty overlapping tools cost tokens and confuse the choice. Prefer a few clearly different tools, with names that say what they do and errors that say how to recover."]],
  weeks: ["Work through the labs, then write down what fills the window in an AI tool you use.", "Take a prompt you use often. Rewrite it with a clear job, separated material and one example.", "Collect ten real questions about a set of documents. Note which passage answers each, and check how often search finds it.", "Take the check, write your explanation and review your cards."] },
harness: { more: [
  ["What goes in the project file", "Many harnesses read a file of instructions at the start, such as CLAUDE.md or AGENTS.md. Use it for what the agent can't work out from the code: the command that runs the tests, conventions that matter and traps to avoid. Keep it short, because it's sent every time."],
  ["Hooks turn hopes into rules", "Telling a model \"always format the code\" works most of the time. A hook that runs the formatter after every edit works every time. If something must happen, put it in code. If it needs judgement, leave it to the model."],
  ["Working with several agents", "Separate agents help when the work divides cleanly, or when a fresh pair of eyes should review it. Each has its own window, so each needs a proper brief. Give them separate copies of the code, or they'll overwrite one another."],
  ["You still need to understand it", "In a 2026 trial by Anthropic, 52 mostly junior engineers learned a new library. Those using an AI assistant scored 50% on a later quiz, and those coding by hand scored 67%. Within the AI group, people who asked for explanations did better than those who handed over the work, though those groups were very small."]],
  weeks: ["Work through the labs, then read How Claude Code works.", "Choose a small project of your own. Write a one-page instruction file and a test command for an agent to use.", "Give a coding agent one real task. Before you accept it, explain every change in your own words.", "Write your own permission policy, take the check and review your cards."] },
evals: { more: [
  ["Build the set from life", "Start with 20 to 50 real cases, including the awkward ones. Every time something goes wrong in use, add it. A small set that reflects your users beats a large public benchmark that doesn't."],
  ["Score narrow things", "\"Is this answer good?\" gives vague marks. \"Does it state the correct date?\" gives clear ones. Break quality into yes-or-no questions, and use code for every one that code can answer."],
  ["Keep some cases back", "If you tune against the same cases every day, you'll end up fitting them. Keep a set you look at rarely, and treat a large gap between the two scores as a warning."]],
  weeks: ["Work through the labs, and read twenty real transcripts from any AI tool you use.", "Group what went wrong into five or six types, and count them.", "Install Inspect and run a first eval on ten cases of your own.", "Report the result with its interval, take the check and review your cards."] },
graphs: { more: [
  ["Choosing where to keep it", "You can begin with a table of three columns in an ordinary database. Dedicated graph databases earn their place when you often follow long chains or need graph algorithms. Two broad families exist: property graphs, which attach details to nodes and edges, and RDF, which is built on shared web standards."],
  ["Asking questions in plain language", "A model can turn a question into a graph query. Give it the schema, let it run read-only queries, and show the query with the answer. When the query is wrong, people can see why, which is hard to do with a paragraph of prose."],
  ["Time and sources", "Facts change. \"Works for\" was true until March. Store when each fact applied and where it came from. Without a source you can't settle a disagreement, and without dates the graph slowly fills with things that used to be true."],
  ["Read the claims carefully", "Published comparisons vary a lot, and some early gains for graph methods have been reported as overstated once the evaluation was tightened. Test on your own questions."]],
  weeks: ["Work through the labs. Draw a graph of twenty facts about something you know well.", "Write ten questions people really ask about that topic. Mark which ones need more than one hop.", "Ask a model to extract triples from three documents. Count what it missed, invented or named twice.", "Follow the GraphRAG getting-started guide, or answer your ten questions by hand. Then take the check."] },
voice: { more: [
  ["Design for the ear", "People can't skim speech. Keep replies to a sentence or two, offer two or three choices at most, and put the important word last. Read numbers in groups. Confirm anything costly before acting: \"That's four hundred pounds to Sam. Shall I send it?\""],
  ["Cover the silence honestly", "If a lookup takes two seconds, say so: \"Let me check that.\" It's better than dead air. Don't use filler to hide a slow system on every turn, because people notice quickly."],
  ["Voices can be faked", "Speech models can copy a voice from a short recording, so a familiar voice is no longer proof of identity. Confirm by another route before money or access changes hands. Tell callers when they are talking to an AI, and get consent before you record or clone anyone."],
  ["Injection works out loud too", "Whatever is transcribed goes into the prompt. A recording, a voicemail or a television in the background can carry instructions. The guardrails you'll meet in September apply to speech as well."]],
  weeks: ["Work through the labs. Time the pauses in a recorded conversation between friends.", "Use a voice assistant for a real task. Note every interruption, delay and misheard word.", "Build a small voice agent with an open-source framework such as LiveKit Agents. Measure the time to first sound.", "Test it with background noise and long pauses, then take the check and review your cards."] },
attacks: { more: [
  ["How a red team works", "Agree what is in scope and get permission in writing. Choose goals that would hurt, such as leaking a record, and work back from them. Keep the exact input, settings and output of every attempt, and repeat what works to get a rate."],
  ["Attacks that skip the words", "Text can be hidden in images, file names, calendar invites and code comments. Every new input your agent accepts is a new way in. List them all, and ask who can write to each."],
  ["Severity is about reach", "The same injection is a curiosity in a chatbot and a serious incident in an agent that can move money. Rate a finding by what the agent could reach and whether it could be undone, and not by how clever the wording was."]],
  weeks: ["Work through the labs, and list every input that reaches an agent you use.", "Watch episodes 1 to 7 of Microsoft's AI Red Teaming 101.", "Try the Playground Labs, or attack a test agent you built yourself. Only test systems you have permission to test.", "Write up three findings with OWASP categories, then take the check."] },
guardrails: { more: [
  ["Roll out in stages", "Run a new filter in logging mode first. See what it would have blocked, read those messages, and set the threshold from what you find. Switching straight to blocking means your customers find the false alarms for you."],
  ["Guard what comes out", "Check the output as well as the input. Look for personal data, secrets and links that could carry data away. In the Unit 42 tests, output filters caught very little that input filters and the model's own refusals had missed, so don't lean on them alone."],
  ["Decide how it fails", "What happens when the filter itself is down? Letting everything through keeps the service running. Stopping everything keeps it safe. Choose for each action in advance: a weather question can continue, but a payment shouldn't."]],
  weeks: ["Work through the labs, and write three messages that beat the filter.", "Read the limitations section of a commercial product, such as Model Armor, and list what you'd still have to build.", "Add one control in code to an agent of your own, such as an allow-list or a spending limit.", "Measure how many attacks and innocent messages it stops, then take the check."] },
rules: { more: [
  ["Risk decides the paperwork", "Most AI rules scale with harm. A tool that drafts internal notes needs little. One that affects a loan, a job or someone's health needs evidence, oversight and a way to appeal. The EU's AI Act is built on tiers like these, with duties that depend on the tier and on your role."],
  ["What to write down", "Keep it short enough that people maintain it: what the system is for, what it must not do, the data it uses, how it was tested, known weaknesses, and who can switch it off. Date it, and update it whenever the model changes."],
  ["This isn't legal advice", "Rules are changing quickly and differ by country. Use this month to learn what questions to ask, and check current requirements with someone qualified before you rely on them."]],
  weeks: ["Work through the labs, and write a register entry for one real system.", "Find the main AI rules or guidance for your own country and sector, and note three duties that affect builders.", "Read the FCA paper as an example. For each good practice, write down the evidence you'd show.", "Test the review step in a process you know, take the check and review your cards."] },
production: { more: [
  ["What to log", "For each run, keep the input, model and prompt versions, every tool call with its result, the tokens and time spent, and the outcome. Decide early what personal data must be removed and how long to keep the rest."],
  ["Plan for the model changing", "Providers update and retire models. Pin a version where you can, keep your evals ready to run, and treat a model change like any other release. The prompt that suited the old one may not suit the new one."],
  ["Make it safe to retry", "Networks fail halfway. If an agent retries \"send payment\", it mustn't pay twice. Give each action a unique reference and have the receiving system ignore repeats. That is ordinary engineering, and it matters more when a model is making the calls."]],
  weeks: ["Work through the labs. Estimate the steps and the success rate of one task you'd like to automate.", "Draw that task as a flowchart. Mark the only points that need a model's judgement.", "Build it and log every step, then run it thirty times.", "Work out the cost of each finished task, take the check and review your cards."] },
together: { more: [
  ["How to defend a design", "Lead with the decision and the reason. Name the best alternative and why you didn't choose it. Say what would change your mind. People trust a design more when its author knows where it is weak."],
  ["Keep going after December", "Pick one system and keep improving it. Teach a month of this course to somebody else. Read fewer announcements and run more of your own tests. The recall cards will keep coming back, at longer and longer gaps."]],
  weeks: ["Complete the design review for all three briefs, and choose the one you'd most like to build.", "Build the smallest useful version.", "Attack it, measure it and fix the worst thing you find.", "Write one page on what you built and what you learned. Take the check and the mixed questions."] }
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ORDER = ["models", "transformer", "context", "harness", "evals", "graphs", "voice", "attacks", "guardrails", "rules", "production", "together"];
const COURSE = ORDER.map((id, i) => ({ ...[...LESSONS, ...MORE].find(m => m.id === id), ...DEPTH[id], n: i + 1, month: MONTHS[i] }));
