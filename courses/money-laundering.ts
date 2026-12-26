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
 * Written by Centa for the Nigerian businesses the money laundering law
 * covers outside banking: car dealers, estate agents and developers, hotels,
 * jewellers, supermarkets, law and accounting firms, consultants, clearing
 * agents, construction companies and others. The law is the Money Laundering
 * (Prevention and Prohibition) Act 2022 (the Act) and the EFCC (Anti-Money
 * Laundering…) Regulations 2024 for designated non-financial businesses and
 * professions, S.I. 39 of 2024, both read in full from the published text:
 * - who’s covered: section 30 and the First Schedule to the Regulations
 * - cash limits and splitting: section 2; penalties, section 19
 * - identifying customers: sections 4 and 6, regulations 23, 24, 29 and 33;
 *   a beneficial owner holds at least 5% (regulation 24(3)(c))
 * - politically exposed persons: section 4(7) to (9), regulation 31
 * - suspicious transactions, immediately and in writing within 24 hours, to
 *   the NFIU: section 7, regulation 35, which also covers telling the
 *   customer and protects anyone who reports in good faith
 * - transactions over the limits, to SCUML within seven days: section 11 and
 *   regulation 36
 * - records for at least five years: section 8, regulation 18
 * - staff trained at least once a year, and the training programme sent to
 *   SCUML by 31 March: regulations 16(5) and 11 to 12.
 */
export const moneyLaundering: CourseSource = {
  slug: 'money-laundering',
  title: 'Money Laundering: Spot It, Report It',
  category: 'Compliance',
  summary:
    'What Nigeria’s money laundering law asks of businesses outside banking, and of the people who work in them: who’s covered, the cash limits, knowing your customer, politically exposed persons, red flags, reporting within 24 hours, and the records to keep. The law asks for staff training at least once a year.',
  audience:
    'Everyone who deals with customers or money at a car dealer, estate agent, hotel, jeweller, supermarket, professional firm or other business the law covers',
  suggestedRoles: [
    'cashier',
    'sales',
    'front desk',
    'receptionist',
    'finance',
    'accounts',
    'compliance',
    'estate agent',
    'manager',
    'director',
  ],
  colour: 'indigo',
  addedOn: '2026-12-26',
  sample: 'ML-03',
  lessons: [
    // ----------------------------------------------------------------- ML-01
    {
      code: 'ML-01',
      title: 'What money laundering is',
      when: 'Before you take money from customers',
      aim: 'Understand how criminals make stolen money look clean, why they need ordinary businesses to do it, and what it costs a business that lets them.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Counter, showroom, office, front desk'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The three stages'],
      ],
      slides: [
        {
          title: 'Dirty money needs a clean story',
          points: [
            'Money from fraud, bribery, drugs, kidnapping or theft is hard to spend. **Someone will ask where it came from.**',
            '**Money laundering** is giving that money a clean story: a car sale, a land deal, a hotel bill.',
            'Banks now ask many questions. So criminals look for **businesses that don’t.**',
          ],
          picture: paper(
            'Money from crime goes through a car sale and comes out looking like an honest sale',
            [
              head('How ₦40 million gets a clean story'),
              lines(
                ['Stolen from a company account', '₦40m', { mark: 1 }],
                ['Spent on two cars, in cash', '₦40m', { mark: 2 }],
                ['Cars sold a month later', '₦37m', { mark: 2 }],
                [
                  '“Where’s it from?” “I sold two cars.”',
                  'Looks clean',
                  { strong: true },
                ],
              ),
              note('It only works if the dealer asks nothing.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'The three stages',
          points: [
            '**Placing it:** getting the cash into the system, often by buying something or paying it in, in small amounts.',
            '**Hiding it:** moving it around, through other accounts, companies and names, until nobody can follow it.',
            '**Using it:** taking it out as something that looks honest, like rent, a refund or the sale of a house.',
          ],
          tip: 'Your business is most useful to a launderer at the first stage and the last: where cash comes in, and where goods or property go out.',
          picture: paper(
            'The three stages of money laundering: placing, hiding and using, with an example of each',
            [
              head('Three stages'),
              table(
                ['Stage', 'What it can look like'],
                [
                  [
                    cell('1. Placing', { mark: 1 }),
                    '₦4.8m cash for a car, three days running',
                  ],
                  [
                    cell('2. Hiding', { mark: 2 }),
                    'Paid by a company nobody has heard of',
                  ],
                  [
                    cell('3. Using', { mark: 3 }),
                    '“Change of plan. Refund it to my brother’s account.”',
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'What’s at stake',
          points: [
            'For **laundering** itself, a person faces **4 to 14 years in prison**, a fine of at least five times the money, or both.',
            'It’s enough that you **should have known**. “I didn’t ask” is not a defence.',
            'For staff and directors who **skip the checks or reports**: a ₦10 million fine, at least three years in prison, or both. For the company, ₦25 million.',
            'And behind the money is a real victim: somebody was robbed, cheated or taken.',
          ],
          picture: paper(
            'The penalties in the Act for laundering and for skipping the checks',
            [
              head('The Act’s penalties', { tag: tag('MLPPA 2022', 'blue') }),
              facts(
                ['Laundering, a person', '4 to 14 years, or 5× the money', 1],
                ['“Ought to have known”', 'Counts too', 2],
                ['Skipping checks, a person', '₦10m, or 3 years or more', 3],
                ['Skipping checks, the company', '₦25m', 3],
              ),
              note('Sections 18 and 19 of the Act.', 'grey', 1),
            ],
          ),
        },
      ],
      never: [
        'Think “it’s not my business where the money came from”. The law says it is.',
        'Help someone make a payment look like something it isn’t.',
        'Change a name, a date or an amount on a receipt to suit a customer.',
      ],
      trouble: [
        [
          'You think a past sale was laundering',
          'Tell your compliance officer now. A late report is far better than none.',
        ],
        [
          'A colleague says “everybody takes cash”',
          'Cash is legal, up to a limit. Lesson ML-03 has the limits, and what to do above them.',
        ],
        [
          'You feel rude asking about money',
          'You’re asking everyone the same thing, because the law says so. Honest customers understand.',
        ],
      ],
      remember: {
        rule: 'Dirty money needs a business that won’t ask.',
        turn: 'Name one thing your business sells that a criminal could buy with cash and sell again next month.',
      },
      questions: [
        {
          ask: 'What is money laundering?',
          options: [
            'Making money from crime look as if it came from something honest',
            'Paying for something expensive in cash',
            'Forgetting to pay tax on a sale',
          ],
          why: 'It’s about hiding where the money came from. Paying cash isn’t laundering by itself, but it’s how laundering often starts.',
          hint: 'What does the criminal need the money to have?',
        },
        {
          ask: 'A customer buys two cars in cash, then sells them a month later at a loss. Why might that make sense to a criminal?',
          options: [
            'The money now has a clean story: “I sold two cars”',
            'Cars always go up in value',
            'It avoids paying for insurance',
          ],
          why: 'Losing a little is a price worth paying to be able to explain the rest.',
          hint: 'What can they now say when asked where the money came from?',
        },
        {
          ask: 'You had a strong feeling the money was stolen, but you didn’t ask and took it anyway. Where do you stand?',
          options: [
            'You can still be guilty, because you ought to have known',
            'You’re safe, because nobody told you',
            'Only the company is responsible',
          ],
          why: 'The Act covers people who “reasonably ought to have known”. Looking away is not a defence.',
          hint: 'Is “I didn’t ask” a defence?',
        },
      ],
    },
    // ----------------------------------------------------------------- ML-02
    {
      code: 'ML-02',
      title: 'Is our business covered?',
      when: 'When you join, and when the business changes',
      aim: 'Know which businesses the law covers, who watches over them, and who in your company you go to.',
      facts: [
        ['Who', 'Everyone, and directors most of all'],
        ['Where', 'Every branch'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Who to go to, and what each body does'],
      ],
      slides: [
        {
          title: 'It’s not only banks',
          points: [
            'The law also covers businesses criminals like to use. It calls them **designated non-financial businesses and professions.**',
            'On the list: **car dealers, estate agents and developers, hotels, supermarkets, jewellers**, luxury goods, construction, mechanised farming, travel agencies.',
            'And professions: **lawyers, accountants, auditors, tax advisers, consultants**, estate surveyors, clearing and forwarding agents, casinos and betting.',
          ],
          tip: 'Dealers in high-value goods are covered too: goods worth over ₦5 million.',
          picture: paper(
            'Some of the businesses the law covers, from car dealers to consultants',
            [
              head('Covered by the law', {
                tag: tag('2024 Regulations', 'blue'),
              }),
              split(
                [
                  card(
                    'Businesses',
                    [
                      lines(
                        ['Car dealers'],
                        ['Estate agents, developers'],
                        ['Hotels'],
                        ['Supermarkets'],
                        ['Jewellers, luxury goods'],
                        ['Construction'],
                      ),
                    ],
                    2,
                  ),
                ],
                [
                  card(
                    'Professions',
                    [
                      lines(
                        ['Law firms'],
                        ['Accountants, auditors'],
                        ['Tax advisers'],
                        ['Consultants'],
                        ['Clearing agents'],
                        ['Estate surveyors'],
                      ),
                    ],
                    3,
                  ),
                ],
              ),
              note(
                'Not banks, but the same duty to check and report.',
                'blue',
                1,
              ),
            ],
          ),
        },
        {
          title: 'Two names to know',
          points: [
            '**SCUML**, the Special Control Unit against Money Laundering, is part of the EFCC. It **registers and inspects** businesses like yours.',
            '**NFIU**, the Nigerian Financial Intelligence Unit, receives the **suspicious transaction reports.**',
            'A business that’s covered must **register with SCUML before it starts trading.** Banks often ask for the certificate.',
          ],
          picture: paper(
            'SCUML registers and inspects businesses. The NFIU receives reports of suspicious transactions.',
            [
              head('Who does what'),
              table(
                ['', 'What it does', 'What it gets from you'],
                [
                  [
                    cell('SCUML', { mark: 1 }),
                    'Registers, inspects',
                    'Reports of large transactions',
                  ],
                  [
                    cell('NFIU', { mark: 2 }),
                    'Follows the money',
                    'Reports of suspicious ones',
                  ],
                ],
                [1, 2, 2],
              ),
              facts(['SCUML certificate', 'On the wall, up to date', 3]),
            ],
          ),
        },
        {
          title: 'Who does what in our company',
          points: [
            'Every covered business needs a **compliance officer at management level**, at head office and in each branch.',
            '**You** ask the questions, check the ID, and tell the compliance officer when something’s wrong.',
            '**They** decide, file the report and deal with SCUML and the NFIU. You don’t have to.',
            'Staff must be trained **at least once every year.** This course is part of that.',
          ],
          picture: paper(
            'You spot and tell. The compliance officer decides and reports. Everyone is trained once a year.',
            [
              head('Our part'),
              lines(
                ['Compliance officer', 'Funke Adeyemi', { mark: 1 }],
                ['You', 'Ask, check, tell', { mark: 2 }],
                ['Compliance officer', 'Decides, reports', { mark: 3 }],
                ['Training', 'Every year', { mark: 4 }],
              ),
              checks(
                ['Ibrahim, sales: trained 14 March', true],
                ['Peace, front desk: due this month', false, 4],
              ),
            ],
          ),
        },
      ],
      never: [
        'Assume small businesses are left out. The list is about what you do, not how big you are.',
        'Contact SCUML or the NFIU about a customer without your compliance officer knowing.',
        'Sign that you’ve been trained when you haven’t.',
      ],
      trouble: [
        [
          'You’re not sure your business is on the list',
          'Ask your compliance officer or accountant to check with SCUML. Don’t guess.',
        ],
        [
          'Nobody is the compliance officer',
          'Raise it with a director this week. The law asks for one, at management level.',
        ],
        [
          'A SCUML officer arrives to inspect',
          'Be polite, ask for their ID, call the compliance officer, and show records only with them there.',
        ],
      ],
      rules: [
        'Our compliance officer is {officer|Your compliance officer|Funke Adeyemi, 0803 000 0000}.',
        'When they’re away, go to {deputy|Who stands in for them|the finance manager}.',
      ],
      remember: {
        rule: 'You spot and tell. They decide and report.',
        turn: 'Save your compliance officer’s number in your phone today, under “Compliance”.',
      },
      questions: [
        {
          ask: 'Which of these businesses does the law cover?',
          options: [
            'All of them: a hotel, a car dealer and a law firm',
            'Only the car dealer',
            'None, because it’s for banks',
          ],
          why: 'The list goes far beyond banks, to any business criminals often use to clean money.',
          hint: 'Is it only banks?',
        },
        {
          ask: 'Where do suspicious transaction reports go?',
          options: [
            'To the NFIU, through your compliance officer',
            'To the nearest police station',
            'To the customer’s bank',
          ],
          why: 'The Nigerian Financial Intelligence Unit follows the money. Your compliance officer files the report.',
          hint: 'Which body follows the money?',
        },
        {
          ask: 'How often must staff be trained?',
          options: [
            'At least once a year',
            'Once, when they join',
            'Only after a problem',
          ],
          why: 'The 2024 Regulations ask for at least one training a year for every employee.',
          hint: 'Think of the training record on the slide.',
        },
      ],
    },
    // ----------------------------------------------------------------- ML-03
    {
      code: 'ML-03',
      title: 'The cash limits',
      when: 'A customer wants to pay in cash',
      aim: 'Know the most cash the law lets you take, spot a payment split to dodge the limit, and know what gets reported.',
      facts: [
        ['Who', 'Anyone who takes payments'],
        ['Where', 'Till, showroom, accounts'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', '₦5 million and ₦10 million'],
      ],
      slides: [
        {
          title: 'The most cash you can take',
          points: [
            'From a **person**: no more than **₦5 million** in cash.',
            'From a **company**: no more than **₦10 million** in cash.',
            'Above that, it must go **through a bank**: a transfer, a card or a bank draft.',
            'It binds **both sides.** Paying it is an offence, and so is accepting it.',
          ],
          picture: paper(
            'The cash limits: 5 million naira from a person, 10 million from a company, and anything above through a bank',
            [
              head('Cash limits', { tag: tag('Section 2', 'blue') }),
              stats(
                ['From a person', '₦5m', 'at most', 1],
                ['From a company', '₦10m', 'at most', 2],
              ),
              lines(
                ['Above the limit', 'Bank only', { strong: true, mark: 3 }],
                ['Paying or accepting it', 'Both offences', { mark: 4 }],
              ),
            ],
          ),
        },
        {
          title: 'Splitting doesn’t change it',
          points: [
            '“₦3 million today, ₦3 million tomorrow, ₦3 million on Friday” for one car is **one ₦9 million payment.**',
            'So is ₦4 million each from the buyer, a brother and a driver for the **same item.**',
            'Splitting a payment to avoid a report is **itself an offence**. Never suggest it, even to be helpful.',
          ],
          picture: scene(
            'A customer offers to split nine million naira cash over three days. Ibrahim says it’s one payment and it goes through the bank.',
            [
              talk(
                them(
                  'Customer',
                  'I’ll bring three million a day. Then it’s under the limit.',
                  1,
                ),
                us(
                  'Ibrahim',
                  'It’s one car, so it counts as one payment, sir. It has to come through the bank.',
                  1,
                ),
                them('Customer', 'Okay, my brother will bring some of it.', 2),
                us(
                  'Ibrahim',
                  'It’s the same car. I’ll give you our account details.',
                  2,
                ),
              ),
              note('Never help someone split a payment.', 'red', 3),
            ],
          ),
        },
        {
          title: 'Two other lines to know',
          points: [
            '**Cash of more than US$1,000**, or the same in naira: fill in the customer’s details and see photo ID **before** the sale.',
            '**A transaction over ₦5 million (person) or ₦10 million (company)**, even through a bank: finance reports it to SCUML **within seven days.**',
            'A report is **routine**. It doesn’t mean the customer did anything wrong.',
          ],
          careful:
            'The dollar figure moves with the exchange rate. Use the naira amount your company sets.',
          picture: paper(
            'What happens at each amount: ID above 1,000 dollars in cash, a report over 5 or 10 million, and no cash above that',
            [
              head('What happens when'),
              table(
                ['The payment', 'What we do'],
                [
                  [
                    cell('Cash over US$1,000', { mark: 1 }),
                    'Form and photo ID first',
                  ],
                  [
                    cell('Over ₦5m / ₦10m', { mark: 2 }),
                    'Through a bank, and reported in 7 days',
                  ],
                  [
                    cell('Suspicious, any amount', {}),
                    tagCell('Tell compliance now', 'red'),
                  ],
                ],
              ),
              note('Most reports are routine.', 'green', 3),
            ],
          ),
        },
        {
          title: 'How to say no to the cash',
          points: [
            '**Say it’s the law**, not your opinion of them: “The law doesn’t let us take more than five million in cash.”',
            '**Offer the way that works:** “Here are our account details. We’ll have the car ready when it lands.”',
            'If they get angry, **offer your manager.** If they walk away because of the question, **tell compliance.**',
          ],
          picture: scene(
            'Peace explains the cash limit politely and offers a transfer',
            [
              split(
                [
                  wrong('Puts them off', [
                    talk(us('Peace', 'Where did you get all this cash?!')),
                  ]),
                ],
                [
                  right('Keeps the sale', [
                    talk(
                      us(
                        'Peace',
                        'The law stops us at five million in cash, madam.',
                        1,
                      ),
                      us(
                        'Peace',
                        'A transfer takes ten minutes. I’ll sit with you while it lands.',
                        2,
                      ),
                    ),
                  ]),
                ],
              ),
              note(
                'Left when asked for a transfer? Tell compliance.',
                'amber',
                3,
              ),
            ],
          ),
        },
      ],
      never: [
        'Take more than ₦5 million in cash from a person, or ₦10 million from a company.',
        'Suggest splitting a payment, or write two receipts for one sale.',
        'Take the cash “for now” and promise to sort it out later.',
      ],
      trouble: [
        [
          'The cash is already on the desk',
          'Don’t count it in. Explain the limit, and ask them to pay it into their bank and transfer it.',
        ],
        [
          'The manager says take it',
          'Say you’re worried about the law, and call the compliance officer. Taking it is an offence for you too.',
        ],
        [
          'A regular has always paid this way',
          'The limit is the same for everyone. Give them the account details and a warm explanation.',
        ],
      ],
      rules: [
        'Photo ID and the customer form are needed for cash above {id|The naira amount where ID starts|₦1,000,000}.',
        'Large transactions go to {who|Who files the reports|finance}, the same day.',
      ],
      remember: {
        rule: '₦5m from a person, ₦10m from a company.',
        turn: 'Practise your sentence for turning down too much cash, until it sounds friendly.',
      },
      questions: [
        {
          ask: 'A customer wants to pay ₦7 million in cash for a used car. What do you say?',
          options: [
            'The law stops us at ₦5 million in cash, so please pay by transfer',
            'Yes, if you show your ID',
            'Yes, if you pay ₦3.5 million today and ₦3.5 million tomorrow',
          ],
          why: 'ID doesn’t lift the limit, and splitting is an offence by itself. A transfer solves it.',
          hint: 'What’s the limit from a person?',
        },
        {
          ask: 'Three people each bring ₦4 million in cash for the same plot of land. How do you count it?',
          options: [
            'As one ₦12 million payment',
            'As three payments, all under the limit',
            'As a company payment',
          ],
          why: 'It’s one sale, so it’s one payment, however many hands carry it.',
          hint: 'How many plots of land?',
        },
        {
          ask: 'A company pays ₦15 million by bank transfer. What happens?',
          options: [
            'It’s allowed, and finance reports it to SCUML within seven days',
            'It must be refused, because it’s over ₦10 million',
            'Nothing, because it came through a bank',
          ],
          why: 'The limit is on cash. Large transactions through a bank are fine, and still get a routine report.',
          hint: 'Is the limit about cash, or about all money?',
        },
      ],
    },
    // ----------------------------------------------------------------- ML-04
    {
      code: 'ML-04',
      title: 'Know your customer',
      when: 'A new customer, a big purchase, or cash above US$1,000',
      aim: 'Identify who you’re really dealing with, check it properly, and stop politely when it can’t be done.',
      facts: [
        ['Who', 'Sales, front desk, agents, accounts'],
        ['Where', 'At the start, before the deal'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Four questions to answer'],
      ],
      slides: [
        {
          title: 'Four questions',
          points: [
            '**Who are you?** Name, address, date of birth, NIN and a photo ID.',
            '**Who is it for?** Themselves, a relative, or a company?',
            '**What do you do?** Their work or business.',
            '**Where is the money from?** Salary, savings, a loan, a sale. Ask for more proof when the amount is big.',
          ],
          picture: paper('A customer form with the four questions answered', [
            head('Customer form', { tag: tag('Before the sale', 'amber') }),
            facts(
              ['Name', 'Halima Bello', 1],
              ['NIN and ID', 'Seen, passport', 1],
              ['Buying for', 'Herself', 2],
              ['Work', 'Pharmacist, owns 2 shops', 3],
              ['Money from', 'Business savings', 4],
            ),
          ]),
        },
        {
          title: 'Check the ID, don’t just copy it',
          points: [
            'Accept only: **international passport, national ID card, driver’s licence or voter’s card.** The original, not a photo on a phone.',
            '**Look at the face**, then the photo. Check the name matches the payment and the expiry date.',
            'Keep a **clear copy**, with the date and your name on it.',
          ],
          tip: 'A copy nobody looked at is no use. The check is comparing the person, the card and the payment.',
          picture: paper(
            'Checking an ID: the original seen, the face matches, the name matches the payment, and a copy kept',
            [
              head('ID check'),
              checks(
                ['Original seen: driver’s licence', true, 1],
                ['Face matches the photo', true, 2],
                ['In date: expires 2028', true, 2],
                ['Name matches the bank transfer', true, 2],
                ['Copy kept, 12 May, checked by Peace', true, 3],
              ),
            ],
          ),
        },
        {
          title: 'When the buyer is a company',
          points: [
            'Ask for its **registration (CAC) documents**, address and the name of the person dealing with you.',
            'Ask who **really owns it**: anyone with **5% or more** of the shares or votes. The law calls them **beneficial owners.**',
            'Ask for a **letter** showing the person in front of you is allowed to act for it.',
          ],
          picture: paper(
            'A company customer: CAC documents, the real owners with 5% or more, and a letter of authority',
            [
              head('Bright Harbour Ltd'),
              table(
                ['Owner', 'Share', 'ID'],
                [
                  [
                    'Tunde Bakare',
                    cell('60%', { mark: 2 }),
                    tagCell('Seen', 'green'),
                  ],
                  [
                    'Sola Bakare',
                    cell('35%', { mark: 2 }),
                    tagCell('Seen', 'green'),
                  ],
                  [
                    'Coastline Holdings',
                    cell('5%', { mark: 2 }),
                    tagCell('Who owns this?', 'amber'),
                  ],
                ],
              ),
              lines(
                ['CAC documents', 'Seen', { mark: 1 }],
                ['Letter for Mr. James', 'Waiting', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'If they won’t, or can’t',
          points: [
            'No proper ID means **no deal.** The law says don’t carry out the transaction.',
            'Be kind about it: **“I can’t complete this without it, but I’ll hold it for you until tomorrow.”**',
            'If they refuse to say who it’s for, or leave when asked, **tell compliance the same day.**',
          ],
          picture: scene(
            'A customer refuses to say who a house is for. Kunle stops, politely, and tells compliance.',
            [
              talk(
                them(
                  'Buyer',
                  'The owner doesn’t want his name on it. Just use mine.',
                ),
                us(
                  'Kunle',
                  'I understand. But I can’t go ahead without knowing who it’s for.',
                  1,
                ),
                us(
                  'Kunle',
                  'I’ll hold the viewing notes till Thursday if that changes.',
                  2,
                ),
                then(
                  'The buyer leaves. Kunle calls the compliance officer.',
                  3,
                ),
              ),
            ],
          ),
        },
      ],
      never: [
        'Go ahead “for now” and collect the ID later.',
        'Accept a photo of an ID on a phone, or an expired one.',
        'Put your own name, or a friend’s, on a customer’s deal.',
      ],
      trouble: [
        [
          'An older customer has no ID with them',
          'Hold the item and let them come back with it. The kind thing is to save them the queue, not skip the check.',
        ],
        [
          'The payment comes from a different name',
          'Pause. Ask who paid and why, write it down, and ask compliance before you release anything.',
        ],
        [
          'The customer says you’re insulting them',
          '“We ask everyone, sir, even our own director.” Then make sure that’s true.',
        ],
      ],
      rules: [
        'Copies of ID and customer forms are kept in {where|Where customer ID is kept|the locked compliance folder on the shared drive}.',
      ],
      remember: {
        rule: 'Who are you, who’s it for, where’s it from?',
        turn: 'Take the last big sale you handled. Could you show who really paid, and who it was for?',
      },
      questions: [
        {
          ask: 'A customer shows a photo of their driver’s licence on their phone. What do you do?',
          options: [
            'Ask for the original, and hold the item until they bring it',
            'Accept it, since the name is clear',
            'Accept it if they send it to you by WhatsApp',
          ],
          why: 'You can’t check a photo of a card. See the original, compare the face, then keep a copy.',
          hint: 'What are you comparing the card with?',
        },
        {
          ask: 'A company is buying four vehicles. Whose identity do you need?',
          options: [
            'The company, the person in front of you, and anyone who owns 5% or more',
            'Only the person in front of you',
            'Only the company’s name from its letterhead',
          ],
          why: 'Criminals hide behind companies. The law asks who really owns and controls it.',
          hint: 'What is a beneficial owner?',
        },
        {
          ask: 'A buyer won’t say who the house is really for. What do you do?',
          options: [
            'Don’t go ahead, and tell your compliance officer the same day',
            'Go ahead and write “not known” on the form',
            'Go ahead, but charge a higher fee',
          ],
          why: 'If you can’t complete the checks, the law says no deal, and the refusal may need reporting.',
          hint: 'What does the law say when a check can’t be finished?',
        },
      ],
    },
    // ----------------------------------------------------------------- ML-05
    {
      code: 'ML-05',
      title: 'Customers who need a closer look',
      when: 'A public figure, a hidden owner, or a buyer you never meet',
      aim: 'Know which customers need extra checks, and do them with respect.',
      facts: [
        ['Who', 'Sales, agents, front desk, managers'],
        ['Where', 'Before you agree to the deal'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Who, why and what extra'],
      ],
      slides: [
        {
          title: 'Politically exposed persons',
          points: [
            'A **politically exposed person (PEP)** holds, or has held, a senior public job: ministers, governors, lawmakers, senior judges and military officers, heads of state companies, party leaders.',
            'Buying through a relative, an aide or a company **still makes it their deal.**',
            'It’s **not an accusation.** People with public money and power are at more risk of bribery, so the law asks for more care.',
          ],
          picture: paper(
            'Who counts as a politically exposed person, and who doesn’t',
            [
              head('Is this a PEP?'),
              table(
                ['Customer', ''],
                [
                  ['A serving commissioner', tagCell('Yes', 'amber', 1)],
                  ['A former senator', tagCell('Yes', 'amber', 1)],
                  ['Aide paying for a governor', tagCell('Yes', 'amber', 2)],
                  ['A clerk at the ministry', tagCell('No', 'green')],
                ],
              ),
              note('More care, not less respect.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'Others to look at closely',
          points: [
            'A customer **you never meet in person**, or who always sends someone.',
            'A company with **owners you can’t find**, or no real office or business.',
            'Money from a country on SCUML’s **high-risk list.**',
            'Anyone whose **details didn’t add up** the first time.',
          ],
          picture: paper('Four kinds of customer who need a closer look', [
            head('Look closer', { tag: tag('Higher risk', 'amber') }),
            lines(
              ['Buys by phone, sends a driver', '', { mark: 1 }],
              ['Company, 3 weeks old, no office', '', { mark: 2 }],
              ['Transfer from a high-risk country', '', { mark: 3 }],
              ['Address turned out to be a car wash', '', { mark: 4 }],
            ),
          ]),
        },
        {
          title: 'What extra care looks like',
          points: [
            'Ask for **proof of where the money came from**: a sale agreement, bank statement, payslips or a loan letter.',
            'Get **a senior manager’s approval before** you agree the deal, not after.',
            '**Watch what comes next:** new names, changed amounts, a sudden refund.',
            'PEP transactions also go on a **monthly report** to SCUML. Tell compliance about every one.',
          ],
          picture: paper(
            'The extra checks for a higher-risk customer, with a manager’s approval before the deal',
            [
              head('Extra checks: Hon. A. Musa'),
              checks(
                ['Sale agreement for the old house', true, 1],
                ['Bank statement, 6 months', true, 1],
                ['Approved by the MD, 3 June', true, 2],
                ['On the monthly PEP report', false, 4],
              ),
              note(
                'Refund asked for to a new name? Stop and call.',
                'amber',
                3,
              ),
            ],
          ),
        },
        {
          title: 'Ask with respect',
          points: [
            '**Same words for everyone:** “For a purchase this size we ask where the funds are from. Something like a sale agreement is fine.”',
            'Take them somewhere **private.** Never ask across a counter.',
            '**Don’t say “PEP” or “high risk”** to a customer. Those are our words, for our records.',
          ],
          picture: scene(
            'Ngozi takes a customer to a private office and asks where the funds are from, in the same words she uses for everyone',
            [
              talk(
                us('Ngozi', 'Let’s sit in the office, it’s quieter.', 2),
                us(
                  'Ngozi',
                  'For a purchase this size, we ask everyone where the funds are from.',
                  1,
                ),
                them('Customer', 'I sold a property in Ikoyi in April.'),
                us(
                  'Ngozi',
                  'Perfect. A copy of the agreement is all I need.',
                  1,
                ),
              ),
              note('“High risk” stays in the file.', 'grey', 3),
            ],
          ),
        },
      ],
      never: [
        'Skip the extra checks because someone is powerful or famous.',
        'Refuse a customer only because they hold public office.',
        'Tell a customer how you’ve rated them.',
      ],
      trouble: [
        [
          'An aide says “Do you know who this is for?”',
          '“Yes, and that’s why we want to get it exactly right.” Then ask your manager to join you.',
        ],
        [
          'You only find out later that they’re a PEP',
          'Tell compliance the same day. They’ll do the checks now and get the approval.',
        ],
        [
          'You’re not sure the job counts as senior',
          'Ask. It’s for senior roles, not middle or junior ones.',
        ],
      ],
      rules: [
        'Higher-risk customers are approved by {who|Who approves higher-risk customers|the managing director}, before the deal.',
      ],
      remember: {
        rule: 'More risk, more proof, same respect.',
        turn: 'Write the one sentence you’ll use to ask where money is from. Use it with your next big customer.',
      },
      questions: [
        {
          ask: 'A state commissioner’s driver comes to pay for a house in the driver’s own name. What do you do?',
          options: [
            'Treat it as the commissioner’s deal, and do the extra checks',
            'Put it in the driver’s name, as asked',
            'Refuse, because politicians can’t buy houses',
          ],
          why: 'The law looks at who it’s really for. A public figure can buy a house; the money just has to be explained.',
          hint: 'Whose house will it be?',
        },
        {
          ask: 'When do you get senior approval for a politically exposed person?',
          options: [
            'Before you agree the deal',
            'After they’ve paid',
            'Only if a journalist asks',
          ],
          why: 'Approval is there to decide whether to go ahead. Afterwards is too late.',
          hint: 'What is the approval deciding?',
        },
        {
          ask: 'How do you ask where the money is from?',
          options: [
            'In private, in the same words you use for everyone',
            'At the counter, so there are witnesses',
            'By telling them they’re on the high-risk list',
          ],
          why: 'It’s a normal question for a big purchase. Asked the same way each time, nobody is singled out.',
          hint: 'Who else do you ask?',
        },
      ],
    },
    // ----------------------------------------------------------------- ML-06
    {
      code: 'ML-06',
      title: 'Red flags in your line of work',
      when: 'Something about a customer or payment feels wrong',
      aim: 'Recognise the signs of laundering in your own trade, and know the difference between unusual and suspicious.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'Wherever customers pay'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'The signs, trade by trade'],
      ],
      slides: [
        {
          title: 'What makes it suspicious',
          points: [
            '**It doesn’t fit the person:** a student paying cash for a new SUV.',
            '**It makes no business sense:** happy to pay more, or lose money, without a reason.',
            '**It’s too complicated:** three companies and two countries to buy one shop.',
            '**It’s too often:** just under the limit, again and again.',
          ],
          tip: 'Trust the feeling that made you look twice. Then find the fact behind it.',
          picture: paper(
            'Four signs: doesn’t fit the person, makes no sense, too complicated, too often',
            [
              head('Four signs'),
              lines(
                ['Doesn’t fit the person', 'Student, ₦60m SUV', { mark: 1 }],
                ['Makes no sense', 'Didn’t ask the price', { mark: 2 }],
                ['Too complicated', '3 companies, 1 shop', { mark: 3 }],
                ['Too often', '₦4.9m, five times', { mark: 4 }],
              ),
            ],
          ),
        },
        {
          title: 'Cars, property and jewellery',
          points: [
            '**Cars:** no test drive, no interest in the price, several cars at once, papers in another name.',
            '**Property:** buying without viewing, a price far above or below value, a quick resale at a loss.',
            '**Jewellery and gold:** big cash purchases with no interest in quality, or selling with no receipt or story.',
          ],
          picture: scene(
            'A buyer wants three cars without looking at any of them, with papers in three names',
            [
              talk(
                them('Buyer', 'I’ll take the three black ones.', 1),
                us('Ibrahim', 'Would you like to drive one first?'),
                them(
                  'Buyer',
                  'No need. Put the papers in these three names.',
                  1,
                ),
                then(
                  'Ibrahim finishes the conversation politely, then calls compliance.',
                ),
              ),
              lines(
                ['Property', 'Bought unseen, sold at a loss', { mark: 2 }],
                ['Gold', 'No receipt, no story', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Hotels, shops and offices',
          points: [
            '**Hotels:** long stays paid in cash by someone else; a hall booked, paid for, cancelled, and **the refund wanted elsewhere.**',
            '**Supermarkets and shops:** bulk gift cards or phones for cash, returns that want a transfer back.',
            '**Law, accounting, consulting:** “just pass it through your account”, or a company with no reason to exist.',
          ],
          careful:
            'A refund to a different person or account is one of the most common tricks. Refund only the way it was paid.',
          picture: phone(
            'A customer cancels a hall booking and wants the refund sent to someone else’s account',
            [
              head('Events desk'),
              chat(
                ['them', 'We have to cancel the hall. Please refund the ₦6m.'],
                [
                  'us',
                  'Sorry to hear that. It will go back to the account that paid us.',
                ],
                ['them', 'No, send it to this one, it’s my cousin’s.'],
              ),
              note(
                'Refund to a different name: stop and tell compliance.',
                'red',
                1,
              ),
              lines(
                ['Shop', '40 gift cards, all cash', { mark: 2 }],
                ['Office', '“Pass it through your account”', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Unusual isn’t always suspicious',
          points: [
            'One odd thing often has a **good explanation**. A farmer after harvest may well have cash. **Ask, and listen.**',
            'If the answer makes sense and the proof matches, **write it down and carry on.**',
            'If it doesn’t, or there are **several signs together, tell compliance.** You don’t need to prove anything.',
          ],
          picture: paper(
            'Two customers with cash: one has a good explanation, the other has several signs together',
            [
              split(
                [
                  right(
                    'Unusual, explained',
                    [
                      lines(
                        ['Rice farmer, cash'],
                        ['Harvest in October'],
                        ['Buyer’s receipt shown'],
                      ),
                    ],
                    1,
                  ),
                ],
                [
                  wrong(
                    'Suspicious',
                    [
                      lines(
                        ['Cash, no trade given'],
                        ['Won’t say who it’s for'],
                        ['Wants two receipts'],
                      ),
                    ],
                    3,
                  ),
                ],
              ),
              note('Explained and proven? Note it and carry on.', 'green', 2),
            ],
          ),
        },
      ],
      never: [
        'Decide someone is a criminal because of their tribe, accent, age or clothes.',
        'Refund money to a different person or account from the one that paid.',
        'Wait until you’re certain. Suspicion is enough.',
      ],
      trouble: [
        [
          'You noticed only after the sale',
          'Report it anyway. The law covers completed deals and attempts alike.',
        ],
        [
          'A colleague says you’re imagining it',
          'Tell compliance what you saw. It’s their job to weigh it, not your colleague’s.',
        ],
        [
          'The customer is a friend of the boss',
          'Same signs, same report. If your boss is involved, go to the compliance officer directly.',
        ],
      ],
      rules: [
        'Refunds go back only to {refund|How refunds are paid|the account or card that paid}, never to another name.',
      ],
      remember: {
        rule: 'Doesn’t fit, no sense, too complex, too often.',
        turn: 'Write down the two red flags most likely in your own job, and stick them where you’ll see them.',
      },
      questions: [
        {
          ask: 'A customer cancels a ₦6 million booking and wants the refund paid to a cousin. What do you do?',
          options: [
            'Say it can only go back to the account that paid, and tell compliance',
            'Pay the cousin, if the customer signs for it',
            'Refund in cash instead',
          ],
          why: 'A refund to someone new gives dirty money a clean source: you. It goes back the way it came.',
          hint: 'What would the cousin be able to say about the money?',
        },
        {
          ask: 'A farmer wants to buy a ₦4 million generator in cash, and shows the receipt from selling his rice. What now?',
          options: [
            'Take his details, note the explanation, and sell it',
            'Refuse, because cash is always suspicious',
            'Report him to the police',
          ],
          why: 'It’s under the limit, it fits the person, and the proof matches. Record it and carry on.',
          hint: 'Does it fit the person? Is there proof?',
        },
        {
          ask: 'Which is the strongest reason to tell compliance?',
          options: [
            'The buyer doesn’t care about the price and wants the papers in another name',
            'The buyer has a foreign accent',
            'The buyer is young',
          ],
          why: 'Signs are about what people do with money. How someone looks or speaks is never one.',
          hint: 'Which one is about the deal, not the person?',
        },
      ],
    },
    // ----------------------------------------------------------------- ML-07
    {
      code: 'ML-07',
      title: 'Report it, and tell no one else',
      when: 'You suspect something, whatever the amount',
      aim: 'Report a suspicion the same day, in a way that’s useful, and never let the customer know.',
      facts: [
        ['Who', 'Everyone'],
        ['Where', 'To your compliance officer'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'What to write, and what never to say'],
      ],
      slides: [
        {
          title: 'The clock is short',
          points: [
            '**You:** tell the compliance officer **straight away**, the same day.',
            '**The company:** must report to the NFIU immediately, with a full written report **within 24 hours.**',
            'It counts for **any amount**, and for deals that **didn’t happen**: the person who left when you asked for ID.',
          ],
          picture: paper(
            'A suspicion at 10 am, told to compliance at 10:20, and reported to the NFIU by the next morning',
            [
              head('The 24 hours'),
              lines(
                ['10:00', 'Customer leaves when asked for ID'],
                ['10:20', 'Peace calls compliance', { mark: 1 }],
                ['14:00', 'Compliance has checked the facts'],
                [
                  'By 10:00 next day',
                  'Report with the NFIU',
                  { strong: true, mark: 2 },
                ],
              ),
              note('No sale happened. It still gets reported.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'Write what you saw',
          points: [
            '**Who, what, when, how much**, and how they wanted to pay.',
            '**What was odd**, in plain facts: “Asked for papers in three names”, not “He looked like a thief”.',
            '**Their exact words**, if you remember them. Add copies of ID, receipts and messages.',
          ],
          picture: paper(
            'A good internal report: facts, exact words and copies attached',
            [
              head('Report to compliance', { tag: tag('Private', 'red') }),
              facts(
                ['Who', 'Man, gave name D. Obi, no ID', 1],
                ['When', '9 June, 10:00, showroom', 1],
                ['Wanted', '3 SUVs, ₦180m, part cash', 1],
                ['Odd', 'No test drive, papers in 3 names', 2],
                ['Said', '“My oga doesn’t want his name on it”', 3],
              ),
            ],
          ),
        },
        {
          title: 'Never tip them off',
          points: [
            'Telling a customer they’ve been, or may be, reported is **tipping off. It’s an offence**, even as a kindness.',
            'That includes **hints**: “I’d be careful if I were you”, or “Compliance is asking about you”.',
            'If they ask about a delay, **give a normal, true reason**: “It’s still being processed. I’ll call you when I have news.”',
          ],
          picture: scene(
            'A customer asks why it’s taking long. Peace gives a normal answer and doesn’t mention a report.',
            [
              split(
                [
                  wrong('Tipping off', [
                    talk(
                      them('Customer', 'Why the delay?'),
                      us('Peace', 'Compliance had to report it…', 1),
                    ),
                  ]),
                ],
                [
                  right('Says nothing', [
                    talk(
                      them('Customer', 'Why the delay?'),
                      us(
                        'Peace',
                        'It’s still being processed. I’ll call you when I have news.',
                        3,
                      ),
                    ),
                  ]),
                ],
              ),
              note('A hint counts too.', 'red', 2),
            ],
          ),
        },
        {
          title: 'You’re protected',
          points: [
            'If you report **honestly**, the law protects you from being sued or charged for it, **even if you turn out to be wrong.**',
            'You **don’t need proof**, or to know what the crime was.',
            'After you report, **do nothing on your own.** Don’t investigate, don’t follow anyone, and wait to be told whether to go ahead.',
          ],
          picture: paper(
            'Someone who reports in good faith is protected, even if there was no crime',
            [
              head('If I report and I’m wrong?'),
              lines(
                [
                  'Can the customer sue me?',
                  'No, if you were honest',
                  { mark: 1 },
                ],
                ['Do I need proof?', 'No', { mark: 2 }],
                [
                  'Should I look into it myself?',
                  'No. Wait for compliance.',
                  { mark: 3 },
                ],
              ),
              note('Section 7(11) of the Act, regulation 35(3).', 'grey', 1),
            ],
          ),
        },
      ],
      never: [
        'Tell the customer, or hint, that you’ve reported them.',
        'Talk about it with colleagues, friends or on WhatsApp.',
        'Keep it to yourself because the sale fell through.',
      ],
      trouble: [
        [
          'The compliance officer isn’t answering',
          'Go to whoever stands in for them, the same day. The 24 hours don’t stop.',
        ],
        [
          'The customer comes back and wants to go ahead',
          'Ask compliance before you do anything. Until then: “I’m still waiting for one approval.”',
        ],
        [
          'You think someone at work is helping them',
          'Go straight to the compliance officer or a director you trust, and tell nobody else.',
        ],
      ],
      rules: [
        'Suspicions go to {how|How staff report a suspicion|the compliance officer by phone, then by email to compliance@ our company}, the same day.',
      ],
      remember: {
        rule: 'Report today. Tell nobody.',
        turn: 'Say this out loud: “It’s still being processed. I’ll call you when I have news.” That’s your answer.',
      },
      questions: [
        {
          ask: 'A customer walked out when you asked for ID. No sale was made. What do you do?',
          options: [
            'Tell your compliance officer the same day',
            'Nothing, since there was no sale',
            'Call the customer to ask why they left',
          ],
          why: 'Attempts count too, whatever the amount. The company has 24 hours to report.',
          hint: 'Does the deal have to happen for a report to be needed?',
        },
        {
          ask: 'A regular customer you like has been reported. They ask why their deal is slow. What do you say?',
          options: [
            '“It’s still being processed. I’ll call you when I have news.”',
            '“Between us, compliance is asking questions.”',
            '“You’ve been reported, but I’m sure it’s fine.”',
          ],
          why: 'Telling them, or hinting, is an offence, however well you mean it.',
          hint: 'Which answer gives nothing away?',
        },
        {
          ask: 'You report someone honestly, and it turns out they did nothing wrong. What happens to you?',
          options: [
            'Nothing. The law protects honest reports',
            'The customer can sue you',
            'You’re fined for a false report',
          ],
          why: 'The Act and the Regulations protect anyone who reports in good faith, even if there was no crime.',
          hint: 'What matters: being right, or being honest?',
        },
      ],
    },
    // ----------------------------------------------------------------- ML-08
    {
      code: 'ML-08',
      title: 'Records, returns and the inspection',
      when: 'After every sale, every month and every year',
      aim: 'Keep records that would let anyone follow a deal five years later, and know the dates the business has to meet.',
      facts: [
        ['Who', 'Compliance, finance, managers, and anyone who files'],
        ['Where', 'Files, shared drive, SCUML’s portal'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'What to keep, and a calendar'],
      ],
      slides: [
        {
          title: 'Keep it for five years',
          points: [
            'Transaction records: **at least five years after the deal.**',
            'Customer ID, forms and letters: **at least five years after you stop dealing with them.**',
            'If there’s an investigation: **five years after the case closes.**',
            'Destroying a record you must keep is **an offence.**',
          ],
          picture: paper(
            'How long to keep transaction records, customer ID and investigation files',
            [
              head('Keep until'),
              table(
                ['Record', 'Keep for at least'],
                [
                  [
                    'Sale, receipt, transfer',
                    cell('5 years after the deal', { mark: 1 }),
                  ],
                  [
                    'ID, form, letters',
                    cell('5 years after they leave', { mark: 2 }),
                  ],
                  [
                    'Under investigation',
                    cell('5 years after it closes', { mark: 3 }),
                  ],
                ],
              ),
              note('Don’t shred it to save space.', 'red', 4),
            ],
          ),
        },
        {
          title: 'The five-year test',
          points: [
            'Could a stranger open the file and see **who paid, how, how much, when, and for what?**',
            'Write **why** you were satisfied: “Sold house in Ikoyi, agreement seen.”',
            'Keep customer files **locked away.** They’re personal data, so only people who need them should see them.',
            'Keep reports to the NFIU **apart from the customer’s file**, so nobody shows one by accident.',
          ],
          picture: paper(
            'A complete file for one sale, with the reason the seller was satisfied',
            [
              head('Sale 2231, Toyota Prado'),
              checks(
                ['Buyer’s form and ID copy', true, 1],
                ['Bank transfer, name matches', true, 1],
                ['Invoice and delivery note', true, 1],
                ['“Funds: sold house in Ikoyi, agreement seen. NA”', true, 2],
              ),
              note('Locked folder. NFIU reports kept separately.', 'blue', 3),
              note('Never put a report in this folder.', 'red', 4),
            ],
          ),
        },
        {
          title: 'The calendar',
          points: [
            '**Within 24 hours:** suspicious transactions, to the NFIU.',
            '**Within 7 days:** transactions over ₦5 million or ₦10 million, and cash over US$1,000, to SCUML.',
            '**Every month:** transactions with politically exposed persons. If there was nothing to report, send a **“nil” return.**',
            '**By 31 March:** the year’s staff training programme.',
          ],
          picture: paper(
            'The reporting calendar: 24 hours, 7 days, every month and by 31 March',
            [
              head('Compliance calendar'),
              table(
                ['When', 'What', 'To'],
                [
                  [cell('24 hours', { mark: 1 }), 'Suspicious', 'NFIU'],
                  [
                    cell('7 days', { mark: 2 }),
                    'Large, and cash over US$1,000',
                    'SCUML',
                  ],
                  [
                    cell('Monthly', { mark: 3 }),
                    'PEPs, and nil returns',
                    'SCUML',
                  ],
                  [
                    cell('31 March', { mark: 4 }),
                    'Training programme',
                    'SCUML',
                  ],
                ],
                [2, 3, 1],
              ),
            ],
          ),
        },
        {
          title: 'If you’re inspected',
          points: [
            'SCUML may ask for **your certificate, policy, customer files, reports and training records.**',
            'Staff may be asked: **“Who’s your compliance officer? What’s the cash limit? What would you report?”** You now know.',
            'Answer truthfully. **“I don’t know, I’ll get the person who does”** is a good answer. Guessing isn’t.',
          ],
          picture: paper(
            'What an inspector may ask to see, and what they may ask staff',
            [
              head('Ready for a visit'),
              checks(
                ['Certificate', true, 1],
                ['Written policy', true, 1],
                ['Reports sent, with dates', true, 1],
                ['Who was trained, and when', true, 1],
              ),
              talk(
                them(
                  'Inspector',
                  'What’s the most cash you’d take from a person?',
                  2,
                ),
                us('Peace', 'Five million naira.', 2),
              ),
              note('Not sure? Say so, and call compliance.', 'blue', 3),
            ],
          ),
        },
      ],
      never: [
        'Change, backdate or tidy up a record after the event.',
        'Skip a month because there was nothing to report. Send the nil return.',
        'Hide a mistake from an inspector. Show what you did to fix it.',
      ],
      trouble: [
        [
          'You find a sale with no ID on file',
          'Tell compliance, try to get it now, and write down when and why. Don’t invent it.',
        ],
        [
          'A return was missed',
          'Send it late rather than not at all, and tell your compliance officer the same day.',
        ],
        [
          'The files are on one laptop',
          'Ask IT for a safe shared folder with a backup. A lost laptop shouldn’t lose five years.',
        ],
      ],
      rules: [
        'The monthly returns are sent by {who|Who sends the monthly returns|the finance manager}, on or before {day|Day of the month they’re sent|the 5th}.',
      ],
      remember: {
        rule: 'If it isn’t written down, it wasn’t checked.',
        turn: 'Open one file from last month and give it the five-year test. What’s missing?',
      },
      questions: [
        {
          ask: 'How long do you keep the records of a sale?',
          options: [
            'At least five years after the deal',
            'Until the end of the year',
            'Until the customer asks you to delete them',
          ],
          why: 'The Act asks for at least five years, so a deal can be followed long afterwards.',
          hint: 'What’s the name of the test?',
        },
        {
          ask: 'There were no transactions to report this month. What do you send SCUML?',
          options: ['A nil return', 'Nothing', 'Last month’s report again'],
          why: 'A nil return shows you checked and found nothing. Silence looks like you forgot.',
          hint: 'How would they know you’d checked?',
        },
        {
          ask: 'An inspector asks you something you don’t know. What’s the best answer?',
          options: [
            '“I’m not sure. I’ll get our compliance officer.”',
            'A confident guess',
            '“We don’t do that here.”',
          ],
          why: 'Honest and helpful beats a guess that turns out to be wrong.',
          hint: 'Which one is true?',
        },
      ],
    },
  ],
};
