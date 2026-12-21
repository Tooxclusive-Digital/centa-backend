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
  split,
  stats,
  table,
  tagCell,
  talk,
  them,
  us,
  wrong,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/**
 * Written by Centa for HR, payroll and business owners. The law, as in
 * force on 1 January 2026:
 * - Nigeria Tax Act 2025: PAYE bands 0% to ₦800,000, 15% to ₦3m, 18% to
 *   ₦12m, 21% to ₦25m, 23% to ₦50m, 25% above; pension and NHF deducted
 *   before tax; the old consolidated relief allowance replaced by the 0%
 *   band and rent relief (20% of rent, up to ₦500,000).
 * - Nigeria Tax Administration Act 2025: PAYE paid to the state tax
 *   authority monthly (by the 10th of the next month, as states enforce
 *   it); employers’ annual returns by 31 January (s.14).
 * - Pension Reform Act 2014: employers with three or more staff; 8% from
 *   the employee and 10% from the employer, of basic, housing and
 *   transport (s.4); paid in within 7 working days of salaries, with a
 *   penalty of at least 2% a month for late payment (s.11); group life
 *   insurance of at least three times annual total emolument (s.4(5)).
 * - Employee’s Compensation Act 2010: 1% of total monthly payroll to the
 *   NSITF, paid by the employer alone.
 * - Industrial Training Fund (Amendment) Act 2011: 1% of annual payroll,
 *   by 1 April, for employers with five or more staff or ₦50m turnover.
 * - National Housing Fund Act: 2.5% of basic; whether private employers
 *   must deduct it has been disputed since 2023, so it’s “where it
 *   applies”.
 * - Labour Act, s.5: no fines; deductions no more than a third of a
 *   month’s wages; overpayments recovered only for the last three months.
 * - National Minimum Wage (Amendment) Act 2024: ₦70,000 a month.
 */
export const payrollCompliance: CourseSource = {
  slug: 'payroll-compliance',
  title: 'Payroll Compliance for HR',
  category: 'Compliance',
  summary:
    'What every employer must pay, deduct and file, and when: the payroll calendar, gross pay, PAYE under the 2026 tax law, pension, NSITF, ITF and NHF, lawful deductions, running payroll safely, and records and leavers.',
  audience: 'HR, payroll staff, finance and business owners',
  suggestedRoles: ['hr', 'payroll', 'finance', 'accountant', 'owner', 'admin'],
  colour: 'indigo',
  addedOn: '2026-12-21',
  sample: 'PY-01',
  lessons: [
    // ----------------------------------------------------------------- PY-01
    {
      code: 'PY-01',
      title: 'Your payroll calendar',
      when: 'Every month, and once a year',
      aim: 'Know every payment and filing an employer owes, who it goes to, and the deadline.',
      facts: [
        ['Who', 'HR and payroll'],
        ['Where', 'Your monthly checklist'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Every deadline on one page'],
      ],
      slides: [
        {
          title: 'Every month',
          points: [
            '**Salaries**, on the pay day in the contract.',
            '**PAYE** to the state tax authority, by the **10th** of the next month.',
            '**Pension** to each employee’s PFA, within **7 working days** of paying salaries.',
            '**NSITF**: **1%** of total monthly payroll.',
            '**NHF**, where it applies, to the Federal Mortgage Bank of Nigeria.',
          ],
          picture: paper(
            'The monthly calendar: salaries, PAYE by the 10th, pension within 7 working days, NSITF 1% and NHF',
            [
              head('Every month'),
              table(
                ['What', 'To', 'By'],
                [
                  [
                    cell('Salaries', { mark: 1 }),
                    cell('Staff'),
                    cell('Pay day'),
                  ],
                  [
                    cell('PAYE', { mark: 2 }),
                    cell('State tax authority'),
                    cell('10th, next month'),
                  ],
                  [
                    cell('Pension', { mark: 3 }),
                    cell('Each PFA'),
                    cell('7 working days'),
                  ],
                  [cell('NSITF', { mark: 4 }), cell('NSITF'), cell('Monthly')],
                  [
                    cell('NHF', { mark: 5 }),
                    cell('FMBN'),
                    cell('Where it applies'),
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'Every year',
          points: [
            '**PAYE annual return** of every employee’s pay and tax, by **31 January** (Nigeria Tax Administration Act 2025, s.14).',
            '**ITF**: **1%** of annual payroll, by **1 April**, if you have five or more staff or ₦50 million turnover.',
            '**Group life insurance** renewed for every employee (Pension Reform Act 2014, s.4(5)).',
          ],
          picture: paper(
            'The yearly calendar: PAYE annual return by 31 January, ITF by 1 April, group life insurance renewal',
            [
              head('Every year'),
              table(
                ['What', 'By'],
                [
                  [cell('PAYE annual return', { mark: 1 }), cell('31 January')],
                  [
                    cell('ITF, 1% of annual payroll', { mark: 2 }),
                    cell('1 April'),
                  ],
                  [
                    cell('Group life insurance', { mark: 3 }),
                    cell('On renewal'),
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'Why deadlines matter',
          points: [
            'Late pension costs at least **2% of the unpaid amount for every month** it’s late, on top of what’s owed (s.11).',
            'Late or missed PAYE brings **penalties and interest** from the state tax authority.',
            'Missed payments also hurt staff: no pension growth, no cover if they’re hurt or die.',
          ],
          careful:
            'Money deducted from staff for tax or pension is theirs, held in trust. Using it for anything else is serious, and can be a crime.',
          picture: paper(
            'What late payment costs: at least 2% a month on late pension, PAYE penalties and interest, and harm to staff',
            [
              head('Late costs'),
              stats(
                ['Pension late 3 months', '≥ 6%', 'of the unpaid amount', 1],
                ['PAYE late', 'Penalty + interest', undefined, 2],
              ),
              note('Deductions are staff’s money, held in trust.', 'red', 3),
            ],
          ),
        },
      ],
      never: [
        'Use money deducted for tax or pension to pay other bills.',
        'Wait for a reminder from the tax authority or PFA.',
      ],
      trouble: [
        [
          'You’ve missed a deadline',
          'Pay as soon as you can. Penalties grow every month it’s late.',
        ],
        [
          'Cash is short this month',
          'Tell the owner early. Statutory payments come before most other bills.',
        ],
      ],
      rules: [
        'Payroll is run by {who|Who runs payroll|HR}, approved by {approver|Who approves payroll|the managing director}, and paid by {payday|Pay day|the last working day of the month}.',
      ],
      remember: {
        rule: 'Deducted is owed. Pay it on time.',
        turn: 'Put every monthly and yearly deadline from this lesson in your calendar today, with a reminder two days before.',
      },
      questions: [
        {
          ask: 'You paid salaries on 28 November. By when must the pension be paid in?',
          options: [
            'Within 7 working days of 28 November',
            'By the end of December',
            'By 31 January',
          ],
          why: 'The Pension Reform Act 2014 (s.11) gives 7 working days from paying salaries.',
          hint: 'It’s counted from pay day.',
        },
        {
          ask: 'When is the PAYE annual return due?',
          options: ['31 January', '1 April', '31 December'],
          why: 'The Nigeria Tax Administration Act 2025, s.14, sets 31 January for employers’ annual returns.',
          hint: 'Early in the new year.',
        },
      ],
    },
    // ----------------------------------------------------------------- PY-02
    {
      code: 'PY-02',
      title: 'Get gross pay right',
      when: 'Before every payroll run',
      aim: 'Pay everyone what their contract says, at least the minimum wage, including starters, leavers and changes.',
      facts: [
        ['Who', 'Payroll'],
        ['Where', 'Contracts and Centa HR'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Gross pay you can trust'],
      ],
      slides: [
        {
          title: 'Start from the contract',
          points: [
            'Gross pay comes from the **contract**: basic, housing, transport and other allowances.',
            'Nobody full-time earns less than **₦70,000 a month** (National Minimum Wage (Amendment) Act 2024).',
            'Any change, like a pay rise or promotion, needs **written approval** before it goes into payroll.',
          ],
          picture: paper(
            'Gross pay from the contract: basic, housing, transport and other allowances, adding to ₦400,000',
            [
              head('Salary details: Amaka Obi'),
              lines(
                ['Basic', '₦200,000', { mark: 1 }],
                ['Housing', '₦100,000', { mark: 1 }],
                ['Transport', '₦60,000', { mark: 1 }],
                ['Other allowances', '₦40,000'],
                ['Monthly gross', '₦400,000', { strong: true }],
              ),
              note('At least ₦70,000 for everyone full-time.', 'blue', 2),
              note('Changes need written approval.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'Starters and leavers',
          points: [
            'Someone joining or leaving mid-month is paid for the **days they worked**.',
            'Use the **same method** every time, such as monthly pay ÷ working days in the month × days worked.',
            'Write the method down in your payroll policy, so everyone is treated alike.',
          ],
          picture: paper(
            'Part-month pay: ₦100,000 a month, 20 working days, 10 worked, so ₦50,000',
            [
              head('Part month: Chidi, started 18 January'),
              lines(
                ['Monthly pay', '₦100,000'],
                ['Working days in January', '20'],
                ['Days worked', '10', { mark: 1 }],
                [
                  'Pay',
                  '₦100,000 ÷ 20 × 10 = ₦50,000',
                  { strong: true, mark: 2 },
                ],
              ),
              note('Same method for everyone, written down.', 'grey', 3),
            ],
          ),
        },
        {
          title: 'Overtime, bonuses and allowances',
          points: [
            'Pay **overtime** at the rate in the contract or policy, from approved timesheets.',
            '**Bonuses and commission** go in only when approved in writing, with how they were worked out.',
            'Most cash allowances are **taxable**. Put them through payroll, not as cash in an envelope.',
          ],
          picture: paper(
            'Extras for January: approved overtime from the timesheet, an approved bonus, both through payroll',
            [
              head('January extras'),
              table(
                ['Item', 'Source', 'Status'],
                [
                  [
                    cell('Overtime, 6 hours', { mark: 1 }),
                    cell('Timesheet'),
                    tagCell('Approved', 'green'),
                  ],
                  [
                    cell('Sales bonus', { mark: 2 }),
                    cell('Area manager'),
                    tagCell('Approved', 'green'),
                  ],
                  [
                    cell('Cash allowance', { mark: 3 }),
                    cell('Envelope'),
                    tagCell('Not allowed', 'red'),
                  ],
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Pay anyone full-time less than the national minimum wage.',
        'Put a pay change into payroll on someone’s word alone.',
      ],
      trouble: [
        [
          'Someone says their pay is wrong',
          'Check the contract and the last approved change, and reply in writing.',
        ],
        [
          'A manager wants to pay a bonus in cash',
          'Explain it must go through payroll, taxed like any other pay.',
        ],
      ],
      rules: [
        'Part-month pay is worked out as {method|Our part-month method|monthly pay ÷ working days × days worked}.',
      ],
      remember: {
        rule: 'Contract in. Approved changes only.',
        turn: 'Check this month’s new starters and leavers. Are their part-month payments worked out the same way?',
      },
      questions: [
        {
          ask: 'Chidi earns ₦100,000 a month and works 10 of 20 working days. With pay ÷ working days × days worked, what’s his pay?',
          options: ['₦50,000', '₦100,000', '₦33,333'],
          why: '₦100,000 ÷ 20 × 10 = ₦50,000. Use the same method for everyone.',
          hint: 'Divide by the working days, then multiply by days worked.',
        },
        {
          ask: 'A manager asks you to give a cashier a ₦20,000 allowance in cash, outside payroll. What do you do?',
          options: [
            'Put it through payroll, so it’s taxed properly',
            'Pay it from petty cash',
            'Pay it and record it next month',
          ],
          why: 'Cash allowances are usually taxable pay. Paying outside payroll avoids PAYE and causes problems later.',
          hint: 'Is an allowance pay?',
        },
      ],
    },
    // ----------------------------------------------------------------- PY-03
    {
      code: 'PY-03',
      title: 'PAYE under the 2026 tax law',
      when: 'Every month',
      aim: 'Work out PAYE under the Nigeria Tax Act 2025, and pay and file it on time.',
      facts: [
        ['Who', 'Payroll'],
        ['Where', 'Every payslip'],
        ['Takes', '8 minutes'],
        ['You’ll leave with', 'PAYE worked out right'],
      ],
      slides: [
        {
          title: 'The 2026 bands',
          points: [
            'Since **1 January 2026**, PAYE follows the **Nigeria Tax Act 2025**.',
            'The first **₦800,000** of taxable income a year is taxed at **0%**.',
            'Then **15%, 18%, 21%, 23%** and **25%** above ₦50 million.',
            'The old consolidated relief allowance is gone.',
          ],
          picture: paper(
            'The 2026 annual tax bands: 0% to ₦800,000, then 15%, 18%, 21%, 23% and 25%',
            [
              head('Annual taxable income'),
              table(
                ['Band', 'Rate'],
                [
                  [cell('First ₦800,000', { mark: 2 }), cell('0%')],
                  [cell('₦800,000 – ₦3m', { mark: 3 }), cell('15%')],
                  [cell('₦3m – ₦12m'), cell('18%')],
                  [cell('₦12m – ₦25m'), cell('21%')],
                  [cell('₦25m – ₦50m'), cell('23%')],
                  [cell('Above ₦50m'), cell('25%')],
                ],
              ),
              note('Nigeria Tax Act 2025, from 1 January 2026.', 'grey', 1),
            ],
          ),
        },
        {
          title: 'What comes off first',
          points: [
            '**Pension** (the employee’s share) and **NHF** come off before tax.',
            '**Rent relief**: 20% of rent paid, up to **₦500,000** a year, for staff who show what they pay. Agree with your tax adviser how you’ll apply it.',
            'What’s left is **taxable income**.',
          ],
          picture: paper(
            'From gross to taxable: ₦4.8m gross, less pension and NHF, gives ₦4,394,400 taxable',
            [
              head('Amaka: a year'),
              lines(
                ['Gross pay', '₦4,800,000'],
                ['Less pension (8%)', '– ₦345,600', { mark: 1 }],
                ['Less NHF', '– ₦60,000', { mark: 1 }],
                ['Less rent relief', 'None declared', { mark: 2 }],
                ['Taxable income', '₦4,394,400', { strong: true, mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'A worked example',
          points: [
            '₦800,000 at 0% = **₦0**.',
            'The next ₦2,200,000 at 15% = **₦330,000**.',
            'The remaining ₦1,394,400 at 18% = **₦250,992**.',
            'Total **₦580,992** a year, or **₦48,416** a month.',
          ],
          picture: paper(
            'Tax on ₦4,394,400: ₦0, then ₦330,000, then ₦250,992, total ₦580,992 a year or ₦48,416 a month',
            [
              head('Amaka’s PAYE'),
              table(
                ['Band', 'Amount', 'Tax'],
                [
                  [cell('0%'), cell('₦800,000'), cell('₦0', { mark: 1 })],
                  [
                    cell('15%'),
                    cell('₦2,200,000'),
                    cell('₦330,000', { mark: 2 }),
                  ],
                  [
                    cell('18%'),
                    cell('₦1,394,400'),
                    cell('₦250,992', { mark: 3 }),
                  ],
                ],
              ),
              stats(
                ['A year', '₦580,992', undefined, 4],
                ['A month', '₦48,416', undefined, 4],
              ),
            ],
          ),
        },
        {
          title: 'Pay and file it',
          points: [
            'Pay PAYE to the **state tax authority** for each employee, by the **10th** of the next month.',
            'Keep the **receipts**, and match them to payroll each month.',
            'File the **annual return** by **31 January** (s.14). Staff still file their own returns too.',
          ],
          picture: paper(
            'PAYE: paid by the 10th, receipts matched to payroll, annual return by 31 January',
            [
              head('PAYE: January'),
              checks(
                ['Paid to the state tax authority, 8 February', true, 1],
                ['Receipt matched to payroll', true, 2],
                ['Annual return 2026 filed, 28 January', true, 3],
              ),
            ],
          ),
        },
      ],
      never: [
        'Use the old consolidated relief allowance for 2026 pay.',
        'Deduct PAYE and not pay it over.',
      ],
      trouble: [
        [
          'An employee works in a different state',
          'Ask your tax adviser which state’s authority their PAYE goes to.',
        ],
        [
          'Your payroll still uses the old rules',
          'Update it now, and work out what was over- or under-deducted since January.',
        ],
      ],
      rules: [
        'Our tax adviser for PAYE questions is {adviser|Tax adviser|Adeyemi & Co., 0803 000 0000}.',
      ],
      remember: {
        rule: 'New bands since January 2026.',
        turn: 'Check one payslip from this month against the 2026 bands, using the worked example.',
      },
      questions: [
        {
          ask: 'Under the Nigeria Tax Act 2025, how is the first ₦800,000 of taxable income a year taxed?',
          options: ['At 0%', 'At 7%', 'At 15%'],
          why: 'The first ₦800,000 of taxable income is in the 0% band from 1 January 2026.',
          hint: 'It’s the tax-free band.',
        },
        {
          ask: 'Which comes off before PAYE is worked out?',
          options: [
            'The employee’s pension and NHF',
            'The employer’s pension share',
            'NSITF',
          ],
          why: 'The employee’s pension and NHF contributions are deducted before tax. The employer’s costs aren’t part of the employee’s pay.',
          hint: 'Whose contributions are they?',
        },
        {
          ask: 'Amaka’s taxable income is ₦4,394,400 a year. Roughly what’s her monthly PAYE?',
          options: ['₦48,416', '₦36,620', '₦65,916'],
          why: '₦0 + ₦330,000 + ₦250,992 = ₦580,992 a year, which is ₦48,416 a month.',
          hint: 'Work through the bands, then divide by 12.',
        },
      ],
    },
    // ----------------------------------------------------------------- PY-04
    {
      code: 'PY-04',
      title: 'Pension',
      when: 'Every month',
      aim: 'Deduct and pay pension correctly and on time, and keep the group life cover the law requires.',
      facts: [
        ['Who', 'Payroll and HR'],
        ['Where', 'Payroll and each employee’s PFA'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Pension done properly'],
      ],
      slides: [
        {
          title: 'Who and how much',
          points: [
            'Employers with **three or more** staff must run the contributory pension scheme (Pension Reform Act 2014).',
            'At least **8%** from the employee and **10%** from the employer (s.4).',
            'Both are worked out on **basic, housing and transport**, at least.',
          ],
          picture: paper(
            'Pension on ₦360,000 of basic, housing and transport: ₦28,800 from the employee, ₦36,000 from the employer',
            [
              head('Amaka: pension'),
              lines(
                ['Basic + housing + transport', '₦360,000', { mark: 3 }],
                ['Employee, 8%', '₦28,800', { mark: 2 }],
                ['Employer, 10%', '₦36,000', { mark: 2 }],
                ['Total to her PFA', '₦64,800', { strong: true }],
              ),
              note('Three or more staff: the scheme applies.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'Pay it in on time',
          points: [
            'Send both shares to each employee’s **own PFA**, against their **Pension PIN**.',
            'Within **7 working days** of paying salaries (s.11).',
            'Late payment costs **at least 2%** of the unpaid amount for every month, plus what’s owed.',
          ],
          picture: paper(
            'The pension schedule: each employee’s PIN, PFA and amount, paid within 7 working days',
            [
              head('Pension schedule: January'),
              table(
                ['Employee', 'PIN', 'Amount'],
                [
                  [
                    cell('Amaka Obi'),
                    cell('PEN100…789', { mark: 1 }),
                    cell('₦64,800'),
                  ],
                  [
                    cell('Chidi Okafor'),
                    cell('PEN100…412', { mark: 1 }),
                    cell('₦16,000'),
                  ],
                ],
              ),
              note('Paid 3 February: within 7 working days.', 'green', 2),
              note('Late: at least 2% a month extra.', 'red', 3),
            ],
          ),
        },
        {
          title: 'Group life insurance',
          points: [
            'Every employer must keep a **group life insurance** policy for each employee (s.4(5)).',
            'Cover of at least **three times** their annual total emolument.',
            'Check it’s **renewed** every year, and add new starters straight away.',
          ],
          careful:
            'If an employee dies and there’s no cover, the employer can be left to pay the benefit itself.',
          picture: paper(
            'Group life cover: at least three times annual total emolument, renewed yearly, new starters added',
            [
              head('Group life insurance'),
              lines(
                ['Amaka’s annual emolument', '₦4,320,000'],
                [
                  'Minimum cover (×3)',
                  '₦12,960,000',
                  { strong: true, mark: 2 },
                ],
                ['Renewal', '1 March', { mark: 3 }],
              ),
              note('Required for every employee (s.4(5)).', 'blue', 1),
            ],
          ),
        },
      ],
      never: [
        'Deduct pension from staff and pay it in late, or not at all.',
        'Let group life cover lapse.',
      ],
      trouble: [
        [
          'An employee has no Pension PIN',
          'Help them choose a PFA and open an account. Hold their contributions only until you can pay them in.',
        ],
        [
          'An employee says their PFA shows missing months',
          'Check your schedules and receipts, and put right anything missed straight away.',
        ],
      ],
      rules: [
        'Pension is paid in by {day|When pension is paid|the 3rd working day after pay day}. Group life is with {insurer|Our group life insurer|our broker’s chosen insurer}.',
      ],
      remember: {
        rule: '8 and 10, in 7 days.',
        turn: 'Check last month’s pension was paid within 7 working days of pay day, for every employee.',
      },
      questions: [
        {
          ask: 'Basic, housing and transport come to ₦360,000. What’s the employer’s minimum pension share?',
          options: ['₦36,000', '₦28,800', '₦40,000'],
          why: 'The employer pays at least 10% of basic, housing and transport. 10% of ₦360,000 is ₦36,000.',
          hint: 'The employer’s share is 10%.',
        },
        {
          ask: 'What group life cover must each employee have?',
          options: [
            'At least three times their annual total emolument',
            'One month’s salary',
            'Whatever the insurer offers',
          ],
          why: 'The Pension Reform Act 2014, s.4(5), sets a minimum of three times annual total emolument.',
          hint: 'It’s a multiple of their yearly pay.',
        },
      ],
    },
    // ----------------------------------------------------------------- PY-05
    {
      code: 'PY-05',
      title: 'NSITF, ITF and NHF',
      when: 'Monthly and yearly',
      aim: 'Know the three other statutory payments: who pays, how much, and what they’re for.',
      facts: [
        ['Who', 'Payroll and finance'],
        ['Where', 'Monthly and yearly payments'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The other three, sorted'],
      ],
      slides: [
        {
          title: 'NSITF: injury cover',
          points: [
            '**1% of total monthly payroll**, paid to the NSITF (Employee’s Compensation Act 2010).',
            'It’s the **employer’s cost**. Never deduct it from staff.',
            'It pays compensation if staff are hurt at work or get ill from it.',
          ],
          picture: paper(
            'NSITF: 1% of ₦4,000,000 monthly payroll is ₦40,000, paid by the employer, never deducted',
            [
              head('NSITF: January'),
              lines(
                ['Total monthly payroll', '₦4,000,000'],
                ['1%', '₦40,000', { strong: true, mark: 1 }],
              ),
              note('Employer pays. Not on payslips.', 'red', 2),
              note('Covers injuries and illness from work.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'ITF: training',
          points: [
            '**1% of annual payroll**, paid to the Industrial Training Fund by **1 April** each year.',
            'For employers with **five or more staff**, or fewer with **₦50 million** or more turnover.',
            'It’s the employer’s cost. Some can be refunded if you train your staff and claim it.',
          ],
          picture: paper(
            'ITF: 1% of ₦48m annual payroll is ₦480,000, due by 1 April',
            [
              head('ITF: 2026'),
              lines(
                ['Annual payroll', '₦48,000,000'],
                ['1%', '₦480,000', { strong: true, mark: 1 }],
                ['Due', '1 April 2027', { mark: 1 }],
              ),
              note('Five or more staff, or ₦50m turnover.', 'grey', 2),
              note('Employer pays.', 'red', 3),
            ],
          ),
        },
        {
          title: 'NHF: where it applies',
          points: [
            'The National Housing Fund is **2.5% of basic** salary, paid to the Federal Mortgage Bank of Nigeria.',
            'Whether private employers **must** deduct it has been disputed since 2023. Follow your adviser’s view, and apply it the same way to everyone.',
            'Record it in Centa HR, so each payslip shows **NHF applied: Yes** or **No**.',
          ],
          picture: phone(
            'Salary details showing NHF applied: Yes, and 2.5% of ₦200,000 basic is ₦5,000',
            [
              head('Salary details', { back: 'Pay' }),
              lines(
                ['Basic', '₦200,000'],
                ['NHF, 2.5% of basic', '₦5,000', { mark: 1 }],
              ),
              lines(['NHF applied', 'Yes', { strong: true, mark: 3 }]),
              note(
                'Same rule for everyone, on your adviser’s view.',
                'amber',
                2,
              ),
            ],
          ),
        },
      ],
      never: [
        'Deduct NSITF or ITF from staff pay.',
        'Apply NHF to some staff and not others without a reason.',
      ],
      trouble: [
        [
          'You’ve never paid NSITF',
          'Register and start now, and ask an adviser about any arrears.',
        ],
        [
          'Staff ask why NHF is or isn’t taken',
          'Explain your company’s position, and that it’s applied to everyone the same way.',
        ],
      ],
      rules: [
        'NHF is {nhf|Whether we deduct NHF|deducted for all staff}, on the advice of {adviser|Who advised|our tax adviser}.',
      ],
      remember: {
        rule: 'NSITF and ITF: the employer pays.',
        turn: 'Check whether your business pays NSITF monthly and ITF by 1 April. If not, raise it this week.',
      },
      questions: [
        {
          ask: 'Who pays the 1% NSITF contribution?',
          options: [
            'The employer, never the staff',
            'Staff, from their pay',
            'Half each',
          ],
          why: 'Under the Employee’s Compensation Act 2010, the employer pays it. It never comes off payslips.',
          hint: 'Whose cost is injury cover?',
        },
        {
          ask: 'When is the ITF contribution due?',
          options: [
            'By 1 April each year',
            'By the 10th each month',
            'By 31 January',
          ],
          why: 'ITF is 1% of annual payroll, due by 1 April.',
          hint: 'It’s a yearly payment.',
        },
      ],
    },
    // ----------------------------------------------------------------- PY-06
    {
      code: 'PY-06',
      title: 'Deductions: what you can and can’t take',
      when: 'Whenever something comes off pay',
      aim: 'Take only lawful, agreed deductions, and stay within the limits.',
      facts: [
        ['Who', 'Payroll and managers'],
        ['Where', 'Every payslip'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The deduction rules'],
      ],
      slides: [
        {
          title: 'What can come off',
          points: [
            '**Statutory**: PAYE, the employee’s pension, and NHF where it applies.',
            '**Agreed in writing**: salary advances, staff loans, cooperative savings.',
            'Each one shows on the payslip, with a clear name.',
          ],
          picture: paper(
            'Lawful deductions: statutory ones, and ones agreed in writing, each named on the payslip',
            [
              head('Deductions'),
              split(
                [
                  card(
                    'Statutory',
                    [lines(['PAYE'], ['Pension'], ['NHF, where it applies'])],
                    1,
                  ),
                ],
                [
                  card(
                    'Agreed in writing',
                    [
                      lines(
                        ['Salary advance'],
                        ['Staff loan'],
                        ['Cooperative'],
                      ),
                    ],
                    2,
                  ),
                ],
              ),
              note('Each named on the payslip.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'What can’t',
          points: [
            '**No fines**: not for lateness, mistakes or “bad attitude”. The Labour Act bans them (s.5).',
            '**No surprise charges**: uniforms, breakages or till shortages, unless the law and a written agreement allow it.',
            'Total deductions in a month can’t be more than **a third** of that month’s wages.',
          ],
          careful:
            '“Lateness fees” taken from pay are a common, illegal practice. Deal with lateness through the disciplinary process instead.',
          picture: paper(
            'Not allowed: lateness fines, surprise charges, or deductions over a third of wages',
            [
              split(
                [
                  wrong('Not allowed', [
                    lines(
                      ['Lateness fine ₦2,000', undefined, { mark: 1 }],
                      ['Broken plate ₦3,500', undefined, { mark: 2 }],
                    ),
                  ]),
                ],
                [
                  right('Limit', [
                    lines(
                      ['Wages', '₦90,000'],
                      [
                        'Most in deductions',
                        '₦30,000',
                        { strong: true, mark: 3 },
                      ],
                    ),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Overpayments and advances',
          points: [
            'If you **overpaid** someone, you can recover only overpayments from the **last three months** (s.5).',
            'Agree a **repayment plan** in writing. Don’t take it all at once if it leaves them short.',
            '**Salary advances** come off as agreed in the request, such as ₦50,000 a month for three months.',
          ],
          picture: phone(
            'A salary advance repaid at ₦50,000 a month for three months, shown on each payslip',
            [
              head('December 2026 payslip', { back: 'Pay' }),
              card('Deductions', [
                lines(
                  ['Pension', '₦28,800'],
                  ['PAYE', '₦48,416'],
                  [
                    'Salary advance (1 of 3)',
                    '₦50,000',
                    { strong: true, mark: 3 },
                  ],
                ),
              ]),
              note('Overpayment found? Last 3 months only.', 'amber', 1),
              note('Repayment plan agreed in writing.', 'blue', 2),
            ],
          ),
        },
      ],
      never: [
        'Fine staff for lateness, mistakes or anything else.',
        'Take more than a third of someone’s monthly wages in deductions.',
      ],
      trouble: [
        [
          'A manager asks you to take a till shortage from a cashier’s pay',
          'Say no. Shortages go through the investigation and disciplinary process.',
        ],
        [
          'You overpaid someone a year ago',
          'You can only recover the last three months’ overpayments. Ask HR before you act.',
        ],
      ],
      rules: [
        'Salary advances are repaid over at most {months|Longest repayment|3 months}, and staff loans need approval from {approver|Who approves loans|the managing director}.',
      ],
      remember: {
        rule: 'Statutory or agreed. Never fines.',
        turn: 'Look at your last payroll. Is there any deduction that’s really a fine? Stop it now.',
      },
      questions: [
        {
          ask: 'A supervisor wants a ₦2,000 “lateness fee” taken from a cashier’s pay. What do you do?',
          options: [
            'Refuse: fines from wages are illegal',
            'Take it, since the cashier was late',
            'Take it if the cashier agrees verbally',
          ],
          why: 'The Labour Act, s.5, bans fines from wages. Lateness is handled through the disciplinary process.',
          hint: 'What does the Labour Act say about fines?',
        },
        {
          ask: 'A worker earns ₦90,000 a month. What’s the most that can come off in deductions this month?',
          options: ['₦30,000', '₦45,000', '₦90,000'],
          why: 'Total deductions can’t be more than a third of the month’s wages. A third of ₦90,000 is ₦30,000.',
          hint: 'It’s a third.',
        },
      ],
    },
    // ----------------------------------------------------------------- PY-07
    {
      code: 'PY-07',
      title: 'Run payroll safely',
      when: 'Every payroll run',
      aim: 'Check payroll before it’s approved, and stop fraud and mistakes before money leaves.',
      facts: [
        ['Who', 'Payroll and approvers'],
        ['Where', 'Before approving payroll'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A pre-approval checklist'],
      ],
      slides: [
        {
          title: 'Check before you approve',
          points: [
            '**Headcount**: is everyone paid still working here? Is every new starter in?',
            '**Changes**: does every pay change have written approval?',
            '**Totals**: compare with last month. Explain any big difference before approving.',
          ],
          picture: paper(
            'Pre-approval checks: headcount, approved changes, and totals compared with last month',
            [
              head('January payroll: checks'),
              checks(
                ['42 paid, 42 working', true, 1],
                ['2 starters in, 1 leaver out', true, 1],
                ['3 pay changes, all approved', true, 2],
              ),
              lines(
                ['Last month', '₦15,800,000'],
                ['This month', '₦16,250,000', { mark: 3 }],
                ['Difference', '+₦450,000: 2 starters, 1 rise', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Two people, every time',
          points: [
            'The person who **prepares** payroll isn’t the person who **approves** it.',
            'In Centa HR, the approver gets a request to **approve payroll** for the month.',
            'Nobody should be able to change pay and approve it alone.',
          ],
          picture: paper(
            'Payroll prepared by HR and approved by the managing director: two people',
            [
              head('January 2027 payroll'),
              lines(
                ['Prepared by', 'Mrs Bello, HR', { mark: 1 }],
                ['Approval requested from', 'Managing director', { mark: 2 }],
              ),
              note('Change and approve: never the same person.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'Bank detail changes',
          points: [
            'A **change of bank account** just before payday is the most common payroll fraud.',
            'Staff change their own details in the app. Be wary of any request by email or message to change them for someone.',
            'If a change looks odd, **call the employee** on the number you already have to confirm.',
          ],
          careful:
            'Never confirm a change by replying to the message that asked for it. Fraudsters control that inbox or number.',
          picture: phone(
            'An email asking HR to change Amaka’s account before payday, and HR calling her on her known number',
            [
              head('Email to HR'),
              wrong('Suspicious', [
                note(
                  'Hi, please change my salary account to this new one before Friday. Thanks, Amaka',
                  'red',
                  1,
                ),
              ]),
              talk(
                us(
                  'Mrs Bello',
                  'Amaka, did you ask to change your account?',
                  3,
                ),
                them('Amaka', 'No! That wasn’t me.'),
              ),
              note('Change only in the app, by the employee.', 'blue', 2),
            ],
          ),
        },
      ],
      never: [
        'Approve payroll you haven’t checked.',
        'Change someone’s bank details because of an email or message.',
      ],
      trouble: [
        [
          'Someone on payroll doesn’t seem to work here',
          'Stop their payment and investigate. It may be a “ghost” worker.',
        ],
        [
          'The totals jump with no reason',
          'Don’t approve until you’ve found out why.',
        ],
      ],
      rules: [
        'Payroll is prepared by {preparer|Who prepares payroll|HR} by {cutoff|Payroll cut-off|the 20th}, and approved by {approver|Who approves it|the managing director}.',
      ],
      remember: {
        rule: 'Check, then a second person approves.',
        turn: 'Write your payroll pre-approval checklist: headcount, changes, totals, bank details.',
      },
      questions: [
        {
          ask: 'An email from an employee asks HR to change their salary account before payday. What do you do?',
          options: [
            'Call them on the number you have, to confirm',
            'Reply to the email to confirm',
            'Change it, since it came from their name',
          ],
          why: 'Changed bank details are the most common payroll fraud. Confirm by a separate, known channel.',
          hint: 'Could the email be fake?',
        },
        {
          ask: 'This month’s payroll is ₦450,000 higher than last month. What do you do?',
          options: [
            'Find the reason before approving',
            'Approve it: costs go up',
            'Approve it and check next month',
          ],
          why: 'Every big difference should be explained, such as new starters or rises, before money leaves.',
          hint: 'Do you know why it changed?',
        },
      ],
    },
    // ----------------------------------------------------------------- PY-08
    {
      code: 'PY-08',
      title: 'Records, payslips and leavers',
      when: 'Every month, and when people leave',
      aim: 'Give clear payslips, keep payroll records safe and private, and pay leavers correctly.',
      facts: [
        ['Who', 'HR and payroll'],
        ['Where', 'Centa HR and your files'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Records you can stand behind'],
      ],
      slides: [
        {
          title: 'A payslip for everyone',
          points: [
            'Every employee gets a **payslip** every month, showing earnings, each deduction and take-home pay.',
            'In Centa HR they see it on the **Pay** tab, and can download a PDF.',
            'Answer payslip questions **quickly and in writing**.',
          ],
          picture: phone(
            'A payslip on the Pay tab: take-home, earnings, each deduction, and Download PDF',
            [
              head('January 2027 payslip', { back: 'Pay' }),
              stats(['Take-home pay', '₦317,784', 'Paid 29 Jan', 1]),
              card('Deductions', [
                lines(
                  ['Pension', '₦28,800'],
                  ['PAYE', '₦48,416'],
                  ['NHF', '₦5,000'],
                ),
              ]),
              lines(['Download PDF', undefined, { mark: 2 }]),
            ],
          ),
        },
        {
          title: 'Keep records, keep them private',
          points: [
            'Keep payroll records, payment **receipts** and filings for every year. The tax authority and PenCom can ask for them.',
            'Pay data is personal data. Only payroll and the approver see it (Nigeria Data Protection Act 2023).',
            'No payroll spreadsheets in WhatsApp, on personal laptops, or on shared drives everyone can open.',
          ],
          picture: paper(
            'What to keep: payroll, receipts and filings; who can see it; and where not to put it',
            [
              head('Payroll records'),
              checks(
                ['Monthly payroll and payslips', true, 1],
                ['PAYE, pension, NSITF receipts', true, 1],
                ['Annual returns', true, 1],
              ),
              note('Seen by payroll and the approver only.', 'blue', 2),
              note('Never in WhatsApp or on personal laptops.', 'red', 3),
            ],
          ),
        },
        {
          title: 'Paying leavers',
          points: [
            'Pay **salary to the last day**, plus notice pay and untaken leave where the contract says.',
            'Take PAYE and pension on final pay as normal, and pay them in on time.',
            'Recover only what’s lawful and agreed, such as an outstanding advance, within the one-third limit.',
            'Remove them from payroll so they aren’t paid next month.',
          ],
          picture: paper(
            'A leaver’s final pay: salary to last day, notice and leave pay, PAYE and pension, an agreed advance, and removal from payroll',
            [
              head('Final pay: Kunle Ade'),
              lines(
                ['Salary to 31 January', '₦90,000', { mark: 1 }],
                ['Untaken leave, 4 days', '₦17,143', { mark: 1 }],
                ['PAYE and pension', 'Taken and paid in', { mark: 2 }],
                ['Advance balance', '– ₦30,000 (agreed)', { mark: 3 }],
              ),
              note('Removed from February payroll.', 'green', 4),
            ],
          ),
        },
      ],
      never: [
        'Share payroll data with anyone who doesn’t need it.',
        'Keep paying someone who has left.',
      ],
      trouble: [
        [
          'A tax inspector asks for records',
          'Give them what they ask for, from your files, and keep a note of what you gave.',
        ],
        [
          'A leaver disputes their final pay',
          'Show them the working in writing, and correct anything wrong straight away.',
        ],
      ],
      remember: {
        rule: 'Clear payslips. Safe records. Leavers paid right.',
        turn: 'Check who can open your payroll files. Remove anyone who doesn’t need to.',
      },
      questions: [
        {
          ask: 'Where should payroll spreadsheets be kept?',
          options: [
            'Somewhere only payroll and the approver can open',
            'In the managers’ WhatsApp group',
            'On a shared drive everyone can open',
          ],
          why: 'Pay is personal data. The Nigeria Data Protection Act 2023 requires it to be kept secure and seen only by those who need it.',
          hint: 'Who needs to see it?',
        },
        {
          ask: 'A leaver has a ₦30,000 advance left to repay. Can it come off their final pay?',
          options: [
            'Yes, as agreed, within the one-third limit',
            'Yes, all of it, whatever’s left',
            'No, never',
          ],
          why: 'An agreed advance can be recovered, but total deductions still can’t exceed a third of the wages.',
          hint: 'Was it agreed? What’s the limit?',
        },
      ],
    },
  ],
};
