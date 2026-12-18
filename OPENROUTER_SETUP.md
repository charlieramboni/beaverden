# Curriculum engine: OpenRouter setup

The engine now uses OpenRouter only. Groq and Ollama are gone.

## On your computer (testing)

1. Open the project's `.env.local` file and add these lines (keep everything already in it):

       OPENROUTER_API_KEY=paste-your-key-here

   Optional lines (the defaults are fine to start):

       CURRICULUM_MODEL=openai/gpt-oss-120b
       CURRICULUM_REASONING_EFFORT=low
       CURRICULUM_MAX_TOKENS=24000

2. Remove any old `GROQ_API_KEY`, `CURRICULUM_PROVIDER`, or `OLLAMA_*` lines. They are ignored now.
3. Run `npm run dev`, open http://localhost:3000/admin, log in, open the child's blueprint page.
4. The banner at the top should say "Ready. Using openai/gpt-oss-120b through OpenRouter."
5. Click Generate Full Curriculum. If it stops, click Resume.

## On the live site (later)

Add the same `OPENROUTER_API_KEY` in your hosting provider's environment variables, then redeploy.

## Privacy setting

By default only providers that do not store or train on your data are allowed
(`data_collection: deny`). If OpenRouter reports there is no provider available
for the model, you can pin providers you trust:

       CURRICULUM_PROVIDERS=Amazon Bedrock,Nebius

Names must match OpenRouter's provider names. Only set
`CURRICULUM_ALLOW_DATA_COLLECTION=true` if you accept the privacy trade-off.

## Errors you may see

| Message | What to do |
|---|---|
| OPENROUTER_API_KEY is not configured | Add the key to `.env.local`, restart `npm run dev` |
| rejected the API key | The key is wrong or was deleted. Make a new one. |
| out of credits | Add credits at openrouter.ai, then click Resume |
| no provider for this model | Check CURRICULUM_MODEL, or CURRICULUM_PROVIDERS spelling |

## How a full program is built (December update)

Each week is now written in pieces so every lesson can be a complete teacher's guide:

1. The year plan (once).
2. For each week: the week's plan (book, quiz, project, what each day holds), then all five days written at the same time.
3. A cumulative test after weeks 9, 18, 27 and 36 (semester: 6, 12, 18).
4. The summer track (annual only).

Every lesson must include a parent background note, a full teaching script (120+ words),
2 worked examples, guided practice with answers, 5+ independent items with an answer key,
a quick check, common mistakes, support and extension ideas, and (for Math and Language Arts)
a printable worksheet with 8+ questions and an answer key. Anything thinner is rejected and rewritten.

Rough estimates (not measured yet): an annual program takes about 2 to 3 hours and roughly
$1 to $3 in OpenRouter credit; a semester program about half that. Check the real numbers on
your OpenRouter Activity page after the first run.

If one day fails its checks, the other four are saved and the next step retries only that day.
Closing the tab is safe: click Resume to continue.

Hosting note: one step can take up to about 5 minutes. Running on your own computer has no limit.
Before using this on the live site, confirm your hosting plan allows functions to run that long.
