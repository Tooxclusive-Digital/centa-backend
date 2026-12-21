-- Publishes Payroll Compliance for HR (payroll-compliance), 8 lessons, as
-- number 18 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/payroll-compliance.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('payroll-compliance', $course${
  "slug": "payroll-compliance",
  "title": "Payroll Compliance for HR",
  "category": "Compliance",
  "summary": "What every employer must pay, deduct and file, and when: the payroll calendar, gross pay, PAYE under the 2026 tax law, pension, NSITF, ITF and NHF, lawful deductions, running payroll safely, and records and leavers.",
  "audience": "HR, payroll staff, finance and business owners",
  "suggestedRoles": [
    "hr",
    "payroll",
    "finance",
    "accountant",
    "owner",
    "admin"
  ],
  "colour": "indigo",
  "addedOn": "2026-12-21",
  "sample": "PY-01",
  "lessons": [
    {
      "code": "PY-01",
      "title": "Your payroll calendar",
      "when": "Every month, and once a year",
      "aim": "Know every payment and filing an employer owes, who it goes to, and the deadline.",
      "facts": [
        [
          "Who",
          "HR and payroll"
        ],
        [
          "Where",
          "Your monthly checklist"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Every deadline on one page"
        ]
      ],
      "slides": [
        {
          "title": "Every month",
          "points": [
            "**Salaries**, on the pay day in the contract.",
            "**PAYE** to the state tax authority, by the **10th** of the next month.",
            "**Pension** to each employee’s PFA, within **7 working days** of paying salaries.",
            "**NSITF**: **1%** of total monthly payroll.",
            "**NHF**, where it applies, to the Federal Mortgage Bank of Nigeria."
          ],
          "picture": {
            "on": "paper",
            "alt": "The monthly calendar: salaries, PAYE by the 10th, pension within 7 working days, NSITF 1% and NHF",
            "body": [
              {
                "is": "head",
                "title": "Every month"
              },
              {
                "is": "table",
                "cols": [
                  "What",
                  "To",
                  "By"
                ],
                "rows": [
                  [
                    {
                      "text": "Salaries",
                      "mark": 1
                    },
                    {
                      "text": "Staff"
                    },
                    {
                      "text": "Pay day"
                    }
                  ],
                  [
                    {
                      "text": "PAYE",
                      "mark": 2
                    },
                    {
                      "text": "State tax authority"
                    },
                    {
                      "text": "10th, next month"
                    }
                  ],
                  [
                    {
                      "text": "Pension",
                      "mark": 3
                    },
                    {
                      "text": "Each PFA"
                    },
                    {
                      "text": "7 working days"
                    }
                  ],
                  [
                    {
                      "text": "NSITF",
                      "mark": 4
                    },
                    {
                      "text": "NSITF"
                    },
                    {
                      "text": "Monthly"
                    }
                  ],
                  [
                    {
                      "text": "NHF",
                      "mark": 5
                    },
                    {
                      "text": "FMBN"
                    },
                    {
                      "text": "Where it applies"
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Every year",
          "points": [
            "**PAYE annual return** of every employee’s pay and tax, by **31 January** (Nigeria Tax Administration Act 2025, s.14).",
            "**ITF**: **1%** of annual payroll, by **1 April**, if you have five or more staff or ₦50 million turnover.",
            "**Group life insurance** renewed for every employee (Pension Reform Act 2014, s.4(5))."
          ],
          "picture": {
            "on": "paper",
            "alt": "The yearly calendar: PAYE annual return by 31 January, ITF by 1 April, group life insurance renewal",
            "body": [
              {
                "is": "head",
                "title": "Every year"
              },
              {
                "is": "table",
                "cols": [
                  "What",
                  "By"
                ],
                "rows": [
                  [
                    {
                      "text": "PAYE annual return",
                      "mark": 1
                    },
                    {
                      "text": "31 January"
                    }
                  ],
                  [
                    {
                      "text": "ITF, 1% of annual payroll",
                      "mark": 2
                    },
                    {
                      "text": "1 April"
                    }
                  ],
                  [
                    {
                      "text": "Group life insurance",
                      "mark": 3
                    },
                    {
                      "text": "On renewal"
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Why deadlines matter",
          "points": [
            "Late pension costs at least **2% of the unpaid amount for every month** it’s late, on top of what’s owed (s.11).",
            "Late or missed PAYE brings **penalties and interest** from the state tax authority.",
            "Missed payments also hurt staff: no pension growth, no cover if they’re hurt or die."
          ],
          "careful": "Money deducted from staff for tax or pension is theirs, held in trust. Using it for anything else is serious, and can be a crime.",
          "picture": {
            "on": "paper",
            "alt": "What late payment costs: at least 2% a month on late pension, PAYE penalties and interest, and harm to staff",
            "body": [
              {
                "is": "head",
                "title": "Late costs"
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Pension late 3 months",
                    "value": "≥ 6%",
                    "small": "of the unpaid amount",
                    "mark": 1
                  },
                  {
                    "label": "PAYE late",
                    "value": "Penalty + interest",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Deductions are staff’s money, held in trust.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Use money deducted for tax or pension to pay other bills.",
        "Wait for a reminder from the tax authority or PFA."
      ],
      "trouble": [
        [
          "You’ve missed a deadline",
          "Pay as soon as you can. Penalties grow every month it’s late."
        ],
        [
          "Cash is short this month",
          "Tell the owner early. Statutory payments come before most other bills."
        ]
      ],
      "rules": [
        "Payroll is run by {who|Who runs payroll|HR}, approved by {approver|Who approves payroll|the managing director}, and paid by {payday|Pay day|the last working day of the month}."
      ],
      "remember": {
        "rule": "Deducted is owed. Pay it on time.",
        "turn": "Put every monthly and yearly deadline from this lesson in your calendar today, with a reminder two days before."
      },
      "questions": [
        {
          "ask": "You paid salaries on 28 November. By when must the pension be paid in?",
          "options": [
            "Within 7 working days of 28 November",
            "By the end of December",
            "By 31 January"
          ],
          "why": "The Pension Reform Act 2014 (s.11) gives 7 working days from paying salaries.",
          "hint": "It’s counted from pay day."
        },
        {
          "ask": "When is the PAYE annual return due?",
          "options": [
            "31 January",
            "1 April",
            "31 December"
          ],
          "why": "The Nigeria Tax Administration Act 2025, s.14, sets 31 January for employers’ annual returns.",
          "hint": "Early in the new year."
        }
      ]
    },
    {
      "code": "PY-02",
      "title": "Get gross pay right",
      "when": "Before every payroll run",
      "aim": "Pay everyone what their contract says, at least the minimum wage, including starters, leavers and changes.",
      "facts": [
        [
          "Who",
          "Payroll"
        ],
        [
          "Where",
          "Contracts and Centa HR"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Gross pay you can trust"
        ]
      ],
      "slides": [
        {
          "title": "Start from the contract",
          "points": [
            "Gross pay comes from the **contract**: basic, housing, transport and other allowances.",
            "Nobody full-time earns less than **₦70,000 a month** (National Minimum Wage (Amendment) Act 2024).",
            "Any change, like a pay rise or promotion, needs **written approval** before it goes into payroll."
          ],
          "picture": {
            "on": "paper",
            "alt": "Gross pay from the contract: basic, housing, transport and other allowances, adding to ₦400,000",
            "body": [
              {
                "is": "head",
                "title": "Salary details: Amaka Obi"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Basic",
                    "value": "₦200,000",
                    "mark": 1
                  },
                  {
                    "text": "Housing",
                    "value": "₦100,000",
                    "mark": 1
                  },
                  {
                    "text": "Transport",
                    "value": "₦60,000",
                    "mark": 1
                  },
                  {
                    "text": "Other allowances",
                    "value": "₦40,000"
                  },
                  {
                    "text": "Monthly gross",
                    "value": "₦400,000",
                    "strong": true
                  }
                ]
              },
              {
                "is": "note",
                "text": "At least ₦70,000 for everyone full-time.",
                "tone": "blue",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Changes need written approval.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Starters and leavers",
          "points": [
            "Someone joining or leaving mid-month is paid for the **days they worked**.",
            "Use the **same method** every time, such as monthly pay ÷ working days in the month × days worked.",
            "Write the method down in your payroll policy, so everyone is treated alike."
          ],
          "picture": {
            "on": "paper",
            "alt": "Part-month pay: ₦100,000 a month, 20 working days, 10 worked, so ₦50,000",
            "body": [
              {
                "is": "head",
                "title": "Part month: Chidi, started 18 January"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Monthly pay",
                    "value": "₦100,000"
                  },
                  {
                    "text": "Working days in January",
                    "value": "20"
                  },
                  {
                    "text": "Days worked",
                    "value": "10",
                    "mark": 1
                  },
                  {
                    "text": "Pay",
                    "value": "₦100,000 ÷ 20 × 10 = ₦50,000",
                    "strong": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Same method for everyone, written down.",
                "tone": "grey",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Overtime, bonuses and allowances",
          "points": [
            "Pay **overtime** at the rate in the contract or policy, from approved timesheets.",
            "**Bonuses and commission** go in only when approved in writing, with how they were worked out.",
            "Most cash allowances are **taxable**. Put them through payroll, not as cash in an envelope."
          ],
          "picture": {
            "on": "paper",
            "alt": "Extras for January: approved overtime from the timesheet, an approved bonus, both through payroll",
            "body": [
              {
                "is": "head",
                "title": "January extras"
              },
              {
                "is": "table",
                "cols": [
                  "Item",
                  "Source",
                  "Status"
                ],
                "rows": [
                  [
                    {
                      "text": "Overtime, 6 hours",
                      "mark": 1
                    },
                    {
                      "text": "Timesheet"
                    },
                    {
                      "tag": {
                        "text": "Approved",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Sales bonus",
                      "mark": 2
                    },
                    {
                      "text": "Area manager"
                    },
                    {
                      "tag": {
                        "text": "Approved",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Cash allowance",
                      "mark": 3
                    },
                    {
                      "text": "Envelope"
                    },
                    {
                      "tag": {
                        "text": "Not allowed",
                        "tone": "red"
                      }
                    }
                  ]
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Pay anyone full-time less than the national minimum wage.",
        "Put a pay change into payroll on someone’s word alone."
      ],
      "trouble": [
        [
          "Someone says their pay is wrong",
          "Check the contract and the last approved change, and reply in writing."
        ],
        [
          "A manager wants to pay a bonus in cash",
          "Explain it must go through payroll, taxed like any other pay."
        ]
      ],
      "rules": [
        "Part-month pay is worked out as {method|Our part-month method|monthly pay ÷ working days × days worked}."
      ],
      "remember": {
        "rule": "Contract in. Approved changes only.",
        "turn": "Check this month’s new starters and leavers. Are their part-month payments worked out the same way?"
      },
      "questions": [
        {
          "ask": "Chidi earns ₦100,000 a month and works 10 of 20 working days. With pay ÷ working days × days worked, what’s his pay?",
          "options": [
            "₦50,000",
            "₦100,000",
            "₦33,333"
          ],
          "why": "₦100,000 ÷ 20 × 10 = ₦50,000. Use the same method for everyone.",
          "hint": "Divide by the working days, then multiply by days worked."
        },
        {
          "ask": "A manager asks you to give a cashier a ₦20,000 allowance in cash, outside payroll. What do you do?",
          "options": [
            "Put it through payroll, so it’s taxed properly",
            "Pay it from petty cash",
            "Pay it and record it next month"
          ],
          "why": "Cash allowances are usually taxable pay. Paying outside payroll avoids PAYE and causes problems later.",
          "hint": "Is an allowance pay?"
        }
      ]
    },
    {
      "code": "PY-03",
      "title": "PAYE under the 2026 tax law",
      "when": "Every month",
      "aim": "Work out PAYE under the Nigeria Tax Act 2025, and pay and file it on time.",
      "facts": [
        [
          "Who",
          "Payroll"
        ],
        [
          "Where",
          "Every payslip"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "PAYE worked out right"
        ]
      ],
      "slides": [
        {
          "title": "The 2026 bands",
          "points": [
            "Since **1 January 2026**, PAYE follows the **Nigeria Tax Act 2025**.",
            "The first **₦800,000** of taxable income a year is taxed at **0%**.",
            "Then **15%, 18%, 21%, 23%** and **25%** above ₦50 million.",
            "The old consolidated relief allowance is gone."
          ],
          "picture": {
            "on": "paper",
            "alt": "The 2026 annual tax bands: 0% to ₦800,000, then 15%, 18%, 21%, 23% and 25%",
            "body": [
              {
                "is": "head",
                "title": "Annual taxable income"
              },
              {
                "is": "table",
                "cols": [
                  "Band",
                  "Rate"
                ],
                "rows": [
                  [
                    {
                      "text": "First ₦800,000",
                      "mark": 2
                    },
                    {
                      "text": "0%"
                    }
                  ],
                  [
                    {
                      "text": "₦800,000 – ₦3m",
                      "mark": 3
                    },
                    {
                      "text": "15%"
                    }
                  ],
                  [
                    {
                      "text": "₦3m – ₦12m"
                    },
                    {
                      "text": "18%"
                    }
                  ],
                  [
                    {
                      "text": "₦12m – ₦25m"
                    },
                    {
                      "text": "21%"
                    }
                  ],
                  [
                    {
                      "text": "₦25m – ₦50m"
                    },
                    {
                      "text": "23%"
                    }
                  ],
                  [
                    {
                      "text": "Above ₦50m"
                    },
                    {
                      "text": "25%"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Nigeria Tax Act 2025, from 1 January 2026.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "What comes off first",
          "points": [
            "**Pension** (the employee’s share) and **NHF** come off before tax.",
            "**Rent relief**: 20% of rent paid, up to **₦500,000** a year, for staff who show what they pay. Agree with your tax adviser how you’ll apply it.",
            "What’s left is **taxable income**."
          ],
          "picture": {
            "on": "paper",
            "alt": "From gross to taxable: ₦4.8m gross, less pension and NHF, gives ₦4,394,400 taxable",
            "body": [
              {
                "is": "head",
                "title": "Amaka: a year"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Gross pay",
                    "value": "₦4,800,000"
                  },
                  {
                    "text": "Less pension (8%)",
                    "value": "– ₦345,600",
                    "mark": 1
                  },
                  {
                    "text": "Less NHF",
                    "value": "– ₦60,000",
                    "mark": 1
                  },
                  {
                    "text": "Less rent relief",
                    "value": "None declared",
                    "mark": 2
                  },
                  {
                    "text": "Taxable income",
                    "value": "₦4,394,400",
                    "strong": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "A worked example",
          "points": [
            "₦800,000 at 0% = **₦0**.",
            "The next ₦2,200,000 at 15% = **₦330,000**.",
            "The remaining ₦1,394,400 at 18% = **₦250,992**.",
            "Total **₦580,992** a year, or **₦48,416** a month."
          ],
          "picture": {
            "on": "paper",
            "alt": "Tax on ₦4,394,400: ₦0, then ₦330,000, then ₦250,992, total ₦580,992 a year or ₦48,416 a month",
            "body": [
              {
                "is": "head",
                "title": "Amaka’s PAYE"
              },
              {
                "is": "table",
                "cols": [
                  "Band",
                  "Amount",
                  "Tax"
                ],
                "rows": [
                  [
                    {
                      "text": "0%"
                    },
                    {
                      "text": "₦800,000"
                    },
                    {
                      "text": "₦0",
                      "mark": 1
                    }
                  ],
                  [
                    {
                      "text": "15%"
                    },
                    {
                      "text": "₦2,200,000"
                    },
                    {
                      "text": "₦330,000",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "18%"
                    },
                    {
                      "text": "₦1,394,400"
                    },
                    {
                      "text": "₦250,992",
                      "mark": 3
                    }
                  ]
                ]
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "A year",
                    "value": "₦580,992",
                    "mark": 4
                  },
                  {
                    "label": "A month",
                    "value": "₦48,416",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Pay and file it",
          "points": [
            "Pay PAYE to the **state tax authority** for each employee, by the **10th** of the next month.",
            "Keep the **receipts**, and match them to payroll each month.",
            "File the **annual return** by **31 January** (s.14). Staff still file their own returns too."
          ],
          "picture": {
            "on": "paper",
            "alt": "PAYE: paid by the 10th, receipts matched to payroll, annual return by 31 January",
            "body": [
              {
                "is": "head",
                "title": "PAYE: January"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Paid to the state tax authority, 8 February",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Receipt matched to payroll",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Annual return 2026 filed, 28 January",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Use the old consolidated relief allowance for 2026 pay.",
        "Deduct PAYE and not pay it over."
      ],
      "trouble": [
        [
          "An employee works in a different state",
          "Ask your tax adviser which state’s authority their PAYE goes to."
        ],
        [
          "Your payroll still uses the old rules",
          "Update it now, and work out what was over- or under-deducted since January."
        ]
      ],
      "rules": [
        "Our tax adviser for PAYE questions is {adviser|Tax adviser|Adeyemi & Co., 0803 000 0000}."
      ],
      "remember": {
        "rule": "New bands since January 2026.",
        "turn": "Check one payslip from this month against the 2026 bands, using the worked example."
      },
      "questions": [
        {
          "ask": "Under the Nigeria Tax Act 2025, how is the first ₦800,000 of taxable income a year taxed?",
          "options": [
            "At 0%",
            "At 7%",
            "At 15%"
          ],
          "why": "The first ₦800,000 of taxable income is in the 0% band from 1 January 2026.",
          "hint": "It’s the tax-free band."
        },
        {
          "ask": "Which comes off before PAYE is worked out?",
          "options": [
            "The employee’s pension and NHF",
            "The employer’s pension share",
            "NSITF"
          ],
          "why": "The employee’s pension and NHF contributions are deducted before tax. The employer’s costs aren’t part of the employee’s pay.",
          "hint": "Whose contributions are they?"
        },
        {
          "ask": "Amaka’s taxable income is ₦4,394,400 a year. Roughly what’s her monthly PAYE?",
          "options": [
            "₦48,416",
            "₦36,620",
            "₦65,916"
          ],
          "why": "₦0 + ₦330,000 + ₦250,992 = ₦580,992 a year, which is ₦48,416 a month.",
          "hint": "Work through the bands, then divide by 12."
        }
      ]
    },
    {
      "code": "PY-04",
      "title": "Pension",
      "when": "Every month",
      "aim": "Deduct and pay pension correctly and on time, and keep the group life cover the law requires.",
      "facts": [
        [
          "Who",
          "Payroll and HR"
        ],
        [
          "Where",
          "Payroll and each employee’s PFA"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Pension done properly"
        ]
      ],
      "slides": [
        {
          "title": "Who and how much",
          "points": [
            "Employers with **three or more** staff must run the contributory pension scheme (Pension Reform Act 2014).",
            "At least **8%** from the employee and **10%** from the employer (s.4).",
            "Both are worked out on **basic, housing and transport**, at least."
          ],
          "picture": {
            "on": "paper",
            "alt": "Pension on ₦360,000 of basic, housing and transport: ₦28,800 from the employee, ₦36,000 from the employer",
            "body": [
              {
                "is": "head",
                "title": "Amaka: pension"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Basic + housing + transport",
                    "value": "₦360,000",
                    "mark": 3
                  },
                  {
                    "text": "Employee, 8%",
                    "value": "₦28,800",
                    "mark": 2
                  },
                  {
                    "text": "Employer, 10%",
                    "value": "₦36,000",
                    "mark": 2
                  },
                  {
                    "text": "Total to her PFA",
                    "value": "₦64,800",
                    "strong": true
                  }
                ]
              },
              {
                "is": "note",
                "text": "Three or more staff: the scheme applies.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Pay it in on time",
          "points": [
            "Send both shares to each employee’s **own PFA**, against their **Pension PIN**.",
            "Within **7 working days** of paying salaries (s.11).",
            "Late payment costs **at least 2%** of the unpaid amount for every month, plus what’s owed."
          ],
          "picture": {
            "on": "paper",
            "alt": "The pension schedule: each employee’s PIN, PFA and amount, paid within 7 working days",
            "body": [
              {
                "is": "head",
                "title": "Pension schedule: January"
              },
              {
                "is": "table",
                "cols": [
                  "Employee",
                  "PIN",
                  "Amount"
                ],
                "rows": [
                  [
                    {
                      "text": "Amaka Obi"
                    },
                    {
                      "text": "PEN100…789",
                      "mark": 1
                    },
                    {
                      "text": "₦64,800"
                    }
                  ],
                  [
                    {
                      "text": "Chidi Okafor"
                    },
                    {
                      "text": "PEN100…412",
                      "mark": 1
                    },
                    {
                      "text": "₦16,000"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Paid 3 February: within 7 working days.",
                "tone": "green",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Late: at least 2% a month extra.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Group life insurance",
          "points": [
            "Every employer must keep a **group life insurance** policy for each employee (s.4(5)).",
            "Cover of at least **three times** their annual total emolument.",
            "Check it’s **renewed** every year, and add new starters straight away."
          ],
          "careful": "If an employee dies and there’s no cover, the employer can be left to pay the benefit itself.",
          "picture": {
            "on": "paper",
            "alt": "Group life cover: at least three times annual total emolument, renewed yearly, new starters added",
            "body": [
              {
                "is": "head",
                "title": "Group life insurance"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Amaka’s annual emolument",
                    "value": "₦4,320,000"
                  },
                  {
                    "text": "Minimum cover (×3)",
                    "value": "₦12,960,000",
                    "strong": true,
                    "mark": 2
                  },
                  {
                    "text": "Renewal",
                    "value": "1 March",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Required for every employee (s.4(5)).",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Deduct pension from staff and pay it in late, or not at all.",
        "Let group life cover lapse."
      ],
      "trouble": [
        [
          "An employee has no Pension PIN",
          "Help them choose a PFA and open an account. Hold their contributions only until you can pay them in."
        ],
        [
          "An employee says their PFA shows missing months",
          "Check your schedules and receipts, and put right anything missed straight away."
        ]
      ],
      "rules": [
        "Pension is paid in by {day|When pension is paid|the 3rd working day after pay day}. Group life is with {insurer|Our group life insurer|our broker’s chosen insurer}."
      ],
      "remember": {
        "rule": "8 and 10, in 7 days.",
        "turn": "Check last month’s pension was paid within 7 working days of pay day, for every employee."
      },
      "questions": [
        {
          "ask": "Basic, housing and transport come to ₦360,000. What’s the employer’s minimum pension share?",
          "options": [
            "₦36,000",
            "₦28,800",
            "₦40,000"
          ],
          "why": "The employer pays at least 10% of basic, housing and transport. 10% of ₦360,000 is ₦36,000.",
          "hint": "The employer’s share is 10%."
        },
        {
          "ask": "What group life cover must each employee have?",
          "options": [
            "At least three times their annual total emolument",
            "One month’s salary",
            "Whatever the insurer offers"
          ],
          "why": "The Pension Reform Act 2014, s.4(5), sets a minimum of three times annual total emolument.",
          "hint": "It’s a multiple of their yearly pay."
        }
      ]
    },
    {
      "code": "PY-05",
      "title": "NSITF, ITF and NHF",
      "when": "Monthly and yearly",
      "aim": "Know the three other statutory payments: who pays, how much, and what they’re for.",
      "facts": [
        [
          "Who",
          "Payroll and finance"
        ],
        [
          "Where",
          "Monthly and yearly payments"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The other three, sorted"
        ]
      ],
      "slides": [
        {
          "title": "NSITF: injury cover",
          "points": [
            "**1% of total monthly payroll**, paid to the NSITF (Employee’s Compensation Act 2010).",
            "It’s the **employer’s cost**. Never deduct it from staff.",
            "It pays compensation if staff are hurt at work or get ill from it."
          ],
          "picture": {
            "on": "paper",
            "alt": "NSITF: 1% of ₦4,000,000 monthly payroll is ₦40,000, paid by the employer, never deducted",
            "body": [
              {
                "is": "head",
                "title": "NSITF: January"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Total monthly payroll",
                    "value": "₦4,000,000"
                  },
                  {
                    "text": "1%",
                    "value": "₦40,000",
                    "strong": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Employer pays. Not on payslips.",
                "tone": "red",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Covers injuries and illness from work.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "ITF: training",
          "points": [
            "**1% of annual payroll**, paid to the Industrial Training Fund by **1 April** each year.",
            "For employers with **five or more staff**, or fewer with **₦50 million** or more turnover.",
            "It’s the employer’s cost. Some can be refunded if you train your staff and claim it."
          ],
          "picture": {
            "on": "paper",
            "alt": "ITF: 1% of ₦48m annual payroll is ₦480,000, due by 1 April",
            "body": [
              {
                "is": "head",
                "title": "ITF: 2026"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Annual payroll",
                    "value": "₦48,000,000"
                  },
                  {
                    "text": "1%",
                    "value": "₦480,000",
                    "strong": true,
                    "mark": 1
                  },
                  {
                    "text": "Due",
                    "value": "1 April 2027",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Five or more staff, or ₦50m turnover.",
                "tone": "grey",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Employer pays.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "NHF: where it applies",
          "points": [
            "The National Housing Fund is **2.5% of basic** salary, paid to the Federal Mortgage Bank of Nigeria.",
            "Whether private employers **must** deduct it has been disputed since 2023. Follow your adviser’s view, and apply it the same way to everyone.",
            "Record it in Centa HR, so each payslip shows **NHF applied: Yes** or **No**."
          ],
          "picture": {
            "on": "phone",
            "alt": "Salary details showing NHF applied: Yes, and 2.5% of ₦200,000 basic is ₦5,000",
            "body": [
              {
                "is": "head",
                "title": "Salary details",
                "back": "Pay"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Basic",
                    "value": "₦200,000"
                  },
                  {
                    "text": "NHF, 2.5% of basic",
                    "value": "₦5,000",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "NHF applied",
                    "value": "Yes",
                    "strong": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Same rule for everyone, on your adviser’s view.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Deduct NSITF or ITF from staff pay.",
        "Apply NHF to some staff and not others without a reason."
      ],
      "trouble": [
        [
          "You’ve never paid NSITF",
          "Register and start now, and ask an adviser about any arrears."
        ],
        [
          "Staff ask why NHF is or isn’t taken",
          "Explain your company’s position, and that it’s applied to everyone the same way."
        ]
      ],
      "rules": [
        "NHF is {nhf|Whether we deduct NHF|deducted for all staff}, on the advice of {adviser|Who advised|our tax adviser}."
      ],
      "remember": {
        "rule": "NSITF and ITF: the employer pays.",
        "turn": "Check whether your business pays NSITF monthly and ITF by 1 April. If not, raise it this week."
      },
      "questions": [
        {
          "ask": "Who pays the 1% NSITF contribution?",
          "options": [
            "The employer, never the staff",
            "Staff, from their pay",
            "Half each"
          ],
          "why": "Under the Employee’s Compensation Act 2010, the employer pays it. It never comes off payslips.",
          "hint": "Whose cost is injury cover?"
        },
        {
          "ask": "When is the ITF contribution due?",
          "options": [
            "By 1 April each year",
            "By the 10th each month",
            "By 31 January"
          ],
          "why": "ITF is 1% of annual payroll, due by 1 April.",
          "hint": "It’s a yearly payment."
        }
      ]
    },
    {
      "code": "PY-06",
      "title": "Deductions: what you can and can’t take",
      "when": "Whenever something comes off pay",
      "aim": "Take only lawful, agreed deductions, and stay within the limits.",
      "facts": [
        [
          "Who",
          "Payroll and managers"
        ],
        [
          "Where",
          "Every payslip"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The deduction rules"
        ]
      ],
      "slides": [
        {
          "title": "What can come off",
          "points": [
            "**Statutory**: PAYE, the employee’s pension, and NHF where it applies.",
            "**Agreed in writing**: salary advances, staff loans, cooperative savings.",
            "Each one shows on the payslip, with a clear name."
          ],
          "picture": {
            "on": "paper",
            "alt": "Lawful deductions: statutory ones, and ones agreed in writing, each named on the payslip",
            "body": [
              {
                "is": "head",
                "title": "Deductions"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Statutory",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "PAYE"
                          },
                          {
                            "text": "Pension"
                          },
                          {
                            "text": "NHF, where it applies"
                          }
                        ]
                      }
                    ],
                    "mark": 1
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Agreed in writing",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Salary advance"
                          },
                          {
                            "text": "Staff loan"
                          },
                          {
                            "text": "Cooperative"
                          }
                        ]
                      }
                    ],
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Each named on the payslip.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "What can’t",
          "points": [
            "**No fines**: not for lateness, mistakes or “bad attitude”. The Labour Act bans them (s.5).",
            "**No surprise charges**: uniforms, breakages or till shortages, unless the law and a written agreement allow it.",
            "Total deductions in a month can’t be more than **a third** of that month’s wages."
          ],
          "careful": "“Lateness fees” taken from pay are a common, illegal practice. Deal with lateness through the disciplinary process instead.",
          "picture": {
            "on": "paper",
            "alt": "Not allowed: lateness fines, surprise charges, or deductions over a third of wages",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Not allowed",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Lateness fine ₦2,000",
                            "mark": 1
                          },
                          {
                            "text": "Broken plate ₦3,500",
                            "mark": 2
                          }
                        ]
                      }
                    ],
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Limit",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Wages",
                            "value": "₦90,000"
                          },
                          {
                            "text": "Most in deductions",
                            "value": "₦30,000",
                            "strong": true,
                            "mark": 3
                          }
                        ]
                      }
                    ],
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Overpayments and advances",
          "points": [
            "If you **overpaid** someone, you can recover only overpayments from the **last three months** (s.5).",
            "Agree a **repayment plan** in writing. Don’t take it all at once if it leaves them short.",
            "**Salary advances** come off as agreed in the request, such as ₦50,000 a month for three months."
          ],
          "picture": {
            "on": "phone",
            "alt": "A salary advance repaid at ₦50,000 a month for three months, shown on each payslip",
            "body": [
              {
                "is": "head",
                "title": "December 2026 payslip",
                "back": "Pay"
              },
              {
                "is": "card",
                "title": "Deductions",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Pension",
                        "value": "₦28,800"
                      },
                      {
                        "text": "PAYE",
                        "value": "₦48,416"
                      },
                      {
                        "text": "Salary advance (1 of 3)",
                        "value": "₦50,000",
                        "strong": true,
                        "mark": 3
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "Overpayment found? Last 3 months only.",
                "tone": "amber",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Repayment plan agreed in writing.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Fine staff for lateness, mistakes or anything else.",
        "Take more than a third of someone’s monthly wages in deductions."
      ],
      "trouble": [
        [
          "A manager asks you to take a till shortage from a cashier’s pay",
          "Say no. Shortages go through the investigation and disciplinary process."
        ],
        [
          "You overpaid someone a year ago",
          "You can only recover the last three months’ overpayments. Ask HR before you act."
        ]
      ],
      "rules": [
        "Salary advances are repaid over at most {months|Longest repayment|3 months}, and staff loans need approval from {approver|Who approves loans|the managing director}."
      ],
      "remember": {
        "rule": "Statutory or agreed. Never fines.",
        "turn": "Look at your last payroll. Is there any deduction that’s really a fine? Stop it now."
      },
      "questions": [
        {
          "ask": "A supervisor wants a ₦2,000 “lateness fee” taken from a cashier’s pay. What do you do?",
          "options": [
            "Refuse: fines from wages are illegal",
            "Take it, since the cashier was late",
            "Take it if the cashier agrees verbally"
          ],
          "why": "The Labour Act, s.5, bans fines from wages. Lateness is handled through the disciplinary process.",
          "hint": "What does the Labour Act say about fines?"
        },
        {
          "ask": "A worker earns ₦90,000 a month. What’s the most that can come off in deductions this month?",
          "options": [
            "₦30,000",
            "₦45,000",
            "₦90,000"
          ],
          "why": "Total deductions can’t be more than a third of the month’s wages. A third of ₦90,000 is ₦30,000.",
          "hint": "It’s a third."
        }
      ]
    },
    {
      "code": "PY-07",
      "title": "Run payroll safely",
      "when": "Every payroll run",
      "aim": "Check payroll before it’s approved, and stop fraud and mistakes before money leaves.",
      "facts": [
        [
          "Who",
          "Payroll and approvers"
        ],
        [
          "Where",
          "Before approving payroll"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A pre-approval checklist"
        ]
      ],
      "slides": [
        {
          "title": "Check before you approve",
          "points": [
            "**Headcount**: is everyone paid still working here? Is every new starter in?",
            "**Changes**: does every pay change have written approval?",
            "**Totals**: compare with last month. Explain any big difference before approving."
          ],
          "picture": {
            "on": "paper",
            "alt": "Pre-approval checks: headcount, approved changes, and totals compared with last month",
            "body": [
              {
                "is": "head",
                "title": "January payroll: checks"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "42 paid, 42 working",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "2 starters in, 1 leaver out",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "3 pay changes, all approved",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Last month",
                    "value": "₦15,800,000"
                  },
                  {
                    "text": "This month",
                    "value": "₦16,250,000",
                    "mark": 3
                  },
                  {
                    "text": "Difference",
                    "value": "+₦450,000: 2 starters, 1 rise",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Two people, every time",
          "points": [
            "The person who **prepares** payroll isn’t the person who **approves** it.",
            "In Centa HR, the approver gets a request to **approve payroll** for the month.",
            "Nobody should be able to change pay and approve it alone."
          ],
          "picture": {
            "on": "paper",
            "alt": "Payroll prepared by HR and approved by the managing director: two people",
            "body": [
              {
                "is": "head",
                "title": "January 2027 payroll"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Prepared by",
                    "value": "Mrs Bello, HR",
                    "mark": 1
                  },
                  {
                    "text": "Approval requested from",
                    "value": "Managing director",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Change and approve: never the same person.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Bank detail changes",
          "points": [
            "A **change of bank account** just before payday is the most common payroll fraud.",
            "Staff change their own details in the app. Be wary of any request by email or message to change them for someone.",
            "If a change looks odd, **call the employee** on the number you already have to confirm."
          ],
          "careful": "Never confirm a change by replying to the message that asked for it. Fraudsters control that inbox or number.",
          "picture": {
            "on": "phone",
            "alt": "An email asking HR to change Amaka’s account before payday, and HR calling her on her known number",
            "body": [
              {
                "is": "head",
                "title": "Email to HR"
              },
              {
                "is": "card",
                "title": "Suspicious",
                "body": [
                  {
                    "is": "note",
                    "text": "Hi, please change my salary account to this new one before Friday. Thanks, Amaka",
                    "tone": "red",
                    "mark": 1
                  }
                ],
                "way": "wrong"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Amaka, did you ask to change your account?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Amaka",
                    "text": "No! That wasn’t me."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Change only in the app, by the employee.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Approve payroll you haven’t checked.",
        "Change someone’s bank details because of an email or message."
      ],
      "trouble": [
        [
          "Someone on payroll doesn’t seem to work here",
          "Stop their payment and investigate. It may be a “ghost” worker."
        ],
        [
          "The totals jump with no reason",
          "Don’t approve until you’ve found out why."
        ]
      ],
      "rules": [
        "Payroll is prepared by {preparer|Who prepares payroll|HR} by {cutoff|Payroll cut-off|the 20th}, and approved by {approver|Who approves it|the managing director}."
      ],
      "remember": {
        "rule": "Check, then a second person approves.",
        "turn": "Write your payroll pre-approval checklist: headcount, changes, totals, bank details."
      },
      "questions": [
        {
          "ask": "An email from an employee asks HR to change their salary account before payday. What do you do?",
          "options": [
            "Call them on the number you have, to confirm",
            "Reply to the email to confirm",
            "Change it, since it came from their name"
          ],
          "why": "Changed bank details are the most common payroll fraud. Confirm by a separate, known channel.",
          "hint": "Could the email be fake?"
        },
        {
          "ask": "This month’s payroll is ₦450,000 higher than last month. What do you do?",
          "options": [
            "Find the reason before approving",
            "Approve it: costs go up",
            "Approve it and check next month"
          ],
          "why": "Every big difference should be explained, such as new starters or rises, before money leaves.",
          "hint": "Do you know why it changed?"
        }
      ]
    },
    {
      "code": "PY-08",
      "title": "Records, payslips and leavers",
      "when": "Every month, and when people leave",
      "aim": "Give clear payslips, keep payroll records safe and private, and pay leavers correctly.",
      "facts": [
        [
          "Who",
          "HR and payroll"
        ],
        [
          "Where",
          "Centa HR and your files"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Records you can stand behind"
        ]
      ],
      "slides": [
        {
          "title": "A payslip for everyone",
          "points": [
            "Every employee gets a **payslip** every month, showing earnings, each deduction and take-home pay.",
            "In Centa HR they see it on the **Pay** tab, and can download a PDF.",
            "Answer payslip questions **quickly and in writing**."
          ],
          "picture": {
            "on": "phone",
            "alt": "A payslip on the Pay tab: take-home, earnings, each deduction, and Download PDF",
            "body": [
              {
                "is": "head",
                "title": "January 2027 payslip",
                "back": "Pay"
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Take-home pay",
                    "value": "₦317,784",
                    "small": "Paid 29 Jan",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "card",
                "title": "Deductions",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Pension",
                        "value": "₦28,800"
                      },
                      {
                        "text": "PAYE",
                        "value": "₦48,416"
                      },
                      {
                        "text": "NHF",
                        "value": "₦5,000"
                      }
                    ]
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Download PDF",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Keep records, keep them private",
          "points": [
            "Keep payroll records, payment **receipts** and filings for every year. The tax authority and PenCom can ask for them.",
            "Pay data is personal data. Only payroll and the approver see it (Nigeria Data Protection Act 2023).",
            "No payroll spreadsheets in WhatsApp, on personal laptops, or on shared drives everyone can open."
          ],
          "picture": {
            "on": "paper",
            "alt": "What to keep: payroll, receipts and filings; who can see it; and where not to put it",
            "body": [
              {
                "is": "head",
                "title": "Payroll records"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Monthly payroll and payslips",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "PAYE, pension, NSITF receipts",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Annual returns",
                    "on": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Seen by payroll and the approver only.",
                "tone": "blue",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Never in WhatsApp or on personal laptops.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Paying leavers",
          "points": [
            "Pay **salary to the last day**, plus notice pay and untaken leave where the contract says.",
            "Take PAYE and pension on final pay as normal, and pay them in on time.",
            "Recover only what’s lawful and agreed, such as an outstanding advance, within the one-third limit.",
            "Remove them from payroll so they aren’t paid next month."
          ],
          "picture": {
            "on": "paper",
            "alt": "A leaver’s final pay: salary to last day, notice and leave pay, PAYE and pension, an agreed advance, and removal from payroll",
            "body": [
              {
                "is": "head",
                "title": "Final pay: Kunle Ade"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Salary to 31 January",
                    "value": "₦90,000",
                    "mark": 1
                  },
                  {
                    "text": "Untaken leave, 4 days",
                    "value": "₦17,143",
                    "mark": 1
                  },
                  {
                    "text": "PAYE and pension",
                    "value": "Taken and paid in",
                    "mark": 2
                  },
                  {
                    "text": "Advance balance",
                    "value": "– ₦30,000 (agreed)",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Removed from February payroll.",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Share payroll data with anyone who doesn’t need it.",
        "Keep paying someone who has left."
      ],
      "trouble": [
        [
          "A tax inspector asks for records",
          "Give them what they ask for, from your files, and keep a note of what you gave."
        ],
        [
          "A leaver disputes their final pay",
          "Show them the working in writing, and correct anything wrong straight away."
        ]
      ],
      "remember": {
        "rule": "Clear payslips. Safe records. Leavers paid right.",
        "turn": "Check who can open your payroll files. Remove anyone who doesn’t need to."
      },
      "questions": [
        {
          "ask": "Where should payroll spreadsheets be kept?",
          "options": [
            "Somewhere only payroll and the approver can open",
            "In the managers’ WhatsApp group",
            "On a shared drive everyone can open"
          ],
          "why": "Pay is personal data. The Nigeria Data Protection Act 2023 requires it to be kept secure and seen only by those who need it.",
          "hint": "Who needs to see it?"
        },
        {
          "ask": "A leaver has a ₦30,000 advance left to repay. Can it come off their final pay?",
          "options": [
            "Yes, as agreed, within the one-third limit",
            "Yes, all of it, whatever’s left",
            "No, never"
          ],
          "why": "An agreed advance can be recovered, but total deductions still can’t exceed a third of the wages.",
          "hint": "Was it agreed? What’s the limit?"
        }
      ]
    }
  ]
}$course$::jsonb, 18, 'published')
ON CONFLICT (slug) DO UPDATE SET
  content = EXCLUDED.content,
  position = EXCLUDED.position,
  status = EXCLUDED.status,
  revision = learning_courses.revision + CASE WHEN learning_courses.content IS DISTINCT FROM EXCLUDED.content THEN 1 ELSE 0 END,
  published_at = CASE WHEN learning_courses.content IS DISTINCT FROM EXCLUDED.content THEN now() ELSE learning_courses.published_at END
WHERE learning_courses.content IS DISTINCT FROM EXCLUDED.content
  OR learning_courses.position IS DISTINCT FROM EXCLUDED.position
  OR learning_courses.status IS DISTINCT FROM EXCLUDED.status;

INSERT INTO learning_course_revisions (slug, revision, content, published_at)
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'payroll-compliance'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'payroll-compliance';

COMMIT;
