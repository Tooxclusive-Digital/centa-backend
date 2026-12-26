import {
  bars,
  cell,
  chat,
  checks,
  facts,
  head,
  lines,
  note,
  paper,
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
 * Written by Centa for managers who answer for money but were never taught
 * accounts. It follows one shop, Sunrise Stores, through the same month, so
 * each figure is met again: sales 10,000,000, stock sold 7,000,000, running
 * costs 2,400,000, profit 600,000. Amounts have no currency sign, so it
 * works in any country; it names no tax rate or accounting rule for the same
 * reason. The terms are the ordinary ones of business finance: gross and net
 * profit, margin and mark-up, fixed and variable costs, break-even, budget
 * against actual, and payback. The sums are checked in the notes beside
 * them; if you change a figure, change the ones that follow from it.
 */
export const moneyBasicsForManagers: CourseSource = {
  slug: 'money-basics-for-managers',
  title: 'Money Basics for Managers',
  category: 'Management',
  summary:
    'The money side of running a shop, branch or department, in plain words and with one worked example throughout: sales, profit and cash, getting paid, what things really cost, margins and discounts, breaking even, budgets, and making the case for spending. No accounting needed.',
  audience:
    'Managers, supervisors and owners who answer for sales, costs or a budget',
  suggestedRoles: [
    'manager',
    'supervisor',
    'branch manager',
    'team lead',
    'store manager',
    'director',
    'owner',
  ],
  colour: 'clay',
  addedOn: '2026-12-26',
  sample: 'MB-05',
  lessons: [
    // ----------------------------------------------------------------- MB-01
    {
      code: 'MB-01',
      title: 'Five words that explain a business',
      when: 'Before you look at a money report',
      aim: 'Follow money from sales down to profit, and say in one sentence how a month went.',
      facts: [
        ['Who', 'Managers and supervisors'],
        ['Where', 'The monthly report'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Sales, cost, gross profit, expenses, profit'],
      ],
      slides: [
        {
          title: 'Meet Sunrise Stores',
          points: [
            '**Sales** (or revenue): everything customers bought this month. **10,000,000.**',
            '**Cost of sales:** what Sunrise paid for the goods it sold. **7,000,000.**',
            '**Gross profit:** what’s left. **3,000,000**, or 30% of sales. This pays for everything else.',
          ],
          picture: paper(
            'Sunrise Stores in June: sales of 10 million, less 7 million cost of sales, leaves 3 million gross profit',
            [
              head('Sunrise Stores, June'),
              lines(
                ['Sales', '10,000,000', { mark: 1 }],
                ['Cost of sales', '−7,000,000', { mark: 2 }],
                ['Gross profit', '3,000,000', { strong: true, mark: 3 }],
              ),
              note(
                'Amounts here have no currency. Read them in yours.',
                'grey',
              ),
            ],
          ),
        },
        {
          title: 'Down to the last line',
          points: [
            '**Expenses** are the costs of being open: staff, rent, power, transport. **2,400,000.**',
            '**Profit** is what’s left after everything, before tax. **600,000.**',
            'So out of every 100 that customers paid, Sunrise kept **6.** That’s normal in many shops, and it’s thin.',
          ],
          picture: paper(
            'From gross profit, less staff, rent, power, transport and other costs, to a profit of 600,000',
            [
              head('Sunrise Stores, June'),
              lines(
                ['Gross profit', '3,000,000'],
                ['Staff', '−1,200,000', { mark: 1 }],
                ['Rent', '−500,000'],
                ['Power and fuel', '−350,000'],
                ['Transport', '−200,000'],
                ['Other', '−150,000'],
                ['Profit', '600,000', { strong: true, mark: 2 }],
              ),
              stats(['Kept from every 100', '6', 'before tax', 3]),
            ],
          ),
        },
        {
          title: 'Two things that aren’t profit',
          points: [
            '**A busy day isn’t profit.** 400,000 in the till is 400,000 of sales. Most of it is already owed to suppliers, staff and the landlord.',
            '**Sales tax or VAT isn’t yours.** You collect it for the tax office. Keep it apart, and never spend it.',
            'So before you say “we made”, ask: **sales, or profit?**',
          ],
          picture: scene(
            'Kamau says the shop made 400,000. Zanele asks whether that’s sales or profit.',
            [
              talk(
                us('Kamau', 'We made 400,000 on Saturday!', 1),
                them('Zanele', 'Sales, or profit?', 3),
                us('Kamau', '…Sales. Profit is about 24,000.'),
                them('Zanele', 'Still a good day. And is the VAT in there?', 2),
              ),
            ],
          ),
        },
        {
          title: 'Read a report in one minute',
          points: [
            'Start at the **bottom**: is there a profit? More or less than last month?',
            'Then the **top**: did sales go up or down?',
            'If they moved **differently**, look between them. Something got more expensive, or was sold too cheaply.',
          ],
          picture: paper(
            'May beside June: sales rose but profit fell, because power cost more',
            [
              head('May and June'),
              table(
                ['', 'May', 'June'],
                [
                  ['Sales', '9,600,000', cell('10,000,000 ▲', { mark: 2 })],
                  ['Gross profit', '2,880,000', '3,000,000 ▲'],
                  [
                    'Expenses',
                    '2,130,000',
                    cell('2,400,000 ▲', { mark: 3, red: true }),
                  ],
                  [
                    'Profit',
                    '750,000',
                    cell('600,000 ▼', { mark: 1, red: true }),
                  ],
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Call sales “profit”, or “what we made”.',
        'Spend the tax you’ve collected for the government.',
        'Judge a month by how busy it felt.',
      ],
      trouble: [
        [
          'Your report uses other words',
          'Turnover and revenue mean sales. Cost of goods means cost of sales. Overheads means expenses. Net means after everything.',
        ],
        [
          'You run a department, not a shop',
          'The same ladder works. Your “sales” may be your budget, and your job is what’s left.',
        ],
        [
          'Nobody shows you the figures',
          'Ask for three each month: sales, gross profit, expenses. You can’t steer what you can’t see.',
        ],
      ],
      remember: {
        rule: 'Sales are what came in. Profit is what stayed.',
        turn: 'Find last month’s sales and profit where you work. How much did you keep out of every 100?',
      },
      questions: [
        {
          ask: 'A shop sells 5,000,000 of goods that cost it 3,500,000. What’s 1,500,000?',
          options: ['Gross profit', 'Profit', 'Sales'],
          why: 'It’s what’s left after the goods themselves. Staff, rent and power still have to come out of it.',
          hint: 'Has the rent been paid out of it yet?',
        },
        {
          ask: 'Sales went up, but profit went down. Where do you look?',
          options: [
            'At the costs in between',
            'At the number of customers',
            'At next month',
          ],
          why: 'If more came in and less stayed, a cost grew, or goods were sold too cheaply.',
          hint: 'What sits between sales and profit?',
        },
        {
          ask: 'The VAT you collected this month is sitting in the bank. Whose is it?',
          options: [
            'The tax office’s',
            'The business’s, until it’s asked for',
            'The customers’',
          ],
          why: 'You only collected it. Businesses that spend it find themselves short on the day it’s due.',
          hint: 'Who are you collecting it for?',
        },
      ],
    },
    // ----------------------------------------------------------------- MB-02
    {
      code: 'MB-02',
      title: 'Profit isn’t cash',
      when: 'When the report says profit, but the bank is empty',
      aim: 'See why a profitable business can run out of money, and look ahead so it doesn’t.',
      facts: [
        ['Who', 'Managers and owners'],
        ['Where', 'The bank balance, and the next eight weeks'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A cash plan'],
      ],
      slides: [
        {
          title: 'Same month, two stories',
          points: [
            'In June, Sunrise made a **profit of 600,000.** Its bank balance **fell by 3,400,000.** Both are true.',
            '**3,000,000 of the sales were on credit.** They count as sales now, but the money comes later.',
            'It paid **8,000,000 for stock** but sold only 7,000,000 of it. The rest is on the shelf.',
          ],
          picture: paper(
            'June as profit and as cash: 600,000 profit, but 3.4 million less in the bank',
            [
              head('June, two ways'),
              table(
                ['', 'Profit', 'Cash'],
                [
                  [
                    'Sales / paid by customers',
                    '10,000,000',
                    cell('7,000,000', { mark: 2 }),
                  ],
                  [
                    'Stock sold / stock paid for',
                    '−7,000,000',
                    cell('−8,000,000', { mark: 3 }),
                  ],
                  ['Expenses', '−2,400,000', '−2,400,000'],
                  [
                    'Left',
                    cell('600,000', { mark: 1 }),
                    cell('−3,400,000', { mark: 1, red: true }),
                  ],
                ],
                [2, 1, 1],
              ),
            ],
          ),
        },
        {
          title: 'Why it matters more than profit',
          points: [
            'You can’t pay salaries with profit. **You pay them with cash, on a date.**',
            'Many businesses that close were **making a profit** when they ran out of money.',
            '**Growth is the hungriest time:** a big order means buying stock today and being paid in 60 days.',
          ],
          picture: scene(
            'A big order looks like good news until Tunde asks when the customer will pay',
            [
              talk(
                us('Aisha', 'The school wants 4,000,000 of uniforms!'),
                them('Tunde', 'Great. When do they pay?', 3),
                us('Aisha', 'Sixty days after delivery.'),
                them(
                  'Tunde',
                  'And we pay the tailor on Friday, and salaries on the 28th.',
                  1,
                ),
              ),
              note('A good order can still empty the bank.', 'amber', 2),
            ],
          ),
        },
        {
          title: 'Look eight weeks ahead',
          points: [
            'Write the **weeks across the top.** Start with what’s in the bank today.',
            'Add what you’ll **really receive** each week, not what you’ve sold.',
            'Take off what you **must pay**, on its real date: salaries, rent, suppliers, tax.',
            'Find the **lowest week.** That’s the one to fix now, while there’s time.',
          ],
          picture: paper(
            'A four-week cash plan where week 4, with salaries and rent, falls below zero',
            [
              head('Cash plan', { tag: tag('In thousands', 'grey') }),
              table(
                ['', 'Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
                [
                  [cell('Start', { mark: 1 }), '900', '1,100', '700', '1,000'],
                  [cell('In', { mark: 2 }), '1,800', '1,600', '1,900', '1,700'],
                  [
                    cell('Out', { mark: 3 }),
                    '1,600',
                    '2,000',
                    '1,600',
                    '3,000',
                  ],
                  [
                    'End',
                    '1,100',
                    '700',
                    '1,000',
                    cell('−300', { mark: 4, red: true }),
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'What to do about the low week',
          points: [
            '**Bring money in sooner:** call customers who owe you, ask for a deposit.',
            '**Let it out later:** ask a supplier for two more weeks, **before** the due date.',
            '**Spend less now:** hold the stock order, or split it in two.',
            '**Borrow last**, and early. Banks are kinder three weeks before than on the day.',
          ],
          picture: paper(
            'Three moves turn week 4 from 300,000 short to 350,000 in hand',
            [
              head('Week 4 was −300,000'),
              lines(
                ['Hotel pays its June bill', '+250,000', { mark: 1 }],
                ['Supplier gives 14 more days', '+300,000', { mark: 2 }],
                ['Half the oil order waits', '+100,000', { mark: 3 }],
                ['Now', '350,000', { strong: true }],
              ),
              note('No loan needed.', 'green', 4),
            ],
          ),
        },
      ],
      never: [
        'Decide to spend because the report shows a profit. Look at the bank and the calendar.',
        'Wait for the day salaries are due to find out you’re short.',
        'Hide a coming shortage from your boss, hoping it will pass.',
      ],
      trouble: [
        [
          'Customers pay whenever they like',
          'Plan with the late date, not the promised one. The next lesson is about getting paid.',
        ],
        [
          'The bank balance looks healthy',
          'Take off what’s already promised: salaries, tax, supplier bills. What’s left is what you have.',
        ],
        [
          'You don’t control the bank account',
          'You still control orders, credit and timing. Share your plan with whoever does.',
        ],
      ],
      rules: [
        'Our cash plan is updated by {who|Who keeps the cash plan|the accountant} every {day|When it’s updated|Monday}.',
      ],
      remember: {
        rule: 'Profit is an opinion. Cash is a date.',
        turn: 'Write down your next four weeks: what must be paid, and when? Circle the hardest one.',
      },
      questions: [
        {
          ask: 'How can a shop make a profit in June and have less in the bank?',
          options: [
            'Customers bought on credit, and it bought extra stock',
            'The accountant made a mistake',
            'It isn’t possible',
          ],
          why: 'Profit counts the sale on the day. Cash waits until people pay, and leaves when you buy.',
          hint: 'When does the money from a credit sale arrive?',
        },
        {
          ask: 'What goes in the “In” row of a cash plan?',
          options: [
            'What you expect to receive that week',
            'What you’ll sell that week',
            'What customers owe you in total',
          ],
          why: 'Only money that arrives can pay a bill. Sales on credit come in later.',
          hint: 'What can you pay salaries with?',
        },
        {
          ask: 'Your plan shows you’ll be short in five weeks. When do you talk to your supplier?',
          options: [
            'Now',
            'On the day the bill is due',
            'After you’ve missed the payment',
          ],
          why: 'Asked early, most suppliers will help. Asked late, it looks like you can’t pay.',
          hint: 'When do people find it easiest to say yes?',
        },
      ],
    },
    // ----------------------------------------------------------------- MB-03
    {
      code: 'MB-03',
      title: 'Get paid, and free your cash',
      when: 'Customers owe you, or stock isn’t moving',
      aim: 'Give credit on purpose, collect it politely and on time, and turn slow stock back into money.',
      facts: [
        ['Who', 'Managers, sales, accounts'],
        ['Where', 'Invoices, storeroom, supplier calls'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Five steps to get paid'],
      ],
      slides: [
        {
          title: 'Credit is a loan',
          points: [
            'When a customer takes goods and pays later, **you’ve lent them money**, usually for free.',
            'So decide it like a loan: **who, how much, and for how long.** Write a limit for each customer.',
            'New customers **pay first**, or pay a deposit. Trust grows with each invoice paid on time.',
          ],
          picture: paper(
            'Credit limits for three customers, from none to 500,000 for 30 days',
            [
              head('Who can owe us?', { tag: tag('Credit limits', 'blue') }),
              table(
                ['Customer', 'Limit', 'Days'],
                [
                  [cell('Rift Hotel', { mark: 2 }), '500,000', '30'],
                  [cell('Wambui Stores', { mark: 2 }), '200,000', '14'],
                  [cell('New customer', { mark: 3 }), '0', 'Pays first'],
                ],
              ),
              note('All this is money we’ve lent.', 'amber', 1),
            ],
          ),
        },
        {
          title: 'Five steps to being paid',
          points: [
            '**1. Agree the date** before you deliver, in writing.',
            '**2. Invoice the same day.** A late invoice is paid late.',
            '**3. Remind them** three days before it’s due, warmly.',
            '**4. Call the day after.** Not two weeks later.',
            '**5. Stop supplying** until it’s paid, and say so kindly.',
          ],
          picture: paper(
            'A timeline from the agreed date to the call on the day after it was due',
            [
              head('Invoice 204, 86,000'),
              lines(
                ['1 April', 'Agreed: 30 days, by message', { mark: 1 }],
                ['1 April', 'Delivered, invoiced', { mark: 2 }],
                ['28 April', 'Friendly reminder', { mark: 3 }],
                ['2 May', 'Called. Paid at 3 pm', { mark: 4 }],
                ['If not', 'Next order waits', { mark: 5 }],
              ),
            ],
          ),
        },
        {
          title: 'How to ask for money',
          points: [
            'Be **warm and exact**: the invoice number, the amount, the date.',
            'Ask a question that needs **a date**: “Which day this week will it be paid?”',
            '**Write down what they say**, and call on that day. People pay the ones who remember.',
          ],
          picture: scene(
            'Wambui calls a customer about an overdue invoice and leaves with a date',
            [
              talk(
                us(
                  'Wambui',
                  'Morning, Mr. Otieno. Invoice 204, for 86,000, was due yesterday.',
                  1,
                ),
                them('Mr. Otieno', 'Ah yes, things are tight.'),
                us(
                  'Wambui',
                  'I understand. Which day this week can we expect it?',
                  2,
                ),
                them('Mr. Otieno', 'Thursday.'),
                then('She writes “Thursday” and calls at nine on Thursday.', 3),
              ),
            ],
          ),
        },
        {
          title: 'Stock is cash on a shelf',
          points: [
            'Every carton that hasn’t moved is **money you can’t use**, and it may expire, break or go out of fashion.',
            'List anything **not sold in 90 days.** Sell it, even at cost, and buy what does sell.',
            'Order **less, more often**, if the supplier allows it. Bulk is only cheaper if it sells.',
            'Pay suppliers **on the agreed day**: not late, which costs trust, and not early, which costs cash.',
          ],
          picture: paper(
            'Slow stock worth 1.1 million, and what to do with it',
            [
              head('Not sold in 90 days'),
              table(
                ['Item', 'Paid', 'Do'],
                [
                  [
                    '40 school bags',
                    '480,000',
                    tagCell('Sell at cost', 'amber', 2),
                  ],
                  ['Gift hampers', '420,000', tagCell('Bundle', 'blue', 2)],
                  [
                    'Old phone covers',
                    '200,000',
                    tagCell('Clear out', 'grey', 2),
                  ],
                  [cell('Total', { mark: 1 }), '1,100,000', ''],
                ],
                [2, 1, 1],
              ),
              facts(
                ['Next order', '2 weeks, not 2 months', 3],
                ['Bola Foods', 'Pay on the 30th', 4],
              ),
            ],
          ),
        },
      ],
      never: [
        'Give credit because you feel shy to say no.',
        'Keep supplying someone who hasn’t paid for the last three orders.',
        'Shame a customer about money in front of others or on social media.',
      ],
      trouble: [
        [
          'They really can’t pay it all',
          'Agree smaller amounts on fixed dates, in writing. Something every Friday beats a promise.',
        ],
        [
          'It’s the owner’s friend',
          'Ask the owner to set that customer’s limit in writing. Then you only have to follow it.',
        ],
        [
          'A big buyer won’t accept 30 days',
          'Then add the wait to your price, or ask for a deposit that covers your costs.',
        ],
      ],
      rules: [
        'New customers {terms|What new customers pay|pay in full before delivery}. Credit is approved by {who|Who approves credit|the finance manager}.',
      ],
      remember: {
        rule: 'Credit is a loan. Stock is cash asleep.',
        turn: 'List everyone who owes you, oldest first. Call the top name today and get a date.',
      },
      questions: [
        {
          ask: 'An invoice was due yesterday and hasn’t been paid. When do you call?',
          options: [
            'Today',
            'In two weeks, to be polite',
            'When you next see them',
          ],
          why: 'A friendly call the day after shows you’re paying attention. Waiting teaches them it’s fine.',
          hint: 'What’s step four?',
        },
        {
          ask: 'Which question gets you paid sooner?',
          options: [
            '“Which day this week will it be paid?”',
            '“Any news about the money?”',
            '“Why haven’t you paid?”',
          ],
          why: 'It asks for a date. You can write it down, and call on that day.',
          hint: 'Which one has to be answered with a day?',
        },
        {
          ask: 'Forty school bags haven’t sold in four months. What’s usually best?',
          options: [
            'Sell them at cost and buy something that sells',
            'Keep them until next year',
            'Order a different colour as well',
          ],
          why: 'The money in those bags could be earning on faster goods. Waiting usually loses more.',
          hint: 'What is stock, when it sits on a shelf?',
        },
      ],
    },
    // ----------------------------------------------------------------- MB-04
    {
      code: 'MB-04',
      title: 'What it really costs',
      when: 'Before you hire, order, open late or say “it’s only small”',
      aim: 'Tell fixed costs from variable ones, see the full cost of a person or a decision, and find the small leaks.',
      facts: [
        ['Who', 'Managers and supervisors'],
        ['Where', 'Rotas, orders, daily choices'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The leak sum'],
      ],
      slides: [
        {
          title: 'Fixed and variable',
          points: [
            '**Fixed costs** stay the same whether you sell or not: rent, salaries, licences, internet.',
            '**Variable costs** grow with each sale: the goods, packaging, delivery, commission.',
            'In a quiet month, variable costs fall by themselves. **Fixed costs don’t**, so think hard before adding one.',
          ],
          picture: paper(
            'Costs in a busy month and a quiet one: the fixed ones don’t move',
            [
              head('Busy month, quiet month'),
              table(
                ['', 'Busy', 'Quiet'],
                [
                  [cell('Goods', { mark: 2 }), '7,000,000', '4,200,000'],
                  [cell('Delivery', { mark: 2 }), '200,000', '120,000'],
                  [cell('Rent', { mark: 1 }), '500,000', '500,000'],
                  [cell('Salaries', { mark: 1 }), '1,200,000', '1,200,000'],
                ],
              ),
              note('Rent doesn’t care how many customers came.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'The full cost of a person',
          points: [
            'A salary of **200,000 costs more than 200,000**: pension and other employer contributions, meals or transport, uniform, training.',
            'So a new hire may cost **about 245,000 a month**, every month, busy or quiet.',
            '**Overtime** can be cheaper than a new person for a few weeks, and dearer after that. Do the sum for both.',
          ],
          picture: paper(
            'A 200,000 salary with contributions, transport, uniform and training comes to 245,000 a month',
            [
              head('One more cashier, each month'),
              lines(
                ['Salary', '200,000', { mark: 1 }],
                ['Employer’s contributions', '20,000', { mark: 1 }],
                ['Meals and transport', '15,000', { mark: 1 }],
                ['Uniform and training', '10,000', { mark: 1 }],
                ['Full cost', '245,000', { strong: true, mark: 2 }],
              ),
              facts(['Overtime to Christmas', '90,000 a month, 2 months', 3]),
            ],
          ),
        },
        {
          title: 'Find the leaks',
          points: [
            'The generator starts at 7, but customers come at 9. **Two hours, 4 litres an hour, 1,200 a litre: 9,600 a day.**',
            'Over 25 days that’s **240,000 a month.** Nobody decided to spend it.',
            'At a 30% margin, it takes **800,000 more in sales** to earn it back. Turning a switch is easier.',
          ],
          picture: paper(
            'The leak sum: 9,600 a day becomes 240,000 a month, which takes 800,000 of sales to earn back',
            [
              head('The leak sum'),
              lines(
                ['2 hours × 4 litres × 1,200', '9,600 a day', { mark: 1 }],
                ['× 25 days', '240,000 a month', { mark: 2 }],
                ['÷ 30% margin', '800,000 of sales', { strong: true, mark: 3 }],
              ),
              checks(['New rule: generator on at 8:45', true]),
            ],
          ),
        },
        {
          title: 'Cheap can cost more',
          points: [
            'Compare **the cost of using it**, not the price: a 90,000 printer with 30,000 of ink a month costs more than a 180,000 one with 10,000.',
            '**Count your people’s time.** Two staff queueing for an hour to save 2,000 isn’t a saving.',
            '**Never save on safety**, on tax, or on paying people on time. Those bills always come back bigger.',
          ],
          picture: paper(
            'Two printers over a year: the cheaper one costs 450,000 and the dearer one 300,000',
            [
              head('Over one year'),
              table(
                ['', 'Cheap', 'Dearer'],
                [
                  ['Price', '90,000', '180,000'],
                  ['Ink, 12 months', '360,000', '120,000'],
                  [
                    'Total',
                    cell('450,000', { mark: 1, red: true }),
                    cell('300,000', { mark: 1 }),
                  ],
                ],
              ),
              lines(
                [
                  'Two people, one hour, to save 2,000',
                  'Not a saving',
                  { mark: 2 },
                ],
                ['Fire extinguisher service', 'Never cut', { mark: 3 }],
              ),
            ],
          ),
        },
      ],
      never: [
        'Say “it’s only small” before you’ve multiplied it by a month.',
        'Hire on the salary alone. Use the full cost.',
        'Cut something that keeps people safe or keeps you legal.',
      ],
      trouble: [
        [
          'You’ve been told to cut 10%',
          'List your ten biggest costs. Cutting one of the top three beats squeezing tea and paper.',
        ],
        [
          'Staff see saving as punishment',
          'Share the leak sum and ask them for ideas. The people closest to it know where it leaks.',
        ],
        [
          'The cost isn’t yours to change',
          'Take the sum to whoever decides. “240,000 a month” is heard. “The generator is on too long” isn’t.',
        ],
      ],
      rules: [
        'Costs above {amount|The amount that needs approval|50,000} need approval from {who|Who approves spending|the branch manager}.',
      ],
      remember: {
        rule: 'Times a month. Then divide by the margin.',
        turn: 'Find one small daily cost at work and do the leak sum. Bring the number to your next meeting.',
      },
      questions: [
        {
          ask: 'Which of these is a fixed cost?',
          options: ['Rent', 'Packaging', 'Sales commission'],
          why: 'Rent is the same whether you sell nothing or a lot. The others grow with each sale.',
          hint: 'Which one would you still pay with the doors shut?',
        },
        {
          ask: 'A leak costs 6,000 a day. You open 25 days a month, and your margin is 30%. How much in sales does it take to earn it back?',
          options: ['500,000 a month', '150,000 a month', '6,000 a month'],
          why: '6,000 × 25 = 150,000. Divided by 0.30, that’s 500,000 of sales, just to stand still.',
          hint: 'First the month. Then divide by the margin.',
        },
        {
          ask: 'You need extra help for six weeks before Christmas. What’s worth comparing?',
          options: [
            'The full cost of a new person against overtime for six weeks',
            'Only the salaries',
            'Nothing. Always hire',
          ],
          why: 'A new salary goes on after Christmas. Overtime stops when the rush does.',
          hint: 'What happens to each cost in January?',
        },
      ],
    },
    // ----------------------------------------------------------------- MB-05
    {
      code: 'MB-05',
      title: 'Margins, prices and discounts',
      when: 'Setting a price, or being asked for a better one',
      aim: 'Price for the margin you mean to make, and know what a discount really costs before you give it.',
      facts: [
        ['Who', 'Anyone who sets or bends a price'],
        ['Where', 'Price lists, quotes, negotiations'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'What 10% off really costs'],
      ],
      slides: [
        {
          title: 'Margin isn’t mark-up',
          points: [
            'Buy at 800, sell at 1,000. You make **200.**',
            '**Margin** compares it with the **price**: 200 ÷ 1,000 = **20%.**',
            '**Mark-up** compares it with the **cost**: 200 ÷ 800 = **25%.**',
            'Same 200, two different numbers. Mix them up and you’ll earn less than you think.',
          ],
          picture: paper(
            'The same 200 profit is a 20 percent margin and a 25 percent mark-up',
            [
              head('Cost 800, price 1,000'),
              stats(
                ['Profit', '200', 'each', 1],
                ['Margin', '20%', 'of the price', 2],
                ['Mark-up', '25%', 'of the cost', 3],
              ),
              note('Always ask: which one do you mean?', 'amber', 4),
            ],
          ),
        },
        {
          title: 'Price for the margin you want',
          points: [
            'You want a **30% margin** on something that costs 800. Adding 30% gives 1,040, and that’s **only a 23% margin.**',
            'Do this: **cost ÷ (1 − margin).** 800 ÷ 0.70 = **1,143.** Round it to 1,150.',
            'Remember what else comes out: **delivery, packaging and card fees** belong in the cost.',
          ],
          picture: paper(
            'Adding 30 percent gives a price of 1,040. Dividing by 0.70 gives 1,143, the price that earns 30 percent.',
            [
              split(
                [
                  wrong('Adding 30%', [
                    lines(
                      ['800 + 30%', '1,040'],
                      ['Real margin', '23%', { mark: 1 }],
                    ),
                  ]),
                ],
                [
                  right('Dividing', [
                    lines(
                      ['800 ÷ 0.70', '1,143', { mark: 2 }],
                      ['Real margin', '30%'],
                    ),
                  ]),
                ],
              ),
              facts(['Cost of 800 includes', 'Delivery, bag, card fee', 3]),
            ],
          ),
        },
        {
          title: 'What 10% off really costs',
          points: [
            'You sell at 1,000 something that costs 700. You make **300.**',
            'Give 10% off and you sell at 900. You make **200. A third of your profit is gone.**',
            'To earn the same, you must sell **half as many again**: 150 instead of 100. Will the discount really do that?',
          ],
          tip: 'The thinner your margin, the more a discount hurts. At a 20% margin, 10% off halves your profit.',
          picture: paper(
            'Selling 100 at full price earns 30,000. At 10 percent off, it takes 150 sales to earn the same.',
            [
              head('To earn 30,000'),
              table(
                ['', 'Full price', '10% off'],
                [
                  ['Price', '1,000', '900'],
                  [
                    'Profit on each',
                    cell('300', { mark: 1 }),
                    cell('200', { mark: 2, red: true }),
                  ],
                  ['You must sell', '100', cell('150', { mark: 3, red: true })],
                ],
              ),
            ],
          ),
        },
        {
          title: 'Better than a discount',
          points: [
            '**Get something back:** “I can do 5% if you pay today”, or “if you take twenty”.',
            '**Add, don’t cut:** free delivery that costs you 40 can be worth more to them than 100 off.',
            'Costs going up? **Raise prices a little and early.** If the cost goes from 700 to 770 and you do nothing, **23% of your profit goes.**',
          ],
          picture: scene(
            'A customer asks for a discount. Kwame offers one in exchange for payment today.',
            [
              talk(
                them('Customer', 'Your last price? Give me 10% off.'),
                us('Kwame', 'If you pay today, I can do 5%.', 1),
                them('Customer', 'And delivery?'),
                us(
                  'Kwame',
                  'Keep the full price, and I’ll deliver it free this afternoon.',
                  2,
                ),
              ),
              facts(['Cost went from 700 to 770', 'Profit 300, now 230', 3]),
            ],
          ),
        },
      ],
      never: [
        'Give a discount before anyone has asked.',
        'Sell below cost without deciding to, and why.',
        'Set prices only by copying the shop next door. You don’t know their costs.',
      ],
      trouble: [
        [
          'Customers always ask for “last price”',
          'Decide it in advance: the lowest you’ll go, and what you want in return. Then you’re calm.',
        ],
        [
          'A competitor is cheaper',
          'Ask what customers get for it. Compete on speed, trust or service before price.',
        ],
        [
          'You fear raising prices',
          'Raise a few things first, where people compare least. Tell regulars before, not after.',
        ],
      ],
      rules: [
        'Staff can give up to {staff|Discount staff can give|5%} off. More than that needs {who|Who approves more|the manager}.',
      ],
      remember: {
        rule: 'Cost ÷ (1 − margin). Then ask for something.',
        turn: 'Take one product. Work out its margin, then what’s left after 10% off.',
      },
      questions: [
        {
          ask: 'Something costs 600 and sells for 1,000. What’s the margin?',
          options: ['40%', '67%', '60%'],
          why: 'The profit is 400. Margin compares it with the price: 400 ÷ 1,000 = 40%. 67% is the mark-up.',
          hint: 'Margin compares with the price, not the cost.',
        },
        {
          ask: 'Your margin is 30%. You give 10% off everything. How many more must you sell to earn the same?',
          options: ['Half as many again', '10% more', 'The same number'],
          why: 'Each sale now earns 20 instead of 30, so you need 1.5 times as many.',
          hint: 'How much profit is left on each one?',
        },
        {
          ask: 'A customer wants 10% off. What’s the best first answer?',
          options: ['“If you can pay today, I can do 5%.”', '“Okay.”', '“No.”'],
          why: 'You keep more of the profit, and get something in return: your money today.',
          hint: 'What do you get back?',
        },
      ],
    },
    // ----------------------------------------------------------------- MB-06
    {
      code: 'MB-06',
      title: 'How much do we need to sell?',
      when: 'Setting targets, or thinking of doing something new',
      aim: 'Work out the sales that cover your costs, turn it into a daily number, and use the same sum to test an idea.',
      facts: [
        ['Who', 'Managers and supervisors'],
        ['Where', 'Targets, new ideas, opening hours'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Your break-even number'],
      ],
      slides: [
        {
          title: 'The break-even sum',
          points: [
            '**Break-even** is the sales that exactly cover your costs. Below it, you lose money. Above it, you earn.',
            'The sum: **expenses ÷ margin.** For Sunrise: 2,400,000 ÷ 30% = **8,000,000 a month.**',
            'June’s sales were 10,000,000, so Sunrise was **2,000,000 above it.** 30% of that is its 600,000 profit.',
          ],
          picture: paper(
            'Expenses of 2.4 million divided by a 30 percent margin gives break-even sales of 8 million',
            [
              head('Sunrise Stores'),
              lines(
                ['Expenses', '2,400,000'],
                ['÷ margin', '30%'],
                ['Break-even', '8,000,000', { strong: true, mark: 2 }],
              ),
              bars(
                'June sales',
                [
                  ['Covers costs', 80, '8,000,000'],
                  ['Earns profit', 20, '2,000,000'],
                ],
                3,
              ),
              note('Not a target. The least you can live with.', 'amber', 1),
            ],
          ),
        },
        {
          title: 'Make it a daily number',
          points: [
            'A month is too far away to feel. **Divide by the days you open**: 8,000,000 ÷ 25 = **320,000 a day.**',
            'Now the team knows **by lunchtime** whether it’s a good day.',
            'Days aren’t equal. If Saturday is worth two weekdays, **set its number higher.**',
          ],
          picture: paper(
            'A daily board: 320,000 to break even, 400,000 to reach June’s figure, and 260,000 so far at 2 pm',
            [
              head('Today', { tag: tag('Tuesday', 'grey') }),
              stats(
                ['Break-even', '320,000', 'a day', 1],
                ['June’s pace', '400,000', 'a day'],
                ['So far', '260,000', 'at 2 pm', 2],
              ),
              facts(['Saturday’s number', '550,000', 3]),
            ],
          ),
        },
        {
          title: 'Test an idea with it',
          points: [
            '**“Shall we open on Sundays?”** Extra cost: staff 60,000 and power 30,000. That’s **90,000 a Sunday.**',
            '90,000 ÷ 30% = **300,000.** If Sundays won’t bring 300,000 of new sales, it loses money.',
            '**New sales**, not ones that moved from Saturday. Try it for four weeks, and count.',
          ],
          picture: scene(
            'Lindiwe tests the idea of opening on Sundays with the break-even sum',
            [
              talk(
                them('Owner', 'Let’s open on Sundays.'),
                us(
                  'Lindiwe',
                  'It costs 90,000 a Sunday, so we need 300,000 in sales.',
                  2,
                ),
                them('Owner', 'We’d easily do that.'),
                us(
                  'Lindiwe',
                  'As long as they aren’t Saturday’s customers. Shall we try four?',
                  3,
                ),
              ),
              lines(['Staff 60,000 + power 30,000', '90,000', { mark: 1 }]),
            ],
          ),
        },
      ],
      never: [
        'Set a sales target without knowing the break-even behind it.',
        'Count sales that only moved from another day as new.',
        'Keep a new idea going because you’re proud of it. Look at the number.',
      ],
      trouble: [
        [
          'You sell many things at different margins',
          'Use your overall margin: gross profit ÷ sales. It’s close enough to steer by.',
        ],
        [
          'You’re below break-even',
          'There are three ways up: sell more, earn more on each sale, or cut a fixed cost. Work out which moves it most.',
        ],
        [
          'The team feels pressured by a daily number',
          'Share it as information, and celebrate good days. Don’t use it to blame quiet ones.',
        ],
      ],
      rules: [
        'Our daily break-even is {number|Your daily break-even|320,000}.',
      ],
      remember: {
        rule: 'Expenses ÷ margin = the least you must sell.',
        turn: 'Work out break-even for your branch, then per day. Ask finance for the two numbers you need.',
      },
      questions: [
        {
          ask: 'Expenses are 1,500,000 a month and the margin is 25%. What’s break-even?',
          options: ['6,000,000', '375,000', '1,875,000'],
          why: '1,500,000 ÷ 0.25 = 6,000,000. Each 100 of sales gives only 25 towards the costs.',
          hint: 'Divide, don’t multiply.',
        },
        {
          ask: 'Late opening costs 45,000 a night more. Your margin is 30%. How much must it bring in?',
          options: [
            '150,000 of new sales',
            '45,000 of new sales',
            '13,500 of new sales',
          ],
          why: '45,000 ÷ 0.30 = 150,000. Taking 45,000 in sales would earn only 13,500.',
          hint: 'How much of each sale do you keep?',
        },
      ],
    },
    // ----------------------------------------------------------------- MB-07
    {
      code: 'MB-07',
      title: 'Build a budget, and follow it',
      when: 'Before the year starts, and ten minutes every month',
      aim: 'Build a budget from facts instead of hope, compare it with what happened, and act on the gaps that matter.',
      facts: [
        ['Who', 'Managers with a budget'],
        ['Where', 'A simple sheet'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'Budget, actual, difference, why'],
      ],
      slides: [
        {
          title: 'Build it from what you know',
          points: [
            'Start from **last year, month by month.** December and January are never the same.',
            'Add **what you already know**: the rent rise in April, the new hire, school holidays, Ramadan, Christmas.',
            'Add **price rises** to things you buy often, and keep **a little for surprises**, say 5%.',
            'Write down **what you assumed.** In June you’ll want to know why you chose that number.',
          ],
          picture: paper(
            'A budget line for rent and one for power, built from last year with reasons written beside them',
            [
              head('Budget, next year'),
              table(
                ['', 'Last year', 'Budget', 'Because'],
                [
                  [
                    cell('Rent', { mark: 2 }),
                    '5,400,000',
                    '6,000,000',
                    'Rises in April',
                  ],
                  [
                    cell('Power', { mark: 3 }),
                    '3,700,000',
                    '4,200,000',
                    'Fuel up about 13%',
                  ],
                  [
                    cell('December staff', { mark: 1 }),
                    '1,500,000',
                    '1,600,000',
                    'Same team as last year',
                  ],
                ],
                [2, 2, 2, 3],
              ),
              note('Reasons written down.', 'green', 4),
            ],
          ),
        },
        {
          title: 'Ten minutes a month',
          points: [
            'Put three numbers side by side: **budget, actual, difference.**',
            'Look only at **the big gaps**: say, more than 10%, or more than an amount you’ve agreed.',
            'A gap in **your favour** is worth a look too. Did a bill not arrive? Did we skip some maintenance?',
          ],
          picture: paper(
            'June’s budget against actual, with fuel 34 percent over and maintenance suspiciously under',
            [
              head('June'),
              table(
                ['', 'Budget', 'Actual', 'Difference'],
                [
                  [
                    cell('Staff', { mark: 1 }),
                    '1,200,000',
                    '1,210,000',
                    tagCell('OK', 'green'),
                  ],
                  ['Fuel', '350,000', '470,000', tagCell('+120,000', 'red', 2)],
                  [
                    'Maintenance',
                    '80,000',
                    '0',
                    tagCell('−80,000', 'amber', 3),
                  ],
                ],
                [2, 2, 2, 2],
              ),
            ],
          ),
        },
        {
          title: 'Ask why: price, use, timing or mistake',
          points: [
            '**Price:** fuel went from 1,000 to 1,250 a litre. That’s **94,000** of the gap.',
            '**Use:** you burned 376 litres instead of 350. That’s the other **26,000.**',
            '**Timing:** a bill came early or late. It’ll even out.',
            '**Mistake:** it was put in the wrong place, or paid twice. Find it.',
          ],
          tip: 'You can’t change the price of fuel. You can change the 26 litres. Spend your effort there.',
          picture: paper(
            'The 120,000 extra fuel cost split into 94,000 of price and 26,000 of extra use',
            [
              head('Fuel: 120,000 over'),
              lines(
                ['Budget: 350 litres × 1,000', '350,000'],
                ['Actual: 376 litres × 1,250', '470,000'],
                ['Price: 376 × 250', '94,000', { mark: 1 }],
                ['Use: 26 × 1,000', '26,000', { mark: 2 }],
                ['Timing', 'None', { mark: 3 }],
                ['Mistake', 'None', { mark: 4 }],
              ),
            ],
          ),
        },
        {
          title: 'Then do something',
          points: [
            'For each big gap, write **one action, one name, one date.**',
            'If the year has changed, **update what you now expect.** Keep the old budget beside it, so everyone can see the change.',
            '**Tell your boss early.** “We’ll be 700,000 over on fuel by December. Here’s what I’m doing” is a good message in June, and a bad one in December.',
          ],
          picture: scene(
            'Zanele tells her manager in June that fuel will be over budget, with a plan',
            [
              talk(
                us(
                  'Zanele',
                  'Fuel will be about 700,000 over by December. Most of it is price.',
                  3,
                ),
                us(
                  'Zanele',
                  'Joseph starts the generator later from Monday.',
                  1,
                ),
                them(
                  'Manager',
                  'Good that you said so now. What will the year look like?',
                ),
                us('Zanele', 'I’ve put the new figure next to the old one.', 2),
              ),
            ],
          ),
        },
      ],
      never: [
        'Spend what’s left in December just so you won’t lose it.',
        'Change the budget quietly to match what you spent.',
        'Explain every small gap. Work on the big three.',
      ],
      trouble: [
        [
          'You’ve no figures from last year',
          'Use the last three months, and what you know is coming. Next year you’ll have better ones.',
        ],
        [
          'Prices change every week',
          'Look at the budget every month, and write the price you assumed beside each line.',
        ],
        [
          'Your budget was cut',
          'Say what will stop or slow down, in plain words. Don’t promise the same for less.',
        ],
      ],
      rules: [
        'Tell {who|Who you tell about a big gap|your head of department} when a line is more than {gap|The gap worth reporting|10%} over.',
      ],
      remember: {
        rule: 'Price, use, timing or mistake?',
        turn: 'Take your biggest cost last month. Was it over? Which of the four reasons was it?',
      },
      questions: [
        {
          ask: 'Fuel is 120,000 over budget. The price rose, and you also used more. Where can you act?',
          options: [
            'On how much you use',
            'On the price per litre',
            'On neither',
          ],
          why: 'You don’t set the price of fuel. How long the generator runs is up to you.',
          hint: 'Which one is in your hands?',
        },
        {
          ask: 'Maintenance shows nothing spent this month. What do you do?',
          options: [
            'Check whether the work was skipped or the bill is late',
            'Celebrate the saving',
            'Spend it on something else',
          ],
          why: 'Skipped maintenance comes back as a breakdown, and a late bill still has to be paid.',
          hint: 'Why might there be no bill?',
        },
        {
          ask: 'In June you can see you’ll be over budget by December. When do you say so?',
          options: [
            'Now, with your plan',
            'In December, when it’s certain',
            'Only if someone asks',
          ],
          why: 'Early news can still be fixed. Late news can only be explained.',
          hint: 'When is there still time to change it?',
        },
      ],
    },
    // ----------------------------------------------------------------- MB-08
    {
      code: 'MB-08',
      title: 'Make the case for spending',
      when: 'You need money for equipment, people or repairs',
      aim: 'Turn “we need a new one” into a one-page case with the full cost, the return and the risk.',
      facts: [
        ['Who', 'Managers and supervisors'],
        ['Where', 'One page, or five minutes with your boss'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A one-page case'],
      ],
      slides: [
        {
          title: 'Start with the problem',
          points: [
            'Say **what it’s costing now**, in numbers: “We spend 300,000 a month on fuel for the cold room.”',
            'Not **what you want**: “We need solar.” That’s an answer. They haven’t heard the question yet.',
            'Always include **doing nothing** as a choice, and what it costs. It’s never free.',
          ],
          picture: scene(
            'Two ways to ask for solar panels: by naming the thing, and by naming the cost',
            [
              split(
                [
                  wrong('The thing', [
                    talk(us('Emeka', 'We need solar, everybody has it.', 2)),
                  ]),
                ],
                [
                  right('The problem', [
                    talk(
                      us(
                        'Emeka',
                        'The cold room burns 300,000 of fuel a month.',
                        1,
                      ),
                    ),
                  ]),
                ],
              ),
              facts(['Do nothing for a year', '3,600,000 of fuel', 3]),
            ],
          ),
        },
        {
          title: 'Payback: when is it paid for?',
          points: [
            'Count **everything**: the panels at 3,600,000 and fitting at 240,000. **3,840,000.**',
            'Count the **real saving**: 300,000 of fuel, less 20,000 a month for upkeep. **280,000.**',
            '3,840,000 ÷ 280,000 = **about 14 months.** After that, it’s earning.',
          ],
          picture: paper(
            'The payback sum: 3.84 million divided by 280,000 a month is about 14 months',
            [
              head('Solar for the cold room'),
              lines(
                ['Panels and battery', '3,600,000'],
                ['Fitting', '240,000'],
                ['Full cost', '3,840,000', { strong: true, mark: 1 }],
                ['Saves each month, after upkeep', '280,000', { mark: 2 }],
                ['Paid back in', 'About 14 months', { strong: true, mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Say what could go wrong',
          points: [
            'Name the **biggest risk** yourself, and what you’d do: “If it breaks, the generator stays as backup.”',
            'Try the sum with a **worse number.** If it saves only 200,000 a month, it’s still paid back in **19 months.**',
            'Get **three quotes**, and compare the guarantee, not only the price.',
          ],
          picture: paper(
            'The case tested with a worse saving, a named risk and three quotes',
            [
              head('What if I’m wrong?'),
              table(
                ['Saves a month', 'Paid back in'],
                [
                  ['280,000', '14 months'],
                  [cell('200,000', { mark: 2 }), '19 months'],
                ],
              ),
              lines(['Breaks down', 'Generator stays as backup', { mark: 1 }]),
              table(
                ['Quote', 'Price', 'Guarantee'],
                [
                  [cell('A', { mark: 3 }), '3,600,000', '5 years'],
                  ['B', '3,350,000', '1 year'],
                  ['C', '3,900,000', '5 years'],
                ],
              ),
            ],
          ),
        },
        {
          title: 'One page, one ask',
          points: [
            '**Problem, choices, cost, payback, risk, ask.** One page. Two minutes to read.',
            'Finish with **exactly what you want**: “Please approve 3,840,000 by Friday, so the price holds.”',
            'If it’s no, ask **“What would make it a yes?”**',
            'After it’s bought, **check the saving after three months** and report it. Next time, they’ll believe you sooner.',
          ],
          picture: paper(
            'A one-page case with problem, choices, cost, payback, risk and the ask',
            [
              head('Solar for the cold room', {
                tag: tag('One page', 'green', 1),
              }),
              facts(
                ['Problem', '300,000 of fuel a month'],
                ['Choices', 'Nothing, repair, solar'],
                ['Cost', '3,840,000, all in'],
                ['Payback', '14 months, 19 at worst'],
                ['Risk', 'Breakdown. Generator stays'],
                ['Ask', 'Approve by Friday', 2],
              ),
              chat(
                ['them', 'Not this quarter.'],
                ['us', 'What would make it a yes?'],
              ),
              note('Three months later: saving 291,000 a month.', 'blue', 4),
              note('“If the deposit is under a million.”', 'grey', 3),
            ],
          ),
        },
      ],
      never: [
        'Leave out a cost and hope nobody notices.',
        'Say “it will pay for itself” without the number of months.',
        'Buy first and ask afterwards.',
      ],
      trouble: [
        [
          'The benefit isn’t money',
          'Say it plainly: safer, faster, fewer complaints. Then count what you can, like hours or accidents.',
        ],
        [
          'You don’t know the saving',
          'Try it small for a month: one lamp, one shift, one week’s hire. Then you’ll have a real number.',
        ],
        [
          'They always say no',
          'Bring a smaller first step, and ask what matters most to them this year. Start from there.',
        ],
      ],
      rules: [
        'Spending above {amount|When a written case is needed|500,000} needs a one-page case to {who|Who decides|the managing director}.',
      ],
      remember: {
        rule: 'Problem, cost, payback, risk, ask.',
        turn: 'Pick something your team keeps asking for. Work out its payback in months.',
      },
      questions: [
        {
          ask: 'A machine costs 1,200,000 all in and saves 100,000 a month. When is it paid back?',
          options: ['In 12 months', 'In 10 months', 'In 120 months'],
          why: '1,200,000 ÷ 100,000 = 12. After a year, the saving is yours.',
          hint: 'Cost divided by the monthly saving.',
        },
        {
          ask: 'Which opening is strongest?',
          options: [
            '“The cold room burns 300,000 of fuel a month.”',
            '“We really need solar.”',
            '“Our competitor has solar.”',
          ],
          why: 'It names a problem in numbers. Now they want to hear the answer.',
          hint: 'Which one makes the listener ask “what can we do?”',
        },
        {
          ask: 'Your boss says no. What’s the most useful reply?',
          options: [
            '“What would make it a yes?”',
            '“Fine, but don’t blame me.”',
            '“I’ll ask someone else.”',
          ],
          why: 'It tells you what to change: the price, the timing or the proof.',
          hint: 'Which one gives you something to work with?',
        },
      ],
    },
  ],
};
