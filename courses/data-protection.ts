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
  tagCell,
  talk,
  them,
  then,
  us,
  wrong,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/**
 * Written by Centa for Nigerian workplaces. What the law says comes from the
 * Nigeria Data Protection Act 2023: the principles (section 24), lawful
 * bases (section 25), sensitive personal data (section 30 and the
 * definitions in section 65), data protection officers (section 32), the
 * rights of data subjects (Part VI, from section 34), breach notification
 * within 72 hours (section 40) and penalties (section 48), with the
 * Commission’s General Application and Implementation Directive 2025.
 */
export const dataProtection: CourseSource = {
  slug: 'data-protection',
  title: 'Data Protection (NDPA)',
  category: 'Compliance',
  summary:
    'How to handle customers’ and colleagues’ personal data under the Nigeria Data Protection Act 2023: what counts, the rules, everyday care, sharing safely, passwords and scams, people’s rights, what to do when something goes wrong, and staff records.',
  audience: 'Everyone who handles customer or staff information',
  suggestedRoles: [
    'all staff',
    'customer service',
    'front desk',
    'sales',
    'cashier',
    'hr',
    'finance',
    'manager',
  ],
  colour: 'indigo',
  addedOn: '2026-12-21',
  sample: 'DP-04',
  lessons: [
    // ----------------------------------------------------------------- DP-01
    {
      code: 'DP-01',
      title: 'What personal data is',
      when: 'Before you handle anyone’s information',
      aim: 'Recognise personal data, and the sensitive kinds that need extra care, and know which law and regulator protect it.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Anywhere information is kept'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'What counts, and what’s sensitive'],
      ],
      slides: [
        {
          title: 'Anything that points to a person',
          points: [
            '**Personal data** is any information about a person who can be identified from it, alone or with other information.',
            'Obvious examples: **name, phone number, address, email, photo.**',
            'Less obvious: **account and card numbers, NIN, BVN, CCTV footage, voice notes, a delivery note with a name on it.**',
          ],
          picture: paper(
            'A customer record from the front desk, with every piece of personal data marked: name, phone, address, account number, photo and NIN',
            [
              head('Customer: Mr Danladi', {
                tag: tag('Personal data', 'blue'),
              }),
              facts(
                ['Name', 'Ibrahim Danladi', 2],
                ['Phone', '0805 211 7730', 2],
                ['Delivery address', '14 Bode Thomas St, Surulere', 2],
                ['Account', 'Zenith ****4417', 3],
                ['NIN', 'On file, from ID card', 3],
              ),
              note('Every line here is personal data.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'Sensitive data needs extra care',
          points: [
            'Some data can do more harm if misused. The Act calls it **sensitive personal data**.',
            'It includes **health, religion or beliefs, ethnic origin, sex life, political opinions, trade union membership, and genetic and biometric data** like fingerprints and face scans.',
            'Collect it only when truly needed, and keep it locked down tighter than anything else.',
          ],
          careful:
            'A sick note, a fingerprint clock-in or a note of someone’s religion is sensitive data. Treat it that way.',
          picture: paper(
            'Kinds of sensitive personal data under the Act, with a workplace example of each',
            [
              head('Sensitive personal data'),
              table(
                ['Kind', 'At work, for example'],
                [
                  [cell('Health', { mark: 2 }), 'Sick notes, medical reports'],
                  [cell('Biometric', { mark: 2 }), 'Fingerprint clock-in'],
                  ['Religion or beliefs', 'Prayer time requests'],
                  ['Ethnic origin', 'Forms asking tribe'],
                  ['Trade union membership', 'Union dues on payroll'],
                ],
              ),
              note('Extra care, always.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'The law and the regulator',
          points: [
            'The **Nigeria Data Protection Act 2023** sets the rules for anyone handling personal data about people in Nigeria.',
            'The **Nigeria Data Protection Commission (NDPC)** enforces it, and can fine companies that break it.',
            'Our company is responsible for the data it holds. **Everyone who handles it shares that responsibility.**',
          ],
          picture: paper(
            'The Act and the Commission: who sets the rules, who enforces them, and who is responsible day to day',
            [
              head('Who’s who'),
              lines(
                ['The law', 'Nigeria Data Protection Act 2023', { mark: 1 }],
                [
                  'The regulator',
                  'Nigeria Data Protection Commission',
                  { mark: 2 },
                ],
                [
                  'Responsible',
                  'Our company, and each of us',
                  { mark: 3, strong: true },
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Think information doesn’t count because it’s “only a phone number”.',
        'Collect sensitive data you don’t need.',
        'Assume data protection is only IT’s job.',
      ],
      trouble: [
        [
          'You’re not sure if something is personal data',
          'If it could point to a real person, treat it as personal data.',
        ],
        [
          'A form asks for something that seems unnecessary',
          'Ask your manager or the data protection officer whether it’s needed.',
        ],
        [
          'You find sensitive data stored carelessly',
          'Don’t share or move it yourself. Tell your manager or the data protection lead.',
        ],
      ],
      remember: {
        rule: 'If it points to a person, protect it.',
        turn: 'Look at one form or screen you use daily. Point to every piece of personal data on it.',
      },
      rules: [
        'Our data protection lead is {dpo|Your data protection lead|Ifeoma Nwosu}, on {contact|How to reach them|dpo@ our company}.',
      ],
      questions: [
        {
          ask: 'Which of these is personal data?',
          options: [
            'All of them: a phone number, CCTV of a customer, and a delivery note with a name',
            'Only the phone number',
            'Only the CCTV, because it shows a face',
          ],
          why: 'Each can identify a real person, so each is personal data.',
          hint: 'Could each one point to a particular person?',
        },
        {
          ask: 'A staff member hands in a sick note. What kind of data is it?',
          options: [
            'Sensitive personal data, because it’s about health',
            'Ordinary personal data, like a phone number',
            'Not personal data, because it’s a company record',
          ],
          why: 'Health information is sensitive personal data and needs extra protection.',
          hint: 'What is the note about?',
        },
      ],
    },
    // ----------------------------------------------------------------- DP-02
    {
      code: 'DP-02',
      title: 'The rules for using it',
      when: 'Collecting, using or keeping personal data',
      aim: 'Know the principles in the Act: a clear purpose, only what’s needed, accurate, not kept too long, kept secure, and used openly with a lawful reason.',
      facts: [
        ['Who', 'Everyone who handles personal data'],
        ['Where', 'Forms, systems, files'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Six rules on one card'],
      ],
      slides: [
        {
          title: 'Six rules on one card',
          points: [
            '**1. For a clear purpose,** said at the time. **2. Only what’s needed** for it.',
            '**3. Accurate,** and corrected when it’s wrong. **4. Not kept longer** than needed.',
            '**5. Kept secure.** **6. Used openly and fairly:** people know what you do with it.',
            'The company must be able to show it follows them. That’s **accountability**.',
          ],
          picture: paper(
            'The six principles of the Act on one card: purpose, only what’s needed, accurate, not kept too long, secure, open and fair',
            [
              head('The six rules', { tag: tag('NDPA s.24', 'blue') }),
              lines(
                ['1. Clear purpose', '', { mark: 1 }],
                ['2. Only what’s needed', '', { mark: 1 }],
                ['3. Accurate', '', { mark: 2 }],
                ['4. Not kept too long', '', { mark: 2 }],
                ['5. Secure', '', { mark: 3 }],
                ['6. Open and fair', '', { mark: 3 }],
              ),
              note('And be able to show it: accountability.', 'blue', 4),
            ],
          ),
        },
        {
          title: 'Only what you need',
          points: [
            'For a delivery, you need a **name, phone and address**. You don’t need their date of birth or a photo of their ID.',
            'Every extra thing you collect is something you must protect, and something that can leak.',
            'Before adding a field to a form, ask: **what will we use this for?**',
          ],
          picture: paper(
            'A delivery form with fields that are needed beside ones that aren’t: date of birth, ID photo, religion',
            [
              head('Delivery form'),
              split(
                [
                  right(
                    'Needed',
                    [
                      checks(
                        ['Name', true],
                        ['Phone', true],
                        ['Delivery address', true],
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  wrong(
                    'Not needed',
                    [
                      checks(
                        ['Date of birth', false],
                        ['Photo of ID', false],
                        ['Religion', false],
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note('If you won’t use it, don’t ask for it.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'A lawful reason for each use',
          points: [
            'The Act lists the reasons data can be used. Common ones at work: **to deliver what someone asked for** (a contract), **because the law requires it** (like tax), and **with their consent**.',
            'Consent must be **freely given, specific and clear**, and as easy to withdraw as to give.',
            '**Marketing messages need consent.** Having someone’s number for a delivery doesn’t mean you can add them to promotions.',
          ],
          careful:
            'Adding a customer to a promotions broadcast list just because you have their number can break the law.',
          picture: phone(
            'A customer receives promotion messages after giving her number only for a delivery, and asks how they got it',
            [
              head('Prime Foods Promotions'),
              chat(
                ['them', '🎉 30% off this weekend! Reply STOP to opt out'],
                [
                  'us',
                  'I only gave you my number for one delivery. Who said you can send me adverts?',
                ],
              ),
              note(
                'Number given for a delivery, used for adverts: no consent.',
                'red',
                3,
              ),
            ],
          ),
        },
        {
          title: 'Keep it accurate, and not forever',
          points: [
            'Correct wrong details as soon as you find them, in every place they’re kept.',
            'Follow your company’s **retention rules**: how long each kind of record is kept, then deleted or shredded.',
            'Old data nobody uses is pure risk: it can still leak, and you still have to protect it.',
          ],
          picture: paper(
            'A retention schedule: how long each kind of record is kept before it’s deleted or shredded',
            [
              head('How long we keep it'),
              table(
                ['Record', 'Kept for', 'Then'],
                [
                  ['Delivery notes', cell('2 years', { mark: 2 }), 'Shred'],
                  ['Invoices and receipts', '6 years', 'Delete or shred'],
                  ['CCTV footage', '30 days', 'Auto-delete'],
                  [
                    'Unsuccessful job applications',
                    cell('6 months', { mark: 2 }),
                    'Delete',
                  ],
                ],
              ),
              note('Wrong details fixed everywhere they’re kept.', 'blue', 1),
            ],
          ),
        },
      ],
      never: [
        'Collect information “just in case”.',
        'Use data for something different from what people were told.',
        'Send marketing to people who haven’t agreed to it.',
      ],
      trouble: [
        [
          'Your manager wants to use customer numbers for promotions',
          'Check whether those customers agreed to marketing. If not, raise it with the data protection lead.',
        ],
        [
          'You find records far older than the retention period',
          'Tell your manager. Don’t delete them yourself without checking they aren’t needed.',
        ],
        [
          'A customer says their details are wrong',
          'Correct them in every system, and confirm with the customer.',
        ],
      ],
      remember: {
        rule: 'Need it, say why, keep it right, then let go.',
        turn: 'Look at one form your team uses. Is there a field you never use? Suggest removing it.',
      },
      rules: [
        'Our retention rules are in {where|Where retention rules are kept|the data protection policy, in Documents}.',
      ],
      questions: [
        {
          ask: 'For a home delivery, what should you collect?',
          options: [
            'Name, phone and delivery address',
            'Name, phone, address, date of birth and a photo of their ID',
            'Whatever the customer is willing to give',
          ],
          why: 'Only what’s needed for the purpose. Extra data is extra risk.',
          hint: 'What does the driver actually need?',
        },
        {
          ask: 'You have a customer’s number from a delivery. Can you add them to your promotions list?',
          options: [
            'Not without their consent to marketing',
            'Yes, since they’re already a customer',
            'Yes, if you include a way to opt out',
          ],
          why: 'Marketing needs its own consent. A delivery number was given for a different purpose.',
          hint: 'What did they give the number for?',
        },
        {
          ask: 'Why should old records be deleted when they’re no longer needed?',
          options: [
            'They can still leak, and the law says not to keep data longer than needed',
            'To save space on the computer',
            'Because old records are always inaccurate',
          ],
          why: 'Data kept longer than needed breaks the rules and is still at risk.',
          hint: 'What happens to old records if there’s a breach?',
        },
      ],
    },
    // ----------------------------------------------------------------- DP-03
    {
      code: 'DP-03',
      title: 'Everyday care',
      when: 'Every day, at the counter, desk and printer',
      aim: 'Protect personal data in the small moments where most leaks happen: screens, paper, printers, phones and conversations.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Counter, desk, printer, phone'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A clean-desk and screen habit'],
      ],
      slides: [
        {
          title: 'Screens others can see',
          points: [
            'Turn screens at the counter so **customers can’t read other customers’ details**.',
            '**Lock your screen every time you walk away**: Windows key and L, or Control, Command and Q on a Mac.',
            'Close a customer’s record before serving the next one.',
          ],
          picture: scene(
            'At the counter, the next customer in the queue can read Mr Danladi’s details on Chioma’s screen. She turns it and closes the record.',
            [
              talk(
                then('The next customer leans in and reads the screen.', 1),
                us('Chioma', 'Sorry, one moment.', 1),
                then(
                  'She turns the screen away and closes Mr Danladi’s record.',
                  3,
                ),
              ),
              note('Locked when she steps away: Windows + L.', 'blue', 2),
            ],
          ),
        },
        {
          title: 'Paper is data too',
          points: [
            '**Collect printouts at once.** The printer tray is where payslips and contracts get read by the wrong person.',
            'Keep forms and files **in a locked drawer**, not on the desk overnight.',
            '**Shred** anything with personal data. Never put it in the bin whole, or reuse it as scrap paper.',
          ],
          picture: paper(
            'A clean-desk check at the end of the day: printer tray empty, drawer locked, screen locked, shredding done',
            [
              head('End of day'),
              checks(
                ['Printer tray empty', true, 1],
                ['Forms and files in the locked drawer', true, 2],
                ['Screen locked or logged off', true, 2],
                ['Old forms shredded, not binned', true, 3],
              ),
            ],
          ),
        },
        {
          title: 'Phones and photos',
          points: [
            'Don’t photograph customers’ ID cards, forms or screens on your **personal phone**.',
            'If an ID must be copied, use the company’s system, and delete any copy from your phone.',
            'Lock your phone with a PIN or fingerprint. Work chats on it may hold personal data.',
          ],
          careful:
            'Photos on a personal phone end up in cloud backups, WhatsApp media and shared albums, far beyond your control.',
          picture: phone(
            'Chioma’s phone gallery with a photo of a customer’s ID next to family photos, synced to the cloud',
            [
              head('Gallery', { tag: tag('Backed up to cloud', 'amber') }),
              table(
                ['', '', ''],
                [
                  [
                    'Birthday',
                    cell('Customer ID card', { red: true, mark: 1 }),
                    'Beach',
                  ],
                  ['Church', 'Family', 'Market'],
                ],
              ),
              note('Delete it. Use the company system.', 'red', 2),
            ],
          ),
        },
        {
          title: 'Careful what you say aloud',
          points: [
            'Don’t read out account numbers, balances or medical details where others can hear.',
            'On the phone in a busy space, **confirm details without saying them in full**: “Is that the number ending 7730?”',
            'Gossip about a customer’s or colleague’s private life is a data leak too.',
          ],
          picture: scene(
            'On the phone in a busy shop, Chioma checks the customer’s number by asking about the last four digits instead of reading it out',
            [
              split(
                [
                  wrong(
                    'Out loud',
                    [
                      talk(
                        us(
                          'Chioma',
                          'Your number is 0805 211 7730 and you owe ₦84,000?',
                        ),
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  right(
                    'Discreet',
                    [talk(us('Chioma', 'Is that the number ending 7730?'))],
                    2,
                  ),
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Leave a screen with personal data unlocked when you step away.',
        'Put papers with personal data in an ordinary bin.',
        'Keep customers’ ID photos on your personal phone.',
      ],
      trouble: [
        [
          'You find someone else’s payslip on the printer',
          'Don’t read it. Hand it to them sealed, or to HR.',
        ],
        [
          'There’s no shredder',
          'Keep papers in a locked box until they can be shredded. Ask your manager for one.',
        ],
        [
          'A customer photographs your screen',
          'Ask them to delete it and tell your supervisor. Turn the screen away.',
        ],
      ],
      remember: {
        rule: 'Lock it, collect it, shred it, hush it.',
        turn: 'Before you leave today, do the end-of-day check: printer, drawer, screen, shredding.',
      },
      rules: [
        'Shredding is {where|Where shredding happens|in the locked box by the back office, emptied on Fridays}.',
      ],
      questions: [
        {
          ask: 'You need to step away from the counter for two minutes. What do you do?',
          options: [
            'Lock the screen',
            'Leave it on. You’ll be right back',
            'Ask the customer at the counter to keep an eye on it',
          ],
          why: 'Two minutes is plenty of time for someone to read or photograph a record.',
          hint: 'Who could see the screen while you’re gone?',
        },
        {
          ask: 'A customer’s old order forms are no longer needed. How do you dispose of them?',
          options: [
            'Shred them',
            'Put them in the bin',
            'Use the back as scrap paper',
          ],
          why: 'Paper with personal data must be destroyed so nobody can read it.',
          hint: 'Who could read them in the bin or as scrap?',
        },
        {
          ask: 'On a busy shop floor, how do you confirm a caller’s phone number?',
          options: [
            'Ask them to confirm the last four digits',
            'Read the full number back to them clearly',
            'Ask them to spell out their account number',
          ],
          why: 'It confirms it’s right without everyone nearby hearing their details.',
          hint: 'Who else is listening?',
        },
      ],
    },
    // ----------------------------------------------------------------- DP-04
    {
      code: 'DP-04',
      title: 'Sharing safely',
      when: 'Someone asks for information, or you need to send it',
      aim: 'Check who’s asking and why before sharing anyone’s details, share only what’s needed, and send it the safe way.',
      facts: [
        ['Who', 'Everyone who gets asked for information'],
        ['Where', 'Phone, counter, email, WhatsApp'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Three checks before you share'],
      ],
      slides: [
        {
          title: 'Three checks before you share',
          points: [
            '**Who are they?** Check identity, not just a confident voice.',
            '**Are they entitled to it?** A husband, a friend or a “cousin” is not the customer.',
            '**What’s the least they need?** Share only that, by the safe route.',
          ],
          picture: paper(
            'Three checks before sharing anyone’s information: who they are, whether they’re entitled to it, and the least they need',
            [
              head('Before you share'),
              lines(
                ['Who are they?', 'Check, don’t assume', { mark: 1 }],
                [
                  'Are they entitled?',
                  'The person, or someone allowed',
                  { mark: 2 },
                ],
                ['Least they need?', 'Only that, the safe way', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: '“I’m calling for my wife”',
          points: [
            'A caller says he’s Mrs Danladi’s husband and wants her order history and address. **He isn’t the customer.**',
            'Don’t confirm she’s a customer at all. Offer to pass a message to her, or ask her to call.',
            'Callers who push hard, or say it’s urgent, are often the ones to be most careful with.',
          ],
          careful:
            'Someone trying to find a person who’s left them, or who owes them money, may pretend to be family. Your care can keep someone safe.',
          picture: scene(
            'A caller claiming to be Mrs Danladi’s husband asks for her address. Chioma won’t confirm anything and offers to pass on a message.',
            [
              talk(
                them(
                  'Caller',
                  'I’m Mrs Danladi’s husband. Give me the address on her order.',
                  1,
                ),
                us('Chioma', 'I can’t share any customer’s details, sir.', 2),
                us(
                  'Chioma',
                  'If she’s a customer, I can pass her a message to call you.',
                  2,
                ),
                them('Caller', 'This is urgent!'),
                us('Chioma', 'I understand. I still can’t share it.', 3),
              ),
            ],
          ),
        },
        {
          title: 'Police, lawyers and “head office”',
          points: [
            'Requests from **police, courts, lawyers or regulators** go to your manager or the data protection lead, in writing. **Don’t hand data over at the counter.**',
            'Requests by email from “head office” or a “director” asking for staff or customer lists: **check by calling a number you already know**.',
            'Real requests can wait an hour for the right person. Scams can’t.',
          ],
          picture: phone(
            'An email that looks like it’s from the MD asking for a list of all customers and phone numbers urgently, from a gmail address',
            [
              head('Email'),
              chat(
                ['them', 'From: Mr Adebayo (adebayo.md.office@gmail.com)'],
                [
                  'them',
                  'Send me the full customer list with phone numbers in the next 30 minutes. Very urgent. Don’t discuss.',
                ],
              ),
              note(
                'Gmail address, urgency, “don’t discuss”: call him on his known number.',
                'red',
                2,
              ),
              note('Police or lawyers: to the manager, in writing.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'Send it the safe way',
          points: [
            'Use the **company email or system**, not your personal WhatsApp or Gmail.',
            '**Double-check the address** before you send. Autocomplete puts the wrong person in.',
            'Emailing many people? Use **Bcc**. Sending a file with lots of personal data? Ask about a password or a secure link.',
          ],
          picture: paper(
            'Sending a customer list safely: company email, the address checked, Bcc for groups, and a password-protected file',
            [
              head('Sending personal data'),
              checks(
                ['Company email, not personal WhatsApp', true, 1],
                ['Address checked, not autocompleted', true, 2],
                ['Groups in Bcc', true, 3],
              ),
              file('Customer list Dec.xlsx', 'Password sent separately', 3),
            ],
          ),
        },
      ],
      never: [
        'Confirm someone is a customer, or give their details, to a caller you can’t verify.',
        'Hand data to police or lawyers at the counter without your manager.',
        'Send personal data from a personal phone or email account.',
      ],
      trouble: [
        [
          'The caller says they are the customer',
          'Check something only the customer would know, as your company’s process says, before you discuss anything.',
        ],
        [
          'A colleague from another branch asks for a customer’s details',
          'Share only if they need it for their work, through the company system.',
        ],
        [
          'You sent data to the wrong person',
          'That’s a breach. Tell your manager straight away. Lesson DP-07 covers what happens next.',
        ],
      ],
      remember: {
        rule: 'Who, entitled, least needed, safe way.',
        turn: 'Agree with your team today what you check before discussing an account with a caller.',
      },
      rules: [
        'Before discussing an account by phone we check {check|What you check on the phone|the customer’s full name and the last order date}.',
        'Requests from police, courts or lawyers go to {who|Who handles official requests|the data protection lead}.',
      ],
      questions: [
        {
          ask: 'A caller says he’s a customer’s husband and wants her delivery address. What do you do?',
          options: [
            'Share nothing, and offer to pass her a message',
            'Give him the address, since they’re married',
            'Ask him for her date of birth, then share it',
          ],
          why: 'He isn’t the customer, and even confirming she’s a customer can put someone at risk.',
          hint: 'Whose data is it?',
        },
        {
          ask: 'An urgent email from the MD’s Gmail asks for the full customer list. What’s right?',
          options: [
            'Call the MD on a number you already know to check',
            'Send it, since the MD can see any data',
            'Reply to the email to ask if it’s really him',
          ],
          why: 'Urgency, a personal address and secrecy are signs of a scam. Check by another route.',
          hint: 'If it’s a scam, who answers a reply to the email?',
        },
        {
          ask: 'A police officer at the counter asks for a customer’s address. What do you do?',
          options: [
            'Politely pass it to your manager or the data protection lead, in writing',
            'Give it, because police can always have it',
            'Refuse and ask them to leave',
          ],
          why: 'Official requests are real, but they must be checked and handled by the right person.',
          hint: 'Who should decide what is shared?',
        },
      ],
    },
    // ----------------------------------------------------------------- DP-05
    {
      code: 'DP-05',
      title: 'Passwords, phones and scams',
      when: 'Signing in, using phones, reading messages',
      aim: 'Keep accounts safe with strong, unshared passwords and codes, and spot the phishing messages and calls that try to trick you.',
      facts: [
        ['Who', 'Everyone with a work login'],
        ['Where', 'Email, systems, phones'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Five signs of a scam'],
      ],
      slides: [
        {
          title: 'Passwords and codes',
          points: [
            'Use a **long passphrase**: three or four unrelated words, like “Mango-Bridge-Kettle-Rain”. Longer beats complicated.',
            '**A different password for each account.** One leak shouldn’t unlock everything.',
            '**Never share your login**, even with your manager. Ask IT to give them their own.',
            '**One-time codes (OTPs) are never shared.** No real bank, IT team or supplier will ask for one.',
          ],
          picture: paper(
            'Weak passwords beside a long passphrase, and a reminder that one-time codes are never shared',
            [
              head('Passwords'),
              table(
                ['Weak', 'Strong'],
                [
                  [
                    cell('Chioma123', { red: true }),
                    cell('Mango-Bridge-Kettle-Rain', { mark: 1 }),
                  ],
                  [
                    cell('Same for every account', { red: true }),
                    cell('Different each time', { mark: 2 }),
                  ],
                ],
              ),
              note('Your login is yours alone.', 'blue', 3),
              note('An OTP is never shared. Not with anyone.', 'red', 4),
            ],
          ),
        },
        {
          title: 'Five signs of a scam message',
          points: [
            '**Urgency or fear:** “Your account will be closed in 1 hour.”',
            '**A strange sender:** a Gmail address, a misspelt company name, an unknown number.',
            '**A link or attachment** you weren’t expecting.',
            '**A request for codes, passwords or money.** **Secrecy:** “Don’t tell anyone.”',
          ],
          picture: phone(
            'An SMS pretending to be from a bank, with the signs of a scam marked',
            [
              head('SMS from 0907 112 4459'),
              chat([
                'them',
                'BANK ALERT: Your acc0unt is restricted. Verify within 1 hour or it will be closed: bit.ly/acct-verify. Share the OTP sent to you. Do not disclose this message.',
              ]),
              lines(
                ['Urgent: “within 1 hour”', '', { mark: 1 }],
                [
                  'A phone number, not your bank’s name; “acc0unt”',
                  '',
                  { mark: 2 },
                ],
                ['A short link', '', { mark: 3 }],
                ['Asks for the OTP, and secrecy', '', { mark: 4 }],
              ),
            ],
          ),
        },
        {
          title: 'Calls that pretend to be IT or the bank',
          points: [
            'A caller says they’re from **IT, the bank or a supplier**, and needs your password, a code, or remote access to “fix” something.',
            '**Hang up, and call back on a number you already know.** Real teams won’t mind.',
            'Never install apps or give remote access because a caller asked.',
          ],
          picture: scene(
            'A caller says he’s from IT and needs Chioma’s password to fix her email. She hangs up and calls the IT desk on the known number.',
            [
              talk(
                them(
                  'Caller',
                  'This is IT. Your email is broken. Give me your password and I’ll fix it.',
                  1,
                ),
                us(
                  'Chioma',
                  'I’ll call the IT desk back on the usual number.',
                  2,
                ),
                then('She calls the known number. IT never called her.', 2),
              ),
              note('Never give a password over the phone.', 'red', 1),
            ],
          ),
        },
        {
          title: 'Phones, and when one is lost',
          points: [
            'Lock your phone with a PIN or fingerprint, and keep it updated.',
            'Only install apps from the official store.',
            '**Lost or stolen phone with work apps or chats?** Tell your manager or IT **the same hour**, so accounts can be locked.',
          ],
          careful:
            'If you clicked a link or gave a code, say so at once. It’s far easier to fix in minutes than in days.',
          picture: phone(
            'Chioma messages IT within the hour after losing her phone, and IT signs her out of her work accounts',
            [
              head('IT help'),
              chat(
                [
                  'us',
                  'My phone was stolen at the bus stop 20 minutes ago. Work email and WhatsApp were on it.',
                ],
                [
                  'them',
                  'Thanks for telling us fast. We’ve signed you out of email and changed your password.',
                ],
              ),
              note('Reported in 20 minutes.', 'green', 3),
            ],
          ),
        },
      ],
      never: [
        'Share a password or one-time code with anyone.',
        'Click a link in an unexpected message asking you to “verify” or “unlock”.',
        'Give remote access to a caller you didn’t call.',
      ],
      trouble: [
        [
          'You clicked a suspicious link',
          'Tell IT or your manager straight away. Change your password if they say to.',
        ],
        [
          'A colleague asks to borrow your login',
          'Say no kindly. Ask your manager to get them their own access.',
        ],
        [
          'You can’t remember all your passwords',
          'Ask IT about a password manager. Don’t write them on a note by the screen.',
        ],
      ],
      remember: {
        rule: 'Long passphrase. Never share. Check, then click.',
        turn: 'Change one weak password today to a long passphrase of three or four words.',
      },
      rules: [
        'Suspicious messages are reported to {who|Who suspicious messages go to|it@ our company}.',
        'A lost work phone is reported to {lost|Who you tell about a lost phone|IT on 0803 000 0000} within an hour.',
      ],
      questions: [
        {
          ask: 'Which is the strongest password?',
          options: ['Mango-Bridge-Kettle-Rain', 'Chioma@123', 'P@ssw0rd!'],
          why: 'Length matters most. Four unrelated words are long and hard to guess.',
          hint: 'Which is longest, and not about you?',
        },
        {
          ask: 'A caller from “the bank” asks for the code you just received by SMS. What do you do?',
          options: [
            'Never share it. Hang up and call the bank on its known number',
            'Share it, since they called you and know your name',
            'Share it only if they can tell you your balance',
          ],
          why: 'One-time codes are never shared. Anyone asking is trying to get into your account.',
          hint: 'Who should ever know your one-time code?',
        },
        {
          ask: 'You clicked a link in a strange message, then realised. What now?',
          options: [
            'Tell IT or your manager straight away',
            'Delete the message and hope it was nothing',
            'Wait to see if anything goes wrong first',
          ],
          why: 'Minutes matter. IT can lock accounts and limit the damage if they know quickly.',
          hint: 'When is it easiest to fix?',
        },
      ],
    },
    // ----------------------------------------------------------------- DP-06
    {
      code: 'DP-06',
      title: 'People’s rights',
      when: 'Someone asks about their data',
      aim: 'Recognise when a customer or colleague is using their rights under the Act, and pass their request on the same day so it’s answered properly.',
      facts: [
        ['Who', 'Everyone who deals with customers or staff'],
        ['Where', 'Counter, phone, email, chat'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Spot the request, pass it on'],
      ],
      slides: [
        {
          title: 'The rights people have',
          points: [
            'People have the right to **know what data you hold** about them and get a copy, to have it **corrected**, and in many cases **deleted**.',
            'They can **object** to some uses, like marketing, and **withdraw consent** they gave, at any time.',
            'These rights are in Part VI of the Act. They belong to customers and staff alike.',
          ],
          picture: paper(
            'The rights people have over their data: to know and get a copy, to correct, to delete, to object and to withdraw consent',
            [
              head('People’s rights', { tag: tag('NDPA Part VI', 'blue') }),
              lines(
                ['Know, and get a copy', '', { mark: 1 }],
                ['Correct it', '', { mark: 1 }],
                ['Delete it, in many cases', '', { mark: 1 }],
                ['Object, e.g. to marketing', '', { mark: 2 }],
                ['Withdraw consent', '', { mark: 2 }],
              ),
            ],
          ),
        },
        {
          title: 'Spot the request',
          points: [
            'People rarely say “I’m making a request under section 34”. They say **“What do you have on me?”**, **“Stop texting me”** or **“Delete my details.”**',
            'It can come at the counter, on the phone, by email, or in a chat.',
            'Any of these is a request. **Don’t ignore it, argue, or refuse it yourself.**',
          ],
          picture: phone(
            'Three customer messages that are each a rights request in plain words: what do you have, stop texting, delete my details',
            [
              head('Customer messages'),
              chat(
                ['them', 'What information do you people have about me?'],
                ['them', 'Please stop sending me these promotions.'],
                ['them', 'I’ve closed my account. Delete my details.'],
              ),
              note('Each one is a rights request.', 'blue', 2),
            ],
          ),
        },
        {
          title: 'Pass it on the same day',
          points: [
            'Thank them, and say it’ll be dealt with. Note **who, how to reach them, and exactly what they asked.**',
            'Pass it to the **data protection lead or your manager the same day.** There are time limits for answering.',
            'Opt-outs from marketing can usually be done at once: **stop the messages today.**',
          ],
          careful:
            'Don’t hand over a copy of someone’s data yourself unless that’s your job. Their identity must be checked first, or you could give it to the wrong person.',
          picture: paper(
            'Chioma’s note of a request passed to the data protection lead the same day: who, contact, what they asked and when',
            [
              head('Rights request', { tag: tag('Passed on today', 'green') }),
              facts(
                ['Who', 'Ibrahim Danladi', 1],
                ['Contact', '0805 211 7730', 1],
                ['Asked', '“Delete my details, I’ve closed my account”', 1],
                ['Received', '14 Nov, 11:20 am, WhatsApp', 2],
                ['Passed to', 'Ifeoma, data protection lead, 11:35 am', 2],
              ),
              note('Marketing stopped today.', 'green', 3),
            ],
          ),
        },
      ],
      never: [
        'Ignore or argue with a request about someone’s data.',
        'Hand over a copy of someone’s data without checking who they are.',
        'Keep sending marketing after someone asks you to stop.',
      ],
      trouble: [
        [
          'They want everything deleted, but they owe money',
          'Pass it on anyway. Some records must be kept by law; the data protection lead will explain what can and can’t be deleted.',
        ],
        [
          'A colleague asks for their own HR file',
          'That’s a request too. Pass it to HR.',
        ],
        [
          'They’re angry about how their data was used',
          'Listen, apologise, note it, and pass it on the same day.',
        ],
      ],
      remember: {
        rule: 'Spot it, note it, pass it on today.',
        turn: 'Find out who in your company handles data requests, and how to reach them.',
      },
      rules: [
        'Data requests go to {who|Who handles data requests|the data protection lead, Ifeoma} the same day, by {how|How requests are passed on|email to dpo@ our company}.',
      ],
      questions: [
        {
          ask: 'A customer says “Stop sending me these promotions.” What is it?',
          options: [
            'A request to object to marketing, to act on today',
            'A complaint to ignore if they’re still a customer',
            'Something to raise at the next team meeting',
          ],
          why: 'People can object to marketing at any time. Stop the messages and pass it on.',
          hint: 'Which right are they using?',
        },
        {
          ask: 'A caller asks for a copy of all the data you hold on him. What do you do?',
          options: [
            'Note the request and pass it on the same day',
            'Email him his file straight away',
            'Tell him that information is confidential',
          ],
          why: 'It’s his right, but identity must be checked and it must be answered properly.',
          hint: 'What if the caller isn’t who he says?',
        },
      ],
    },
    // ----------------------------------------------------------------- DP-07
    {
      code: 'DP-07',
      title: 'When something goes wrong',
      when: 'Data is lost, stolen, sent wrongly or seen by the wrong person',
      aim: 'Recognise a data breach, report it inside the company at once, and know why speed matters: the company may have only 72 hours to tell the Commission.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Wherever data is'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Report it in the first hour'],
      ],
      before: ['You know who your data protection lead is (DP-01).'],
      beforeNote: {
        title: 'Mistakes happen',
        text: 'Hiding a breach is what turns a mistake into a disaster. Reporting quickly is what the company needs from you.',
      },
      slides: [
        {
          title: 'What a breach is',
          points: [
            'A breach is when personal data is **lost, stolen, destroyed, changed, or seen by someone who shouldn’t see it**, by accident or on purpose.',
            'Examples: an email to the wrong customer, a stolen laptop, a list posted in the wrong group, a hacked account, files thrown away whole.',
            'It doesn’t have to be a hacker. Most breaches are everyday mistakes.',
          ],
          picture: paper(
            'Everyday breaches: an invoice emailed to the wrong customer, a stolen laptop, a staff list in the wrong group, papers in the bin',
            [
              head('These are all breaches'),
              table(
                ['What happened', 'Breach?'],
                [
                  [
                    'Invoice emailed to the wrong customer',
                    tagCell('Yes', 'red', 1),
                  ],
                  [
                    'Laptop with customer files stolen',
                    tagCell('Yes', 'red', 1),
                  ],
                  [
                    'Staff salary list posted in a group',
                    tagCell('Yes', 'red', 2),
                  ],
                  ['Forms put in the bin whole', tagCell('Yes', 'red', 3)],
                ],
              ),
            ],
          ),
        },
        {
          title: 'Report it in the first hour',
          points: [
            'Tell your **manager and the data protection lead at once**, even if you’re not sure it’s a breach.',
            'Say: **what happened, when, what data, how many people, and what you’ve done so far.**',
            'Don’t try to investigate it yourself, and don’t delete evidence like the sent email.',
          ],
          picture: phone(
            'Segun reports to the data protection lead within minutes: wrong email, what data, how many people, what he’s done',
            [
              head('Ifeoma, data protection lead'),
              chat(
                [
                  'us',
                  'I’ve just emailed the December statement list to the wrong customer, at 2:10.',
                ],
                [
                  'us',
                  'It has 40 customers’ names, phones and balances. I’ve asked her to delete it.',
                ],
                [
                  'them',
                  'Thank you for telling me straight away. Call me now, please.',
                ],
              ),
              note('Reported at 2:15. Five minutes.', 'green', 1),
              note('What, when, what data, how many, what’s done.', 'blue', 2),
            ],
          ),
        },
        {
          title: 'Why minutes matter',
          points: [
            'If a breach is likely to put people at risk, the company must tell the **Nigeria Data Protection Commission within 72 hours** of becoming aware (section 40).',
            'If the risk to people is high, **they must be told too**, quickly, so they can protect themselves.',
            'The company can only do this if it hears about the breach first, **from you.**',
          ],
          picture: paper(
            'The 72-hour clock after a breach: staff report in the first hour, the company assesses, then tells the Commission and, if needed, the people affected',
            [
              head('After a breach', { tag: tag('72 hours', 'red') }),
              lines(
                [
                  'First hour',
                  'You report it inside',
                  { mark: 3, strong: true },
                ],
                [
                  'Same day',
                  'Company checks the risk, contains it',
                  { mark: 1 },
                ],
                [
                  'Within 72 hours',
                  'Tells the Commission, if there’s risk',
                  { mark: 1 },
                ],
                ['Quickly', 'Tells the people, if risk is high', { mark: 2 }],
              ),
            ],
          ),
        },
        {
          title: 'The cost of getting it wrong',
          points: [
            'The Commission can fine companies up to **₦10 million or 2% of the previous year’s gross revenue, whichever is higher**, for the most significant companies, and **₦2 million or 2%** for others (section 48).',
            'The bigger cost is often **trust**: customers who leave, and staff who stop sharing.',
            'Hidden breaches are always worse when they come out. Reported ones can usually be contained.',
          ],
          tip: 'Nobody is ever in trouble for reporting a breach quickly. The trouble starts when one is hidden.',
          picture: paper(
            'The penalties under the Act: the higher of ₦10 million or 2% of revenue for the most significant companies, ₦2 million or 2% for others',
            [
              head('Penalties', { tag: tag('NDPA s.48', 'blue') }),
              table(
                ['Company', 'Up to, whichever is higher'],
                [
                  [
                    cell('Of major importance', { mark: 1 }),
                    '₦10 million or 2% of revenue',
                  ],
                  [cell('Others', { mark: 1 }), '₦2 million or 2% of revenue'],
                ],
              ),
              note('And the cost in trust.', 'amber', 2),
            ],
          ),
        },
      ],
      never: [
        'Hide a breach, or hope nobody notices.',
        'Delete the evidence, like the email you sent by mistake.',
        'Contact the people affected yourself before the company decides how.',
      ],
      trouble: [
        [
          'You’re not sure it’s really a breach',
          'Report it anyway. Let the data protection lead decide.',
        ],
        [
          'It happened at the weekend',
          'Report it as soon as you know, using the out-of-hours contact. The 72 hours don’t pause.',
        ],
        [
          'A colleague caused it and asked you not to tell',
          'You must still report it. Encourage them to report it with you.',
        ],
      ],
      remember: {
        rule: 'A breach is reported in the first hour.',
        turn: 'Save your data protection lead’s number in your phone today.',
      },
      rules: [
        'Breaches are reported to {who|Who breaches are reported to|Ifeoma, the data protection lead, on 0803 000 0000}, day or night.',
      ],
      questions: [
        {
          ask: 'You email a list of customers’ balances to the wrong customer. What do you do first?',
          options: [
            'Tell your manager and the data protection lead at once',
            'Ask the customer to delete it, and leave it there',
            'Delete it from your sent folder so it’s gone',
          ],
          why: 'The company needs to know straight away to contain it and meet its 72-hour duty.',
          hint: 'Who needs to know to start the 72-hour clock?',
        },
        {
          ask: 'How long might the company have to tell the Commission about a breach?',
          options: [
            '72 hours from becoming aware',
            'Two weeks',
            'Until the end of the month',
          ],
          why: 'Section 40 of the Act gives 72 hours where a breach is likely to put people at risk.',
          hint: 'It’s counted in hours.',
        },
        {
          ask: 'You’re not sure whether a lost USB stick had personal data on it. What do you do?',
          options: [
            'Report it anyway, and let the data protection lead decide',
            'Wait until you’re sure before saying anything',
            'Keep looking for it before telling anyone',
          ],
          why: 'Unsure is reason enough. Waiting uses up time the company may not have.',
          hint: 'What happens to the 72 hours while you wait?',
        },
      ],
    },
    // ----------------------------------------------------------------- DP-08
    {
      code: 'DP-08',
      title: 'Staff and HR records',
      when: 'You can see colleagues’ information',
      aim: 'Treat colleagues’ data with the same care as customers’: look only at what your role needs, keep pay and health private, and never share it.',
      facts: [
        ['Who', 'Managers, HR, finance, and everyone'],
        ['Where', 'HR system, payroll, files'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Look only at what your role needs'],
      ],
      slides: [
        {
          title: 'Colleagues’ data is personal data',
          points: [
            'Staff records hold some of the most private data a company has: **salary, bank details, home address, health, disciplinary records.**',
            'It’s protected by the same Act, with the same rights, as customers’ data.',
            'Being a colleague, or a manager, doesn’t give you a right to see it.',
          ],
          picture: paper(
            'A staff record with private fields: salary, bank account, home address, sick notes and a disciplinary record',
            [
              head('Staff record: Segun Ade', { tag: tag('Private', 'red') }),
              facts(
                ['Salary', '₦380,000 a month', 1],
                ['Bank', 'GTBank ****2210', 1],
                ['Home address', '22 Ojuelegba Rd', 1],
                ['Sick notes', '2 this year', 2],
                ['Disciplinary', 'One warning, 2025', 2],
              ),
            ],
          ),
        },
        {
          title: 'Look only at what your role needs',
          points: [
            'Systems may let you see more than you need. **Only open what your work requires.**',
            'A manager needs their team’s leave and goals; usually **not** their bank details or medical notes.',
            'Looking up a colleague’s salary or address out of curiosity is misuse, even if the system lets you.',
          ],
          careful:
            'Most HR systems record who looked at what. Curiosity leaves a trail.',
          picture: paper(
            'What a manager needs to see about their team, beside what they don’t',
            [
              head('A manager needs'),
              split(
                [
                  right(
                    'Usually yes',
                    [
                      checks(
                        ['Leave and absence', true],
                        ['Goals and reviews', true],
                        ['Work contact details', true],
                      ),
                    ],
                    2,
                  ),
                ],
                [
                  wrong(
                    'Usually no',
                    [
                      checks(
                        ['Bank details', false],
                        ['Medical notes', false],
                        ['Home address', false],
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note('Every look is logged.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'Pay and health stay private',
          points: [
            '**Never share a colleague’s salary, bonus or deductions** with others. Payslips go only to the person.',
            '**Health information** goes only to those who must know, like HR, and only what they need: “unfit for lifting for two weeks”, not the diagnosis.',
            'If someone tells you about their health in confidence, don’t pass it on without their agreement, unless someone’s safety is at risk.',
          ],
          picture: scene(
            'A colleague asks Ngozi in payroll what Segun earns. She doesn’t say.',
            [
              talk(
                them(
                  'Colleague',
                  'Ngozi, how much does Segun earn? Just between us.',
                  1,
                ),
                us(
                  'Ngozi',
                  'I can’t share anyone’s pay. I’d say the same about yours.',
                  1,
                ),
              ),
              note(
                'Sick note to HR: “no lifting for two weeks”, not the diagnosis.',
                'blue',
                2,
              ),
            ],
          ),
        },
        {
          title: 'When people leave, and when you move role',
          points: [
            'When someone leaves, their records are kept only as long as the retention rules say, then deleted.',
            'When **you** change role, your access should change too. **Tell IT if you can still see things you no longer need.**',
            'Never take staff or customer data with you when you leave, on paper, phone or flash drive.',
          ],
          picture: phone(
            'Segun moved from HR to sales and tells IT he can still see payroll, so his access is removed',
            [
              head('IT help'),
              chat(
                [
                  'us',
                  'I moved from HR to Sales on Monday, but I can still see payroll in the system.',
                ],
                ['them', 'Thanks for flagging. We’ve removed your HR access.'],
              ),
              note('Moved role? Access should move too.', 'green', 2),
            ],
          ),
        },
      ],
      never: [
        'Look up a colleague’s pay, address or health out of curiosity.',
        'Share anyone’s salary, bonus or health details.',
        'Take staff or customer data with you when you leave.',
      ],
      trouble: [
        [
          'You can see more than you need',
          'Don’t open it. Tell IT or HR so your access can be put right.',
        ],
        [
          'A colleague asks what someone else earns',
          'Say you can’t share anyone’s pay, including theirs.',
        ],
        [
          'A manager asks for a team member’s medical details',
          'Share only what affects work, through HR: what they can and can’t do, for how long.',
        ],
      ],
      remember: {
        rule: 'Only what your role needs, never shared.',
        turn: 'Check what you can see in your HR or payroll system. Is any of it more than your job needs?',
      },
      rules: [
        'Staff records are kept in {where|Where staff records are kept|Centa HR}, and only {who|Who can see full staff records|HR and the MD} can see them in full.',
      ],
      questions: [
        {
          ask: 'You’re a manager and the system shows your team’s bank details. Should you look?',
          options: [
            'No. Only open what your work needs, and tell IT or HR',
            'Yes, since the system lets you',
            'Only to check they’re correct',
          ],
          why: 'Access isn’t permission. Look only at what your role requires.',
          hint: 'Does managing the team need their bank details?',
        },
        {
          ask: 'A colleague is off sick. Their manager asks HR what’s wrong. What should HR share?',
          options: [
            'Only what affects work, like “no lifting for two weeks”',
            'The full diagnosis, so the manager understands',
            'Nothing at all, not even when they’re back',
          ],
          why: 'Health data is sensitive. Share only what the manager needs to plan the work.',
          hint: 'What does the manager need to know to plan?',
        },
      ],
    },
  ],
};
