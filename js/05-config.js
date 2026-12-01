/* PLAIGROUND · configuration
   Everything a facilitator might want to tweak lives here (no build step needed). */
(function () {
  'use strict';
  const FD = (window.FD = window.FD || {});

  FD.config = {
    version: '1.7.0',

    /* one guess per hint: hint 1 is free, every miss unlocks the next one */
    maxAttempts: 5,
    points: [100, 80, 60, 40, 20],

    /* The Speed Bonus: extra points for a fast answer, in the Daily Challenge only (whichever game mode the day is). It starts at `max` points for an instant answer and
       loses 1 point every `secondsPerPoint` seconds, so it reaches 0 after max x secondsPerPoint seconds (2 minutes). The Daily Challenge clock runs in real time, so it
       keeps ticking if you leave the game. */
    speedBonus: { max: 40, secondsPerPoint: 3 },
    /* Opening the Daily Challenge by accident: leave it (or close the page) within this many milliseconds, before answering anything, and its clock is forgotten, so the next visit
       starts a fresh one (see quickPeek in js/91-view-home.js) */
    dailyPeekMs: 3000,
    /* the Perfect Score badge: a Daily Feature Hunt solved on hint 1 in under this many milliseconds */
    perfectScoreMs: 15000,
    /* XP (drives ranks). Points are never multiplied, so scores stay fair for everyone. */
    difficultyXp: { Easy: 0, Medium: 10, Hard: 25, Expert: 50 },
    dailyBonusXp: 25,
    newFeatureXp: 15,
    lossXp: 5,
    /* a live Daily Challenge streak adds bonus XP to every correct answer: +5% per streak day, up to +100% */
    streakXpPerDay: 0.05,
    streakXpMax: 1,
    /* the flame on the Stats page gets hotter with the Daily streak: warm from day 1, hot from this many days, blazing from this many */
    streakHeat: { hot: 7, blazing: 14 },

    /* the road to Copilot Champion (Champion is the top rank). Each rank needs more XP than the one before it, and each step is bigger than the last (500, 900, 1,600, 2,500, 3,500, 5,000, 6,000). */
    ranks: [
      { id: 'newcomer', name: 'Curious Newcomer', xp: 0, color: 'newcomer' },
      { id: 'explorer', name: 'Prompt Explorer', xp: 500, color: 'green' },
      { id: 'finder', name: 'Feature Finder', xp: 1400, color: 'yellow' },
      { id: 'wizard', name: 'Workflow Wizard', xp: 3000, color: 'orange' },
      { id: 'whisperer', name: 'Agent Whisperer', xp: 5500, color: 'pink' },
      { id: 'ace', name: 'Adoption Ace', xp: 9000, color: 'purple' },
      { id: 'coach', name: 'Copilot Coach', xp: 14000, color: 'navy' },
      { id: 'champion', name: 'Copilot Champion', xp: 20000, color: 'red' }
    ],

    /* every difficulty is open from the start, in every game mode */
    /* what each difficulty means: the About page and the "Same difficulty" explainer in the guess list both read from here */
    difficulties: ['Easy', 'Medium', 'Hard', 'Expert'],
    levelInfo: {
      Easy: 'Common features most people have met',
      Medium: 'Newer features worth knowing',
      Hard: 'Niche or recently released functionality',
      Expert: 'Advanced and technical features known mostly by champions and IT teams'
    },

    /* Daily Challenge: weekdays only. The difficulty of each weekday is random, but every block of 20 weekdays
       holds exactly this mix, so Easy, Medium, Hard and Expert stay balanced over time. */
    dailyEpoch: '2026-10-23',
    dailyMix: { Easy: 5, Medium: 5, Hard: 5, Expert: 5 },
    /* ...and its game mode. From dailyKindsFrom, every group of three weekdays holds one Feature Hunt, one Scenario Match and one Prompt Pick day, in a random order
       (so the mix stays balanced and the same mode never comes up three times running). Earlier days were all Feature Hunt, as they always were. */
    dailyKinds: ['hunt', 'match', 'prompt'],
    dailyKindsFrom: '2026-11-17',
    /* Challenge numbers count weekdays only, so a Saturday or Sunday never moves the number (Friday #29, then Monday #30).
       This anchor keeps the count in step with the numbers players have already seen: Monday 16 November 2026 is #23. */
    dailyNumber: { date: '2026-11-16', number: 23 },

    /* Feature Hunt and Free Play are played in rounds, like Scenario Match and Prompt Pick: how many (the player chooses on the setup screen, and it remembers the choice).
       A game of one round is a single puzzle. Free Play deals a puzzle from any of the game modes you tick, Feature Hunt deals Feature Hunt puzzles only. */
    featureHunt: { rounds: { min: 1, max: 10, defaultRounds: 5 } },
    freePlay: { rounds: { min: 1, max: 10, defaultRounds: 5 } },
    /* a game of this many rounds or more counts towards the round badges (Round Regular) */
    roundGameMin: 3,

    /* Prompt Pick and Scenario Match: how many rounds a game has (the player chooses on the setup screen), the points for finding the best of the four
       options on the 1st, 2nd and 3rd pick (maxTries picks, then the answer is shown and the puzzle goes to Needs Another Look), and a bonus for a perfect
       game (every pick right first time, with at least perfectMinRounds rounds). Every point is XP, one for one, like every other mode. The points are
       kept small because a round here is much quicker than a Feature Hunt puzzle. */
    promptPick: { rounds: { min: 1, max: 10, defaultRounds: 5 }, points: [50, 30, 10], maxTries: 3, perfectMinRounds: 3, perfectBonusPerRound: 10, perfectBadgeRounds: 5 },
    scenarioMatch: { rounds: { min: 1, max: 10, defaultRounds: 5 }, points: [50, 30, 10], maxTries: 3, perfectMinRounds: 3, perfectBonusPerRound: 10, perfectBadgeRounds: 5 },

    /* "Test my knowledge" (js/67-assess.js, with its questions in js/67-assess-bank.js): a Copilot proficiency and needs assessment. It is `questions` closed questions (nothing is typed),
       and it is not a quiz on the game: it finds out how the player works, how they use Copilot today, how far that has got, and what they want next. It is worth `xp` XP, once a month,
       and the game offers it again on the first weekday of each month (a popup the player can put off without any penalty).
       The first questions are about the player (their work, what they have tried, what they want from it) and the options in them follow the answers before: someone who has not used Copilot is
       asked what has held them back, someone who has tried several of the everyday apps is asked what else they have gone on to try. Then scenario questions follow the player: they are picked
       from the bank by the maturity the answers so far point to and by how technical the player is, so someone new to Copilot gets everyday practical scenarios (Copilot Chat, Word, Outlook,
       Teams, PowerPoint) and an advanced or technical player gets agents, extending Copilot, automation and multi-step workflows, never the other way round. Some of the scenarios ask which
       Copilot feature fits a job. They use the features of the library, the same ones that Feature Hunt, Scenario Match and Prompt Pick teach, and the ones that were missed lead the pack
       made for the player. The last question is how the player sees their own use (a further scenario instead, for someone who has not used Copilot).
       What comes out is a learner profile: a maturity (one of `levels`, and how far through it the player is) and a training pathway (one of `pathways`, with a second one to follow), where the
       player is strong and what is worth working on (`comps`), the features worth exploring, and packs made for them under "Made for you". It gives no Feature Book cards, stats or badges. */
    assessment: {
      xp: 300,
      questions: 10,
      maxGoals: 3,
      /* the questions that are not scenarios */
      ask: {
        role: { q: 'Which best describes your work?', hint: 'This helps me choose the examples and packs that matter in your job.' },
        exp: { q: 'Which Copilot experiences have you used?', hint: 'Tick everything you\u2019ve tried, even once.' },
        more: { q: 'Have you gone further with Copilot?', hint: 'Tick everything you\u2019ve tried, even once.' },
        barriers: { q: 'What has kept you from using Copilot so far?', hint: 'Choose all that apply.' },
        goals: { q: 'What do you want most from Copilot?', hint: 'Choose up to 3, or skip this one.' },
        self: { q: 'Which best describes how you use Copilot at the moment?', hint: 'Choose the one that fits best.' }
      },
      /* Maturity is a score from 0 to 4 and `levelAt` are the scores where the next maturity starts (so a player can be part-way through one). A scenario has a difficulty on the same
         scale. The player starts from what they have tried: a little for each of the everyday apps, more for each thing beyond them, and a little more for IT people and builders.
         Someone who has not used Copilot at all stays in the first maturity, however well the scenarios go. */
      levelAt: [0.7, 1.5, 2.3, 3.1],
      levels: [
        { id: 'start', name: 'Getting started', text: 'You\u2019re at the start of your Copilot journey. A few simple wins will build your confidence quickly.' },
        { id: 'explore', name: 'Exploring', text: 'You\u2019ve tried Copilot for simple questions and basic content. Next, put it to work on real tasks in your everyday apps.' },
        { id: 'build', name: 'Building confidence', text: 'You use Copilot regularly to draft, summarise and analyse. Stronger prompts and refining what you get will lift your results.' },
        { id: 'confident', name: 'Confident', text: 'Copilot is part of how you work across your apps. You refine what you get and check what matters.' },
        { id: 'advanced', name: 'Advanced', text: 'You work in multi-step workflows, check your results and push Copilot further. You are ready to go deeper.' }
      ],
      /* what has been tried: the everyday apps (asked first, with "I haven't used Copilot yet"), then the things beyond them (asked next, only to someone who has tried several of the apps or
         whose work is technical). Each app counts a little towards the starting maturity, each thing beyond them a bit more (and the technical ones, marked with tech, make a player more technical). */
      exp: [
        { id: 'chat', name: 'Copilot Chat', group: 'everyday' },
        { id: 'teams', name: 'Microsoft Teams', group: 'everyday' },
        { id: 'outlook', name: 'Outlook', group: 'everyday' },
        { id: 'word', name: 'Word', group: 'everyday' },
        { id: 'ppt', name: 'PowerPoint', group: 'everyday' },
        { id: 'excel', name: 'Excel', group: 'everyday' },
        { id: 'onenote', name: 'OneNote', group: 'everyday' },
        { id: 'agents', name: 'Ready-made agents', group: 'further', tech: 0.12 },
        { id: 'research', name: 'Researcher or Analyst', group: 'further', tech: 0.05 },
        { id: 'pages', name: 'Copilot Pages or Notebooks', group: 'further', tech: 0 },
        { id: 'build', name: 'Building my own agents', group: 'further', tech: 0.25 },
        { id: 'auto', name: 'Automations or workflows that use Copilot', group: 'further', tech: 0.2 },
        { id: 'none', name: 'I haven\u2019t used Copilot yet', group: '', exclusive: true }
      ],
      /* the question about going further is asked after the apps, once someone has ticked this many of them (or when their work is as technical as `moreTech`) */
      moreApps: 3,
      moreTech: 0.45,
      moreNone: { id: 'nomore', name: 'None of these yet' },      /* asked instead of what has been tried, when someone has not used Copilot at all */
      barriers: [
        { id: 'where', name: 'I\u2019m not sure where to start' },
        { id: 'use', name: 'I don\u2019t know what it could do for my work' },
        { id: 'trust', name: 'I\u2019m not sure it\u2019s safe to use with work information' },
        { id: 'poor', name: 'I\u2019ve had a go, but the answers weren\u2019t useful' },
        { id: 'time', name: 'I haven\u2019t had the time to learn' },
        { id: 'access', name: 'I don\u2019t have access yet' },
        { id: 'nothing', name: 'Nothing in particular, I just haven\u2019t got to it', exclusive: true }
      ],
      /* What the player wants. A goal is offered when the player's role is in `roles`, or when the maturity they start from is within `min` and `max` and they are at least as technical
         as `tech`. `cats` are the categories of feature it points at (data/features.json) and `paths` the training pathways it leans towards. */
      goals: [
        { id: 'basics', name: 'Feel confident using Copilot day to day', cats: ['Copilot Chat', 'Adoption & Learning'], paths: ['fundamentals'], comps: ['prompting', 'limits', 'apps'], max: 2.3 },
        { id: 'time', name: 'Save time on writing and email', cats: ['Copilot Chat', 'Microsoft 365 Apps'], paths: ['m365'], comps: ['apps', 'prompting'] },
        { id: 'meetings', name: 'Get more from meetings and teamwork', cats: ['Teams & Meetings'], paths: ['m365'], comps: ['apps'] },
        { id: 'data', name: 'Make sense of documents and data', cats: ['Microsoft 365 Apps', 'Copilot Chat'], paths: ['m365'], comps: ['apps', 'checking', 'limits'] },
        { id: 'prompts', name: 'Write better prompts and get better answers', cats: ['Copilot Chat'], paths: ['prompting'], comps: ['prompting', 'refining'] },
        { id: 'mobile', name: 'Use Copilot on the go', cats: ['Devices & Mobile'], paths: ['fundamentals'], comps: ['choosing'], max: 2.3 },
        { id: 'workflows', name: 'Build repeatable, multi-step workflows', cats: ['Microsoft 365 Apps', 'Copilot Chat', 'Agents'], paths: ['prompting', 'advanced'], comps: ['workflows'], min: 1.4 },
        { id: 'adopt', name: 'Help others get the most from Copilot', cats: ['Adoption & Learning'], paths: ['advanced'], comps: ['coaching'], min: 1.2, roles: ['lead', 'champion'] },
        { id: 'agents', name: 'Build agents and automations', cats: ['Agents', 'Studio & Extensibility'], paths: ['agents'], comps: ['agents', 'automation'], min: 1.8, tech: 0.3, roles: ['maker'] },
        { id: 'extend', name: 'Connect Copilot to our data and tools', cats: ['Studio & Extensibility', 'Agents'], paths: ['agents'], comps: ['extend'], min: 1.8, tech: 0.4, roles: ['maker'] },
        { id: 'secure', name: 'Keep Copilot secure and well managed', cats: ['Security & Admin'], paths: ['advanced', 'agents'], comps: ['limits', 'checking', 'extend'], tech: 0.5, roles: ['it', 'champion', 'lead'] }
      ],
      /* how the player describes their own use (asked last, and only if they use Copilot): it moves the maturity a little towards what they say */
      self: [
        { id: 'a', name: 'I\u2019m just getting started', level: 0.3 },
        { id: 'b', name: 'I mainly use it for simple questions or basic content', level: 1 },
        { id: 'c', name: 'I regularly use it to summarise, draft and analyse information', level: 2 },
        { id: 'd', name: 'I use it across several Microsoft 365 apps as part of my workflows', level: 2.9 },
        { id: 'e', name: 'I deliberately use it for multi-step workflows, refine my prompts and outputs, and check important results', level: 3.7 }
      ],
      selfWeight: 0.2,
      /* what the scenarios measure. `group` is how they are kept in balance (the scenarios always include writing, safe use, applying Copilot and matching a feature to a job), and `cats` points each skill at
         the categories of feature that help most with it, which is how a skill that needs work shapes the "Close the gaps" pack. */
      comps: [
        { id: 'prompting', name: 'Writing prompts', short: 'writing prompts', group: 'write', cats: { 'Copilot Chat': 1, 'Adoption & Learning': 0.5, 'Microsoft 365 Apps': 0.4 } },
        { id: 'refining', name: 'Refining answers', short: 'refining answers', group: 'write', cats: { 'Copilot Chat': 1, 'Microsoft 365 Apps': 0.6 } },
        { id: 'checking', name: 'Checking answers before you use them', short: 'checking answers', group: 'safe', cats: { 'Copilot Chat': 0.8, 'Security & Admin': 0.5, 'Adoption & Learning': 0.5 } },
        { id: 'limits', name: 'Knowing what Copilot can and can\u2019t do', short: 'knowing Copilot\u2019s limits', group: 'safe', cats: { 'Security & Admin': 0.9, 'Copilot Chat': 0.6, 'Adoption & Learning': 0.5 } },
        { id: 'apps', name: 'Copilot in everyday apps', short: 'using Copilot in everyday apps', group: 'apply', cats: { 'Microsoft 365 Apps': 1, 'Teams & Meetings': 0.9, 'Devices & Mobile': 0.3 } },
        { id: 'choosing', name: 'Choosing the right Copilot for the job', short: 'choosing the right Copilot', group: 'apply', cats: { 'Copilot Chat': 0.8, 'Microsoft 365 Apps': 0.8, 'Agents': 0.6, 'Teams & Meetings': 0.5, 'Devices & Mobile': 0.4 } },
        { id: 'workflows', name: 'Multi-step workflows', short: 'multi-step workflows', group: 'apply', cats: { 'Microsoft 365 Apps': 0.8, 'Copilot Chat': 0.8, 'Agents': 0.5, 'Teams & Meetings': 0.5 } },
        { id: 'agents', name: 'Using and building agents', short: 'using and building agents', group: 'apply', cats: { 'Agents': 1, 'Studio & Extensibility': 0.8 } },
        { id: 'extend', name: 'Extending Copilot', short: 'extending Copilot', group: 'apply', cats: { 'Studio & Extensibility': 1, 'Agents': 0.7, 'Security & Admin': 0.5 } },
        { id: 'automation', name: 'Automating work', short: 'automating work', group: 'apply', cats: { 'Agents': 0.8, 'Studio & Extensibility': 0.8, 'Microsoft 365 Apps': 0.3 } },
        { id: 'coaching', name: 'Helping others adopt Copilot', short: 'helping others adopt Copilot', group: 'apply', cats: { 'Adoption & Learning': 1, 'Copilot Chat': 0.5 } },
        { id: 'features', name: 'Matching features to tasks', short: 'matching features to tasks', group: 'match', cats: { 'Copilot Chat': 0.7, 'Microsoft 365 Apps': 0.7, 'Teams & Meetings': 0.6, 'Agents': 0.5, 'Studio & Extensibility': 0.4, 'Devices & Mobile': 0.3 } }
      ],
      /* The training pathways: one for each maturity (`level` is the id of the maturity it belongs to, so someone at Getting started follows Copilot fundamentals, someone Exploring follows Microsoft 365\n         productivity, and so on, however far through the maturity they are). `aim` is how much harder or easier than the player's maturity its pack is pitched, and `cats` how much each category of\n         feature matters on it. `lead` is the one line about it and `fit` says why it suits a player at that maturity. */
      pathways: [
        { id: 'fundamentals', name: 'Copilot fundamentals', colour: 'green', icon: 'graduation', level: 'start', aim: -0.2,
          blurb: 'Get comfortable with Copilot Chat, write clear prompts and learn how to check what it gives you.', lead: 'The essentials come first: asking well, checking what you get and knowing what Copilot can and can\u2019t do.', fit: 'It suits where you are now: new to Copilot, or still finding your feet.',
          cats: { 'Copilot Chat': 1, 'Adoption & Learning': 0.5, 'Microsoft 365 Apps': 0.5, 'Teams & Meetings': 0.4, 'Devices & Mobile': 0.4 } },
        { id: 'm365', name: 'Microsoft 365 productivity', colour: 'blue', icon: 'apps', level: 'explore', aim: 0,
          blurb: 'Use Copilot in Word, Outlook, Teams, PowerPoint and Excel to get everyday work done faster.', lead: 'Put Copilot to work in the apps you already use every day.', fit: 'It suits where you are now: you have the basics, and there is more of Microsoft 365 to put Copilot to work in.',
          cats: { 'Microsoft 365 Apps': 1, 'Teams & Meetings': 0.9, 'Copilot Chat': 0.5, 'Devices & Mobile': 0.3 } },
        { id: 'prompting', name: 'Prompting and workflows', colour: 'purple', icon: 'chat', level: 'build', aim: 0.1,
          blurb: 'Write stronger prompts, refine what you get and link steps into repeatable workflows.', lead: 'Better prompts and a habit of refining turn good results into great ones.', fit: 'It suits where you are now: you use Copilot regularly, so better prompts lift every result.',
          cats: { 'Copilot Chat': 1, 'Microsoft 365 Apps': 0.7, 'Adoption & Learning': 0.4, 'Agents': 0.2 } },
        { id: 'advanced', name: 'Advanced Copilot usage', colour: 'orange', icon: 'bolt', level: 'confident', aim: 0.3,
          blurb: 'Go deeper with research and analysis, pages and notebooks, grounded answers and checking your results with care.', lead: 'Go deeper: research and analysis, richer sources and carefully checked results.', fit: 'It suits where you are now: you are comfortable with Copilot, so the next gains are in depth and care.',
          cats: { 'Copilot Chat': 0.9, 'Agents': 0.6, 'Microsoft 365 Apps': 0.7, 'Adoption & Learning': 0.5, 'Security & Admin': 0.3, 'Studio & Extensibility': 0.3 } },
        { id: 'agents', name: 'Agents and automation', colour: 'red', icon: 'agent', level: 'advanced', aim: 0.4,
          blurb: 'Build and use agents, extend Copilot with your own data and tools, and automate repeatable work.', lead: 'Build, extend and automate: agents, connected data and safeguards that keep it dependable.', fit: 'It suits where you are now: you are ready to build on Copilot, not just use it.',
          cats: { 'Agents': 1, 'Studio & Extensibility': 1, 'Security & Admin': 0.5, 'Copilot Chat': 0.3, 'Microsoft 365 Apps': 0.2 } }
      ],
      /* Each role says how much each category of feature matters in that job (0 to 1, from data/features.json), how technical the job is (0 to 1), and which apps it lives in. */
      roles: [
        { id: 'everyday', name: 'Everyday office work', blurb: 'Writing, email, documents and meetings', pack: 'Your everyday toolkit', focus: 'everyday office work', tech: 0.05, apps: ['outlook', 'word'],
          weights: { 'Copilot Chat': 1, 'Microsoft 365 Apps': 1, 'Teams & Meetings': 0.8, 'Devices & Mobile': 0.4, 'Adoption & Learning': 0.3, 'Agents': 0.3, 'Security & Admin': 0.2, 'Studio & Extensibility': 0.1 } },
        { id: 'lead', name: 'Manager or team lead', blurb: 'Running a team, projects and meetings', pack: 'Made for team leads', focus: 'leading a team', tech: 0.15, apps: ['teams', 'outlook'],
          weights: { 'Teams & Meetings': 1, 'Copilot Chat': 0.9, 'Microsoft 365 Apps': 0.8, 'Adoption & Learning': 0.6, 'Agents': 0.5, 'Security & Admin': 0.3, 'Devices & Mobile': 0.3, 'Studio & Extensibility': 0.1 } },
        { id: 'customer', name: 'Sales, marketing or customer-facing', blurb: 'Pitches, campaigns, proposals and customer calls', pack: 'Made for customer-facing work', focus: 'customer-facing work', tech: 0.1, apps: ['outlook', 'ppt'],
          weights: { 'Copilot Chat': 1, 'Microsoft 365 Apps': 0.9, 'Teams & Meetings': 0.7, 'Agents': 0.6, 'Devices & Mobile': 0.5, 'Adoption & Learning': 0.3, 'Studio & Extensibility': 0.2, 'Security & Admin': 0.2 } },
        { id: 'data', name: 'Analyst, finance or data', blurb: 'Spreadsheets, reports and numbers', pack: 'Made for analysts', focus: 'analysis and reporting', tech: 0.25, apps: ['excel'],
          weights: { 'Microsoft 365 Apps': 1, 'Copilot Chat': 0.9, 'Agents': 0.5, 'Studio & Extensibility': 0.4, 'Security & Admin': 0.4, 'Teams & Meetings': 0.4, 'Adoption & Learning': 0.2, 'Devices & Mobile': 0.2 } },
        { id: 'it', name: 'IT, security or admin', blurb: 'Managing, securing and rolling out technology', pack: 'Made for IT and security', focus: 'IT, security and administration', tech: 0.55, apps: ['teams', 'outlook'],
          weights: { 'Security & Admin': 1, 'Agents': 0.7, 'Studio & Extensibility': 0.6, 'Adoption & Learning': 0.6, 'Copilot Chat': 0.5, 'Devices & Mobile': 0.5, 'Microsoft 365 Apps': 0.4, 'Teams & Meetings': 0.4 } },
        { id: 'maker', name: 'Developer or builder', blurb: 'Creating agents, apps and automations', pack: 'Made for builders', focus: 'building agents and solutions', tech: 0.9, apps: ['word', 'teams'],
          weights: { 'Agents': 1, 'Studio & Extensibility': 1, 'Copilot Chat': 0.5, 'Security & Admin': 0.5, 'Microsoft 365 Apps': 0.4, 'Teams & Meetings': 0.3, 'Adoption & Learning': 0.2, 'Devices & Mobile': 0.2 } },
        { id: 'champion', name: 'Adoption or training champion', blurb: 'Helping other people use Copilot well', pack: 'Made for champions', focus: 'helping others adopt Copilot', tech: 0.2, apps: ['teams', 'word', 'ppt'],
          weights: { 'Adoption & Learning': 1, 'Copilot Chat': 0.8, 'Microsoft 365 Apps': 0.7, 'Teams & Meetings': 0.6, 'Agents': 0.6, 'Security & Admin': 0.4, 'Devices & Mobile': 0.4, 'Studio & Extensibility': 0.3 } }
      ]
    },
    /* Microsoft sign-in (see the README, "Microsoft sign-in"). Everything needed is public, so it is safe to keep here.
       Leave clientId empty and the game is guest-only, exactly as before. */
    auth: {
      /* the Application (client) ID of the app you registered in Microsoft Entra ID */
      clientId: '',
      /* who may sign in: 'organizations' (work or school accounts), 'common' (those and personal Microsoft accounts),
         'consumers' (personal only), or your own tenant id / domain to let only your people in */
      tenant: 'organizations',
      /* leave empty to use https://login.microsoftonline.com/<tenant>; set it for a national cloud or a test identity provider */
      authority: '',
      /* where Microsoft sends people back to. Empty = this page's own address, and that address must be registered on the app as a "Single-page application" redirect URI */
      redirectUri: '',
      /* true = people sign in before they can play. It is a friendly gate for a team site, not security (the game runs in the browser) */
      required: false,
      /* 'short' shows "Alex R." (friendlier on a big screen); 'full' shows the whole name */
      nameStyle: 'short'
    },

    /* Optional shared leaderboard (see README). Leave endpoint empty for a device-only leaderboard. */
    leaderboard: { endpoint: '' }
  };
})();
