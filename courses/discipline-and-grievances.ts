import {
  card,
  cell,
  checks,
  head,
  lines,
  note,
  paper,
  phone,
  right,
  scene,
  split,
  table,
  tagCell,
  talk,
  them,
  us,
  wrong,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/**
 * Written by Centa for managers and HR. The law: the Constitution,
 * s.254C (the National Industrial Court decides unfair dismissal and
 * applies international best practice, which it reads as a valid reason
 * and a fair hearing before dismissal for misconduct) and s.35 (personal
 * liberty: nobody may be held against their will); the Labour Act, s.11
 * (minimum notice: one day up to three months’ service, one week up to
 * two years, two weeks up to five years, one month after that; pay in lieu
 * allowed) and s.5 (no fines from wages; deductions no more than a third
 * of a month’s wages). The Labour Act protects “workers”; for others, the
 * contract governs, and the court still looks for fairness. Warnings,
 * queries and hearings follow common Nigerian practice and the ILO’s
 * standards, not a single statute.
 */
export const disciplineAndGrievances: CourseSource = {
  slug: 'discipline-and-grievances',
  title: 'Discipline and Grievances',
  category: 'Management',
  summary:
    'How to deal with misconduct and complaints fairly and within the law: why process matters, starting informally, investigating, the query and hearing, deciding the outcome, dismissal and notice, appeals, and handling grievances staff raise.',
  audience: 'Managers, supervisors and HR',
  suggestedRoles: ['manager', 'supervisor', 'store manager', 'hr', 'owner'],
  colour: 'clay',
  addedOn: '2026-12-21',
  sample: 'DG-04',
  lessons: [
    // ----------------------------------------------------------------- DG-01
    {
      code: 'DG-01',
      title: 'Why a fair process matters',
      when: 'Before you ever need it',
      aim: 'Understand what the law and the National Industrial Court expect, and why a fair process protects everyone.',
      facts: [
        ['Who', 'Managers and HR'],
        ['Where', 'Anywhere you manage people'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The four things a fair process needs'],
      ],
      slides: [
        {
          title: 'What the court looks for',
          points: [
            'The **National Industrial Court** decides employment disputes, including unfair dismissal (Constitution, s.254C).',
            'It applies **international best practice**: a **valid reason**, and a chance for the person to **answer** before they’re dismissed for misconduct.',
            'Employers who skip this can be ordered to pay damages, or even to reinstate the person.',
          ],
          picture: paper(
            'What the National Industrial Court looks for: a valid reason, a fair hearing, and what it can order if they’re missing',
            [
              head('National Industrial Court'),
              checks(
                ['A valid reason', true, 2],
                ['A chance to answer first', true, 2],
              ),
              note(
                'Missing? It can award damages or order reinstatement.',
                'red',
                3,
              ),
              note('Constitution, s.254C', 'grey', 1),
            ],
          ),
        },
        {
          title: 'Four things every case needs',
          points: [
            '**Facts**: find out what actually happened before deciding anything.',
            '**A fair hearing**: tell the person what’s alleged, and let them answer.',
            '**Consistency**: treat similar cases the same way.',
            '**A record**: write down each step, so you can show it was fair.',
          ],
          picture: paper(
            'The four things every case needs: facts, a fair hearing, consistency and a written record',
            [
              head('A fair process'),
              lines(
                ['Facts', 'Before any decision', { mark: 1 }],
                ['Fair hearing', 'Tell them, let them answer', { mark: 2 }],
                ['Consistency', 'Same case, same outcome', { mark: 3 }],
                ['Record', 'Every step, in writing', { mark: 4 }],
              ),
            ],
          ),
        },
        {
          title: 'Things you must never do',
          points: [
            '**Never hold someone against their will**, lock them in, or take their phone. Personal liberty is protected (Constitution, s.35). If it’s a crime, call the police.',
            '**Never shame anyone in public**: no parading, no photos in group chats.',
            '**Never fine staff from their wages.** The Labour Act bans fines (s.5).',
          ],
          careful:
            'Detaining or publicly shaming a suspect can lead to criminal charges and damages, even if they did steal.',
          picture: paper(
            'Never: detaining someone, posting their photo, or fining them from wages; instead call the police and follow the process',
            [
              split(
                [
                  wrong('Never', [
                    lines(
                      ['Lock them in the store', undefined, { mark: 1 }],
                      ['Post their photo in the group', undefined, { mark: 2 }],
                      ['Fine them ₦10,000', undefined, { mark: 3 }],
                    ),
                  ]),
                ],
                [
                  right('Instead', [
                    lines(
                      ['Call the police if it’s a crime'],
                      ['Follow the process'],
                      ['Keep it private'],
                    ),
                  ]),
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Dismiss on the spot without hearing the person out.',
        'Detain, search by force, or publicly shame anyone.',
      ],
      trouble: [
        [
          'You think someone has stolen',
          'Secure the evidence, call the police if it’s a crime, and start an investigation.',
        ],
        [
          'The owner wants them “out today”',
          'Explain the risk, and suspend on full pay while you investigate instead.',
        ],
      ],
      rules: [
        'Disciplinary cases are handled by {who|Who handles discipline|the store manager with HR}, using the {policy|Our disciplinary policy|staff handbook, section 7}.',
      ],
      remember: {
        rule: 'Facts, a hearing, then a decision.',
        turn: 'Find your company’s disciplinary policy. Read it, and note who you must involve.',
      },
      questions: [
        {
          ask: 'A cashier is suspected of taking money. The owner wants to lock her in the office until she confesses. What do you do?',
          options: [
            'Refuse: never detain anyone. Call the police and investigate',
            'Lock her in, but only for an hour',
            'Take her phone so she can’t call anyone',
          ],
          why: 'Holding someone against their will breaks the Constitution, s.35, whatever they’ve done. The police deal with crimes.',
          hint: 'Can you hold someone against their will?',
        },
        {
          ask: 'What does the National Industrial Court expect before a dismissal for misconduct?',
          options: [
            'A valid reason, and a chance for the person to answer',
            'Only a letter saying they’re dismissed',
            'Nothing, if the contract allows dismissal',
          ],
          why: 'The court applies international best practice: a valid reason and a fair hearing.',
          hint: 'What would be fair?',
        },
      ],
    },
    // ----------------------------------------------------------------- DG-02
    {
      code: 'DG-02',
      title: 'Start informally',
      when: 'When something first goes wrong',
      aim: 'Solve most problems with a quiet, clear conversation, and know when it needs to become formal.',
      facts: [
        ['Who', 'Managers and supervisors'],
        ['Where', 'A private conversation'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'When to talk, and when to go formal'],
      ],
      slides: [
        {
          title: 'A quiet word first',
          points: [
            'Most problems, like **lateness or a sloppy task**, are fixed with a private, honest chat.',
            'Say **what you saw**, why it matters, and what needs to change.',
            'Ask if anything is going on. There may be a reason you can help with.',
          ],
          picture: scene(
            'Tunde raises lateness privately, says why it matters, and asks if something is wrong',
            [
              talk(
                us(
                  'Tunde',
                  'You’ve been 20 minutes late three times this week.',
                  1,
                ),
                us(
                  'Tunde',
                  'When you’re late, Amaka opens alone and the queue builds.',
                  2,
                ),
                us('Tunde', 'Is something going on?', 3),
                them('Kunle', 'My bus route changed. I’ll leave earlier.'),
                us('Tunde', 'Thanks. Let’s see on time from Monday.', 2),
              ),
            ],
          ),
        },
        {
          title: 'Misconduct or capability?',
          points: [
            '**Misconduct** is about choice: lateness, rudeness, breaking rules, dishonesty.',
            '**Capability** is about ability: they’re trying but can’t yet do the job. That needs support and training, not punishment.',
            'Get this right first. Treating a capability problem as misconduct is unfair.',
          ],
          picture: paper(
            'Misconduct (choices) next to capability (ability), and how each is handled',
            [
              split(
                [
                  card(
                    'Misconduct',
                    [
                      lines(
                        ['Late, rude, breaks rules'],
                        ['Handled by', 'Discipline'],
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  card(
                    'Capability',
                    [
                      lines(
                        ['Trying, but can’t yet'],
                        ['Handled by', 'Training, support'],
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note('Decide which it is first.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'When to go formal',
          points: [
            'The informal chat **didn’t work**: the same problem keeps happening.',
            'It’s **serious**: theft, fraud, violence, harassment, a safety breach, or serious rudeness to a customer.',
            'Keep a short **note** of informal chats: the date, what was said and agreed.',
          ],
          picture: paper(
            'A short note of an informal chat, and when a problem moves to the formal process',
            [
              head('Note: informal chat'),
              lines(
                ['Date', '15 January'],
                ['Kunle', 'Late 3 times'],
                ['Agreed', 'On time from Monday', { mark: 3 }],
              ),
              card('Go formal if', [
                checks(
                  ['It keeps happening', true, 1],
                  ['Theft, violence or harassment', true, 2],
                ),
              ]),
            ],
          ),
        },
      ],
      never: [
        'Raise a problem for the first time in a formal letter.',
        'Discipline someone who is genuinely trying but hasn’t been trained.',
      ],
      trouble: [
        [
          'They get upset in the chat',
          'Pause, let them calm down, and come back to what needs to change.',
        ],
        [
          'There’s a personal reason, such as illness',
          'Talk to HR about support, such as changed hours, before anything else.',
        ],
      ],
      remember: {
        rule: 'Talk first. Write it down.',
        turn: 'Is there a small problem in your team you’ve been avoiding? Have the quiet word this week.',
      },
      questions: [
        {
          ask: 'A new cashier keeps making mistakes with change but is clearly trying. What’s this?',
          options: [
            'A capability issue: train and support them',
            'Misconduct: start a disciplinary',
            'Gross misconduct: dismiss them',
          ],
          why: 'They’re trying but can’t yet do it. That needs training and support, not punishment.',
          hint: 'Is it a choice, or ability?',
        },
        {
          ask: 'Which should go straight to the formal process?',
          options: [
            'A cashier taking money from the till',
            'Being 5 minutes late once',
            'Forgetting to restock one shelf',
          ],
          why: 'Serious matters like theft go formal. Small one-off slips are for a quiet word.',
          hint: 'How serious is it?',
        },
      ],
    },
    // ----------------------------------------------------------------- DG-03
    {
      code: 'DG-03',
      title: 'Investigate before you decide',
      when: 'As soon as a formal problem comes up',
      aim: 'Find out what really happened, keep the evidence, and keep an open mind.',
      facts: [
        ['Who', 'The investigating manager'],
        ['Where', 'The workplace, records and interviews'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A fair investigation'],
      ],
      slides: [
        {
          title: 'Gather the facts',
          points: [
            '**Keep the evidence**: CCTV, till reports, stock counts, messages, Centa HR records.',
            '**Talk to witnesses** separately, soon, and write down what they say. Ask them to sign it.',
            'Look for facts that **help the person**, too. An investigation isn’t a case for the prosecution.',
          ],
          picture: paper(
            'An investigation file: CCTV, till report, witness statements and facts on both sides',
            [
              head('Investigation: till 2 shortage'),
              checks(
                ['CCTV for 14 January saved', true, 1],
                ['Till 2 report: ₦18,000 short', true, 1],
                ['Amaka’s statement, signed', true, 2],
                ['Bisi’s statement, signed', true, 2],
              ),
              note(
                'Also noted: till 2 drawer was left open at lunch.',
                'blue',
                3,
              ),
            ],
          ),
        },
        {
          title: 'Keep the roles separate',
          points: [
            'If you can, the person who **investigates** isn’t the one who **decides**.',
            'Nobody involved in the incident, or close to the person, should do either.',
            'Keep it **confidential**: only those who need to know.',
          ],
          picture: paper(
            'Separate roles: investigator, decider, and who must not be involved',
            [
              head('Who does what'),
              lines(
                ['Investigates', 'Tunde, store manager', { mark: 1 }],
                [
                  'Decides',
                  'Mrs Bello, HR, with the area manager',
                  { mark: 1 },
                ],
                ['Not involved', 'Bisi, a witness', { mark: 2 }],
              ),
              note('Confidential: only these people.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'Suspension, if you need it',
          points: [
            'Suspend only if it’s **needed**: to protect evidence or people, or in serious cases.',
            'Suspension isn’t punishment. It should be on **full pay**, unless the contract clearly says otherwise, and as **short** as possible.',
            'Tell them in writing: why, for how long, and that no decision has been made.',
          ],
          careful:
            'Long or unpaid suspensions with no clear end are a common reason employers lose at the National Industrial Court.',
          picture: paper(
            'A suspension letter: why, on full pay, for how long, and that no decision has been made',
            [
              head('Suspension while we investigate'),
              lines(
                ['Why', 'To investigate the till 2 shortage', { mark: 1 }],
                ['Pay', 'Full pay', { mark: 2 }],
                ['How long', 'Up to 10 working days', { mark: 2 }],
              ),
              note('This is not a disciplinary decision.', 'blue', 3),
            ],
          ),
        },
      ],
      never: [
        'Decide what happened before you’ve looked at the evidence.',
        'Suspend someone without pay and with no end date.',
      ],
      trouble: [
        [
          'CCTV is overwritten after a few days',
          'Save it straight away, the same day.',
        ],
        [
          'A witness won’t give a statement',
          'Note that you asked. Don’t pressure them.',
        ],
      ],
      rules: [
        'Suspensions are approved by {who|Who approves suspensions|HR} and last no more than {length|Longest suspension|10 working days} without review.',
      ],
      remember: {
        rule: 'Evidence first. Open mind always.',
        turn: 'Find out how long your CCTV keeps footage, and who can save a clip.',
      },
      questions: [
        {
          ask: 'You’re investigating a till shortage. What do you save first?',
          options: [
            'The CCTV and till reports, before they’re lost',
            'Nothing until you’ve spoken to the cashier',
            'Only what proves the cashier did it',
          ],
          why: 'Evidence can disappear fast. Keep it all, including anything that helps the person.',
          hint: 'What could disappear?',
        },
        {
          ask: 'How should a suspension during an investigation be paid?',
          options: [
            'On full pay, unless the contract clearly says otherwise',
            'Unpaid, as a warning',
            'Half pay until they confess',
          ],
          why: 'Suspension isn’t punishment. It should be on full pay and as short as possible.',
          hint: 'Has anything been decided yet?',
        },
      ],
    },
    // ----------------------------------------------------------------- DG-04
    {
      code: 'DG-04',
      title: 'The query and the hearing',
      when: 'Once the facts are gathered',
      aim: 'Tell the person clearly what’s alleged, give them time to answer, and hear them out properly.',
      facts: [
        ['Who', 'The decider, with HR'],
        ['Where', 'In writing, then a meeting'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'A fair hearing'],
      ],
      flow: {
        stages: ['Query', 'Written reply', 'Hearing', 'Decision'],
        to: 'Hearing',
      },
      slides: [
        {
          title: 'The query letter',
          points: [
            'Set out **exactly what’s alleged**: what, when, where.',
            'Include or offer the **evidence**: statements, till reports, CCTV.',
            'Give a **reasonable time** to reply in writing, such as 48 hours.',
            'Say what could happen if it’s proved, so they understand how serious it is.',
          ],
          picture: paper(
            'A query letter: the allegation, the evidence, time to reply and what could happen',
            [
              head('Query: Kunle Ade'),
              lines(
                [
                  'Alleged',
                  'Till 2 was ₦18,000 short on 14 January, 1–2 PM',
                  { mark: 1 },
                ],
                ['Evidence', 'Till report, 2 statements, CCTV', { mark: 2 }],
                ['Reply by', 'Friday 17 January, 5 PM', { mark: 3 }],
              ),
              note('If proved, this could lead to dismissal.', 'red', 4),
            ],
          ),
        },
        {
          title: 'Invite them to a hearing',
          points: [
            'Invite them **in writing**, with the date, time, place and who will be there.',
            'Let them bring a **colleague** for support.',
            'Hold it at a time they can attend, in a private room.',
          ],
          picture: phone(
            'A hearing invitation: date, time, place, who will attend, and that they may bring a colleague',
            [
              head('Disciplinary hearing'),
              lines(
                ['When', 'Tuesday 21 January, 10 AM', { mark: 1 }],
                ['Where', 'Back office, Ikeja', { mark: 3 }],
                ['Attending', 'Mrs Bello (HR), area manager', { mark: 1 }],
              ),
              note('You may bring a colleague with you.', 'green', 2),
            ],
          ),
        },
        {
          title: 'Run the hearing',
          points: [
            'Go through the **allegation** and the **evidence**.',
            'Let them **answer fully**, and ask their own questions. Don’t interrupt.',
            'Follow up anything new they raise before deciding. Take **notes**.',
            '**Adjourn** before you decide. Never decide in the room.',
          ],
          picture: scene(
            'Mrs Bello sets out the allegation, Kunle explains, and she adjourns to check what he raised',
            [
              talk(
                us(
                  'Mrs Bello',
                  'The till was ₦18,000 short between 1 and 2 PM. Here’s the report and the statements.',
                  1,
                ),
                them(
                  'Kunle',
                  'I was on till 2 at lunch, but the drawer was left open when I went to the stockroom.',
                  2,
                ),
                us('Mrs Bello', 'Who else could reach it then?', 2),
                them('Kunle', 'Anyone at the counter.'),
                us(
                  'Mrs Bello',
                  'Thank you. We’ll check the CCTV for that time and write to you by Friday.',
                  4,
                ),
              ),
            ],
          ),
        },
        {
          title: 'Keep a record',
          points: [
            'Write up the **notes** of the hearing: who was there, what was said.',
            'Give them a copy, and let them correct anything wrong.',
            'Keep everything together in the **HR file**: the query, their reply, the notes and the evidence.',
          ],
          picture: paper(
            'The hearing record: attendees, what was said, copy given, and everything filed together',
            [
              head('Hearing notes'),
              lines(
                [
                  'Present',
                  'Mrs Bello, area manager, Kunle, Amaka (support)',
                  { mark: 1 },
                ],
                ['Kunle said', 'Drawer left open at lunch', { mark: 1 }],
              ),
              note('Copy given to Kunle, 21 January.', 'green', 2),
              note('Filed: query, reply, notes, evidence.', 'blue', 3),
            ],
          ),
        },
      ],
      never: [
        'Hold a hearing without telling the person what it’s about.',
        'Decide before they’ve had a chance to answer.',
      ],
      trouble: [
        [
          'They don’t reply to the query',
          'Remind them in writing, then hold the hearing on the evidence you have.',
        ],
        [
          'They raise something new',
          'Look into it before deciding. That’s the point of the hearing.',
        ],
      ],
      rules: [
        'Staff have {time|Time to reply to a query|48 hours} to reply to a query, and may bring {companion|Who they may bring|a colleague} to a hearing.',
      ],
      remember: {
        rule: 'Tell them, hear them, then decide.',
        turn: 'Check your query letter template has the allegation, the evidence, a reply date and the possible outcome.',
      },
      questions: [
        {
          ask: 'At the hearing, the employee says the drawer was left open and anyone could reach it. What now?',
          options: [
            'Check what they’ve raised before deciding',
            'Ignore it: they would say that',
            'Decide in the room to save time',
          ],
          why: 'A fair hearing means taking their answer seriously. Check it, then decide.',
          hint: 'What’s the hearing for?',
        },
        {
          ask: 'What must a query letter include?',
          options: [
            'What’s alleged, the evidence, and time to reply',
            'The decision you’ve already made',
            'Only that they should see HR',
          ],
          why: 'They can only answer fairly if they know exactly what’s alleged and on what evidence.',
          hint: 'What do they need to answer it?',
        },
      ],
    },
    // ----------------------------------------------------------------- DG-05
    {
      code: 'DG-05',
      title: 'Deciding the outcome',
      when: 'After the hearing',
      aim: 'Reach a fair, proportionate decision and tell the person clearly, in writing.',
      facts: [
        ['Who', 'The decider, with HR'],
        ['Where', 'After the hearing'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A fair, proportionate outcome'],
      ],
      slides: [
        {
          title: 'Is it proved?',
          points: [
            'Ask: on the evidence, is it **more likely than not** that it happened?',
            'If it isn’t proved, say so, and close the case. Don’t punish “just in case”.',
            'If it is, decide what’s **proportionate**.',
          ],
          picture: paper(
            'Was it proved? More likely than not: decide the outcome. Not proved: close the case',
            [
              head('Decision'),
              split(
                [
                  card('Proved', [
                    lines(
                      ['More likely than not', undefined, { mark: 1 }],
                      ['Decide the outcome', undefined, { mark: 3 }],
                    ),
                  ]),
                ],
                [
                  card('Not proved', [
                    lines(
                      ['Close the case', undefined, { mark: 2 }],
                      ['Tell them in writing'],
                    ),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: 'The usual steps',
          points: [
            '**First written warning**: for a first proved offence that isn’t serious.',
            '**Final written warning**: if it happens again, or for something more serious.',
            '**Dismissal**: after a final warning, or for **gross misconduct**.',
            'Each warning says what happened, what must change, and how long it lasts, such as 6 or 12 months.',
          ],
          picture: paper(
            'The steps: first written warning, final written warning, dismissal; and what each warning says',
            [
              head('Warnings'),
              table(
                ['Step', 'When', 'Lasts'],
                [
                  [
                    cell('First written', { mark: 1 }),
                    cell('First, not serious'),
                    cell('6 months'),
                  ],
                  [
                    cell('Final written', { mark: 2 }),
                    cell('Again, or more serious'),
                    cell('12 months'),
                  ],
                  [
                    cell('Dismissal', { mark: 3 }),
                    cell('After final, or gross misconduct'),
                    cell('–'),
                  ],
                ],
              ),
              note(
                'Each says: what happened, what must change, how long.',
                'blue',
                4,
              ),
            ],
          ),
        },
        {
          title: 'Gross misconduct',
          points: [
            'Conduct so serious it **destroys trust**, so dismissal can be the outcome for a first offence.',
            'Examples: **theft, fraud, violence, serious harassment**, being drunk at work, or a serious safety breach.',
            'Even then: investigate, give a hearing, and decide on the evidence.',
          ],
          picture: paper(
            'Examples of gross misconduct, and that the process still applies',
            [
              head('Gross misconduct'),
              checks(
                ['Theft or fraud', true, 2],
                ['Violence', true, 2],
                ['Serious harassment', true, 2],
                ['Drunk at work', true, 2],
              ),
              note('Still investigate and give a hearing.', 'amber', 3),
              note('Can mean dismissal for a first offence.', 'red', 1),
            ],
          ),
        },
        {
          title: 'Fair, consistent, and no fines',
          points: [
            'Consider their **record**, length of service, and anything that explains what happened.',
            'Be **consistent**: what did you do last time someone did the same?',
            '**No fines** from wages: the Labour Act bans them (s.5). Losses are dealt with through the process, not the payslip.',
          ],
          picture: paper(
            'Things to weigh: record, service and reasons; consistency with past cases; and no fines from wages',
            [
              head('Before you decide'),
              lines(
                ['Record', '4 years, no warnings', { mark: 1 }],
                ['Last similar case', 'Final written warning', { mark: 2 }],
              ),
              note('No fines from wages (Labour Act, s.5).', 'red', 3),
            ],
          ),
        },
      ],
      never: [
        'Fine an employee or take money from their wages as punishment.',
        'Give a harsher outcome than you gave someone else for the same thing.',
      ],
      trouble: [
        [
          'You’re not sure it’s proved',
          'Talk it through with HR. If it’s still unclear, it isn’t proved.',
        ],
        [
          'The business lost money',
          'Recovering a loss from wages needs the law and the contract to allow it. Ask HR first.',
        ],
      ],
      rules: [
        'Written warnings last {first|How long a first warning lasts|6 months}; final warnings last {final|How long a final warning lasts|12 months}.',
      ],
      remember: {
        rule: 'Proved? Then proportionate.',
        turn: 'Read your handbook’s list of gross misconduct. Is it clear to your team? If not, explain it.',
      },
      questions: [
        {
          ask: 'A cashier is late three times after a quiet word. It’s proved at a hearing. What’s proportionate?',
          options: [
            'A first written warning',
            'Dismissal for gross misconduct',
            'A ₦5,000 fine from wages',
          ],
          why: 'Repeated lateness after an informal chat usually starts with a written warning. Fines from wages are banned.',
          hint: 'How serious is it, and is a fine allowed?',
        },
        {
          ask: 'Which is gross misconduct?',
          options: [
            'Stealing stock',
            'Forgetting to clock in once',
            'Being slow on a busy day',
          ],
          why: 'Theft destroys trust, so dismissal can follow a first offence, after a fair process.',
          hint: 'Which destroys trust?',
        },
      ],
    },
    // ----------------------------------------------------------------- DG-06
    {
      code: 'DG-06',
      title: 'Dismissal and notice',
      when: 'If the outcome is dismissal',
      aim: 'Dismiss lawfully: the right notice, the money they’re owed, and a clear letter.',
      facts: [
        ['Who', 'The decider and HR'],
        ['Where', 'In person, then in writing'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Notice periods and final pay'],
      ],
      slides: [
        {
          title: 'Notice: the legal minimum',
          points: [
            'The Labour Act (s.11) sets the **minimum** notice, by length of service.',
            'The **contract** can give more, and often does. Use whichever is longer.',
            'You can **pay in lieu** of notice instead of having them work it.',
            'Gross misconduct can mean dismissal **without notice**, after a fair process.',
          ],
          picture: paper(
            'Minimum notice under the Labour Act: one day, one week, two weeks or one month, by length of service',
            [
              head('Minimum notice, Labour Act s.11'),
              table(
                ['Service', 'Notice'],
                [
                  [cell('3 months or less', { mark: 1 }), cell('1 day')],
                  [cell('3 months to 2 years'), cell('1 week')],
                  [cell('2 to 5 years'), cell('2 weeks')],
                  [cell('Over 5 years'), cell('1 month')],
                ],
              ),
              note('The contract may give more. Use the longer.', 'blue', 2),
              note('Pay in lieu is allowed.', 'grey', 3),
            ],
          ),
        },
        {
          title: 'Tell them in person',
          points: [
            'Tell them **in person**, privately, with HR there. Be clear and calm.',
            'Say the decision and the **reason**, and that a letter follows.',
            'Explain how to **appeal**, and what happens next with pay and handover.',
          ],
          picture: scene(
            'Mrs Bello tells Kunle the decision, the reason, and how to appeal, calmly and privately',
            [
              talk(
                us(
                  'Mrs Bello',
                  'Kunle, we’ve decided to end your employment.',
                  1,
                ),
                us(
                  'Mrs Bello',
                  'The CCTV shows you taking cash from till 2. That’s gross misconduct.',
                  2,
                ),
                them('Kunle', 'I want to appeal.'),
                us(
                  'Mrs Bello',
                  'You can, within 5 working days, to the operations manager. It’s all in the letter.',
                  3,
                ),
              ),
            ],
          ),
        },
        {
          title: 'The letter and final pay',
          points: [
            'The **letter** gives the decision, the reason, the last day, notice or pay in lieu, and how to appeal.',
            '**Final pay**: salary up to the last day, notice pay if due, and any untaken leave the contract pays for.',
            'Pension and tax on final pay are paid in as normal. Ask them to return company property.',
          ],
          picture: paper(
            'The dismissal letter and final pay: salary to the last day, notice pay, untaken leave, pension and returning property',
            [
              head('Final pay: Kunle Ade'),
              lines(
                ['Salary to last day', '₦68,000', { mark: 2 }],
                ['Notice pay', 'None (gross misconduct)', { mark: 2 }],
                ['Untaken leave', '4 days, as the contract says', { mark: 2 }],
                ['Pension and PAYE', 'Paid in as normal', { mark: 3 }],
              ),
              note('Letter: decision, reason, last day, appeal.', 'blue', 1),
              note('Return: uniform, badge, keys.', 'grey', 3),
            ],
          ),
        },
      ],
      never: [
        'Dismiss by text message or in front of others.',
        'Hold back wages someone has already earned.',
      ],
      trouble: [
        [
          'They refuse to take the letter',
          'Send it by email and post, and note the date you sent it.',
        ],
        [
          'They become angry',
          'Stay calm, end the meeting, and ask security to help them leave safely if needed.',
        ],
      ],
      rules: [
        'Appeals go to {who|Who hears appeals|the operations manager} within {days|Time to appeal|5 working days} of the decision.',
      ],
      remember: {
        rule: 'In person. In writing. Paid what’s owed.',
        turn: 'Check your contracts: what notice does each length of service give? Is it at least the Labour Act’s?',
      },
      questions: [
        {
          ask: 'Someone has worked for you for three years and isn’t dismissed for gross misconduct. What’s the minimum notice under the Labour Act?',
          options: ['Two weeks', 'One day', 'One month'],
          why: 'Between two and five years’ service, the Labour Act (s.11) gives at least two weeks. The contract may give more.',
          hint: 'Look at the 2 to 5 years row.',
        },
        {
          ask: 'An employee is dismissed for theft. Do they get paid for days already worked?',
          options: [
            'Yes: earned wages are always paid',
            'No: theft cancels their pay',
            'Only if they repay the loss first',
          ],
          why: 'Wages already earned must be paid. Any loss is dealt with separately and lawfully.',
          hint: 'Have they earned it?',
        },
      ],
    },
    // ----------------------------------------------------------------- DG-07
    {
      code: 'DG-07',
      title: 'Appeals',
      when: 'When someone appeals a decision',
      aim: 'Hear appeals fairly, by someone new, and put the outcome in writing.',
      facts: [
        ['Who', 'A more senior manager'],
        ['Where', 'An appeal meeting'],
        ['Takes', '5 minutes'],
        ['You’ll leave with', 'A fair appeal'],
      ],
      slides: [
        {
          title: 'Someone new hears it',
          points: [
            'The appeal is heard by someone **more senior** who wasn’t involved before.',
            'Ask the person to say, in writing, **why** they’re appealing.',
            'Hold the appeal **promptly**, within a couple of weeks.',
          ],
          picture: paper(
            'An appeal: a senior manager not involved before, written grounds, and a prompt date',
            [
              head('Appeal: Kunle Ade'),
              lines(
                ['Heard by', 'Operations manager', { mark: 1 }],
                ['Grounds', 'Says the CCTV time is wrong', { mark: 2 }],
                ['Date', 'Within 10 working days', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Look again, properly',
          points: [
            'Check the **process** was fair: query, evidence, hearing.',
            'Look at any **new evidence** or points they raise.',
            'Decide: **uphold** the decision, **change** it, or **overturn** it.',
            'Write to them with the outcome and the reasons. That’s the end of the internal process.',
          ],
          picture: paper(
            'The appeal outcome: uphold, change or overturn, with reasons in writing',
            [
              head('Appeal outcome'),
              checks(
                ['Process checked', true, 1],
                ['New point checked: CCTV time', true, 2],
              ),
              lines(['Outcome', 'Upheld', { strong: true, mark: 3 }]),
              note('Letter with reasons sent 3 February.', 'blue', 4),
            ],
          ),
        },
        {
          title: 'If they go to court',
          points: [
            'They can still take their case to the **National Industrial Court**.',
            'Your **records** are your defence: the query, the reply, the notes, the evidence and the letters.',
            'Tell HR, and get legal advice before you reply to any court papers.',
          ],
          picture: paper(
            'The records that defend a decision: query, reply, hearing notes, evidence and letters',
            [
              head('Your file'),
              checks(
                ['Query and reply', true, 2],
                ['Hearing notes', true, 2],
                ['Evidence', true, 2],
                ['Decision and appeal letters', true, 2],
              ),
              note('Court papers? Tell HR and get legal advice.', 'amber', 3),
            ],
          ),
        },
      ],
      never: [
        'Let the same person who decided also hear the appeal.',
        'Ignore new evidence because it’s inconvenient.',
      ],
      trouble: [
        [
          'There’s nobody more senior',
          'Ask a trusted outside person, such as an HR consultant, to hear it.',
        ],
        [
          'The appeal shows a mistake',
          'Put it right: change or overturn the decision, and restore pay if needed.',
        ],
      ],
      remember: {
        rule: 'New eyes, real review.',
        turn: 'Decide now who in your business would hear an appeal against your decisions.',
      },
      questions: [
        {
          ask: 'Who should hear an appeal against your decision?',
          options: [
            'Someone more senior, not involved before',
            'You, since you know the case best',
            'The witness who reported it',
          ],
          why: 'A fair appeal needs fresh eyes. Someone involved can’t review their own decision.',
          hint: 'Could you be fair reviewing your own decision?',
        },
        {
          ask: 'What protects you most if a dismissal goes to the National Industrial Court?',
          options: [
            'Clear records of each step',
            'The owner’s word',
            'Having dismissed them quickly',
          ],
          why: 'Your written records show the reason and the fair process the court looks for.',
          hint: 'What can you show the court?',
        },
      ],
    },
    // ----------------------------------------------------------------- DG-08
    {
      code: 'DG-08',
      title: 'Grievances: when staff raise a problem',
      when: 'When someone complains about their work or treatment',
      aim: 'Take complaints seriously, deal with them fairly and quickly, and protect people who raise them.',
      facts: [
        ['Who', 'Managers and HR'],
        ['Where', 'Wherever a complaint is raised'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A grievance handled well'],
      ],
      slides: [
        {
          title: 'Listen, and take it seriously',
          points: [
            'A **grievance** is a complaint about work: pay, hours, treatment, a colleague, a decision.',
            'Listen fully, without arguing. Thank them for raising it.',
            'Ask what they’d like to happen. Agree how and when you’ll come back to them.',
          ],
          picture: scene(
            'Amaka raises a complaint about her rota, and Tunde listens, thanks her, and agrees when he will reply',
            [
              talk(
                them(
                  'Amaka',
                  'I’ve been put on every Saturday for two months. Others never are.',
                  1,
                ),
                us('Tunde', 'Thank you for telling me. I didn’t realise.', 2),
                us('Tunde', 'What would feel fair to you?', 3),
                them('Amaka', 'Taking turns.'),
                us(
                  'Tunde',
                  'I’ll check the rota and come back to you by Thursday.',
                  3,
                ),
              ),
            ],
          ),
        },
        {
          title: 'Informal or formal',
          points: [
            'Many grievances are solved **informally**, in a conversation like that.',
            'If not, or if it’s serious, they can raise it **in writing**, and it follows a formal process.',
            'If the complaint is about **you**, someone else should handle it.',
          ],
          picture: paper(
            'Informal first, formal in writing if needed, and someone else if it’s about you',
            [
              head('Grievances'),
              lines(
                ['Informal', 'A conversation, quickly', { mark: 1 }],
                ['Formal', 'In writing, a meeting, an outcome', { mark: 2 }],
                ['About you?', 'Someone else handles it', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'The formal steps',
          points: [
            '**Meet** them within a few days. Let them bring a colleague.',
            '**Look into it**: records, rotas, other people’s accounts.',
            '**Decide** and tell them in writing: what you found and what will change.',
            'Let them **appeal** to someone more senior if they’re unhappy.',
          ],
          picture: paper(
            'Formal grievance steps: meet, look into it, decide in writing, and appeal',
            [
              head('Formal grievance'),
              table(
                ['Step', 'When'],
                [
                  [cell('Meet', { mark: 1 }), cell('Within 5 working days')],
                  [
                    cell('Look into it', { mark: 2 }),
                    cell('Within 10 working days'),
                  ],
                  [
                    cell('Outcome in writing', { mark: 3 }),
                    cell('Straight after'),
                  ],
                  [cell('Appeal', { mark: 4 }), cell('Within 5 working days')],
                ],
              ),
            ],
          ),
        },
        {
          title: 'No punishment for speaking up',
          points: [
            'Nobody should be treated worse for **raising a grievance** in good faith.',
            'Watch for quiet punishment: worse shifts, being left out, being talked about.',
            'Complaints about harassment or discrimination are handled with extra care. See **Respect at Work**.',
          ],
          careful:
            'Punishing someone for complaining can turn a small problem into a strong case against the company.',
          picture: paper(
            'Quiet punishment to watch for after a complaint, and where to go for harassment complaints',
            [
              head('Watch for'),
              table(
                ['Sign', 'Okay?'],
                [
                  [
                    cell('Worse shifts since the complaint', { mark: 2 }),
                    tagCell('No', 'red'),
                  ],
                  [
                    cell('Left out of the team chat', { mark: 2 }),
                    tagCell('No', 'red'),
                  ],
                  [
                    cell('Treated the same as before', { mark: 1 }),
                    tagCell('Yes', 'green'),
                  ],
                ],
              ),
              note('Harassment? Use Respect at Work, lesson RW-08.', 'blue', 3),
            ],
          ),
        },
      ],
      never: [
        'Brush off a complaint, or tell someone to “just get on with it”.',
        'Treat someone worse because they complained.',
      ],
      trouble: [
        [
          'The complaint is about the owner',
          'Ask an outside HR adviser to handle it fairly.',
        ],
        [
          'They want it kept secret',
          'Keep it as private as you can, but explain you may need to speak to others to fix it.',
        ],
      ],
      rules: [
        'Formal grievances go in writing to {who|Who receives grievances|HR}, who reply within {days|Time to reply|10 working days}.',
      ],
      remember: {
        rule: 'Listen, look into it, put it right.',
        turn: 'Think of a complaint someone raised that went nowhere. Go back to them this week.',
      },
      questions: [
        {
          ask: 'A team member complains about the rota. What do you do first?',
          options: [
            'Listen fully, thank them, and agree when you’ll reply',
            'Explain why the rota is fair',
            'Tell them to put it in writing first',
          ],
          why: 'Listening and agreeing a time to reply solves many grievances informally and shows you take it seriously.',
          hint: 'What do they need first?',
        },
        {
          ask: 'Since Amaka complained, she’s been given all the late shifts. What is this?',
          options: [
            'Victimisation: it must stop',
            'Normal rota changes',
            'Fair, since she complained',
          ],
          why: 'Treating someone worse for raising a grievance is unfair and can lead to a strong claim.',
          hint: 'What changed, and why?',
        },
      ],
    },
  ],
};
