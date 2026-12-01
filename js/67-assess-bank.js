/* PLAIGROUND · "Test my knowledge": the question bank (the engine is js/67-assess.js, the setup is `assessment` in js/05-config.js).
   These are the scenario questions the check-in picks from. Nobody sees all of them: each person gets five or six, chosen for their maturity and for how technical they are, and one of
   them always asks which Copilot feature fits a job.
   They are about how people really use Copilot (writing a prompt, refining an answer, picking the right Copilot, checking a result, knowing what it can and can't do, using it in the
   everyday apps, building multi-step workflows, agents, extending Copilot, automating, and which feature fits which job) and they are never about the games themselves. The "which feature"
   questions use the features of the library (data/features.json) by id, which are the same ones Feature Hunt, Scenario Match and Prompt Pick teach. Every question is closed: pick one,
   or pick all that apply.

   A question has:
     id     a unique id (letters, numbers and dashes), which is what is saved when a question has been asked
     comp   what it measures (one of `comps` in js/05-config.js; the "which feature" questions are `features`)
     lv     how hard it is, 0 to 4, on the same scale as maturity: 0.5 is a first week with Copilot, 2 is a regular user, 3.5 is someone who builds with it
     kind   'single' (each option is worth `s`, 0 to 1: the best answer is 1 and a sensible second best is part marks) or 'multi' (each option is `ok` or not: ticking what is right
            earns marks, ticking what is wrong takes some away, so ticking everything is not the best answer)
     q      the question, o the options (shown in a random order)
     feat   (a "which feature" question) the id of the feature that fits best. Its options are features of the library, by id: [id, s] (the name shown is the library's own).
   and, when needed:
     apps   which apps it is about (so it is a better fit for someone who works in them)
     roles  the roles it suits best
     only   { roles, goals }: it is only asked when the role or a goal matches
     min / max   the maturity it is asked at (otherwise from lv - 1.8 up to lv + 1.6; the everyday-apps questions stop at lv + 1.3, so nobody advanced is asked about summarising an email)
     tech   the least technical lean it is asked at (0 to 1), so a beginner is never asked about agents they have not met */
(function () {
  'use strict';
  const FD = (window.FD = window.FD || {});

  const single = (id, comp, lv, q, o, x) => Object.assign({ id, comp, lv, kind: 'single', q, o: o.map(([t, s]) => ({ t, s })) }, x);
  const multi = (id, comp, lv, q, o, x) => Object.assign({ id, comp, lv, kind: 'multi', q, o: o.map(([t, ok]) => ({ t, ok: !!ok })) }, x);
  /* a "which feature fits this job?" question: the best option first, then the others with what they are worth (a feature that would half do the job earns part marks) */
  const feat = (id, lv, q, best, others, x) => Object.assign({ id, comp: 'features', lv, kind: 'single', q, feat: best, o: [[best, 1]].concat(others).map(([f, s]) => ({ f, t: '', s })) }, x);

  FD.assessBank = [
    /* ---------- Copilot in everyday apps (apps) ---------- */
    single('ap-outlook-thread', 'apps', 0.5, 'You\u2019ve come back to a very long email thread. How could Copilot help you catch up?', [
      ['Ask Copilot in Outlook to summarise the thread, then check the key points', 1],
      ['Ask Copilot to reply to everyone so that you don\u2019t have to read the thread', 0],
      ['Read every message from the top, because Copilot can\u2019t work with email threads', 0.2],
      ['Delete the thread and wait for anyone who needs you to chase you again', 0]
    ], { apps: ['outlook'], max: 1.8 }),
    single('ap-word-tighten', 'apps', 0.6, 'You\u2019ve written a rough first draft of a report in Word, and it\u2019s a bit long-winded. What\u2019s a good way to use Copilot?', [
      ['Ask Copilot in Word to tighten selected sections, then keep the changes that work', 1],
      ['Ask Copilot to rewrite the whole report and send it on without reading it first', 0],
      ['Start again in a new document and write the whole report from scratch by hand', 0.1],
      ['Copy the report into another app, because Copilot can\u2019t edit Word documents', 0.1]
    ], { apps: ['word'], max: 1.9 }),
    single('ap-teams-missed', 'apps', 0.7, 'You couldn\u2019t join a team meeting this morning. What could you do with Copilot?', [
      ['Ask Copilot for a recap of the key points and actions, if a transcript is available', 1],
      ['Ask Copilot for a recap, and assume it caught every word that was said in the room', 0.4],
      ['Ask Copilot to approve the meeting\u2019s decisions on your behalf while you catch up', 0],
      ['Do nothing, because Copilot can\u2019t help with a meeting that you didn\u2019t attend', 0.1]
    ], { apps: ['teams'], max: 2 }),
    single('ap-ppt-notes', 'apps', 0.9, 'You\u2019ve typed up rough notes after a customer workshop and need a short slide deck. What\u2019s a sensible way to use Copilot?', [
      ['Ask Copilot in PowerPoint to build a draft deck from your notes, then edit the slides', 1],
      ['Retype every point from your notes onto a slide, so the deck is all your own work', 0.3],
      ['Ask Copilot for slides without giving it your notes or saying what the workshop was about', 0.2],
      ['Have Copilot build the deck and send it to the customer without reading it first', 0]
    ], { apps: ['ppt'], max: 2.2, roles: ['customer'] }),
    single('ap-onenote-notes', 'apps', 1.1, 'Your OneNote has pages of messy meeting notes. What could Copilot do for you?', [
      ['Ask Copilot to summarise the notes and list the actions, then check them', 1],
      ['Let Copilot delete any notes it thinks are unimportant, to keep the notebook tidy', 0],
      ['Do nothing, because Copilot can\u2019t read the notes that are stored in OneNote', 0.1],
      ['Ask Copilot to replace your notes with its own version, without asking you first', 0]
    ], { apps: ['onenote'], max: 2.4 }),
    single('ap-excel-trends', 'apps', 1.3, 'You have a table of monthly sales figures and want to spot the trends. What\u2019s a good way to use Copilot?', [
      ['Ask Copilot in Excel to point out the trends, then check the figures it refers to', 1],
      ['Sort and filter the table by hand, because Copilot can\u2019t work with spreadsheets', 0.3],
      ['Ask Copilot to make up next year\u2019s figures so that the chart looks complete', 0],
      ['Delete columns one at a time until a pattern becomes obvious by itself', 0.1]
    ], { apps: ['excel'], max: 2.6, roles: ['data'] }),
    multi('ap-teams-help', 'apps', 1.5, 'Which of these could Copilot help you with in Microsoft Teams?', [
      ['Catching up on a long chat', true],
      ['Recapping a meeting, where a transcript or recap is available', true],
      ['Drafting a reply to a message', true],
      ['Listing questions that were left open in a meeting', true],
      ['Attending a meeting for you and making the decisions', false],
      ['Guaranteeing that every action item was captured', false]
    ], { apps: ['teams'], max: 2.8, roles: ['lead'] }),
    multi('ap-outlook-tone', 'apps', 1.6, 'You\u2019re writing a sensitive email to a customer. Which of these are sensible ways to use Copilot?', [
      ['Draft a first version from your key points', true],
      ['Adjust the tone to be warmer or more formal', true],
      ['Ask for a clearer, shorter version', true],
      ['Read the final email yourself before you send it', true],
      ['Send it straight away without reading it', false],
      ['Include details you\u2019re not allowed to share, because Copilot will keep them private', false]
    ], { apps: ['outlook'], max: 2.9, roles: ['customer'] }),
    single('ap-excel-formula', 'apps', 2.1, 'Copilot in Excel suggests a formula for your budget workbook. What\u2019s the best way to use it?', [
      ['Try it on a few rows where you know the answer, and check how it works first', 1],
      ['Apply it to the whole sheet straight away, so you can see how it performs', 0.1],
      ['Ask Copilot to confirm that the formula is right, and trust whatever it replies', 0.3],
      ['Never use a formula that Copilot suggests, because every one of them is a guess', 0.3]
    ], { apps: ['excel'], max: 3.2, roles: ['data'] }),

    /* ---------- writing prompts (prompting) ---------- */
    single('pr-generic', 'prompting', 0.6, 'You ask Copilot to \u201Ccreate a project update,\u201D but the result is too generic. What would you do next?', [
      ['Give Copilot more context about the project and who the update is for', 1],
      ['Start a completely new conversation and ask for the same thing again', 0.2],
      ['Copy the answer into a document and rewrite the whole update by hand', 0.2],
      ['Ask the exact same question again, in case the next answer is better', 0.1],
      ['Assume Copilot can\u2019t do this kind of task and give up on it', 0]
    ]),
    multi('pr-ingredients', 'prompting', 1.1, 'Which of these can make a Copilot prompt more effective?', [
      ['The goal you want to achieve', true],
      ['Relevant context', true],
      ['Who the result is for', true],
      ['The format you want back', true],
      ['Source material to work from', true],
      ['Making the prompt as short as possible', false]
    ]),
    single('pr-email-context', 'prompting', 1.6, 'You ask Copilot, \u201CWrite an email to a customer about a delayed order,\u201D and the draft is bland. Which follow-up would improve it most?', [
      ['Say who the customer is, why the order is late, and what you can offer them', 1],
      ['Ask it to \u201Cmake it better\u201D a few times and keep repeating that until you like it', 0.1],
      ['Ask it to make the email much longer, so that it sounds a lot more thorough', 0.2],
      ['Tell it to use much more formal language, whatever the customer is like', 0.3]
    ], { roles: ['customer', 'everyday'] }),
    multi('pr-briefing', 'prompting', 2.2, 'You want Copilot to prepare a briefing for your manager from three project documents. Which of these would improve the result?', [
      ['Point Copilot to the three documents', true],
      ['Say who the briefing is for and what decision it supports', true],
      ['Ask for a specific length and format, such as one page with headings', true],
      ['Ask it to flag anything it couldn\u2019t find or wasn\u2019t sure about', true],
      ['Ask for the longest possible answer so nothing is missed', false],
      ['Leave out the audience so the answer stays general', false]
    ], { roles: ['lead', 'data'] }),
    single('pr-reuse', 'prompting', 2.8, 'Every Friday you ask Copilot for a status update from the week\u2019s project notes, and the results vary a lot. What would make them more consistent?', [
      ['Save a tested prompt that names the sources, structure and tone, and reuse it', 1],
      ['Ask Copilot to \u201Cbe more consistent\u201D each week without saying what that should mean', 0.3],
      ['Write a brand-new prompt from scratch each week, based on whatever you remember', 0.1],
      ['Ask for a much longer answer each time, so that more of the notes get covered', 0.1],
      ['Stop using Copilot for status updates, because the results are never the same', 0.1]
    ]),
    single('pr-compare', 'prompting', 3.4, 'You need Copilot to compare three supplier proposals against your criteria and recommend one. What\u2019s the strongest approach?', [
      ['Share the proposals and criteria, ask for a comparison table, then a reasoned recommendation', 1],
      ['Ask \u201CWhich supplier is best?\u201D and go with the first one that it names in its answer', 0.1],
      ['Ask for a one-line recommendation only, so the answer is short and easy to forward to others', 0.2],
      ['Paste the proposals in one at a time without saying what you\u2019re comparing them on', 0.2]
    ]),
    multi('pr-instructions', 'prompting', 3.7, 'You\u2019re writing instructions that a team will reuse every day, in a saved prompt or an agent. Which of these make them stronger?', [
      ['State the purpose and who it is for', true],
      ['Say what it should not do', true],
      ['Describe the format of the answer', true],
      ['Include a few examples of a good answer', true],
      ['Test with real questions and refine', true],
      ['Keep it vague so it works for anything', false],
      ['Write it once and never revisit it', false]
    ], { min: 2.6 }),

    /* ---------- refining answers (refining) ---------- */
    multi('rf-reasons', 'refining', 1.2, 'Which of these are good reasons to refine a Copilot prompt?', [
      ['The response is too generic', true],
      ['The tone is wrong for the audience', true],
      ['Important context wasn\u2019t considered', true],
      ['You need the response in a different format', true],
      ['You want Copilot to focus on a specific source', true],
      ['A first response should never be changed', false]
    ]),
    single('rf-too-long', 'refining', 1.7, 'Copilot\u2019s summary of a long report is accurate but too long for busy executives. What\u2019s the most effective next step?', [
      ['Ask Copilot to cut it to five bullets for executives, starting with the decision', 1],
      ['Delete the summary and write a shorter one yourself from the original report', 0.3],
      ['Cut and paste just the first paragraph and hope that it covers the main points', 0.3],
      ['Ask the same question again, and hope that the answer comes back shorter this time', 0.1],
      ['Tell Copilot that its summary is wrong, without saying what you would change', 0.1]
    ]),
    multi('rf-tone', 'refining', 2.3, 'Copilot\u2019s draft is close, but the tone is too formal for your team. Which follow-ups would help?', [
      ['Ask it to rewrite in a friendlier, more conversational tone', true],
      ['Give it a short example of how your team writes', true],
      ['Tell it who the audience is', true],
      ['Ask for two versions with different tones to compare', true],
      ['Ask for the same draft again, hoping the tone changes', false],
      ['Accept the formal tone, as Copilot can\u2019t change it', false]
    ]),
    single('rf-survey', 'refining', 2.7, 'You asked Copilot to analyse survey comments, and the themes it gives are too broad to act on. What\u2019s your next step?', [
      ['Ask it to split the themes by team and quote the comments behind each one', 1],
      ['Ask it for \u201Cmore insight\u201D and \u201Cdeeper analysis\u201D without saying what you need', 0.3],
      ['Accept the themes as they are, and write the actions from them anyway', 0.1],
      ['Ask it to ignore the negative comments so that the themes look more positive', 0]
    ], { roles: ['data', 'lead', 'champion'] }),
    single('rf-drift', 'refining', 3, 'You\u2019ve been refining a long document with Copilot over many follow-ups, and it\u2019s drifting from your original brief. What\u2019s the best fix?', [
      ['Restate the goal, audience and requirements, then ask Copilot to revise against them', 1],
      ['Start a new chat with a short, combined brief and the latest version of the draft', 0.9],
      ['Keep adding more follow-ups and hope that it corrects itself in time', 0.1],
      ['Assume Copilot has stopped working properly and switch to writing it yourself', 0.1],
      ['Delete the whole draft and rewrite the document yourself from the start', 0.2]
    ]),

    /* ---------- choosing the right Copilot (choosing) ---------- */
    single('ch-ideas', 'choosing', 0.7, 'You want ideas for a team lunch and have no document open. Where could you ask Copilot?', [
      ['In Copilot Chat, where you can ask without opening anything first', 1],
      ['In a new Word document, with Copilot open on the side', 0.5],
      ['In Outlook, by writing yourself an email and asking Copilot there', 0.4],
      ['In Excel, by typing the idea into a blank cell and asking Copilot', 0.1],
      ['Nowhere, because Copilot only works once a document is open', 0]
    ], { max: 2 }),
    single('ch-in-app', 'choosing', 1.2, 'You\u2019re halfway through a Word document and want a paragraph reworded. What\u2019s the quickest way to get Copilot\u2019s help?', [
      ['Use Copilot in Word, on the paragraph itself, right where you are working', 1],
      ['Copy the paragraph into Copilot Chat, then paste the new version back in', 0.6],
      ['Ask a colleague to reword the paragraph for you when they have time', 0.1],
      ['Close the document and start the whole thing again from the beginning', 0]
    ], { apps: ['word'], max: 2.5 }),
    single('ch-find-info', 'choosing', 2.1, 'You need to find out what was decided about a project, across emails, chats and files from the past month. Where\u2019s the best place to start?', [
      ['Copilot Chat using your work content, naming the project and the dates', 1],
      ['A web search for the project name, then reading through the top results', 0.2],
      ['Copilot in PowerPoint, by creating a new deck and asking it there', 0.1],
      ['Copilot in Excel, by pasting a list of the project\u2019s emails into a sheet', 0.1]
    ], { roles: ['lead', 'data'] }),
    single('ch-research', 'choosing', 2.6, 'You need a well-sourced report on a new market, with competitors, trends and detailed analysis. What fits best?', [
      ['Researcher, or a similar deep research experience, with a clear brief', 1],
      ['One quick question in Copilot Chat, then using the first answer as it is', 0.4],
      ['Copilot in Outlook, by emailing yourself a list of competitors to expand', 0.1],
      ['Copilot in OneNote, by jotting down the topic and asking for a summary', 0.1]
    ], { roles: ['customer', 'data', 'lead'] }),
    single('ch-agent-or-prompt', 'choosing', 3, 'Your team answers the same HR policy questions every week from a set of documents. What\u2019s the best way to use Copilot?', [
      ['Use an agent that answers from the policy documents, with clear instructions', 1],
      ['Ask everyone to write their own prompts each time they have a question', 0.3],
      ['Ask Copilot Chat each question, without giving it the policies to work from', 0.1],
      ['Email the policy documents to everyone again and ask them to read them', 0.1]
    ], { min: 2.2, tech: 0.2 }),

    /* ---------- checking answers (checking) ---------- */
    single('ck-statistic', 'checking', 0.8, 'Copilot gives you a statistic to use in an important client presentation. What\u2019s the best next step?', [
      ['Check the statistic against the source that it came from', 1],
      ['Never use a number that came from Copilot, in any presentation', 0.3],
      ['Ask Copilot if it\u2019s confident, and use it if it says yes', 0.2],
      ['Use it, as long as the number looks reasonable to you', 0.1],
      ['Use it, because Copilot will already have checked it for you', 0]
    ]),
    multi('ck-true', 'checking', 1.4, 'Which of these statements about Copilot answers are true?', [
      ['Copilot can produce incorrect information', true],
      ['Important results should be reviewed before you use them', true],
      ['Giving better context can improve the answer', true],
      ['What Copilot can use depends on the information it has access to', true],
      ['Human judgement is still important', true],
      ['If an answer sounds confident, you can assume it\u2019s correct', false]
    ]),
    single('ck-contract', 'checking', 2.2, 'Copilot\u2019s summary of a supplier contract mentions a clause you don\u2019t remember. What do you do?', [
      ['Open the contract itself, or the source Copilot cites, and read the clause', 1],
      ['Ask Copilot whether it is sure about the clause, then move on if it says yes', 0.2],
      ['Trust the summary, because it names a specific clause and sounds precise', 0],
      ['Leave the clause out of your notes, because you don\u2019t remember it', 0.1]
    ]),
    multi('ck-leaders', 'checking', 3, 'You\u2019re about to share an analysis that Copilot helped you prepare with senior leaders. Which checks are worth doing?', [
      ['Check the key numbers against the source data', true],
      ['Make sure each claim traces back to a source', true],
      ['Ask a colleague who knows the topic to review it', true],
      ['Check it doesn\u2019t include anything that shouldn\u2019t be shared', true],
      ['Skip the checks, because Copilot was used', false],
      ['Remove the sources so the analysis looks cleaner', false]
    ]),
    single('ck-ready', 'checking', 3.6, 'You\u2019ve built an agent that answers staff questions. How should you decide whether it\u2019s ready for wider use?', [
      ['Test it with real and awkward questions, check the answers, then pilot it', 1],
      ['Check that it replies quickly, and that people like the way that it sounds', 0.1],
      ['Release it to everyone at once, then see whether anyone complains about it', 0.1],
      ['Ask the agent itself whether it thinks that it is ready for a full release', 0]
    ], { min: 2.4, tech: 0.3 }),

    /* ---------- knowing what Copilot can and can't do (limits) ---------- */
    multi('lm-start', 'limits', 0.5, 'Which of these are good ways to start with Copilot?', [
      ['Draft or tidy up an email or message', true],
      ['Summarise a long document or thread', true],
      ['Brainstorm ideas for something you\u2019re working on', true],
      ['Ask it to explain something in plain language', true],
      ['Let it make an important decision for you without checking', false],
      ['Paste in confidential customer data without checking your organisation\u2019s guidance', false]
    ], { max: 1.9 }),
    multi('lm-leave', 'limits', 0.9, 'You\u2019re back from leave and need to catch up quickly. Which of these could Copilot help with?', [
      ['Summarising email threads you were part of', true],
      ['Recapping Teams meetings, where a transcript or recap is available', true],
      ['Pulling out actions or decisions from work content it can access', true],
      ['Summarising documents you share or point it to', true],
      ['Guaranteeing that nothing important was missed', false],
      ['Reading messages and files you don\u2019t have permission to open', false]
    ], { max: 2.3 }),
    single('lm-sees-all', 'limits', 1.8, 'A colleague says, \u201CCopilot can see everything in the company, so never ask it anything sensitive.\u201D What\u2019s the most accurate response?', [
      ['It works with what you already have permission to see, and nothing more', 1],
      ['It can only see the files that you have uploaded into that particular chat', 0.4],
      ['It can\u2019t see any of your work files at all, only what is on the public web', 0.1],
      ['That\u2019s right: it can open every file in the company, whoever is asking', 0]
    ]),
    single('lm-confident', 'limits', 2, 'You ask Copilot about a topic it has no good sources for, and it gives a confident, detailed answer. What does that tell you?', [
      ['Copilot can sound sure even when it\u2019s wrong, so check it against a source', 1],
      ['Copilot must be broken, so it shouldn\u2019t be used for anything like this again', 0.2],
      ['It must be right, because it sounded so certain and gave so much detail', 0],
      ['Copilot never makes things up, so the detail must come from somewhere real', 0]
    ]),
    single('lm-personal-data', 'limits', 1.9, 'You want help summarising a document that contains customers\u2019 personal details. What\u2019s the most sensible approach?', [
      ['Follow your organisation\u2019s guidance, and use the Copilot your organisation provides', 1],
      ['Never use Copilot for anything that involves customers, whatever the guidance says', 0.4],
      ['Paste it into any free AI chatbot, because that is quicker than waiting', 0],
      ['Email the document to yourself first, then paste it into Copilot from there', 0.1]
    ], { roles: ['customer', 'data', 'it'] }),
    multi('lm-factors', 'limits', 2.4, 'Which of these can affect what Copilot finds, and how useful its answer is?', [
      ['Which files and messages you have permission to open', true],
      ['How clearly your prompt describes what you want', true],
      ['Whether the information you need is stored somewhere Copilot can reach', true],
      ['How up to date and well organised your files are', true],
      ['Whether you say \u201Cplease\u201D and \u201Cthank you\u201D', false],
      ['The colour theme of your apps', false]
    ]),
    multi('lm-oversharing', 'limits', 3.2, 'Before Copilot is rolled out to more teams, which actions help reduce the chance of it surfacing content people shouldn\u2019t see?', [
      ['Review who has access to sensitive sites and files', true],
      ['Use sensitivity labels and data protection policies', true],
      ['Remove old, over-shared content', true],
      ['Monitor and review how Copilot is being used', true],
      ['Ask Copilot to hide sensitive information when it finds it', false],
      ['Give everyone access to everything so Copilot works better', false]
    ], { only: { roles: ['it', 'champion', 'lead'], goals: ['secure'] }, min: 2.2 }),

    /* ---------- multi-step workflows (workflows) ---------- */
    single('wf-recap-email', 'workflows', 1.9, 'You need to turn last week\u2019s meeting recap into an action list and a short email to the team. What\u2019s the smoothest way to work?', [
      ['Have Copilot list the actions, draft the email from them, and check both', 1],
      ['Retype the whole recap by hand into a list, then write the email yourself', 0.2],
      ['Ask Copilot for the email without telling it anything about the meeting', 0.1],
      ['Forward the recap to the team and hope that someone writes the actions', 0.1]
    ], { max: 3.1 }),
    single('wf-exec-deck', 'workflows', 2, 'You need to create an executive presentation from a detailed project document. Which approach is best?', [
      ['Give it the source, audience, objective and structure, then review and refine', 1],
      ['Copy the sections into PowerPoint by hand, one slide at a time', 0.3],
      ['Ask it to summarise everything into five generic slides that anyone could present', 0.2],
      ['Copilot isn\u2019t suitable for a task as detailed as this one', 0.1],
      ['Ask Copilot to create the presentation and send it without reviewing it', 0]
    ], { apps: ['ppt'], roles: ['customer', 'lead'] }),
    single('wf-workshop', 'workflows', 2.6, 'After a customer workshop you need a summary, an action list, a follow-up email and a short slide update. What\u2019s the most effective way to use Copilot?', [
      ['Do it in steps: summarise, list the actions, then draft the email and slides', 1],
      ['Ask for the email only, and write the summary, actions and slides yourself later', 0.3],
      ['Do all four pieces by hand, to be safe, and skip Copilot completely', 0.2],
      ['Ask for everything in one giant prompt, and send whatever comes back', 0.2]
    ], { roles: ['customer', 'lead'] }),
    multi('wf-dependable', 'workflows', 3, 'Which practices make a multi-step Copilot workflow more dependable?', [
      ['Break it into stages, each with a clear output', true],
      ['Review each result before it feeds the next stage', true],
      ['Give each stage the right source material', true],
      ['Keep the prompts that work, so you can reuse them', true],
      ['Run every stage without looking, so it\u2019s faster', false],
      ['Use one very long prompt for every stage', false]
    ]),
    single('wf-improve', 'workflows', 3.4, 'Your team spends three hours every week building the same report. How would you improve it with Copilot?', [
      ['Standardise the inputs, test a repeatable prompt sequence, and measure the time saved', 1],
      ['Let everyone keep trying their own prompts, and compare nothing until the end', 0.2],
      ['Ask Copilot to produce the whole report from scratch every week, with no checks on it', 0.1],
      ['Leave the process alone, because Copilot only really helps with writing individual emails', 0.1]
    ], { min: 2.2 }),

    /* ---------- using and building agents (agents) ---------- */
    single('ag-faq', 'agents', 2.4, 'People keep asking your team the same questions about the onboarding process, which is written up in a handful of documents. What would help most?', [
      ['An agent that answers from the onboarding documents', 1],
      ['A reminder to everyone to read the documents again', 0.2],
      ['A longer email signature with a link to the documents', 0.2],
      ['A new template for writing up the onboarding process', 0]
    ], { min: 1.9, tech: 0.2 }),
    single('ag-begin', 'agents', 2.9, 'You want to build a simple agent for your team. What\u2019s the best way to begin?', [
      ['Begin with a clear purpose, add the right knowledge, and test with questions', 1],
      ['Connect every document you can find, so that it knows as much as possible', 0.2],
      ['Build the most complex version first, then trim it back once people complain', 0.1],
      ['Share it with everyone straight away, and fix problems as they are reported', 0]
    ], { min: 1.9, tech: 0.3 }),
    multi('ag-reliable', 'agents', 3.3, 'Which of these make an agent\u2019s answers more reliable?', [
      ['Clear instructions about its purpose and tone', true],
      ['Knowledge sources limited to trusted, up-to-date content', true],
      ['Testing with real questions, then refining', true],
      ['Telling it what it should not do or answer', true],
      ['Giving it access to every file in the organisation', false],
      ['Never revisiting it after launch', false]
    ], { min: 2.2, tech: 0.3 }),
    single('ag-off-topic', 'agents', 3.6, 'Your agent sometimes answers questions that are outside what it\u2019s for. What\u2019s the best fix?', [
      ['Tighten its instructions and sources, add examples of what to decline, then retest', 1],
      ['Give it far more data, so that it has an answer for absolutely everything it is asked', 0.2],
      ['Switch it off, and go back to answering all of these questions by hand again', 0.3],
      ['Tell people to ignore the odd answer that seems to be off-topic or out of place', 0.1]
    ], { min: 2.4, tech: 0.4 }),

    /* ---------- extending Copilot (extend) ---------- */
    single('ex-data', 'extend', 3, 'Your team keeps product data in a business system that Copilot can\u2019t see. What are your options?', [
      ['Connect it with a connector, so Copilot uses it within people\u2019s permissions', 1],
      ['Copy the relevant data into a chat by hand each time somebody asks a question', 0.3],
      ['Accept that Copilot can\u2019t use it, and answer product questions yourselves', 0.3],
      ['Email the product data to everyone, so they can paste it into Copilot', 0.1]
    ], { min: 2.1, tech: 0.4 }),
    multi('ex-source', 'extend', 3.5, 'Before connecting a new data source to Copilot, which considerations matter?', [
      ['Who should be able to see its content', true],
      ['How accurate and up to date the data is', true],
      ['Whether it holds sensitive information that needs labels or protection', true],
      ['Whether the business need justifies connecting it', true],
      ['Connecting it first and checking later', false],
      ['Making it available to everyone by default', false]
    ], { min: 2.4, tech: 0.4 }),
    single('ex-action', 'extend', 3.8, 'You want an agent to take an action in another system, such as creating a support ticket. What should you think about first?', [
      ['The permissions it needs, who should approve it, and how it will be logged', 1],
      ['How quickly the action can run, and how few clicks it takes for the user', 0.1],
      ['Whether it can run without any limits, so it saves as much time as possible', 0],
      ['Nothing at all, as long as the demo works when you show it to people', 0]
    ], { min: 2.8, tech: 0.5 }),

    /* ---------- automating work (automation) ---------- */
    single('au-weekly', 'automation', 3, 'Every Monday you copy the same figures into a report and ask Copilot to tidy it up. How could you reduce the manual work?', [
      ['Automate the steps on a schedule, and keep a person reviewing it before it\u2019s shared', 1],
      ['Automate every step, including sending the report on to customers, with no review', 0.2],
      ['Ask Copilot to remember to do it every Monday, without setting anything up', 0.2],
      ['Leave it as it is, because automation is only something that developers can do', 0.2]
    ], { min: 2.1, tech: 0.3 }),
    multi('au-safeguards', 'automation', 3.5, 'When you automate a process that uses Copilot, which safeguards make sense?', [
      ['A person approves high-impact actions', true],
      ['It logs what it does', true],
      ['It has only the access it needs', true],
      ['You start with a small pilot', true],
      ['It acts without limits, so it saves the most time', false],
      ['You skip testing, because Copilot is reliable', false]
    ], { min: 2.4, tech: 0.4 }),
    single('au-errors', 'automation', 3.8, 'An automated flow that uses Copilot to draft customer replies starts making the odd mistake. What should you do?', [
      ['Keep a review step, add test cases and monitoring, and tighten the instructions', 1],
      ['Switch it off for good, without finding out why the mistakes happen', 0.3],
      ['Ignore it, because the mistakes are only occasional and customers are forgiving', 0.1],
      ['Remove the review step, to keep the replies fast and the process simple', 0]
    ], { min: 2.8, tech: 0.4 }),

    /* ---------- helping others adopt Copilot (coaching) ---------- */
    single('co-gave-up', 'coaching', 2.3, 'A colleague tried Copilot once, got a poor answer and gave up. How could you help?', [
      ['Work through a real task of theirs, showing how context improves the answer', 1],
      ['Send them a long list of Copilot features, to read when they have time', 0.3],
      ['Tell them to try harder, as everyone finds the first few attempts difficult', 0.1],
      ['Leave them to it, and assume they will come back when they are ready', 0]
    ], { only: { roles: ['lead', 'champion'], goals: ['adopt'] }, min: 1.2 }),
    multi('co-adopt', 'coaching', 3, 'Which of these help a team adopt Copilot well?', [
      ['Examples and prompts based on their own work', true],
      ['Sharing the prompts and tips that worked', true],
      ['Clear guidance on checking results and handling data', true],
      ['Regular chances to ask questions', true],
      ['A target for how many prompts people write, with no support', false],
      ['Telling people to work it out alone', false]
    ], { only: { roles: ['lead', 'champion'], goals: ['adopt'] }, min: 1.8 }),
    single('co-measure', 'coaching', 3.5, 'How would you check that a Copilot training programme is working?', [
      ['Look at how people use Copilot, ask about time saved, and adjust the training', 1],
      ['Ask whether people enjoyed the session, and whether they would recommend it', 0.3],
      ['Count how many people attended each session, and how many sessions were held', 0.2],
      ['Assume it is working, unless somebody complains about the training', 0]
    ], { only: { roles: ['lead', 'champion'], goals: ['adopt'] }, min: 2.4 }),

    /* ---------- two more everyday scenarios ---------- */
    single('pr-summary', 'prompting', 0.9, 'You want Copilot to summarise a long report for your manager, who only has two minutes. Which prompt is most likely to work well?', [
      ['Summarise this report in five bullets for a busy manager, with any decisions listed', 1],
      ['Summarise this report and make sure that it covers every section, in some detail', 0.4],
      ['Make this report shorter, but keep every section so that nothing at all is lost', 0.2],
      ['Tell me everything about this report in as much detail as you possibly can, please', 0]
    ], { max: 2.2 }),
    single('ck-reply', 'checking', 1.1, 'Copilot drafts a reply to a customer who has complained about a late delivery. What should you do before you send it?', [
      ['Read it carefully, check the details against your records, and fix the tone if needed', 1],
      ['Ask Copilot whether its own reply is correct, then send it if Copilot says that it is', 0.3],
      ['Delete the draft, because Copilot cannot be trusted with replies to customer complaints', 0.1],
      ['Send it straight away, because Copilot already has all of the details of the order', 0]
    ], { max: 2.4, roles: ['customer'] }),

    /* ---------- which feature fits the job? These use the features of the library, the same ones Feature Hunt, Scenario Match and Prompt Pick teach. ---------- */
    feat('ft-word', 0.5, 'You have rough notes for a project proposal and need a first draft. Which Copilot feature would help most?', 'copilot-in-word',
      [['copilot-in-excel', 0], ['copilot-in-whiteboard', 0.1], ['copilot-in-forms', 0]], { max: 1.9, apps: ['word'] }),
    feat('ft-outlook', 0.7, 'You want help drafting a polite reply and finding a time to meet, in the same place where you read your email. Which feature fits?', 'copilot-in-outlook',
      [['copilot-in-onenote', 0.1], ['copilot-in-powerpoint', 0], ['copilot-in-whiteboard', 0]], { max: 2, apps: ['outlook'] }),
    feat('ft-ppt', 0.8, 'You have a Word report and need a short slide deck from it. Which Copilot feature would help most?', 'copilot-in-powerpoint',
      [['copilot-in-word', 0.2], ['copilot-in-forms', 0], ['copilot-in-excel', 0]], { max: 2.1, apps: ['ppt'], roles: ['customer'] }),
    feat('ft-teams-chat', 0.9, 'A busy Teams chat has 80 unread messages, and you need the main points and who owns each action. What could help?', 'copilot-in-teams-chats-channels',
      [['teams-meeting-recap', 0.3], ['copilot-in-outlook', 0.1], ['copilot-in-onenote', 0]], { max: 2.2, apps: ['teams'] }),
    feat('ft-forms', 0.95, 'You want to quickly make a short survey to collect feedback after a workshop. Which feature could draft it for you?', 'copilot-in-forms',
      [['copilot-in-excel', 0.1], ['copilot-in-whiteboard', 0], ['copilot-in-onenote', 0]], { max: 2.2 }),
    feat('ft-gallery', 1, 'You\u2019re new to Copilot and don\u2019t know what to ask it. Where can you find ready-made prompts to start from?', 'copilot-prompt-gallery',
      [['copilot-search', 0.2], ['copilot-memory', 0], ['copilot-voice', 0]], { max: 2.2 }),
    feat('ft-whiteboard', 1.3, 'Your team is brainstorming on sticky notes and wants help grouping the ideas into themes. Which feature fits?', 'copilot-in-whiteboard',
      [['copilot-in-onenote', 0.2], ['copilot-in-forms', 0], ['copilot-in-excel', 0]], { max: 2.4 }),
    feat('ft-excel', 1.4, 'You have a sales table in Excel and want a PivotTable and a chart, and you\u2019d like to just ask for them in plain English. What fits best?', 'copilot-in-excel',
      [['copilot-in-onedrive', 0.2], ['copilot-in-forms', 0], ['copilot-in-word', 0]], { max: 2.5, apps: ['excel'], roles: ['data'] }),
    feat('ft-create', 1.5, 'You need a simple banner for an internal event, and you\u2019re not a designer. Which feature could help?', 'copilot-create',
      [['copilot-in-powerpoint', 0.5], ['copilot-search', 0], ['copilot-in-outlook', 0]], { max: 2.6 }),
    feat('ft-edge', 1.8, 'You\u2019re reading a long article in your browser and want a quick summary, and to compare it with another tab. What helps?', 'copilot-in-edge',
      [['copilot-vision', 0.3], ['copilot-search', 0.2], ['copilot-in-outlook', 0]], { max: 2.8 }),
    feat('ft-pages', 1.8, 'Copilot has given you a good table. You want to keep it, keep refining it and work on it with colleagues at the same time. What helps?', 'copilot-pages',
      [['copilot-notebooks', 0.3], ['copilot-memory', 0], ['copilot-search', 0]], { max: 3 }),
    feat('ft-search', 2, 'You half-remember a file or chat from last month, but not where it was. What\u2019s the quickest way to find it using everyday words?', 'copilot-search',
      [['copilot-notebooks', 0.2], ['windows-recall', 0.2], ['copilot-create', 0]], { max: 3.2 }),
    feat('ft-notebooks', 2.1, 'You\u2019re pulling together a dozen emails, files and meeting notes for one project, and you want answers based only on those. Which feature fits best?', 'copilot-notebooks',
      [['copilot-pages', 0.3], ['copilot-search', 0.2], ['copilot-memory', 0]], { max: 3.3 }),
    feat('ft-memory', 2.3, 'You\u2019re tired of telling Copilot your role and how you like things written every time you start a chat. What could help?', 'copilot-memory',
      [['copilot-prompt-gallery', 0.3], ['copilot-pages', 0], ['copilot-search', 0]], { max: 3.4 }),
    feat('ft-intel', 2.4, 'After a long project meeting you want AI notes with recommended tasks, plus chapters you can jump to in the recording. What gives you that?', 'intelligent-recap',
      [['teams-meeting-recap', 0.5], ['copilot-in-teams-chats-channels', 0.2], ['copilot-create', 0]], { max: 3.4, apps: ['teams'], roles: ['lead'] }),
    feat('ft-edit', 2.4, 'You want Copilot to make several changes across your open Word document, then show you what changed so you can review it. Which feature does that?', 'agent-mode-office-agent',
      [['copilot-in-word', 0.5], ['copilot-pages', 0], ['researcher', 0]], { max: 3.5, apps: ['word'] }),
    feat('ft-interpreter', 2.5, 'Your team includes colleagues who speak different languages, and you want everyone in a Teams meeting to speak and listen in their own. Which feature helps?', 'interpreter',
      [['copilot-in-teams-meetings', 0.2], ['intelligent-recap', 0.1], ['facilitator', 0]], { max: 3.5, apps: ['teams'] }),
    feat('ft-researcher', 2.6, 'You need a well-organised briefing on a customer before a big meeting, pulling together your files, emails and meetings, and the web. Which feature is built for that?', 'researcher',
      [['think-deeper', 0.4], ['copilot-search', 0.2], ['copilot-create', 0]], { max: 3.6 }),
    feat('ft-analyst', 2.7, 'You\u2019ve exported a survey to a spreadsheet and want to know what\u2019s behind the low satisfaction scores, with the working shown. What fits best?', 'analyst',
      [['copilot-in-excel', 0.5], ['researcher', 0.2], ['copilot-in-word', 0]], { max: 3.7, roles: ['data'] }),
    feat('ft-agent-builder', 2.8, 'You want a simple helper for your team that answers questions from your team handbook, and you\u2019d like to set it up by describing it in plain language. Where would you start?', 'agent-builder',
      [['copilot-studio', 0.6], ['declarative-agents', 0.3], ['copilot-pages', 0]], { min: 1.8, max: 3.8 }),
    feat('ft-cowork', 3, 'You\u2019d like to hand Copilot an outcome, such as \u201Cget me ready for tomorrow\u2019s customer meeting\u201D, and have it plan the steps and work across your email, calendar and files. Which feature is that?', 'copilot-cowork',
      [['researcher', 0.3], ['copilot-chat', 0.3], ['agent-store', 0]], { min: 2, max: 4 }),
    feat('ft-academy', 2.3, 'You want ready-made, Microsoft-curated learning paths on Copilot for your team, inside Viva Learning. What would you use?', 'copilot-academy',
      [['copilot-success-kit', 0.3], ['champion-community', 0.3], ['scenario-library', 0.2]], { max: 3.6, only: { roles: ['champion', 'lead'], goals: ['adopt'] } }),
    feat('ft-scenario-lib', 2.7, 'You want to show a finance team how Copilot could help in their work, with ideas you can download for each business function. Where would you look?', 'scenario-library',
      [['copilot-academy', 0.4], ['copilot-success-kit', 0.3], ['copilot-dashboard', 0]], { max: 3.8, only: { roles: ['champion', 'lead'], goals: ['adopt'] } }),
    feat('ft-dashboard', 3, 'You want to see how ready your organisation is for Copilot, how people are using it and how they feel about it. Which tool brings that together?', 'copilot-dashboard',
      [['copilot-usage-reports', 0.5], ['copilot-controls', 0.3], ['agent-registry', 0]], { min: 1.8, tech: 0.1, only: { roles: ['it', 'champion', 'lead'], goals: ['secure', 'adopt'] } }),
    feat('ft-protect', 3.2, 'Leaders ask whether prompts and responses stay protected when people use Copilot at work. What describes those controls and commitments?', 'enterprise-data-protection',
      [['purview-for-copilot', 0.5], ['copilot-memory', 0], ['copilot-search', 0]], { min: 1.8, only: { roles: ['it', 'champion', 'lead'], goals: ['secure'] } }),
    feat('ft-registry', 3.6, 'As an admin you want one list of every agent in your organisation, showing who owns it, who published it and its status. Where would you look?', 'agent-registry',
      [['agent-365', 0.5], ['agent-store', 0.1], ['copilot-dashboard', 0]], { min: 2.4, tech: 0.4, only: { roles: ['it'], goals: ['secure', 'agents'] } }),
    feat('ft-studio', 3.1, 'Your team wants an agent built with low code, connected to company systems, and published to Teams. Which tool is the main one for that?', 'copilot-studio',
      [['agent-builder', 0.4], ['m365-agents-toolkit', 0.3], ['copilot-pages', 0]], { min: 2.2, tech: 0.3 }),
    feat('ft-knowledge', 3.2, 'You\u2019re building an agent in Copilot Studio and want it to answer from your SharePoint sites and uploaded documents. What do you add to it?', 'copilot-studio-knowledge-sources',
      [['mcp-support', 0.1], ['autonomous-agents-triggers', 0], ['computer-use', 0]], { min: 2.2, tech: 0.3 }),
    feat('ft-flows', 3.3, 'When a new item is added to a SharePoint list, you want a fixed series of steps to run, including an approval and an update to a spreadsheet, and you want an agent to be able to call it. What fits?', 'agent-flows',
      [['autonomous-agents-triggers', 0.4], ['multi-agent-orchestration', 0.1], ['computer-use', 0]], { min: 2.4, tech: 0.35 }),
    feat('ft-declarative', 3.4, 'You want to define an agent by its purpose, instructions, knowledge and abilities, and let Microsoft 365 Copilot\u2019s own orchestrator do the work, without writing custom code. What fits?', 'declarative-agents',
      [['agent-builder', 0.3], ['custom-engine-agents', 0.3], ['m365-agents-sdk', 0.1]], { min: 2.4, tech: 0.4 }),
    feat('ft-toolkit', 3.5, 'A developer wants a free pro-code toolkit to build, debug and publish agents for Microsoft 365 Copilot and Teams. Which one?', 'm365-agents-toolkit',
      [['copilot-studio', 0.3], ['agent-builder', 0.1], ['agent-store', 0]], { min: 2.4, tech: 0.5, only: { roles: ['maker', 'it'], goals: ['agents', 'extend'] } }),
    feat('ft-triggers', 3.6, 'You want an agent to start work by itself when a Planner task is completed, instead of waiting for someone to ask. Which capability gives it that?', 'autonomous-agents-triggers',
      [['agent-flows', 0.4], ['researcher', 0], ['computer-use', 0]], { min: 2.6, tech: 0.45 }),
    feat('ft-computer-use', 3.6, 'An agent has to finish a task in an old website that has no connector or API, by using it the way a person would. Which capability does that?', 'computer-use',
      [['agent-flows', 0.3], ['mcp-support', 0.2], ['copilot-connectors', 0.2]], { min: 2.6, tech: 0.45 }),
    feat('ft-mcp', 3.7, 'A developer wants agents to discover and call tools that other systems expose in a standard, open way. Which support makes that possible?', 'mcp-support',
      [['copilot-connectors', 0.3], ['agent-flows', 0.2], ['declarative-agents', 0.1]], { min: 2.8, tech: 0.5 }),
    feat('ft-orchestration', 3.8, 'A main agent should hand parts of a job to specialist agents, such as one for research and one for drafting. What is this capability called?', 'multi-agent-orchestration',
      [['copilot-studio', 0.3], ['agent-flows', 0.1], ['agent-store', 0]], { min: 3, tech: 0.5 })
  ];
})();
