-- Publishes Hiring and Interviewing (hiring-and-interviewing), 8 lessons, as
-- number 15 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/hiring-and-interviewing.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('hiring-and-interviewing', $course${
  "slug": "hiring-and-interviewing",
  "title": "Hiring and Interviewing",
  "category": "Management",
  "summary": "How to hire the right person, fairly and within the law: knowing what the job needs, writing an ad that works, shortlisting, structured interviews, the questions you must not ask, testing the real work, references and guarantors, and making the offer.",
  "audience": "Managers, supervisors and HR who hire",
  "suggestedRoles": [
    "manager",
    "supervisor",
    "hr",
    "store manager",
    "owner"
  ],
  "colour": "teal",
  "addedOn": "2026-12-21",
  "sample": "HI-04",
  "lessons": [
    {
      "code": "HI-01",
      "title": "Know what you’re hiring for",
      "when": "Before you advertise anything",
      "aim": "Write a short job brief, so you know exactly what the job needs and can judge every candidate against it.",
      "facts": [
        [
          "Who",
          "Whoever is hiring"
        ],
        [
          "Where",
          "Before the ad"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A one-page job brief"
        ]
      ],
      "slides": [
        {
          "title": "Start with the work, not the person",
          "points": [
            "What is the job **for**? One sentence: “Serve customers on the shop floor and keep it stocked and tidy.”",
            "What will they **do** each day and week? List the five or six main tasks.",
            "What does **good** look like after three months? That’s what you’re really hiring for."
          ],
          "picture": {
            "on": "paper",
            "alt": "A job brief: what the job is for, its main tasks, and what good looks like after three months",
            "body": [
              {
                "is": "head",
                "title": "Job brief: sales associate"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "What it’s for",
                    "value": "Serve customers, keep the floor stocked",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Greet and serve customers",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Restock shelves and check prices",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Take payments at the till",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Answer WhatsApp enquiries",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "After 3 months: serves alone, no till shortages, knows the stock.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Must-haves and nice-to-haves",
          "points": [
            "**Must-haves**: what they can’t do the job without. Keep it to three or four.",
            "**Nice-to-haves**: what would help, but you could teach.",
            "Ask of every must-have: “Is this really needed, or is it habit?” A degree for a till job usually isn’t.",
            "Never make age, sex, religion, tribe or marital status a requirement unless the job genuinely needs it."
          ],
          "careful": "Copying an old ad often copies old mistakes, such as “female, under 30”. Start from the brief instead.",
          "picture": {
            "on": "paper",
            "alt": "Must-haves kept to four, nice-to-haves that could be taught, and a requirement struck out because the job doesn’t need it",
            "body": [
              {
                "is": "head",
                "title": "What they need"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Must-haves",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Friendly with customers",
                            "on": true,
                            "mark": 1
                          },
                          {
                            "text": "Accurate with cash",
                            "on": true,
                            "mark": 1
                          },
                          {
                            "text": "Can stand all day",
                            "on": true,
                            "mark": 1
                          }
                        ]
                      }
                    ]
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Nice-to-haves",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Retail experience",
                            "on": false,
                            "mark": 2
                          },
                          {
                            "text": "Knows our products",
                            "on": false,
                            "mark": 2
                          }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "“Degree required”: not needed. Removed.",
                "tone": "amber",
                "mark": 3
              },
              {
                "is": "note",
                "text": "No age, sex or religion requirements.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Pay, hours and the deal",
          "points": [
            "Agree the **pay range** before you start. It must be at least the national minimum wage of **₦70,000 a month**.",
            "Be clear on **hours, days and location**: weekends, shifts, which branch.",
            "Note the extras: transport allowance, lunch, HMO, training.",
            "Get sign-off from whoever approves the budget **before** the ad goes out."
          ],
          "picture": {
            "on": "paper",
            "alt": "The deal: pay range, hours, location, extras and budget sign-off",
            "body": [
              {
                "is": "head",
                "title": "The deal"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Pay",
                    "value": "₦90,000 – ₦110,000 a month",
                    "mark": 1
                  },
                  {
                    "text": "Hours",
                    "value": "Mon–Sat, 8:30 to 5:30, one weekday off",
                    "mark": 2
                  },
                  {
                    "text": "Where",
                    "value": "Ikeja branch",
                    "mark": 2
                  },
                  {
                    "text": "Extras",
                    "value": "Transport, lunch, HMO",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Budget approved by Mrs Bello",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Advertise a job you haven’t got the budget or approval for.",
        "Set requirements that shut out people for reasons that have nothing to do with the job."
      ],
      "trouble": [
        [
          "You can’t agree the must-haves",
          "Ask what would make someone fail in the first month. That’s a must-have."
        ],
        [
          "The pay range is below the market",
          "Expect fewer good candidates, or offer something else: training, hours, growth."
        ]
      ],
      "rules": [
        "Every new job needs sign-off from {approver|Who approves new hires|the operations manager} before it is advertised."
      ],
      "remember": {
        "rule": "Brief first. Ad second.",
        "turn": "Think of the next job you’ll fill. Write its purpose in one sentence and its four must-haves."
      },
      "questions": [
        {
          "ask": "Which of these is a fair must-have for a cashier?",
          "options": [
            "Accurate with cash and change",
            "Under 30 years old",
            "Single, with no children"
          ],
          "why": "A must-have is something the job truly needs. Age and family status have nothing to do with handling cash well.",
          "hint": "What would make someone fail at the till?"
        },
        {
          "ask": "What’s the lowest monthly pay you can offer a full-time worker?",
          "options": [
            "₦70,000",
            "₦30,000",
            "Whatever the candidate accepts"
          ],
          "why": "The National Minimum Wage (Amendment) Act 2024 set the national minimum at ₦70,000 a month.",
          "hint": "There’s a national minimum."
        }
      ]
    },
    {
      "code": "HI-02",
      "title": "Write a job ad that works",
      "when": "When you’re ready to advertise",
      "aim": "Write an ad that tells the right people what the job is, what it pays and how to apply, and that stays within the law.",
      "facts": [
        [
          "Who",
          "Whoever writes the ad"
        ],
        [
          "Where",
          "WhatsApp, job boards, your door"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "An ad people can act on"
        ]
      ],
      "slides": [
        {
          "title": "What a good ad says",
          "points": [
            "A plain **job title** people search for: “Sales associate”, not “Customer delight ninja”.",
            "**Where, hours and pay.** Ads with pay get more of the right replies.",
            "The **main tasks** and the **must-haves**, from your brief.",
            "**How to apply**, and by when: one clear way."
          ],
          "picture": {
            "on": "phone",
            "alt": "A clear job ad: title, location, hours, pay, tasks, must-haves and how to apply",
            "body": [
              {
                "is": "head",
                "title": "We’re hiring: Sales associate",
                "tag": {
                  "text": "Ireti Stores",
                  "tone": "blue",
                  "mark": 1
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Where",
                    "value": "Ikeja",
                    "mark": 2
                  },
                  {
                    "text": "Hours",
                    "value": "Mon–Sat, one weekday off",
                    "mark": 2
                  },
                  {
                    "text": "Pay",
                    "value": "₦90,000 – ₦110,000 a month",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Serve customers and restock",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Friendly, accurate with cash",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Apply: send your CV to the HR email by 10 January.",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Words that keep it fair",
          "points": [
            "Describe the **work**, not the person: “Can stand for long shifts”, not “young and energetic”.",
            "Leave out sex, age, religion, tribe, state of origin and marital status. The Constitution protects against this discrimination (s.42).",
            "Say that you welcome applicants with disabilities, and that you’ll make reasonable adjustments."
          ],
          "picture": {
            "on": "paper",
            "alt": "Biased ad wording next to fair wording that describes the work",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Shuts people out",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“Female, 22–28”"
                          },
                          {
                            "text": "“Must be a Christian”"
                          },
                          {
                            "text": "“Single ladies only”"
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
                    "title": "Describes the work",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“Can stand for long shifts”",
                            "mark": 1
                          },
                          {
                            "text": "“Open to everyone”",
                            "mark": 2
                          },
                          {
                            "text": "“We welcome disabled applicants”",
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
          "title": "Never charge applicants",
          "points": [
            "**Never ask candidates to pay**: no “form fee”, “test fee” or “uniform deposit” to apply.",
            "Fake job ads using real company names are common. Post yours from an official account and say you **never charge**.",
            "Give one official way to apply, so candidates can tell your ad from a fake."
          ],
          "careful": "If a candidate says they were asked for money in your name, tell HR at once. Someone is running a scam with your company’s name.",
          "picture": {
            "on": "phone",
            "alt": "A fake ad asking for a ₦5,000 form fee, and the real ad saying it never charges",
            "body": [
              {
                "is": "head",
                "title": "Two ads"
              },
              {
                "is": "card",
                "title": "Fake",
                "body": [
                  {
                    "is": "note",
                    "text": "Pay ₦5,000 form fee to this account to be shortlisted.",
                    "tone": "red",
                    "mark": 1
                  }
                ],
                "way": "wrong"
              },
              {
                "is": "card",
                "title": "Real",
                "body": [
                  {
                    "is": "note",
                    "text": "We never charge to apply. Apply only through our HR email.",
                    "tone": "green",
                    "mark": 2
                  }
                ],
                "mark": 3,
                "way": "right"
              }
            ]
          }
        }
      ],
      "never": [
        "Put age, sex, religion, tribe or marital status in an ad.",
        "Charge candidates anything to apply or be interviewed."
      ],
      "trouble": [
        [
          "Hundreds of replies",
          "Ask for two short answers in the application, so you can shortlist quickly and fairly."
        ],
        [
          "Hardly any replies",
          "Check the pay is clear and fair, and share the ad through your staff."
        ]
      ],
      "rules": [
        "Job ads are posted only by {owner|Who posts job ads|HR}, on {where|Where we advertise|our WhatsApp channel and job boards}."
      ],
      "remember": {
        "rule": "Describe the work. Show the pay.",
        "turn": "Find your last job ad. Remove anything about age, sex or religion, and add the pay."
      },
      "questions": [
        {
          "ask": "Which line belongs in a job ad?",
          "options": [
            "“Can stand for long shifts”",
            "“Young and energetic”",
            "“Single ladies preferred”"
          ],
          "why": "Describe what the work needs. Age, sex and marital status shut out good people for no reason.",
          "hint": "Is it about the work, or the person?"
        },
        {
          "ask": "A candidate asks if they must pay a ₦5,000 test fee. What do you say?",
          "options": [
            "No, we never charge. Please report the request",
            "Yes, it covers the cost of the test",
            "Only if they’re shortlisted"
          ],
          "why": "Real employers don’t charge candidates. A request for money in your name is a scam.",
          "hint": "Who pays for hiring?"
        }
      ]
    },
    {
      "code": "HI-03",
      "title": "Shortlist fairly",
      "when": "When the applications come in",
      "aim": "Pick who to interview quickly, the same way for everyone, against the must-haves.",
      "facts": [
        [
          "Who",
          "Whoever shortlists"
        ],
        [
          "Where",
          "At your desk"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A shortlist you can explain"
        ]
      ],
      "slides": [
        {
          "title": "Score against the must-haves",
          "points": [
            "Make a simple sheet: one column for each **must-have**.",
            "Score every application the same way: **Yes**, **Maybe** or **No** for each.",
            "Interview those with the most Yeses. Write one line on why each person is in or out."
          ],
          "picture": {
            "on": "paper",
            "alt": "A shortlist sheet scoring each applicant against the must-haves, with a one-line reason",
            "body": [
              {
                "is": "head",
                "title": "Shortlist: sales associate"
              },
              {
                "is": "table",
                "cols": [
                  "Applicant",
                  "Customers",
                  "Cash",
                  "Decision"
                ],
                "rows": [
                  [
                    {
                      "text": "Applicant 1"
                    },
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green",
                        "mark": 2
                      }
                    },
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    },
                    {
                      "tag": {
                        "text": "Interview",
                        "tone": "blue",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    {
                      "text": "Applicant 2"
                    },
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    },
                    {
                      "tag": {
                        "text": "Maybe",
                        "tone": "amber",
                        "mark": 2
                      }
                    },
                    {
                      "tag": {
                        "text": "Interview",
                        "tone": "blue"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Applicant 3"
                    },
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red"
                      }
                    },
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red"
                      }
                    },
                    {
                      "tag": {
                        "text": "No: no customer work",
                        "tone": "grey",
                        "mark": 3
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "One column for each must-have.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "What not to judge on",
          "points": [
            "**Photos, names and addresses.** They tell you nothing about the job, and invite bias.",
            "**Gaps in a CV.** People care for family, study, get ill or lose jobs. Ask about it, don’t assume.",
            "**Fancy CVs.** A plain CV can hide a great worker.",
            "**Who referred them.** A friend’s cousin is shortlisted on the same scores as everyone else."
          ],
          "picture": {
            "on": "paper",
            "alt": "Four things not to judge a CV on: photo, gaps, design and who referred them",
            "body": [
              {
                "is": "head",
                "title": "Don’t judge on"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Their photo or name",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "A gap in their dates",
                    "on": false,
                    "mark": 2
                  },
                  {
                    "text": "How fancy the CV looks",
                    "on": false,
                    "mark": 3
                  },
                  {
                    "text": "Who sent them",
                    "on": false,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Two people, and a quick reply",
          "points": [
            "For important jobs, have **two people** shortlist separately, then compare.",
            "Shortlist within **a week** of the closing date. Good people get other offers.",
            "Tell people who aren’t shortlisted. A short, kind message protects your name."
          ],
          "picture": {
            "on": "phone",
            "alt": "A short, kind message telling an applicant they weren’t shortlisted",
            "body": [
              {
                "is": "head",
                "title": "Message to applicant"
              },
              {
                "is": "note",
                "text": "Thank you for applying to Ireti Stores. We’ve chosen other applicants for interview this time. We wish you well.",
                "tone": "grey",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Sent within a week of closing",
                "tone": "green",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Two shortlisters compared",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Shortlist on looks, names, tribe or where someone lives.",
        "Skip the scoring for someone you were asked to “help”."
      ],
      "trouble": [
        [
          "Too many good applicants",
          "Add one nice-to-have as a tie-breaker, and use it for everyone."
        ],
        [
          "Pressure to interview a friend’s relative",
          "They can apply like anyone else and are scored the same way."
        ]
      ],
      "rules": [
        "Shortlists for {roles|Which jobs|supervisor jobs and above} are done by two people."
      ],
      "remember": {
        "rule": "Same sheet, same scores, for everyone.",
        "turn": "Make a shortlist sheet now with one column for each must-have for your next job."
      },
      "questions": [
        {
          "ask": "A CV has a one-year gap. What’s the fair thing to do?",
          "options": [
            "Score it as normal, and ask about the gap at interview",
            "Reject it: gaps are a red flag",
            "Score it lower than the others"
          ],
          "why": "Gaps have many ordinary reasons. Judge on the must-haves, and ask if it matters.",
          "hint": "What might explain a gap?"
        },
        {
          "ask": "Your boss’s nephew applies. How is his application judged?",
          "options": [
            "Scored the same way as everyone else",
            "Put straight through to interview",
            "Passed to someone else to decide privately"
          ],
          "why": "Fair hiring means the same test for everyone. It also protects him from people saying he only got in through family.",
          "hint": "Is the sheet the same for everyone?"
        }
      ]
    },
    {
      "code": "HI-04",
      "title": "Run a structured interview",
      "when": "Every interview",
      "aim": "Ask everyone the same good questions, listen for evidence, and score fairly, so you pick on facts, not feelings.",
      "facts": [
        [
          "Who",
          "Every interviewer"
        ],
        [
          "Where",
          "In person or on a call"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Questions that find the truth"
        ]
      ],
      "flow": {
        "stages": [
          "Welcome",
          "Questions",
          "Their questions",
          "Score"
        ],
        "to": "Score"
      },
      "slides": [
        {
          "title": "Same questions, every time",
          "points": [
            "Write **five or six questions** from the must-haves before the first interview.",
            "Ask **every candidate the same ones**, in the same order. Follow up to dig deeper.",
            "Use “**Tell me about a time…**” questions. What someone did before is the best guide to what they’ll do."
          ],
          "picture": {
            "on": "paper",
            "alt": "Interview questions, each tied to a must-have, starting with Tell me about a time",
            "body": [
              {
                "is": "head",
                "title": "Interview: sales associate"
              },
              {
                "is": "table",
                "cols": [
                  "Must-have",
                  "Question"
                ],
                "rows": [
                  [
                    {
                      "text": "Customers",
                      "mark": 1
                    },
                    {
                      "text": "Tell me about a time you helped an unhappy customer.",
                      "mark": 3
                    }
                  ],
                  [
                    {
                      "text": "Cash",
                      "mark": 1
                    },
                    {
                      "text": "Tell me about a time your count didn’t balance. What did you do?",
                      "mark": 3
                    }
                  ],
                  [
                    {
                      "text": "Teamwork",
                      "mark": 1
                    },
                    {
                      "text": "Tell me about a time you helped a colleague who was behind."
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Every candidate, same questions, same order.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Listen for what they did",
          "points": [
            "Good answers have a **situation**, what **they** did, and the **result**.",
            "“We always…” or “I would…” isn’t evidence. Ask: “What did **you** do, that time?”",
            "Let silences run. People often add the useful part after a pause.",
            "Take short notes **as you go**, so you don’t rely on memory later."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde asks about a time with an unhappy customer, and follows up when the answer is vague",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Tell me about a time you helped an unhappy customer."
                  },
                  {
                    "from": "them",
                    "who": "Candidate",
                    "text": "We always try to keep customers happy.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Think of one time. What happened, and what did you do?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Candidate",
                    "text": "A woman’s blender broke after a week. I swapped it and called her the next day.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "And how did it end?"
                  },
                  {
                    "from": "them",
                    "who": "Candidate",
                    "text": "She came back and bought a kettle.",
                    "mark": 1
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Score straight after",
          "points": [
            "Score each answer **1 to 4** straight after the interview, before you speak to anyone else.",
            "Score the **answer**, not how much you liked them. Liking someone isn’t evidence.",
            "Compare candidates on the **scores**, then discuss. Write down why you chose who you chose."
          ],
          "careful": "People favour candidates like themselves: same school, same town, same jokes. The score sheet is your guard against it.",
          "picture": {
            "on": "paper",
            "alt": "A score sheet: each answer scored 1 to 4, totals compared, and the reason for the choice written down",
            "body": [
              {
                "is": "head",
                "title": "Scores"
              },
              {
                "is": "table",
                "cols": [
                  "Candidate",
                  "Customers",
                  "Cash",
                  "Team",
                  "Total"
                ],
                "rows": [
                  [
                    {
                      "text": "Candidate A"
                    },
                    {
                      "text": "4"
                    },
                    {
                      "text": "3"
                    },
                    {
                      "text": "3"
                    },
                    {
                      "text": "10",
                      "mark": 1
                    }
                  ],
                  [
                    {
                      "text": "Candidate B"
                    },
                    {
                      "text": "2"
                    },
                    {
                      "text": "4"
                    },
                    {
                      "text": "2"
                    },
                    {
                      "text": "8"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Chose A: strongest with customers, gave clear examples.",
                "tone": "green",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Scored on answers, not on liking.",
                "tone": "grey",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Make it a two-way conversation",
          "points": [
            "**Welcome** them, and say how long it will take and what happens next.",
            "Tell them honestly about the job: the hours, the busy days, the hard parts.",
            "Leave time for **their questions**. Good questions are a good sign.",
            "End by saying **when** they’ll hear from you, and keep to it."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde welcomes a candidate, is honest about Saturdays, and says when she will hear back",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Thanks for coming. This takes about 30 minutes.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Saturdays are our busiest day, and everyone works them.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Candidate",
                    "text": "How do new people learn the products?",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "You shadow Amaka for a week. We’ll call you by Friday.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Decide in the first five minutes and spend the rest proving yourself right.",
        "Ask different candidates different questions."
      ],
      "trouble": [
        [
          "The candidate is very nervous",
          "Start with an easy question about their last job, and give them time."
        ],
        [
          "Interviewers disagree",
          "Go back to the evidence for each score. Decide on that, not on who argues hardest."
        ]
      ],
      "rules": [
        "Every interview for {roles|Which jobs|any permanent job} has {panel|How many interviewers|two} interviewers."
      ],
      "remember": {
        "rule": "Same questions. Real examples. Score after.",
        "turn": "Write three “Tell me about a time…” questions for your next interview, one for each must-have."
      },
      "questions": [
        {
          "ask": "A candidate says “We always put the customer first.” What’s the best follow-up?",
          "options": [
            "“Tell me about one time. What did you do?”",
            "“Great, that’s what we want.”",
            "“Do you agree the customer is always right?”"
          ],
          "why": "Ask for a real example. What someone actually did is far better evidence than what they say they believe.",
          "hint": "Is that an example or a belief?"
        },
        {
          "ask": "When should you score a candidate’s answers?",
          "options": [
            "Straight after their interview, before talking to anyone",
            "At the end of the day, from memory",
            "After discussing them with the other interviewer"
          ],
          "why": "Scoring straight away, on your own, keeps it to the evidence. Memory and other people’s views change what you remember.",
          "hint": "When is the evidence freshest?"
        }
      ]
    },
    {
      "code": "HI-05",
      "title": "Questions you must not ask",
      "when": "Before every interview",
      "aim": "Know which questions are discriminatory or intrusive, why, and what to ask instead.",
      "facts": [
        [
          "Who",
          "Every interviewer"
        ],
        [
          "Where",
          "Interviews and application forms"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "What to ask instead"
        ]
      ],
      "slides": [
        {
          "title": "Off limits",
          "points": [
            "**Marriage, pregnancy and children**: “Are you married?”, “Do you plan to have children?”",
            "**Religion, tribe and state of origin**: “Which church do you attend?”, “Where’s your father from?”",
            "**Health and HIV status.** The HIV and AIDS (Anti-Discrimination) Act 2014 bans requiring an HIV test for a job.",
            "**Age**, except to check they’re old enough to work."
          ],
          "careful": "Turning someone down for any of these can be discrimination, and the National Industrial Court can award damages for it.",
          "picture": {
            "on": "paper",
            "alt": "Questions not to ask: marriage, pregnancy and children; religion, tribe and origin; health and HIV; age",
            "body": [
              {
                "is": "head",
                "title": "Don’t ask"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "“Are you married? Planning children?”",
                    "mark": 1
                  },
                  {
                    "text": "“Which church or mosque? Where are you from?”",
                    "mark": 2
                  },
                  {
                    "text": "“Have you had an HIV test?”",
                    "mark": 3
                  },
                  {
                    "text": "“How old are you?”",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What to ask instead",
          "points": [
            "Worried about **availability**? Ask everyone: “The job includes Saturdays and some late shifts. Can you work those?”",
            "Worried about **commitment**? Ask: “Where do you see yourself in two years?”",
            "Need to check **age**? Ask: “Are you 18 or over?”, and check ID at the offer."
          ],
          "picture": {
            "on": "paper",
            "alt": "Each worry turned into a fair question asked of everyone",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Instead of",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“Do you have small children?”"
                          },
                          {
                            "text": "“Will you get married soon?”"
                          },
                          {
                            "text": "“What year were you born?”"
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
                    "title": "Ask everyone",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“Can you work Saturdays and late shifts?”",
                            "mark": 1
                          },
                          {
                            "text": "“Where do you see yourself in two years?”",
                            "mark": 2
                          },
                          {
                            "text": "“Are you 18 or over?”",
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
          "title": "Disability: ask about the job",
          "points": [
            "Don’t ask “Do you have a disability?” Ask: “Can you do the main tasks, **with or without** some changes?”",
            "If they need a change, like a chair at the till or a ramp, talk it through. Most cost little.",
            "The Disabilities Act 2018 protects people with disabilities from discrimination at work."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde asks whether the candidate can do the tasks, and they agree on a stool at the till",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "The job is mostly at the till and on the floor. Can you do that, with or without some changes?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Candidate",
                    "text": "Yes. I’d need a stool at the till for long shifts.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "That’s easy. We’ll have one ready.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "If they bring it up",
          "points": [
            "Sometimes candidates tell you about their family, faith or health themselves.",
            "Thank them, **don’t write it down**, and move on to the job questions.",
            "It plays **no part** in the score."
          ],
          "picture": {
            "on": "paper",
            "alt": "Interview notes that leave out what the candidate shared about her pregnancy",
            "body": [
              {
                "is": "head",
                "title": "Interview notes"
              },
              {
                "is": "note",
                "text": "Mentioned she is expecting: not noted, not scored.",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Customers",
                    "value": "4 · Clear example with a refund"
                  },
                  {
                    "text": "Cash",
                    "value": "3 · Counts carefully"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Score: job answers only",
                "tone": "green",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Thanked her, moved on",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Ask about marriage, pregnancy, children, religion, tribe or state of origin.",
        "Ask for an HIV test, or any medical test unrelated to the job."
      ],
      "trouble": [
        [
          "A colleague asks a banned question",
          "Steer back to the job straight away, and talk to them privately afterwards."
        ],
        [
          "The job has a genuine requirement, such as a female guard to search women",
          "Check with HR first, and write down why the job needs it."
        ]
      ],
      "remember": {
        "rule": "Ask about the job, never the person’s life.",
        "turn": "Read your interview questions. Rewrite any that touch marriage, children, faith, tribe or health."
      },
      "questions": [
        {
          "ask": "You need someone who can work late shifts. What do you ask?",
          "options": [
            "“The job includes late shifts. Can you work those?”",
            "“Do you have children at home?”",
            "“Does your husband mind you working late?”"
          ],
          "why": "Ask everyone about the job’s real demands. Family questions are discriminatory and tell you nothing reliable.",
          "hint": "Is the question about the job, or their family?"
        },
        {
          "ask": "Can you make an HIV test part of your hiring process?",
          "options": [
            "No: the HIV and AIDS (Anti-Discrimination) Act 2014 bans it",
            "Yes, for jobs handling food",
            "Yes, if the candidate agrees"
          ],
          "why": "The Act bans requiring an HIV test as a condition of employment, and the National Industrial Court enforces it.",
          "hint": "There’s a law against it."
        }
      ]
    },
    {
      "code": "HI-06",
      "title": "Test the real work",
      "when": "For your shortlisted candidates",
      "aim": "See candidates do a small, real piece of the job, fairly and without taking advantage of them.",
      "facts": [
        [
          "Who",
          "Whoever hires"
        ],
        [
          "Where",
          "In store or at the office"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A short, fair work test"
        ]
      ],
      "slides": [
        {
          "title": "A small slice of the job",
          "points": [
            "Pick **one or two real tasks** from the brief: count a float, serve a pretend customer, reply to a WhatsApp enquiry.",
            "Keep it **short**: 15 to 30 minutes.",
            "Give **everyone the same task**, with the same time and instructions."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three short work tests for a sales associate: count a float, serve a customer, reply to a WhatsApp enquiry",
            "body": [
              {
                "is": "head",
                "title": "Work test: 20 minutes"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Count a ₦25,000 float and record it",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Serve Amaka as a “customer” looking for a kettle",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Reply to a WhatsApp price enquiry",
                    "on": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Same tasks, same time, for every candidate.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "note",
                "text": "20 minutes",
                "tone": "grey",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Fair to the candidate",
          "points": [
            "A long “trial week” of unpaid work isn’t a test. It’s free labour. **Pay** for any trial shift.",
            "Don’t use their work: a test is for judging, not for getting real jobs done.",
            "Tell them beforehand what the test is, how long it takes, and what you’re looking for."
          ],
          "careful": "Candidates on a trial shift can be hurt like anyone else. Give them the same safety briefing as staff.",
          "picture": {
            "on": "paper",
            "alt": "An unpaid trial week next to a short, explained test and a paid trial shift",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Not fair",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Unpaid “trial week”"
                          },
                          {
                            "text": "Using their work in the shop"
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
                    "title": "Fair",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "A 20-minute test, explained first",
                            "mark": 3
                          },
                          {
                            "text": "A paid trial shift",
                            "mark": 1
                          },
                          {
                            "text": "Work used only to judge",
                            "mark": 2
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
          "title": "Score the test like the interview",
          "points": [
            "Decide **beforehand** what good looks like: count correct, greeted the customer, asked what they need.",
            "Score straight after, against that list.",
            "Add the test score to the interview score. Neither decides alone."
          ],
          "picture": {
            "on": "paper",
            "alt": "What a good test looks like, and the test score added to the interview score",
            "body": [
              {
                "is": "head",
                "title": "Work test: what good looks like"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Float counted correctly",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Greeted and asked what they need",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Clear, polite WhatsApp reply",
                    "on": false,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Test score",
                    "value": "7 / 9",
                    "mark": 2
                  },
                  {
                    "text": "Interview score",
                    "value": "10 / 12",
                    "mark": 3
                  },
                  {
                    "text": "Total",
                    "value": "17 / 21",
                    "strong": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Ask candidates to work unpaid for days “to see how they do”.",
        "Use a candidate’s test work for real customers or real jobs."
      ],
      "trouble": [
        [
          "A strong interviewee does badly on the test",
          "Ask them about it. Nerves happen, but the test shows real skill."
        ],
        [
          "You can’t think of a test",
          "Ask the best person in the job what they do most. Test that."
        ]
      ],
      "rules": [
        "Trial shifts are paid at {rate|Pay for a trial shift|₦5,000 a day} and last no more than {length|Longest trial|one day}."
      ],
      "remember": {
        "rule": "Short, real, the same for everyone.",
        "turn": "Choose one 15-minute task from your next job you could use as a fair test."
      },
      "questions": [
        {
          "ask": "A manager wants candidates to work a week unpaid “to prove themselves”. What’s right?",
          "options": [
            "Use a short test, and pay for any trial shift",
            "Fine, if the candidate agrees",
            "Fine, if they’re hired at the end"
          ],
          "why": "A week of unpaid work is free labour. A short test shows the skill, and any real shift should be paid.",
          "hint": "Is it a test, or a week’s work?"
        },
        {
          "ask": "How should the work test be scored?",
          "options": [
            "Against a list of what good looks like, decided beforehand",
            "On whether you liked how they worked",
            "By asking staff what they thought"
          ],
          "why": "Deciding what good looks like first keeps the scoring fair and the same for everyone.",
          "hint": "When do you decide what good looks like?"
        }
      ]
    },
    {
      "code": "HI-07",
      "title": "References, guarantors and checks",
      "when": "Before you make a final offer",
      "aim": "Check what candidates told you, with their consent, and handle guarantors and documents properly.",
      "facts": [
        [
          "Who",
          "Whoever hires, and HR"
        ],
        [
          "Where",
          "Phone, email and paperwork"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Checks that are fair and lawful"
        ]
      ],
      "slides": [
        {
          "title": "Ask first, then check",
          "points": [
            "Tell the candidate **what you’ll check and who you’ll contact**, and get their agreement in writing.",
            "Check only what’s needed for the job: identity, the right qualifications, past employment.",
            "This is personal data. The Nigeria Data Protection Act 2023 needs a lawful reason and only what’s necessary (s.24, s.25)."
          ],
          "picture": {
            "on": "paper",
            "alt": "A consent form: what will be checked, who will be contacted, and the candidate’s signature",
            "body": [
              {
                "is": "head",
                "title": "Checks: your consent"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Identity (NIN)",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "OND certificate, with the school",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Reference from your last employer",
                    "on": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Checked only for this job, and kept no longer than needed.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Signed",
                    "value": "Candidate, 4 January 2027",
                    "mark": 1
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "References that tell you something",
          "points": [
            "Speak to a **past manager**, not a friend or a pastor the candidate chose.",
            "Ask about facts: dates, the job, **would they hire them again**?",
            "A short or careful reference isn’t bad. Many employers only confirm dates.",
            "Write down what was said, and who said it."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mrs Bello calls a past manager and asks for dates, the role and whether they would hire again",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Could you confirm when Chidi worked with you, and his role?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Past manager",
                    "text": "March 2023 to June 2025, cashier.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Would you hire him again?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Past manager",
                    "text": "Yes, he was reliable.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Guarantors, done properly",
          "points": [
            "If you use **guarantors**, say so in the offer, and use a clear form that explains what they’re agreeing to.",
            "Verify the guarantor: their ID, address and a phone call. A form alone proves nothing.",
            "Treat the guarantor’s details as personal data: kept safe, seen only by HR."
          ],
          "picture": {
            "on": "paper",
            "alt": "A guarantor form, with the checks HR made: ID seen, address confirmed and a phone call",
            "body": [
              {
                "is": "head",
                "title": "Guarantor: Chidi Okafor"
              },
              {
                "is": "note",
                "text": "Explains what the guarantor is agreeing to.",
                "tone": "grey",
                "mark": 1
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "ID seen",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Address confirmed",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Called and confirmed",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Kept by HR only",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Original documents",
          "points": [
            "**See** the original certificates, then make a copy. **Hand the originals back.**",
            "Holding someone’s original certificates to stop them leaving is unfair, and can be challenged.",
            "If something looks wrong, check with the school or issuing body before you decide."
          ],
          "picture": {
            "on": "paper",
            "alt": "Original certificate seen and returned, a copy kept, and the certificate checked with the school",
            "body": [
              {
                "is": "head",
                "title": "Documents"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Original OND certificate",
                    "value": "Seen, returned same day",
                    "mark": 1
                  },
                  {
                    "text": "Copy",
                    "value": "On the HR file",
                    "mark": 1
                  },
                  {
                    "text": "Checked with the polytechnic",
                    "value": "Confirmed",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "We never keep original documents.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Check someone without telling them, or search their private social media.",
        "Keep a candidate’s original certificates."
      ],
      "trouble": [
        [
          "A reference is poor",
          "Weigh it against everything else, and ask the candidate about it fairly."
        ],
        [
          "A certificate looks fake",
          "Check with the issuing body before you decide or accuse anyone."
        ]
      ],
      "rules": [
        "New staff need {count|How many guarantors|one} guarantor, verified by {who|Who verifies|HR} before they start."
      ],
      "remember": {
        "rule": "Ask first. Check only what matters.",
        "turn": "Look at your checks for new staff. Is there a written consent form? If not, make one."
      },
      "questions": [
        {
          "ask": "A new starter hands in his original university certificate. What do you do?",
          "options": [
            "See it, copy it, and hand it back",
            "Keep it on file until he leaves",
            "Keep it for the probation period"
          ],
          "why": "You only need to see the original and keep a copy. Holding originals is unfair and can be challenged.",
          "hint": "Whose certificate is it?"
        },
        {
          "ask": "Before calling a candidate’s last employer, what should you do?",
          "options": [
            "Tell the candidate and get their agreement",
            "Nothing: references are always allowed",
            "Call quietly, so they can’t warn the employer"
          ],
          "why": "References are personal data. Tell the candidate what you’ll check, and get their agreement.",
          "hint": "Whose data is it?"
        }
      ]
    },
    {
      "code": "HI-08",
      "title": "Make the offer, and tell the others",
      "when": "Once you’ve chosen",
      "aim": "Make a clear offer, put the terms in writing, and close the process well for everyone.",
      "facts": [
        [
          "Who",
          "Whoever hires, and HR"
        ],
        [
          "Where",
          "Phone, email and the offer letter"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "An offer that starts things right"
        ]
      ],
      "slides": [
        {
          "title": "Call, then write",
          "points": [
            "**Call** your chosen candidate first. It’s good news: say so.",
            "Follow up with a written **offer letter**: job, pay, start date, hours, place of work, probation and what they need to bring.",
            "Give a clear deadline to accept, such as three working days."
          ],
          "picture": {
            "on": "paper",
            "alt": "An offer letter with the job, pay, start date, hours, place of work, probation and a date to accept by",
            "body": [
              {
                "is": "head",
                "title": "Offer of employment",
                "tag": {
                  "text": "Ireti Stores Ltd",
                  "tone": "blue"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Job",
                    "value": "Sales associate",
                    "mark": 2
                  },
                  {
                    "text": "Pay",
                    "value": "₦100,000 a month",
                    "mark": 2
                  },
                  {
                    "text": "Start",
                    "value": "Monday 18 January 2027",
                    "mark": 2
                  },
                  {
                    "text": "Probation",
                    "value": "3 months",
                    "mark": 2
                  },
                  {
                    "text": "Reply by",
                    "value": "Thursday 7 January",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Called first",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "The contract and the law",
          "points": [
            "The Labour Act (s.7) says workers must get their **terms in writing within three months** of starting.",
            "Include pay and how it’s paid, hours, leave, sick pay, notice, and the job title.",
            "Pay at least the **₦70,000** minimum wage, and say how pension and tax are taken.",
            "Give them time to read it, and a copy to keep."
          ],
          "picture": {
            "on": "paper",
            "alt": "What the written terms must include: names, job, pay, hours, leave, sick pay and notice",
            "body": [
              {
                "is": "head",
                "title": "Written terms"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Names, job title and start date",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Pay, when and how it’s paid",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Hours and leave",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Sick pay and notice",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Given within 3 months of starting, Labour Act s.7.",
                "tone": "blue",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Copy for the employee",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Close it well",
          "points": [
            "Tell the candidates you interviewed but didn’t choose **before** the new person starts.",
            "If they ask why, give honest, brief feedback on the job criteria.",
            "Keep the scores and notes for a while in case of questions, then **delete** what you no longer need. The NDPA says don’t keep data longer than needed."
          ],
          "picture": {
            "on": "phone",
            "alt": "A message to an interviewed candidate who wasn’t chosen, and a note to delete files after six months",
            "body": [
              {
                "is": "head",
                "title": "Message to candidate"
              },
              {
                "is": "note",
                "text": "Thank you for interviewing with us. We’ve offered the job to someone whose cash-handling experience was closer to what we need. We’d be glad to hear from you again.",
                "tone": "grey",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Sent before the start date",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Interview notes: delete after 6 months.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Leave interviewed candidates without an answer.",
        "Let someone start without written terms, or with pay below the minimum wage."
      ],
      "trouble": [
        [
          "They turn the offer down",
          "Ask why, then go to your second choice if they met the bar. Don’t lower the bar in a hurry."
        ],
        [
          "They ask for more pay",
          "Decide within the agreed range. If it’s over, ask whoever signed off the budget."
        ]
      ],
      "rules": [
        "Offers are approved by {approver|Who approves offers|the operations manager} and sent by {sender|Who sends offer letters|HR}."
      ],
      "remember": {
        "rule": "Call, write, and close it kindly.",
        "turn": "Check your offer letter template has the job, pay, hours, start date, probation and notice."
      },
      "questions": [
        {
          "ask": "By when must a worker have their terms of employment in writing?",
          "options": [
            "Within three months of starting",
            "Within a year",
            "Only if they ask for them"
          ],
          "why": "Under the Labour Act, s.7, the written statement of terms is due within three months of the start date.",
          "hint": "The Labour Act sets a time limit."
        },
        {
          "ask": "What should happen to interview notes for unsuccessful candidates?",
          "options": [
            "Keep them a short time, then delete them",
            "Keep them forever, in case",
            "Share them with other employers"
          ],
          "why": "The Nigeria Data Protection Act 2023 says personal data shouldn’t be kept longer than you need it.",
          "hint": "How long do you need them?"
        }
      ]
    }
  ]
}$course$::jsonb, 15, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'hiring-and-interviewing'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'hiring-and-interviewing';

COMMIT;
