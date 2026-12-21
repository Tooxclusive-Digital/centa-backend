import {
  card,
  cell,
  chat,
  checks,
  facts,
  head,
  lines,
  note,
  paper,
  phone,
  right,
  scene,
  split,
  stats,
  table,
  tag,
  tagCell,
  talk,
  them,
  then,
  us,
  wrong,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/**
 * Written by Centa for people managing others for the first time in
 * Nigerian workplaces. What works comes from management research on
 * regular one-to-ones, specific feedback (situation, behaviour, impact),
 * clear goals and recognition, and the common biases in performance
 * reviews. What the law requires before dismissal is left to each
 * company’s own disciplinary policy, in the blanks.
 */
export const newManagerEssentials: CourseSource = {
  slug: 'new-manager-essentials',
  title: 'New Manager Essentials',
  category: 'Management',
  summary:
    'The first things every new manager needs: leading people who used to be your peers, setting clear goals, one-to-ones that matter, feedback that lands, delegating, dealing with slipping performance, recognition, and fair reviews with no surprises.',
  audience:
    'New and recently promoted managers, and anyone about to lead a team',
  suggestedRoles: [
    'manager',
    'supervisor',
    'team lead',
    'head of department',
    'branch manager',
    'store manager',
    'line manager',
    'project lead',
  ],
  colour: 'plum',
  addedOn: '2026-12-21',
  sample: 'NM-04',
  lessons: [
    // ----------------------------------------------------------------- NM-01
    {
      code: 'NM-01',
      title: 'From colleague to manager',
      when: 'Your first weeks in charge',
      aim: 'Understand what changes when you become the manager, handle leading former peers and friends, and start well with each person.',
      facts: [
        ['Who', 'New and recently promoted managers'],
        ['Where', 'Your team, from week one'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Questions for your first one-to-ones'],
      ],
      slides: [
        {
          title: 'Your job has changed',
          points: [
            'Until now, you were judged on **your own work**. Now you’re judged on **your team’s**.',
            'The pull is to keep doing the work you were good at. Your job now is to help five people do theirs.',
            'Your week should change: less doing, more planning, coaching, unblocking and deciding.',
          ],
          picture: paper(
            'How Chidi’s week changes from sales officer to sales manager: less selling himself, more coaching, planning and one-to-ones',
            [
              head('Chidi’s week', { tag: tag('Before and after', 'grey') }),
              table(
                ['', 'As sales officer', 'As sales manager'],
                [
                  [cell('Selling himself', { mark: 2 }), '80%', '20%'],
                  [cell('Coaching and one-to-ones', { mark: 3 }), '0%', '35%'],
                  ['Planning and deciding', '10%', '25%'],
                  ['Unblocking the team', '10%', '20%'],
                ],
              ),
              note('Judged on the team’s results now, not his own.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'Leading people who were your peers',
          points: [
            'Say it out loud, early: **“This is new for all of us. I’d like it to work well for you.”**',
            'You can stay friendly. You can’t have favourites. Everyone gets the same rules, the same chances, the same answers.',
            'Things you heard as a colleague, you now hear as a manager. Don’t repeat what was said in confidence back then.',
          ],
          careful:
            'If a close friend now reports to you, tell your own manager. It protects you both when you have to make a hard decision.',
          picture: scene(
            'Chidi talks to Kelechi, a friend and former peer, about how things will work now he’s the manager',
            [
              talk(
                us(
                  'Chidi',
                  'This is new for both of us. I want to be fair to everyone, you included.',
                  1,
                ),
                them('Kelechi', 'So no more covering for me on Fridays?'),
                us(
                  'Chidi',
                  'Same rules for everyone. But I’ll always tell you things straight.',
                  2,
                ),
                them('Kelechi', 'Fair enough.'),
              ),
            ],
          ),
        },
        {
          title: 'A first conversation with each person',
          points: [
            'In your first two weeks, have **thirty minutes with every person**, one by one.',
            'Ask, and mostly listen: **What’s going well? What gets in your way? What do you want to get better at? How do you like to get feedback?**',
            'Write down what you hear, and come back on one thing within a week.',
          ],
          tip: 'Coming back on one small thing, quickly, earns more trust than any promise.',
          picture: paper(
            'Four questions for a first one-to-one with each team member, with Ada’s answers',
            [
              head('First one-to-one: Ada', { tag: tag('Week 1', 'blue') }),
              lines(
                ['What’s going well?', 'Her customers trust her', { mark: 1 }],
                [
                  'What gets in your way?',
                  'Approvals take three days',
                  { mark: 2 },
                ],
                [
                  'What do you want to get better at?',
                  'Big accounts',
                  { mark: 2 },
                ],
                [
                  'How do you like feedback?',
                  'Straight, in private',
                  { mark: 2 },
                ],
              ),
              note('Back on approvals by Friday.', 'green', 3),
            ],
          ),
        },
        {
          title: 'What your team needs from you',
          points: [
            '**Clarity:** what good looks like, and what matters most this month.',
            '**Fairness:** the same standards and chances for everyone.',
            '**Support:** someone who removes blockers, and has their back.',
            '**Honesty:** feedback early, good and bad, so there are never surprises.',
          ],
          picture: paper(
            'The four things a team needs from its manager: clarity, fairness, support and honesty',
            [
              head('What they need from you'),
              stats(
                ['Clarity', 'What good looks like', undefined, 1],
                ['Fairness', 'Same rules', undefined, 2],
                ['Support', 'Blockers removed', undefined, 3],
                ['Honesty', 'No surprises', undefined, 4],
              ),
            ],
          ),
        },
      ],
      never: [
        'Keep doing your old job and leave the team to manage itself.',
        'Treat friends differently from everyone else.',
        'Make big changes in your first week before you’ve listened.',
      ],
      trouble: [
        [
          'Someone wanted your job and is cold with you',
          'Acknowledge it privately: “I know you wanted this role. I’d like to help you get where you want to go.”',
        ],
        [
          'A former peer ignores your instructions',
          'Talk privately and plainly about the change. If it continues, treat it as any performance issue.',
        ],
        [
          'You don’t know the answer to a team question',
          'Say so, and say when you’ll find out. Then do.',
        ],
      ],
      remember: {
        rule: 'Your work is now your team’s work.',
        turn: 'Book thirty minutes with each person in your team in the next two weeks, and ask the four questions.',
      },
      rules: [
        'New managers meet their own manager every {how_often|How often new managers meet their manager|week} for their first {weeks|For how many weeks|eight weeks}.',
      ],
      questions: [
        {
          ask: 'Chidi was the best salesperson and is now the manager. What should most of his time go on?',
          options: [
            'Helping his team sell well: coaching, planning, unblocking',
            'Selling as much as before, to set an example',
            'Checking every sale his team makes',
          ],
          why: 'He’s judged on the team’s results now. His own selling matters far less.',
          hint: 'Whose results is he responsible for now?',
        },
        {
          ask: 'A close friend now reports to you. What’s the right approach?',
          options: [
            'Stay friendly, apply the same rules, and tell your manager',
            'Keep your distance so nobody thinks you have favourites',
            'Give them a little more freedom, since you trust them',
          ],
          why: 'Friendship can continue, but fairness has to be visible, and your manager should know.',
          hint: 'What would the rest of the team need to see?',
        },
        {
          ask: 'In your first one-to-one with Ada, what should you mostly do?',
          options: [
            'Ask questions and listen',
            'Explain your plans for the team',
            'Go through her targets for the year',
          ],
          why: 'You’re learning what helps and what gets in her way. That’s how you’ll know what to change.',
          hint: 'Who should be doing most of the talking?',
        },
      ],
    },
    // ----------------------------------------------------------------- NM-02
    {
      code: 'NM-02',
      title: 'Set clear expectations',
      when: 'Agreeing goals, tasks and standards',
      aim: 'Agree goals that say what, by when and how you’ll both know, so people can manage their own work.',
      facts: [
        ['Who', 'Managers'],
        ['Where', 'One-to-ones and planning'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Goals your team can check themselves'],
      ],
      slides: [
        {
          title: '“Improve sales” isn’t a goal',
          points: [
            'Tell someone to **“improve sales”** and they can’t tell if they’re doing well until it’s too late.',
            'A clear goal says **what**, **by when**, and **how we’ll both know**.',
            '**“Bring in ₦6m of new orders from three new accounts by the end of March.”** Now they can track it every week.',
          ],
          picture: paper(
            'A vague goal, improve sales, beside a clear one with an amount, a number of new accounts and a date',
            [
              head('Ada’s goal for Q1'),
              split(
                [wrong('Vague', [note('Improve sales.')], 1)],
                [
                  right(
                    'Clear',
                    [
                      facts(
                        ['What', '₦6m of new orders'],
                        ['How', 'From 3 new accounts'],
                        ['By when', '31 March'],
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note('She can check it herself every Friday.', 'green', 3),
            ],
          ),
        },
        {
          title: 'Few goals, agreed not dictated',
          points: [
            '**Three to five goals** for a quarter. More than that, and nothing gets full attention.',
            'Draft them together: you bring what the business needs, they bring what’s realistic.',
            'Say which goal comes first if time runs out. Priorities are part of the goal.',
          ],
          picture: paper(
            'Ada’s three goals for the quarter, in order of priority, agreed with Chidi',
            [
              head('Ada, Q1 goals', { tag: tag('Agreed 6 Jan', 'green') }),
              table(
                ['', 'Goal', 'By'],
                [
                  [
                    cell('1', { mark: 3 }),
                    '₦6m new orders from 3 new accounts',
                    '31 Mar',
                  ],
                  ['2', 'Every quote sent within one day', 'Weekly'],
                  ['3', 'Train Tunde on the CRM', '28 Feb'],
                ],
              ),
              note('If time runs short, goal 1 comes first.', 'blue', 3),
              note('Drafted together in her one-to-one.', 'grey', 2),
            ],
          ),
        },
        {
          title: 'Say what good looks like',
          points: [
            'Goals cover results. Standards cover **how** the work is done: quality, speed, behaviour.',
            'Describe it in things you could see: **“Quotes go out within one working day, checked by a second person.”**',
            'Show an example of good work. People copy what they see far better than what they’re told.',
          ],
          picture: paper(
            'A standard for quotes: sent within one working day, prices checked by a second person, and a good example attached',
            [
              head('What a good quote looks like'),
              checks(
                ['Sent within one working day', true, 2],
                ['Prices checked by a second person', true, 2],
                ['Delivery date and payment terms stated', true, 2],
              ),
              note('Example: the Lekki Foods quote, attached.', 'green', 3),
              note('Results are the goal. This is the how.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'Check in, don’t check up',
          points: [
            'Agree how progress will be seen: **a five-minute look every Friday**, or a line in your one-to-one.',
            'Let them report first. Ask: **“What’s on track, what’s at risk, what do you need from me?”**',
            'Change a goal openly if the situation changes. Don’t let a dead goal sit there.',
          ],
          tip: 'If you only look at goals at the end of the year, they aren’t goals. They’re a test.',
          picture: phone(
            'Ada’s Friday update to Chidi: on track, at risk and what she needs',
            [
              head('Chidi'),
              chat(
                [
                  'them',
                  'Friday update: ₦2.1m of ₦6m so far, 1 of 3 new accounts. On track.',
                ],
                [
                  'them',
                  'At risk: the Ikeja account wants a credit check first.',
                ],
                ['them', 'Need from you: can Finance do the check by Tuesday?'],
                ['us', 'Yes, I’ll ask Ngozi today.'],
              ),
              note('She reports, he unblocks.', 'green', 2),
            ],
          ),
        },
      ],
      never: [
        'Give a goal with no date or no way to measure it.',
        'Set ten goals and call them all top priority.',
        'Wait until the review to look at goals.',
      ],
      trouble: [
        [
          'The goal is set by head office and feels unrealistic',
          'Say so with facts, then agree what you’ll do first and what support you need.',
        ],
        [
          'Some work can’t be counted',
          'Describe what good looks like and when: “Every new starter has a buddy on day one.”',
        ],
        [
          'They keep missing the goal',
          'Find out why, together, early. Lesson NM-06 covers this.',
        ],
      ],
      remember: {
        rule: 'What, by when, how we’ll both know.',
        turn: 'Take one goal you’ve given someone, and rewrite it with an amount or a standard, and a date. Agree it with them.',
      },
      rules: [
        'Goals are set every {period|How often goals are set|quarter} and kept in {where|Where goals are kept|Centa HR, under Growth}.',
      ],
      questions: [
        {
          ask: 'Which is a clear goal?',
          options: [
            '“₦6m of new orders from three new accounts by 31 March.”',
            '“Grow your sales this quarter.”',
            '“Do your best to win new customers.”',
          ],
          why: 'It says what, how much and by when, so she can track it herself.',
          hint: 'Which one could Ada check every Friday?',
        },
        {
          ask: 'How many goals should someone have for a quarter?',
          options: [
            'Three to five, with the most important first',
            'As many as the job needs, all equally important',
            'One, so they can focus completely',
          ],
          why: 'A few goals, in order, get real attention. Many goals get none.',
          hint: 'What happens when everything is top priority?',
        },
        {
          ask: 'Ada says a goal is at risk because she’s waiting on Finance. What’s your job?',
          options: [
            'Unblock it: get Finance to act',
            'Remind her the goal is hers to deliver',
            'Move the goal to next quarter',
          ],
          why: 'Removing blockers is one of the most useful things a manager does.',
          hint: 'Who can speed up Finance?',
        },
      ],
    },
    // ----------------------------------------------------------------- NM-03
    {
      code: 'NM-03',
      title: 'One-to-ones that matter',
      when: 'Every week or two, with each person',
      aim: 'Hold regular one-to-ones that are mostly about the other person: their progress, their blockers and their growth.',
      facts: [
        ['Who', 'Managers, with each team member'],
        ['Where', 'A quiet room, or a call'],
        ['Takes', '8 minutes to learn, 30 a week to do'],
        ['You’ll leave with', 'A one-to-one in four parts'],
      ],
      slides: [
        {
          title: 'Their meeting, not yours',
          points: [
            'A one-to-one is **thirty minutes, every week or two, with one person.** The same time each time.',
            '**Their agenda first.** Ask them to bring what’s on their mind. Your items come after.',
            'It isn’t a status report. Status can go in a message.',
          ],
          picture: paper(
            'Chidi’s calendar with a 30-minute one-to-one with each of his five team members, at the same time each fortnight',
            [
              head('Chidi’s one-to-ones', {
                tag: tag('Every 2 weeks', 'blue'),
              }),
              table(
                ['Who', 'When', 'Length'],
                [
                  ['Ada', 'Mon 10:00', cell('30 min', { mark: 1 })],
                  ['Kelechi', 'Mon 11:00', '30 min'],
                  ['Tunde', 'Tue 10:00', '30 min'],
                  ['Halima', 'Tue 11:00', '30 min'],
                ],
              ),
              note('Their topics first. His after.', 'green', 2),
            ],
          ),
        },
        {
          title: 'Four parts in thirty minutes',
          points: [
            '**1. How are you?** A real question. Listen for workload, stress, home.',
            '**2. Their topics.** Whatever they brought.',
            '**3. Progress and blockers.** Goals on track? What do they need from you?',
            '**4. Growth, and actions.** One thing they’re learning. Then who does what, by when.',
          ],
          picture: paper(
            'The four parts of a one-to-one with rough times: how are you, their topics, progress and blockers, growth and actions',
            [
              head('One-to-one: 30 minutes'),
              lines(
                ['How are you?', '5 min', { mark: 1 }],
                ['Their topics', '10 min', { mark: 2, strong: true }],
                ['Progress and blockers', '10 min', { mark: 3 }],
                ['Growth, then actions', '5 min', { mark: 4 }],
              ),
            ],
          ),
        },
        {
          title: 'Questions that open people up',
          points: [
            'Ask open questions: **“What’s been hardest this week?”** gets more than “Everything okay?”',
            '**“What would make your job easier?”** often finds a blocker you can remove in a day.',
            'Then stay quiet. A pause of a few seconds is where people say the important thing.',
          ],
          tip: 'If you’re talking more than a third of the time, it’s become your meeting.',
          picture: scene(
            'Chidi asks Tunde what’s been hardest this week, waits, and Tunde raises a problem he hadn’t mentioned',
            [
              talk(
                us('Chidi', 'What’s been hardest this week?', 1),
                then('A few seconds of quiet.', 3),
                them(
                  'Tunde',
                  'Honestly, the customer list is out of date. I waste an hour a day on wrong numbers.',
                ),
                us('Chidi', 'That’s useful. Let’s fix it.', 2),
              ),
            ],
          ),
        },
        {
          title: 'Notes, actions and never cancelling twice',
          points: [
            'Keep short notes for each person: **what you discussed, what you agreed, by when.**',
            'Start next time with last time’s actions, yours first.',
            'Move a one-to-one if you must, but **don’t cancel twice in a row.** People hear: you don’t matter.',
          ],
          careful:
            'One-to-one notes are about a person. Keep them private, and write nothing you wouldn’t be happy for them to read.',
          picture: paper(
            'One-to-one notes for Tunde: topics, actions for each of them with dates, and a note that the last one was moved, not cancelled',
            [
              head('Tunde, one-to-one notes', { tag: tag('Private', 'grey') }),
              table(
                ['Date', 'Discussed', 'Actions'],
                [
                  [
                    '6 Jan',
                    'Customer list out of date',
                    cell('Chidi: ask IT for a clean list, by 10 Jan', {
                      mark: 2,
                    }),
                  ],
                  [
                    '20 Jan',
                    'Wants to learn quotes',
                    cell('Tunde: shadow Ada on two quotes', { mark: 2 }),
                  ],
                ],
              ),
              note('Moved once in January. Never cancelled.', 'green', 3),
              note('Started 20 Jan with Chidi’s action: done.', 'blue', 1),
            ],
          ),
        },
      ],
      never: [
        'Spend the one-to-one going through your own list.',
        'Cancel two in a row.',
        'Use one-to-ones only when something is wrong.',
      ],
      trouble: [
        [
          'They say “nothing to discuss”',
          'Ask one open question anyway: “What would make next week easier?” Keep it short if there’s nothing.',
        ],
        [
          'You have too many people for weekly one-to-ones',
          'Make it fortnightly, or twenty minutes. Regular matters more than long.',
        ],
        [
          'They raise something personal or serious',
          'Listen, thank them, and ask what would help. Involve HR if it needs support you can’t give.',
        ],
      ],
      remember: {
        rule: 'Regular, theirs first, actions written.',
        turn: 'Put a recurring one-to-one in your calendar with each person. For the first one, ask: what’s been hardest lately?',
      },
      rules: [
        'Managers hold one-to-ones every {how_often|How often one-to-ones happen|two weeks}, and record them in {where|Where one-to-ones are recorded|Centa HR}.',
      ],
      questions: [
        {
          ask: 'Whose topics come first in a one-to-one?',
          options: [
            'The team member’s',
            'The manager’s',
            'Whichever is most urgent for the business',
          ],
          why: 'It’s their time with you. Starting with their topics is what makes it useful to them.',
          hint: 'Who is the meeting for?',
        },
        {
          ask: 'Which question is most likely to surface a real problem?',
          options: [
            '“What’s been hardest this week?”',
            '“Everything okay?”',
            '“Are you on track with your targets?”',
          ],
          why: 'An open question invites a real answer. The others are easy to answer with “yes”.',
          hint: 'Which can’t be answered with one word?',
        },
        {
          ask: 'You have to cancel your one-to-one with Halima for the second week running. What should you do?',
          options: [
            'Move it to another day this week instead',
            'Cancel it. She’ll understand you’re busy',
            'Ask her to send her update by message',
          ],
          why: 'Cancelling twice tells people they don’t matter. Moving it keeps the habit.',
          hint: 'What does a second cancellation say to her?',
        },
      ],
    },
    // ----------------------------------------------------------------- NM-04
    {
      code: 'NM-04',
      title: 'Feedback that lands',
      when: 'Something went well, or needs to change',
      aim: 'Give feedback people can use, praise and correction, with the situation, the behaviour and its impact, then agree what next.',
      facts: [
        ['Who', 'Managers, and anyone giving feedback'],
        ['Where', 'In private, soon after'],
        ['Takes', '9 minutes'],
        ['You’ll leave with', 'Situation, behaviour, impact'],
      ],
      slides: [
        {
          title: 'Situation, behaviour, impact',
          points: [
            '**Situation:** when and where. “In this morning’s meeting with Lekki Foods…”',
            '**Behaviour:** what they did, that you saw or heard. “…you interrupted Mr Adeyemi three times…”',
            '**Impact:** what happened as a result. “…and he stopped explaining what he needed.”',
            'No labels like “rude” or “lazy”. Just what happened and what it caused.',
          ],
          picture: paper(
            'Feedback in three parts for Kelechi: the situation, the behaviour seen and its impact',
            [
              head('Feedback for Kelechi'),
              lines(
                ['Situation', 'This morning, Lekki Foods meeting', { mark: 1 }],
                [
                  'Behaviour',
                  'Interrupted Mr Adeyemi three times',
                  { mark: 2 },
                ],
                ['Impact', 'He stopped explaining what he needed', { mark: 3 }],
              ),
              note('Not: “You were rude.”', 'red', 4),
            ],
          ),
        },
        {
          title: 'Then ask, and agree what next',
          points: [
            'After the impact, **ask for their view**: “How did it look from your side?” There may be something you didn’t see.',
            'Agree one thing to do differently, in their words if possible.',
            'End with confidence in them: “You know this client better than anyone. I want him to see that.”',
          ],
          picture: scene(
            'Chidi gives Kelechi feedback, asks for his view, and they agree he’ll let the client finish before replying',
            [
              talk(
                us(
                  'Chidi',
                  'In this morning’s meeting you interrupted Mr Adeyemi three times, and he stopped explaining.',
                  1,
                ),
                us('Chidi', 'How did it look from your side?', 1),
                them(
                  'Kelechi',
                  'I knew the answer already. I was trying to save time.',
                ),
                us('Chidi', 'What could you do next time?', 2),
                them('Kelechi', 'Let him finish, then answer.', 2),
                us(
                  'Chidi',
                  'Good. You know this client better than anyone.',
                  3,
                ),
              ),
            ],
          ),
        },
        {
          title: 'Praise works the same way',
          points: [
            '“Well done” is pleasant and forgettable. **Situation, behaviour, impact** makes praise useful.',
            '“In Friday’s stock count, you set up the second team without being asked, and we finished an hour early.”',
            'Give praise **far more often** than correction. People who know what they do well do more of it.',
          ],
          tip: 'Praise in front of others if they like that. Correct in private, always.',
          picture: phone(
            'Chidi praises Halima in the team group for setting up a second team at the stock count, which finished an hour early',
            [
              head('Sales team'),
              chat(
                [
                  'us',
                  'At Friday’s stock count, Halima set up a second team without being asked, and we finished an hour early. Thank you!',
                ],
                ['them', '👏👏 Well done Halima'],
                ['them', 'Thanks Chidi 🙏'],
              ),
              note('Situation, behaviour, impact, in public.', 'green', 2),
            ],
          ),
        },
        {
          title: 'Soon, private, and about one thing',
          points: [
            '**Soon:** within a day or two. Old feedback feels like an ambush.',
            '**Private:** correction is never given in front of others.',
            '**One thing:** a list of five problems at once is heard as “you’re bad at your job”.',
          ],
          careful:
            'Don’t sandwich criticism between two compliments. People learn to distrust your praise.',
          picture: paper(
            'Three rules for correcting feedback: soon, private and about one thing, with what goes wrong if you don’t',
            [
              head('Corrective feedback'),
              table(
                ['Rule', 'If you don’t'],
                [
                  [
                    cell('Within a day or two', { mark: 1 }),
                    'Feels like an ambush',
                  ],
                  [cell('In private', { mark: 2 }), 'Feels like a telling-off'],
                  [
                    cell('One thing at a time', { mark: 3 }),
                    'Feels like “you’re useless”',
                  ],
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Give feedback about someone’s character instead of what they did.',
        'Correct someone in front of colleagues or customers.',
        'Save up feedback for the annual review.',
      ],
      trouble: [
        [
          'They get defensive',
          'Stay with the facts, calmly. Ask for their view, and listen before you go on.',
        ],
        [
          'You only heard about it from someone else',
          'Say so, and ask for their side first. Don’t present second-hand news as fact.',
        ],
        [
          'They agree but nothing changes',
          'Follow up within a week on the same thing. If it continues, see lesson NM-06.',
        ],
      ],
      remember: {
        rule: 'Situation, behaviour, impact. Then ask.',
        turn: 'Give one piece of specific praise today using situation, behaviour and impact.',
      },
      questions: [
        {
          ask: 'Which piece of feedback follows situation, behaviour, impact?',
          options: [
            '“In this morning’s meeting you interrupted him three times, and he stopped explaining.”',
            '“You were very rude to Mr Adeyemi this morning.”',
            '“You need to work on your listening skills.”',
          ],
          why: 'It says when, what they did, and what it caused. No labels.',
          hint: 'Which one describes what you could have filmed?',
        },
        {
          ask: 'You’ve described what happened and its impact. What next?',
          options: [
            'Ask how it looked from their side',
            'Tell them what to do differently',
            'Write it in their file',
          ],
          why: 'They may know something you don’t, and agreeing the next step together makes it stick.',
          hint: 'Have you heard their side yet?',
        },
        {
          ask: 'You have five things you’d like Tunde to improve. What do you do?',
          options: [
            'Raise the most important one now, and the others over time',
            'Go through all five at once so he knows everything',
            'Wait for his review and cover all five then',
          ],
          why: 'One thing at a time is heard and acted on. Five at once sounds like he’s failing.',
          hint: 'How would five at once feel to Tunde?',
        },
      ],
    },
    // ----------------------------------------------------------------- NM-05
    {
      code: 'NM-05',
      title: 'Delegate well',
      when: 'You have more than you can do, or someone is ready for more',
      aim: 'Hand work over properly, with the outcome, the limits and the check-ins agreed, so it gets done and people grow.',
      facts: [
        ['Who', 'Managers and team leads'],
        ['Where', 'Wherever work is shared out'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Five things to say when you hand over'],
      ],
      slides: [
        {
          title: 'What to hand over',
          points: [
            '**Hand over:** work someone else could do well, work that would help them grow, and work that repeats.',
            '**Keep:** decisions about people’s pay or discipline, confidential matters, and anything only you are trusted with.',
            'If you’re the only one who can do something, that’s a risk, not a strength.',
          ],
          picture: paper(
            'Chidi’s list of tasks split into those to hand over and those to keep',
            [
              head('Chidi’s tasks'),
              split(
                [
                  card(
                    'Hand over',
                    [
                      checks(
                        ['Weekly sales report', true],
                        ['New starter training', true],
                        ['Small quotes under ₦500,000', true],
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  card(
                    'Keep',
                    [
                      checks(
                        ['Pay and promotions', true],
                        ['Disciplinary matters', true],
                        ['Big-account pricing', true],
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note(
                'Only Chidi can do quotes today. That’s a risk.',
                'amber',
                3,
              ),
            ],
          ),
        },
        {
          title: 'Five things to say when you hand over',
          points: [
            '**1. The outcome:** what done looks like, not every step.',
            '**2. Why it matters,** and who it’s for. **3. By when.**',
            '**4. The limits:** money, decisions, who they can involve. **5. When you’ll check in.**',
            'Then ask: “What questions do you have? What do you need from me?”',
          ],
          picture: scene(
            'Chidi hands the weekly sales report to Ada with the outcome, why, when, limits and check-ins',
            [
              talk(
                us(
                  'Chidi',
                  'From next week, you’ll do the weekly sales report.',
                  1,
                ),
                us(
                  'Chidi',
                  'It goes to Mrs Bello every Monday by 10, to plan the week.',
                  2,
                ),
                us(
                  'Chidi',
                  'You can ask Ngozi for figures. Anything odd, tell me before it goes out.',
                  3,
                ),
                us(
                  'Chidi',
                  'I’ll check the first two with you on Friday afternoon.',
                  3,
                ),
                them('Ada', 'Can I see last month’s as an example?', 4),
              ),
            ],
          ),
        },
        {
          title: 'Don’t take it back',
          points: [
            'The first few times, it will be slower and not quite how you’d do it. **That’s the cost of growing someone.**',
            'Coach, don’t redo. Ask: “What would make this better?” before you say anything.',
            'If you take it back at the first mistake, they learn not to try.',
          ],
          careful:
            'If it really is going wrong, step in early with support, not at the deadline with a takeover.',
          picture: scene(
            'Ada’s first report has a small mistake. Chidi asks what would make it better instead of rewriting it himself.',
            [
              split(
                [
                  wrong(
                    'Takes it back',
                    [talk(us('Chidi', 'Leave it, I’ll redo it myself.'))],
                    3,
                  ),
                ],
                [
                  right(
                    'Coaches',
                    [
                      talk(
                        us(
                          'Chidi',
                          'Good first go. What would make it clearer for Mrs Bello?',
                          2,
                        ),
                        them('Ada', 'Maybe the headline first?'),
                      ),
                    ],
                    1,
                  ),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Hand over the credit too',
          points: [
            'When the work goes well, **say whose work it was**, in front of the people who matter.',
            'When it goes wrong, take responsibility upwards, then sort it out with them privately.',
            'People take on more for managers who share the credit.',
          ],
          picture: phone(
            'Chidi forwards the weekly report to Mrs Bello saying Ada prepared it',
            [
              head('Mrs Bello'),
              chat(
                [
                  'us',
                  'Good morning ma. This week’s sales report is attached. Ada prepared it, and spotted the Ikeja drop early.',
                ],
                ['them', 'Very clear. Thank you, Ada.'],
              ),
              note('Credit given where the work was done.', 'green', 1),
            ],
          ),
        },
      ],
      never: [
        'Hand over a task without saying what done looks like.',
        'Delegate only the work nobody wants.',
        'Take credit for work your team did.',
      ],
      trouble: [
        [
          'They say they’re too busy',
          'Look at their work together and decide what moves or stops. Don’t just add.',
        ],
        [
          'They keep coming back with every small question',
          'Ask “What do you think?” first. Widen their limits as they show good judgement.',
        ],
        [
          'It was done badly and it mattered',
          'Own it upwards. Then go through it with them: what happened, what they’d do next time.',
        ],
      ],
      remember: {
        rule: 'Outcome, why, when, limits, check-ins.',
        turn: 'Pick one task only you do today. Hand it to someone this week, using the five things.',
      },
      questions: [
        {
          ask: 'What should you describe when you hand over a task?',
          options: [
            'What done looks like, by when, the limits, and when you’ll check in',
            'Every step, exactly as you would do it',
            'Just the deadline, so they can work it out',
          ],
          why: 'Clear outcome and limits let them do it their way, safely.',
          hint: 'What do they need to know to work without you?',
        },
        {
          ask: 'Ada’s first report has a mistake. What’s the best response?',
          options: [
            'Ask her what would make it better, and help her fix it',
            'Redo it yourself so it goes out right',
            'Hand the task to someone more experienced',
          ],
          why: 'Coaching the first few tries is how she learns. Taking it back teaches her not to try.',
          hint: 'What does she learn if you redo it?',
        },
        {
          ask: 'Ada’s report impressed the MD. What should you do?',
          options: [
            'Tell the MD that Ada prepared it',
            'Accept the thanks. You’re responsible for the team',
            'Thank Ada privately later',
          ],
          why: 'Sharing credit publicly builds trust, and makes people want to take on more.',
          hint: 'Whose work was it?',
        },
      ],
    },
    // ----------------------------------------------------------------- NM-06
    {
      code: 'NM-06',
      title: 'When performance slips',
      when: 'Work isn’t meeting the standard, and it isn’t a one-off',
      aim: 'Act early and fairly: find the cause, agree a plan with support, keep a record, and know when it becomes a formal matter.',
      facts: [
        ['Who', 'Managers'],
        ['Where', 'In private, with HR when needed'],
        ['Takes', '10 minutes'],
        ['You’ll leave with', 'A fair plan in four steps'],
      ],
      before: [
        'You’ve given clear expectations (NM-02) and feedback (NM-04) on this already.',
        'You know where your company’s performance and disciplinary policy is.',
      ],
      beforeNote: {
        title: 'Early is kinder',
        text: 'Most performance problems are fixable when they’re small. Waiting until the review makes them bigger, and unfair.',
      },
      slides: [
        {
          title: 'Talk early, with the facts',
          points: [
            'Don’t wait for the review. When you see a pattern, **talk within a week**.',
            'Bring facts, not impressions: **“Four of your last ten quotes went out after two days. Our standard is one.”**',
            'Say plainly that this is a concern, and that you want to help fix it.',
          ],
          picture: paper(
            'Tunde’s quotes over four weeks against the one-day standard, showing four late ones, the facts Chidi brings to the talk',
            [
              head('Tunde’s quotes', { tag: tag('Last 4 weeks', 'grey') }),
              table(
                ['Quote', 'Asked', 'Sent', 'Within 1 day?'],
                [
                  ['Q-301', '2 Dec', '3 Dec', tagCell('Yes', 'green')],
                  ['Q-305', '4 Dec', '7 Dec', tagCell('No', 'red', 2)],
                  ['Q-309', '9 Dec', '12 Dec', tagCell('No', 'red', 2)],
                  ['Q-312', '11 Dec', '12 Dec', tagCell('Yes', 'green')],
                ],
              ),
              note('4 of 10 late. Standard: one working day.', 'amber', 1),
            ],
          ),
        },
        {
          title: 'Find the cause: can’t, won’t, or blocked?',
          points: [
            '**Can’t:** they don’t know how, or lack a skill. The answer is training and practice.',
            '**Blocked:** something in the way: prices not ready, a broken system, too much work. The answer is removing it.',
            '**Won’t:** they can and aren’t blocked, but choose not to. The answer is a clear conversation about consequences.',
            'Ask before you decide which: **“What’s making this hard?”**',
          ],
          picture: scene(
            'Chidi asks Tunde what’s making quotes hard, and learns he waits days for prices from the warehouse',
            [
              talk(
                us(
                  'Chidi',
                  'Four of your last ten quotes were late. What’s making it hard?',
                  4,
                ),
                them(
                  'Tunde',
                  'I wait for the warehouse to confirm prices. Sometimes three days.',
                ),
                us(
                  'Chidi',
                  'So you’re blocked, not slow. Let’s fix the prices first.',
                  2,
                ),
              ),
              note('Blocked: the fix is the price list, not Tunde.', 'blue', 2),
            ],
          ),
        },
        {
          title: 'Agree a plan, with support and dates',
          points: [
            'Write down: **the standard, the gap, what they’ll do, what you’ll do, and when you’ll review.**',
            'Make the support real: training, a buddy, a fixed blocker, more frequent check-ins.',
            'Give a fair time to improve, usually a few weeks, and review on the date you said.',
          ],
          picture: paper(
            'An improvement plan for Tunde: the standard, the gap, his actions, Chidi’s actions and a review date',
            [
              head('Plan: Tunde, quotes', {
                tag: tag('Agreed 16 Dec', 'green'),
              }),
              facts(
                ['Standard', 'Quotes sent within 1 working day', 1],
                ['Gap', '4 of last 10 late', 1],
                [
                  'Tunde will',
                  'Send by end of next day, using the price list',
                  1,
                ],
                ['Chidi will', 'Get a weekly price list from the warehouse', 2],
                ['Review', '13 January', 3],
              ),
            ],
          ),
        },
        {
          title: 'Keep a record, and know when it’s formal',
          points: [
            'After each talk, a short note: **date, what was discussed, what was agreed.** Share it with them.',
            'If there’s no improvement after real support, or it’s misconduct, **talk to HR before anything formal.**',
            'Formal steps follow your company’s policy, and always give the person the chance to respond.',
          ],
          careful:
            'Never threaten dismissal in an informal chat, or decide on a sanction alone. Speak to HR first.',
          picture: paper(
            'A record of three informal talks with dates and outcomes, then a note to speak to HR before any formal step',
            [
              head('Record: Tunde', { tag: tag('Shared with him', 'blue') }),
              table(
                ['Date', 'Discussed', 'Agreed'],
                [
                  [
                    '2 Dec',
                    'Late quotes, first mention',
                    'Watch next two weeks',
                  ],
                  [
                    '16 Dec',
                    cell('Cause: waiting on prices', { mark: 1 }),
                    'Plan agreed, review 13 Jan',
                  ],
                  [
                    '13 Jan',
                    'Review',
                    cell('9 of 10 on time. Closed.', { mark: 1 }),
                  ],
                ],
              ),
              note('No improvement? HR before anything formal.', 'amber', 2),
            ],
          ),
        },
      ],
      never: [
        'Wait until the annual review to raise a problem you saw months ago.',
        'Decide it’s attitude before you’ve asked about blockers.',
        'Start a formal process without HR.',
      ],
      trouble: [
        [
          'They say the standard is unfair',
          'Listen. If others meet it with the same tools, explain that. If not, it may be the standard that needs work.',
        ],
        [
          'Something at home is behind it',
          'Show care, and talk to HR about support. Adjust the plan’s timing if needed.',
        ],
        [
          'It improves, then slips again',
          'Raise it early again, with the record. Patterns over time matter.',
        ],
      ],
      remember: {
        rule: 'Early, facts, cause, plan, record.',
        turn: 'If something has worried you about someone’s work for more than two weeks, plan the conversation for this week.',
      },
      rules: [
        'Our performance and disciplinary policy is {where|Where the policy is kept|in Centa HR, under Documents}.',
        'Before any formal step, managers speak to {hr|Who managers speak to first|the HR manager}.',
      ],
      questions: [
        {
          ask: 'You’ve noticed Tunde’s quotes are often late. When should you raise it?',
          options: [
            'Now, with the facts, in a private conversation',
            'At his review, so it’s all in one place',
            'After it happens a few more times, to be sure',
          ],
          why: 'Early is kinder and fairer. Small problems are easier to fix.',
          hint: 'What happens to the problem while you wait?',
        },
        {
          ask: 'Tunde’s quotes are late because the warehouse takes days to confirm prices. What is it?',
          options: [
            'Blocked: remove what’s in the way',
            'Can’t: he needs more training',
            'Won’t: he needs a warning',
          ],
          why: 'He can do it and wants to. Something outside him is in the way.',
          hint: 'Would training fix the warehouse?',
        },
        {
          ask: 'Real support has been given and nothing has improved. What next?',
          options: [
            'Talk to HR before any formal step',
            'Tell him in your next chat that his job is at risk',
            'Move him to another team without telling HR',
          ],
          why: 'Formal steps must follow policy and be fair. HR makes sure they are.',
          hint: 'Who should be involved before anything formal?',
        },
      ],
    },
    // ----------------------------------------------------------------- NM-07
    {
      code: 'NM-07',
      title: 'Recognition and motivation',
      when: 'Every week',
      aim: 'Keep people motivated with specific, fair recognition, and by giving them progress, purpose and some say in how they work.',
      facts: [
        ['Who', 'Managers'],
        ['Where', 'Day to day, in public and private'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A weekly recognition habit'],
      ],
      slides: [
        {
          title: 'Recognition costs little and matters a lot',
          points: [
            'People who feel their work is noticed **stay longer and try harder**. It’s one of the cheapest things a manager can do.',
            'Make it **specific** (what they did and why it mattered) and **timely** (this week, not at year end).',
            'Spread it fairly. The quiet people doing steady, reliable work need noticing too.',
          ],
          picture: paper(
            'Chidi’s notes on recognition this month: who he’s thanked and for what, showing two quiet team members not yet thanked',
            [
              head('Thanked this month'),
              table(
                ['Who', 'For', 'When'],
                [
                  ['Ada', 'Spotting the Ikeja drop early', '3 Dec'],
                  ['Halima', 'Second team at the stock count', '9 Dec'],
                  [cell('Tunde', { mark: 3 }), cell('—', { red: true }), '—'],
                  [cell('Kelechi', { mark: 3 }), cell('—', { red: true }), '—'],
                ],
              ),
              note('Specific and soon.', 'green', 2),
            ],
          ),
        },
        {
          title: 'Public or private? Ask',
          points: [
            'Some people love being thanked in front of the team. Some find it embarrassing.',
            'You asked in your first one-to-one how they like feedback. **Use what they told you.**',
            'A shoutout in the company feed, a line in the team group, or a word in private: all count.',
          ],
          picture: phone(
            'A shoutout in the company feed thanking Tunde for cleaning up the customer list, which saved the team an hour a day',
            [
              head('Feed'),
              chat(
                [
                  'us',
                  '🙌 Shoutout to Tunde for cleaning up the customer list. The team is saving about an hour a day on calls.',
                ],
                ['them', 'Great work Tunde 👏'],
              ),
              note('He said he’s happy to be thanked in public.', 'blue', 2),
            ],
          ),
        },
        {
          title: 'What keeps people going',
          points: [
            '**Progress:** seeing their work move forward. Show them the numbers, and the customers they helped.',
            '**Purpose:** knowing why it matters. Link their work to the business and to real people.',
            '**Some say:** a voice in how the work is done. Ask before deciding things that affect them.',
            '**Growth:** something new to learn. A stretch task, a course, a chance to lead.',
          ],
          picture: paper(
            'Four things that keep people motivated: progress, purpose, some say and growth, with an example of each from Chidi’s team',
            [
              head('What keeps people going'),
              lines(
                [
                  'Progress',
                  'Ada sees her new accounts each Friday',
                  { mark: 1 },
                ],
                [
                  'Purpose',
                  'Tunde hears Lekki Foods reordered because of him',
                  { mark: 2 },
                ],
                ['Some say', 'Team chose the new rota pattern', { mark: 3 }],
                ['Growth', 'Halima leads the next stock count', { mark: 4 }],
              ),
            ],
          ),
        },
        {
          title: 'Fairness is part of motivation',
          points: [
            'Nothing kills motivation faster than seeing others get treated better for the same work.',
            '**Overtime, leave, good shifts, training, and the interesting work**: share them by clear rules, not by who you like.',
            'If you can’t say why one person got something and another didn’t, that’s a sign to look again.',
          ],
          careful:
            'Be careful with favouritism you don’t notice: the person you chat with most is not always the person doing the most.',
          picture: paper(
            'Who got the stretch tasks this quarter, showing two people getting most of them, and Chidi’s plan to share them out',
            [
              head('Stretch tasks, Q4'),
              table(
                ['Who', 'Stretch tasks'],
                [
                  ['Ada', cell('4', { mark: 1 })],
                  ['Kelechi', cell('3', { mark: 1 })],
                  ['Halima', '1'],
                  ['Tunde', '0'],
                ],
              ),
              note('Q1: rotate. Everyone gets one.', 'green', 2),
            ],
          ),
        },
      ],
      never: [
        'Wait for the annual review to say thank you.',
        'Only notice the people who are loudest about their work.',
        'Hand out good shifts, leave or training by who you get on with.',
      ],
      trouble: [
        [
          'There’s no money for rewards',
          'Specific thanks, interesting work and a say in decisions cost nothing and matter more.',
        ],
        [
          'Someone’s upset that a colleague was praised',
          'Listen. Then notice their contribution too, specifically, and soon.',
        ],
        [
          'Morale is low across the team',
          'Ask them in one-to-ones what’s behind it. Fix one thing they name, and tell them you did.',
        ],
      ],
      remember: {
        rule: 'Specific thanks, often, for everyone.',
        turn: 'Thank one person this week who doesn’t usually get noticed, with what they did and why it mattered.',
      },
      questions: [
        {
          ask: 'Which recognition will mean the most?',
          options: [
            '“Cleaning up the customer list saved us an hour a day. Thank you.”',
            '“Thanks for all your hard work this year.”',
            '“You’re a star, keep it up!”',
          ],
          why: 'It says what they did and why it mattered, so it feels real and shows what to keep doing.',
          hint: 'Which one shows you noticed something specific?',
        },
        {
          ask: 'Halima doesn’t like being singled out in public. How should you thank her?',
          options: [
            'In private, specifically',
            'In the team group, so everyone sees',
            'Not at all, to avoid embarrassing her',
          ],
          why: 'Recognition should suit the person. Private thanks still counts.',
          hint: 'What did she tell you about how she likes feedback?',
        },
        {
          ask: 'Two people got most of the stretch tasks this quarter. What do you do?',
          options: [
            'Share them out by clear rules from now on',
            'Keep giving them to the two who do them best',
            'Ask the other two to volunteer more often',
          ],
          why: 'Growth chances shared fairly keep everyone motivated, and grow the whole team.',
          hint: 'How might the other two feel?',
        },
      ],
    },
    // ----------------------------------------------------------------- NM-08
    {
      code: 'NM-08',
      title: 'Fair reviews, no surprises',
      when: 'Mid-year and end-of-year reviews',
      aim: 'Prepare and hold reviews that are fair, based on evidence from the whole period, free of common biases, and with nothing the person hasn’t heard before.',
      facts: [
        ['Who', 'Managers who review others'],
        ['Where', 'A private meeting, with notes'],
        ['Takes', '10 minutes'],
        ['You’ll leave with', 'A review prepared from evidence'],
      ],
      slides: [
        {
          title: 'Nothing in the review should be a surprise',
          points: [
            'If someone first hears about a problem in their review, **the manager has failed, not them.**',
            'Everything in the review should already have come up in one-to-ones and feedback during the year.',
            'The review sums up the period and plans the next one. It isn’t where news is broken.',
          ],
          picture: paper(
            'Tunde’s year: feedback given in one-to-ones through the year, all of which appears again in his review, with nothing new',
            [
              head('Tunde’s year'),
              table(
                ['When', 'Raised in', 'In review?'],
                [
                  [
                    'Mar',
                    'One-to-one: great with new customers',
                    tagCell('Yes', 'green'),
                  ],
                  ['Jul', 'Feedback: quotes too slow', tagCell('Yes', 'green')],
                  [
                    'Dec',
                    'Plan closed: quotes on time',
                    tagCell('Yes', 'green'),
                  ],
                ],
              ),
              note('Nothing in the review he hasn’t heard.', 'green', 1),
            ],
          ),
        },
        {
          title: 'Prepare from evidence, the whole year',
          points: [
            'Go back through **goals, one-to-one notes, feedback and results** for the whole period.',
            'For each goal: met, partly met, or not met, with the evidence.',
            'Ask them to prepare too: **what went well, what was hard, what they want next.** Read theirs before you finalise yours.',
          ],
          picture: paper(
            'Ada’s goals for the year with evidence for each, met or partly met, from goals and one-to-one notes',
            [
              head('Ada, year review', { tag: tag('Draft', 'amber') }),
              table(
                ['Goal', 'Result', 'Evidence'],
                [
                  [
                    '₦24m new orders',
                    tagCell('Met', 'green', 1),
                    '₦26.4m, CRM',
                  ],
                  [
                    'Quotes within 1 day',
                    tagCell('Partly', 'amber', 2),
                    '86%, quote log',
                  ],
                  [
                    'Train Tunde on CRM',
                    tagCell('Met', 'green'),
                    'One-to-one notes, Mar',
                  ],
                ],
              ),
              note('Ada’s own review read first.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'Watch for the common biases',
          points: [
            '**Recency:** judging the year on the last month. Use notes from the whole year.',
            '**Halo:** one great quality colours everything. Rate each goal on its own evidence.',
            '**Similar to me:** rating people like you higher. Ask: would I rate this the same for anyone?',
            '**Central tendency:** giving everyone the middle rating to avoid hard talks.',
          ],
          tip: 'Compare your ratings across the team before the meetings. If they’re all the same, look again.',
          picture: paper(
            'Four review biases with a short check for each: recency, halo, similar to me and central tendency',
            [
              head('Before you rate'),
              table(
                ['Bias', 'Check'],
                [
                  [cell('Recency', { mark: 1 }), 'Notes from all 12 months?'],
                  [cell('Halo', { mark: 2 }), 'Each goal rated on its own?'],
                  [
                    cell('Similar to me', { mark: 3 }),
                    'Same rating for anyone with this evidence?',
                  ],
                  [
                    cell('Central tendency', { mark: 4 }),
                    'Has everyone got “meets”?',
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'The conversation itself',
          points: [
            'Start with **their view**: “How do you feel the year went?” Then yours, goal by goal, with the evidence.',
            'Be clear about the rating and why. Vague reviews feel safe and help nobody.',
            'Spend **at least half the time on the future**: goals, growth and the support you’ll give.',
            'Write it up and share it with them. Let them add their comments.',
          ],
          picture: paper(
            'A review meeting plan: their view, goal by goal with evidence, the rating and why, then half the time on next year',
            [
              head('Review meeting: Ada, 60 minutes'),
              lines(
                ['Her view of the year', '10 min', { mark: 1 }],
                ['Goal by goal, with evidence', '15 min', { mark: 1 }],
                ['Rating, and why', '5 min', { mark: 2, strong: true }],
                [
                  'Next year: goals, growth, support',
                  '30 min',
                  { mark: 3, strong: true },
                ],
              ),
              note('Written up, shared, her comments added.', 'green', 4),
            ],
          ),
        },
      ],
      never: [
        'Raise a problem for the first time in a review.',
        'Rate the year on the last few weeks.',
        'Write a review the person never sees.',
      ],
      trouble: [
        [
          'They disagree with the rating',
          'Listen and look at their evidence. Change it if they’re right; if not, explain, and record their comments.',
        ],
        [
          'You took over the team mid-year',
          'Ask their previous manager for notes, and say which part of the year you can speak for.',
        ],
        [
          'You don’t have notes from the year',
          'Use what evidence exists, be honest about the gaps, and keep notes from now on.',
        ],
      ],
      remember: {
        rule: 'Evidence from the year. No surprises.',
        turn: 'Open your notes for one team member and check: is there anything you’d raise in a review that they haven’t heard yet?',
      },
      rules: [
        'Reviews happen in {when|When reviews happen|June and December}, in {where|Where reviews are done|Centa HR, under Growth}.',
        'Ratings are checked by {who|Who checks ratings across teams|the department head and HR} before they are shared.',
      ],
      questions: [
        {
          ask: 'In Tunde’s review you want to raise slow quotes, which you’ve never mentioned. What should you do?',
          options: [
            'Raise it now in a one-to-one, not first in the review',
            'Put it in the review. That’s what reviews are for',
            'Leave it out to keep the review positive',
          ],
          why: 'A review shouldn’t contain surprises. Raise it now, give him a chance to improve.',
          hint: 'Has Tunde had a fair chance to fix it?',
        },
        {
          ask: 'Ada had a brilliant December but a weak first half. How should you rate the year?',
          options: [
            'On evidence from the whole year',
            'Mostly on December, since that’s her current level',
            'Mostly on the first half, since it was longer',
          ],
          why: 'Rating on the last few weeks is recency bias. The review covers the whole period.',
          hint: 'Which bias is about the most recent weeks?',
        },
        {
          ask: 'How much of the review meeting should be about the future?',
          options: [
            'At least half',
            'A few minutes at the end',
            'None. The future is for the goal-setting meeting',
          ],
          why: 'The review’s most useful part is agreeing goals, growth and support for what comes next.',
          hint: 'What can still be changed?',
        },
      ],
    },
  ],
};
