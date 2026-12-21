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
  talk,
  them,
  then,
  us,
  wrong,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/**
 * Written by Centa for shop-floor staff in Nigerian stores. The selling
 * method (open, find the need, show, handle doubts, add on, close) is
 * standard retail practice. The law: the Federal Competition and Consumer
 * Protection Act 2018 bans misleading claims about goods, and gives
 * customers the right to return defective goods, or goods that don’t match
 * what was described, for a refund (s.122); a “no refund” sign doesn’t
 * take that away. Paying safely links to Fraud, Theft and Cash Handling.
 */
export const sellingInStore: CourseSource = {
  slug: 'selling-in-store',
  title: 'Selling in Store',
  category: 'Customer service',
  summary:
    'How to help customers buy what’s right for them, without pushing: greeting, finding out what they need, showing products well, talking about price, handling doubts, suggesting add-ons, closing the sale, and selling honestly.',
  audience:
    'Sales associates, cashiers and anyone who serves customers in store',
  suggestedRoles: [
    'sales associate',
    'cashier',
    'store assistant',
    'supervisor',
    'store manager',
  ],
  colour: 'blue',
  addedOn: '2026-12-21',
  sample: 'SL-02',
  lessons: [
    // ----------------------------------------------------------------- SL-01
    {
      code: 'SL-01',
      title: 'Greet and open',
      when: 'Every customer, as they walk in',
      aim: 'Greet every customer warmly, and open a conversation that’s easy for them to answer.',
      facts: [
        ['Who', 'Everyone on the floor'],
        ['Where', 'The door and the aisles'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Openers that work'],
      ],
      slides: [
        {
          title: 'Notice them, straight away',
          points: [
            '**Look up and greet** every customer as they come in, even if you’re busy.',
            'A smile and “Good afternoon, welcome!” tells them they’re seen.',
            'Busy with someone else? “I’ll be with you in a moment.” Then keep your word.',
          ],
          picture: scene(
            'Ada looks up from stacking shelves and greets a customer, then tells another she’ll be with her shortly',
            [
              talk(
                us('Ada', 'Good afternoon, ma! Welcome to Ireti Stores.', 2),
                them('Customer', 'Good afternoon.'),
                us(
                  'Ada',
                  'I’m just helping this gentleman. I’ll be with you in a moment.',
                  3,
                ),
              ),
              note('Looked up from the shelf straight away.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'Open questions, not “Can I help you?”',
          points: [
            '“Can I help you?” usually gets “**No, I’m just looking**.”',
            'Ask something easy and open instead: “**What brings you in today?**”',
            'Or talk about what they’re looking at: “That kettle’s our best seller. Is it for home?”',
          ],
          picture: paper(
            'A closed question that ends the conversation next to open questions that start one',
            [
              split(
                [
                  wrong('Ends it', [
                    lines(
                      ['“Can I help you?”', undefined, { mark: 1 }],
                      ['→ “No, just looking.”'],
                    ),
                  ]),
                ],
                [
                  right('Opens it', [
                    lines(
                      ['“What brings you in today?”', undefined, { mark: 2 }],
                      ['“Is the kettle for home?”', undefined, { mark: 3 }],
                    ),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: '“Just looking” is fine',
          points: [
            'If they say they’re just looking, **respect it**: “No problem. I’m Ada, I’m nearby if you need me.”',
            'Give them **space**. Don’t follow them around the shop.',
            'Watch for a sign they’re ready: picking something up, looking around for someone, comparing two things.',
          ],
          picture: scene(
            'A customer says she’s just looking; Ada gives her name and space, then returns when she compares two kettles',
            [
              talk(
                them('Customer', 'I’m just looking, thanks.'),
                us(
                  'Ada',
                  'No problem. I’m Ada. Call me if you need anything.',
                  1,
                ),
                then('Two minutes later', 2),
                us(
                  'Ada',
                  'Comparing those two? I can tell you the difference.',
                  3,
                ),
              ),
            ],
          ),
        },
      ],
      never: [
        'Ignore a customer because you’re on your phone or chatting.',
        'Follow a customer who’s said they’re just looking.',
      ],
      trouble: [
        [
          'You’re alone and three customers come in',
          'Greet each one, help one at a time, and tell the others you’ll be right with them.',
        ],
        [
          'A customer seems annoyed when you greet them',
          'Smile, give them space, and stay nearby.',
        ],
      ],
      rules: [
        'Every customer is greeted within {time|How quickly|a few seconds} of coming in, with {greeting|Our greeting|“Good morning, welcome to Ireti Stores”}.',
      ],
      remember: {
        rule: 'See them. Greet them. Open, don’t close.',
        turn: 'Swap “Can I help you?” for “What brings you in today?” with your next five customers.',
      },
      questions: [
        {
          ask: 'Which opener is most likely to start a conversation?',
          options: [
            '“What brings you in today?”',
            '“Can I help you?”',
            '“Are you buying anything?”',
          ],
          why: 'An open question is easy to answer and invites them to tell you what they want.',
          hint: 'Which one can’t be answered with “no”?',
        },
        {
          ask: 'A customer says “I’m just looking.” What’s best?',
          options: [
            'Say your name, give them space, and stay nearby',
            'Follow them in case they need help',
            'Leave them and go on your phone',
          ],
          why: 'Respect it, but make it easy to ask. Watch for signs they’re ready.',
          hint: 'How would you like to be treated?',
        },
      ],
    },
    // ----------------------------------------------------------------- SL-02
    {
      code: 'SL-02',
      title: 'Find out what they need',
      when: 'Before you show anything',
      aim: 'Ask a few good questions and listen, so you can recommend what’s right for them.',
      facts: [
        ['Who', 'Everyone who sells'],
        ['Where', 'On the floor'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Five questions that find the need'],
      ],
      flow: {
        stages: ['Greet', 'Find the need', 'Show', 'Close'],
        to: 'Find the need',
      },
      slides: [
        {
          title: 'Five questions',
          points: [
            '**Who** is it for?',
            '**What** will they use it for, and how often?',
            '**What** do they have now, and what don’t they like about it?',
            '**What** matters most: price, size, quality, colour?',
            '**When** do they need it?',
          ],
          picture: paper(
            'Five questions to find the need: who for, what for, what they have now, what matters most, when',
            [
              head('Find the need'),
              lines(
                ['Who is it for?', undefined, { mark: 1 }],
                ['What will it be used for?', undefined, { mark: 2 }],
                ['What do they have now?', undefined, { mark: 3 }],
                ['What matters most?', undefined, { mark: 4 }],
                ['When do they need it?', undefined, { mark: 5 }],
              ),
            ],
          ),
        },
        {
          title: 'Listen more than you talk',
          points: [
            'Let them **finish**. The useful detail often comes at the end.',
            '**Play it back**: “So it’s for your mum, for cooking for the family, and it needs to be easy to clean?”',
            'Ask about **budget** gently: “Do you have a price range in mind?”',
          ],
          picture: scene(
            'Ada asks who the blender is for, listens, plays it back, and asks gently about budget',
            [
              talk(
                us('Ada', 'Who’s it for?'),
                them(
                  'Customer',
                  'My mum. She makes pepper soup and smoothies for the whole family.',
                  1,
                ),
                us('Ada', 'So it needs to be strong, and easy to clean?', 2),
                them('Customer', 'Yes, her old one was a pain to wash.'),
                us('Ada', 'Do you have a price range in mind?', 3),
                them('Customer', 'Under ₦60,000.'),
              ),
            ],
          ),
        },
        {
          title: 'Then recommend, not list',
          points: [
            'Use what they told you: “For your mum, I’d go for **this one**.”',
            'Give **one or two** recommendations, not the whole shelf.',
            'Say **why** it fits: “It’s strong enough for pepper, and the jar goes in the sink in one piece.”',
          ],
          picture: paper(
            'Ada’s recommendation, linked to what the customer said: strong, easy to clean and under ₦60,000',
            [
              head('For your mum'),
              card('1.5 L blender, 700 W', [
                lines(
                  ['Strong for pepper', 'What she cooks', { mark: 3 }],
                  ['One-piece jar', 'Easy to wash', { mark: 3 }],
                  ['₦52,000', 'Under budget', { mark: 2 }],
                ),
              ]),
              note('One recommendation, with why it fits.', 'green', 1),
            ],
          ),
        },
      ],
      never: [
        'Start showing products before you know what they need.',
        'Ignore what they told you to push what you want to sell.',
      ],
      trouble: [
        [
          'They don’t know what they want',
          'Ask about how they’ll use it. The answer usually points to the right product.',
        ],
        [
          'They’re buying for someone else',
          'Ask about that person: their home, their habits, what they have now.',
        ],
      ],
      remember: {
        rule: 'Ask, listen, then recommend.',
        turn: 'With your next customer, ask at least three of the five questions before showing anything.',
      },
      questions: [
        {
          ask: 'A customer asks “Which blender is good?” What do you do first?',
          options: [
            'Ask who it’s for and what they’ll use it for',
            'Show them the most expensive one',
            'List every blender on the shelf',
          ],
          why: 'You can’t recommend well until you know the need. A couple of questions makes the right choice clear.',
          hint: 'Good for what?',
        },
        {
          ask: 'Why play back what the customer said?',
          options: [
            'To check you’ve understood, and show you listened',
            'To fill the silence',
            'To make the sale take longer',
          ],
          why: 'Playing it back checks your understanding, and customers trust people who clearly listened.',
          hint: 'What does it show them?',
        },
      ],
    },
    // ----------------------------------------------------------------- SL-03
    {
      code: 'SL-03',
      title: 'Show, don’t just tell',
      when: 'When you show a product',
      aim: 'Show products so customers see how they’d use them, and talk about what they get, not just the specs.',
      facts: [
        ['Who', 'Everyone who sells'],
        ['Where', 'On the floor'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Features turned into benefits'],
      ],
      slides: [
        {
          title: 'Benefits, not just features',
          points: [
            'A **feature** is what it has: “700 watts”.',
            'A **benefit** is what that means for them: “It crushes pepper and ice in seconds.”',
            'Link the two with “**so you can…**”: “It has a one-piece jar, so you can rinse it in one go.”',
          ],
          picture: paper('Features turned into benefits with “so you can…”', [
            head('Feature → benefit'),
            table(
              ['Feature', 'So you can…'],
              [
                [
                  cell('700 watts', { mark: 1 }),
                  cell('Crush pepper and ice in seconds', { mark: 2 }),
                ],
                [
                  cell('One-piece jar'),
                  cell('Rinse it in one go', { mark: 3 }),
                ],
                [
                  cell('2-year warranty'),
                  cell('Get it fixed free if it fails'),
                ],
              ],
            ),
          ]),
        },
        {
          title: 'Let them hold it',
          points: [
            'Put it **in their hands**: lift it, open it, press the buttons.',
            'Show it **working** if you can: plug it in, show the screen, turn it on.',
            'Point out the one thing that matters most to them, from what they told you.',
          ],
          picture: scene(
            'Ada hands the blender to the customer, shows the jar coming off in one piece, and plugs it in',
            [
              talk(
                us('Ada', 'Here, feel the weight. It doesn’t wobble.', 1),
                us(
                  'Ada',
                  'See how the jar lifts off in one piece? That’s the easy cleaning.',
                  3,
                ),
                us('Ada', 'Let me plug it in so you can hear it.', 2),
                them('Customer', 'Oh, it’s quieter than I thought.'),
              ),
            ],
          ),
        },
        {
          title: 'Two or three options, not ten',
          points: [
            'Show **two or three** that fit. Too many choices makes people walk away.',
            'Often it helps to show **good, better, best**: a cheaper one, the one you recommend, and a premium one.',
            'Be honest about the **differences**, and which you’d pick for them.',
          ],
          picture: paper(
            'Good, better, best: three blenders with prices and what each adds, and the recommended one',
            [
              head('Three blenders'),
              table(
                ['Option', 'Price', 'What it adds'],
                [
                  [cell('Good'), cell('₦38,000'), cell('Basic, 500 W')],
                  [
                    cell('Better', { mark: 3 }),
                    cell('₦52,000'),
                    cell('700 W, one-piece jar', { mark: 2 }),
                  ],
                  [
                    cell('Best'),
                    cell('₦85,000'),
                    cell('1,000 W, glass jar, 5 speeds'),
                  ],
                ],
              ),
              note('Recommended: Better.', 'green', 3),
              note('Three to choose from, not ten.', 'grey', 1),
            ],
          ),
        },
      ],
      never: [
        'Read out the box and hope it sells itself.',
        'Overwhelm a customer with every model you have.',
      ],
      trouble: [
        [
          'You don’t know a product well',
          'Say so, check the label or ask a colleague. Don’t guess.',
        ],
        [
          'It can’t be shown working',
          'Show a video on your phone or a photo of it in use.',
        ],
      ],
      remember: {
        rule: 'In their hands. “So you can…”',
        turn: 'Pick your three best sellers. Write one “so you can…” benefit for each.',
      },
      questions: [
        {
          ask: 'Which is a benefit, not a feature?',
          options: [
            '“You can rinse it in one go”',
            '“It has a one-piece jar”',
            '“It’s 700 watts”',
          ],
          why: 'A benefit is what the feature means for the customer. “So you can…” turns one into the other.',
          hint: 'Which one is about the customer?',
        },
        {
          ask: 'How many options should you usually show?',
          options: [
            'Two or three that fit',
            'Every model you stock',
            'Only the most expensive',
          ],
          why: 'Too many choices make it hard to decide. Two or three that fit the need is easiest.',
          hint: 'What happens with too many choices?',
        },
      ],
    },
    // ----------------------------------------------------------------- SL-04
    {
      code: 'SL-04',
      title: 'Talking about price',
      when: 'When price comes up',
      aim: 'Talk about price confidently, show the value, and help customers find something that fits their budget.',
      facts: [
        ['Who', 'Everyone who sells'],
        ['Where', 'On the floor and at the till'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'What to say to “It’s too expensive”'],
      ],
      slides: [
        {
          title: 'Say the price with confidence',
          points: [
            'Say the price **clearly**, then what it includes: “It’s ₦52,000, with a two-year warranty.”',
            'Don’t apologise for it, or rush past it.',
            'Make sure the price on the shelf, the label and the till all **match**.',
          ],
          picture: paper(
            'The price said clearly with what it includes, and shelf, label and till prices matching',
            [
              head('Saying the price'),
              note('“It’s ₦52,000, with a two-year warranty.”', 'green', 1),
              note('Not: “It’s… um, sorry, it’s ₦52,000.”', 'red', 2),
              checks(
                ['Shelf ₦52,000', true, 3],
                ['Label ₦52,000', true, 3],
                ['Till ₦52,000', true, 3],
              ),
            ],
          ),
        },
        {
          title: '“It’s too expensive”',
          points: [
            '**Agree it’s a fair question**: “I understand, it’s a big spend.”',
            '**Ask** what they had in mind: “What were you hoping to spend?”',
            '**Show the value** if it’s worth it: how long it lasts, the warranty, what it saves.',
            'Or **offer** the cheaper option honestly: “This one is ₦38,000. You lose the one-piece jar.”',
          ],
          picture: scene(
            'The customer says it’s too expensive; Ada agrees, asks the budget, explains the value, and offers a cheaper option',
            [
              talk(
                them('Customer', '₦52,000? That’s too much.'),
                us('Ada', 'I understand, it’s a big spend.', 1),
                us('Ada', 'What were you hoping to spend?', 2),
                them('Customer', 'About ₦40,000.'),
                us(
                  'Ada',
                  'This one is ₦38,000. It’s good, but the jar comes in parts.',
                  4,
                ),
                us(
                  'Ada',
                  'The ₦52,000 one has a two-year warranty, so it often works out cheaper.',
                  3,
                ),
              ),
            ],
          ),
        },
        {
          title: 'Never run down a product',
          points: [
            'Don’t call the cheaper one “**rubbish**” to sell the dearer one. If you sell it, it’s worth selling.',
            'Don’t run down other shops. Talk about what **you** offer.',
            'Offer discounts only if you’re **allowed** to, following your store’s rules.',
          ],
          picture: paper(
            'Running down a product or a competitor next to talking honestly about differences',
            [
              split(
                [
                  wrong('Don’t', [
                    lines(
                      ['“That cheap one is rubbish.”', undefined, { mark: 1 }],
                      [
                        '“The shop next door sells fakes.”',
                        undefined,
                        { mark: 2 },
                      ],
                    ),
                  ]),
                ],
                [
                  right('Do', [
                    lines(
                      ['“This one does the basics well.”'],
                      ['“Here, you get our warranty.”'],
                    ),
                  ]),
                ],
              ),
              note('Discounts: only as the store allows.', 'amber', 3),
            ],
          ),
        },
      ],
      never: [
        'Give a discount you’re not allowed to give.',
        'Call a product you sell “rubbish”.',
      ],
      trouble: [
        [
          'They’ve seen it cheaper online',
          'Check it’s the same model, then explain what you offer: warranty, returns, today.',
        ],
        [
          'The shelf and till prices don’t match',
          'Give the customer the price they saw, if your store’s rule allows, and tell your supervisor.',
        ],
      ],
      rules: [
        'Staff can give up to {discount|Discount staff can give|5%} off; more needs {approver|Who approves bigger discounts|the supervisor}.',
      ],
      remember: {
        rule: 'Price with confidence. Value, then options.',
        turn: 'Practise saying the price and what it includes for your three best sellers.',
      },
      questions: [
        {
          ask: 'A customer says “It’s too expensive.” What’s the best first reply?',
          options: [
            '“I understand. What were you hoping to spend?”',
            '“It’s the price, ma.”',
            '“I’ll give you 20% off.”',
          ],
          why: 'Agree it’s a fair question, then find out their budget. That shows you which way to go.',
          hint: 'What do you need to know?',
        },
        {
          ask: 'The shelf says ₦48,000 but the till says ₦52,000. What do you do?',
          options: [
            'Follow your store’s rule for the customer, and tell your supervisor',
            'Charge ₦52,000 and say nothing',
            'Tell the customer the shelf is wrong, tough luck',
          ],
          why: 'Mismatched prices damage trust. Follow the store’s rule, and get it fixed so it doesn’t happen again.',
          hint: 'What would keep the customer’s trust?',
        },
      ],
    },
    // ----------------------------------------------------------------- SL-05
    {
      code: 'SL-05',
      title: 'Handling doubts',
      when: 'When a customer hesitates',
      aim: 'Find out what’s really holding a customer back, and answer it honestly.',
      facts: [
        ['Who', 'Everyone who sells'],
        ['Where', 'On the floor'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Listen, agree, ask, answer'],
      ],
      slides: [
        {
          title: 'Doubts are good news',
          points: [
            'A customer with a doubt is **still interested**. Someone who isn’t just leaves.',
            'Common doubts: **price**, “Will it work for me?”, “Is it genuine?”, “What if it breaks?”, “I need to ask my husband.”',
            'Your job isn’t to argue. It’s to help them decide.',
          ],
          picture: paper(
            'Common doubts: price, whether it suits them, whether it’s genuine, what if it breaks, asking someone else',
            [
              head('Common doubts'),
              checks(
                ['“It’s expensive.”', true, 2],
                ['“Will it work for me?”', true, 2],
                ['“Is it genuine?”', true, 2],
                ['“What if it breaks?”', true, 2],
              ),
              note('A doubt means they’re still interested.', 'green', 1),
            ],
          ),
        },
        {
          title: 'Listen, agree, ask, answer',
          points: [
            '**Listen** to the whole doubt, without interrupting.',
            '**Agree** it’s fair: “That’s a good question.”',
            '**Ask** to understand it: “What worries you most?”',
            '**Answer** honestly, with facts: the warranty, the returns policy, the NAFDAC or SON label.',
          ],
          picture: scene(
            'A customer worries the phone charger is fake; Ada listens, agrees, asks, and shows the label and warranty',
            [
              talk(
                them('Customer', 'How do I know this charger isn’t fake?', 1),
                us('Ada', 'That’s a fair question. Lots of fakes around.', 2),
                us('Ada', 'Is it that it might damage your phone?', 3),
                them('Customer', 'Yes, my last one did.'),
                us(
                  'Ada',
                  'This one’s from the brand’s distributor. Here’s the label, and you get a 6-month warranty with us.',
                  4,
                ),
              ),
            ],
          ),
        },
        {
          title: '“I’ll think about it”',
          points: [
            'Respect it. Ask kindly: “Of course. Is there anything you’re unsure about?”',
            'Answer it if they tell you. If not, give them what they need to decide: the price, the model, your name.',
            'Offer to **save it** for them, or to message them the details, if they want.',
          ],
          picture: phone(
            'A message with the product, price and the seller’s name, sent because the customer asked for it',
            [
              head('Mrs Adeyemi'),
              talk(
                us(
                  'Ada',
                  'Hello Mrs Adeyemi, it’s Ada from Ireti Stores. Here’s the blender we looked at: 700 W, ₦52,000, 2-year warranty.',
                  2,
                ),
                us(
                  'Ada',
                  'I can keep one aside until Saturday if you’d like.',
                  3,
                ),
                them('Mrs Adeyemi', 'Thank you, please keep one.'),
              ),
              note('Sent because she asked for the details.', 'blue', 1),
            ],
          ),
        },
      ],
      never: [
        'Argue with a customer’s doubt, or make them feel silly for it.',
        'Invent facts to get past a doubt.',
      ],
      trouble: [
        [
          'You don’t know the answer',
          'Say “Let me check,” and find out. Never guess.',
        ],
        [
          'They need to ask someone first',
          'Give them the details to share, and offer to answer that person’s questions.',
        ],
      ],
      remember: {
        rule: 'Listen, agree, ask, answer.',
        turn: 'Think of the doubt you hear most. Write your honest answer to it, with a fact.',
      },
      questions: [
        {
          ask: 'A customer asks if a product is genuine. What’s best?',
          options: [
            'Agree it’s fair, and show the label, source and warranty',
            'Say “Of course it is” and move on',
            'Tell them every shop has fakes, so it doesn’t matter',
          ],
          why: 'Treat the doubt seriously and answer with facts they can check.',
          hint: 'What would prove it?',
        },
        {
          ask: 'A customer says “I’ll think about it.” What do you say?',
          options: [
            '“Of course. Is there anything you’re unsure about?”',
            '“This offer ends today, so decide now.”',
            '“Okay,” and walk away',
          ],
          why: 'Respect it, and kindly check if there’s a doubt you can answer.',
          hint: 'Is there something holding them back?',
        },
      ],
    },
    // ----------------------------------------------------------------- SL-06
    {
      code: 'SL-06',
      title: 'Add-ons that help',
      when: 'Once they’ve chosen',
      aim: 'Suggest extras that genuinely help the customer, so they get more out of what they bought.',
      facts: [
        ['Who', 'Everyone who sells'],
        ['Where', 'On the floor and at the till'],
        ['Takes', '5 minutes'],
        ['You’ll leave with', 'Add-ons that feel helpful'],
      ],
      slides: [
        {
          title: 'Think about what they’ll need',
          points: [
            'Ask yourself: what will they need **to use it** straight away?',
            'Batteries for a remote, a case for a phone, a surge protector for a TV, a bag of rice for a new pot.',
            'Suggest **one** thing that fits. Not a list.',
          ],
          picture: paper('Products and the add-on each one usually needs', [
            head('Goes with'),
            table(
              ['They bought', 'Suggest'],
              [
                [cell('TV'), cell('Surge protector', { mark: 2 })],
                [cell('Phone'), cell('Case and screen guard', { mark: 2 })],
                [cell('Remote-control toy'), cell('Batteries', { mark: 2 })],
              ],
            ),
            note('One suggestion that fits.', 'blue', 3),
            note('What do they need to use it today?', 'grey', 1),
          ]),
        },
        {
          title: 'Say why it helps',
          points: [
            'Link it to them: “With our power cuts and surges, a surge protector **keeps the TV safe**.”',
            'Make it easy to say no: “Would you like one, or are you fine?”',
            'If they say no, **drop it**. Don’t ask twice.',
          ],
          picture: scene(
            'Ada suggests a surge protector for the TV, says why, and accepts no without pushing',
            [
              talk(
                us(
                  'Ada',
                  'With the power going on and off, a surge protector keeps the TV safe. Would you like one, or are you fine?',
                  1,
                ),
                them('Customer', 'I have one at home already.'),
                us('Ada', 'Perfect. Let’s get you to the till.', 3),
              ),
              note('Easy to say no to.', 'green', 2),
            ],
          ),
        },
      ],
      never: [
        'Add things to a customer’s bag or bill they didn’t agree to.',
        'Push an extra after they’ve said no.',
      ],
      trouble: [
        [
          'They feel pressured',
          'Apologise, drop it, and focus on finishing the sale they came for.',
        ],
        [
          'The add-on is out of stock',
          'Tell them, and say where they could get it.',
        ],
      ],
      remember: {
        rule: 'One helpful extra. No means no.',
        turn: 'For your top three products, decide the one add-on each customer is most likely to need.',
      },
      questions: [
        {
          ask: 'A customer buys a TV. Which add-on is most helpful to suggest?',
          options: [
            'A surge protector, with why it helps',
            'Every accessory you stock',
            'Nothing: it’s pushy to suggest anything',
          ],
          why: 'One relevant extra that protects what they bought is genuinely helpful.',
          hint: 'What do they need to use it safely?',
        },
        {
          ask: 'They say no to the add-on. What next?',
          options: [
            'Drop it and finish the sale',
            'Ask again at the till',
            'Add it to the bill anyway',
          ],
          why: 'Once they’ve said no, asking again turns help into pressure.',
          hint: 'What does no mean?',
        },
      ],
    },
    // ----------------------------------------------------------------- SL-07
    {
      code: 'SL-07',
      title: 'Close the sale and take payment',
      when: 'When the customer is ready',
      aim: 'Spot when a customer is ready, help them decide, and take payment safely.',
      facts: [
        ['Who', 'Everyone who sells'],
        ['Where', 'On the floor and at the till'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'A confident, safe close'],
      ],
      slides: [
        {
          title: 'Signs they’re ready',
          points: [
            'They ask about **delivery, warranty or colours** of one product.',
            'They pick it up and **keep holding it**.',
            'They ask “**How do I pay?**” or start looking for their card or phone.',
          ],
          picture: paper(
            'Buying signs: questions about delivery or colour, holding the product, asking how to pay',
            [
              head('Ready to buy'),
              checks(
                ['“Does it come in black?”', true, 1],
                ['“Can you deliver Saturday?”', true, 1],
                ['Still holding it', true, 2],
                ['“Can I pay by transfer?”', true, 3],
              ),
            ],
          ),
        },
        {
          title: 'Help them decide',
          points: [
            '**Sum up** what fits: “So, the 700 W, one-piece jar, under your budget.”',
            '**Ask** simply: “Shall I get you a boxed one?”',
            'If they’re choosing between two: “Which one feels right for your mum?”',
          ],
          picture: scene(
            'Ada sums up why the blender fits, and asks simply if she should get a boxed one',
            [
              talk(
                us(
                  'Ada',
                  'So that’s the 700 W, easy to wash, and under ₦60,000.',
                  1,
                ),
                us('Ada', 'Shall I get you a boxed one?', 2),
                them('Customer', 'Yes, please.'),
              ),
            ],
          ),
        },
        {
          title: 'Take payment safely',
          points: [
            'For **transfers**, check the money is in the account, in the bank app or with the cashier. A screenshot or SMS isn’t proof.',
            'For **cash**, count it in front of them and count the change back.',
            'Give a **receipt**, and explain the warranty and returns.',
          ],
          careful:
            'Fake transfer alerts are common. Never hand over goods until the money is confirmed. See Fraud, Theft and Cash Handling.',
          picture: phone(
            'A transfer confirmed in the account before the goods are handed over',
            [
              head('Account: incoming'),
              lines(['₦52,000', 'Received 2:41 PM', { strong: true, mark: 1 }]),
              note(
                'Confirmed in the account, not from a screenshot.',
                'green',
                1,
              ),
              note('Cash: counted in front of them.', 'grey', 2),
              note('Receipt given, warranty explained.', 'blue', 3),
            ],
          ),
        },
      ],
      never: [
        'Hand over goods on a screenshot or SMS alone.',
        'Rush a customer who isn’t ready.',
      ],
      trouble: [
        [
          'The transfer hasn’t arrived',
          'Politely ask them to wait or to check with their bank. Don’t release the goods.',
        ],
        [
          'They change their mind at the till',
          'That’s fine. Thank them, and say they’re welcome back.',
        ],
      ],
      rules: [
        'Transfers are confirmed by {who|Who confirms transfers|the cashier, in the bank app} before goods leave the counter.',
      ],
      remember: {
        rule: 'Sum up, ask, confirm the money.',
        turn: 'At your next sale, sum up why it fits before you ask “Shall I get you one?”',
      },
      questions: [
        {
          ask: 'A customer shows a transfer screenshot. What do you do?',
          options: [
            'Check the money is in the account first',
            'Hand over the goods: the screenshot is proof',
            'Ask them to forward the screenshot',
          ],
          why: 'Screenshots and SMS alerts can be faked. Only money confirmed in the account counts.',
          hint: 'Where is the money really?',
        },
        {
          ask: 'Which is a sign the customer is ready to buy?',
          options: [
            '“Can you deliver on Saturday?”',
            '“I’m just looking.”',
            'They walk towards the door',
          ],
          why: 'Questions about delivery, colour or payment mean they’re picturing owning it.',
          hint: 'Who asks about delivery?',
        },
      ],
    },
    // ----------------------------------------------------------------- SL-08
    {
      code: 'SL-08',
      title: 'Selling honestly',
      when: 'Every sale',
      aim: 'Sell honestly, know the customer’s legal rights, and build customers who come back.',
      facts: [
        ['Who', 'Everyone who sells'],
        ['Where', 'Every sale, every return'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Customers who trust you'],
      ],
      slides: [
        {
          title: 'Only say what’s true',
          points: [
            'Never claim what a product **can’t do**, or that it’s genuine, new or on offer if it isn’t.',
            'The Federal Competition and Consumer Protection Act 2018 bans **misleading claims** about goods.',
            'Not sure? “**Let me check**” is always better than a guess.',
          ],
          picture: paper('Misleading claims next to honest ones', [
            split(
              [
                wrong('Misleading', [
                  lines(
                    ['“It never breaks.”', undefined, { mark: 1 }],
                    ['“It’s original” (it isn’t)', undefined, { mark: 1 }],
                  ),
                ]),
              ],
              [
                right('Honest', [
                  lines(
                    ['“2-year warranty if it does.”'],
                    ['“Let me check the box.”', undefined, { mark: 3 }],
                  ),
                ]),
              ],
            ),
            note('FCCPA 2018: no misleading claims.', 'blue', 2),
          ]),
        },
        {
          title: 'The customer’s right to return',
          points: [
            'If goods are **defective**, unsafe, or not as described, the customer can return them for a **refund** (FCCPA 2018, s.122).',
            'A “**No refund**” sign doesn’t take that right away for faulty goods.',
            'For goods that aren’t faulty, follow your store’s returns policy, and explain it before they buy.',
          ],
          picture: paper(
            'Faulty, unsafe or not as described: refund by law. Not faulty: the store’s policy',
            [
              head('Returns'),
              table(
                ['Situation', 'What happens'],
                [
                  [
                    cell('Faulty or unsafe', { mark: 1 }),
                    cell('Refund: their legal right'),
                  ],
                  [
                    cell('Not as described', { mark: 1 }),
                    cell('Refund: their legal right'),
                  ],
                  [
                    cell('Changed their mind', { mark: 3 }),
                    cell('Store’s returns policy'),
                  ],
                ],
              ),
              note(
                '“No refund” signs don’t override the law for faulty goods.',
                'amber',
                2,
              ),
            ],
          ),
        },
        {
          title: 'Customers who come back',
          points: [
            'The sale isn’t the end. A good experience brings them **back**, and they tell others.',
            'If they agree, take their number to tell them about new stock, and keep it private.',
            'Thank them, and say your name: “I’m Ada. Ask for me next time.”',
          ],
          picture: scene(
            'Ada thanks the customer, gives her name, and asks permission before saving her number',
            [
              talk(
                us(
                  'Ada',
                  'Thank you, Mrs Adeyemi. I’m Ada; ask for me next time.',
                  3,
                ),
                us(
                  'Ada',
                  'Would you like us to message you when new kitchen things arrive?',
                  2,
                ),
                them('Mrs Adeyemi', 'Yes, that would be nice.'),
                us('Ada', 'Great. We’ll only use it for that.', 2),
              ),
              note('Good service brings them back.', 'green', 1),
            ],
          ),
        },
      ],
      never: [
        'Refuse a refund on faulty goods because of a “No refund” sign.',
        'Say something about a product you don’t know is true.',
      ],
      trouble: [
        [
          'A customer brings back something faulty',
          'Apologise, check the fault, and follow the refund or replacement process.',
        ],
        [
          'You realise you told a customer something wrong',
          'Call them and correct it. It costs less than losing their trust.',
        ],
      ],
      rules: [
        'Non-faulty returns are accepted within {days|Days to return|7 days} with a receipt, in {condition|Condition|the original packaging}.',
      ],
      remember: {
        rule: 'True claims. Fair returns. Come-back customers.',
        turn: 'Check what your store’s returns policy says, and how you’d explain it to a customer.',
      },
      questions: [
        {
          ask: 'A customer returns a blender that stopped working after a week. The shop has a “No refund” sign. What applies?',
          options: [
            'The customer can get a refund: it’s faulty',
            'No refund, because of the sign',
            'Only a credit note',
          ],
          why: 'Under the FCCPA 2018, s.122, defective goods can be returned for a refund. A sign can’t take that right away.',
          hint: 'Is the product faulty?',
        },
        {
          ask: 'A customer asks if a phone is brand new. You’re not sure. What do you say?',
          options: [
            '“Let me check for you.”',
            '“Yes, of course.”',
            '“They’re all the same.”',
          ],
          why: 'A guess could be a misleading claim. Checking keeps it honest and keeps their trust.',
          hint: 'Do you know?',
        },
      ],
    },
  ],
};
