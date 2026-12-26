-- Publishes Onboarding New Starters (onboarding-new-starters), 7 lessons, as
-- number 16 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/onboarding-new-starters.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('onboarding-new-starters', $course${
  "slug": "onboarding-new-starters",
  "title": "Onboarding New Starters",
  "category": "Management",
  "summary": "How to bring someone new into your team so they settle fast and stay: preparing before day one, a first day that works, the paperwork that matters, teaching the job, setting probation goals, regular check-ins, and deciding at the end of probation.",
  "audience": "Managers and supervisors with someone new starting, and HR",
  "suggestedRoles": [
    "manager",
    "supervisor",
    "store manager",
    "hr",
    "team lead"
  ],
  "colour": "green",
  "addedOn": "2026-12-21",
  "sample": "ON-02",
  "lessons": [
    {
      "code": "ON-01",
      "title": "Before day one",
      "when": "From the day they accept, to the day they start",
      "aim": "Have everything ready before they arrive, so their first day is about people and work, not waiting.",
      "facts": [
        [
          "Who",
          "The new starter’s manager"
        ],
        [
          "Where",
          "In the week before they start"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A ready-to-go checklist"
        ]
      ],
      "slides": [
        {
          "title": "Keep in touch after they say yes",
          "points": [
            "Call or message to say you’re **glad they’re joining**.",
            "Confirm the **start date, time, place**, who to ask for, and what to wear and bring.",
            "Tell them what the first day will look like. Nerves come from not knowing."
          ],
          "picture": {
            "on": "phone",
            "alt": "A welcome message confirming start time, place, who to ask for, what to bring, and the first day’s plan",
            "body": [
              {
                "is": "head",
                "title": "Tunde (Manager)"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Welcome to Ireti Stores, Chidi! We’re glad you’re joining.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Monday 18th, 8:30 at the Ikeja branch. Ask for me at the front.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Bring your ID, bank details and Pension PIN. Wear something smart; your uniform will be ready.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Day one is a tour, meeting the team and shadowing Amaka on the floor.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Chidi",
                    "text": "Thank you! See you Monday."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Get the basics ready",
          "points": [
            "Their **uniform**, badge and anything they need to do the job.",
            "Their **Centa HR** account set up, so the invitation is in their email.",
            "Any **system logins** they need, such as the till.",
            "A **buddy**: a friendly, good colleague they can ask anything."
          ],
          "picture": {
            "on": "paper",
            "alt": "The before-day-one checklist: uniform, Centa HR invitation, till login and a buddy",
            "body": [
              {
                "is": "head",
                "title": "Ready for Chidi?"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Uniform and badge",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Centa HR invitation sent",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Till login created",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Buddy: Amaka",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Plan the first week",
          "points": [
            "Write a simple plan: what they’ll learn and who they’ll be with each day.",
            "Tell the **team** who’s joining, when, and what they’ll be doing.",
            "Block time in your own week for them. A busy manager who has no time is the most common reason new starters feel lost."
          ],
          "picture": {
            "on": "paper",
            "alt": "A first-week plan: one line for each day, with what they’ll learn and who with",
            "body": [
              {
                "is": "head",
                "title": "Chidi’s first week"
              },
              {
                "is": "table",
                "cols": [
                  "Day",
                  "What",
                  "With"
                ],
                "rows": [
                  [
                    {
                      "text": "Mon"
                    },
                    {
                      "text": "Welcome, tour, safety, shadowing",
                      "mark": 1
                    },
                    {
                      "text": "Tunde, Amaka"
                    }
                  ],
                  [
                    {
                      "text": "Tue"
                    },
                    {
                      "text": "Products and prices"
                    },
                    {
                      "text": "Amaka"
                    }
                  ],
                  [
                    {
                      "text": "Wed"
                    },
                    {
                      "text": "Till training"
                    },
                    {
                      "text": "Bisi"
                    }
                  ],
                  [
                    {
                      "text": "Thu"
                    },
                    {
                      "text": "Serving with support"
                    },
                    {
                      "text": "Amaka"
                    }
                  ],
                  [
                    {
                      "text": "Fri"
                    },
                    {
                      "text": "First check-in",
                      "mark": 3
                    },
                    {
                      "text": "Tunde"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Team told on Wednesday.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Leave a new starter waiting at the door because nobody knew they were coming.",
        "Go silent between the offer and the first day."
      ],
      "trouble": [
        [
          "You’ll be away on their first day",
          "Ask a trusted supervisor to welcome them, and call them yourself in the morning."
        ],
        [
          "Their uniform or login won’t be ready",
          "Tell them before they arrive, and plan the day around it."
        ]
      ],
      "rules": [
        "New starters begin on {day|Which day people start|a Monday}, and meet {who|Who welcomes them|their manager} at {time|Start time on day one|8:30 AM}."
      ],
      "remember": {
        "rule": "Ready before they arrive.",
        "turn": "Who’s next to join your team? Send them a welcome message today with the time, place and who to ask for."
      },
      "questions": [
        {
          "ask": "What most helps a new starter feel ready before day one?",
          "options": [
            "Knowing the time, place, who to ask for and the day’s plan",
            "A long staff handbook to read",
            "Hearing nothing until they arrive"
          ],
          "why": "Nerves come from not knowing. Clear details and a plan settle people before they walk in.",
          "hint": "What would you want to know?"
        },
        {
          "ask": "What does a buddy do?",
          "options": [
            "Answers everyday questions, so the new starter isn’t stuck",
            "Replaces the manager for the first month",
            "Reports on the new starter’s mistakes"
          ],
          "why": "A buddy is a friendly colleague to ask about anything, from where things are to how things work.",
          "hint": "Who would you ask a small question?"
        }
      ]
    },
    {
      "code": "ON-02",
      "title": "A first day that works",
      "when": "Their first day",
      "aim": "Make the first day welcoming, safe and useful, so they go home glad they came.",
      "facts": [
        [
          "Who",
          "The manager and the buddy"
        ],
        [
          "Where",
          "At work"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A first day plan"
        ]
      ],
      "flow": {
        "stages": [
          "Welcome",
          "Tour and safety",
          "Meet the team",
          "Start the work",
          "Check in"
        ],
        "to": "Check in"
      },
      "slides": [
        {
          "title": "Welcome them yourself",
          "points": [
            "**Be there** when they arrive. Greet them by name.",
            "Spend the first half hour together: what the business does, how their job fits, what this week looks like.",
            "Give them their uniform, badge and a place for their things."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde greets Chidi at the door, explains how his job fits, and gives him his uniform",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Good morning, Chidi! Welcome. Come in.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "You’ll be on the floor, helping customers find what they need. That’s what keeps them coming back.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Here’s your uniform and badge. Your locker is number 6.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Chidi",
                    "text": "Thank you. I was nervous, but this helps."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Tour and safety first",
          "points": [
            "Show the **fire exits**, the assembly point, the **first aid box** and who the first aider is.",
            "Show the toilets, the break area, and where to pray if they need to.",
            "Explain the safety rules for their job, and what to do if they’re hurt.",
            "This isn’t a formality: new starters are more likely to be hurt in their first weeks."
          ],
          "careful": "Don’t let them use the generator, ladders or stock lifts until they’ve been shown how. Safety training comes before the work.",
          "picture": {
            "on": "paper",
            "alt": "The first-day tour checklist: fire exits and assembly point, first aid, facilities and safety rules",
            "body": [
              {
                "is": "head",
                "title": "First-day tour"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Fire exits and assembly point",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "First aid box and first aider",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Toilets, break area, prayer space",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Safety rules for the job",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Not yet: generator, ladders, stock lift.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "People, then the work",
          "points": [
            "Introduce them to the **team**, by name and what each person does.",
            "Have **lunch** with them, or make sure their buddy does.",
            "Let them **shadow** someone good for the afternoon, then try something small and easy.",
            "Get them into the **Centa HR** app, so they can see their To do list and clock in tomorrow."
          ],
          "picture": {
            "on": "phone",
            "alt": "The new starter’s To do list in the Centa HR app: onboarding tasks with their due dates",
            "body": [
              {
                "is": "head",
                "title": "Good afternoon"
              },
              {
                "is": "card",
                "title": "To do",
                "body": [
                  {
                    "is": "note",
                    "text": "Finish these to complete your onboarding",
                    "tone": "grey"
                  },
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Add your bank and tax details",
                        "value": "Due 22 Jan 2027",
                        "mark": 4
                      },
                      {
                        "text": "Read the staff handbook",
                        "value": "Due 25 Jan 2027"
                      },
                      {
                        "text": "Complete Health and Safety",
                        "value": "Due 29 Jan 2027"
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "Lunch with Amaka at 1:00",
                "tone": "green",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Shadowing Amaka this afternoon",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "End the day with a chat",
          "points": [
            "Ten minutes before they leave: “**How was today?** What was confusing?”",
            "Answer their questions, and tell them the plan for tomorrow.",
            "Thank them. A good first day is the strongest reason someone comes back on day two."
          ],
          "picture": {
            "on": "scene",
            "alt": "An end-of-day check-in: how was today, a question about the till, and tomorrow’s plan",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "How was today? Anything confusing?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Chidi",
                    "text": "The price codes. And who do I ask about the till?",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Amaka will go through codes tomorrow, and Bisi does the till on Wednesday.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Thanks for today. Same time tomorrow.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Put a new starter straight on the till or the floor alone on day one.",
        "Leave them to eat lunch alone and wonder if they made a mistake."
      ],
      "trouble": [
        [
          "It’s the busiest day of the week",
          "Keep the welcome and safety tour. Then let them watch rather than work."
        ],
        [
          "They seem overwhelmed",
          "Cut the plan down. Two things learned well is better than ten half-learned."
        ]
      ],
      "rules": [
        "Every new starter gets a safety tour from {who|Who gives the safety tour|the store supervisor} on their first morning."
      ],
      "remember": {
        "rule": "Welcome, safety, people, then work.",
        "turn": "Write down the five places you’d show someone on their first-day tour."
      },
      "questions": [
        {
          "ask": "Which should come first on someone’s first day?",
          "options": [
            "The welcome, tour and safety briefing",
            "A full shift on the till",
            "Reading the handbook alone"
          ],
          "why": "Welcome and safety come first. New starters are more likely to be hurt before they know the rules.",
          "hint": "What do they need before they start the work?"
        },
        {
          "ask": "What’s the point of a check-in at the end of day one?",
          "options": [
            "To answer questions and set up tomorrow",
            "To test what they remember",
            "To list their mistakes"
          ],
          "why": "A short chat clears up confusion and shows you care how they’re doing.",
          "hint": "How do they feel going home?"
        }
      ]
    },
    {
      "code": "ON-03",
      "title": "The paperwork that matters",
      "when": "In the first week",
      "aim": "Collect what you need to pay, protect and employ someone properly, and tell them how you’ll use it.",
      "facts": [
        [
          "Who",
          "The manager and HR"
        ],
        [
          "Where",
          "Centa HR and the HR file"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A complete new-starter file"
        ]
      ],
      "slides": [
        {
          "title": "What you need from them",
          "points": [
            "**ID** and proof of address.",
            "**Bank details**, which they add themselves in the Centa HR app.",
            "**Tax ID (TIN)**, **Pension PIN** and **NHF number** if they have them.",
            "**Next of kin** and emergency contact.",
            "Any **guarantor** forms your company uses, checked by HR."
          ],
          "picture": {
            "on": "paper",
            "alt": "The new-starter checklist: ID, bank details in the app, TIN, Pension PIN, NHF number, next of kin and guarantor",
            "body": [
              {
                "is": "head",
                "title": "New starter: Chidi Okafor"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "ID and proof of address",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Bank details, in the app",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "TIN, Pension PIN, NHF number",
                    "on": false,
                    "mark": 3
                  },
                  {
                    "text": "Next of kin",
                    "on": true,
                    "mark": 4
                  },
                  {
                    "text": "Guarantor form, verified",
                    "on": false,
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Pension from the first month",
          "points": [
            "Every employee needs a **Retirement Savings Account** with a Pension Fund Administrator (PFA) they choose.",
            "Already have one? Their **Pension PIN** stays the same for life. They give you that.",
            "New to work? Help them open one, so pension goes in from their first salary (Pension Reform Act 2014)."
          ],
          "picture": {
            "on": "paper",
            "alt": "Pension: existing PIN kept for life, or a new account opened with a PFA they choose",
            "body": [
              {
                "is": "head",
                "title": "Pension"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Had a job before",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Same Pension PIN",
                            "value": "For life",
                            "mark": 2
                          }
                        ]
                      }
                    ]
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "First job",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Choose a PFA",
                            "value": "Open an RSA",
                            "mark": 3
                          }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "Every employee has a Retirement Savings Account.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Their terms, in writing",
          "points": [
            "They should have their **written terms** within **three months** of starting (Labour Act, s.7). Better: on day one.",
            "Go through it with them: hours, pay day, leave, sick pay, notice and probation.",
            "Give them the **staff handbook** and the rules that matter most for their job."
          ],
          "picture": {
            "on": "paper",
            "alt": "The contract given on day one, the main terms explained, and the handbook handed over",
            "body": [
              {
                "is": "head",
                "title": "Contract: Chidi Okafor"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Given",
                    "value": "Day one",
                    "mark": 1
                  },
                  {
                    "text": "Pay day",
                    "value": "Last working day of the month",
                    "mark": 2
                  },
                  {
                    "text": "Probation",
                    "value": "3 months",
                    "mark": 2
                  },
                  {
                    "text": "Notice in probation",
                    "value": "One week",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Handbook given and explained.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Tell them how you use their data",
          "points": [
            "Tell them **what** you hold about them, **why**, and **who** sees it. The Nigeria Data Protection Act 2023 requires it.",
            "Keep copies of documents in the **HR file**, not on a manager’s phone.",
            "Collect only what you need. You don’t need their religion, or their parents’ details."
          ],
          "picture": {
            "on": "paper",
            "alt": "A short privacy notice for staff: what’s held, why, and who can see it",
            "body": [
              {
                "is": "head",
                "title": "Your information"
              },
              {
                "is": "table",
                "cols": [
                  "What",
                  "Why",
                  "Who sees it"
                ],
                "rows": [
                  [
                    {
                      "text": "Bank and tax details",
                      "mark": 1
                    },
                    {
                      "text": "To pay you"
                    },
                    {
                      "text": "Payroll"
                    }
                  ],
                  [
                    {
                      "text": "Next of kin"
                    },
                    {
                      "text": "In an emergency"
                    },
                    {
                      "text": "HR, your manager"
                    }
                  ],
                  [
                    {
                      "text": "ID copies",
                      "mark": 2
                    },
                    {
                      "text": "To employ you lawfully"
                    },
                    {
                      "text": "HR"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "We don’t collect religion or family history.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Keep a new starter’s documents on your own phone or in WhatsApp.",
        "Let someone work for months without their terms in writing."
      ],
      "trouble": [
        [
          "They don’t have a Pension PIN yet",
          "Help them choose a PFA and open an account in the first month."
        ],
        [
          "They haven’t added bank details",
          "Remind them now. Without them, they can’t be paid on time."
        ]
      ],
      "rules": [
        "All new-starter documents must be in by {deadline|Deadline for documents|the end of the first week}, collected by {who|Who collects them|HR}."
      ],
      "remember": {
        "rule": "Paid right, protected, informed.",
        "turn": "Check your newest team member has their contract, Pension PIN and bank details in."
      },
      "questions": [
        {
          "ask": "A new starter had a pension account at their last job. What do they do?",
          "options": [
            "Give you their existing Pension PIN",
            "Open a new account with a new PFA",
            "Stop paying into pension for a year"
          ],
          "why": "A Retirement Savings Account and its PIN stay with you for life. They give the same PIN to every employer.",
          "hint": "Does the PIN change with the job?"
        },
        {
          "ask": "By when should a new starter have their terms in writing?",
          "options": [
            "Within three months, and ideally on day one",
            "At the end of probation",
            "Only if they ask"
          ],
          "why": "The Labour Act, s.7, sets three months as the limit. Giving it on day one avoids confusion.",
          "hint": "What does the Labour Act say?"
        }
      ]
    },
    {
      "code": "ON-04",
      "title": "Teach the job",
      "when": "In the first weeks",
      "aim": "Teach the job in steps people remember, and check they can do it on their own.",
      "facts": [
        [
          "Who",
          "The manager and whoever trains"
        ],
        [
          "Where",
          "On the job"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A way to teach any task"
        ]
      ],
      "slides": [
        {
          "title": "Show, try, check",
          "points": [
            "**Show** the task once, slowly, saying what you’re doing and why.",
            "Let them **try** it while you watch. Don’t take over.",
            "**Check**: ask them to tell you the steps back, then do it again without help.",
            "Only then let them do it alone. Come back later to see how it’s going."
          ],
          "picture": {
            "on": "paper",
            "alt": "Show, try, check: the three steps of teaching a task, with a final check later",
            "body": [
              {
                "is": "head",
                "title": "Teaching a task"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "1. Show",
                    "value": "Slowly, saying why",
                    "mark": 1
                  },
                  {
                    "text": "2. Try",
                    "value": "You watch, they do",
                    "mark": 2
                  },
                  {
                    "text": "3. Check",
                    "value": "Tell it back, do it again",
                    "mark": 3
                  },
                  {
                    "text": "Later",
                    "value": "Come back and see",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "One thing at a time",
          "points": [
            "Teach the **most-used tasks first**: serving, the till, finding stock.",
            "Leave rare things, like stock counts and returns, until they’re confident with the basics.",
            "Give them the **Learn courses** for their job in Centa HR, so they can go back over it."
          ],
          "picture": {
            "on": "paper",
            "alt": "Tasks in teaching order: everyday tasks first, rare tasks later, with Learn courses alongside",
            "body": [
              {
                "is": "head",
                "title": "What to teach when"
              },
              {
                "is": "table",
                "cols": [
                  "Week",
                  "Tasks"
                ],
                "rows": [
                  [
                    {
                      "text": "Week 1",
                      "mark": 1
                    },
                    {
                      "text": "Greeting, finding stock, prices"
                    }
                  ],
                  [
                    {
                      "text": "Week 2",
                      "mark": 1
                    },
                    {
                      "text": "The till, payments, receipts"
                    }
                  ],
                  [
                    {
                      "text": "Month 2",
                      "mark": 2
                    },
                    {
                      "text": "Returns, stock counts"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Learn: Customer Service: Essentials, and SalesCenta: Till",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Mistakes are part of learning",
          "points": [
            "Expect mistakes. Correct them **quietly and quickly**, not in front of customers.",
            "Say what to do, not just what was wrong: “Next time, count the change back onto the counter.”",
            "Notice what they’re getting **right**, too. It tells them what to keep doing."
          ],
          "picture": {
            "on": "paper",
            "alt": "A correction in front of a customer next to a quiet correction that says what to do next time",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "In front of customers",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“No! That’s wrong again.”"
                          }
                        ]
                      }
                    ],
                    "mark": 1,
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Quietly, after",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“Next time, count the change onto the counter.”",
                            "mark": 2
                          },
                          {
                            "text": "“Your greeting was great. Keep that.”",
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
        }
      ],
      "never": [
        "Leave someone to “pick it up” with no one showing them.",
        "Correct a new starter in front of customers."
      ],
      "trouble": [
        [
          "They keep making the same mistake",
          "Show it again, slower, and check they understand why it matters."
        ],
        [
          "The trainer is too busy",
          "Book a set time, even 20 minutes, so it actually happens."
        ]
      ],
      "rules": [
        "New staff complete {courses|Which Learn courses|Customer Service: Essentials, and Health and Safety at Work} within {within|By when|their first month}."
      ],
      "remember": {
        "rule": "Show, try, check. One thing at a time.",
        "turn": "Pick one task your new starter finds hard. Teach it again today with show, try, check."
      },
      "questions": [
        {
          "ask": "You’ve shown a new starter how to do a refund. What next?",
          "options": [
            "Let them do one while you watch",
            "Leave them to do refunds alone",
            "Show them three more times"
          ],
          "why": "Show, then let them try while you watch, then check. Watching isn’t the same as doing.",
          "hint": "What comes after show?"
        },
        {
          "ask": "A new starter gives the wrong change while a customer waits. What do you do?",
          "options": [
            "Fix it calmly, then explain quietly afterwards",
            "Tell them off in front of the customer",
            "Say nothing, to keep things moving"
          ],
          "why": "Put it right for the customer, then teach in private. Embarrassment doesn’t teach.",
          "hint": "Where do people learn best?"
        }
      ]
    },
    {
      "code": "ON-05",
      "title": "Set the probation goals",
      "when": "In the first week",
      "aim": "Agree what success looks like by the end of probation, so they know how they’ll be judged.",
      "facts": [
        [
          "Who",
          "The manager and the new starter"
        ],
        [
          "Where",
          "A sit-down chat"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Three clear probation goals"
        ]
      ],
      "slides": [
        {
          "title": "What probation is",
          "points": [
            "A **trial period**, usually three to six months, set by the contract.",
            "It’s for **both sides**: you check they’re right for the job, they check the job is right for them.",
            "During probation the contract’s notice still applies. If it gives none, the Labour Act’s minimums do (s.11)."
          ],
          "picture": {
            "on": "paper",
            "alt": "Probation: a trial for both sides, its length from the contract, and notice still applying",
            "body": [
              {
                "is": "head",
                "title": "Probation"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Length",
                    "value": "3 months, from the contract",
                    "mark": 1
                  },
                  {
                    "text": "For",
                    "value": "You and them",
                    "mark": 2
                  },
                  {
                    "text": "Notice",
                    "value": "As the contract says (at least the Labour Act’s)",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Three clear goals",
          "points": [
            "Agree **three goals** in the first week, about the work itself.",
            "Make them clear enough to check: “Serves customers alone, with no till shortages in month three.”",
            "Write them down, and add them as **Tasks** in Centa HR so you both see progress."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three probation goals, specific enough to check, written down",
            "body": [
              {
                "is": "head",
                "title": "Chidi’s probation goals"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Serves customers alone by week 6",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "No till shortages in month 3",
                    "on": false,
                    "mark": 2
                  },
                  {
                    "text": "Knows prices for the top 50 items",
                    "on": false,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Added as Tasks in Centa HR.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Behaviour matters too",
          "points": [
            "Be clear about how you work: **on time**, honest with cash, polite to customers and colleagues.",
            "Explain the rules that end probation early, such as theft or violence.",
            "No surprises: if it’s important, say it now."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde explains timekeeping, honesty and the rules that matter most",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "We start at 8:30. If you’ll be late, call me before, not after.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Cash is counted with two people, every time. Theft ends employment straight away.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Chidi",
                    "text": "Understood."
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "If something’s not clear, ask me. No surprises either way.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Judge someone at the end of probation on things you never told them.",
        "Treat probation as a time when the rules don’t apply."
      ],
      "trouble": [
        [
          "The goals turn out to be unrealistic",
          "Change them early, together, and write down the new ones."
        ],
        [
          "They don’t understand a goal",
          "Show them what “good” looks like with a real example."
        ]
      ],
      "rules": [
        "Probation lasts {length|Probation length|3 months}. Notice during probation is {notice|Notice in probation|one week}."
      ],
      "remember": {
        "rule": "Clear goals, set early. No surprises.",
        "turn": "Write three probation goals for your newest team member, each one you could check."
      },
      "questions": [
        {
          "ask": "Which is the best probation goal?",
          "options": [
            "No till shortages in month three",
            "Works hard",
            "Has a good attitude"
          ],
          "why": "A clear goal can be checked. “Works hard” means different things to different people.",
          "hint": "Which one could you check?"
        },
        {
          "ask": "Does notice apply during probation?",
          "options": [
            "Yes: what the contract says, and at least the Labour Act’s minimum",
            "No: you can end it on the spot for any reason",
            "Only after the first month"
          ],
          "why": "Probation is still employment. The contract’s notice applies, and the Labour Act sets the minimum (s.11).",
          "hint": "Is probation still a job?"
        }
      ]
    },
    {
      "code": "ON-06",
      "title": "Check-ins that catch problems early",
      "when": "Every week or two during probation",
      "aim": "Hold short, regular check-ins, so problems are solved early and probation ends with no surprises.",
      "facts": [
        [
          "Who",
          "The manager and the new starter"
        ],
        [
          "Where",
          "A quiet corner, 15 minutes"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Four questions that work"
        ]
      ],
      "slides": [
        {
          "title": "Short and regular",
          "points": [
            "**Weekly** for the first month, then every two weeks. Fifteen minutes is enough.",
            "Keep the time, even when it’s busy. Cancelling tells them they don’t matter.",
            "Book the 30, 60 and 90-day reviews now, so they happen."
          ],
          "picture": {
            "on": "paper",
            "alt": "A check-in plan: weekly for a month, then fortnightly, with 30, 60 and 90-day reviews booked",
            "body": [
              {
                "is": "head",
                "title": "Check-ins: Chidi"
              },
              {
                "is": "table",
                "cols": [
                  "When",
                  "What"
                ],
                "rows": [
                  [
                    {
                      "text": "Weeks 1–4",
                      "mark": 1
                    },
                    {
                      "text": "15 minutes, every Friday"
                    }
                  ],
                  [
                    {
                      "text": "Weeks 5–12"
                    },
                    {
                      "text": "Every other Friday"
                    }
                  ],
                  [
                    {
                      "text": "Day 30, 60, 90",
                      "mark": 3
                    },
                    {
                      "text": "Review against the goals"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Kept, even on busy weeks.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Four questions",
          "points": [
            "“**What’s going well?**”",
            "“**What’s been hard or confusing?**”",
            "“**What do you need from me?**”",
            "Then share one thing they did well, and one thing to work on, with an example."
          ],
          "picture": {
            "on": "scene",
            "alt": "A check-in: what’s going well, what’s hard, what Chidi needs, and one strength and one thing to work on",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "What’s going well?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Chidi",
                    "text": "Customers. I like helping them find things."
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "What’s been hard?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Chidi",
                    "text": "Remembering prices."
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "What do you need from me?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Chidi",
                    "text": "A price list I can keep."
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Done. And your greeting is excellent. Next: count change back onto the counter.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Write it down",
          "points": [
            "Note **what was agreed**, and any actions for you or them.",
            "Look at the notes at the next check-in: did the actions happen?",
            "If there’s a real problem, say so **clearly and early**, with what needs to change and by when."
          ],
          "careful": "If you only raise a problem at the end of probation, it’s too late to fix, and unfair to judge them on it.",
          "picture": {
            "on": "paper",
            "alt": "Check-in notes: what was agreed, actions, and a clear concern with what needs to change by when",
            "body": [
              {
                "is": "head",
                "title": "Check-in, 29 January"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Agreed",
                    "value": "Price list for Chidi",
                    "mark": 1
                  },
                  {
                    "text": "Action: Tunde",
                    "value": "Print the list by Monday",
                    "mark": 2
                  },
                  {
                    "text": "Concern",
                    "value": "Late twice this week",
                    "mark": 3
                  },
                  {
                    "text": "Needs to change",
                    "value": "On time every day from Monday",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Save up concerns until the end of probation.",
        "Cancel check-ins because you’re busy."
      ],
      "trouble": [
        [
          "They say everything is fine, every time",
          "Ask about something specific: “How are you finding the till?”"
        ],
        [
          "They bring up a problem with a colleague",
          "Listen, thank them, and look into it. Don’t brush it off."
        ]
      ],
      "remember": {
        "rule": "Little and often. Say it early.",
        "turn": "Book weekly 15-minute check-ins with your newest team member for the next month."
      },
      "questions": [
        {
          "ask": "A new starter has been late three times in month one. When do you raise it?",
          "options": [
            "Now, at the next check-in, clearly and kindly",
            "At the end of probation",
            "Only if it happens again in month three"
          ],
          "why": "Raise it early, with what needs to change. It gives them a fair chance to fix it.",
          "hint": "When can they still fix it?"
        },
        {
          "ask": "Which question best opens a check-in?",
          "options": [
            "“What’s going well?”",
            "“Why haven’t you learnt the prices yet?”",
            "“Any problems? No? Good.”"
          ],
          "why": "Start with what’s going well. It relaxes people and makes the harder questions easier.",
          "hint": "How do you get an honest conversation going?"
        }
      ]
    },
    {
      "code": "ON-07",
      "title": "End of probation: confirm or end",
      "version": 2,
      "when": "In the last two weeks of probation",
      "aim": "Decide fairly on the evidence before the last day, tell them clearly, and put it in writing.",
      "facts": [
        [
          "Who",
          "The manager, with HR"
        ],
        [
          "Where",
          "A review meeting, and Centa HR"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A fair, clear decision"
        ]
      ],
      "slides": [
        {
          "title": "Decide on the evidence",
          "points": [
            "Look at the **goals** you set, your **check-in notes**, and what you’ve seen.",
            "Has the person met the goals, or are they close and improving?",
            "Decide **before** the last day, so there’s time to tell them properly."
          ],
          "picture": {
            "on": "paper",
            "alt": "Probation review: each goal met or not, check-in notes, and the decision",
            "body": [
              {
                "is": "head",
                "title": "Probation review: Chidi"
              },
              {
                "is": "table",
                "cols": [
                  "Goal",
                  "Result"
                ],
                "rows": [
                  [
                    {
                      "text": "Serves alone by week 6"
                    },
                    {
                      "tag": {
                        "text": "Met",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    {
                      "text": "No till shortages in month 3"
                    },
                    {
                      "tag": {
                        "text": "Met",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    {
                      "text": "Knows top 50 prices"
                    },
                    {
                      "tag": {
                        "text": "Nearly",
                        "tone": "amber",
                        "mark": 2
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Decision by 4 April. Probation ends 18 April.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Confirm or end",
          "points": [
            "**Confirm**: they’ve met the goals. Tell them, thank them, and confirm it in writing.",
            "**End**: they haven’t, despite support. Tell them in person, with the reason and the notice in the contract.",
            "**Don’t plan on extending.** In October 2024 the National Industrial Court said an employer confirms or ends at the agreed time. It treated someone kept on longer as confirmed.",
            "**Close, but not there?** Say so halfway through, while there’s time. If you’re still unsure near the end, ask HR before the date passes."
          ],
          "picture": {
            "on": "paper",
            "alt": "Two outcomes, confirm or end, both before the last day, and a halfway talk that leaves time to improve",
            "body": [
              {
                "is": "head",
                "title": "One end date, two outcomes"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Confirm",
                    "value": "Met the goals: in writing",
                    "mark": 1
                  },
                  {
                    "text": "End",
                    "value": "In person, with notice and the reason",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Kept on past the date? A court may say confirmed.",
                "tone": "red",
                "mark": 3
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Halfway: “Not on track yet. Here’s what must change.”",
                    "value": "3 March",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Record it in Centa HR",
          "points": [
            "Your recommendation goes to **Approvals**, as “Recommends confirming” or “Recommends ending employment”.",
            "Whoever approves can **Approve**, or **Send back** with a reason.",
            "Then confirm the outcome to the employee **in writing**, before the last day.",
            "You’ll also see a choice to **extend**. Ask HR before you use it."
          ],
          "picture": {
            "on": "phone",
            "alt": "A probation recommendation in Approvals: Recommends confirming, with Approve and Send back",
            "body": [
              {
                "is": "head",
                "title": "Approvals",
                "tag": {
                  "text": "Probation",
                  "tone": "grey"
                }
              },
              {
                "is": "card",
                "title": "Chidi Okafor · Probation",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Recommends confirming",
                        "strong": true,
                        "mark": 1
                      },
                      {
                        "text": "Ends 18 Apr"
                      }
                    ]
                  },
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Approve",
                        "mark": 2
                      },
                      {
                        "text": "Send back",
                        "mark": 2
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "Then: confirmation letter to Chidi.",
                "tone": "green",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Extend? HR first.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Let probation end without a decision or a word.",
        "Keep someone “on probation” past the date in their contract.",
        "End someone’s probation for something you never raised with them."
      ],
      "trouble": [
        [
          "You missed the end date",
          "Talk to HR today. They may already count as confirmed, so ending the job now means full notice and a fair process."
        ],
        [
          "They disagree with the decision",
          "Listen, explain the evidence, and tell them who they can appeal to."
        ]
      ],
      "rules": [
        "The decision is made by {who|Who decides at the end of probation|HR and the branch manager}, at least {days|How long before the end|two weeks} before probation ends."
      ],
      "remember": {
        "rule": "Evidence, decision, in writing.",
        "turn": "Check when your newest team member’s probation ends, and book their review two weeks before."
      },
      "questions": [
        {
          "ask": "Halfway through a six-month probation, someone is close but not there yet. What’s best?",
          "options": [
            "Tell them now what must change, and decide before the end date",
            "Wait, and extend their probation if you need to",
            "Say nothing, so they don’t worry"
          ],
          "why": "There’s still time to improve. Don’t count on extending: a court has said an employer confirms or ends at the agreed time.",
          "hint": "When is there still time to improve?"
        },
        {
          "ask": "What happens after you recommend confirming in Centa HR?",
          "options": [
            "It goes to Approvals; then you confirm in writing",
            "The person is told automatically by text",
            "Nothing: probation ends on its own"
          ],
          "why": "The recommendation is approved or sent back in Approvals, then you confirm the outcome to the employee in writing.",
          "hint": "Where do recommendations go?"
        }
      ]
    }
  ]
}$course$::jsonb, 16, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'onboarding-new-starters'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'onboarding-new-starters';

COMMIT;
