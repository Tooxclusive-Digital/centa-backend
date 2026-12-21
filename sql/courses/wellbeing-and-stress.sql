-- Publishes Wellbeing and Stress (wellbeing-and-stress), 7 lessons, as
-- number 20 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/wellbeing-and-stress.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('wellbeing-and-stress', $course${
  "slug": "wellbeing-and-stress",
  "title": "Wellbeing and Stress",
  "category": "Workplace skills",
  "summary": "How to notice stress in yourself and others, and what helps: pressure and stress, what causes it at work, looking after yourself, money worries, asking for help, supporting a colleague, and, for managers, building a team that copes.",
  "audience": "Everyone at work, with a lesson for managers",
  "suggestedRoles": [
    "all staff",
    "supervisor",
    "manager",
    "hr"
  ],
  "colour": "plum",
  "addedOn": "2026-12-21",
  "sample": "WB-01",
  "lessons": [
    {
      "code": "WB-01",
      "title": "Pressure and stress",
      "when": "Any time work feels too much",
      "aim": "Tell the difference between healthy pressure and stress, and spot the signs early.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "At work and at home"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "The early signs of stress"
        ]
      ],
      "slides": [
        {
          "title": "Pressure isn’t the same as stress",
          "points": [
            "**Pressure** can help: a busy Saturday, a target, a deadline. It sharpens us, then it passes.",
            "**Stress** is when the pressure is more than we can cope with, for too long.",
            "Stress isn’t weakness. It can happen to anyone, in any job."
          ],
          "picture": {
            "on": "paper",
            "alt": "Pressure that sharpens and passes, next to stress that is too much for too long",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Pressure",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Busy, then passes"
                          },
                          {
                            "text": "Sharpens you"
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
                    "title": "Stress",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Too much, too long"
                          },
                          {
                            "text": "Wears you down"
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
                "text": "Anyone can feel it. It isn’t weakness.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "The signs",
          "points": [
            "**Body**: headaches, poor sleep, tiredness, stomach trouble, getting ill often.",
            "**Feelings**: worry, irritability, low mood, feeling overwhelmed.",
            "**Behaviour**: snapping at people, making mistakes, withdrawing, drinking or smoking more.",
            "One bad day isn’t stress. A **pattern over weeks** is the sign to act."
          ],
          "picture": {
            "on": "paper",
            "alt": "Signs of stress in the body, feelings and behaviour, and that a pattern over weeks matters",
            "body": [
              {
                "is": "head",
                "title": "Signs of stress"
              },
              {
                "is": "table",
                "cols": [
                  "In the…",
                  "You might notice"
                ],
                "rows": [
                  [
                    {
                      "text": "Body",
                      "mark": 1
                    },
                    {
                      "text": "Headaches, poor sleep, tiredness"
                    }
                  ],
                  [
                    {
                      "text": "Feelings",
                      "mark": 2
                    },
                    {
                      "text": "Worry, irritability, low mood"
                    }
                  ],
                  [
                    {
                      "text": "Behaviour",
                      "mark": 3
                    },
                    {
                      "text": "Snapping, mistakes, withdrawing"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "A pattern over weeks, not one bad day.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Check in with yourself",
          "points": [
            "Once a week, ask: **How am I sleeping? How’s my mood? Am I coping?**",
            "Notice what’s changed. Early signs are easier to deal with.",
            "If it’s been weeks, or it’s getting worse, talk to someone. You don’t have to wait until you can’t cope."
          ],
          "picture": {
            "on": "paper",
            "alt": "A weekly self check-in: sleep, mood, coping, and what to do if it’s been weeks",
            "body": [
              {
                "is": "head",
                "title": "Weekly check-in"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Sleeping okay?",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "Mood okay?",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Coping with work?",
                    "on": false,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Changed for weeks? Talk to someone.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Notice what’s different.",
                "tone": "grey",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Tell yourself stress is a weakness.",
        "Wait until you can’t cope before you talk to anyone."
      ],
      "trouble": [
        [
          "You can’t sleep for worrying",
          "Write the worries down before bed, and talk to someone you trust the next day."
        ],
        [
          "You feel like this most days",
          "See a doctor or use your HMO. Stress that lasts can affect your health."
        ]
      ],
      "remember": {
        "rule": "Notice it early. Talk about it.",
        "turn": "Take the weekly check-in now: how are you sleeping, how’s your mood, are you coping?"
      },
      "questions": [
        {
          "ask": "Which is the clearest sign of stress, not just pressure?",
          "options": [
            "Poor sleep and low mood for several weeks",
            "Feeling busy on a Saturday",
            "Being focused before a deadline"
          ],
          "why": "Pressure passes. Stress is when signs carry on for weeks and wear you down.",
          "hint": "How long has it lasted?"
        },
        {
          "ask": "What’s true about stress?",
          "options": [
            "It can happen to anyone, in any job",
            "It only affects weak people",
            "It always goes away on its own"
          ],
          "why": "Stress is a common response to too much pressure. Anyone can feel it, and it often needs action.",
          "hint": "Who can it affect?"
        }
      ]
    },
    {
      "code": "WB-02",
      "title": "What causes stress at work",
      "when": "When you’re working out what’s wrong",
      "aim": "Know the common causes of stress at work, and which ones you can change or ask about.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "At work"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Your stress, named"
        ]
      ],
      "slides": [
        {
          "title": "The common causes",
          "points": [
            "**Too much work**, or work that’s too hard without help.",
            "**No say** in how or when you do it.",
            "**Little support** from your manager or colleagues.",
            "**Difficult relationships**: conflict, bullying, rude customers.",
            "**Unclear job**, or big changes nobody explains."
          ],
          "picture": {
            "on": "paper",
            "alt": "Five common causes of stress at work: too much, no say, little support, difficult relationships, unclear role or change",
            "body": [
              {
                "is": "head",
                "title": "Common causes"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Too much work",
                    "mark": 1
                  },
                  {
                    "text": "No say",
                    "mark": 2
                  },
                  {
                    "text": "Little support",
                    "mark": 3
                  },
                  {
                    "text": "Difficult relationships",
                    "mark": 4
                  },
                  {
                    "text": "Unclear job or change",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Outside work counts too",
          "points": [
            "**Money**, family, health, a long commute, traffic and power cuts all add up.",
            "They don’t stay at the door. They affect how we feel at work.",
            "You don’t have to share the details, but it helps your manager to know you’re having a hard time."
          ],
          "picture": {
            "on": "paper",
            "alt": "Pressures from outside work: money, family, health, commute and power cuts, all adding up",
            "body": [
              {
                "is": "head",
                "title": "It all adds up"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Money worries",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Family or health",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Long commute, traffic",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "No light, no sleep",
                    "on": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "You don’t have to share details.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "note",
                "text": "It comes to work with us.",
                "tone": "grey",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Change what you can",
          "points": [
            "Write down what’s causing the stress. Then sort it: **can change**, **can ask about**, **can’t change**.",
            "Act on the first two. Asking your manager for help with workload is a fair request.",
            "For what you can’t change, focus on looking after yourself."
          ],
          "picture": {
            "on": "paper",
            "alt": "Causes sorted into can change, can ask about, and can’t change",
            "body": [
              {
                "is": "head",
                "title": "Sort it"
              },
              {
                "is": "table",
                "cols": [
                  "Cause",
                  "What I can do"
                ],
                "rows": [
                  [
                    {
                      "text": "Late nights on WhatsApp",
                      "mark": 1
                    },
                    {
                      "text": "Can change: phone off by 10"
                    }
                  ],
                  [
                    {
                      "text": "Too many tills to cover",
                      "mark": 2
                    },
                    {
                      "text": "Can ask: talk to my manager"
                    }
                  ],
                  [
                    {
                      "text": "The traffic",
                      "mark": 3
                    },
                    {
                      "text": "Can’t change: podcast, leave earlier"
                    }
                  ]
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Ignore stress and hope it goes away.",
        "Feel you have to explain your private life to get help."
      ],
      "trouble": [
        [
          "Your workload is the cause",
          "Ask your manager to help you prioritise. Say what you can and can’t finish."
        ],
        [
          "A colleague or manager is the cause",
          "If it’s bullying, see Respect at Work, and talk to HR."
        ]
      ],
      "remember": {
        "rule": "Name it. Change what you can.",
        "turn": "Write down your three biggest causes of stress and sort them: change, ask, or can’t change."
      },
      "questions": [
        {
          "ask": "Your stress comes from too much work. What can you do?",
          "options": [
            "Ask your manager to help you prioritise",
            "Work through lunch every day",
            "Say nothing and keep going"
          ],
          "why": "Workload is something you can ask about. A manager can help decide what matters most.",
          "hint": "Is it something you can ask about?"
        },
        {
          "ask": "Do you have to tell your manager the details of a family problem to get support?",
          "options": [
            "No: it’s enough to say you’re having a hard time",
            "Yes, every detail",
            "Yes, or they won’t help"
          ],
          "why": "You can keep the details private. Letting them know you’re struggling is enough to start.",
          "hint": "Whose private life is it?"
        }
      ]
    },
    {
      "code": "WB-03",
      "title": "Looking after yourself",
      "when": "Every day",
      "aim": "Build small daily habits that protect your energy and mood.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "At work and at home"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Small habits that help"
        ]
      ],
      "slides": [
        {
          "title": "The basics matter most",
          "points": [
            "**Sleep**: most adults need seven to nine hours. Keep the same times, even at weekends.",
            "**Eat and drink**: a proper meal, and plenty of water, especially in the heat.",
            "**Move**: a walk, stretching, anything. Even ten minutes lifts mood."
          ],
          "picture": {
            "on": "paper",
            "alt": "The basics: seven to nine hours’ sleep, proper meals and water, and some movement",
            "body": [
              {
                "is": "head",
                "title": "The basics"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Sleep",
                    "value": "7–9 hours, same times",
                    "mark": 1
                  },
                  {
                    "text": "Food and water",
                    "value": "A proper meal, plenty of water",
                    "mark": 2
                  },
                  {
                    "text": "Move",
                    "value": "10 minutes is enough to help",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Take your breaks",
          "points": [
            "Take your **break**, away from the till or desk if you can. You come back sharper.",
            "Take your **leave**. Rest is part of doing the job well.",
            "After work, **switch off**: mute work groups when you’re off, unless you’re on call."
          ],
          "picture": {
            "on": "phone",
            "alt": "A work group muted after hours, with a note to take breaks and leave",
            "body": [
              {
                "is": "head",
                "title": "Ireti Ikeja team"
              },
              {
                "is": "note",
                "text": "Muted until 8:00 AM",
                "tone": "grey",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Took lunch away from the till today.",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Annual leave booked: 12–14 January.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "What keeps you going",
          "points": [
            "**People**: time with friends and family, even a quick call.",
            "**Meaning**: faith, community, hobbies, whatever matters to you.",
            "**Small wins**: notice one thing that went well each day."
          ],
          "picture": {
            "on": "paper",
            "alt": "What keeps you going: people, meaning, and noticing small wins",
            "body": [
              {
                "is": "head",
                "title": "Keeps me going"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Called my sister",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Choir practice on Thursday",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Today: a customer thanked me by name",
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
        "Skip every break to look busy.",
        "Rely on alcohol, energy drinks or no sleep to get through."
      ],
      "trouble": [
        [
          "No light at night, so you can’t sleep",
          "Cool the room as best you can, keep the same bedtime, and rest even if sleep comes late."
        ],
        [
          "You’re too busy to take a break",
          "Tell your supervisor. Short breaks are part of safe, good work."
        ]
      ],
      "remember": {
        "rule": "Sleep, eat, move, rest.",
        "turn": "Choose one habit for this week: a fixed bedtime, a real lunch break, or a ten-minute walk."
      },
      "questions": [
        {
          "ask": "How much sleep do most adults need?",
          "options": [
            "Seven to nine hours",
            "Four or five hours",
            "As little as you can manage"
          ],
          "why": "Most adults need seven to nine hours. Too little affects mood, health and mistakes at work.",
          "hint": "It’s more than most people get."
        },
        {
          "ask": "You’re off work, and the team group keeps buzzing. What helps?",
          "options": [
            "Mute it until your next shift, unless you’re on call",
            "Reply to everything straight away",
            "Leave the group for good"
          ],
          "why": "Switching off protects your rest. Muting keeps you in the group without being on all the time.",
          "hint": "You’re off."
        }
      ]
    },
    {
      "code": "WB-04",
      "title": "Money worries",
      "when": "When money is tight",
      "aim": "Take control of money stress with a simple plan, and avoid the traps that make it worse.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "At home and at work"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A simple money plan"
        ]
      ],
      "slides": [
        {
          "title": "Know where it goes",
          "points": [
            "Write down your **pay**, then what has to be paid: rent, transport, food, school fees, family.",
            "Write down what you **spend** in a week. Small things add up: data, snacks, transfers.",
            "Seeing it on paper makes it easier to decide what to change."
          ],
          "picture": {
            "on": "paper",
            "alt": "A simple monthly budget: take-home pay, must-pays, spending and what’s left",
            "body": [
              {
                "is": "head",
                "title": "My month"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Take-home",
                    "value": "₦120,000",
                    "strong": true,
                    "mark": 1
                  },
                  {
                    "text": "Rent (monthly share)",
                    "value": "– ₦35,000",
                    "mark": 1
                  },
                  {
                    "text": "Transport",
                    "value": "– ₦25,000",
                    "mark": 1
                  },
                  {
                    "text": "Food",
                    "value": "– ₦35,000",
                    "mark": 1
                  },
                  {
                    "text": "Data, snacks, transfers",
                    "value": "– ₦18,000",
                    "mark": 2
                  },
                  {
                    "text": "Left",
                    "value": "₦7,000",
                    "strong": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Be careful with loan apps",
          "points": [
            "Quick loan apps can charge **very high** interest and fees. Read the total before you agree.",
            "Only use lenders **registered with the FCCPC**. Its 2025 rules ban shaming borrowers or contacting your phone contacts.",
            "If a lender harasses you or your contacts, report it to the **FCCPC**."
          ],
          "careful": "Borrowing from one app to repay another is a trap that grows fast. Talk to someone before it gets that far.",
          "picture": {
            "on": "phone",
            "alt": "A loan app offer with the total to repay, and a check that the lender is registered with the FCCPC",
            "body": [
              {
                "is": "head",
                "title": "Loan offer"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Borrow",
                    "value": "₦30,000"
                  },
                  {
                    "text": "Repay in 14 days",
                    "value": "₦42,000",
                    "strong": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "That’s ₦12,000 in 2 weeks. Read the total.",
                "tone": "red",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Check: registered with the FCCPC?",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Harassed? Report it to the FCCPC.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Better options",
          "points": [
            "A **salary advance** from work, if your company offers one, repaid from your pay with no surprises.",
            "Your **cooperative**, if you’re in one.",
            "A small **emergency fund**, even ₦2,000 a week, so the next surprise isn’t a crisis.",
            "Talk to HR early if money worries are affecting your work. It isn’t shameful."
          ],
          "picture": {
            "on": "paper",
            "alt": "Better options: a salary advance, the cooperative, a small emergency fund, and talking to HR",
            "body": [
              {
                "is": "head",
                "title": "Better options"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Salary advance in Centa HR",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Cooperative loan",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Save ₦2,000 a week",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Talk to HR early",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Borrow from one loan app to repay another.",
        "Give a loan app access to your contacts and photos."
      ],
      "trouble": [
        [
          "A loan app is messaging your contacts",
          "Report it to the FCCPC, and tell HR if it’s reaching your workplace."
        ],
        [
          "You can’t make rent this month",
          "Talk to your landlord early, and ask HR about a salary advance."
        ]
      ],
      "rules": [
        "Staff can ask for a salary advance of up to {limit|Largest advance|one month’s salary}, repaid over {months|Longest repayment|3 months}."
      ],
      "remember": {
        "rule": "Know where it goes. Borrow wisely.",
        "turn": "Write down what you spent this week. Find one thing you could cut to start an emergency fund."
      },
      "questions": [
        {
          "ask": "A loan app offers ₦30,000 now, ₦42,000 back in 14 days. What should you do first?",
          "options": [
            "Look at the total cost, and check it’s registered with the FCCPC",
            "Take it: it’s quick",
            "Take it and borrow from another app to repay"
          ],
          "why": "That’s ₦12,000 in two weeks. Check the cost and that the lender is registered before deciding.",
          "hint": "How much does it really cost?"
        },
        {
          "ask": "A lender is sending messages to your contacts about your debt. What can you do?",
          "options": [
            "Report it to the FCCPC: it’s against the rules",
            "Nothing: they’re allowed",
            "Delete your contacts"
          ],
          "why": "The FCCPC’s 2025 rules ban lenders from shaming borrowers or contacting their contacts.",
          "hint": "Who regulates digital lenders?"
        }
      ]
    },
    {
      "code": "WB-05",
      "title": "Asking for help",
      "when": "When you’re struggling",
      "aim": "Know who you can talk to, what to say, and what kind of support you can ask for.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "At work and outside"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Who to talk to, and what to say"
        ]
      ],
      "slides": [
        {
          "title": "Who you can talk to",
          "points": [
            "Someone you **trust**: a friend, family member or faith leader.",
            "Your **manager** or **HR**, about how work could help.",
            "A **doctor**, through your HMO if you have one, if it’s affecting your health."
          ],
          "picture": {
            "on": "paper",
            "alt": "Who to talk to: someone you trust, your manager or HR, and a doctor through your HMO",
            "body": [
              {
                "is": "head",
                "title": "Who to talk to"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Someone you trust",
                    "value": "Friend, family, faith leader",
                    "mark": 1
                  },
                  {
                    "text": "Manager or HR",
                    "value": "How work could help",
                    "mark": 2
                  },
                  {
                    "text": "A doctor",
                    "value": "Through your HMO",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What to say to your manager",
          "points": [
            "Choose a **private** moment: “Can I have ten minutes?”",
            "Say how it’s affecting you at work: “I’m struggling to keep up, and I’m not sleeping.”",
            "Say what might help: fewer late shifts for a while, help with priorities, a few days’ leave.",
            "You choose how much to share."
          ],
          "picture": {
            "on": "scene",
            "alt": "Amaka asks Tunde for ten minutes, says she’s struggling, and suggests what would help",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Amaka",
                    "text": "Can I have ten minutes, in private?",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Amaka",
                    "text": "I’m struggling to keep up, and I’m not sleeping well. Things are hard at home.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Amaka",
                    "text": "Could I have fewer late shifts for a few weeks?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Tunde",
                    "text": "Thank you for telling me. Yes, let’s sort that out."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "It stays private",
          "points": [
            "Your health is **sensitive information**. It’s shared only with people who need to know, with your agreement (NDPA 2023).",
            "Your manager shouldn’t tell the team why your shifts changed.",
            "Asking for help shouldn’t count against you. If it does, talk to HR."
          ],
          "picture": {
            "on": "paper",
            "alt": "Health information shared only with those who need to know, and not with the team",
            "body": [
              {
                "is": "head",
                "title": "Who knows"
              },
              {
                "is": "table",
                "cols": [
                  "Person",
                  "Knows"
                ],
                "rows": [
                  [
                    {
                      "text": "Tunde, manager"
                    },
                    {
                      "text": "Struggling, fewer late shifts",
                      "mark": 1
                    }
                  ],
                  [
                    {
                      "text": "HR"
                    },
                    {
                      "text": "Shift change, if needed"
                    }
                  ],
                  [
                    {
                      "text": "The team",
                      "mark": 2
                    },
                    {
                      "text": "Only that the rota changed"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Asking for help never counts against you.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Think you have to cope alone.",
        "Share a colleague’s health with others."
      ],
      "trouble": [
        [
          "You can’t talk to your manager",
          "Talk to HR, or another manager you trust."
        ],
        [
          "You feel you can’t go on",
          "Tell someone now. If you’re in danger, call 112."
        ]
      ],
      "rules": [
        "Staff can talk in confidence to {who|Who staff can talk to|Mrs Bello in HR} about anything affecting their wellbeing."
      ],
      "remember": {
        "rule": "Talk to someone. You choose what to share.",
        "turn": "Think of who you would talk to if work felt too much. Save their number somewhere easy to find."
      },
      "questions": [
        {
          "ask": "You tell your manager you’re struggling. Who should they tell?",
          "options": [
            "Only those who need to know, with your agreement",
            "The whole team, so they understand",
            "Everyone in the company group"
          ],
          "why": "Health is sensitive information. It’s shared only where needed, with your agreement.",
          "hint": "Whose information is it?"
        },
        {
          "ask": "What’s a reasonable thing to ask your manager for when you’re struggling?",
          "options": [
            "Fewer late shifts for a few weeks",
            "Six months off at full pay",
            "Nothing: managers can’t help"
          ],
          "why": "Small, time-limited changes, like shifts or priorities, are fair requests that often help.",
          "hint": "What would help and be fair?"
        }
      ]
    },
    {
      "code": "WB-06",
      "title": "Supporting a colleague",
      "when": "When a colleague seems to be struggling",
      "aim": "Notice when a colleague is struggling, start a kind conversation, and help them get support.",
      "facts": [
        [
          "Who",
          "Everyone"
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
          "Notice, ask, listen, help"
        ]
      ],
      "flow": {
        "stages": [
          "Notice",
          "Ask",
          "Listen",
          "Help"
        ],
        "to": "Help"
      },
      "slides": [
        {
          "title": "Notice and ask",
          "points": [
            "Notice changes: quieter, short-tempered, late, tired, making mistakes.",
            "Find a **private** moment and ask: “**How are you, really?**”",
            "If they say “fine”, ask again gently: “You’ve seemed a bit down this week.”"
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada notices Kunle seems quiet, asks how he really is, and asks again gently",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Kunle, how are you, really?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "I’m fine."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You’ve seemed a bit down this week. I’m happy to listen.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "My dad’s been ill. It’s a lot."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Quieter and tired all week.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Listen, don’t fix",
          "points": [
            "**Listen** more than you talk. Let silences happen.",
            "Don’t judge or rush to advice. “That sounds really hard” helps more than “Just think positive.”",
            "Ask what would help them, rather than guessing."
          ],
          "picture": {
            "on": "paper",
            "alt": "What not to say and what helps when someone opens up",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Doesn’t help",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“Just think positive.”",
                            "mark": 2
                          },
                          {
                            "text": "“Others have it worse.”"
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
                    "title": "Helps",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“That sounds really hard.”",
                            "mark": 2
                          },
                          {
                            "text": "“What would help right now?”",
                            "mark": 3
                          }
                        ]
                      }
                    ],
                    "way": "right"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Listen more than you talk.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Help them get support",
          "points": [
            "Encourage them to talk to their **manager**, **HR** or a **doctor**. Offer to go with them.",
            "Keep what they told you **private**, unless they’re in danger.",
            "Check in again in a few days."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada encourages Kunle to talk to Tunde, offers to go with him, and says she’ll check in",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Would it help to tell Tunde? He might change your shifts while your dad’s ill.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can come with you if you like.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "Maybe. Thank you."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I won’t tell anyone else. I’ll check in on Friday.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "If they might be in danger",
          "points": [
            "If someone talks about **ending their life** or seems in danger, **take it seriously**. Asking about it directly doesn’t make it more likely.",
            "**Don’t leave them alone.** Stay with them, and get help.",
            "Call **112** if there’s immediate danger. Tell your manager or HR straight away."
          ],
          "careful": "This is the one time you don’t keep it private. Their safety comes first.",
          "picture": {
            "on": "paper",
            "alt": "If someone may be in danger: take it seriously, stay with them, call 112 and tell a manager",
            "body": [
              {
                "is": "head",
                "title": "If someone is in danger"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Take it seriously; ask directly",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Stay with them",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Call 112",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Tell a manager or HR now",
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
        "Gossip about what a colleague told you.",
        "Leave someone alone if they might be in danger."
      ],
      "trouble": [
        [
          "They don’t want to talk",
          "Respect it, and let them know you’re there if they change their mind."
        ],
        [
          "It’s affecting you too",
          "Look after yourself. Talk to someone about it, without sharing their details."
        ]
      ],
      "remember": {
        "rule": "Notice, ask twice, listen, help.",
        "turn": "Is anyone on your team quieter than usual? Find a private moment this week to ask how they really are."
      },
      "questions": [
        {
          "ask": "A colleague says “I’m fine” but has seemed low all week. What do you do?",
          "options": [
            "Ask again gently, and say you’re happy to listen",
            "Take “fine” and move on",
            "Tell the team they seem low"
          ],
          "why": "People often say “fine” at first. Asking again, kindly, shows you really want to know.",
          "hint": "Do you believe the first answer?"
        },
        {
          "ask": "A colleague tells you they don’t want to live any more. What do you do?",
          "options": [
            "Take it seriously, stay with them, and get help now",
            "Keep it secret, as they asked",
            "Tell them to cheer up"
          ],
          "why": "Their safety comes first. Stay with them, call 112 if they’re in danger, and tell a manager or HR.",
          "hint": "What matters most right now?"
        }
      ]
    },
    {
      "code": "WB-07",
      "title": "For managers: a team that copes",
      "when": "All the time, if you manage people",
      "aim": "Reduce the causes of stress in your team, spot it early, and support people fairly and lawfully.",
      "facts": [
        [
          "Who",
          "Managers and supervisors"
        ],
        [
          "Where",
          "Your team"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "What managers can do"
        ]
      ],
      "slides": [
        {
          "title": "Prevent what you can",
          "points": [
            "**Workload**: plan rotas so nobody is always on the worst shifts. Cover sick days.",
            "**Control**: let people have a say in how they work, and in their shifts where you can.",
            "**Clarity**: make sure everyone knows their job, and explain changes before they happen.",
            "**Recognition**: thank people, specifically and often."
          ],
          "picture": {
            "on": "paper",
            "alt": "What managers can control: fair workload, a say, clarity and recognition",
            "body": [
              {
                "is": "head",
                "title": "What you can control"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Workload",
                    "value": "Fair rotas, cover",
                    "mark": 1
                  },
                  {
                    "text": "Control",
                    "value": "A say in shifts",
                    "mark": 2
                  },
                  {
                    "text": "Clarity",
                    "value": "Changes explained first",
                    "mark": 3
                  },
                  {
                    "text": "Recognition",
                    "value": "Thanks, specific and often",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Spot it, and talk",
          "points": [
            "Watch for change: more sick days, mistakes, lateness, short temper, withdrawing.",
            "Talk **privately and kindly** first: “I’ve noticed you seem tired. How are you?”",
            "Don’t jump to discipline when the cause may be stress. Find out first."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde notices Kunle’s mistakes, asks privately how he is, and holds off on discipline",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Kunle, I’ve noticed a few till mistakes this week, and you seem tired. How are you?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "My dad’s in hospital. I’m going every night."
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "I’m sorry. Let’s look at your shifts.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "More mistakes, tired, quieter.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Support, fairly",
          "points": [
            "Agree **small, time-limited changes**: shifts, tasks, a few days’ leave. Review them in two weeks.",
            "Treat people with mental health conditions **fairly** at work. The National Mental Health Act 2021 protects their equal access to employment.",
            "Keep health details **private**, and record only what’s needed."
          ],
          "picture": {
            "on": "paper",
            "alt": "A support plan: changed shifts for four weeks, reviewed in two, and kept private",
            "body": [
              {
                "is": "head",
                "title": "Support plan: Kunle"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Change",
                    "value": "Early shifts only",
                    "mark": 1
                  },
                  {
                    "text": "For",
                    "value": "4 weeks",
                    "mark": 1
                  },
                  {
                    "text": "Review",
                    "value": "2 weeks",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Fair treatment: National Mental Health Act 2021.",
                "tone": "blue",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Health details: private.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "After a traumatic event",
          "points": [
            "A **robbery, violent customer or serious accident** at work can leave people shaken for weeks.",
            "Check on everyone involved, the same day and in the days after. Give time off if needed.",
            "Report it. The Employee’s Compensation Act 2010 can cover **mental stress** from a sudden, traumatic event at work (s.8)."
          ],
          "picture": {
            "on": "paper",
            "alt": "After a robbery: check on staff, give time off, and report it, since it may be covered",
            "body": [
              {
                "is": "head",
                "title": "After the robbery, 9 January"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Spoke to all 4 staff that day",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Time off offered",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Checked in again on Monday",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Reported: ECA 2010 can cover mental stress (s.8).",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "note",
                "text": "People can be shaken for weeks.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Discipline someone for performance without asking what’s going on.",
        "Tell the team about someone’s health."
      ],
      "trouble": [
        [
          "Several of your team are stressed",
          "Look at the causes: workload, rotas, change. Fix the system, not just the people."
        ],
        [
          "Someone needs more help than you can give",
          "Bring in HR, and encourage them to see a doctor."
        ]
      ],
      "rules": [
        "After any robbery or violent incident, {who|Who checks on staff|the store manager} checks on staff the same day and reports it to {report|Who it’s reported to|HR}."
      ],
      "remember": {
        "rule": "Prevent, notice, ask, support.",
        "turn": "Look at your rota. Is anyone always on the hardest shifts? Fix it for next week."
      },
      "questions": [
        {
          "ask": "A good worker is suddenly making mistakes and seems tired. What first?",
          "options": [
            "Ask privately how they are",
            "Give a written warning",
            "Move them to the worst shifts"
          ],
          "why": "A sudden change often has a reason. Ask first, then decide what support or action is right.",
          "hint": "What could have changed?"
        },
        {
          "ask": "After a robbery at work, a cashier is still shaken weeks later. What applies?",
          "options": [
            "Support her, and report it: the ECA 2010 can cover mental stress",
            "She should be over it by now",
            "Nothing: only physical injuries count"
          ],
          "why": "The Employee’s Compensation Act 2010, s.8, can cover mental stress from a sudden, traumatic event at work.",
          "hint": "Does injury cover only mean physical?"
        }
      ]
    }
  ]
}$course$::jsonb, 20, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'wellbeing-and-stress'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'wellbeing-and-stress';

COMMIT;
