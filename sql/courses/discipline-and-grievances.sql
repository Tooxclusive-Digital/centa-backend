-- Publishes Discipline and Grievances (discipline-and-grievances), 8 lessons, as
-- number 17 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/discipline-and-grievances.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('discipline-and-grievances', $course${
  "slug": "discipline-and-grievances",
  "title": "Discipline and Grievances",
  "category": "Management",
  "summary": "How to deal with misconduct and complaints fairly and within the law: why process matters, starting informally, investigating, the query and hearing, deciding the outcome, dismissal and notice, appeals, and handling grievances staff raise.",
  "audience": "Managers, supervisors and HR",
  "suggestedRoles": [
    "manager",
    "supervisor",
    "store manager",
    "hr",
    "owner"
  ],
  "colour": "clay",
  "addedOn": "2026-12-21",
  "sample": "DG-04",
  "lessons": [
    {
      "code": "DG-01",
      "title": "Why a fair process matters",
      "when": "Before you ever need it",
      "aim": "Understand what the law and the National Industrial Court expect, and why a fair process protects everyone.",
      "facts": [
        [
          "Who",
          "Managers and HR"
        ],
        [
          "Where",
          "Anywhere you manage people"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The four things a fair process needs"
        ]
      ],
      "slides": [
        {
          "title": "What the court looks for",
          "points": [
            "The **National Industrial Court** decides employment disputes, including unfair dismissal (Constitution, s.254C).",
            "It applies **international best practice**: a **valid reason**, and a chance for the person to **answer** before they’re dismissed for misconduct.",
            "Employers who skip this can be ordered to pay damages, or even to reinstate the person."
          ],
          "picture": {
            "on": "paper",
            "alt": "What the National Industrial Court looks for: a valid reason, a fair hearing, and what it can order if they’re missing",
            "body": [
              {
                "is": "head",
                "title": "National Industrial Court"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "A valid reason",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "A chance to answer first",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Missing? It can award damages or order reinstatement.",
                "tone": "red",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Constitution, s.254C",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Four things every case needs",
          "points": [
            "**Facts**: find out what actually happened before deciding anything.",
            "**A fair hearing**: tell the person what’s alleged, and let them answer.",
            "**Consistency**: treat similar cases the same way.",
            "**A record**: write down each step, so you can show it was fair."
          ],
          "picture": {
            "on": "paper",
            "alt": "The four things every case needs: facts, a fair hearing, consistency and a written record",
            "body": [
              {
                "is": "head",
                "title": "A fair process"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Facts",
                    "value": "Before any decision",
                    "mark": 1
                  },
                  {
                    "text": "Fair hearing",
                    "value": "Tell them, let them answer",
                    "mark": 2
                  },
                  {
                    "text": "Consistency",
                    "value": "Same case, same outcome",
                    "mark": 3
                  },
                  {
                    "text": "Record",
                    "value": "Every step, in writing",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Things you must never do",
          "points": [
            "**Never hold someone against their will**, lock them in, or take their phone. Personal liberty is protected (Constitution, s.35). If it’s a crime, call the police.",
            "**Never shame anyone in public**: no parading, no photos in group chats.",
            "**Never fine staff from their wages.** The Labour Act bans fines (s.5)."
          ],
          "careful": "Detaining or publicly shaming a suspect can lead to criminal charges and damages, even if they did steal.",
          "picture": {
            "on": "paper",
            "alt": "Never: detaining someone, posting their photo, or fining them from wages; instead call the police and follow the process",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Never",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Lock them in the store",
                            "mark": 1
                          },
                          {
                            "text": "Post their photo in the group",
                            "mark": 2
                          },
                          {
                            "text": "Fine them ₦10,000",
                            "mark": 3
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
                    "title": "Instead",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Call the police if it’s a crime"
                          },
                          {
                            "text": "Follow the process"
                          },
                          {
                            "text": "Keep it private"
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
        "Dismiss on the spot without hearing the person out.",
        "Detain, search by force, or publicly shame anyone."
      ],
      "trouble": [
        [
          "You think someone has stolen",
          "Secure the evidence, call the police if it’s a crime, and start an investigation."
        ],
        [
          "The owner wants them “out today”",
          "Explain the risk, and suspend on full pay while you investigate instead."
        ]
      ],
      "rules": [
        "Disciplinary cases are handled by {who|Who handles discipline|the store manager with HR}, using the {policy|Our disciplinary policy|staff handbook, section 7}."
      ],
      "remember": {
        "rule": "Facts, a hearing, then a decision.",
        "turn": "Find your company’s disciplinary policy. Read it, and note who you must involve."
      },
      "questions": [
        {
          "ask": "A cashier is suspected of taking money. The owner wants to lock her in the office until she confesses. What do you do?",
          "options": [
            "Refuse: never detain anyone. Call the police and investigate",
            "Lock her in, but only for an hour",
            "Take her phone so she can’t call anyone"
          ],
          "why": "Holding someone against their will breaks the Constitution, s.35, whatever they’ve done. The police deal with crimes.",
          "hint": "Can you hold someone against their will?"
        },
        {
          "ask": "What does the National Industrial Court expect before a dismissal for misconduct?",
          "options": [
            "A valid reason, and a chance for the person to answer",
            "Only a letter saying they’re dismissed",
            "Nothing, if the contract allows dismissal"
          ],
          "why": "The court applies international best practice: a valid reason and a fair hearing.",
          "hint": "What would be fair?"
        }
      ]
    },
    {
      "code": "DG-02",
      "title": "Start informally",
      "when": "When something first goes wrong",
      "aim": "Solve most problems with a quiet, clear conversation, and know when it needs to become formal.",
      "facts": [
        [
          "Who",
          "Managers and supervisors"
        ],
        [
          "Where",
          "A private conversation"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "When to talk, and when to go formal"
        ]
      ],
      "slides": [
        {
          "title": "A quiet word first",
          "points": [
            "Most problems, like **lateness or a sloppy task**, are fixed with a private, honest chat.",
            "Say **what you saw**, why it matters, and what needs to change.",
            "Ask if anything is going on. There may be a reason you can help with."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde raises lateness privately, says why it matters, and asks if something is wrong",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "You’ve been 20 minutes late three times this week.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "When you’re late, Amaka opens alone and the queue builds.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Is something going on?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "My bus route changed. I’ll leave earlier."
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Thanks. Let’s see on time from Monday.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Misconduct or capability?",
          "points": [
            "**Misconduct** is about choice: lateness, rudeness, breaking rules, dishonesty.",
            "**Capability** is about ability: they’re trying but can’t yet do the job. That needs support and training, not punishment.",
            "Get this right first. Treating a capability problem as misconduct is unfair."
          ],
          "picture": {
            "on": "paper",
            "alt": "Misconduct (choices) next to capability (ability), and how each is handled",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Misconduct",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Late, rude, breaks rules"
                          },
                          {
                            "text": "Handled by",
                            "value": "Discipline"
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
                    "title": "Capability",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Trying, but can’t yet"
                          },
                          {
                            "text": "Handled by",
                            "value": "Training, support"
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
                "text": "Decide which it is first.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "When to go formal",
          "points": [
            "The informal chat **didn’t work**: the same problem keeps happening.",
            "It’s **serious**: theft, fraud, violence, harassment, a safety breach, or serious rudeness to a customer.",
            "Keep a short **note** of informal chats: the date, what was said and agreed."
          ],
          "picture": {
            "on": "paper",
            "alt": "A short note of an informal chat, and when a problem moves to the formal process",
            "body": [
              {
                "is": "head",
                "title": "Note: informal chat"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Date",
                    "value": "15 January"
                  },
                  {
                    "text": "Kunle",
                    "value": "Late 3 times"
                  },
                  {
                    "text": "Agreed",
                    "value": "On time from Monday",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "Go formal if",
                "body": [
                  {
                    "is": "checks",
                    "items": [
                      {
                        "text": "It keeps happening",
                        "on": true,
                        "mark": 1
                      },
                      {
                        "text": "Theft, violence or harassment",
                        "on": true,
                        "mark": 2
                      }
                    ]
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Raise a problem for the first time in a formal letter.",
        "Discipline someone who is genuinely trying but hasn’t been trained."
      ],
      "trouble": [
        [
          "They get upset in the chat",
          "Pause, let them calm down, and come back to what needs to change."
        ],
        [
          "There’s a personal reason, such as illness",
          "Talk to HR about support, such as changed hours, before anything else."
        ]
      ],
      "remember": {
        "rule": "Talk first. Write it down.",
        "turn": "Is there a small problem in your team you’ve been avoiding? Have the quiet word this week."
      },
      "questions": [
        {
          "ask": "A new cashier keeps making mistakes with change but is clearly trying. What’s this?",
          "options": [
            "A capability issue: train and support them",
            "Misconduct: start a disciplinary",
            "Gross misconduct: dismiss them"
          ],
          "why": "They’re trying but can’t yet do it. That needs training and support, not punishment.",
          "hint": "Is it a choice, or ability?"
        },
        {
          "ask": "Which should go straight to the formal process?",
          "options": [
            "A cashier taking money from the till",
            "Being 5 minutes late once",
            "Forgetting to restock one shelf"
          ],
          "why": "Serious matters like theft go formal. Small one-off slips are for a quiet word.",
          "hint": "How serious is it?"
        }
      ]
    },
    {
      "code": "DG-03",
      "title": "Investigate before you decide",
      "when": "As soon as a formal problem comes up",
      "aim": "Find out what really happened, keep the evidence, and keep an open mind.",
      "facts": [
        [
          "Who",
          "The investigating manager"
        ],
        [
          "Where",
          "The workplace, records and interviews"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A fair investigation"
        ]
      ],
      "slides": [
        {
          "title": "Gather the facts",
          "points": [
            "**Keep the evidence**: CCTV, till reports, stock counts, messages, Centa HR records.",
            "**Talk to witnesses** separately, soon, and write down what they say. Ask them to sign it.",
            "Look for facts that **help the person**, too. An investigation isn’t a case for the prosecution."
          ],
          "picture": {
            "on": "paper",
            "alt": "An investigation file: CCTV, till report, witness statements and facts on both sides",
            "body": [
              {
                "is": "head",
                "title": "Investigation: till 2 shortage"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "CCTV for 14 January saved",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Till 2 report: ₦18,000 short",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Amaka’s statement, signed",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Bisi’s statement, signed",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Also noted: till 2 drawer was left open at lunch.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Keep the roles separate",
          "points": [
            "If you can, the person who **investigates** isn’t the one who **decides**.",
            "Nobody involved in the incident, or close to the person, should do either.",
            "Keep it **confidential**: only those who need to know."
          ],
          "picture": {
            "on": "paper",
            "alt": "Separate roles: investigator, decider, and who must not be involved",
            "body": [
              {
                "is": "head",
                "title": "Who does what"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Investigates",
                    "value": "Tunde, store manager",
                    "mark": 1
                  },
                  {
                    "text": "Decides",
                    "value": "Mrs Bello, HR, with the area manager",
                    "mark": 1
                  },
                  {
                    "text": "Not involved",
                    "value": "Bisi, a witness",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Confidential: only these people.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Suspension, if you need it",
          "points": [
            "Suspend only if it’s **needed**: to protect evidence or people, or in serious cases.",
            "Suspension isn’t punishment. It should be on **full pay**, unless the contract clearly says otherwise, and as **short** as possible.",
            "Tell them in writing: why, for how long, and that no decision has been made."
          ],
          "careful": "Long or unpaid suspensions with no clear end are a common reason employers lose at the National Industrial Court.",
          "picture": {
            "on": "paper",
            "alt": "A suspension letter: why, on full pay, for how long, and that no decision has been made",
            "body": [
              {
                "is": "head",
                "title": "Suspension while we investigate"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Why",
                    "value": "To investigate the till 2 shortage",
                    "mark": 1
                  },
                  {
                    "text": "Pay",
                    "value": "Full pay",
                    "mark": 2
                  },
                  {
                    "text": "How long",
                    "value": "Up to 10 working days",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "This is not a disciplinary decision.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Decide what happened before you’ve looked at the evidence.",
        "Suspend someone without pay and with no end date."
      ],
      "trouble": [
        [
          "CCTV is overwritten after a few days",
          "Save it straight away, the same day."
        ],
        [
          "A witness won’t give a statement",
          "Note that you asked. Don’t pressure them."
        ]
      ],
      "rules": [
        "Suspensions are approved by {who|Who approves suspensions|HR} and last no more than {length|Longest suspension|10 working days} without review."
      ],
      "remember": {
        "rule": "Evidence first. Open mind always.",
        "turn": "Find out how long your CCTV keeps footage, and who can save a clip."
      },
      "questions": [
        {
          "ask": "You’re investigating a till shortage. What do you save first?",
          "options": [
            "The CCTV and till reports, before they’re lost",
            "Nothing until you’ve spoken to the cashier",
            "Only what proves the cashier did it"
          ],
          "why": "Evidence can disappear fast. Keep it all, including anything that helps the person.",
          "hint": "What could disappear?"
        },
        {
          "ask": "How should a suspension during an investigation be paid?",
          "options": [
            "On full pay, unless the contract clearly says otherwise",
            "Unpaid, as a warning",
            "Half pay until they confess"
          ],
          "why": "Suspension isn’t punishment. It should be on full pay and as short as possible.",
          "hint": "Has anything been decided yet?"
        }
      ]
    },
    {
      "code": "DG-04",
      "title": "The query and the hearing",
      "when": "Once the facts are gathered",
      "aim": "Tell the person clearly what’s alleged, give them time to answer, and hear them out properly.",
      "facts": [
        [
          "Who",
          "The decider, with HR"
        ],
        [
          "Where",
          "In writing, then a meeting"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "A fair hearing"
        ]
      ],
      "flow": {
        "stages": [
          "Query",
          "Written reply",
          "Hearing",
          "Decision"
        ],
        "to": "Hearing"
      },
      "slides": [
        {
          "title": "The query letter",
          "points": [
            "Set out **exactly what’s alleged**: what, when, where.",
            "Include or offer the **evidence**: statements, till reports, CCTV.",
            "Give a **reasonable time** to reply in writing, such as 48 hours.",
            "Say what could happen if it’s proved, so they understand how serious it is."
          ],
          "picture": {
            "on": "paper",
            "alt": "A query letter: the allegation, the evidence, time to reply and what could happen",
            "body": [
              {
                "is": "head",
                "title": "Query: Kunle Ade"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Alleged",
                    "value": "Till 2 was ₦18,000 short on 14 January, 1–2 PM",
                    "mark": 1
                  },
                  {
                    "text": "Evidence",
                    "value": "Till report, 2 statements, CCTV",
                    "mark": 2
                  },
                  {
                    "text": "Reply by",
                    "value": "Friday 17 January, 5 PM",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "If proved, this could lead to dismissal.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Invite them to a hearing",
          "points": [
            "Invite them **in writing**, with the date, time, place and who will be there.",
            "Let them bring a **colleague** for support.",
            "Hold it at a time they can attend, in a private room."
          ],
          "picture": {
            "on": "phone",
            "alt": "A hearing invitation: date, time, place, who will attend, and that they may bring a colleague",
            "body": [
              {
                "is": "head",
                "title": "Disciplinary hearing"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "When",
                    "value": "Tuesday 21 January, 10 AM",
                    "mark": 1
                  },
                  {
                    "text": "Where",
                    "value": "Back office, Ikeja",
                    "mark": 3
                  },
                  {
                    "text": "Attending",
                    "value": "Mrs Bello (HR), area manager",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "You may bring a colleague with you.",
                "tone": "green",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Run the hearing",
          "points": [
            "Go through the **allegation** and the **evidence**.",
            "Let them **answer fully**, and ask their own questions. Don’t interrupt.",
            "Follow up anything new they raise before deciding. Take **notes**.",
            "**Adjourn** before you decide. Never decide in the room."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mrs Bello sets out the allegation, Kunle explains, and she adjourns to check what he raised",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "The till was ₦18,000 short between 1 and 2 PM. Here’s the report and the statements.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "I was on till 2 at lunch, but the drawer was left open when I went to the stockroom.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Who else could reach it then?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "Anyone at the counter."
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Thank you. We’ll check the CCTV for that time and write to you by Friday.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Keep a record",
          "points": [
            "Write up the **notes** of the hearing: who was there, what was said.",
            "Give them a copy, and let them correct anything wrong.",
            "Keep everything together in the **HR file**: the query, their reply, the notes and the evidence."
          ],
          "picture": {
            "on": "paper",
            "alt": "The hearing record: attendees, what was said, copy given, and everything filed together",
            "body": [
              {
                "is": "head",
                "title": "Hearing notes"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Present",
                    "value": "Mrs Bello, area manager, Kunle, Amaka (support)",
                    "mark": 1
                  },
                  {
                    "text": "Kunle said",
                    "value": "Drawer left open at lunch",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Copy given to Kunle, 21 January.",
                "tone": "green",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Filed: query, reply, notes, evidence.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Hold a hearing without telling the person what it’s about.",
        "Decide before they’ve had a chance to answer."
      ],
      "trouble": [
        [
          "They don’t reply to the query",
          "Remind them in writing, then hold the hearing on the evidence you have."
        ],
        [
          "They raise something new",
          "Look into it before deciding. That’s the point of the hearing."
        ]
      ],
      "rules": [
        "Staff have {time|Time to reply to a query|48 hours} to reply to a query, and may bring {companion|Who they may bring|a colleague} to a hearing."
      ],
      "remember": {
        "rule": "Tell them, hear them, then decide.",
        "turn": "Check your query letter template has the allegation, the evidence, a reply date and the possible outcome."
      },
      "questions": [
        {
          "ask": "At the hearing, the employee says the drawer was left open and anyone could reach it. What now?",
          "options": [
            "Check what they’ve raised before deciding",
            "Ignore it: they would say that",
            "Decide in the room to save time"
          ],
          "why": "A fair hearing means taking their answer seriously. Check it, then decide.",
          "hint": "What’s the hearing for?"
        },
        {
          "ask": "What must a query letter include?",
          "options": [
            "What’s alleged, the evidence, and time to reply",
            "The decision you’ve already made",
            "Only that they should see HR"
          ],
          "why": "They can only answer fairly if they know exactly what’s alleged and on what evidence.",
          "hint": "What do they need to answer it?"
        }
      ]
    },
    {
      "code": "DG-05",
      "title": "Deciding the outcome",
      "when": "After the hearing",
      "aim": "Reach a fair, proportionate decision and tell the person clearly, in writing.",
      "facts": [
        [
          "Who",
          "The decider, with HR"
        ],
        [
          "Where",
          "After the hearing"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A fair, proportionate outcome"
        ]
      ],
      "slides": [
        {
          "title": "Is it proved?",
          "points": [
            "Ask: on the evidence, is it **more likely than not** that it happened?",
            "If it isn’t proved, say so, and close the case. Don’t punish “just in case”.",
            "If it is, decide what’s **proportionate**."
          ],
          "picture": {
            "on": "paper",
            "alt": "Was it proved? More likely than not: decide the outcome. Not proved: close the case",
            "body": [
              {
                "is": "head",
                "title": "Decision"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Proved",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "More likely than not",
                            "mark": 1
                          },
                          {
                            "text": "Decide the outcome",
                            "mark": 3
                          }
                        ]
                      }
                    ]
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Not proved",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Close the case",
                            "mark": 2
                          },
                          {
                            "text": "Tell them in writing"
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The usual steps",
          "points": [
            "**First written warning**: for a first proved offence that isn’t serious.",
            "**Final written warning**: if it happens again, or for something more serious.",
            "**Dismissal**: after a final warning, or for **gross misconduct**.",
            "Each warning says what happened, what must change, and how long it lasts, such as 6 or 12 months."
          ],
          "picture": {
            "on": "paper",
            "alt": "The steps: first written warning, final written warning, dismissal; and what each warning says",
            "body": [
              {
                "is": "head",
                "title": "Warnings"
              },
              {
                "is": "table",
                "cols": [
                  "Step",
                  "When",
                  "Lasts"
                ],
                "rows": [
                  [
                    {
                      "text": "First written",
                      "mark": 1
                    },
                    {
                      "text": "First, not serious"
                    },
                    {
                      "text": "6 months"
                    }
                  ],
                  [
                    {
                      "text": "Final written",
                      "mark": 2
                    },
                    {
                      "text": "Again, or more serious"
                    },
                    {
                      "text": "12 months"
                    }
                  ],
                  [
                    {
                      "text": "Dismissal",
                      "mark": 3
                    },
                    {
                      "text": "After final, or gross misconduct"
                    },
                    {
                      "text": "–"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Each says: what happened, what must change, how long.",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Gross misconduct",
          "points": [
            "Conduct so serious it **destroys trust**, so dismissal can be the outcome for a first offence.",
            "Examples: **theft, fraud, violence, serious harassment**, being drunk at work, or a serious safety breach.",
            "Even then: investigate, give a hearing, and decide on the evidence."
          ],
          "picture": {
            "on": "paper",
            "alt": "Examples of gross misconduct, and that the process still applies",
            "body": [
              {
                "is": "head",
                "title": "Gross misconduct"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Theft or fraud",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Violence",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Serious harassment",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Drunk at work",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Still investigate and give a hearing.",
                "tone": "amber",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Can mean dismissal for a first offence.",
                "tone": "red",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Fair, consistent, and no fines",
          "points": [
            "Consider their **record**, length of service, and anything that explains what happened.",
            "Be **consistent**: what did you do last time someone did the same?",
            "**No fines** from wages: the Labour Act bans them (s.5). Losses are dealt with through the process, not the payslip."
          ],
          "picture": {
            "on": "paper",
            "alt": "Things to weigh: record, service and reasons; consistency with past cases; and no fines from wages",
            "body": [
              {
                "is": "head",
                "title": "Before you decide"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Record",
                    "value": "4 years, no warnings",
                    "mark": 1
                  },
                  {
                    "text": "Last similar case",
                    "value": "Final written warning",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "No fines from wages (Labour Act, s.5).",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Fine an employee or take money from their wages as punishment.",
        "Give a harsher outcome than you gave someone else for the same thing."
      ],
      "trouble": [
        [
          "You’re not sure it’s proved",
          "Talk it through with HR. If it’s still unclear, it isn’t proved."
        ],
        [
          "The business lost money",
          "Recovering a loss from wages needs the law and the contract to allow it. Ask HR first."
        ]
      ],
      "rules": [
        "Written warnings last {first|How long a first warning lasts|6 months}; final warnings last {final|How long a final warning lasts|12 months}."
      ],
      "remember": {
        "rule": "Proved? Then proportionate.",
        "turn": "Read your handbook’s list of gross misconduct. Is it clear to your team? If not, explain it."
      },
      "questions": [
        {
          "ask": "A cashier is late three times after a quiet word. It’s proved at a hearing. What’s proportionate?",
          "options": [
            "A first written warning",
            "Dismissal for gross misconduct",
            "A ₦5,000 fine from wages"
          ],
          "why": "Repeated lateness after an informal chat usually starts with a written warning. Fines from wages are banned.",
          "hint": "How serious is it, and is a fine allowed?"
        },
        {
          "ask": "Which is gross misconduct?",
          "options": [
            "Stealing stock",
            "Forgetting to clock in once",
            "Being slow on a busy day"
          ],
          "why": "Theft destroys trust, so dismissal can follow a first offence, after a fair process.",
          "hint": "Which destroys trust?"
        }
      ]
    },
    {
      "code": "DG-06",
      "title": "Dismissal and notice",
      "when": "If the outcome is dismissal",
      "aim": "Dismiss lawfully: the right notice, the money they’re owed, and a clear letter.",
      "facts": [
        [
          "Who",
          "The decider and HR"
        ],
        [
          "Where",
          "In person, then in writing"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Notice periods and final pay"
        ]
      ],
      "slides": [
        {
          "title": "Notice: the legal minimum",
          "points": [
            "The Labour Act (s.11) sets the **minimum** notice, by length of service.",
            "The **contract** can give more, and often does. Use whichever is longer.",
            "You can **pay in lieu** of notice instead of having them work it.",
            "Gross misconduct can mean dismissal **without notice**, after a fair process."
          ],
          "picture": {
            "on": "paper",
            "alt": "Minimum notice under the Labour Act: one day, one week, two weeks or one month, by length of service",
            "body": [
              {
                "is": "head",
                "title": "Minimum notice, Labour Act s.11"
              },
              {
                "is": "table",
                "cols": [
                  "Service",
                  "Notice"
                ],
                "rows": [
                  [
                    {
                      "text": "3 months or less",
                      "mark": 1
                    },
                    {
                      "text": "1 day"
                    }
                  ],
                  [
                    {
                      "text": "3 months to 2 years"
                    },
                    {
                      "text": "1 week"
                    }
                  ],
                  [
                    {
                      "text": "2 to 5 years"
                    },
                    {
                      "text": "2 weeks"
                    }
                  ],
                  [
                    {
                      "text": "Over 5 years"
                    },
                    {
                      "text": "1 month"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "The contract may give more. Use the longer.",
                "tone": "blue",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Pay in lieu is allowed.",
                "tone": "grey",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Tell them in person",
          "points": [
            "Tell them **in person**, privately, with HR there. Be clear and calm.",
            "Say the decision and the **reason**, and that a letter follows.",
            "Explain how to **appeal**, and what happens next with pay and handover."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mrs Bello tells Kunle the decision, the reason, and how to appeal, calmly and privately",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Kunle, we’ve decided to end your employment.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "The CCTV shows you taking cash from till 2. That’s gross misconduct.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Kunle",
                    "text": "I want to appeal."
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "You can, within 5 working days, to the operations manager. It’s all in the letter.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The letter and final pay",
          "points": [
            "The **letter** gives the decision, the reason, the last day, notice or pay in lieu, and how to appeal.",
            "**Final pay**: salary up to the last day, notice pay if due, and any untaken leave the contract pays for.",
            "Pension and tax on final pay are paid in as normal. Ask them to return company property."
          ],
          "picture": {
            "on": "paper",
            "alt": "The dismissal letter and final pay: salary to the last day, notice pay, untaken leave, pension and returning property",
            "body": [
              {
                "is": "head",
                "title": "Final pay: Kunle Ade"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Salary to last day",
                    "value": "₦68,000",
                    "mark": 2
                  },
                  {
                    "text": "Notice pay",
                    "value": "None (gross misconduct)",
                    "mark": 2
                  },
                  {
                    "text": "Untaken leave",
                    "value": "4 days, as the contract says",
                    "mark": 2
                  },
                  {
                    "text": "Pension and PAYE",
                    "value": "Paid in as normal",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Letter: decision, reason, last day, appeal.",
                "tone": "blue",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Return: uniform, badge, keys.",
                "tone": "grey",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Dismiss by text message or in front of others.",
        "Hold back wages someone has already earned."
      ],
      "trouble": [
        [
          "They refuse to take the letter",
          "Send it by email and post, and note the date you sent it."
        ],
        [
          "They become angry",
          "Stay calm, end the meeting, and ask security to help them leave safely if needed."
        ]
      ],
      "rules": [
        "Appeals go to {who|Who hears appeals|the operations manager} within {days|Time to appeal|5 working days} of the decision."
      ],
      "remember": {
        "rule": "In person. In writing. Paid what’s owed.",
        "turn": "Check your contracts: what notice does each length of service give? Is it at least the Labour Act’s?"
      },
      "questions": [
        {
          "ask": "Someone has worked for you for three years and isn’t dismissed for gross misconduct. What’s the minimum notice under the Labour Act?",
          "options": [
            "Two weeks",
            "One day",
            "One month"
          ],
          "why": "Between two and five years’ service, the Labour Act (s.11) gives at least two weeks. The contract may give more.",
          "hint": "Look at the 2 to 5 years row."
        },
        {
          "ask": "An employee is dismissed for theft. Do they get paid for days already worked?",
          "options": [
            "Yes: earned wages are always paid",
            "No: theft cancels their pay",
            "Only if they repay the loss first"
          ],
          "why": "Wages already earned must be paid. Any loss is dealt with separately and lawfully.",
          "hint": "Have they earned it?"
        }
      ]
    },
    {
      "code": "DG-07",
      "title": "Appeals",
      "when": "When someone appeals a decision",
      "aim": "Hear appeals fairly, by someone new, and put the outcome in writing.",
      "facts": [
        [
          "Who",
          "A more senior manager"
        ],
        [
          "Where",
          "An appeal meeting"
        ],
        [
          "Takes",
          "5 minutes"
        ],
        [
          "You’ll leave with",
          "A fair appeal"
        ]
      ],
      "slides": [
        {
          "title": "Someone new hears it",
          "points": [
            "The appeal is heard by someone **more senior** who wasn’t involved before.",
            "Ask the person to say, in writing, **why** they’re appealing.",
            "Hold the appeal **promptly**, within a couple of weeks."
          ],
          "picture": {
            "on": "paper",
            "alt": "An appeal: a senior manager not involved before, written grounds, and a prompt date",
            "body": [
              {
                "is": "head",
                "title": "Appeal: Kunle Ade"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Heard by",
                    "value": "Operations manager",
                    "mark": 1
                  },
                  {
                    "text": "Grounds",
                    "value": "Says the CCTV time is wrong",
                    "mark": 2
                  },
                  {
                    "text": "Date",
                    "value": "Within 10 working days",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Look again, properly",
          "points": [
            "Check the **process** was fair: query, evidence, hearing.",
            "Look at any **new evidence** or points they raise.",
            "Decide: **uphold** the decision, **change** it, or **overturn** it.",
            "Write to them with the outcome and the reasons. That’s the end of the internal process."
          ],
          "picture": {
            "on": "paper",
            "alt": "The appeal outcome: uphold, change or overturn, with reasons in writing",
            "body": [
              {
                "is": "head",
                "title": "Appeal outcome"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Process checked",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "New point checked: CCTV time",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Outcome",
                    "value": "Upheld",
                    "strong": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Letter with reasons sent 3 February.",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "If they go to court",
          "points": [
            "They can still take their case to the **National Industrial Court**.",
            "Your **records** are your defence: the query, the reply, the notes, the evidence and the letters.",
            "Tell HR, and get legal advice before you reply to any court papers."
          ],
          "picture": {
            "on": "paper",
            "alt": "The records that defend a decision: query, reply, hearing notes, evidence and letters",
            "body": [
              {
                "is": "head",
                "title": "Your file"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Query and reply",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Hearing notes",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Evidence",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Decision and appeal letters",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Court papers? Tell HR and get legal advice.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Let the same person who decided also hear the appeal.",
        "Ignore new evidence because it’s inconvenient."
      ],
      "trouble": [
        [
          "There’s nobody more senior",
          "Ask a trusted outside person, such as an HR consultant, to hear it."
        ],
        [
          "The appeal shows a mistake",
          "Put it right: change or overturn the decision, and restore pay if needed."
        ]
      ],
      "remember": {
        "rule": "New eyes, real review.",
        "turn": "Decide now who in your business would hear an appeal against your decisions."
      },
      "questions": [
        {
          "ask": "Who should hear an appeal against your decision?",
          "options": [
            "Someone more senior, not involved before",
            "You, since you know the case best",
            "The witness who reported it"
          ],
          "why": "A fair appeal needs fresh eyes. Someone involved can’t review their own decision.",
          "hint": "Could you be fair reviewing your own decision?"
        },
        {
          "ask": "What protects you most if a dismissal goes to the National Industrial Court?",
          "options": [
            "Clear records of each step",
            "The owner’s word",
            "Having dismissed them quickly"
          ],
          "why": "Your written records show the reason and the fair process the court looks for.",
          "hint": "What can you show the court?"
        }
      ]
    },
    {
      "code": "DG-08",
      "title": "Grievances: when staff raise a problem",
      "when": "When someone complains about their work or treatment",
      "aim": "Take complaints seriously, deal with them fairly and quickly, and protect people who raise them.",
      "facts": [
        [
          "Who",
          "Managers and HR"
        ],
        [
          "Where",
          "Wherever a complaint is raised"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A grievance handled well"
        ]
      ],
      "slides": [
        {
          "title": "Listen, and take it seriously",
          "points": [
            "A **grievance** is a complaint about work: pay, hours, treatment, a colleague, a decision.",
            "Listen fully, without arguing. Thank them for raising it.",
            "Ask what they’d like to happen. Agree how and when you’ll come back to them."
          ],
          "picture": {
            "on": "scene",
            "alt": "Amaka raises a complaint about her rota, and Tunde listens, thanks her, and agrees when he will reply",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Amaka",
                    "text": "I’ve been put on every Saturday for two months. Others never are.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "Thank you for telling me. I didn’t realise.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "What would feel fair to you?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Amaka",
                    "text": "Taking turns."
                  },
                  {
                    "from": "us",
                    "who": "Tunde",
                    "text": "I’ll check the rota and come back to you by Thursday.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Informal or formal",
          "points": [
            "Many grievances are solved **informally**, in a conversation like that.",
            "If not, or if it’s serious, they can raise it **in writing**, and it follows a formal process.",
            "If the complaint is about **you**, someone else should handle it."
          ],
          "picture": {
            "on": "paper",
            "alt": "Informal first, formal in writing if needed, and someone else if it’s about you",
            "body": [
              {
                "is": "head",
                "title": "Grievances"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Informal",
                    "value": "A conversation, quickly",
                    "mark": 1
                  },
                  {
                    "text": "Formal",
                    "value": "In writing, a meeting, an outcome",
                    "mark": 2
                  },
                  {
                    "text": "About you?",
                    "value": "Someone else handles it",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The formal steps",
          "points": [
            "**Meet** them within a few days. Let them bring a colleague.",
            "**Look into it**: records, rotas, other people’s accounts.",
            "**Decide** and tell them in writing: what you found and what will change.",
            "Let them **appeal** to someone more senior if they’re unhappy."
          ],
          "picture": {
            "on": "paper",
            "alt": "Formal grievance steps: meet, look into it, decide in writing, and appeal",
            "body": [
              {
                "is": "head",
                "title": "Formal grievance"
              },
              {
                "is": "table",
                "cols": [
                  "Step",
                  "When"
                ],
                "rows": [
                  [
                    {
                      "text": "Meet",
                      "mark": 1
                    },
                    {
                      "text": "Within 5 working days"
                    }
                  ],
                  [
                    {
                      "text": "Look into it",
                      "mark": 2
                    },
                    {
                      "text": "Within 10 working days"
                    }
                  ],
                  [
                    {
                      "text": "Outcome in writing",
                      "mark": 3
                    },
                    {
                      "text": "Straight after"
                    }
                  ],
                  [
                    {
                      "text": "Appeal",
                      "mark": 4
                    },
                    {
                      "text": "Within 5 working days"
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "No punishment for speaking up",
          "points": [
            "Nobody should be treated worse for **raising a grievance** in good faith.",
            "Watch for quiet punishment: worse shifts, being left out, being talked about.",
            "Complaints about harassment or discrimination are handled with extra care. See **Respect at Work**."
          ],
          "careful": "Punishing someone for complaining can turn a small problem into a strong case against the company.",
          "picture": {
            "on": "paper",
            "alt": "Quiet punishment to watch for after a complaint, and where to go for harassment complaints",
            "body": [
              {
                "is": "head",
                "title": "Watch for"
              },
              {
                "is": "table",
                "cols": [
                  "Sign",
                  "Okay?"
                ],
                "rows": [
                  [
                    {
                      "text": "Worse shifts since the complaint",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Left out of the team chat",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Treated the same as before",
                      "mark": 1
                    },
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Harassment? Use Respect at Work, lesson RW-08.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Brush off a complaint, or tell someone to “just get on with it”.",
        "Treat someone worse because they complained."
      ],
      "trouble": [
        [
          "The complaint is about the owner",
          "Ask an outside HR adviser to handle it fairly."
        ],
        [
          "They want it kept secret",
          "Keep it as private as you can, but explain you may need to speak to others to fix it."
        ]
      ],
      "rules": [
        "Formal grievances go in writing to {who|Who receives grievances|HR}, who reply within {days|Time to reply|10 working days}."
      ],
      "remember": {
        "rule": "Listen, look into it, put it right.",
        "turn": "Think of a complaint someone raised that went nowhere. Go back to them this week."
      },
      "questions": [
        {
          "ask": "A team member complains about the rota. What do you do first?",
          "options": [
            "Listen fully, thank them, and agree when you’ll reply",
            "Explain why the rota is fair",
            "Tell them to put it in writing first"
          ],
          "why": "Listening and agreeing a time to reply solves many grievances informally and shows you take it seriously.",
          "hint": "What do they need first?"
        },
        {
          "ask": "Since Amaka complained, she’s been given all the late shifts. What is this?",
          "options": [
            "Victimisation: it must stop",
            "Normal rota changes",
            "Fair, since she complained"
          ],
          "why": "Treating someone worse for raising a grievance is unfair and can lead to a strong claim.",
          "hint": "What changed, and why?"
        }
      ]
    }
  ]
}$course$::jsonb, 17, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'discipline-and-grievances'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'discipline-and-grievances';

COMMIT;
