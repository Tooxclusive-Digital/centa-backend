import {
  bars,
  buttons,
  button,
  card,
  cell,
  chat,
  checks,
  facts,
  head,
  lines,
  main,
  note,
  paper,
  phone,
  right,
  scene,
  split,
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
 * Written by Centa for workplaces anywhere in Africa, so it names no
 * country’s law; a company’s own numbers go in the rules. The threats are
 * the ones INTERPOL’s African Cyberthreat Assessment Report 2026 puts first,
 * as reported by INTERPOL and the press: online scams and phishing the most
 * reported, AI in about 55% of reported cybercrime, reported losses up from
 * US$192 million to US$484 million, business email compromise strongest in
 * West and Central Africa, and mobile money fraud in East Africa. WhatsApp
 * takeovers by shared code follow the alerts of Ghana’s Cyber Security
 * Authority. The advice is the standard advice of national cyber agencies:
 * two-step sign-in, long unique passwords in a password manager, updates,
 * three copies of what matters with one kept away, check by another route,
 * and disconnect and report early. It goes further than lesson DP-05
 * (passwords and scam messages) and FT-06 (changed bank details), and points
 * to them rather than repeating them.
 */
export const cyberSafety: CourseSource = {
  slug: 'cyber-safety',
  title: 'Cyber Safety',
  category: 'Workplace skills',
  summary:
    'How to keep your accounts, phone and money safe at work and at home: the three ways attackers get in, two-step sign-in, protecting your WhatsApp, messages and links that look real, cloned voices and fake bosses, mobile money and SIM swap, updates and backups, and what to do in the first hour when something goes wrong.',
  audience: 'Everyone who uses a phone or computer for work',
  suggestedRoles: [
    'office',
    'admin',
    'finance',
    'sales',
    'customer service',
    'hr',
    'manager',
    'director',
    'it',
  ],
  colour: 'blue',
  addedOn: '2026-12-26',
  sample: 'CY-03',
  lessons: [
    // ----------------------------------------------------------------- CY-01
    {
      code: 'CY-01',
      title: 'How attackers get in',
      when: 'Before you sign in to anything',
      aim: 'See that most attacks come through people, not clever computing, and know the three doors you guard every day.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Phone, email, chat, computer'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'The three doors'],
      ],
      slides: [
        {
          title: 'They don’t break in. They’re let in.',
          points: [
            'Most attacks start with **an ordinary person doing something ordinary**: tapping a link, sharing a code, opening a file.',
            'Attackers send thousands of messages. **They only need one busy person.**',
            '“I’m not important” isn’t protection. **Your account is a way in** to your colleagues, your customers and your company’s money.',
          ],
          picture: scene(
            'A receptionist’s account is used to send a fake invoice to finance, who trusts it because it came from a colleague',
            [
              talk(
                them(
                  'Attacker',
                  'Your parcel is held. Pay the small fee: bit.ly/parcel-fee',
                  1,
                ),
                then(
                  'Mercy at reception signs in to the page. Nothing seems to happen.',
                  2,
                ),
                then(
                  'That night, her email sends finance a “supplier invoice”.',
                  3,
                ),
                us('Finance', 'It’s from Mercy, so it must be fine.', 3),
              ),
            ],
          ),
        },
        {
          title: 'The three doors',
          points: [
            '**A message** that gets you to tap, pay or tell. The most common by far.',
            '**A password** that’s weak, reused or already leaked somewhere else.',
            '**A device** that’s unlocked, out of date or running software from the wrong place.',
          ],
          picture: paper(
            'The three doors: a message, a password and a device, with what keeps each one shut',
            [
              head('Three doors, three locks'),
              table(
                ['The door', 'What keeps it shut'],
                [
                  [
                    cell('A message', { mark: 1 }),
                    'Stop, and check another way',
                  ],
                  [
                    cell('A password', { mark: 2 }),
                    'Long, different, and two steps',
                  ],
                  [cell('A device', { mark: 3 }), 'Locked, updated, backed up'],
                ],
              ),
            ],
          ),
        },
        {
          title: 'What changed: AI',
          points: [
            'Scam messages used to be full of mistakes. **Now they’re written perfectly**, in your language, in your boss’s style.',
            'Voices and faces can be copied too. INTERPOL says AI now plays a part in **over half of reported cybercrime in Africa.**',
            'So stop judging by how it looks. **Judge by what it asks you to do.**',
          ],
          tip: 'Money, a code, a password, a file, or secrecy: if a message asks for one of these, slow down, however good it looks.',
          picture: paper(
            'AI is involved in about 55 percent of reported cybercrime in Africa. Look at what a message asks for, not how well it’s written.',
            [
              head('Cybercrime reported in Africa'),
              bars(
                'Cases',
                [
                  ['AI involved', 55, '55%'],
                  ['The rest', 45, '45%'],
                ],
                2,
              ),
              split(
                [wrong('Old test', [lines(['Is the spelling bad?'])], 1)],
                [
                  right(
                    'New test',
                    [lines(['What does it want me to do?'])],
                    3,
                  ),
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Think you’re too junior to be a target.',
        'Trust a message only because it’s well written.',
        'Leave a mistake unreported because you feel foolish.',
      ],
      trouble: [
        [
          'A message came from a colleague, but feels odd',
          'Their account may have been taken. Call them. Don’t reply to the message.',
        ],
        [
          'You get dozens of these a day',
          'Report them so IT can block them. It protects the colleague who’s busier than you.',
        ],
        [
          'You’re not sure what counts as a device',
          'Anything with work on it: phone, laptop, tablet, till, even the office Wi-Fi box.',
        ],
      ],
      remember: {
        rule: 'Not how it looks. What it asks.',
        turn: 'Find the last unexpected message you got. What did it want you to do: tap, pay, tell or open?',
      },
      questions: [
        {
          ask: 'How do most attacks on a business begin?',
          options: [
            'Someone is tricked into tapping, telling or paying',
            'A hacker breaks the company’s firewall',
            'A computer is stolen from the office',
          ],
          why: 'Tricking a person is cheaper and easier than breaking a system. That’s why your habits matter so much.',
          hint: 'Do they break in, or are they let in?',
        },
        {
          ask: 'A message is perfectly written and uses your name. What does that tell you?',
          options: [
            'Nothing. Look at what it asks you to do',
            'It’s real, because scams have mistakes',
            'It’s from someone who knows you',
          ],
          why: 'AI writes perfect messages in seconds, and names are easy to find.',
          hint: 'What’s the new test?',
        },
      ],
    },
    // ----------------------------------------------------------------- CY-02
    {
      code: 'CY-02',
      title: 'Two steps are better than one',
      when: 'Setting up or signing in to an account',
      aim: 'Turn on two-step sign-in where it matters most, keep the second step safe, and let a password manager do the remembering.',
      facts: [
        ['Who', 'Everyone with an account'],
        ['Where', 'Email first, then the rest'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Your email locked properly'],
      ],
      slides: [
        {
          title: 'Why one password isn’t enough',
          points: [
            'Passwords leak. A shop or app you used years ago gets hacked, and **yours is on a list.**',
            'Attackers try that same password on your email, bank and work accounts.',
            '**Two-step sign-in** stops them: even with your password, they need a second thing **that only you have.**',
          ],
          picture: paper(
            'With a password alone, the attacker gets in. With two steps, they’re stopped at the second.',
            [
              split(
                [
                  wrong('Password only', [
                    lines(
                      ['Leaked password', 'Correct', { mark: 1 }],
                      ['Your email', 'Open', { mark: 2 }],
                    ),
                  ]),
                ],
                [
                  right('Two steps', [
                    lines(
                      ['Leaked password', 'Correct'],
                      ['Code from your phone', 'Missing', { mark: 3 }],
                      ['Your email', 'Still shut'],
                    ),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Start with your email',
          points: [
            '**Your email resets all your other passwords.** Whoever has it has everything. Lock it first.',
            'Then your **bank and mobile money, WhatsApp, work systems** and social media.',
            'Look in the account’s settings under **Security** for “two-step verification” or “two-factor”.',
            'Save the **backup codes** on paper at home. You’ll need them if you lose your phone.',
          ],
          picture: phone(
            'Email security settings with two-step verification turned on and backup codes saved',
            [
              head('Security', { tag: tag('Email', 'grey') }),
              facts(
                ['Two-step verification', 'On', 1],
                ['Second step', 'Authenticator app', 3],
                ['Backup codes', '10 left, printed', 4],
              ),
              lines(
                ['Next: bank', 'To do', { mark: 2 }],
                ['Next: WhatsApp', 'To do', { mark: 2 }],
              ),
            ],
          ),
        },
        {
          title: 'Which second step?',
          points: [
            '**Good:** a code by SMS. Far better than nothing, but a SIM can be stolen.',
            '**Better:** a code from an authenticator app on your phone.',
            '**Best:** a **passkey** or security key, unlocked with your face, finger or PIN. A fake website can’t use it.',
          ],
          picture: paper('Three kinds of second step, from good to best', [
            head('Second steps'),
            table(
              ['Second step', '', 'Weak spot'],
              [
                ['SMS code', tagCell('Good', 'grey', 1), 'SIM swap'],
                [
                  'Authenticator app',
                  tagCell('Better', 'blue', 2),
                  'You typing it in a fake site',
                ],
                ['Passkey', tagCell('Best', 'green', 3), 'Losing the device'],
              ],
              [2, 1, 2],
            ),
          ]),
        },
        {
          title: '“Is this you signing in?”',
          points: [
            'If a sign-in request appears and **you’re not signing in, press No.** Someone has your password.',
            'Attackers send request after request, hoping you’ll **press Yes to make it stop.** Don’t. Change the password.',
            'A **password manager** keeps a long, different password for each account, so you remember only one. Ask IT which one to use.',
          ],
          picture: phone(
            'A sign-in request at 2 am from another city. The right answer is No.',
            [
              head('Is this you?'),
              facts(
                ['Account', 'k.mensah@ our company'],
                ['When', '02:14, five times', 2],
                ['Where', 'A city you’ve never been to'],
              ),
              buttons(button('Yes'), main('No, it’s not me', 1)),
              note(
                'Then change the password. Your manager app can make a new one.',
                'blue',
                3,
              ),
            ],
          ),
        },
      ],
      never: [
        'Press Yes to a sign-in you didn’t start.',
        'Read a code out to anyone, even “IT”.',
        'Use your work password for anything outside work.',
      ],
      trouble: [
        [
          'You have a new phone',
          'Move your authenticator app before you wipe the old one. If it’s too late, use a backup code.',
        ],
        [
          'The account has no two-step option',
          'Use a long password you use nowhere else, and keep nothing important there.',
        ],
        [
          'You share a team account',
          'Ask IT for separate logins. If it must be shared, use a password manager, not a chat message.',
        ],
      ],
      rules: [
        'Our password manager is {tool|The password manager you use|ask IT}, and two-step sign-in must be on for {accounts|Where it’s required|email, payroll and banking}.',
      ],
      remember: {
        rule: 'Email first. Two steps. Never press Yes.',
        turn: 'Turn on two-step sign-in for your email now. It takes about three minutes.',
      },
      questions: [
        {
          ask: 'Which account should you protect first?',
          options: [
            'Your email, because it can reset all the others',
            'Your social media, because it’s public',
            'Your newest account',
          ],
          why: '“Forgot password?” sends a link to your email. Whoever has it can take everything else.',
          hint: 'Where do password reset links go?',
        },
        {
          ask: 'It’s late, and your phone keeps asking “Is this you signing in?” You’re not. What do you do?',
          options: [
            'Press No, then change your password and tell IT',
            'Press Yes so it stops',
            'Turn the phone over and deal with it next week',
          ],
          why: 'Someone already has your password. The second step is all that’s stopping them.',
          hint: 'What do they have, and what do they still need?',
        },
        {
          ask: 'Why is a passkey safer than a code?',
          options: [
            'It only works on the real website, so a fake one can’t use it',
            'It’s longer to type',
            'It never needs a phone',
          ],
          why: 'You can be tricked into typing a code on a fake page. A passkey checks the site for you.',
          hint: 'What happens to each one on a fake website?',
        },
      ],
    },
    // ----------------------------------------------------------------- CY-03
    {
      code: 'CY-03',
      title: 'Protect your WhatsApp',
      when: 'Today, and whenever someone asks for a code',
      aim: 'Stop your WhatsApp being taken over, notice if someone is reading it, and get it back fast if it happens.',
      facts: [
        ['Who', 'Everyone who uses WhatsApp'],
        ['Where', 'Personal and business phones'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Three settings, checked'],
      ],
      slides: [
        {
          title: 'How accounts are stolen',
          points: [
            'The attacker types **your number** into WhatsApp on their own phone.',
            'WhatsApp sends **you** a six-digit code.',
            'They message you, often **from a friend’s stolen account**: “I sent you a code by mistake, please forward it.”',
            'You send it. **They’re now you**, and asking all your contacts for money.',
          ],
          picture: phone(
            'A friend’s stolen account asks for a six-digit code. Sending it would hand over your WhatsApp.',
            [
              head('Abena (church group)'),
              chat(
                [
                  'them',
                  'Hi dear, I mistakenly sent my code to your number. 6 digits. Please forward it now now 🙏',
                ],
                ['note', 'SMS: Your WhatsApp code is 418-207. Don’t share it.'],
              ),
              note('It’s not her code. It’s yours.', 'red', 4),
              lines(
                ['They typed your number', '', { mark: 1 }],
                ['The code came to you', '', { mark: 2 }],
                ['Abena’s account is already stolen', '', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Three settings to check now',
          points: [
            '**Two-step verification:** on. You choose a PIN, so the code alone isn’t enough. Find it in Settings, under Account.',
            '**Linked devices:** look at the list. Log out anything you don’t recognise.',
            '**Profile and groups:** let only your contacts see your photo and add you to groups. It’s in Privacy.',
          ],
          tip: 'Add an email address when you set the PIN. It’s how you reset it if you forget.',
          picture: phone(
            'WhatsApp settings with two-step verification on, and an unknown linked device to log out',
            [
              head('Settings'),
              facts(
                ['Two-step verification', 'On', 1],
                ['Email for the PIN', 'Added', 1],
              ),
              card('Linked devices', [
                lines(
                  ['Chrome, Windows', 'Office, today'],
                  ['Firefox, Linux', 'Not me. Log out', { mark: 2 }],
                ),
              ]),
              facts(['Who can add me to groups', 'My contacts', 3]),
            ],
          ),
        },
        {
          title: 'The quiet version: linked devices',
          points: [
            'Some attackers don’t take your account. They **link a second device** and read along.',
            'They get you to **scan a QR code** or type a pairing code: “to view a photo”, “to vote for my niece”, “to join the meeting”.',
            '**Only ever scan a WhatsApp code when you’re linking your own computer.**',
          ],
          picture: scene(
            'A message asks Tendai to scan a code to vote in a competition. Scanning would link a stranger’s computer to the account.',
            [
              talk(
                them(
                  'Unknown number',
                  'Vote for my niece! Scan this with WhatsApp to confirm.',
                  2,
                ),
                us('Tendai', 'Why would a vote need my WhatsApp?'),
                then(
                  'The code would have linked a stranger’s computer to every chat.',
                  1,
                ),
              ),
              note('Your computer, your code. Nothing else.', 'green', 3),
            ],
          ),
        },
        {
          title: 'If it’s taken: ten minutes',
          points: [
            '**1. Sign in again** with your number and the new code. That throws them out.',
            '**2. Log out all linked devices**, and turn on the PIN.',
            '**3. Warn people another way:** call family, post in work chat, ask a friend to tell your groups.',
            '**4. Tell your manager** if customers or work groups are on it.',
          ],
          careful:
            'If they set a PIN first, you may have to wait seven days to get back in. They’re still thrown out the moment you sign in with the code.',
          picture: phone(
            'Steps to take back a stolen WhatsApp account, and a warning sent to contacts',
            [
              head('Taking it back'),
              checks(
                ['Signed in again with my number', true, 1],
                ['All linked devices logged out', true, 2],
                ['Family and work told', true, 3],
                ['Manager told: 40 customers in chats', true, 4],
              ),
              chat([
                'us',
                'My WhatsApp was stolen this morning. If “I” asked you for money, please don’t send it.',
              ]),
            ],
          ),
        },
      ],
      never: [
        'Forward a six-digit code to anyone, even a close friend or your pastor.',
        'Scan a WhatsApp QR code to vote, win, view or join something.',
        'Send money to a contact in trouble without hearing their voice first.',
      ],
      trouble: [
        [
          'A friend urgently needs money on WhatsApp',
          'Call them, on a normal call. If they won’t pick up but keep typing, it isn’t them.',
        ],
        [
          'You already sent the code',
          'Sign in again right now. Every minute counts, because they’re messaging your contacts.',
        ],
        [
          'The business line is shared by four people',
          'Agree one person who holds the PIN, and check linked devices every Monday.',
        ],
      ],
      rules: [
        'If a work WhatsApp is taken over, tell {who|Who to tell if a work WhatsApp is stolen|IT on 0803 000 0000} at once.',
      ],
      remember: {
        rule: 'Your code is never someone else’s.',
        turn: 'Open WhatsApp now: check Linked devices, then turn on two-step verification.',
      },
      questions: [
        {
          ask: 'A close friend asks you to forward a six-digit code they “sent by mistake”. What’s going on?',
          options: [
            'Someone is trying to take your WhatsApp, and probably has theirs',
            'They typed your number by accident',
            'WhatsApp is checking that your number works',
          ],
          why: 'Codes go to the number being signed in. The code on your phone opens your account.',
          hint: 'Whose number did the code come to?',
        },
        {
          ask: 'Where do you see whether someone else is reading your chats?',
          options: [
            'In Linked devices',
            'In your profile photo',
            'In Storage and data',
          ],
          why: 'Every computer or tablet linked to your account is listed there, and you can log it out.',
          hint: 'Which setting shows where your account is open?',
        },
        {
          ask: 'Your WhatsApp has been stolen. What’s the very first thing to do?',
          options: [
            'Sign in again with your number, to throw them out',
            'Message your contacts from the same account',
            'Buy a new SIM card',
          ],
          why: 'Signing in with your own number and code moves the account back to your phone.',
          hint: 'What throws them out?',
        },
      ],
    },
    // ----------------------------------------------------------------- CY-04
    {
      code: 'CY-04',
      title: 'Links and files that look real',
      when: 'A message wants you to tap, scan or open',
      aim: 'Read a web address properly, handle attachments and QR codes safely, and reach the real site by your own route.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Email, SMS, WhatsApp, posters'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'How to read a link'],
      ],
      slides: [
        {
          title: 'Read the address backwards',
          points: [
            'Find the **first single slash** after the name. Now read **backwards** from there.',
            'In **mybank.com.verify-login.net/account**, the site is **verify-login.net**. “mybank.com” is just decoration.',
            'Look for swaps: **rn** for m, **0** for o, an extra letter, or a strange ending.',
          ],
          picture: paper(
            'A web address with its real owner, just before the first slash, picked out',
            [
              head('Whose site is it?'),
              table(
                ['Address', 'Really belongs to'],
                [
                  ['mybank.com/account', tagCell('mybank.com', 'green')],
                  [
                    cell('mybank.com.verify-login.net/account', { mark: 2 }),
                    tagCell('verify-login.net', 'red', 1),
                  ],
                  [
                    cell('rnybank.com/account', { mark: 3 }),
                    tagCell('Not mybank', 'red'),
                  ],
                ],
                [3, 2],
              ),
            ],
          ),
        },
        {
          title: 'On a phone, take your own route',
          points: [
            'Phones often hide the full address. **Press and hold** a link to see it without opening it.',
            'Better still, **don’t use their link.** Open the app, or type the address you already know.',
            'If the message is true, **you’ll see it there too.** If nothing’s there, it was a scam.',
          ],
          picture: phone(
            'An SMS says a tax refund is waiting. Wanjiru opens the tax site herself, and there’s no refund there.',
            [
              head('SMS'),
              chat(
                [
                  'them',
                  'You have a tax refund of 38,400. Claim before midnight: tax-refund-portal.info',
                ],
                [
                  'note',
                  'Wanjiru opens the tax site herself, from her bookmarks.',
                ],
              ),
              facts(['Refund waiting', 'None', 3]),
              lines(
                ['Pressed and held the link', 'Not the tax site', { mark: 1 }],
                ['Used her own route', 'Safe', { mark: 2 }],
              ),
            ],
          ),
        },
        {
          title: 'Files you didn’t expect',
          points: [
            'An invoice, CV or “voice note” you weren’t expecting can carry harmful software. **Check with the sender first, by phone or in person.**',
            'Be most careful with **.zip, .exe, .apk and .html** files, and documents that ask you to **“Enable content”** or “Enable macros”.',
            '**Never install an app from a file** sent in a chat, like a wedding invitation ending in .apk.',
          ],
          picture: phone(
            'A wedding invitation sent as an app file. It isn’t an invitation, so it shouldn’t be opened.',
            [
              head('Unknown number'),
              chat(['them', 'You are invited! 💍 Open to see the venue.']),
              card('Wedding_Invitation.apk', [
                lines(['Type', 'An app, not a card', { mark: 3 }]),
              ]),
              table(
                ['File', ''],
                [
                  [
                    cell('Statement.zip', { mark: 2 }),
                    tagCell('Careful', 'amber'),
                  ],
                  [
                    cell('Invoice.html', { mark: 2 }),
                    tagCell('Careful', 'amber'),
                  ],
                  [
                    cell('Unexpected CV', { mark: 1 }),
                    tagCell('Ask first', 'blue'),
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'QR codes and sign-in pages',
          points: [
            'A QR code is just **a link you can’t read.** Look at the address before you open it.',
            'On posters, menus and parking signs, check for **a sticker on top** of the real code.',
            'If a page asks for your **work password** after a link or QR code, **stop.** Go to the sign-in page your own way.',
          ],
          tip: 'If your password manager doesn’t offer to fill in the password, it may not be the real site. It’s reading the address for you.',
          picture: phone(
            'After scanning a code, a sign-in page appears at an address that isn’t the company’s',
            [
              head('Sign in to your email'),
              facts(
                ['Address', 'mail-0ffice-login.app', 1],
                ['Email', 'zanele@ our company'],
                ['Password', 'Not filled in', 3],
              ),
              note('Sticker over the real QR code', 'amber', 2),
            ],
          ),
        },
      ],
      never: [
        'Sign in to anything from a link in a message.',
        'Press “Enable content” on a file you didn’t ask for.',
        'Install an app that came as a file in a chat.',
      ],
      trouble: [
        [
          'You opened a link but typed nothing',
          'Close it, tell IT, and carry on. The danger is mostly in what you type or install.',
        ],
        [
          'You typed your password',
          'Change it now, from another device, and tell IT straight away. See lesson CY-08.',
        ],
        [
          'The email looks real and is about a real order',
          'Call the supplier on the number you’ve always used. Real invoices survive a phone call.',
        ],
      ],
      rules: [
        'Suspicious emails are forwarded to {where|Where to send suspicious emails|it@ our company}.',
      ],
      remember: {
        rule: 'Don’t follow their link. Take your own route.',
        turn: 'Press and hold one link in an old message, and read the address backwards from the first slash.',
      },
      questions: [
        {
          ask: 'Who owns the site at “paymobile.com.secure-help.org/login”?',
          options: ['secure-help.org', 'paymobile.com', 'Both of them'],
          why: 'Read backwards from the first single slash. What comes just before it is the real site.',
          hint: 'Find the first single slash. What’s right before it?',
        },
        {
          ask: 'An SMS says your electricity will be cut off unless you pay at a link. What’s safest?',
          options: [
            'Open the electricity company’s own app or call it, and check there',
            'Tap the link to see if it looks real',
            'Reply asking them to prove who they are',
          ],
          why: 'Your own route always leads to the real company. Theirs may not.',
          hint: 'Whose route do you take?',
        },
        {
          ask: 'A customer sends “Order_details.apk” on WhatsApp. What do you do?',
          options: [
            'Don’t open it. Ask them to type the order or send a photo',
            'Open it, because it’s from a customer',
            'Forward it to a colleague to try',
          ],
          why: 'An .apk is an app. An order is never an app.',
          hint: 'What kind of file ends in .apk?',
        },
      ],
    },
    // ----------------------------------------------------------------- CY-05
    {
      code: 'CY-05',
      title: 'When the voice isn’t the boss',
      when: 'An urgent request for money, codes or data',
      aim: 'Expect cloned voices, faces and email threads, and beat all of them with one habit: checking by another route.',
      facts: [
        ['Who', 'Everyone, finance and assistants most of all'],
        ['Where', 'Calls, voice notes, video, email'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The call-back habit'],
      ],
      slides: [
        {
          title: 'A voice note is enough',
          points: [
            'From a short recording, like a voice note or a video online, AI can **copy a voice** and make it say anything.',
            'It can also put **a face on a video call.** The picture may freeze, or they’ll say the camera is bad.',
            'So a familiar voice **no longer proves** who’s calling.',
          ],
          picture: scene(
            'A call in the managing director’s voice asks for an urgent payment. It’s a copy.',
            [
              talk(
                them(
                  '“The MD”',
                  'Kofi, I’m boarding. Pay the 2.4 million to the new agent now. Don’t call, my line is bad.',
                  1,
                ),
                then(
                  'It sounds exactly like her. It’s a copy, made from a conference video.',
                  3,
                ),
              ),
              note(
                'Video can be copied too: “my camera is bad today”.',
                'amber',
                2,
              ),
            ],
          ),
        },
        {
          title: 'The same three pushes',
          points: [
            '**Hurry:** “before 4 pm”, “I’m boarding”, “the supplier is waiting”.',
            '**Rank:** the MD, a lawyer, the bank, the police, the tax office.',
            '**Secrecy:** “don’t tell finance yet”, “don’t call me back”.',
            'All three together is **almost always a scam**, whoever it sounds like.',
          ],
          picture: paper(
            'A request with hurry, rank and secrecy marked. All three together mean stop.',
            [
              head('What did they push?'),
              checks(
                ['Hurry: “before I land”', true, 1],
                ['Rank: “this is the MD”', true, 2],
                ['Secrecy: “don’t call”', true, 3],
              ),
              note('Three out of three. Stop.', 'red', 4),
            ],
          ),
        },
        {
          title: 'Check by another route',
          points: [
            '**End the call. Call back** on the number already saved in your phone or the staff list.',
            'If they wrote by email, **call.** If they called, **message or walk over.** Never use the number they give you.',
            'For big payments, agree **two people** must say yes, and a **question only the team knows.**',
          ],
          tip: 'Real bosses are relieved when you check. It’s their name being used.',
          picture: scene(
            'Kofi hangs up and calls the managing director’s saved number. She never asked for a payment.',
            [
              talk(
                us('Kofi', 'I’ll call you right back on your usual line.', 1),
                then('He calls the number saved in his phone.', 2),
                them(
                  'The real MD',
                  'I’m at my desk. What payment? Well done for calling.',
                ),
              ),
              facts(
                ['Payments over 500,000', 'Two people say yes', 3],
                ['Team question', 'Agreed face to face', 3],
              ),
            ],
          ),
        },
        {
          title: 'Inside a real email thread',
          points: [
            'Attackers sometimes sit in a **stolen mailbox for weeks**, reading, then reply **in the real conversation** with new bank details.',
            'Everything looks right, because it **is** the real thread. **Only the account number is new.**',
            'Any change of bank details gets **a phone call to a number you already had.** Lesson FT-06 has the full steps.',
          ],
          picture: phone(
            'A reply in a genuine supplier thread, with one thing changed: the bank details',
            [
              head('Re: Re: Invoice 1182'),
              chat(
                ['them', 'Thanks for the order, cartons ship Friday.'],
                ['us', 'Great, we’ll pay on delivery.'],
                [
                  'them',
                  'Noted. Please use our new account from today: 00…4471.',
                ],
              ),
              lines(
                ['The thread', 'Real', { mark: 1 }],
                ['The account number', 'New', { mark: 2 }],
                ['Before paying', 'Call the old number', { mark: 3 }],
              ),
            ],
          ),
        },
      ],
      never: [
        'Pay, or send data, on a voice or a video alone.',
        'Call back on the number that called you, or one in the message.',
        'Keep a request secret because someone senior told you to.',
      ],
      trouble: [
        [
          'The real boss is truly travelling',
          'Ask another approver. A real payment can wait an hour. A stolen one can’t be brought back.',
        ],
        [
          'They get angry that you’re checking',
          '“I check every one, so nobody can use your name.” Then check.',
        ],
        [
          'A relative’s voice calls crying for money',
          'It’s the same trick. Hang up, call them, or call someone who’s with them.',
        ],
      ],
      rules: [
        'Payments above {amount|The amount that needs two people|500,000} need two people to approve.',
        'Urgent requests are checked by calling {number|The number to check on|the number on the staff list}.',
      ],
      remember: {
        rule: 'Hurry, rank, secrecy? Hang up. Call back.',
        turn: 'Agree with your team, face to face, one question you’ll ask if a call ever feels wrong.',
      },
      questions: [
        {
          ask: 'Your manager’s voice calls from a new number, wanting an urgent transfer. What do you do?',
          options: [
            'Hang up and call the number you already have for them',
            'Do it, because you know the voice',
            'Ask them to send a voice note as proof',
          ],
          why: 'Voices can be copied, and so can voice notes. A call to the number you know can’t be.',
          hint: 'What can AI copy, and what can’t it?',
        },
        {
          ask: 'Which three pushes together are almost always a scam?',
          options: [
            'Hurry, rank and secrecy',
            'Greeting, thanks and signature',
            'Price, quantity and delivery',
          ],
          why: 'They’re there to stop you thinking, asking and checking.',
          hint: 'What stops you from checking?',
        },
        {
          ask: 'A supplier you’ve emailed for years replies in the same thread with new bank details. What now?',
          options: [
            'Call them on the number you already had, before paying',
            'Pay it, since it’s the same thread',
            'Reply to the email asking if it’s correct',
          ],
          why: 'If their mailbox is stolen, the thief answers your reply. A phone call goes round them.',
          hint: 'Who reads your reply if the mailbox is stolen?',
        },
      ],
    },
    // ----------------------------------------------------------------- CY-06
    {
      code: 'CY-06',
      title: 'Mobile money and your SIM',
      when: 'Sending, receiving, or when your line goes dead',
      aim: 'Keep your mobile money and phone number safe, spot the reversal and agent tricks, and act within minutes of a SIM swap.',
      facts: [
        ['Who', 'Everyone with a phone number'],
        ['Where', 'Phone, agents, shop counter'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'What a dead line can mean'],
      ],
      slides: [
        {
          title: 'Your PIN is only for sending',
          points: [
            'You need your PIN to **send or withdraw.** You **never** need it to **receive.**',
            'So a request that says “enter your PIN to receive” is **taking your money.**',
            'Your network and your mobile money company will **never ask for your PIN**, not on a call, not by SMS.',
          ],
          picture: phone(
            'A prompt that says enter your PIN to receive money is really a payment going out',
            [
              head('Mobile money'),
              chat([
                'them',
                'Congratulations! Enter your PIN to receive 15,000.',
              ]),
              facts(
                ['To send', 'PIN needed', 1],
                ['To receive', 'No PIN, ever', 1],
              ),
              note('This would send 15,000 from you.', 'red', 2),
              note('Nobody real asks for your PIN.', 'red', 3),
            ],
          ),
        },
        {
          title: '“I sent it by mistake”',
          points: [
            'You get an SMS saying money has arrived, then a call: “Wrong number, please send it back.”',
            '**The SMS is often fake.** Check your **balance in the app or menu**, not the message.',
            'If money truly arrived, **don’t send it yourself.** Ask them to have their mobile money company reverse it.',
          ],
          picture: scene(
            'A caller says they sent money by mistake. Amina checks the balance, and nothing arrived.',
            [
              talk(
                them(
                  'Caller',
                  'I sent you 8,000 by mistake. My child is sick, please return it.',
                  1,
                ),
                then('Amina opens the app. The balance hasn’t changed.', 2),
                us(
                  'Amina',
                  'Please ask your mobile money company to reverse it. They’ll sort it out.',
                  3,
                ),
              ),
            ],
          ),
        },
        {
          title: 'SIM swap: when your line goes dead',
          points: [
            'In a **SIM swap**, a criminal gets your number moved to their SIM, then receives **your codes and your calls.**',
            '**The sign:** “No service” for no reason, while people near you on the same network are fine.',
            '**Call your network at once** from another phone. Then your bank and mobile money. **Minutes matter.**',
          ],
          picture: phone(
            'A phone with no service while everyone else’s works, and who to call from another phone',
            [
              head('No service', { tag: tag('Since 14:05', 'red') }),
              lines(['Colleagues on the same network', 'Fine', { mark: 2 }]),
              card('From another phone', [
                checks(
                  ['Network: block my SIM', true, 3],
                  ['Bank: freeze transfers', true, 3],
                  ['Mobile money: lock it', false, 3],
                ),
              ]),
              note('They may be receiving your codes now.', 'red', 1),
            ],
          ),
        },
        {
          title: 'Make it hard for them',
          points: [
            'Put a **SIM PIN** on your line, so a stolen SIM is useless in another phone.',
            '**Don’t post** your number, date of birth and ID together. That’s what they use to pretend to be you.',
            'Use an **authenticator app** for important accounts, so codes don’t depend on your SIM.',
            'At an agent, **cover your PIN**, wait for the SMS **and** the balance, and never let them hold your phone.',
          ],
          picture: paper('Four things that make SIM and agent fraud hard', [
            head('Four locks'),
            checks(
              ['SIM PIN on', true, 1],
              ['Date of birth off my profiles', true, 2],
              ['Authenticator app for email', true, 3],
              ['PIN covered at the agent', true, 4],
            ),
          ]),
        },
      ],
      never: [
        'Enter your PIN to receive money, a prize or a loan.',
        'Send money back yourself because of a phone call.',
        'Give your phone, unlocked, to an agent or a stranger “to help”.',
      ],
      trouble: [
        [
          'You sent money to the wrong number',
          'Call your mobile money company straight away and ask for a reversal. Don’t wait for the person to be kind.',
        ],
        [
          'Your line died, but it may just be the network',
          'Ask someone nearby on the same network. If theirs works, treat it as a swap.',
        ],
        [
          'The caller knows your name and ID number',
          'That’s easy to buy or find. It proves nothing. Hang up and call your network.',
        ],
      ],
      rules: [
        'Work payments by mobile money go only to {line|The company’s mobile money number or till|the company till number 000000}, never to a staff member’s own number.',
      ],
      remember: {
        rule: 'A PIN sends. It never receives.',
        turn: 'Save your network’s and your bank’s fraud numbers on paper. You’ll need them when your phone is dead.',
      },
      questions: [
        {
          ask: 'A prompt says “Enter your PIN to receive 20,000”. What will happen if you do?',
          options: [
            '20,000 will leave your account',
            '20,000 will arrive',
            'Nothing, until you confirm by SMS',
          ],
          why: 'A PIN approves money going out. Money comes in without one.',
          hint: 'When do you need a PIN?',
        },
        {
          ask: 'Your phone shows “No service” all afternoon, but your colleagues on the same network are fine. What do you do?',
          options: [
            'Call your network from another phone, then your bank and mobile money',
            'Restart it and wait until tomorrow',
            'Change the ringtone and SIM settings',
          ],
          why: 'It could be a SIM swap, with your codes going to a thief. Minutes matter.',
          hint: 'Who might be getting your calls and codes?',
        },
        {
          ask: 'Money really did arrive from a stranger, who asks you to send it back. What’s safest?',
          options: [
            'Ask them to have the mobile money company reverse it',
            'Send it back at once, to be kind',
            'Send back half until you’re sure',
          ],
          why: 'If you send it and they also get a reversal, you pay twice. The company can move it safely.',
          hint: 'What if they reverse it as well?',
        },
      ],
    },
    // ----------------------------------------------------------------- CY-07
    {
      code: 'CY-07',
      title: 'Updates, backups and Wi-Fi',
      when: 'Every week, and whenever you travel',
      aim: 'Keep devices updated, keep three copies of what matters, and use Wi-Fi and USB sticks without inviting trouble in.',
      facts: [
        ['Who', 'Everyone with a work device'],
        ['Where', 'Office, home, café, airport'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', '3, 2, 1'],
      ],
      slides: [
        {
          title: 'Update, and use the real thing',
          points: [
            '**Updates close holes** attackers already know about. “Remind me later” leaves the hole open.',
            'Turn on **automatic updates.** Let them run overnight, on power and Wi-Fi.',
            '**“Cracked” or free copies** of paid software often carry a thief inside. Ask IT for a proper copy, or a free one that’s legal.',
          ],
          tip: 'If data is expensive, ask whether updates can run on the office Wi-Fi once a week.',
          picture: phone(
            'An update waiting for 41 days, and automatic updates turned on',
            [
              head('Software update'),
              facts(
                ['Waiting', '41 days', 1],
                ['Automatic updates', 'On, overnight', 2],
              ),
              table(
                ['Software', ''],
                [
                  [
                    cell('Office_2024_FREE_crack.exe', { mark: 3, red: true }),
                    tagCell('Never', 'red'),
                  ],
                  ['Company copy from IT', tagCell('Yes', 'green')],
                ],
                [3, 1],
              ),
            ],
          ),
        },
        {
          title: 'Ransomware: why backups matter',
          points: [
            '**Ransomware** locks every file it can reach, then asks for money to open them.',
            'Paying **doesn’t guarantee** you get them back. **A good backup does.**',
            'It spreads through shared drives, so **one person’s click can lock the whole office.**',
          ],
          picture: paper(
            'A computer’s files are locked by ransomware. The office with a backup is working again by Thursday.',
            [
              split(
                [
                  wrong(
                    'No backup',
                    [
                      lines(
                        ['Mon', 'All files locked'],
                        ['Thu', 'Paying staff by hand'],
                        ['Next month', 'Invoices missing'],
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  right(
                    'Tested backup',
                    [
                      lines(
                        ['Mon', 'All files locked'],
                        ['Tue', 'Machines wiped'],
                        ['Thu', 'Working again'],
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note('Shared drive: 1 click, 14 computers.', 'red', 3),
            ],
          ),
        },
        {
          title: '3, 2, 1',
          points: [
            '**3 copies** of anything you can’t afford to lose.',
            'On **2 different things**: a computer and a cloud drive, say.',
            '**1 kept away from the office**, or disconnected, so fire, theft or ransomware can’t reach it.',
            '**Try getting a file back** once a month. A backup nobody has tested is a hope.',
          ],
          picture: paper(
            'Three copies, on two kinds of storage, one kept away, and tested once a month',
            [
              head('Customer list and accounts'),
              lines(
                ['Office computer', 'Copy 1', { mark: 1 }],
                ['Company cloud drive', 'Copy 2', { mark: 2 }],
                ['Hard drive, unplugged, off site', 'Copy 3', { mark: 3 }],
              ),
              facts(['Last test', 'Opened a file, 2 June', 4]),
            ],
          ),
        },
        {
          title: 'Wi-Fi, USB sticks and screens',
          points: [
            '**Public Wi-Fi:** fine for reading. For banking or work systems, use **your phone’s data** or the company VPN.',
            'Anyone can name a network “Airport Free WiFi”. **Ask staff for the exact name**, and turn off joining automatically.',
            '**Found a USB stick? Don’t plug it in.** Give it to IT.',
            '**Lock your screen** each time you stand up, and watch who can see it on a bus or in a café.',
          ],
          picture: paper(
            'Choosing a network in a café, a found USB stick, and locking the screen',
            [
              head('Out and about'),
              table(
                ['Moment', 'Do this'],
                [
                  [
                    cell('Paying a supplier in a café', { mark: 1 }),
                    'Phone data',
                  ],
                  [
                    cell('Three networks called “Cafe Free”', { mark: 2 }),
                    'Ask for the name',
                  ],
                  [
                    cell('USB stick in the car park', { mark: 3 }),
                    'IT, not your laptop',
                  ],
                  [cell('Up for a coffee', { mark: 4 }), 'Lock the screen'],
                ],
                [3, 2],
              ),
            ],
          ),
        },
      ],
      never: [
        'Put off an update for weeks.',
        'Install cracked software on anything that touches work.',
        'Keep the only copy of something important on one laptop.',
      ],
      trouble: [
        [
          'The power goes during an update',
          'Most devices recover by themselves. Plug in, switch on, and give it time. If it doesn’t start, call IT.',
        ],
        [
          'There’s no budget for backups',
          'Start with the files the business can’t run without. A cloud drive and one hard drive cover most small offices.',
        ],
        [
          'You must use an old computer',
          'Tell IT. Keep it off the internet if you can, and never use it for banking.',
        ],
      ],
      rules: [
        'Work files are saved in {where|Where work files must be saved|the company’s shared drive}, not on your desktop, and backed up {often|How often they’re backed up|every night}.',
      ],
      remember: {
        rule: '3 copies, 2 places, 1 away.',
        turn: 'Name the file your team couldn’t work without. Where are its three copies?',
      },
      questions: [
        {
          ask: 'What does 3, 2, 1 mean?',
          options: [
            '3 copies, on 2 kinds of storage, 1 kept away',
            '3 passwords, 2 phones, 1 email',
            'Back up on the 3rd, the 2nd and the 1st',
          ],
          why: 'If one copy is lost, stolen or locked, another is still safe somewhere else.',
          hint: 'It’s about copies.',
        },
        {
          ask: 'You’re in a café and need to approve a payment. What do you use?',
          options: [
            'Your phone’s own data, or the company VPN',
            'Any network without a password',
            'The network with the strongest signal',
          ],
          why: 'Anyone can run a network with a friendly name. Your own data connection is yours.',
          hint: 'Which connection do you control?',
        },
        {
          ask: 'A colleague offers a “free, already activated” copy of expensive software. What’s the risk?',
          options: [
            'It may carry software that steals or locks your files',
            'It may be slower than the real one',
            'None, if your antivirus is on',
          ],
          why: 'Cracked software is one of the easiest ways to be let in. You’ve installed the thief yourself.',
          hint: 'What else might be inside it?',
        },
      ],
    },
    // ----------------------------------------------------------------- CY-08
    {
      code: 'CY-08',
      title: 'The first hour',
      when: 'You clicked, paid, or something looks wrong',
      aim: 'Act in the right order when something goes wrong, so a mistake stays small.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Wherever it happens'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Four steps, in order'],
      ],
      slides: [
        {
          title: 'Say it straight away',
          points: [
            '**Anyone can be caught.** IT experts are too. What matters is how fast you say so.',
            'Told in **ten minutes**, IT can lock one account. Told in **ten days**, they may be rebuilding the office.',
            '**Managers:** thank the person who tells you. If you shout, the next one will hide it.',
          ],
          picture: scene(
            'Blessing reports a mistake after five minutes and the manager thanks them',
            [
              talk(
                us(
                  'Blessing',
                  'I think I just typed my password into a fake page. Five minutes ago.',
                  1,
                ),
                them(
                  'Manager',
                  'Thank you for telling me so quickly. Let’s lock it now.',
                  3,
                ),
                then('IT resets the account. Nothing was lost.', 2),
              ),
            ],
          ),
        },
        {
          title: 'Four steps, in order',
          points: [
            '**1. Disconnect:** turn off Wi-Fi or pull the cable. Leave the computer **on**, since switching off can lose clues.',
            '**2. Tell:** IT or your manager, by **phone**, not from the affected account.',
            '**3. Lock:** change the password **from another device**, email first. Sign out everywhere.',
            '**4. Keep:** screenshots, the message, the number, the time. Don’t delete anything.',
          ],
          picture: paper(
            'The four steps in order: disconnect, tell, lock, keep',
            [
              head('The first hour'),
              checks(
                ['Disconnect: Wi-Fi off, power on', true, 1],
                ['Tell: called IT at 11:07', true, 2],
                ['Lock: email password changed on my phone', true, 3],
                ['Keep: 3 screenshots', false, 4],
              ),
            ],
          ),
        },
        {
          title: 'If money has gone',
          points: [
            '**Call the bank or mobile money company first**, before anyone else. Ask them to **stop or recall** the payment. Ask for a reference number.',
            'Then your manager and finance, then **the police or your country’s cybercrime unit.** The bank may need that report.',
            'Ignore anyone who offers to **“recover” your money for a fee.** It’s a second scam.',
          ],
          picture: phone(
            'Calls in order after a payment to a scammer: the bank at 11:02, then the manager and the police',
            [
              head('Calls'),
              lines(
                [
                  'Bank fraud line',
                  '11:02',
                  { mark: 1, small: 'Ref FR-20917' },
                ],
                ['Finance manager', '11:09', { mark: 2 }],
                ['Cybercrime unit', '11:40', { mark: 2 }],
              ),
              chat([
                'them',
                'Sorry for your loss. For a small fee we can recover it all today!',
              ]),
              note('The same people again.', 'red', 3),
            ],
          ),
        },
        {
          title: 'Afterwards',
          points: [
            'If customer or staff data may be out, **tell your data protection lead the same day.** Many countries’ laws give only **72 hours** to report it. Lesson DP-07 has more.',
            'Ask **“what let this happen?”**, not “who?” Then change one thing.',
            '**Share the story** at the next team meeting, without names. It’s the best training there is.',
          ],
          picture: paper(
            'After the incident: data lead told, one cause fixed, and the story shared with the team',
            [
              head('What we changed'),
              facts(
                ['Data lead told', 'Same day', 1],
                ['What let it happen', 'No two-step on email', 2],
                ['Fixed', 'On for everyone, Friday', 2],
                ['Shared', 'Monday meeting, no names', 3],
              ),
            ],
          ),
        },
      ],
      never: [
        'Hide it, hoping nothing happens.',
        'Pay a ransom, or answer the attackers, on your own.',
        'Wipe the computer or delete the message before IT has seen it.',
      ],
      trouble: [
        [
          'It’s 11 at night',
          'Call anyway. Attackers choose nights, weekends and holidays because nobody’s watching.',
        ],
        [
          'There’s no IT person',
          'Call your manager, then whoever looks after your computers. Do the four steps while you wait.',
        ],
        [
          'Your manager is angry',
          'You did the right thing. Write down when you reported it, and keep going with the steps.',
        ],
      ],
      rules: [
        'In an emergency call {it|Who to call when something goes wrong|IT on 0803 000 0000}, day or night.',
        'Our bank’s fraud line is {bank|Your bank’s fraud number|on the back of the company card}.',
      ],
      remember: {
        rule: 'Disconnect. Tell. Lock. Keep.',
        turn: 'Write those four words, IT’s number and your bank’s number on a card, and keep it by your desk.',
      },
      questions: [
        {
          ask: 'A strange window appears and files start changing names. What’s first?',
          options: [
            'Turn off the Wi-Fi or pull the network cable',
            'Restart the computer to see if it stops',
            'Finish what you’re doing, then call IT',
          ],
          why: 'Disconnecting stops it reaching the shared drive and your colleagues. Then call.',
          hint: 'How does it spread to others?',
        },
        {
          ask: 'You sent money to a scammer two minutes ago. Who do you call first?',
          options: [
            'The bank or mobile money company',
            'The police',
            'The scammer, to ask for it back',
          ],
          why: 'Only they can stop or recall the payment, and the chance shrinks by the minute.',
          hint: 'Who can stop the money moving?',
        },
        {
          ask: 'Someone in your team admits they clicked a bad link. What’s the best thing a manager can say?',
          options: [
            '“Thank you for telling me so fast. Let’s lock it.”',
            '“How could you be so careless?”',
            '“Let’s keep this between us.”',
          ],
          why: 'People report quickly when it’s safe to. That speed is what keeps a mistake small.',
          hint: 'What will the next person do, after hearing it?',
        },
      ],
    },
  ],
};
