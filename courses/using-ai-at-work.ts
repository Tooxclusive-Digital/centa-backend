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
 * Written by Centa for workplaces anywhere in Africa. It teaches habits, not
 * one product, so it stays true as the tools change: ask with context, keep
 * private things out, check what matters, and let a person decide. AI
 * assistants write by predicting likely words, so they can state wrong
 * facts, invented sources and old laws with full confidence; all the makers
 * say so and tell people to check. Decisions about people: Nigeria’s data
 * protection directive (GAID 2025, Article 43(2)(a), read in full) protects
 * people from decisions based only on automated processes, and Strathmore
 * University’s CIPIT finds the same right in the data laws of Kenya, Ghana
 * and South Africa. The course says “many countries’ laws”, since a learner
 * may be in any of them.
 */
export const usingAiAtWork: CourseSource = {
  slug: 'using-ai-at-work',
  title: 'Using AI at Work',
  category: 'Workplace skills',
  summary:
    'How to get real help from AI tools like ChatGPT, Claude, Gemini and Copilot, and stay out of trouble: what they’re good at, how to ask, what never to type in, how to check the answer, writing to customers, numbers and meetings, fairness, and simple rules for a team.',
  audience: 'Everyone who writes, plans or handles information at work',
  suggestedRoles: [
    'admin',
    'office',
    'sales',
    'marketing',
    'customer service',
    'hr',
    'finance',
    'manager',
    'director',
  ],
  colour: 'teal',
  addedOn: '2026-12-26',
  sample: 'AI-02',
  lessons: [
    // ----------------------------------------------------------------- AI-01
    {
      code: 'AI-01',
      title: 'What it’s good at, and what it isn’t',
      when: 'Before you use an AI tool for work',
      aim: 'Understand what an AI assistant is really doing, so you know when to trust it and when not to.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Phone or computer'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Which jobs to give it'],
      ],
      slides: [
        {
          title: 'A fast helper who has read a lot',
          points: [
            'Tools like **ChatGPT, Claude, Gemini, Copilot and Meta AI** have learned from huge amounts of writing.',
            'They answer by working out **what words are likely to come next.** That’s why they write so well.',
            'They **don’t know your company**, your customers or what happened this morning, unless you tell them.',
          ],
          picture: scene(
            'Think of AI as a new assistant: quick and well read, but on their first day',
            [
              talk(
                them(
                  'New assistant',
                  'I’ve read thousands of letters. I can write one in ten seconds.',
                  1,
                ),
                us('Thabo', 'Do you know why this customer is upset?'),
                them(
                  'New assistant',
                  'No. But I can write something that sounds likely.',
                  2,
                ),
                us('Thabo', 'Then let me tell you first.', 3),
              ),
            ],
          ),
        },
        {
          title: 'Good jobs to give it',
          points: [
            '**Start something:** a first draft of a letter, job advert, plan or training note.',
            '**Change something:** make it shorter, kinder, simpler, or a different language.',
            '**Think with you:** ideas, questions you haven’t asked, both sides of a choice.',
            '**Explain something:** a hard word, an Excel formula, a long document.',
          ],
          picture: paper(
            'Four good jobs for AI: start, change, think and explain',
            [
              head('Give it these'),
              table(
                ['Job', 'Example'],
                [
                  [cell('Start', { mark: 1 }), 'Draft an advert for a driver'],
                  [cell('Change', { mark: 2 }), 'Make this email half as long'],
                  [
                    cell('Think', { mark: 3 }),
                    '10 ways to reduce late deliveries',
                  ],
                  [
                    cell('Explain', { mark: 4 }),
                    'What does “net 30 days” mean?',
                  ],
                ],
                [1, 3],
              ),
            ],
          ),
        },
        {
          title: 'Jobs to keep',
          points: [
            '**Facts that must be right:** laws, tax rates, doses, prices, names and dates. Check these at the source.',
            '**Decisions about people:** who to hire, warn, promote or let go.',
            '**Moments that need a person:** bad news, a real apology, someone in grief.',
            'It can help you **prepare** for all three. It shouldn’t do them for you.',
          ],
          picture: paper(
            'Three kinds of job a person keeps: must-be-right facts, decisions about people, and human moments',
            [
              head('Keep these'),
              lines(
                ['The new tax rate', 'Check the tax office', { mark: 1 }],
                ['Who gets the job', 'People decide', { mark: 2 }],
                ['Condolence message', 'Yours, in your words', { mark: 3 }],
              ),
              note('Prepare with it. Decide without it.', 'blue', 4),
            ],
          ),
        },
      ],
      never: [
        'Treat an AI answer as a fact because it sounds sure of itself.',
        'Let it make a decision about a person.',
        'Hide that you’re using it from a manager who asks.',
      ],
      trouble: [
        [
          'You’re worried it will take your job',
          'It’s better at tasks than at jobs. People who know how to use it well are the ones teams rely on.',
        ],
        [
          'You’ve tried it and the answer was useless',
          'It probably didn’t know enough. The next lesson shows how to ask.',
        ],
        [
          'Data is expensive',
          'Text uses very little. Voice, pictures and video use far more, so save those for Wi-Fi.',
        ],
      ],
      remember: {
        rule: 'A quick helper on their first day.',
        turn: 'Name one thing you write every week that takes too long. That’s your first job for AI.',
      },
      questions: [
        {
          ask: 'How does an AI assistant come up with its answer?',
          options: [
            'It works out which words are likely to come next',
            'It looks up the right answer in a list of facts',
            'A person types it very quickly',
          ],
          why: 'That’s why it sounds fluent even when it’s wrong. Likely isn’t the same as true.',
          hint: 'Why does it always write so smoothly?',
        },
        {
          ask: 'Which job suits it best?',
          options: [
            'A first draft of a job advert',
            'Choosing which person to hire',
            'Telling you this year’s tax rate for certain',
          ],
          why: 'A draft is easy for you to check and change. Decisions and exact facts need a person and a source.',
          hint: 'Which one can you easily check and improve?',
        },
      ],
    },
    // ----------------------------------------------------------------- AI-02
    {
      code: 'AI-02',
      title: 'Ask well, and ask again',
      when: 'Every time you type a request',
      aim: 'Get useful answers by giving four things, then improving what comes back instead of starting over.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Any AI tool'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Task, facts, reader, shape'],
      ],
      slides: [
        {
          title: 'Four things to give it',
          points: [
            '**The task:** what you want, in one line. “Write a message to customers.”',
            '**The facts:** what it can’t know. “We’re closed Friday for stocktaking, open again Saturday at 9.”',
            '**The reader:** who it’s for. “Regular customers, on WhatsApp.”',
            '**The shape:** how long and how it should sound. “Under 50 words, friendly, no slang.”',
          ],
          picture: phone(
            'A request with the task, the facts, the reader and the shape',
            [
              head('New chat'),
              card('Your request', [
                lines(
                  ['Write a message to customers.', 'Task', { mark: 1 }],
                  [
                    'Closed Friday for stocktaking. Open Saturday at 9.',
                    'Facts',
                    { mark: 2 },
                  ],
                  ['Regular customers, on WhatsApp.', 'Reader', { mark: 3 }],
                  ['Under 50 words, friendly.', 'Shape', { mark: 4 }],
                ),
              ]),
            ],
          ),
        },
        {
          title: 'The difference it makes',
          points: [
            '**“Write a letter about late payment”** gets a letter for nobody, about nothing.',
            'Add the facts and the reader, and you get something you can **nearly send.**',
            'Two more lines from you can save ten minutes of fixing.',
          ],
          picture: paper(
            'A vague request and what it gives, beside a clear one and what it gives',
            [
              split(
                [
                  wrong(
                    '“Write about late payment”',
                    [
                      note(
                        'Dear Sir/Madam, we write with regard to the above subject…',
                        'grey',
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  right(
                    'With the four things',
                    [
                      note(
                        'Dear Mr. Otieno, thank you for your order in March. Invoice 204 for 86,000 was due on 30 April…',
                        'green',
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              facts(
                ['Extra typing', '2 lines', 3],
                ['Fixing saved', 'About 10 minutes', 3],
              ),
            ],
          ),
        },
        {
          title: 'Then talk to it',
          points: [
            'The first answer is **a start.** Tell it what to change: “Shorter.” “Warmer.” “Take out the second paragraph.”',
            'Ask for **choices:** “Give me three versions.”',
            'Let it ask you: **“What else do you need to know to do this well?”**',
            'Start **a new chat** for a new subject, so old details don’t creep in.',
          ],
          picture: phone('A conversation that improves a draft step by step', [
            head('Late payment letter'),
            chat(
              ['us', 'Make it half as long, and kinder. He’s a good customer.'],
              ['them', 'Here’s a shorter version…'],
              ['us', 'Good. Give me three first lines to choose from.'],
              ['them', '1… 2… 3…'],
            ),
            lines(
              ['Said what to change', '', { mark: 1 }],
              ['Asked for choices', '', { mark: 2 }],
              ['Asked what it needs', '', { mark: 3 }],
              ['New subject, new chat', '', { mark: 4 }],
            ),
          ]),
        },
        {
          title: 'Show it an example',
          points: [
            'Paste something you like: **“Write it in the style of this one.”** It copies the length, tone and layout.',
            'Take out names and private details first. The next lesson says which.',
            '**Keep requests that worked** in a note on your phone, and use them again.',
          ],
          tip: 'You don’t need perfect English. Write the way you speak, or use your own language, then ask for the answer in the one you need.',
          picture: paper('A note with three saved requests that worked well', [
            head('My requests that work'),
            lines(
              ['Weekly report', '“Turn my notes into 5 bullets…”', { mark: 1 }],
              [
                'Reply to a complaint',
                '“Sorry, next step, 80 words…”',
                { mark: 3 },
              ],
              ['Job advert', '“Ask me 3 questions first…”', { mark: 3 }],
            ),
            note('Names and amounts taken out.', 'amber', 2),
          ]),
        },
      ],
      never: [
        'Give up after one bad answer. Say what’s wrong with it.',
        'Send the first draft without changing a word.',
        'Paste an example with customers’ names still in it.',
      ],
      trouble: [
        [
          'It’s too long and too grand',
          'Say: “Plain English. Short sentences. Under 80 words.”',
        ],
        [
          'It keeps getting one thing wrong',
          'Start a new chat and put the right fact in the first line.',
        ],
        [
          'You don’t know what to ask',
          'Say what you’re trying to get done, and ask it to suggest three ways it could help.',
        ],
      ],
      remember: {
        rule: 'Task, facts, reader, shape.',
        turn: 'Take a message you have to write today. Give those four things to an AI tool and compare it with yours.',
      },
      questions: [
        {
          ask: 'Which request will get the most useful answer?',
          options: [
            '“Write to regular customers on WhatsApp: closed Friday, open Saturday at 9. Friendly, under 50 words.”',
            '“Write a good message for my business.”',
            '“Closed Friday.”',
          ],
          why: 'It has the task, the facts, the reader and the shape. The others leave it guessing.',
          hint: 'Which one has all four things?',
        },
        {
          ask: 'The first draft is too formal. What’s the quickest fix?',
          options: [
            'Tell it: “Make it warmer and shorter”',
            'Close it and write it all yourself',
            'Send it anyway',
          ],
          why: 'It improves in the conversation. One line from you can fix it.',
          hint: 'What do you do after the first answer?',
        },
        {
          ask: 'You’re starting work on something completely different. What should you do?',
          options: [
            'Start a new chat',
            'Carry on in the same one',
            'Delete your account',
          ],
          why: 'Details from the last subject can creep into the next answer.',
          hint: 'What might it remember from the old one?',
        },
      ],
    },
    // ----------------------------------------------------------------- AI-03
    {
      code: 'AI-03',
      title: 'What never goes in',
      when: 'Before you paste or upload anything',
      aim: 'Keep people’s details and the company’s secrets out of AI tools, and still get the help you need.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Every AI tool, on every phone'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The notice-board test'],
      ],
      slides: [
        {
          title: 'Where does it go?',
          points: [
            'What you type **leaves your phone** and goes to a company’s computers, often in another country.',
            'With many free tools, it may be **kept, read by people checking quality, or used to teach the AI**, unless you turn that off.',
            'A version **your company pays for** usually comes with better promises. Ask which tool you’re allowed to use.',
          ],
          picture: paper(
            'What you type goes to another company’s computers, where it may be kept or used',
            [
              head('What happens to what you type'),
              lines(
                ['You paste a customer list', 'Your phone'],
                ['It’s sent', 'Computers abroad', { mark: 1 }],
                ['It may be', 'Kept, checked, learned from', { mark: 2 }],
              ),
              split(
                [
                  card('Free, personal account', [
                    note('Fewer promises', 'amber'),
                  ]),
                ],
                [
                  card(
                    'Company account',
                    [note('Better promises', 'green')],
                    3,
                  ),
                ],
              ),
            ],
          ),
        },
        {
          title: 'The notice-board test',
          points: [
            'Would you pin it on **a notice board in the street?** If not, don’t paste it.',
            '**People:** names with phone numbers, ID numbers, health, pay, complaints, CVs.',
            '**The company:** passwords, bank details, contracts, prices not yet public, plans.',
            '**Other people’s secrets:** what a client told you in confidence.',
          ],
          picture: paper(
            'What can go in and what can’t, using the notice-board test',
            [
              head('On a street notice board?', {
                tag: tag('The test', 'blue'),
              }),
              table(
                ['What you want to paste', ''],
                [
                  ['A blank leave policy', tagCell('Fine', 'green', 1)],
                  ['The staff salary list', tagCell('Never', 'red', 2)],
                  ['A supplier’s contract', tagCell('Never', 'red', 3)],
                  ['A client’s private problem', tagCell('Never', 'red', 4)],
                ],
                [3, 1],
              ),
            ],
          ),
        },
        {
          title: 'Get the help anyway',
          points: [
            '**Take the person out.** “A customer” instead of “Mrs. Achieng, 0722…”.',
            '**Change the numbers.** Ask for the formula with made-up figures, then use it on the real ones yourself.',
            '**Ask for the pattern:** “Write a warning letter with [NAME] and [DATE] for me to fill in.”',
          ],
          picture: paper(
            'The same request with private details, then with them taken out',
            [
              split(
                [
                  wrong('Too much', [
                    note(
                      'Write to Grace Achieng, 0722 000 000, about her unpaid 86,000 and her illness…',
                      'red',
                    ),
                  ]),
                ],
                [
                  right(
                    'Same help',
                    [
                      note(
                        'Write to a customer whose payment is late because of illness. Leave [NAME] and [AMOUNT] for me.',
                        'green',
                      ),
                    ],
                    1,
                  ),
                ],
              ),
              facts(
                ['Real salaries', 'Stay in our sheet', 2],
                ['To the AI', '100, 200, 300', 2],
                ['Gaps', '[NAME], [DATE], [AMOUNT]', 3],
              ),
            ],
          ),
        },
        {
          title: 'Photos, voice and files too',
          points: [
            'A **photo** of a form, a screen or a whiteboard has names in it. **Look at the edges.**',
            'A **voice recording** of a meeting has everyone’s words. Ask them first.',
            'A **whole spreadsheet** may have hidden columns and other tabs. Copy only what you need.',
          ],
          careful:
            'If you’ve already put in something you shouldn’t have, tell your data protection lead today. It counts as sharing it.',
          picture: phone(
            'Before uploading a photo and a spreadsheet: check the edges, hidden columns and other tabs',
            [
              head('Before you upload'),
              checks(
                ['Photo: ID card in the corner, cropped', true, 1],
                ['Recording: everyone said yes', false, 2],
                ['Sheet: only columns B and C copied', true, 3],
              ),
            ],
          ),
        },
      ],
      never: [
        'Paste a list of customers or staff into an AI tool.',
        'Type in a password, PIN, code or bank detail.',
        'Use your personal account for company documents.',
      ],
      trouble: [
        [
          'You’ve already pasted something private',
          'Delete the chat, and tell your data protection lead the same day. They’ll decide what’s next.',
        ],
        [
          'The company has no approved tool',
          'Ask your manager. Until there’s one, use only things that pass the notice-board test.',
        ],
        [
          'Taking the names out is slow',
          'Use Find and Replace: “Achieng” to “[CUSTOMER]”. Then put it back at the end.',
        ],
      ],
      rules: [
        'We may use {tool|The AI tool your company allows|the company’s Copilot account} for work.',
        'Questions about what may go in go to {who|Who decides what may go in|the data protection lead}.',
      ],
      remember: {
        rule: 'Not on a notice board? Not in the AI.',
        turn: 'Open your AI tool’s settings and find whether it learns from your chats. Turn it off if you can.',
      },
      questions: [
        {
          ask: 'You want help with a formula for the staff salary list. What do you do?',
          options: [
            'Ask with made-up figures, then use the formula on the real list yourself',
            'Upload the list, then delete the chat',
            'Upload it with the names in a different colour',
          ],
          why: 'The formula works the same on any numbers. The salaries never need to leave your sheet.',
          hint: 'Does it need the real numbers to help you?',
        },
        {
          ask: 'What’s the notice-board test?',
          options: [
            'Would you pin it up in the street? If not, don’t paste it',
            'Is it short enough to read quickly?',
            'Has your manager seen it?',
          ],
          why: 'It’s a quick way to remember that what you type leaves your hands.',
          hint: 'Where would the notice board be?',
        },
        {
          ask: 'Which of these is safe to paste into a free AI tool?',
          options: [
            'Your public opening hours, to make a poster',
            'A CV someone sent for a job',
            'A client’s contract, to summarise it',
          ],
          why: 'Opening hours are already public. A CV and a contract belong to other people.',
          hint: 'Which is already on your front door?',
        },
      ],
    },
    // ----------------------------------------------------------------- AI-04
    {
      code: 'AI-04',
      title: 'Check before you use it',
      when: 'Before an answer leaves your screen',
      aim: 'Know the mistakes AI makes, and check the few things that matter in two minutes.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Between the answer and the send button'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'What to check, every time'],
      ],
      slides: [
        {
          title: 'It can be wrong, and sound certain',
          points: [
            'It can **make things up**: a law, a quote, a website, a study, a phone number. It isn’t lying. It’s guessing.',
            'It uses **the same confident voice** whether it’s right or wrong.',
            'Asking “Are you sure?” isn’t a check. It may **apologise and give you another guess.**',
          ],
          picture: phone(
            'An assistant gives a law section that doesn’t exist, then another when asked if it’s sure',
            [
              head('Assistant'),
              chat(
                ['us', 'How many days’ maternity leave does the law give?'],
                ['them', 'Section 88(4) gives 105 days.'],
                ['us', 'Are you sure?'],
                ['them', 'Apologies! It’s Section 61, 98 days.'],
              ),
              lines(
                ['Neither was right', '', { mark: 1 }],
                ['Same confident voice', '', { mark: 2 }],
                ['Asked again, guessed again', '', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'It knows less about here',
          points: [
            'It has read far more about **America and Europe** than about Lusaka, Kano or Mombasa.',
            'So watch for the **wrong country’s law**, currency, holidays, school terms, phone format or prices.',
            'It may also be **out of date.** Always ask: which country, and as of when?',
          ],
          picture: paper(
            'An answer that uses American rules, corrected for the reader’s own country',
            [
              head('Spot the wrong country'),
              table(
                ['It said', 'Should be'],
                [
                  [
                    cell('“File your W-2 by April 15”', { mark: 2, red: true }),
                    'Your own tax form and date',
                  ],
                  [
                    cell('“Closed for Thanksgiving”', { mark: 2, red: true }),
                    'Your public holidays',
                  ],
                  [
                    cell('“The rate is 5%”', { mark: 3, red: true }),
                    'This year’s rate, from the tax office',
                  ],
                ],
              ),
              note('Say your country and the year when you ask.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'The two-minute check',
          points: [
            'Circle every **name, number, date, law, link and quote.** Check each at its source.',
            'Do the **sums yourself**, or in a spreadsheet.',
            'Read it as **the person who’ll receive it.** Is it true? Is it kind? Is it us?',
            'Anything you can’t check, **take it out.**',
          ],
          picture: paper(
            'A draft with every name, number, date and link circled and checked',
            [
              head('Draft: notice to staff'),
              checks(
                ['“Public holiday on 1 October”: calendar checked', true, 1],
                ['“Overtime is 1.5 times”: our handbook says so', true, 1],
                ['Total 412,000: added up in Excel', true, 2],
                ['Read aloud, as staff will hear it', true, 3],
                ['“Studies show 73%…”: no source, taken out', true, 4],
              ),
            ],
          ),
        },
        {
          title: 'Your name is on it',
          points: [
            'If it’s wrong, **“the AI wrote it” is no excuse.** You sent it.',
            'So **the more it matters, the more you check:** a caption, a quick look; a contract or a safety notice, a second person who knows.',
            'For **law, tax, health or safety**, use AI to understand the question, and a professional for the answer.',
          ],
          picture: paper(
            'How much to check depends on what goes wrong if it’s wrong',
            [
              head('How much checking?'),
              table(
                ['What it’s for', 'Check'],
                [
                  ['Ideas for a team lunch', tagCell('A glance', 'green')],
                  [
                    cell('Price list for customers', { mark: 1 }),
                    tagCell('Every line', 'amber'),
                  ],
                  [
                    cell('Safety notice, contract', { mark: 2 }),
                    tagCell('Second person', 'red'),
                  ],
                  [
                    cell('Legal or medical question', { mark: 3 }),
                    tagCell('A professional', 'red'),
                  ],
                ],
                [3, 2],
              ),
            ],
          ),
        },
      ],
      never: [
        'Quote a law, rate or statistic from AI without finding the source yourself.',
        'Use “Are you sure?” as your only check.',
        'Send out a link you haven’t opened.',
      ],
      trouble: [
        [
          'It gave a source, but the link is dead',
          'It may have made it up. Search for the title yourself. If you can’t find it, don’t use it.',
        ],
        [
          'There’s no time to check',
          'Then cut it down to what you know is true, and send that.',
        ],
        [
          'You already sent something wrong',
          'Correct it quickly and plainly: “The date in my last message was wrong. It’s 3 October.”',
        ],
      ],
      remember: {
        rule: 'Check every name, number, date, law, link.',
        turn: 'Ask an AI tool three things about your own town or trade. Count how many it gets right.',
      },
      questions: [
        {
          ask: 'An AI tool gives you a law section, with total confidence. What does the confidence tell you?',
          options: [
            'Nothing. It sounds the same when it’s wrong',
            'It must have looked it up',
            'It’s right, but may be old',
          ],
          why: 'It writes likely words in a confident voice, whether they’re true or not.',
          hint: 'Does its voice change when it guesses?',
        },
        {
          ask: 'What’s the best check on a tax rate it gives you?',
          options: [
            'The tax office’s own website',
            'Asking the AI again',
            'Asking a different AI',
          ],
          why: 'Go to the source. Two tools can share the same old or wrong fact.',
          hint: 'Who sets the rate?',
        },
        {
          ask: 'There’s a statistic in your draft that you can’t find anywhere. What do you do?',
          options: [
            'Take it out',
            'Leave it, since it sounds right',
            'Write “according to research” in front of it',
          ],
          why: 'If it can’t be found, it may not exist, and your name is on the document.',
          hint: 'Whose name is on it?',
        },
      ],
    },
    // ----------------------------------------------------------------- AI-05
    {
      code: 'AI-05',
      title: 'Writing to customers and colleagues',
      when: 'Emails, WhatsApp replies, adverts and translations',
      aim: 'Use AI to write faster and clearer, and still sound like a person from your company.',
      facts: [
        ['Who', 'Anyone who writes to people'],
        ['Where', 'Email, chat, social media'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Draft, trim, make it yours'],
      ],
      slides: [
        {
          title: 'Draft, trim, make it yours',
          points: [
            '**Draft** with AI. Give it the four things: task, facts, reader, shape.',
            '**Trim.** Cut the long greeting, the repeated ending and the grand words.',
            '**Make it yours:** add one line only you could write, like their order, their name, your last chat.',
          ],
          picture: phone(
            'An AI draft, then the same reply trimmed and made personal',
            [
              head('Reply to Mr. Phiri'),
              card('Draft', [
                note(
                  'I hope this message finds you well. I am writing to inform you that your esteemed order…',
                  'grey',
                  1,
                ),
              ]),
              card('Sent', [
                note(
                  'Morning Mr. Phiri! Your 12 chairs leave Lusaka at 10 and reach you by 4. The blue ones, as you asked.',
                  'green',
                  3,
                ),
              ]),
              lines(['Words', '61, now 21', { mark: 2 }]),
            ],
          ),
        },
        {
          title: 'Signs nobody read it',
          points: [
            '**“I hope this message finds you well”**, “esteemed”, “delve”, “in today’s fast-paced world”.',
            'Square brackets left in: **“Dear [Customer Name]”.**',
            'Promises you never made: **“Our 24-hour support team”**, “a full refund guaranteed”.',
          ],
          careful:
            'A promise in a message to a customer is your company’s promise, whoever wrote it. Read for promises first.',
          picture: paper(
            'A message with the giveaway signs marked: stock phrases, leftover brackets and a promise nobody made',
            [
              head('Don’t send this'),
              lines(
                ['“I hope this finds you well…”', 'Stock phrase', { mark: 1 }],
                ['“Dear [Customer Name]”', 'Bracket left in', { mark: 2 }],
                ['“…with our 24-hour support”', 'We close at 6', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Hard messages',
          points: [
            'Tell it **how you want them to feel**: “They should feel heard, not blamed.”',
            'Ask it to **read your own draft**: “How might an upset customer take this?”',
            'For **bad news, an apology or condolences**, use it for ideas only. Then write your own, or call.',
          ],
          picture: phone(
            'Farida asks AI how an upset customer might read their reply, then changes one line',
            [
              head('Check my reply'),
              chat(
                [
                  'us',
                  'How might an upset customer take this? “As stated in our policy…”',
                ],
                [
                  'them',
                  'It may sound cold. Start with what went wrong for them.',
                ],
                [
                  'note',
                  'Farida rewrites the first line, then calls the customer.',
                ],
              ),
              lines(
                ['Feeling: heard, not blamed', '', { mark: 1 }],
                ['Asked how it reads', '', { mark: 2 }],
                ['Then picked up the phone', '', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Other languages',
          points: [
            'It’s strong in **English, French, Portuguese and Arabic**, good in **Swahili**, and weaker in many of our other languages.',
            'It can miss **respect and tone**: the right way to address an elder, a joke, a proverb.',
            'For anything that matters, **ask someone who speaks it** to read it before it goes out.',
          ],
          tip: 'Quick check: ask it to translate its own answer back into your language. If the meaning moved, the translation is off.',
          picture: paper(
            'A translated notice read by a native speaker, who corrects the greeting',
            [
              head('Notice in Yoruba'),
              facts(
                ['Translated by', 'AI'],
                ['Read by', 'Bukola, who speaks it', 3],
                ['Changed', 'Greeting, to show respect to elders', 2],
              ),
              table(
                ['Language', 'How far to trust it'],
                [
                  ['English, French', tagCell('High', 'green', 1)],
                  ['Swahili', tagCell('Good', 'blue', 1)],
                  ['Many others', tagCell('Ask a speaker', 'amber', 1)],
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Send an AI draft you haven’t read to the end.',
        'Let it promise something your company doesn’t offer.',
        'Post a translation nobody who speaks the language has read.',
      ],
      trouble: [
        [
          'Everything you send now sounds the same',
          'Give it two of your own old messages as examples, and tell it to copy how you write.',
        ],
        [
          'A customer asks “Is this a robot?”',
          'Tell the truth: “I had help drafting it, but it’s me, Farida. How can I help?”',
        ],
        [
          'A colleague sends you pages of AI text',
          'Ask for the three points that matter. Long isn’t the same as clear.',
        ],
      ],
      remember: {
        rule: 'Draft, trim, make it yours.',
        turn: 'Take your last long email. Ask AI to halve it, then add back the one line only you could write.',
      },
      questions: [
        {
          ask: 'What should you look for first in a draft to a customer?',
          options: [
            'Promises your company hasn’t made',
            'Long words',
            'The date format',
          ],
          why: 'A promise binds the company, whoever wrote it. Style can wait.',
          hint: 'What could cost the company money?',
        },
        {
          ask: 'A customer’s mother has died, and you want to write to them. How should AI help?',
          options: [
            'For ideas only. The words should be yours',
            'It should write it all, since it writes better',
            'Not at all, because AI can’t write about sad things',
          ],
          why: 'People can feel the difference, and this is a moment for a person.',
          hint: 'Which moments need a person?',
        },
        {
          ask: 'You need a notice in a language you don’t speak. What’s the safest way?',
          options: [
            'Translate it with AI, then have a speaker read it',
            'Translate it twice with AI',
            'Post it with a note saying it may be wrong',
          ],
          why: 'A speaker hears the tone and respect that a tool can miss.',
          hint: 'Who can tell if it sounds rude?',
        },
      ],
    },
    // ----------------------------------------------------------------- AI-06
    {
      code: 'AI-06',
      title: 'Numbers, notes and meetings',
      when: 'Spreadsheets, long documents and minutes',
      aim: 'Let AI speed up formulas, summaries and meeting notes, and catch the mistakes it makes with each.',
      facts: [
        ['Who', 'Office, finance, managers'],
        ['Where', 'Excel, documents, meetings'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The known-answer test'],
      ],
      slides: [
        {
          title: 'Ask for the formula, not the answer',
          points: [
            'It can slip on **sums**, especially long lists. So don’t ask for the total.',
            'Ask: **“What Excel formula adds column C only where column B says Paid?”** Then let Excel do the sum.',
            'Test it on **three rows where you already know the answer.** Right on three? Use it on the rest.',
          ],
          picture: paper(
            'A formula tested on three rows with a known answer before it’s used on the whole list',
            [
              head('=SUMIF(B:B,"Paid",C:C)'),
              table(
                ['A', 'B', 'C'],
                [
                  ['Kofi', 'Paid', '200'],
                  ['Ama', 'Owing', '500'],
                  ['Yaw', 'Paid', '300'],
                ],
                [1, 1, 1],
              ),
              facts(
                ['It gave a formula, not a total', 'Good', 2],
                ['I expect', '500', 3],
                ['Excel says', '500', 3],
              ),
              note('Don’t trust it to add a long list itself.', 'amber', 1),
            ],
          ),
        },
        {
          title: 'Long documents',
          points: [
            'Ask for **what you need**: “List every date and amount I must act on”, not just “Summarise this.”',
            'Ask **where it says so**: “Give the page and the exact words.” Then look.',
            'Summaries **drop the exceptions**: “unless”, “except”, “subject to”. Read those parts yourself.',
          ],
          picture: paper(
            'A summary that missed an exception in the lease, found by reading the page',
            [
              head('Shop lease, 14 pages'),
              lines(
                ['Rent due', '1st of each month', { mark: 1, small: 'Page 3' }],
                [
                  'Notice to leave',
                  '3 months',
                  { mark: 2, small: 'Page 9: “three calendar months”' },
                ],
                [
                  'Missed by the summary',
                  '“…except in the first year”',
                  { mark: 3, small: 'Page 9, next line' },
                ],
              ),
            ],
          ),
        },
        {
          title: 'Meetings',
          points: [
            '**Ask first:** “Is everyone happy for me to record this for notes?” If one person says no, take notes by hand.',
            '**Not for sensitive meetings:** discipline, health, pay, or anything confidential.',
            'Check **names, figures and who agreed to do what.** It mixes up voices and accents.',
          ],
          picture: scene(
            'Lerato asks everyone before recording, and corrects the notes afterwards',
            [
              talk(
                us(
                  'Lerato',
                  'Is everyone okay if I record this, just for the notes?',
                  1,
                ),
                them('Everyone', 'Yes.'),
                then('Afterwards, Lerato checks the actions.', 3),
              ),
              table(
                ['The notes said', 'Really'],
                [
                  [
                    cell('Sipho to call the bank', { mark: 3 }),
                    'It was Simphiwe',
                  ],
                  [cell('50 units', { mark: 3 }), '15 units'],
                ],
              ),
              note('Staff hearing on Thursday: no recording.', 'red', 2),
            ],
          ),
        },
      ],
      never: [
        'Report a total that AI added up and nobody checked.',
        'Record a meeting without asking everyone in it.',
        'Sign a contract because the summary sounded fine.',
      ],
      trouble: [
        [
          'The formula gives an error',
          'Paste the formula and the error message back, with no real data, and ask what’s wrong.',
        ],
        [
          'The summary seems too neat',
          'Ask: “What did you leave out? What are the exceptions?” Then read those pages.',
        ],
        [
          'Someone joins the call with a recording bot',
          'Ask whose it is, and whether everyone agreed. Remove it if not.',
        ],
      ],
      rules: [
        'Meetings may be recorded for notes only if {rule|When recording is allowed|everyone agrees at the start}, and recordings are deleted after {time|How long they’re kept|30 days}.',
      ],
      remember: {
        rule: 'Test it where you know the answer.',
        turn: 'Ask AI for one formula you’ve always done by hand. Test it on three rows you know.',
      },
      questions: [
        {
          ask: 'You need the total of 400 payments. What’s the best way to use AI?',
          options: [
            'Ask for the formula, and let the spreadsheet add it up',
            'Paste all 400 and ask for the total',
            'Ask twice and use the average',
          ],
          why: 'Spreadsheets add perfectly. AI guesses words, and can slip on long sums.',
          hint: 'Which tool is built for adding?',
        },
        {
          ask: 'What do summaries most often lose?',
          options: [
            'The exceptions, like “unless” and “except”',
            'The title',
            'The first paragraph',
          ],
          why: 'Exceptions look like small details. In a contract, they’re often what matters most.',
          hint: 'What did the lease summary miss?',
        },
        {
          ask: 'You’d like AI notes of a disciplinary meeting. What’s right?',
          options: [
            'Don’t record it with AI. Take notes by hand',
            'Record it, but don’t tell anyone',
            'Record it, and delete it a year later',
          ],
          why: 'It’s private and serious. The person’s words shouldn’t go into an outside tool.',
          hint: 'Which meetings are never for recording?',
        },
      ],
    },
    // ----------------------------------------------------------------- AI-07
    {
      code: 'AI-07',
      title: 'Fair, honest and human',
      when: 'When AI touches people, pictures or credit',
      aim: 'Keep people in charge of decisions about people, be honest about where work came from, and respect faces and ownership.',
      facts: [
        ['Who', 'Everyone, managers and HR most of all'],
        ['Where', 'Hiring, reviews, marketing'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A person decides'],
      ],
      slides: [
        {
          title: 'It learned our unfairness too',
          points: [
            'AI learned from people’s writing, so it can **repeat people’s bias**: about women, tribes, accents, age, schools or names.',
            'It can rank a good candidate low because **their CV looks different** from the ones it knows.',
            'It won’t tell you. **You have to look for it.**',
          ],
          picture: paper(
            'Two equal CVs scored differently because of the school and the name',
            [
              head('AI scores for the same job'),
              table(
                ['', 'Candidate A', 'Candidate B'],
                [
                  ['Experience', '6 years', '6 years'],
                  [
                    'School',
                    'Known abroad',
                    cell('Local polytechnic', { mark: 2 }),
                  ],
                  ['AI score', '88', cell('61', { mark: 1, red: true })],
                ],
              ),
              note('Same skills. Would you have noticed?', 'amber', 3),
            ],
          ),
        },
        {
          title: 'A person decides about a person',
          points: [
            'Hiring, pay, reviews, warnings and dismissals are **decided by a named person** who can explain why.',
            'Many countries’ laws give people the **right not to be judged by a computer alone.**',
            'AI can **help you prepare**: better interview questions, a clearer letter, a fairer checklist.',
          ],
          picture: paper(
            'What AI may do in hiring, and what a person must do',
            [
              head('Hiring a cashier'),
              split(
                [
                  card(
                    'AI may help',
                    [
                      lines(
                        ['Draft the advert'],
                        ['Suggest questions'],
                        ['Tidy my notes'],
                      ),
                    ],
                    3,
                  ),
                ],
                [
                  card(
                    'A person does',
                    [
                      lines(
                        ['Reads every CV'],
                        ['Interviews'],
                        ['Decides, and says why'],
                      ),
                    ],
                    1,
                  ),
                ],
              ),
              facts(['“Why wasn’t I chosen?”', 'Must have a human answer', 2]),
            ],
          ),
        },
        {
          title: 'Be honest about it',
          points: [
            'If someone asks whether you used AI, **say yes.**',
            'Say so **without being asked** when it matters: a report others rely on, an exam, a tender, a job application.',
            'It’s **not something to be ashamed of.** Hiding it is what breaks trust.',
          ],
          picture: scene(
            'A manager asks how a report was written. Yusuf says what AI did and what they checked.',
            [
              talk(
                them('Manager', 'This is good. Did you write it?'),
                us(
                  'Yusuf',
                  'AI helped with the first draft. The figures are mine, and I checked each one.',
                  1,
                ),
                them(
                  'Manager',
                  'Perfect. Put that at the bottom, so the board knows.',
                  2,
                ),
              ),
              note('Honest beats impressive.', 'green', 3),
            ],
          ),
        },
        {
          title: 'Pictures, faces and other people’s work',
          points: [
            '**Never make a fake picture, voice or video of a real person**, not even as a joke in the staff group.',
            'Don’t show **made-up products or customers** as real. A picture of your cake must be your cake.',
            'Don’t copy another company’s **logo, characters or songs**, even if the tool will make them.',
          ],
          picture: paper('What’s fine and what’s not with AI pictures', [
            head('AI pictures'),
            table(
              ['Picture', ''],
              [
                [
                  'Your colleague’s face on a dancer',
                  tagCell('Never', 'red', 1),
                ],
                ['A cake you don’t sell', tagCell('No', 'red', 2)],
                ['A cartoon star on your poster', tagCell('No', 'red', 3)],
                [
                  'A drawing of a shop for a safety poster',
                  tagCell('Fine', 'green'),
                ],
              ],
              [3, 1],
            ),
          ]),
        },
      ],
      never: [
        'Reject a candidate because an AI tool scored them low.',
        'Make a picture, voice or video of a real person without their clear yes.',
        'Say you did something yourself when a tool did it.',
      ],
      trouble: [
        [
          'Your hiring tool ranks CVs automatically',
          'Ask HR how it scores, and read the ones it rejected as well. You may find your best person there.',
        ],
        [
          'A fake video of a colleague is going round',
          'Don’t forward it. Tell HR or your manager. The course Respect at Work covers this.',
        ],
        [
          'A student on placement did the whole report with AI',
          'Talk about what they learned. Ask them to explain it to you without the page.',
        ],
      ],
      rules: [
        'We say when AI was used in {where|Where your company wants it said|reports to clients and the board}.',
      ],
      remember: {
        rule: 'AI can help. A person decides.',
        turn: 'Think of a decision you make about people. Could you explain it to them, in your own words?',
      },
      questions: [
        {
          ask: 'An AI tool gives a candidate a low score. What should happen?',
          options: [
            'A person reads the CV and decides',
            'The candidate is rejected',
            'The tool is asked to score it again',
          ],
          why: 'Tools repeat bias they learned from. A named person must decide, and be able to say why.',
          hint: 'Who has to explain the decision?',
        },
        {
          ask: 'Your client asks if AI helped write the report. It did. What do you say?',
          options: [
            '“Yes, with the first draft. I checked every figure.”',
            '“No.”',
            '“I can’t discuss how we work.”',
          ],
          why: 'Honest, and it shows what you added. Being found out later costs far more.',
          hint: 'What breaks trust?',
        },
        {
          ask: 'A colleague makes a funny fake video of the boss for the staff group. What’s right?',
          options: [
            'Don’t share it, and tell them to take it down',
            'Share it only in the small group',
            'Share it with “AI-made” written on it',
          ],
          why: 'It’s someone’s face and voice, used without a yes. As a joke, it can still hurt and can still travel.',
          hint: 'Did the boss say yes?',
        },
      ],
    },
    // ----------------------------------------------------------------- AI-08
    {
      code: 'AI-08',
      title: 'Bring it to your team',
      when: 'Your team is starting to use AI, or already is',
      aim: 'Agree simple rules, start with one task, and see whether it really helps.',
      facts: [
        ['Who', 'Managers and team leads'],
        ['Where', 'Team meeting'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'A one-page rule'],
      ],
      slides: [
        {
          title: 'They’re already using it',
          points: [
            'Someone in your team uses AI today, probably on **their own phone and account.** Ask, without blame.',
            'If you ban it, **it goes quiet, not away.** Then nobody asks what’s safe.',
            'Rules on **one page** that people remember beat ten pages nobody opens.',
          ],
          picture: scene(
            'Naledi asks the team who’s already using AI, and nobody gets in trouble for saying yes',
            [
              talk(
                us(
                  'Naledi',
                  'Who’s used ChatGPT or something like it for work? No trouble, I use it too.',
                  1,
                ),
                them('Joseph', 'Me, for replies to customers.'),
                them('Rita', 'Me… I pasted the stock list once.', 2),
                us(
                  'Naledi',
                  'Thank you. That’s why we need one page of rules.',
                  3,
                ),
              ),
            ],
          ),
        },
        {
          title: 'The one page',
          points: [
            '**Which tool** we use, and which account.',
            '**What never goes in:** people’s details, passwords, contracts, unpublished prices.',
            '**What’s always checked**, and by whom: anything to customers, any figure, any law.',
            '**Who to ask**, and that owning up to a mistake is always safe.',
          ],
          picture: paper('A one-page team rule for using AI', [
            head('How we use AI', { tag: tag('One page', 'green') }),
            facts(
              ['Tool', 'Company Copilot account', 1],
              ['Never in', 'People, passwords, contracts, new prices', 2],
              ['Always checked', 'Customers, figures, laws', 3],
              ['Ask', 'Naledi. Mistakes are safe to report.', 4],
            ),
          ]),
        },
        {
          title: 'Start with one task',
          points: [
            'Pick something **frequent, slow and low-risk**: weekly reports, product descriptions, replies to common questions.',
            'Time it **before and after**, for two weeks. Count the mistakes too.',
            'If it helps, **share the request that works** with everyone. If not, stop, and try another.',
          ],
          tip: 'Decide together what the saved time is for: more visits to customers, or going home on time.',
          picture: paper(
            'Two weeks of testing: a weekly report takes 25 minutes instead of 90, with one mistake caught',
            [
              head('Test: weekly report'),
              stats(
                ['Before', '90 min', 'each week', 2],
                ['With AI', '25 min', 'with checks', 2],
                ['Mistakes', '1', 'caught in check', 2],
              ),
              lines(
                ['Picked because', 'Weekly, slow, low risk', { mark: 1 }],
                ['Request that works', 'Pinned in the team chat', { mark: 3 }],
              ),
            ],
          ),
        },
      ],
      never: [
        'Punish someone for admitting they pasted the wrong thing.',
        'Pay for ten tools before one task has worked.',
        'Expect twice the work because people now have AI.',
      ],
      trouble: [
        [
          'Some people refuse to try it',
          'Pair them with someone who likes it, on one small task of their own. Don’t force it.',
        ],
        [
          'Work is faster, but worse',
          'Check the check. Someone’s skipping it. Go back to one task until the quality returns.',
        ],
        [
          'The team trusts it too much',
          'Bring a wrong answer to the next meeting and ask everyone to find the mistake.',
        ],
      ],
      rules: [
        'Our AI rules are kept in {where|Where your AI rules are|the staff handbook}, and looked at again every {often|How often they’re reviewed|six months}.',
      ],
      remember: {
        rule: 'One tool, one page, one task first.',
        turn: 'Ask your team this week who already uses AI, and for what. Then just listen.',
      },
      questions: [
        {
          ask: 'Why not simply ban AI?',
          options: [
            'People will use it quietly, and nobody will ask what’s safe',
            'It’s against the law to ban it',
            'It would slow the internet down',
          ],
          why: 'Clear rules make it safe to ask. A ban makes it safe only to hide.',
          hint: 'What do people do with a ban?',
        },
        {
          ask: 'Which task is best to start with?',
          options: [
            'A weekly report that’s slow and low-risk',
            'Deciding pay rises',
            'Writing the company’s safety rules',
          ],
          why: 'It comes round often, so you learn quickly, and a mistake is easy to catch.',
          hint: 'Frequent, slow and…?',
        },
      ],
    },
  ],
};
