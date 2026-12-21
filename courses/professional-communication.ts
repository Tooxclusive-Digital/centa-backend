import {
  cell,
  chat,
  checks,
  facts,
  file,
  head,
  lines,
  note,
  paper,
  phone,
  right,
  scene,
  split,
  table,
  tag,
  talk,
  them,
  us,
  wrong,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/**
 * Written by Centa for Nigerian workplaces, where most work talk happens on
 * WhatsApp and the phone, and a good deal still by email. What works comes
 * from plain-language writing guidance and research on how people read at
 * work: they skim, so the point has to come first.
 */
export const professionalCommunication: CourseSource = {
  slug: 'professional-communication',
  title: 'Professional Communication',
  category: 'Workplace skills',
  summary:
    'How to be clear and taken seriously at work: the point first, emails that get answered, WhatsApp without the chaos, calls and meetings that end with a decision, asking and saying no, putting things in writing, and fixing it when a message goes wrong.',
  audience: 'Everyone at work',
  suggestedRoles: [
    'all staff',
    'administrator',
    'office assistant',
    'officer',
    'executive assistant',
    'supervisor',
    'team lead',
    'manager',
  ],
  colour: 'green',
  addedOn: '2026-12-21',
  sample: 'PC-03',
  lessons: [
    // ----------------------------------------------------------------- PC-01
    {
      code: 'PC-01',
      title: 'Say the point first',
      when: 'Every message, call or update',
      aim: 'Put what you need at the start, in plain words, so busy people understand you in one reading.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Email, WhatsApp, calls, meetings'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Point, reason, ask'],
      ],
      slides: [
        {
          title: 'Three paragraphs, still no point',
          points: [
            'Emeka needs his manager to approve a ₦180,000 repair **by Thursday**. He writes the story of the broken freezer first.',
            'Mrs Bello reads two lines on her phone, between meetings, and moves on. The approval comes on Monday, too late.',
            'People skim. Whatever is at the top is what they read.',
          ],
          picture: phone(
            'Emeka’s long WhatsApp message starts with the history of the freezer. The ask is hidden at the end, and his manager replies days later.',
            [
              head('Mrs Bello'),
              chat(
                [
                  'us',
                  'Good morning ma. On Monday the freezer started making a noise, then on Tuesday the technician came and said the compressor is weak, and he said it could last some weeks but maybe not, and the fish…',
                ],
                [
                  'us',
                  '…so if you can approve ₦180,000 by Thursday that would be good.',
                ],
                ['them', 'Sorry, just seeing this. What do you need?'],
              ),
              note(
                'The ask was at the bottom. It was read on Monday.',
                'red',
                2,
              ),
            ],
          ),
        },
        {
          title: 'Point, reason, ask',
          points: [
            '**Point:** what this is about, in one line. “I need ₦180,000 approved for the freezer repair.”',
            '**Reason:** the one fact that makes it matter. “Without it, ₦600,000 of stock is at risk.”',
            '**Ask:** exactly what you need from them, and by when. “Can you approve by Thursday 12?”',
            'Detail goes after, for anyone who wants it.',
          ],
          picture: phone(
            'The same message rewritten: point, reason and ask in three short lines, with the detail after. Mrs Bello approves in ten minutes.',
            [
              head('Mrs Bello'),
              chat(
                [
                  'us',
                  'Good morning ma. I need ₦180,000 approved for the freezer repair.',
                ],
                [
                  'us',
                  'Without it, about ₦600,000 of frozen stock is at risk.',
                ],
                [
                  'us',
                  'Can you approve by Thursday 12? Quote attached. Details below if needed.',
                ],
                ['them', 'Approved. Thanks Emeka.'],
              ),
              note('Point, reason, ask. Answered in ten minutes.', 'green', 4),
            ],
          ),
        },
        {
          title: 'Plain words win',
          points: [
            'Some office phrases are so common we stop noticing that they say very little.',
            '**“Kindly revert”** becomes **“Please reply by Friday.”** **“Do the needful”** becomes the thing you actually need.',
            'Short sentences. One idea each. Numbers, names and dates instead of “soon”, “some” and “the issue”.',
          ],
          tip: 'Read it as if you’re the busiest person who’ll get it. Could they act on it after one reading?',
          picture: paper(
            'Common office phrases beside plain versions: kindly revert, do the needful, at your earliest convenience, as discussed',
            [
              head('Say what you mean'),
              table(
                ['Instead of', 'Try'],
                [
                  [
                    cell('Kindly revert', { red: true }),
                    cell('Please reply by Friday', { mark: 2 }),
                  ],
                  [
                    cell('Do the needful', { red: true }),
                    cell('Please sign the form and send it to Ngozi', {
                      mark: 2,
                    }),
                  ],
                  [
                    cell('At your earliest convenience', { red: true }),
                    'By 3 pm today, if you can',
                  ],
                  [
                    cell('The issue we discussed', { red: true }),
                    cell('The late payment from Danjuma Stores', { mark: 3 }),
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'Check it landed',
          points: [
            '“Do you understand?” almost always gets **yes**, whether they do or not.',
            'Ask them to say back the plan: **“So what will you do first?”**',
            'For anything important, follow a conversation with a one-line message: what was agreed, who does what, by when.',
          ],
          picture: scene(
            'Ngozi asks Tunde to say back the plan instead of asking if he understands, and he gets the date wrong, which they fix',
            [
              split(
                [
                  wrong(
                    'Asks “understand?”',
                    [
                      talk(
                        us('Ngozi', 'Do you understand?'),
                        them('Tunde', 'Yes ma.'),
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  right(
                    'Asks for the plan',
                    [
                      talk(
                        us('Ngozi', 'So what will you do first?'),
                        them('Tunde', 'Send the invoices on Friday.'),
                        us(
                          'Ngozi',
                          'Today, please. Friday is when they’re due.',
                        ),
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note('One line after: “Invoices out today, Tunde.”', 'green', 3),
            ],
          ),
        },
      ],
      never: [
        'Bury the ask at the end of a long message.',
        'Write “ASAP” instead of a time.',
        'Assume “yes” means they understood.',
      ],
      trouble: [
        [
          'There really is a lot to explain',
          'Still put the point and the ask first. Then the detail, in short paragraphs or a list.',
        ],
        [
          'The person you’re writing to is very senior',
          'Even more reason to be brief. Respect is in the greeting and the tone, not the length.',
        ],
        [
          'You don’t know what you want yet',
          'Say that, and ask for what you need to decide: “I need ten minutes with you to choose between two quotes.”',
        ],
      ],
      remember: {
        rule: 'Point, reason, ask. Then detail.',
        turn: 'Rewrite the next message you send so the first line says what you need and by when.',
      },
      questions: [
        {
          ask: 'You need your manager to approve a purchase by Thursday. What goes in the first line?',
          options: [
            'What you need approved, and that you need it by Thursday',
            'A full explanation of why the purchase is needed',
            'A polite greeting and an apology for disturbing them',
          ],
          why: 'Busy people read the top. If the ask is there, they can act at once.',
          hint: 'What do you want them to do after reading one line?',
        },
        {
          ask: 'Which is the clearest version?',
          options: [
            '“Please send the signed form to Ngozi by 3 pm.”',
            '“Kindly do the needful on the form at your earliest convenience.”',
            '“Kindly revert on the issue we discussed ASAP.”',
          ],
          why: 'It says what, to whom and by when, in plain words.',
          hint: 'Which one could you act on without asking a question?',
        },
        {
          ask: 'You’ve explained a task to Tunde. What’s the best way to check he’s understood?',
          options: [
            'Ask him what he’ll do first',
            'Ask him if he understands',
            'Explain it to him a second time',
          ],
          why: 'Saying the plan back shows what he actually understood, and catches mistakes early.',
          hint: 'Which question can’t be answered with just “yes”?',
        },
      ],
    },
    // ----------------------------------------------------------------- PC-02
    {
      code: 'PC-02',
      title: 'Emails that get answered',
      when: 'Writing to someone who gets many emails',
      aim: 'Write emails whose subject and first line tell people what you need, so they reply sooner and nothing gets lost.',
      facts: [
        ['Who', 'Anyone who uses email'],
        ['Where', 'Email'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'An email that works every time'],
      ],
      slides: [
        {
          title: 'The subject line does half the work',
          points: [
            'Most people decide from the subject whether to open an email now or later.',
            'Say **what it is** and **what you need**: “Approval needed: Ikeja rent, by Thursday”.',
            'Not “Hello”, “Update” or “Urgent!!!”. Those get opened last.',
          ],
          picture: paper(
            'An inbox with vague subject lines beside clear ones that say what is needed and by when',
            [
              head('Inbox', { tag: tag('14 unread', 'blue') }),
              table(
                ['From', 'Subject'],
                [
                  ['Emeka', cell('Hello', { red: true })],
                  ['Chioma', cell('Urgent!!!', { red: true })],
                  [
                    'Tunde',
                    cell('Approval needed: Ikeja rent, by Thursday', {
                      mark: 2,
                    }),
                  ],
                  [
                    'Ngozi',
                    cell('For your information: December payroll dates', {
                      mark: 2,
                    }),
                  ],
                ],
              ),
              note('Clear subjects are opened first.', 'green', 3),
            ],
          ),
        },
        {
          title: 'One email, one topic, the ask first',
          points: [
            '**Open with the ask,** then the reason, then any detail. The same as point, reason, ask.',
            'One topic per email. Two questions in one email usually get one answer.',
            'If there’s a deadline, put it in the subject **and** the first line.',
            'Name attachments so people know what they are: “Ikeja rent quote 2027.pdf”, not “scan001.pdf”.',
          ],
          picture: paper(
            'A short email with a clear subject, the ask in the first line, a reason, one named attachment and a sign-off',
            [
              head('Approval needed: Ikeja rent, by Thursday'),
              lines(
                ['To', 'Mrs Bello'],
                [
                  'Good morning ma,',
                  '',
                  {
                    small:
                      'Please could you approve the Ikeja shop rent of ₦4.2m for 2027 by Thursday?',
                    mark: 1,
                  },
                ],
                [
                  '',
                  '',
                  {
                    small:
                      'The landlord holds the price until Friday. After that it goes up 15%.',
                    mark: 2,
                  },
                ],
                ['', '', { small: 'Thank you, Tunde', mark: 2 }],
              ),
              file('Ikeja rent quote 2027.pdf', 'Landlord’s quote, signed', 4),
            ],
          ),
        },
        {
          title: 'To, Cc, Bcc and Reply all',
          points: [
            '**To:** people who need to act. **Cc:** people who need to know, but not act.',
            '**Bcc:** to hide addresses, such as when emailing many customers at once. Never put customers in To or Cc together.',
            '**Reply all** only when everyone on the email needs your answer. “Thanks!” to forty people is noise.',
          ],
          careful:
            'Emailing customers in To or Cc shows each of them everyone else’s address. That’s their personal data, shared without asking.',
          picture: paper(
            'Who goes in To, Cc and Bcc: the person who acts, the person who needs to know, and customers hidden from each other',
            [
              head('Who goes where'),
              lines(
                ['To', 'Mrs Bello', { mark: 1, small: 'She needs to approve' }],
                [
                  'Cc',
                  'Ngozi, Finance',
                  { mark: 1, small: 'She needs to know, to pay' },
                ],
                [
                  'Bcc',
                  '120 customers',
                  { mark: 2, small: 'They can’t see each other’s address' },
                ],
              ),
              note('Reply all only if everyone needs your answer.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'Tone, and how fast to reply',
          points: [
            'Greet, thank and sign off: **“Good morning ma… Thank you… Tunde.”** Courtesy costs nothing and is noticed.',
            'Capitals read as shouting. Lots of exclamation marks read as panic.',
            'Reply within one working day, **even if it’s only to say when you’ll answer properly.**',
          ],
          tip: 'If you’re angry, write it, don’t send it. Read it again in an hour.',
          picture: paper(
            'A quick holding reply: thank you, I’m checking with the supplier, you’ll have the answer by Wednesday',
            [
              head('Re: Delivery dates for January'),
              lines(
                [
                  'Good afternoon Chioma,',
                  '',
                  {
                    small:
                      'Thank you. I’m checking with the supplier and will send you the dates by Wednesday.',
                    mark: 3,
                  },
                ],
                ['', '', { small: 'Best wishes, Tunde', mark: 1 }],
              ),
              note(
                'Sent the same day. The full answer can follow.',
                'green',
                3,
              ),
            ],
          ),
        },
      ],
      never: [
        'Put many customers’ addresses in To or Cc.',
        'Send an email in capitals, or in anger.',
        'Leave an email unanswered for days because you don’t have the full answer yet.',
      ],
      trouble: [
        [
          'You sent it to the wrong person',
          'Tell them quickly and ask them to delete it. If it had personal or money details in it, tell your manager.',
        ],
        [
          'Nobody has replied',
          'After the deadline, send a short follow-up with the ask in the first line, or call.',
        ],
        [
          'An email thread has gone on too long',
          'Stop writing. Call, or meet for ten minutes, and send the outcome in one email.',
        ],
      ],
      remember: {
        rule: 'Subject says what and when. Ask first.',
        turn: 'Look at the last five emails you sent. Rewrite the subject line of one so it says what you need and by when.',
      },
      rules: [
        'We reply to emails within {reply|How fast you reply to email|one working day}.',
        'Emails to many customers are sent from {sender|The address group emails go from|info@ our company} with everyone in Bcc.',
      ],
      questions: [
        {
          ask: 'Which subject line will get your email opened soonest?',
          options: [
            '“Approval needed: Ikeja rent, by Thursday”',
            '“URGENT!!! Please read”',
            '“Hello ma, a quick one”',
          ],
          why: 'It says what the email is and what you need, so it can be dealt with straight away.',
          hint: 'Which one could be answered without opening it first?',
        },
        {
          ask: 'You’re emailing 120 customers about new opening hours. Where do their addresses go?',
          options: ['Bcc', 'To', 'Cc'],
          why: 'Bcc hides their addresses from each other. In To or Cc, everyone sees everyone’s email.',
          hint: 'Should customers see each other’s addresses?',
        },
        {
          ask: 'Chioma emails a question you can’t answer until you hear from a supplier. What do you do today?',
          options: [
            'Reply to say you’re checking, and when she’ll have the answer',
            'Wait until you have the full answer, then reply',
            'Forward it to the supplier and copy her in',
          ],
          why: 'A holding reply tells her it’s in hand, and when to expect the answer.',
          hint: 'What does silence tell Chioma?',
        },
      ],
    },
    // ----------------------------------------------------------------- PC-03
    {
      code: 'PC-03',
      title: 'WhatsApp at work',
      when: 'Every day, in work groups and chats',
      aim: 'Use WhatsApp at work so messages are clear, decisions don’t get lost, people get their evenings, and private information stays private.',
      facts: [
        ['Who', 'Everyone on a work group or chat'],
        ['Where', 'WhatsApp, and chats like it'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Group rules your team can agree'],
      ],
      slides: [
        {
          title: 'The right chat for the message',
          points: [
            '**Team group:** news and updates everyone needs. **Direct chat:** anything about one person or one task.',
            'Never discuss someone’s performance, pay or health in a group.',
            'Keep each group to its purpose. A shift group full of greetings and jokes hides the one message about tomorrow’s rota.',
          ],
          picture: phone(
            'A team group full of greetings and stickers, where the message about tomorrow’s changed opening time is easy to miss',
            [
              head('Ikeja team', { tag: tag('18 members', 'grey') }),
              chat(
                ['them', 'Good morning family 🌞🌞'],
                ['them', '🙏🙏🙏'],
                ['us', 'Tomorrow we open at 7, not 8. Delivery at 7:15.'],
                ['them', 'Happy birthday Halima!! 🎂🎉'],
                ['them', 'Amen 🙏'],
              ),
              note(
                'The rota change is buried. Three people come at 8.',
                'red',
                3,
              ),
            ],
          ),
        },
        {
          title: 'Voice notes: quick yes, instructions no',
          points: [
            'Voice notes are fine for a quick reply. They’re poor for **instructions, numbers or decisions**.',
            'People can’t skim them, search them or listen in a meeting or on a noisy bus.',
            'If you must send one, keep it under a minute, and **follow it with one line of text**: the date, the amount, the decision.',
          ],
          picture: phone(
            'A four-minute voice note about a stock count, followed by a one-line text with the date, the time and who does what',
            [
              head('Emeka'),
              chat(
                ['them', '🎤 Voice message, 4:12'],
                ['us', 'Sorry, I’m in a meeting. What’s the key point?'],
                [
                  'them',
                  'Stock count Saturday 7 am. You do the fridges, Tunde does the store.',
                ],
              ),
              note(
                'Four minutes of audio. One line of text was what mattered.',
                'amber',
                3,
              ),
            ],
          ),
        },
        {
          title: 'Evenings, weekends and “seen”',
          points: [
            'Agree working hours for messages. Outside them, **only urgent things**, and say why it’s urgent.',
            'Write it now and **schedule it**, or send it in the morning. Your evening is someone else’s evening too.',
            'Blue ticks mean seen, not agreed. If you need an answer, ask a question and give a time.',
          ],
          tip: 'Managers set the tone. If you message at midnight, your team will think they’re expected to answer at midnight.',
          picture: phone(
            'A manager’s message at 11 pm that isn’t urgent, beside the same message sent at 8 am',
            [
              head('Ikeja team'),
              split(
                [
                  wrong(
                    '11:40 pm',
                    [
                      chat([
                        'us',
                        'Please remember the shelf labels tomorrow.',
                      ]),
                    ],
                    1,
                  ),
                ],
                [
                  right(
                    '8:00 am',
                    [
                      chat([
                        'us',
                        'Shelf labels today, please, before 12. Thanks!',
                      ]),
                    ],
                    2,
                  ),
                ],
              ),
              note('Seen isn’t agreed. Ask, and give a time.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'Private things stay private',
          points: [
            'Customer phone numbers, account details, ID cards and payslips **don’t go in groups** or personal chats.',
            'Don’t forward screenshots of colleagues’ messages, complaints or salaries.',
            'Check the chat name **before** you press send. The wrong group is the most common mistake there is.',
          ],
          careful:
            'If you post something private in the wrong group, delete it for everyone at once, and tell your manager.',
          picture: phone(
            'A photo of a customer’s ID card about to be posted in a team group, and the right place for it instead',
            [
              head('Ikeja team', { tag: tag('18 members', 'grey') }),
              chat(['us', '📷 Photo: customer ID card, for the account']),
              note(
                'Wrong place. 18 people now have a stranger’s ID.',
                'red',
                1,
              ),
              note(
                'Right place: upload it to the customer’s file, then delete the photo.',
                'green',
                2,
              ),
            ],
          ),
        },
      ],
      never: [
        'Discuss one person’s performance, pay or health in a group.',
        'Post customer or staff personal details in a chat.',
        'Send instructions only as a long voice note.',
      ],
      trouble: [
        [
          'A group has become all greetings and jokes',
          'Agree a second group for chat, and keep the work group for work. Most teams are relieved.',
        ],
        [
          'Your manager messages late every night',
          'Ask, politely, which messages need an answer that night. Agree the rest can wait for morning.',
        ],
        [
          'Someone posts something offensive',
          'Don’t reply in the group. Tell the group admin or your manager, and keep a screenshot for them.',
        ],
      ],
      remember: {
        rule: 'Right chat, one clear line, kept private.',
        turn: 'Look at your team group. Is there one message from this week that got lost? Suggest one group rule to fix it.',
      },
      rules: [
        'Work messages are sent between {hours|Your hours for work messages|7 am and 7 pm}, unless it’s urgent.',
        'Our team group is for {group_for|What the team group is for|rotas, updates and urgent news}.',
        'Customer details are kept in {where|Where customer details belong|the customer’s file, never in chats}.',
      ],
      questions: [
        {
          ask: 'You need to tell Tunde his work this month hasn’t been good enough. Where?',
          options: [
            'In person, or in a direct conversation, never the group',
            'In the team group, so everyone knows the standard',
            'In a long voice note, so your tone comes across',
          ],
          why: 'Feedback about one person is private. A group turns it into a public telling-off.',
          hint: 'Who needs to hear it?',
        },
        {
          ask: 'Your manager sends a five-minute voice note with tomorrow’s instructions. What helps most?',
          options: [
            'Asking for the key points in one line of text',
            'Listening to it again later to remember the details',
            'Replying with a voice note of your own',
          ],
          why: 'Instructions need to be read, checked and found again. One line of text does that.',
          hint: 'How will you check the time tomorrow morning?',
        },
        {
          ask: 'You remember at 11 pm that the team should bring their badges tomorrow. What do you do?',
          options: [
            'Schedule it, or send it first thing in the morning',
            'Send it now, before you forget',
            'Send it now, and ask everyone to reply to confirm',
          ],
          why: 'It isn’t urgent tonight. Sending it at 11 pm tells the team they’re on call.',
          hint: 'Does anyone need to act on it before morning?',
        },
      ],
    },
    // ----------------------------------------------------------------- PC-04
    {
      code: 'PC-04',
      title: 'Phone and video calls',
      when: 'Answering, making and joining calls',
      aim: 'Answer professionally, take messages nobody has to chase, and run calls that end with clear next steps, even on a weak network.',
      facts: [
        ['Who', 'Everyone who takes or makes calls'],
        ['Where', 'Phone, WhatsApp call, Zoom, Teams'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'A message slip that works'],
      ],
      slides: [
        {
          title: 'Answer like you mean it',
          points: [
            'Say the company, your name and an offer to help: **“Good morning, Prime Foods, this is Halima. How can I help?”**',
            'Answer by the third ring. Smile: people can hear it.',
            'If you have to put someone on hold, ask first, and come back within a minute, even just to say you’re still checking.',
          ],
          picture: scene(
            'Halima answers the phone with the company, her name and an offer to help, and asks before putting the caller on hold',
            [
              talk(
                us(
                  'Halima',
                  'Good morning, Prime Foods, this is Halima. How can I help?',
                  1,
                ),
                them('Caller', 'I want to check my delivery for today.'),
                us(
                  'Halima',
                  'Of course. May I put you on hold for a minute while I check?',
                  3,
                ),
                them('Caller', 'Okay.'),
              ),
            ],
          ),
        },
        {
          title: 'A message nobody has to chase',
          points: [
            'Write five things: **who called, their number, what it’s about, what they want, and by when.**',
            'Read the number back. One wrong digit and the message is useless.',
            'Pass it on the way the person prefers, and tell the caller who will call them, and when.',
          ],
          picture: paper(
            'A complete phone message: who called, number, what about, what they want, by when, and who took it',
            [
              head('Phone message', { tag: tag('For Ngozi', 'blue') }),
              facts(
                ['Who', 'Mr Adeyemi, Lekki Foods', 1],
                ['Number', '0803 555 0142 (read back)', 2],
                ['About', 'Invoice 2231, paid twice', 1],
                ['Wants', 'A refund of the second payment', 1],
                ['By when', 'Call him before 4 pm today', 1],
                ['Taken by', 'Halima, 10:20 am', 3],
              ),
            ],
          ),
        },
        {
          title: 'Weak networks and dropped calls',
          points: [
            'Start important calls with: **“If we get cut off, I’ll call you straight back.”** Then do it.',
            'Say key numbers twice, and in pieces: “one-eight-zero, thousand. One hundred and eighty thousand.”',
            'If the line is bad, stop and agree to move to text for the details.',
          ],
          picture: phone(
            'A call drops in the middle. Emeka calls straight back as agreed, then confirms the amount by text.',
            [
              head('Call with Mr Adeyemi'),
              chat(
                ['note', 'Call dropped, 2:14 pm'],
                ['us', 'Calling you back now, as agreed.'],
                ['us', 'To confirm: ₦180,000 refund, sent today by 5 pm.'],
                ['them', 'Received the message. Thank you.'],
              ),
              note('Numbers confirmed in writing, not just heard.', 'green', 2),
            ],
          ),
        },
        {
          title: 'Video calls',
          points: [
            '**Join a minute early,** with your name shown properly, not “Samsung A14”.',
            '**Mute** when you’re not speaking. Find a quiet place; if you can’t, say so at the start.',
            'Camera on if the meeting expects it and your data allows; if not, say why at the start.',
            '**End with next steps:** “So: Ngozi sends the figures Friday, I confirm the date Monday.”',
          ],
          tip: 'Video uses a lot of data. On a weak network, audio only is better than a frozen screen.',
          picture: paper(
            'A video call checklist: join early, proper name, muted, quiet place, camera or a reason, next steps at the end',
            [
              head('Before and during a video call'),
              checks(
                ['Joined at 9:59 for a 10:00 call', true, 1],
                ['Name shows “Halima Musa, Prime Foods”', true, 1],
                ['Muted when not speaking', true, 2],
                ['Camera off, said why: poor network', true, 3],
                ['Ended with who does what, by when', true, 4],
              ),
            ],
          ),
        },
      ],
      never: [
        'Answer with just “Hello?”',
        'Leave someone on hold for minutes with no word.',
        'Take a message without a number or a time.',
      ],
      trouble: [
        [
          'The caller is angry before you’ve said anything',
          'Let them finish, then use what you learned in Customer Service: Difficult Situations.',
        ],
        [
          'The person they want is not available',
          'Don’t say where they are. Say they’re not available, and offer to take a message or help yourself.',
        ],
        [
          'You can’t hear them',
          'Say so early: “The line is bad. Can I call you back, or can you send me a message?”',
        ],
      ],
      remember: {
        rule: 'Who, number, what, wants, by when.',
        turn: 'Put five lines on a sticky note by your phone: who, number, about, wants, by when. Use it on your next message.',
      },
      rules: [
        'We answer the phone with: {greeting|How your team answers the phone|“Good morning, Prime Foods, this is …. How can I help?”}',
        'Messages are passed on by {how|How phone messages are passed on|WhatsApp to the person, within 10 minutes}.',
      ],
      questions: [
        {
          ask: 'Which message can Ngozi act on without calling anyone back?',
          options: [
            'Mr Adeyemi, 0803 555 0142, invoice paid twice, wants a refund, call by 4 pm',
            'Mr Adeyemi called about an invoice. Please call him',
            'Someone from Lekki Foods called, said it’s urgent',
          ],
          why: 'It has who, the number, what it’s about, what they want and by when.',
          hint: 'Which one has a number and a time?',
        },
        {
          ask: 'You’re about to agree a ₦180,000 refund on a weak line. What do you do?',
          options: [
            'Say the amount clearly, then confirm it by text',
            'Say it quickly before the line drops',
            'Agree it on the call, and trust you both heard it',
          ],
          why: 'Money said on a bad line is easily misheard. Writing it down removes the doubt.',
          hint: 'What if one of you heard ₦18,000?',
        },
        {
          ask: 'How should a video call end?',
          options: [
            'With who does what, and by when',
            'With everyone saying thank you and goodbye',
            'With the organiser saying notes will follow',
          ],
          why: 'Without next steps, everyone leaves with a different idea of what was agreed.',
          hint: 'What do people need to do after the call?',
        },
      ],
    },
    // ----------------------------------------------------------------- PC-05
    {
      code: 'PC-05',
      title: 'Meetings worth having',
      when: 'Calling, running or joining a meeting',
      aim: 'Hold fewer, shorter meetings that end with decisions and actions everyone can see.',
      facts: [
        ['Who', 'Anyone who calls or joins meetings'],
        ['Where', 'In person, or on a call'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'An agenda and notes template'],
      ],
      slides: [
        {
          title: 'Does it need a meeting?',
          points: [
            '**Sharing news?** A message is faster. **Deciding something together, or solving a problem?** That’s a meeting.',
            'Invite only people who decide, do, or know something needed. Others can read the notes.',
            'Shorter is better. Thirty minutes often does what sixty would.',
          ],
          picture: paper(
            'Three needs: share news, decide something, solve a problem, and which of them needs a meeting',
            [
              head('Message or meeting?'),
              lines(
                ['Share the new opening hours', 'Message', { mark: 1 }],
                [
                  'Choose between two suppliers',
                  'Meeting',
                  { mark: 1, strong: true },
                ],
                [
                  'Find out why deliveries are late',
                  'Meeting',
                  { mark: 1, strong: true },
                ],
              ),
              note('Invite who decides, does, or knows.', 'blue', 2),
              note('Book 30 minutes, not 60.', 'green', 3),
            ],
          ),
        },
        {
          title: 'An agenda that says what you’ll leave with',
          points: [
            'Send it the day before: **the purpose, the topics, and what you want to decide.**',
            'Write each topic as a question: not “Suppliers”, but **“Which supplier do we use from January?”**',
            'Put the most important topic first, while people are fresh.',
          ],
          picture: paper(
            'An agenda with a purpose, topics written as questions and times, sent the day before',
            [
              head('Monday 10:00, 30 minutes', {
                tag: tag('Sent Friday', 'green'),
              }),
              lines(
                ['Purpose', 'Agree the January supply plan', { mark: 1 }],
                [
                  'Which supplier do we use from January?',
                  '15 min',
                  { mark: 2 },
                ],
                ['Who checks deliveries on Saturdays?', '10 min', { mark: 2 }],
                ['Anything else', '5 min', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Run it: start on time, finish on time',
          points: [
            '**Start on time,** even if people are missing. Waiting rewards lateness.',
            'Keep to the topic. Park anything else: “Good point, let’s take it after.”',
            'Give everyone a chance to speak, especially the quietest. Ask them by name.',
            '**Before you close, read out the decisions and actions:** who, what, by when.',
          ],
          picture: scene(
            'Ngozi starts on time, parks an off-topic point, asks Halima for her view and reads the actions back at the end',
            [
              talk(
                us('Ngozi', 'It’s ten o’clock, let’s start.', 1),
                them('Tunde', 'Can we talk about the staff bus?'),
                us(
                  'Ngozi',
                  'Good point, let’s take it after. Halima, what do you think about the suppliers?',
                  3,
                ),
                us(
                  'Ngozi',
                  'So: Okoro Supplies from January. Tunde tells them by Wednesday.',
                  4,
                ),
              ),
              note('Parked: staff bus, for next week.', 'grey', 2),
            ],
          ),
        },
        {
          title: 'Notes the same day',
          points: [
            'Send notes within a few hours: **decisions, actions with owners and dates, and anything parked.**',
            'Not a record of who said what. Five lines is plenty.',
            'Start the next meeting by checking last time’s actions.',
          ],
          picture: phone(
            'Meeting notes sent on the team group the same afternoon: one decision, two actions with owners and dates, one parked item',
            [
              head('Supply team'),
              chat(
                [
                  'us',
                  'Notes, Monday’s meeting. Decided: Okoro Supplies from 2 January.',
                ],
                [
                  'us',
                  'Tunde: tell Okoro and the old supplier, by Wednesday. Halima: Saturday delivery checks, from 4 January.',
                ],
                ['us', 'Parked: the staff bus, for next week.'],
                ['them', 'Noted, will do by Wednesday.'],
              ),
              note('Sent at 2 pm. Decisions, actions, parked.', 'green', 1),
            ],
          ),
        },
      ],
      never: [
        'Hold a meeting without saying what it’s for.',
        'Wait twenty minutes for latecomers.',
        'End without actions, owners and dates.',
      ],
      trouble: [
        [
          'The most senior person keeps going off topic',
          'Say it kindly: “Sir, shall we park that and come back to it, so we finish the supplier decision?”',
        ],
        [
          'The meeting ends with no decision',
          'Agree who will decide, and by when. That’s still a decision.',
        ],
        [
          'People don’t do their actions',
          'Check the actions at the start of every meeting. People do what gets checked.',
        ],
      ],
      remember: {
        rule: 'Purpose first. Actions last. Notes today.',
        turn: 'For your next meeting, write the topics as questions, and send them the day before.',
      },
      rules: [
        'Meeting notes are sent within {notes|How soon notes are sent|three hours} to {where|Where notes are sent|the team group}.',
      ],
      questions: [
        {
          ask: 'You need to tell twelve people about new opening hours. What’s best?',
          options: [
            'A clear message to everyone',
            'A 30-minute meeting so you can explain',
            'A meeting with the managers, who then tell their teams',
          ],
          why: 'Sharing news doesn’t need a meeting. A clear message reaches everyone at once.',
          hint: 'Is anything being decided?',
        },
        {
          ask: 'Which agenda item will lead to a decision?',
          options: [
            '“Which supplier do we use from January?”',
            '“Suppliers”',
            '“Update on suppliers from Tunde”',
          ],
          why: 'A question says what the meeting must answer. A word only says what you’ll talk about.',
          hint: 'Which one tells you when you’re finished?',
        },
        {
          ask: 'The meeting is over. What goes in the notes?',
          options: [
            'Decisions, actions with owners and dates, and what was parked',
            'A full account of what each person said',
            'Only the decisions, since everyone was there',
          ],
          why: 'People need to know what was decided and what they must do. The rest is noise.',
          hint: 'What will people need to look up next week?',
        },
      ],
    },
    // ----------------------------------------------------------------- PC-06
    {
      code: 'PC-06',
      title: 'Ask, say no, and push back',
      when: 'You need help, can’t take more on, or see a problem',
      aim: 'Ask for help in a way people can say yes to, say no without damaging trust, and raise a concern with someone senior respectfully.',
      facts: [
        ['Who', 'Everyone, at every level'],
        ['Where', 'Conversations and messages'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Words for three hard moments'],
      ],
      slides: [
        {
          title: 'Ask so they can say yes',
          points: [
            'Say **what you’ve tried**, **what you need**, and **by when**: “I’ve checked the system and the invoice. I need ten minutes to work out why the totals differ, today.”',
            'Make it small and specific. “Can you help me?” is hard to say yes to.',
            'Asking early is better than missing a deadline quietly.',
          ],
          picture: scene(
            'Tunde asks Ngozi for help, saying what he’s tried, what he needs and by when, and she agrees a time',
            [
              split(
                [
                  wrong(
                    'Vague',
                    [
                      talk(
                        us('Tunde', 'Please, can you help me with something?'),
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  right(
                    'Specific',
                    [
                      talk(
                        us(
                          'Tunde',
                          'I’ve checked the system and the invoice. Can you give me ten minutes today to see why the totals differ?',
                          2,
                        ),
                        them('Ngozi', 'Yes, at 3.'),
                      ),
                    ],
                    3,
                  ),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Say no, or not now, and still help',
          points: [
            'Say what you **can** do: **“I can do it by Friday, or I can do it today if the stock report waits. Which matters more?”**',
            'Give the reason in one line. You don’t need a long excuse.',
            'Saying yes to everything, then missing deadlines, damages trust more than an honest “not today”.',
          ],
          picture: scene(
            'Mrs Bello asks Halima to do a report today. Halima explains she’s on the stock count and offers two options, and Mrs Bello chooses',
            [
              talk(
                them('Mrs Bello', 'Halima, I need the sales report today.'),
                us('Halima', 'I’m on the stock count until 4.', 2),
                us(
                  'Halima',
                  'I can send it by 6 today, or by 12 tomorrow. Which works better?',
                  1,
                ),
                them('Mrs Bello', '12 tomorrow is fine.'),
              ),
              note('An honest “not now” with options.', 'green', 3),
            ],
          ),
        },
        {
          title: 'Push back on someone senior, with respect',
          points: [
            'Ask first: **“Sir, may I raise one concern?”** Respect is in how you raise it, not in staying silent.',
            'Stick to facts and the risk to the business: **“If we change suppliers now, the January stock arrives a week late.”**',
            'Offer a way forward, then accept their decision. You’ve done your job by raising it.',
          ],
          tip: 'Raise it in private if you can. People listen better when they don’t have to defend themselves in front of others.',
          picture: scene(
            'Tunde asks Mr Adebayo, the MD, if he may raise a concern, gives the fact and the risk, and offers an option',
            [
              talk(
                us(
                  'Tunde',
                  'Sir, may I raise one concern about the supplier change?',
                  1,
                ),
                them('Mr Adebayo', 'Go ahead.'),
                us(
                  'Tunde',
                  'If we switch in December, January stock arrives a week late. Could we switch in February?',
                  2,
                ),
                them('Mr Adebayo', 'Fair. Let’s do February.'),
              ),
              note('Facts, the risk, a way forward.', 'green', 3),
            ],
          ),
        },
        {
          title: 'Raise a problem without blaming anyone',
          points: [
            'Describe **what happened** and **its effect**, not whose fault it is: “Three orders went out without invoices this week.”',
            'Suggest a fix if you have one.',
            'If it’s serious and nothing changes, take it to the next person up, and say you’ve raised it before.',
          ],
          picture: phone(
            'Halima messages her supervisor about orders leaving without invoices: what happened, the effect and a suggested fix, with no blame',
            [
              head('Funke'),
              chat(
                [
                  'us',
                  'Three orders left this week without invoices, so we couldn’t chase payment.',
                ],
                [
                  'us',
                  'Could dispatch check for an invoice before loading? Happy to set it up.',
                ],
                ['them', 'Good catch. Yes, let’s do that from Monday.'],
              ),
              note('What happened, the effect, a fix. No names.', 'green', 1),
            ],
          ),
        },
      ],
      never: [
        'Say yes to work you know you can’t finish in time.',
        'Raise a concern by complaining about it to everyone except the person who can fix it.',
        'Argue a decision in public after it’s been made.',
      ],
      trouble: [
        [
          'Two managers give you conflicting tasks',
          'Tell both, together if possible, and ask which comes first. Don’t choose for them.',
        ],
        [
          'Your concern was ignored and it matters',
          'Put it in writing, briefly, to the person and then their manager. Facts only.',
        ],
        [
          'You’re worried about seeming disrespectful',
          'Ask permission first, and use the facts. That is respectful.',
        ],
      ],
      remember: {
        rule: 'Specific asks. Honest options. Facts, not blame.',
        turn: 'Next time you’re asked for something you can’t do today, offer two options and let them choose.',
      },
      questions: [
        {
          ask: 'Which request for help is most likely to get a quick yes?',
          options: [
            '“I’ve checked both. Can you give me ten minutes today to find the difference?”',
            '“Please, I need your help with something.”',
            '“Can you look at the invoices when you’re free?”',
          ],
          why: 'It’s small, specific and shows you’ve tried. People can say yes to that.',
          hint: 'Which one says what, how long and when?',
        },
        {
          ask: 'Your manager asks for a report today, but you’re on the stock count until 4. What do you say?',
          options: [
            '“I can send it by 6 today, or by 12 tomorrow. Which is better?”',
            '“Yes, no problem,” and try to fit it in',
            '“Sorry, I can’t, I’m on the stock count.”',
          ],
          why: 'It’s honest, and gives your manager a real choice.',
          hint: 'Which answer helps your manager plan?',
        },
        {
          ask: 'You think the MD’s plan will make January stock late. What’s the best way to raise it?',
          options: [
            'Ask if you may raise a concern, then give the fact, the risk and an option',
            'Say nothing. It’s the MD’s decision',
            'Tell your colleagues it’s a bad plan',
          ],
          why: 'Raising it with facts and a way forward is respectful, and gives the MD what they need to decide.',
          hint: 'Who can actually change the plan?',
        },
      ],
    },
    // ----------------------------------------------------------------- PC-07
    {
      code: 'PC-07',
      title: 'Put it in writing',
      when: 'Decisions, money, promises and handovers',
      aim: 'Know when something must be written down, and write confirmations, handovers and reports that people can rely on.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Email, messages, reports'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'A handover anyone can pick up'],
      ],
      slides: [
        {
          title: 'If it matters, write it down',
          points: [
            'Write down anything about **money, dates, promises, changes to a plan, or a decision.**',
            'Memories differ. Two people leave the same call sure they agreed different things.',
            'A short written note protects everyone, including you.',
          ],
          picture: paper(
            'Five things to put in writing: money, dates, promises, changes and decisions',
            [
              head('Always in writing'),
              checks(
                ['Money: amounts, discounts, refunds', true, 1],
                ['Dates: deliveries, deadlines', true, 1],
                ['Promises to customers', true, 1],
                ['A change to the plan', true, 1],
                ['A decision, and who made it', true, 1],
              ),
              note(
                'If you’d be upset to get it wrong, write it down.',
                'blue',
                3,
              ),
            ],
          ),
        },
        {
          title: '“Just to confirm…”',
          points: [
            'After a call or meeting, send one short message: **“Just to confirm what we agreed: …”**',
            'Include the what, the amount, the date and who does it.',
            'Ask them to reply if anything is wrong. Silence then means agreement.',
          ],
          picture: phone(
            'After a call, Emeka confirms in writing: 40 cartons, ₦1.2m, delivered Friday by 10, and asks to be told if anything’s wrong',
            [
              head('Mr Okoro, Okoro Supplies'),
              chat(
                [
                  'us',
                  'Just to confirm what we agreed on the call: 40 cartons at ₦30,000, ₦1.2m in total, delivered Friday by 10 am to Ikeja.',
                ],
                ['us', 'Please tell me today if anything is wrong.'],
                ['them', 'Correct. Friday 10 am.'],
              ),
              note('What, how much, when, where. Confirmed.', 'green', 2),
            ],
          ),
        },
        {
          title: 'A handover anyone can pick up',
          points: [
            'Before leave or a shift change, write for **each open task**: where it’s up to, the next step, who’s waiting, and where the files are.',
            'Name the person taking over, and tell the people waiting who to contact.',
            'Test it: could someone who has never seen this work carry on tomorrow?',
          ],
          careful:
            'Don’t put passwords in a handover. Ask your manager or IT to give the person their own access.',
          picture: paper(
            'A handover note for two open tasks, with where each is up to, the next step, who’s waiting and where the files are',
            [
              head('Handover: Halima, on leave 2–6 Jan', {
                tag: tag('To Tunde', 'blue'),
              }),
              table(
                ['Task', 'Up to', 'Next', 'Waiting', 'Files'],
                [
                  [
                    'Lekki refund',
                    'Approved',
                    cell('Pay by 3 Jan', { mark: 2 }),
                    'Mr Adeyemi',
                    'Finance folder',
                  ],
                  [
                    'January rota',
                    'Draft done',
                    'Send to team',
                    cell('Whole team', { mark: 3 }),
                    'Shared drive',
                  ],
                ],
              ),
              note('Tunde can carry on without calling Halima.', 'green', 1),
            ],
          ),
        },
        {
          title: 'Reports: the headline first',
          points: [
            'Start with **the one thing the reader must know**: “Sales were 12% down in November, mainly because of the power cuts.”',
            'Then the two or three numbers behind it, then what you recommend.',
            'Details and tables go at the end, for anyone who wants them.',
          ],
          tip: 'If your manager only read the first two lines, would they know what to do?',
          picture: paper(
            'A monthly report that opens with the headline and a recommendation, with the numbers after',
            [
              head('November sales report'),
              lines(
                [
                  'Headline',
                  'Sales down 12%, mostly power cuts',
                  { mark: 1, strong: true },
                ],
                ['Behind it', '9 days with no power after 2 pm', { mark: 2 }],
                [
                  'Recommend',
                  'Run the generator from 2 pm on weekdays',
                  { mark: 3, strong: true },
                ],
              ),
              note('Tables and daily figures on page 2.', 'grey', 3),
            ],
          ),
        },
      ],
      never: [
        'Agree money or dates only by voice.',
        'Go on leave without a written handover.',
        'Bury the main finding in the middle of a report.',
      ],
      trouble: [
        [
          'The other person says “no need to write it down”',
          'Send a short confirmation anyway, kindly: “Just so I don’t forget anything.”',
        ],
        [
          'You find your written note was wrong',
          'Correct it at once, in the same place, so nobody acts on the old one.',
        ],
        [
          'You’re handed over a task with no notes',
          'Ask the person before they leave: where it’s up to, the next step, and who’s waiting.',
        ],
      ],
      remember: {
        rule: 'Money, dates, promises: in writing.',
        turn: 'After your next call that agrees anything, send a “just to confirm” message within the hour.',
      },
      rules: [
        'Handovers before leave are sent to {to|Who gets the handover|your manager and the person covering} at least {days|How long before leave|two working days} before.',
      ],
      questions: [
        {
          ask: 'You agree a price and delivery date with a supplier on a call. What next?',
          options: [
            'Send a message confirming what, how much, when and where',
            'Nothing, you both heard it',
            'Note it in your own notebook',
          ],
          why: 'A written confirmation both of you have seen stops arguments later.',
          hint: 'What if you remember different dates?',
        },
        {
          ask: 'What makes a handover good?',
          options: [
            'Someone who’s never seen the work could carry on tomorrow',
            'It lists every task you did this month',
            'It includes your passwords so nothing is blocked',
          ],
          why: 'The point of a handover is that nobody needs to call you while you’re away.',
          hint: 'Who is the handover for?',
        },
        {
          ask: 'What goes at the start of a report for your manager?',
          options: [
            'The headline and what you recommend',
            'How you collected the figures',
            'A table of every day’s numbers',
          ],
          why: 'Busy readers read the top. Give them what they must know and what to do.',
          hint: 'What if they only read two lines?',
        },
      ],
    },
    // ----------------------------------------------------------------- PC-08
    {
      code: 'PC-08',
      title: 'When a message goes wrong',
      when: 'An angry message, a misread tone, or a mistake you sent',
      aim: 'Stop a misunderstanding from growing: don’t reply in anger, move from text to talk, apologise properly and correct mistakes quickly.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Messages, email, calls'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'A four-part apology'],
      ],
      slides: [
        {
          title: 'An angry message: wait, then talk',
          points: [
            'Don’t reply straight away. **Wait at least ten minutes**, or until you’re calm.',
            'Text makes things sound harsher than they were meant. Read it again, assuming the best.',
            'Then **move to a call or face to face**: “Can we talk for five minutes? I’d like to understand.”',
          ],
          picture: phone(
            'Chioma sends an angry message about a late report. Tunde waits, then asks to talk instead of replying angrily.',
            [
              head('Chioma'),
              chat(
                [
                  'them',
                  'Why is the report STILL not here?? This is unacceptable.',
                ],
                ['note', 'Tunde waits 15 minutes.'],
                [
                  'us',
                  'Sorry for the delay. Can we talk for five minutes? I’d like to understand what you need and by when.',
                ],
                ['them', 'Okay, call me.'],
              ),
              note('Calm reply, moved to a call.', 'green', 3),
            ],
          ),
        },
        {
          title: 'Tone is easy to misread',
          points: [
            '**“Ok.”** can read as cross. **“Noted.”** can read as cold. Capitals read as shouting.',
            'A greeting and a thank you change how the same words land.',
            'If you’re not sure how a message will come across, read it aloud first, as the other person.',
          ],
          picture: paper(
            'The same reply written two ways: “Ok.” and a version with a greeting, a thank you and the next step',
            [
              head('Same answer, two tones'),
              split(
                [wrong('Cold', [note('Ok.')], 1)],
                [
                  right(
                    'Clear and warm',
                    [note('Thanks Halima, that’s fine. I’ll send it by 4.')],
                    2,
                  ),
                ],
              ),
              note('Read it aloud as them before you send.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'Apologise properly, in four parts',
          points: [
            '**Say what happened:** “I sent the wrong price list.”',
            '**Say its effect:** “Two customers were quoted old prices.”',
            '**Say the fix:** “I’ve sent the right one, and called both customers.”',
            '**Say what changes:** “I’ll check the date on the file before sending.” No “but”, no excuses.',
          ],
          picture: phone(
            'Tunde’s apology to his manager in four parts: what happened, the effect, the fix and what will change',
            [
              head('Mrs Bello'),
              chat(
                ['us', 'I sent the team the old price list this morning.'],
                ['us', 'Two customers were quoted old prices.'],
                [
                  'us',
                  'I’ve sent the right list and called both customers. Both are fine.',
                ],
                [
                  'us',
                  'From now on I’ll check the date on the file before sending.',
                ],
              ),
              note('No “but”. No excuses.', 'green', 4),
            ],
          ),
        },
        {
          title: 'Correct a mistake fast, and in the same place',
          points: [
            'Spotted a wrong date, amount or name in something you sent? **Correct it at once**, where people saw the first one.',
            'Make the correction stand out: **“Correction: delivery is Friday 12th, not Thursday 11th.”**',
            'If it went to the wrong person or group and had private details, **delete it for everyone** and tell your manager.',
          ],
          careful:
            'Don’t quietly delete a wrong message without saying anything. People may already have acted on it.',
          picture: phone(
            'A message with the wrong delivery day, followed straight away by a clear correction in the same group',
            [
              head('Ikeja team'),
              chat(
                ['us', 'Delivery is Thursday 11th at 9.'],
                [
                  'us',
                  'Correction: delivery is Friday 12th at 9, not Thursday. Sorry!',
                ],
                ['them', 'Thanks for the update.'],
              ),
              note('Corrected in the same group, within minutes.', 'green', 2),
            ],
          ),
        },
      ],
      never: [
        'Reply to an angry message while you’re angry.',
        'Apologise with “sorry, but…”',
        'Quietly delete a wrong message without a correction.',
      ],
      trouble: [
        [
          'An argument has started in a group',
          'Don’t join in. Message the people involved directly, or ask to talk.',
        ],
        [
          'Someone misread your message and is upset',
          'Call them. Explain what you meant, and apologise for how it came across.',
        ],
        [
          'Your mistake cost money',
          'Tell your manager straight away, with what you’ve done to fix it. Hiding it always makes it worse.',
        ],
      ],
      remember: {
        rule: 'Wait, then talk. What, effect, fix, change.',
        turn: 'Next time a message makes you angry, wait ten minutes, then ask to talk instead of typing back.',
      },
      questions: [
        {
          ask: 'A colleague sends you a rude message in capitals. What do you do first?',
          options: [
            'Wait until you’re calm, then ask to talk',
            'Reply at once so they know you won’t accept it',
            'Screenshot it and share it with the team',
          ],
          why: 'Replying in anger makes it bigger. A call usually sorts out in five minutes what text makes worse.',
          hint: 'What happens if two angry people keep typing?',
        },
        {
          ask: 'Which apology is best?',
          options: [
            '“I sent the old list. Two customers got old prices. I’ve fixed it and I’ll check dates from now on.”',
            '“Sorry, but nobody told me the prices had changed.”',
            '“Sorry for any inconvenience caused.”',
          ],
          why: 'It says what happened, its effect, the fix and what changes. No excuses.',
          hint: 'Which one has all four parts?',
        },
        {
          ask: 'You told the team the wrong delivery date. What’s the best fix?',
          options: [
            'Post a clear correction in the same group, straight away',
            'Delete the message so nobody sees it',
            'Tell the people who replied, one by one',
          ],
          why: 'People may already have acted on it. A clear correction where they saw it reaches everyone.',
          hint: 'Who saw the wrong date?',
        },
      ],
    },
  ],
};
