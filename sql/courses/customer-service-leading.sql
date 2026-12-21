-- Publishes Customer Service: Leading a Service Team (customer-service-leading), 7 lessons, as
-- number 7 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/customer-service-leading.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('customer-service-leading', $course${
  "slug": "customer-service-leading",
  "title": "Customer Service: Leading a Service Team",
  "category": "Customer service",
  "summary": "For supervisors: set a standard people can see, coach in the moment, run a ten-minute huddle, step into a hard conversation, use complaints to fix causes, measure what matters, and look after your team after a bad day.",
  "audience": "Supervisors, team leads and managers of anyone who serves customers",
  "suggestedRoles": [
    "supervisor",
    "team lead",
    "shift lead",
    "store manager",
    "branch manager",
    "front desk manager",
    "customer service manager",
    "sales lead"
  ],
  "colour": "blue",
  "addedOn": "2026-12-21",
  "sample": "M-02",
  "lessons": [
    {
      "code": "M-01",
      "title": "Set a standard people can see",
      "when": "Before you ask anyone to “do better”",
      "aim": "Turn vague wishes like “be more polite” into a short standard your team can see, practise and be checked against.",
      "facts": [
        [
          "Who",
          "Anyone who leads a service team"
        ],
        [
          "Where",
          "Counter, phone, WhatsApp"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "A one-page standard"
        ]
      ],
      "slides": [
        {
          "title": "“Be more polite” isn’t a standard",
          "points": [
            "Funke tells her team to **be more polite**. Everyone agrees. Nothing changes.",
            "Each person already thinks they are polite. Nobody knows what to do differently on Monday.",
            "A standard is something **you could film**: you can see whether it happened or not."
          ],
          "tip": "If two people could watch the same moment and disagree on whether it met the standard, it isn’t a standard yet.",
          "picture": {
            "on": "paper",
            "alt": "Funke’s note to the team says “be more polite”. Beside it, three things you could see on a film: greet within ten seconds, use the customer’s name, say what happens next.",
            "body": [
              {
                "is": "head",
                "title": "Two ways to say it"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "A wish",
                    "body": [
                      {
                        "is": "note",
                        "text": "“Please be more polite to customers.”"
                      }
                    ],
                    "mark": 1,
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "A standard",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Greet within 10 seconds, even when busy",
                            "on": true
                          },
                          {
                            "text": "Use their name once you know it",
                            "on": true
                          },
                          {
                            "text": "End by saying what happens next",
                            "on": true
                          }
                        ]
                      }
                    ],
                    "mark": 3,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Three things you could film",
          "points": [
            "**Start:** how every customer is greeted, and how fast. “Within ten seconds, even if you’re busy.”",
            "**Middle:** how they’re listened to. “Let them finish. Repeat the key fact back.”",
            "**End:** how they leave. “Say what happens next, who will do it, and by when.”",
            "Three is enough. A list of twenty is a list nobody remembers."
          ],
          "picture": {
            "on": "paper",
            "alt": "A standard in three parts: start, middle and end of every conversation, with one thing to see in each",
            "body": [
              {
                "is": "head",
                "title": "Our service standard",
                "tag": {
                  "text": "Draft",
                  "tone": "amber"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Start",
                    "value": "Greet within 10 seconds",
                    "mark": 1,
                    "small": "“Good morning, I’ll be with you in a moment.”"
                  },
                  {
                    "text": "Middle",
                    "value": "Let them finish, repeat the fact",
                    "mark": 2,
                    "small": "“So it was delivered on Monday, and one carton was short.”"
                  },
                  {
                    "text": "End",
                    "value": "Next step, who, by when",
                    "mark": 3,
                    "small": "“I’ll call you by 4 today with the driver’s answer.”"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "One page for counter, phone and WhatsApp",
          "points": [
            "The three parts stay the same everywhere. What changes is **how fast** and **what it sounds like**.",
            "**Counter:** greet within ten seconds. **Phone:** answer by the third ring. **WhatsApp:** first reply within fifteen minutes in working hours.",
            "Write the words people actually say, so a new starter can use them on day one."
          ],
          "careful": "Don’t copy another company’s times. Pick ones your team can keep on your busiest day, then tighten them.",
          "picture": {
            "on": "paper",
            "alt": "A one-page standard with columns for counter, phone and WhatsApp, and the greeting, listening and ending for each",
            "body": [
              {
                "is": "head",
                "title": "Our service standard"
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "Counter",
                  "Phone",
                  "WhatsApp"
                ],
                "rows": [
                  [
                    {
                      "text": "Start",
                      "mark": 1
                    },
                    "Greet in 10 seconds",
                    "Answer by 3rd ring",
                    "Reply in 15 minutes"
                  ],
                  [
                    "Middle",
                    "Let them finish",
                    "Repeat the fact",
                    "One question at a time"
                  ],
                  [
                    {
                      "text": "End",
                      "mark": 3
                    },
                    "Next step and time",
                    "Next step and time",
                    "Next step in writing"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Same three parts. Different speed and words.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Launch it with the team, not at them",
          "points": [
            "Show the draft at a huddle and ask: **“What would stop you doing this on a busy Saturday?”**",
            "Change what they find, then agree the final version together.",
            "Pin it where they work: by the till, on the phone desk, in the team’s WhatsApp group description.",
            "Then do it yourself, every time, where they can see you."
          ],
          "tip": "People keep a standard they helped write far better than one handed down.",
          "picture": {
            "on": "scene",
            "alt": "Funke shows the draft standard to the team. Emeka says greeting in ten seconds is hard when the queue is long, and they agree what to say instead.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "What would stop you doing this on a busy Saturday?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Emeka",
                    "text": "Ten seconds is hard when there are eight people waiting."
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Then a nod and “I’ll be right with you” counts. Shall we write that in?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Halima",
                    "text": "Yes. That we can do."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Pinned by the till, on the phone desk and in the group.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Set a standard you don’t keep yourself.",
        "Write more than one page. Nobody reads page two.",
        "Judge people against a standard you never showed them."
      ],
      "trouble": [
        [
          "The team says the times are impossible",
          "Ask what would make them possible. Fix that first, or start with a slower time and tighten it later."
        ],
        [
          "One person ignores it",
          "Talk to them privately, with what you saw. Lesson M-02 shows how."
        ],
        [
          "Head office has its own standard",
          "Use theirs, and add only the words your team says. Don’t run two."
        ]
      ],
      "remember": {
        "rule": "If you can’t film it, it isn’t a standard.",
        "turn": "Write the start, middle and end for your busiest place, the counter, the phone or WhatsApp, and show it at your next huddle."
      },
      "rules": [
        "At the counter we greet every customer within {greet|How fast you greet at the counter|10 seconds}.",
        "We answer the phone by the {rings|Which ring you answer by|third} ring, and reply on WhatsApp within {reply|How fast you reply on WhatsApp|15 minutes} in working hours.",
        "Our standard is pinned {where|Where your standard is pinned|by the till and in the team WhatsApp group}."
      ],
      "questions": [
        {
          "ask": "Which of these is a standard your team could actually be checked against?",
          "options": [
            "“Greet every customer within ten seconds, even when busy.”",
            "“Always give customers a warm, friendly welcome.”",
            "“Treat every customer the way you’d like to be treated.”"
          ],
          "why": "Two people watching the same moment would agree whether it happened. The others are good wishes, but nobody can see them.",
          "hint": "Which could you check by watching a video of the counter?"
        },
        {
          "ask": "Your draft says “reply on WhatsApp in 5 minutes”. The team says that’s impossible on Saturdays. What do you do?",
          "options": [
            "Ask what would make it possible, and agree a time they can keep",
            "Keep it. A high standard makes people try harder",
            "Drop the WhatsApp part of the standard altogether"
          ],
          "why": "A standard nobody can keep teaches people to ignore standards. Start with one they can keep, then tighten it.",
          "hint": "What happens to a rule that’s broken every Saturday?"
        },
        {
          "ask": "What makes a team most likely to keep a new standard?",
          "options": [
            "They helped write it, and they see you doing it",
            "It’s printed, signed and kept in their files",
            "There are warnings for anyone who forgets it"
          ],
          "why": "People keep what they helped shape and what their leader does every day.",
          "hint": "Think about what they see, not what they sign."
        }
      ]
    },
    {
      "code": "M-02",
      "title": "Coach in the moment",
      "when": "You’ve just seen or heard something",
      "aim": "Give short, specific feedback the same day: praise that says exactly what worked, and correction that says exactly what to try instead.",
      "facts": [
        [
          "Who",
          "Anyone who leads a service team"
        ],
        [
          "Where",
          "Wherever you see it happen"
        ],
        [
          "Takes",
          "8 minutes to learn, 1 minute to do"
        ],
        [
          "You’ll leave with",
          "A two-line way to give feedback"
        ]
      ],
      "slides": [
        {
          "title": "A good greeting, then a bad excuse",
          "points": [
            "Halima greets Mrs Eze warmly, by name. **That was exactly the standard.**",
            "Then the order isn’t ready, and Halima says: **“It’s the warehouse, they’re always late.”**",
            "Both matter. If you only mention the excuse, she learns that you only notice mistakes."
          ],
          "picture": {
            "on": "scene",
            "alt": "Halima greets Mrs Eze by name and with a smile. Then she blames the warehouse for the late order while Funke, her supervisor, overhears.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Halima",
                    "text": "Good afternoon, Mrs Eze! Nice to see you again.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mrs Eze",
                    "text": "I’ve come for my order."
                  },
                  {
                    "from": "us",
                    "who": "Halima",
                    "text": "Ah, it’s not ready. It’s the warehouse, they’re always late.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "Funke, nearby, hears both.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Two lines, the same day",
          "points": [
            "**Line one, what worked:** say exactly what they did and why it mattered. Not “well done”.",
            "**Line two, what to try:** say exactly what to do next time, in words they can use.",
            "Do it **within the hour** if you can. By next week, nobody remembers the moment.",
            "Correct in private. Praise can be in front of others, if they’d like that."
          ],
          "picture": {
            "on": "scene",
            "alt": "After Mrs Eze leaves, Funke speaks to Halima quietly: what worked about the greeting, and what to say instead of blaming the warehouse",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Mrs Eze has gone. Funke speaks quietly."
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Greeting her by name was perfect. She smiled straight away.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Next time, instead of the warehouse, try: “It’s late. I’ll find out why and call you by four.”",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Halima",
                    "text": "Okay. That sounds better."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Under a minute. Within the hour.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Specific beats kind",
          "points": [
            "“Good job” feels nice and teaches nothing. **“Repeating his order back stopped the mistake”** teaches something.",
            "For correction, describe **what you saw**, not what you think of them: “You said the warehouse is always late”, not “You’re negative”.",
            "Give the words to use instead. People can’t do what they can’t picture."
          ],
          "tip": "Aim for far more praise than correction. People who hear what they do well keep doing it, and listen when you correct them.",
          "picture": {
            "on": "paper",
            "alt": "Vague and specific feedback side by side: “good job” against what exactly worked, and “you’re negative” against what was said and what to say instead",
            "body": [
              {
                "is": "head",
                "title": "Say what you saw"
              },
              {
                "is": "table",
                "cols": [
                  "Vague",
                  "Specific"
                ],
                "rows": [
                  [
                    {
                      "text": "“Good job today.”",
                      "red": true
                    },
                    {
                      "text": "“Repeating his order back stopped the mistake.”",
                      "mark": 1
                    }
                  ],
                  [
                    {
                      "text": "“You’re too negative.”",
                      "red": true
                    },
                    {
                      "text": "“You said the warehouse is always late.”",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "“Be more professional.”",
                      "red": true
                    },
                    {
                      "text": "“Try: I’ll find out and call you by four.”",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Check it stuck",
          "points": [
            "Watch for the next time the same thing happens. When they get it right, **say so**.",
            "If it happens again, ask before you tell: **“What could you say instead?”**",
            "Keep a line in your notebook for each person: what you praised, what you coached, and the date."
          ],
          "careful": "If it keeps happening after two or three chats, it’s no longer coaching. Talk to them properly, in private, and say what happens next.",
          "picture": {
            "on": "paper",
            "alt": "Funke’s coaching notes: a line for each team member with what she praised, what she coached and when",
            "body": [
              {
                "is": "head",
                "title": "Coaching notes",
                "tag": {
                  "text": "This week",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Who",
                  "Praised",
                  "Coached",
                  "Stuck?"
                ],
                "rows": [
                  [
                    "Halima",
                    "Greeting by name",
                    "No blaming the warehouse",
                    {
                      "tag": {
                        "text": "Yes, Friday",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Emeka",
                    "Calm with a long queue",
                    "Next step and time",
                    {
                      "tag": {
                        "text": "Watching",
                        "tone": "amber",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "Tunde",
                    "Fast replies on WhatsApp",
                    "—",
                    {
                      "tag": {
                        "text": "—",
                        "tone": "grey"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "One line a week, for everyone, not only the ones struggling.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Correct someone in front of a customer, unless the customer is about to be harmed or misled.",
        "Save it all up for the appraisal.",
        "Only ever mention mistakes."
      ],
      "trouble": [
        [
          "They argue with your feedback",
          "Don’t debate it. Say what you saw, ask what they saw, and agree what to try next time."
        ],
        [
          "You didn’t see it yourself, a customer told you",
          "Say that: “A customer told me…”, and ask for their side before you coach."
        ],
        [
          "They cry or get upset",
          "Pause, give them a minute, and keep it short. One thing to try, then leave it."
        ]
      ],
      "remember": {
        "rule": "What worked, what to try. Same day.",
        "turn": "Catch one person doing something right today, and tell them exactly what it was and why it mattered."
      },
      "questions": [
        {
          "ask": "Halima greeted Mrs Eze perfectly, then blamed the warehouse. What should Funke say?",
          "options": [
            "Praise the greeting, and give her words to use instead of the excuse",
            "Mention the excuse only. The greeting was just her job",
            "Say nothing now, and raise it at Halima’s next review"
          ],
          "why": "Both moments teach. Praising the greeting keeps it happening; the new words fix the excuse.",
          "hint": "What will Halima keep doing if nobody mentions it?"
        },
        {
          "ask": "Which piece of feedback will change what someone does?",
          "options": [
            "“Repeating his order back stopped the mistake.”",
            "“You were brilliant with that customer today.”",
            "“You need to be a bit more professional.”"
          ],
          "why": "It says exactly what worked and why, so they can do it again.",
          "hint": "Which one could they repeat tomorrow?"
        },
        {
          "ask": "You’ve coached Emeka three times on saying when he’ll call back. It still isn’t happening. What now?",
          "options": [
            "Have a proper private talk, and say what happens if it continues",
            "Keep giving the same quick tip until it sinks in",
            "Do the call-backs for him so customers aren’t let down"
          ],
          "why": "After a few tries, quick coaching isn’t working. It needs a clear conversation about expectations and what comes next.",
          "hint": "When does a quick tip stop being enough?"
        }
      ]
    },
    {
      "code": "M-03",
      "title": "The ten-minute huddle",
      "when": "Before opening, or at a quiet moment, once a week",
      "aim": "Run a short team meeting that practises one real situation, so the team gets better together every week.",
      "facts": [
        [
          "Who",
          "Your whole team, standing up"
        ],
        [
          "Where",
          "On the shop floor, before opening"
        ],
        [
          "Takes",
          "10 minutes, every week"
        ],
        [
          "You’ll leave with",
          "Twelve weeks of ready-made situations"
        ]
      ],
      "slides": [
        {
          "title": "Three parts, ten minutes",
          "points": [
            "**One story (2 minutes):** someone tells a real moment from last week, good or bad.",
            "**One practice (6 minutes):** two people act it out. Then once more, better.",
            "**One promise (2 minutes):** everyone says one thing they’ll do differently this week.",
            "Same time, same place, every week. Standing up keeps it short."
          ],
          "picture": {
            "on": "paper",
            "alt": "The huddle in three parts with times: one story for two minutes, one practice for six, one promise for two",
            "body": [
              {
                "is": "head",
                "title": "Monday huddle, 8:50",
                "tag": {
                  "text": "10 minutes",
                  "tone": "blue"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "One story",
                    "value": "2 min",
                    "mark": 1,
                    "small": "A real moment from last week"
                  },
                  {
                    "text": "One practice",
                    "value": "6 min",
                    "mark": 2,
                    "small": "Act it out, then once more, better"
                  },
                  {
                    "text": "One promise",
                    "value": "2 min",
                    "mark": 3,
                    "small": "One thing each of us will do"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Standing up. Doors open at 9.",
                "tone": "grey",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Let the team bring the story",
          "points": [
            "Take turns: this week Emeka, next week Halima. **Their stories are more real than yours.**",
            "Bad moments are welcome. Say so, and never punish anyone for a story they tell here.",
            "Ask one question: **“What would you do differently?”** Let the team answer before you do."
          ],
          "tip": "If nobody has a story, use one from the list of twelve on the next slide.",
          "picture": {
            "on": "scene",
            "alt": "Emeka tells the huddle about a customer who wanted a refund without a receipt, and Funke asks the team what they’d do differently",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Emeka",
                    "text": "A man wanted a refund with no receipt. I said no and he shouted.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Thank you. What would you do differently?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Halima",
                    "text": "Look him up by phone number first. He might be in the system."
                  }
                ]
              },
              {
                "is": "note",
                "text": "A bad moment, told openly. Nobody is in trouble.",
                "tone": "green",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Practise it, then once more, better",
          "points": [
            "Two people act it out: one is the customer, one serves. **Say the real words, out loud.**",
            "The rest watch for one thing from your standard: the start, the middle, or the end.",
            "Then run it again with the better version. The second run is where people learn."
          ],
          "careful": "Keep the customer realistic, not cruel. The aim is practice, not embarrassing anyone.",
          "picture": {
            "on": "scene",
            "alt": "Halima plays the customer and Emeka serves. The first run ends in an argument; the second, using the phone number, ends with the refund sorted.",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "First run",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "them",
                            "who": "Halima as customer",
                            "text": "I want my money back."
                          },
                          {
                            "from": "us",
                            "who": "Emeka",
                            "text": "No receipt, no refund. Sorry."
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
                    "title": "Second run",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "them",
                            "who": "Halima as customer",
                            "text": "I want my money back."
                          },
                          {
                            "from": "us",
                            "who": "Emeka",
                            "text": "Let me look you up by your phone number."
                          }
                        ]
                      }
                    ],
                    "mark": 3,
                    "way": "right"
                  }
                ]
              },
              {
                "is": "note",
                "text": "The team watched for the middle: did he listen first?",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Twelve weeks, ready to go",
          "points": [
            "Keep a list of the situations your team meets most. Here are twelve to start with.",
            "Run one a week. After twelve weeks, start again: the team will be better, and the stories will be new.",
            "Write the promise of the week in the team’s WhatsApp group so it stays in sight."
          ],
          "picture": {
            "on": "paper",
            "alt": "Twelve situations for twelve weeks of huddles, from a long queue to a customer filming",
            "body": [
              {
                "is": "head",
                "title": "Twelve huddles"
              },
              {
                "is": "table",
                "cols": [
                  "Week",
                  "Situation"
                ],
                "rows": [
                  [
                    "1",
                    {
                      "text": "A long queue, and someone pushes in",
                      "mark": 1
                    }
                  ],
                  [
                    "2",
                    "A refund with no receipt"
                  ],
                  [
                    "3",
                    "The order is late and they’ve come twice"
                  ],
                  [
                    "4",
                    "A customer asks for a discount you can’t give"
                  ],
                  [
                    "5",
                    "No power, card machine down"
                  ],
                  [
                    "6",
                    "A WhatsApp complaint late at night"
                  ],
                  [
                    "7",
                    "A customer filming you on their phone"
                  ],
                  [
                    "8",
                    "Someone who doesn’t speak English well"
                  ],
                  [
                    "9",
                    "A colleague was rude, and the customer tells you"
                  ],
                  [
                    "10",
                    "A transfer “has left” but hasn’t arrived"
                  ],
                  [
                    "11",
                    "A customer with a disability needs help"
                  ],
                  [
                    "12",
                    {
                      "text": "A regular who expects special treatment",
                      "mark": 2
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Promise of the week goes in the group.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Turn the huddle into a list of announcements.",
        "Use a story someone told to discipline them later.",
        "Skip it because you’re busy. Busy weeks are why you need it."
      ],
      "trouble": [
        [
          "Shifts mean the team is never all together",
          "Run it twice, once for each shift, with the same situation."
        ],
        [
          "People are shy to act it out",
          "Play the customer yourself first, badly, so it’s safe to try."
        ],
        [
          "It keeps running over",
          "Use a timer on your phone. Stop at ten minutes even if it isn’t finished."
        ]
      ],
      "remember": {
        "rule": "One story, one practice, one promise.",
        "turn": "Choose your huddle time this week, and ask one person to bring a real story from last week."
      },
      "rules": [
        "Our huddle is every {day|Which day your huddle is|Monday} at {time|What time your huddle starts|8:50}, for ten minutes.",
        "The promise of the week goes in {group|Where the promise of the week is posted|the team WhatsApp group}."
      ],
      "questions": [
        {
          "ask": "What should take most of the ten minutes?",
          "options": [
            "Acting out one real situation, twice",
            "Telling the team about new prices and rotas",
            "Going through last week’s complaints one by one"
          ],
          "why": "Practice is what changes how people serve. Announcements can go in the group.",
          "hint": "Which part is the team actually doing, not listening?"
        },
        {
          "ask": "Emeka tells the huddle he got angry with a customer last week. What do you do?",
          "options": [
            "Thank him, and ask the team what they’d do differently",
            "Make a note to discuss his behaviour with him privately",
            "Move on quickly so he isn’t embarrassed"
          ],
          "why": "If a story told at the huddle leads to trouble, nobody will tell one again.",
          "hint": "What happens to next week’s stories if this one gets him in trouble?"
        }
      ]
    },
    {
      "code": "M-04",
      "title": "Take over a hard conversation",
      "when": "A customer asks for the manager, or it’s getting out of hand",
      "aim": "Step into a heated conversation in a way that helps the customer and backs your staff member, without undoing them in front of anyone.",
      "facts": [
        [
          "Who",
          "Supervisors and managers"
        ],
        [
          "Where",
          "Counter, phone, office"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "Words that help both sides"
        ]
      ],
      "before": [
        "You’ve done Customer Service: Difficult Situations, or know how to calm someone down.",
        "You know what your staff member can and can’t offer, and what you can."
      ],
      "beforeNote": {
        "title": "Your staff member was right",
        "text": "Often they followed the rules exactly, and the customer is still shouting. Stepping in isn’t saying they were wrong."
      },
      "slides": [
        {
          "title": "Get the facts first, in ten seconds",
          "points": [
            "Before you say anything to the customer, ask your staff member quietly: **“What’s happened, and what have you offered?”**",
            "You need two facts: what the customer wants, and what’s already been said.",
            "Walking in without them is how managers contradict their team by accident."
          ],
          "picture": {
            "on": "scene",
            "alt": "Funke arrives as Mr Okon shouts about an exchange. She asks Tunde quietly what happened and what he offered before turning to Mr Okon.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Okon",
                    "text": "I want to see your manager. Now!"
                  },
                  {
                    "from": "note",
                    "text": "Funke steps behind the counter.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Funke, quietly",
                    "text": "What’s happened, and what have you offered?",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Tunde, quietly",
                    "text": "He wants cash back. Policy is exchange only. I offered an exchange.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Introduce yourself, and lower the temperature",
          "points": [
            "Say your name and role, and that you’re there to help: **“I’m Funke, the supervisor. Let’s sort this out.”**",
            "Let them tell you, even though you’ve just heard it. They need to say it to someone in charge.",
            "Name what they feel and what they want, in their words."
          ],
          "tip": "Standing beside your staff member, not in front of them, shows you’re one team.",
          "picture": {
            "on": "scene",
            "alt": "Funke stands beside Tunde, introduces herself and lets Mr Okon explain again, then names what he wants",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "I’m Funke, the supervisor. Tell me what happened.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mr Okon",
                    "text": "The blender broke in a week. I don’t want another one. I want my money."
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "A week, and it broke. I understand why you don’t trust another one.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Beside Tunde, not in front of him.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Back your staff, and still decide",
          "points": [
            "**Never say “he shouldn’t have said that”** in front of the customer, even if he shouldn’t have.",
            "Confirm what your staff member said was right: **“Tunde’s right that our policy is exchange.”**",
            "Then use what only you can do, if it’s fair: a different model, a repair, a refund you’re allowed to approve.",
            "If the answer is still no, say it once, kindly, with the reason and what you can do instead."
          ],
          "careful": "If your staff member really got it wrong, put it right for the customer without blaming them: “Let me sort this out for you.” Discuss it with them afterwards.",
          "picture": {
            "on": "scene",
            "alt": "Funke backs Tunde on the policy, then uses her own authority to offer a different brand or a store credit, and Mr Okon chooses the store credit",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Undoes him",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Supervisor",
                            "text": "Sorry, he’s new. Of course you can have cash."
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
                    "title": "Backs him",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Funke",
                            "text": "Tunde’s right, it’s exchange only. But I can give you a different brand, or store credit.",
                            "mark": 2
                          },
                          {
                            "from": "them",
                            "who": "Mr Okon",
                            "text": "Store credit, then."
                          }
                        ]
                      }
                    ],
                    "mark": 3,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Afterwards: two minutes with your staff member",
          "points": [
            "Thank them for staying calm, if they did.",
            "Say what they did right, and if there’s one thing to try next time, say it now, in private.",
            "Ask how they are. Being shouted at is hard, even when you were right."
          ],
          "picture": {
            "on": "scene",
            "alt": "After Mr Okon leaves, Funke thanks Tunde, tells him what he did right and asks how he is",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Mr Okon has gone."
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "You stayed calm and kept to the policy. That was right.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Next time, offer store credit yourself. You’re allowed to.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Are you okay? That was loud.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Tunde",
                    "text": "I’m fine. Thanks for coming."
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Contradict or blame your staff member in front of the customer.",
        "Give in to shouting with something you wouldn’t give a polite customer.",
        "Walk away afterwards without checking on your staff member."
      ],
      "trouble": [
        [
          "The customer insults your staff member",
          "Stop it calmly: “I’ll help you, but I won’t have my colleague spoken to like that.”"
        ],
        [
          "Your staff member is still arguing when you arrive",
          "Ask them to do something useful: “Could you check the stock for me?” Then take over."
        ],
        [
          "The customer threatens violence",
          "Safety comes first. Follow lesson M-07 and your company’s safety steps."
        ]
      ],
      "remember": {
        "rule": "Facts first, back your staff, then decide.",
        "turn": "Ask your team what they can offer without you, and what needs you. Write both down so everyone knows."
      },
      "rules": [
        "Staff can offer {staff_can|What staff can offer without you|an exchange or a repair} without asking a supervisor.",
        "A supervisor can approve {supervisor_can|What a supervisor can approve|store credit, or a refund up to ₦20,000}."
      ],
      "questions": [
        {
          "ask": "A customer demands the manager. What’s the first thing you do?",
          "options": [
            "Ask your staff member quietly what happened and what they offered",
            "Apologise to the customer for your staff member",
            "Take the customer to the office straight away"
          ],
          "why": "Without the facts, you might contradict your staff or promise something already refused.",
          "hint": "What do you need to know before you speak?"
        },
        {
          "ask": "Tunde followed the policy correctly, and the customer is still angry. What do you say?",
          "options": [
            "“Tunde’s right about the policy. Here’s what I can do.”",
            "“He’s new, sorry. Let me make an exception.”",
            "“The policy is the policy. There’s nothing more we can do.”"
          ],
          "why": "It backs Tunde and still helps the customer with what only you can offer.",
          "hint": "Which answer helps both the customer and Tunde?"
        },
        {
          "ask": "Once the customer has gone, what should you do first?",
          "options": [
            "Thank your staff member and ask how they are",
            "Write up what your staff member did wrong",
            "Go straight back to what you were doing"
          ],
          "why": "Being shouted at is hard even when you’re right. A thank you and a check keeps people confident.",
          "hint": "How might Tunde be feeling?"
        }
      ]
    },
    {
      "code": "M-05",
      "title": "Run the complaint log",
      "when": "Every complaint, and once a month to review them",
      "aim": "Write every complaint down the same way, so once a month you can find the few causes behind most of them, and fix those.",
      "facts": [
        [
          "Who",
          "Supervisors and managers"
        ],
        [
          "Where",
          "A notebook, a sheet or Centa"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "A monthly review in five questions"
        ]
      ],
      "slides": [
        {
          "title": "Write every one down, the same way",
          "points": [
            "Every complaint gets one line: **date, who, what happened, what we did, and whether it’s closed.**",
            "Include the small ones and the ones fixed on the spot. They’re where patterns hide.",
            "Anyone in the team can add a line. Make it easy: a shared sheet, or a page by the till."
          ],
          "picture": {
            "on": "paper",
            "alt": "A complaint log with columns for date, customer, what happened, what was done and whether it’s closed",
            "body": [
              {
                "is": "head",
                "title": "Complaint log",
                "tag": {
                  "text": "November",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Date",
                  "Who",
                  "What happened",
                  "What we did",
                  "Closed"
                ],
                "rows": [
                  [
                    "3 Nov",
                    "Mrs Eze",
                    {
                      "text": "Order late, no call",
                      "mark": 1
                    },
                    "Called, delivered next day",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    "5 Nov",
                    "Mr Okon",
                    "Blender broke in a week",
                    "Store credit",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    "6 Nov",
                    "Caller",
                    {
                      "text": "Order late, no call",
                      "mark": 2
                    },
                    "Apologised",
                    {
                      "tag": {
                        "text": "No",
                        "tone": "amber",
                        "mark": 3
                      }
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Twenty complaints, one cause behind eight",
          "points": [
            "At the end of the month, put the complaints into groups by **cause**, not by who complained.",
            "Here, eight of twenty are late orders where **nobody called**. That’s one cause.",
            "Fixing one cause behind eight complaints beats apologising well eight times."
          ],
          "tip": "Look past the first answer. “Late order” is what happened. “Nobody tells the customer when the van is full” is the cause.",
          "picture": {
            "on": "paper",
            "alt": "November’s twenty complaints grouped by cause: eight are late orders with no call, five are faulty goods, four are waits at the counter and three are other",
            "body": [
              {
                "is": "head",
                "title": "November, by cause",
                "tag": {
                  "text": "20 complaints",
                  "tone": "grey"
                }
              },
              {
                "is": "bars",
                "title": "Complaints",
                "items": [
                  {
                    "label": "Late, and nobody called",
                    "share": 0.4,
                    "value": "8"
                  },
                  {
                    "label": "Faulty goods",
                    "share": 0.25,
                    "value": "5"
                  },
                  {
                    "label": "Waiting at the counter",
                    "share": 0.2,
                    "value": "4"
                  },
                  {
                    "label": "Other",
                    "share": 0.15,
                    "value": "3"
                  }
                ],
                "mark": 1
              },
              {
                "is": "note",
                "text": "The cause: when the van is full, nobody tells the customer.",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "note",
                "text": "The fix: dispatch messages the front desk by noon; they call each customer.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "The monthly review in five questions",
          "points": [
            "**1. How many,** and is it more or fewer than last month?",
            "**2. What’s the biggest cause?** **3. What will we change** to fix it, and who owns it?",
            "**4. Which are still open,** and why? **5. Did last month’s fix work?**",
            "Half an hour, once a month, with whoever can change things."
          ],
          "picture": {
            "on": "paper",
            "alt": "Five questions for the monthly complaint review, with November’s answers",
            "body": [
              {
                "is": "head",
                "title": "Monthly review",
                "tag": {
                  "text": "November",
                  "tone": "blue"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "How many?",
                    "value": "20, up from 14",
                    "mark": 1
                  },
                  {
                    "text": "Biggest cause?",
                    "value": "Late, nobody called",
                    "mark": 2
                  },
                  {
                    "text": "What will we change? Who?",
                    "value": "Noon message, Funke",
                    "mark": 2
                  },
                  {
                    "text": "Still open?",
                    "value": "2, waiting on supplier",
                    "mark": 3
                  },
                  {
                    "text": "Did last month’s fix work?",
                    "value": "Yes, queue complaints down",
                    "mark": 3,
                    "strong": true
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Close the loop",
          "points": [
            "Tell the team what you found and what’s changing. **They’ll log more when they see it matters.**",
            "Where you can, tell the customers who complained: “You told us, and here’s what we changed.”",
            "Next month, check the cause went down. If it didn’t, the fix didn’t work: try another."
          ],
          "picture": {
            "on": "phone",
            "alt": "A message from Funke to the team group about November’s complaints and the change to late orders",
            "body": [
              {
                "is": "head",
                "title": "Team group"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "November: 20 complaints. 8 were late orders where nobody called the customer."
                  },
                  {
                    "from": "us",
                    "text": "From Monday: dispatch messages us by 12 with any order that’s late. We call each customer by 2."
                  },
                  {
                    "from": "them",
                    "text": "Good. That’s most of my calls."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Told the team what changed, and why.",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "December: check late-order complaints went down.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Only log the complaints that reached you.",
        "Treat a complaint as one person’s fault before you’ve looked for the cause.",
        "Use the log to count against the person who served them."
      ],
      "trouble": [
        [
          "The team doesn’t log small complaints",
          "Make it one line, and thank people at the huddle for logging. Never punish a logged complaint."
        ],
        [
          "The cause is in another team, like dispatch",
          "Take the numbers to their supervisor. Numbers start better conversations than blame."
        ],
        [
          "There are too many causes to fix",
          "Fix the biggest one this month. Only that one."
        ]
      ],
      "remember": {
        "rule": "Count causes, fix the biggest, check it worked.",
        "turn": "Take last month’s complaints, even from memory, and sort them into causes. Which one is behind the most?"
      },
      "rules": [
        "Complaints are logged in {where|Where complaints are logged|the shared complaints sheet}.",
        "We review them on the {day|When the monthly review happens|first Monday of each month}, with {who|Who comes to the review|the supervisor and the store manager}."
      ],
      "questions": [
        {
          "ask": "Eight of twenty complaints are late orders where nobody called. What’s the best next step?",
          "options": [
            "Find out why nobody calls, and change that",
            "Remind the team to apologise more warmly",
            "Give the eight customers a discount next time"
          ],
          "why": "One cause behind eight complaints is worth fixing at the cause, so it stops happening.",
          "hint": "What would stop the ninth one happening?"
        },
        {
          "ask": "Which complaints belong in the log?",
          "options": [
            "Every complaint, including small ones fixed on the spot",
            "Only the ones a manager had to deal with",
            "Only the ones that were still open at the end of the day"
          ],
          "why": "The small ones show the patterns. If you only log the big ones, you only see the big ones.",
          "hint": "Where do patterns hide?"
        },
        {
          "ask": "You fixed last month’s biggest cause. What should you check this month?",
          "options": [
            "Whether complaints with that cause went down",
            "Whether the team liked the change",
            "Whether total complaints went to zero"
          ],
          "why": "A fix is only a fix if the cause goes down. If it didn’t, try something else.",
          "hint": "How do you know a fix worked?"
        }
      ]
    },
    {
      "code": "M-06",
      "title": "Measure what matters",
      "when": "Choosing what your team is judged on",
      "aim": "Pick a few numbers that tell you whether customers are well served, count them simply, and avoid numbers that reward the wrong thing.",
      "facts": [
        [
          "Who",
          "Supervisors and managers"
        ],
        [
          "Where",
          "Shop, clinic, call desk"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "Three numbers, and how to count them"
        ]
      ],
      "slides": [
        {
          "title": "Three numbers that matter",
          "points": [
            "**Reply time:** how long customers wait before someone starts helping them.",
            "**Promises kept:** of the times we said “by four o’clock”, how many did we keep?",
            "**Solved first time:** how many customers needed only one visit, call or chat.",
            "Customers who get all three tend to come back. These are worth a supervisor’s attention."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three numbers on a weekly board: reply time, promises kept and solved first time, with this week’s figures",
            "body": [
              {
                "is": "head",
                "title": "This week",
                "tag": {
                  "text": "Week 47",
                  "tone": "grey"
                }
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Reply time",
                    "value": "6 min",
                    "small": "WhatsApp, average",
                    "mark": 1
                  },
                  {
                    "label": "Promises kept",
                    "value": "82%",
                    "small": "41 of 50",
                    "mark": 2
                  },
                  {
                    "label": "Solved first time",
                    "value": "74%",
                    "small": "148 of 200",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Same numbers, different places",
          "points": [
            "In a **shop**, reply time is the wait at the counter. In a **clinic**, it’s the wait to be seen. On a **call desk**, it’s rings and hold time.",
            "Promises kept and solved first time work everywhere.",
            "Pick the version you can count without a new system."
          ],
          "picture": {
            "on": "paper",
            "alt": "How the three numbers look in a shop, a clinic and a call desk",
            "body": [
              {
                "is": "head",
                "title": "Three places"
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "Shop",
                  "Clinic",
                  "Call desk"
                ],
                "rows": [
                  [
                    {
                      "text": "Reply time",
                      "mark": 1
                    },
                    "Wait at the counter",
                    "Wait to be seen",
                    "Rings and hold"
                  ],
                  [
                    {
                      "text": "Promises kept",
                      "mark": 2
                    },
                    "Call-backs on time",
                    "Results on the day said",
                    "Call-backs on time"
                  ],
                  [
                    {
                      "text": "Solved first time",
                      "mark": 2
                    },
                    "One visit",
                    "No repeat visit",
                    "One call"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Count the version you can, without a new system.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Count it simply",
          "points": [
            "**Promises kept:** each time someone gives a time, they write it in the log. At the end of the day, tick the ones kept.",
            "**Solved first time:** ask at the end, “Is there anything else you need to come back for?” Tally yes and no.",
            "**Reply time:** check WhatsApp at three set times a day and note the oldest unanswered message."
          ],
          "tip": "A rough number every week beats a perfect number every quarter.",
          "picture": {
            "on": "paper",
            "alt": "A promise log with times promised and ticks for the ones kept at the end of the day",
            "body": [
              {
                "is": "head",
                "title": "Promises today",
                "tag": {
                  "text": "Tuesday",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Who",
                  "We said",
                  "Kept?"
                ],
                "rows": [
                  [
                    "Mrs Eze",
                    "Call by 4",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Mr Okon",
                    "Credit note by 12",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    "Caller, Ikeja",
                    "Delivery Thursday",
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red",
                        "mark": 1
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "2 of 3 kept. The miss goes in the complaint log too.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Numbers that reward the wrong thing",
          "points": [
            "Judge people on **how fast calls end**, and they’ll end calls before the problem is solved.",
            "Judge them on **no complaints**, and complaints stop being logged.",
            "Look at the three together, and talk about them with the team. **Never use them alone to punish one person.**"
          ],
          "careful": "If one number jumps suddenly, ask why before you celebrate. A sharp fall in complaints can mean nobody is logging them.",
          "picture": {
            "on": "paper",
            "alt": "Two numbers that backfire, short calls and zero complaints, beside what people do to hit them",
            "body": [
              {
                "is": "head",
                "title": "Watch out"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Call length",
                    "body": [
                      {
                        "is": "note",
                        "text": "Calls ended early. Customers call back."
                      }
                    ],
                    "mark": 1,
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Zero complaints",
                    "body": [
                      {
                        "is": "note",
                        "text": "Complaints stop being written down."
                      }
                    ],
                    "mark": 2,
                    "way": "wrong"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Three numbers together, talked about with the team.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Rank people publicly by a single number.",
        "Add a number you won’t look at every week.",
        "Count something only because it’s easy to count."
      ],
      "trouble": [
        [
          "The team says the numbers are unfair",
          "Ask what would make them fairer, and agree it. Numbers people trust get better."
        ],
        [
          "You haven’t got time to count",
          "Count one number for a month, then add the next."
        ],
        [
          "A number gets worse",
          "Bring it to the huddle and ask the team why. They usually know."
        ]
      ],
      "remember": {
        "rule": "Reply fast, keep promises, solve it once.",
        "turn": "Start a promise log at your counter or phone desk tomorrow. At closing, count how many you kept."
      },
      "rules": [
        "We count {numbers|Which numbers your team counts|reply time, promises kept and solved first time} every {when|How often you count them|Friday}.",
        "Our goal for promises kept is {goal|Your goal for promises kept|9 out of 10}."
      ],
      "questions": [
        {
          "ask": "Which number best shows whether customers trust what your team says?",
          "options": [
            "Promises kept",
            "Number of customers served",
            "Average call length"
          ],
          "why": "It counts whether we did what we said, when we said. That’s what trust is built on.",
          "hint": "Which one is about keeping your word?"
        },
        {
          "ask": "A manager wants to reward the person with the shortest calls. What’s the risk?",
          "options": [
            "People end calls before the problem is solved",
            "People spend too long on each call",
            "Customers get more help than they need"
          ],
          "why": "People chase the number they’re judged on. Short calls can mean customers calling back.",
          "hint": "What’s the quickest way to make calls shorter?"
        },
        {
          "ask": "Complaints fell from 20 to 3 in one month. What should you do first?",
          "options": [
            "Check that complaints are still being logged",
            "Thank the team and announce the result",
            "Lower the goal for next month"
          ],
          "why": "A sudden drop can mean a real improvement, or that people stopped writing them down. Find out which.",
          "hint": "What else could make the number fall?"
        }
      ]
    },
    {
      "code": "M-07",
      "title": "Look after your team",
      "when": "After a customer threatens, insults or frightens someone",
      "aim": "Know what to do in the hour after a frightening incident, and over the week after, so your staff member is safe, heard and supported.",
      "facts": [
        [
          "Who",
          "Supervisors and managers"
        ],
        [
          "Where",
          "Anywhere your team works"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "A checklist for the day and the week after"
        ]
      ],
      "slides": [
        {
          "title": "The first hour: safe, then heard",
          "points": [
            "**Make them safe.** Take them off the counter or the phone, somewhere quiet, with water.",
            "**Cover their work** yourself, or ask a colleague. Nobody goes straight back.",
            "**Listen.** Let them tell you what happened. Don’t judge how they handled it.",
            "If anyone is hurt, get first aid and medical help first. Everything else waits."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer has threatened Halima. Funke takes her to the back office with water while Emeka covers the counter.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "A customer has just threatened Halima, then left."
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Come and sit in the office. Emeka will cover the counter.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Funke",
                    "text": "Here’s some water. Tell me what happened, in your own time.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Halima",
                    "text": "He said he’d wait for me outside after work."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Off the counter, covered, listened to.",
                "tone": "green",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Write it down while it’s fresh",
          "points": [
            "Write what was said and done, the time, who saw it, and any CCTV or messages. **Their words, not yours.**",
            "Save any WhatsApp messages, voicemails or call logs before they’re lost.",
            "Report it the way your company does, the same day."
          ],
          "tip": "Facts written down within the hour carry far more weight than memories from next week.",
          "picture": {
            "on": "paper",
            "alt": "An incident note with time, what was said, who saw it, CCTV and the customer’s phone number",
            "body": [
              {
                "is": "head",
                "title": "Incident note",
                "tag": {
                  "text": "Same day",
                  "tone": "red"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "When",
                    "value": "Tue 14 Nov, 3:40 pm",
                    "mark": 1
                  },
                  {
                    "label": "What was said",
                    "value": "“I’ll wait for you outside after work.”",
                    "mark": 1
                  },
                  {
                    "label": "Who saw it",
                    "value": "Emeka, and a customer, Mrs Eze",
                    "mark": 1
                  },
                  {
                    "label": "Evidence",
                    "value": "CCTV counter camera, 3:35–3:45",
                    "mark": 2
                  },
                  {
                    "label": "Reported to",
                    "value": "Store manager, 4:15 pm",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Make the rest of today safe",
          "points": [
            "If they were threatened, **don’t let them leave alone.** Arrange for a colleague to walk out with them, or transport home.",
            "Tell security, and the team, what to do if the person comes back.",
            "If there was a threat of violence, the company should consider reporting it to the police. Don’t leave that decision to the victim alone."
          ],
          "careful": "Never tell someone “it’s part of the job”. Abuse and threats are not part of anyone’s job.",
          "picture": {
            "on": "paper",
            "alt": "The rest of the day: a colleague walks Halima out, security has the customer’s description, the team knows what to do if he returns",
            "body": [
              {
                "is": "head",
                "title": "Rest of today"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Emeka walks out with Halima at closing",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Security has his description and the time",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Team told: if he returns, call the manager, don’t serve",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Manager decides on reporting to the police",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The week after",
          "points": [
            "**Next day:** ask how they slept, and whether they want to work somewhere else for a few days.",
            "**During the week:** check in briefly, more than once. Some people feel worse on day three than day one.",
            "**End of the week:** tell them what was done about it. Then use the story, with their permission, at a huddle."
          ],
          "picture": {
            "on": "paper",
            "alt": "Funke’s check-ins over the week after: next day, mid-week, end of week, and what she tells Halima",
            "body": [
              {
                "is": "head",
                "title": "Halima, week after"
              },
              {
                "is": "table",
                "cols": [
                  "When",
                  "What"
                ],
                "rows": [
                  [
                    "Wednesday",
                    {
                      "text": "“How did you sleep? Back office for a few days?”",
                      "mark": 1
                    }
                  ],
                  [
                    "Friday",
                    {
                      "text": "Quick check-in. Still worried about the car park.",
                      "mark": 2
                    }
                  ],
                  [
                    "Monday",
                    {
                      "text": "Told her: he’s been banned, security has his photo.",
                      "mark": 3
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Asked before using her story at a huddle.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Send someone straight back to the counter after they’ve been threatened.",
        "Ask “what did you do to make him angry?”",
        "Let someone who was threatened leave alone that day."
      ],
      "trouble": [
        [
          "They say they’re fine and want to carry on",
          "Give them ten minutes away anyway, then let them decide. Check in again before closing."
        ],
        [
          "The customer is a big, regular account",
          "Your staff come first. A customer who threatens staff is dealt with by the manager, whatever they spend."
        ],
        [
          "It keeps affecting them weeks later",
          "Talk to HR about support, time off, or counselling if your company offers it."
        ]
      ],
      "remember": {
        "rule": "Safe, heard, written down, checked on.",
        "turn": "Find out today what your company’s steps are after a threat: who you report to, and how staff get home safely."
      },
      "rules": [
        "Incidents are reported to {who|Who incidents are reported to|the store manager and HR} the same day.",
        "Security can be reached on {security|How to reach security|0803 000 0000}."
      ],
      "questions": [
        {
          "ask": "A customer has just threatened Halima and left. What do you do first?",
          "options": [
            "Take her somewhere quiet and have someone cover her work",
            "Ask her what she said to make him angry",
            "Ask her to finish serving the queue, then talk"
          ],
          "why": "Safety and calm first. Everything else, including the facts, comes after.",
          "hint": "What does she need in the next five minutes?"
        },
        {
          "ask": "The customer said he’d wait for her outside after work. What should happen at closing?",
          "options": [
            "She doesn’t leave alone: a colleague goes with her, or transport is arranged",
            "She leaves a little early, before he might come back",
            "She decides for herself whether she needs help"
          ],
          "why": "A threat about later is a real risk. The company makes sure she gets home safely.",
          "hint": "Who should carry the responsibility for her safety?"
        },
        {
          "ask": "Three days later, Halima says she’s still anxious. What do you do?",
          "options": [
            "Keep checking in, and talk to HR about more support",
            "Remind her it’s been three days and she should move on",
            "Move her to another branch without asking her"
          ],
          "why": "Some people feel worse days later. Keep listening, and get her the support your company offers.",
          "hint": "What did the lesson say about day three?"
        }
      ]
    }
  ]
}$course$::jsonb, 7, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'customer-service-leading'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'customer-service-leading';

COMMIT;
