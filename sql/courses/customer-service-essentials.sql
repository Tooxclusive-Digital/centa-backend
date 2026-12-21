-- Publishes Customer Service: Essentials (customer-service-essentials), 14 lessons, as
-- number 5 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/customer-service-essentials.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('customer-service-essentials', $course${
  "slug": "customer-service-essentials",
  "title": "Customer Service: Essentials",
  "category": "Customer service",
  "summary": "How to look after customers so they come back: the first minute, finding what they need, the words that work, honest answers, waits, promises, phone and WhatsApp, and fair treatment for everyone.",
  "audience": "Everyone who deals with customers",
  "suggestedRoles": [
    "customer service",
    "customer care",
    "receptionist",
    "front desk",
    "sales",
    "cashier",
    "shop assistant",
    "call centre"
  ],
  "colour": "clay",
  "addedOn": "2026-12-22",
  "sample": "E-04",
  "lessons": [
    {
      "code": "E-01",
      "title": "What good service is",
      "when": "Every working day",
      "aim": "Know the three things customers judge you on, who your customers really are, and what one of them is worth.",
      "facts": [
        [
          "Who",
          "Everyone, front and back"
        ],
        [
          "Where",
          "Counter, phone, chat, office"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Three questions to check yourself"
        ]
      ],
      "slides": [
        {
          "title": "One late order, three answers",
          "points": [
            "**Tunde** blames someone else. Mr Bello still doesn’t know where his order is.",
            "**Kemi** is friendly, but “soon” isn’t an answer. He’ll have to ask again tomorrow.",
            "**Ada** says what happened, what she’s doing and when he’ll hear. He can get on with his day."
          ],
          "tip": "The order was equally late all three times. What changed is what Mr Bello walked away with.",
          "picture": {
            "on": "scene",
            "alt": "Mr Bello asks where his late order is, and three colleagues answer in three ways. Only Ada’s answer says what happened and when he’ll hear.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "My order was for yesterday. Where is it?"
                  }
                ]
              },
              {
                "is": "card",
                "title": "Tunde",
                "body": [
                  {
                    "is": "chat",
                    "items": [
                      {
                        "from": "us",
                        "who": "Tunde",
                        "text": "That’s the driver’s fault, not ours."
                      }
                    ]
                  }
                ],
                "mark": 1,
                "way": "wrong"
              },
              {
                "is": "card",
                "title": "Kemi",
                "body": [
                  {
                    "is": "chat",
                    "items": [
                      {
                        "from": "us",
                        "who": "Kemi",
                        "text": "Oh, sorry sir! It’s coming very soon."
                      }
                    ]
                  }
                ],
                "mark": 2,
                "way": "wrong"
              },
              {
                "is": "card",
                "title": "Ada",
                "body": [
                  {
                    "is": "chat",
                    "items": [
                      {
                        "from": "us",
                        "who": "Ada",
                        "text": "It missed the van yesterday. It’s on today’s, and I’ll call you by two to confirm."
                      }
                    ]
                  }
                ],
                "mark": 3,
                "way": "right"
              }
            ]
          }
        },
        {
          "title": "What customers judge you on",
          "points": [
            "**Was it easy?** One visit, one person, one form. Every extra step counts against you.",
            "**Did you keep your word?** If you said two o’clock, was it two o’clock?",
            "**Were you respectful?** They were greeted, listened to, and never made to feel small."
          ],
          "tip": "A large study of service calls found that saving people effort does more to keep them than going out of your way to delight them.",
          "picture": {
            "on": "paper",
            "alt": "A customer’s feedback card with three questions: was it easy, did we keep our word, were we respectful",
            "body": [
              {
                "is": "head",
                "title": "How was it today?",
                "tag": {
                  "text": "Mr Bello",
                  "tone": "grey"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Was it easy?",
                    "value": "Yes",
                    "mark": 1,
                    "small": "One visit, nothing to fill in twice"
                  },
                  {
                    "text": "Did we keep our word?",
                    "value": "Yes",
                    "mark": 2,
                    "small": "You said you’d call by two, and you did"
                  },
                  {
                    "text": "Were we respectful?",
                    "value": "Yes",
                    "mark": 3,
                    "small": "Ada listened to the end"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Will you come back?  Yes.",
                "tone": "green"
              }
            ]
          }
        },
        {
          "title": "Everyone has customers",
          "points": [
            "Some **pay the company**: the person at the counter, the caller, the patient, the guest, the parent.",
            "Some are **colleagues**. The storekeeper’s customer is the front desk. HR’s customer is you.",
            "When a colleague is waiting for you, a paying customer is usually waiting behind them."
          ],
          "tip": "The same three questions work inside the company: was it easy, did I keep my word, was I respectful?",
          "picture": {
            "on": "paper",
            "alt": "Who is waiting for whom: Mr Bello waits for Ada, Ada waits for Musa in the store, and Musa waits for Ngozi in accounts",
            "body": [
              {
                "is": "head",
                "title": "Who’s waiting for whom"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Mr Bello",
                    "value": "waits for Ada",
                    "mark": 1,
                    "small": "He paid, and wants his order"
                  },
                  {
                    "text": "Ada, front desk",
                    "value": "waits for Musa",
                    "mark": 2,
                    "small": "She needs it picked and packed"
                  },
                  {
                    "text": "Musa, store",
                    "value": "waits for Ngozi",
                    "mark": 3,
                    "small": "He needs the payment confirmed"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Ngozi has never met Mr Bello. He’s still her customer."
              }
            ]
          }
        },
        {
          "title": "What one person is worth",
          "points": [
            "Mrs Okafor spends **₦15,000** a month with you. That’s **₦180,000 a year**.",
            "She also talks. If she brings one friend who buys like her, that’s **₦360,000**.",
            "So an argument over ₦2,000 is never about ₦2,000.",
            "You can’t tell who will stay when they walk in. Treat everyone as the one who will."
          ],
          "picture": {
            "on": "paper",
            "alt": "What Mrs Okafor spends in a month, in a year, and with one friend, beside a ₦2,000 refund she asked for",
            "body": [
              {
                "is": "head",
                "title": "Mrs Okafor"
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "A month",
                    "value": "₦15,000"
                  },
                  {
                    "label": "A year",
                    "value": "₦180,000",
                    "small": "Twelve visits",
                    "mark": 1
                  },
                  {
                    "label": "With a friend",
                    "value": "₦360,000",
                    "small": "A year",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "card",
                "title": "Today",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "She wants back",
                        "value": "₦2,000",
                        "mark": 3
                      },
                      {
                        "text": "At stake",
                        "value": "All of the above",
                        "strong": true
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
        "Blame a colleague, the system or “the company” to a customer.",
        "Say “soon” when you don’t know when.",
        "Treat a colleague’s request as less urgent because they don’t pay."
      ],
      "trouble": [
        [
          "You can’t fix it yourself",
          "Find the person who can, and stay with the customer until the two have met."
        ],
        [
          "You don’t know the answer",
          "Say so, find out, and give a time you’ll be back with it."
        ],
        [
          "A colleague was rude to your customer",
          "Put it right with the customer first. Speak to your colleague later, in private."
        ]
      ],
      "remember": {
        "rule": "Make it easy, keep your word, show respect.",
        "turn": "Think of the best service you’ve had this year, anywhere. Which of the three was it?"
      },
      "rules": [
        "Our promise to customers: {promise|Your promise to customers|we answer the same day, and we do what we say}.",
        "Our values: {values|Your company’s values|honesty, care and speed}.",
        "Most of our customers are {customers|Who your customers are|families and small offices around Lekki}."
      ],
      "questions": [
        {
          "ask": "Mr Bello’s order is a day late. Which answer helps him most?",
          "options": [
            "“It’s on today’s van. I’ll call you by two.”",
            "“I’m so sorry sir. It’s coming very soon.”",
            "“The driver forgot it. I’ll deal with him.”"
          ],
          "why": "He knows what’s happening and when he’ll hear from you. He can stop chasing.",
          "hint": "Which one lets him get on with his day?"
        },
        {
          "ask": "Who is the storekeeper’s customer?",
          "options": [
            "The front desk, waiting for the goods",
            "Nobody, because they work at the back",
            "The supplier who brings the stock"
          ],
          "why": "Whoever is waiting for your work is your customer, inside the company or out.",
          "hint": "Who has to wait when the storekeeper is slow?"
        },
        {
          "ask": "Mrs Okafor wants ₦2,000 back. She spends ₦15,000 a month with you. What’s really at stake?",
          "options": [
            "About ₦180,000 a year, and anyone she’d bring",
            "The ₦2,000, and nothing more than that",
            "The ₦15,000 she would spend next month"
          ],
          "why": "Twelve months at ₦15,000, before you count the friends she tells.",
          "hint": "How many times does she come in a year?"
        }
      ]
    },
    {
      "code": "E-02",
      "title": "The first minute",
      "when": "Someone walks in, or up to you",
      "aim": "Make people feel noticed at once, even when you can’t serve them yet.",
      "facts": [
        [
          "Who",
          "Anyone customers can see"
        ],
        [
          "Where",
          "Counter, reception, shop floor"
        ],
        [
          "Takes",
          "6 minutes to learn, 5 seconds to do"
        ],
        [
          "You’ll leave with",
          "A sentence for when you’re busy"
        ]
      ],
      "slides": [
        {
          "title": "Mrs Okafor walks in",
          "points": [
            "In the first, nobody looked up. Ada may have been working, but Mrs Okafor couldn’t know that.",
            "In the second, Ada was just as busy. It took her one sentence."
          ],
          "tip": "People forgive a wait far more easily than being ignored.",
          "picture": {
            "on": "scene",
            "alt": "Two versions of the same moment. In the first nobody greets Mrs Okafor and she leaves. In the second Ada greets her while on the phone and she stays.",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Not noticed",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada, on the phone",
                            "text": "… no, the other one. Haha!"
                          },
                          {
                            "from": "them",
                            "who": "Mrs Okafor",
                            "text": "Good morning. Hello?"
                          },
                          {
                            "from": "note",
                            "text": "She waits a minute, then leaves."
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
                    "title": "Noticed",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada, on the phone",
                            "text": "One moment, please. Good morning, you’re welcome! I’ll be with you in two minutes."
                          },
                          {
                            "from": "them",
                            "who": "Mrs Okafor",
                            "text": "No problem. I’ll look round."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Notice them first",
          "points": [
            "**Phone down**, unless a customer is on the line.",
            "**Look up** and nod or smile before they reach you.",
            "**Stop the side talk**, even if it’s about work.",
            "**Stand**, if you can. It says you’re ready."
          ],
          "careful": "If you’re laughing with a colleague as someone walks in, they may think you’re laughing at them.",
          "picture": {
            "on": "paper",
            "alt": "Four things to do as someone comes through the door: phone down, look up, stop talking, stand",
            "body": [
              {
                "is": "head",
                "title": "They’re at the door"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Phone face down",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Eyes up, a nod or a smile",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Side talk stopped",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "On your feet, facing them",
                    "on": true,
                    "mark": 4
                  }
                ]
              },
              {
                "is": "note",
                "text": "All of this takes about three seconds.",
                "tone": "green"
              }
            ]
          }
        },
        {
          "title": "Greet, then ask what to call them",
          "points": [
            "Greet warmly, in your company’s words. Then give your own name.",
            "Ask: “**How should I address you?**” Don’t guess between Ma, Mrs, Chief, Alhaja and Doctor.",
            "Use the name they gave you, once or twice. More than that sounds like a script."
          ],
          "careful": "A wrong guess is your first mistake of the day, and you made it before you said anything useful.",
          "picture": {
            "on": "scene",
            "alt": "Ada greets a customer, asks how to address her, and then uses the name Dr Eze",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good morning, you’re welcome. I’m Ada.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Good morning, Ada."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "How should I address you?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Dr Eze, please."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you, Dr Eze. What can I do for you?",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When you’re busy",
          "points": [
            "Greet them **straight away**. Don’t wait until you’re free.",
            "Say what you’re finishing, and **how long**: two minutes, not “just now”.",
            "Give them something to do: a seat, the price list, a form to start.",
            "When it’s their turn, **thank them for waiting** before anything else."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada is serving a man when Mrs Okafor arrives. She greets her, says two minutes, offers the new list, and thanks her for waiting.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good morning, you’re welcome!",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m finishing with this gentleman. I’ll be with you in two minutes.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "This is our new list, if you’d like to look.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "Two minutes later"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you for waiting. How can I help?",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What they see before you speak",
          "points": [
            "**The counter:** clean and clear. No food, no pile of yesterday’s papers.",
            "**You:** neat, in the company’s dress, with your name easy to read.",
            "**Your colleagues:** no group chatting behind the desk.",
            "**The signs:** right opening hours, clear prices, nothing torn."
          ],
          "tip": "Stand where customers stand, once a week. You’ll see things you’ve stopped noticing.",
          "picture": {
            "on": "paper",
            "alt": "A checklist for two minutes before opening: counter, dress, colleagues and signs",
            "body": [
              {
                "is": "head",
                "title": "Two minutes before opening"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Counter clean and clear",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Dress neat, name badge on",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Everyone at their own place",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Hours and prices right",
                    "on": false,
                    "mark": 4
                  }
                ]
              },
              {
                "is": "note",
                "text": "The door still says we close at five. Change it.",
                "tone": "amber"
              }
            ]
          }
        }
      ],
      "never": [
        "Make someone say “excuse me” to get your attention.",
        "Guess a title. Ask.",
        "Point. Walk them there, or say exactly where it is."
      ],
      "trouble": [
        [
          "You’re on a call when someone walks in",
          "Look up, smile and show them a seat. Tell the caller “one moment”, greet the person, then go back to the call."
        ],
        [
          "You got their name or title wrong",
          "“I’m sorry. How should I say it?” Then write it down for next time."
        ],
        [
          "“I’m just looking”",
          "“You’re welcome to. I’m Ada, I’m here if you need me.” Give them space, and look up now and then."
        ]
      ],
      "remember": {
        "rule": "Notice, greet, offer.",
        "turn": "The next time you’re the customer, count the seconds until someone looks at you. How long felt too long?"
      },
      "rules": [
        "We greet people with: {greeting|Your greeting|Good morning, you’re welcome to Lekki Store}.",
        "Everyone is greeted within {seconds|How soon to greet someone|30 seconds}, even when we’re busy.",
        "What we wear: {dress|Dress code|company shirt, dark trousers or skirt, name badge}."
      ],
      "questions": [
        {
          "ask": "You’re serving someone when another customer walks in. What do you do?",
          "options": [
            "Look up, greet them and say how long you’ll be",
            "Finish first, then greet them properly after",
            "Ask them to come back when it’s quieter"
          ],
          "why": "Five seconds is enough for them to feel noticed, and it doesn’t slow the first customer.",
          "hint": "What would you want to hear if you’d just walked in?"
        },
        {
          "ask": "You can’t tell whether she’s Mrs, Chief or Doctor. What do you say?",
          "options": [
            "“How should I address you?”",
            "“Good morning, Ma. Yes?”",
            "“Good morning, Mrs … ?”"
          ],
          "why": "Asking is polite. Guessing wrong isn’t.",
          "hint": "Which one can’t be wrong?"
        },
        {
          "ask": "From an earlier lesson: what are the three things customers judge you on?",
          "options": [
            "Easy, kept your word, respectful",
            "Cheap, quick, always smiling",
            "Polite, well dressed, on time"
          ],
          "why": "Make it easy, keep your word, show respect. Everything in this course serves one of the three.",
          "hint": "Mr Bello’s feedback card had three questions on it."
        }
      ]
    },
    {
      "code": "E-03",
      "title": "Find the real need",
      "when": "Before you sell, book or fix anything",
      "aim": "Find out what someone needs, not only what they ask for, and get it right the first time.",
      "facts": [
        [
          "Who",
          "Anyone who takes a request"
        ],
        [
          "Where",
          "Counter, phone, chat, site visits"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Three questions to ask every time"
        ]
      ],
      "slides": [
        {
          "title": "“I want your strongest paint”",
          "points": [
            "Tunde sold her exactly what she asked for. It was the wrong paint, and she’ll be back to complain.",
            "Ada asked one question. She sold the right paint, and it cost less."
          ],
          "tip": "What people ask for is their best guess at what will help. The need is behind it.",
          "picture": {
            "on": "scene",
            "alt": "Mrs Okafor asks for the strongest paint. Tunde sells it without asking. Ada asks what it’s for, learns it’s a bathroom ceiling, and offers the right one.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "I want your strongest paint."
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "This one. ₦38,000."
                          },
                          {
                            "from": "note",
                            "text": "A month later it peels off her bathroom ceiling."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "What will you use it for?"
                          },
                          {
                            "from": "them",
                            "who": "Mrs Okafor",
                            "text": "My bathroom ceiling. It peels."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Then you need the damp one. ₦24,000."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Ask open questions",
          "points": [
            "Start with one that needs more than yes or no: “**What will you use it for?**”",
            "Then the details: “**When do you need it?**” “How many people is it for?”",
            "If it’s personal, say why you’re asking: “So I can give you the right size.”",
            "Two or three are enough. More feels like an interview."
          ],
          "careful": "Never guess someone’s budget from their clothes. Ask: “Is there a price you’d like to stay around?”",
          "picture": {
            "on": "paper",
            "alt": "Questions that close a conversation beside questions that open it",
            "body": [
              {
                "is": "head",
                "title": "Closed or open"
              },
              {
                "is": "table",
                "cols": [
                  "Closes it",
                  "Opens it"
                ],
                "rows": [
                  [
                    "“Do you want this one?”",
                    {
                      "text": "“What will you use it for?”",
                      "mark": 1
                    }
                  ],
                  [
                    "“Is it urgent?”",
                    {
                      "text": "“When do you need it?”",
                      "mark": 2
                    }
                  ],
                  [
                    "“How old are you?”",
                    {
                      "text": "“Is it for an adult or a child? The dose changes.”",
                      "mark": 3
                    }
                  ]
                ],
                "widths": [
                  1,
                  1.3
                ]
              }
            ]
          }
        },
        {
          "title": "Listen, and write it down",
          "points": [
            "**Let them finish.** The last thing they say is often what matters most.",
            "Look at them, not the screen. If you have to type, say so.",
            "Write down **numbers, sizes, dates and names** as they say them.",
            "Listen for a worry. “I hope it won’t rain” is a request too."
          ],
          "picture": {
            "on": "paper",
            "alt": "A request written down with the item, number, place, date and what the customer is worried about",
            "body": [
              {
                "is": "head",
                "title": "Request",
                "tag": {
                  "text": "Mrs Okafor",
                  "tone": "grey"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Item",
                    "value": "Plastic chairs, white"
                  },
                  {
                    "label": "How many",
                    "value": "40",
                    "mark": 3
                  },
                  {
                    "label": "Where",
                    "value": "12 Allen Avenue, Ikeja",
                    "mark": 3
                  },
                  {
                    "label": "When",
                    "value": "Friday, before 10 am",
                    "mark": 3
                  },
                  {
                    "label": "Worried about",
                    "value": "Rain. Can they come covered?",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Check back before you act",
          "points": [
            "Say it back: “**So that’s 40 chairs, in Ikeja, by Friday morning. Is that right?**”",
            "Use the real numbers. “Got it” proves nothing.",
            "Ask what you’ve missed: “Is there anything I should know about the place?”"
          ],
          "tip": "Fourteen and forty sound alike on a bad line. Say the digits too: “forty, four zero”.",
          "picture": {
            "on": "scene",
            "alt": "Ada repeats the order with the exact numbers, and Mrs Okafor corrects the day and mentions stairs",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "So that’s 40 chairs, four zero, in Ikeja, by Saturday. Is that right?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Friday! The event is on Saturday."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Friday, before ten. Thank you.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Anything I should know about the place?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Yes. It’s on the second floor."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When what they want won’t work",
          "points": [
            "**Say so, and say why:** “That one is for outside walls. In a bathroom it will peel.”",
            "**Show what will work**, even if it costs less.",
            "If they still want the first one, it’s their choice. Write down what you told them."
          ],
          "careful": "Once someone tells you what it’s for, the law expects what you sell them to suit it. If it doesn’t, they can return it for a full refund.",
          "picture": {
            "on": "scene",
            "alt": "Ada explains why the outdoor paint won’t work and offers the right one, and writes a note on the sale",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "I still prefer the ₦38,000 one."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It’s good paint, for outside walls. In a bathroom it will peel.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "This one is made for damp, and it’s ₦24,000.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "card",
                "title": "On the sale",
                "body": [
                  {
                    "is": "facts",
                    "items": [
                      {
                        "label": "Told the customer",
                        "value": "Outdoor paint, not for bathrooms",
                        "mark": 3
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
        "Finish someone’s sentence for them.",
        "Sell something you know won’t do the job.",
        "Say “noted”, and hope you’ll remember."
      ],
      "trouble": [
        [
          "They don’t know what they need",
          "Ask what it should do for them, or what they used last time and why they’re changing."
        ],
        [
          "They talk for a long time",
          "Wait for a breath, then check back the part you need: “So the main thing is the leak. Is that right?”"
        ],
        [
          "You wrote it down wrong",
          "“I put the wrong day. I’m changing it now.” Then read the whole order back again."
        ]
      ],
      "remember": {
        "rule": "Ask, listen, check back.",
        "turn": "Take the request you get most often. What’s the one question that would stop most mistakes with it?"
      },
      "rules": [
        "Before we sell, book or fix anything, we ask: {ask_1|The first question you always ask|What will you use it for?}",
        "Then: {ask_2|The second question|When do you need it?} And: {ask_3|The third question|Where should it go?}",
        "We write requests in {where|Where requests are written|the order book at the counter}."
      ],
      "questions": [
        {
          "ask": "A customer asks for your strongest paint. What do you say first?",
          "options": [
            "“What will you use it for?”",
            "“This one is the best we have.”",
            "“How much do you want to spend?”"
          ],
          "why": "The strongest paint isn’t always the right one. The use tells you which is.",
          "hint": "What don’t you know yet?"
        },
        {
          "ask": "Which is the best way to check an order back?",
          "options": [
            "“So that’s 40 chairs, in Ikeja, by Friday?”",
            "“OK, I’ve got everything you told me.”",
            "“Are you sure about everything you said?”"
          ],
          "why": "They can hear the numbers, so they can catch a mistake before it’s made.",
          "hint": "Which one would show that you’d written the wrong day?"
        },
        {
          "ask": "From an earlier lesson: a customer says “I’m just looking.” What do you do?",
          "options": [
            "Say you’re here if they need you, and give them space",
            "Walk round with them in case they have questions",
            "Go back to your phone until they call you"
          ],
          "why": "They know who to ask, and nobody is pushing them.",
          "hint": "Somewhere between ignoring and following."
        }
      ]
    },
    {
      "code": "E-04",
      "title": "Words that work",
      "when": "Every time you speak or write to a customer",
      "aim": "Say the same facts in words that make people trust you.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, phone, chat, email"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Four swaps you can use today"
        ]
      ],
      "slides": [
        {
          "title": "The same news, said two ways",
          "points": [
            "“They said” and “the order”: it sounds like nobody’s problem.",
            "“I’ll check” and “your two blue curtains”: one person who knows what’s hers, and is on it."
          ],
          "tip": "The curtains are late both times. The words decide how it feels.",
          "picture": {
            "on": "scene",
            "alt": "Mrs Okafor asks about her curtains. Tunde gives a vague answer. Ada says she’ll check, and names the curtains and the time.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Are my curtains ready?"
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Nobody’s problem",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "They said the order isn’t ready. And we don’t open till nine tomorrow."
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
                    "title": "Ada’s on it",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "I’ll check with the workshop now."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Your two blue curtains will be ready tonight. I can see you from nine."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Say “I”",
          "points": [
            "Say **I** when you’re the one doing it: “I’ll check with the workshop now.”",
            "“They” and “we” turn you into a messenger. Nobody trusts a messenger to fix things.",
            "Say what you’re **doing**, not only that you’re sorry."
          ],
          "careful": "Only say “I’ll” about something you’re really going to do.",
          "tip": "In studies of service emails, customers were happier and bought more when staff wrote “I” instead of “we”.",
          "picture": {
            "on": "paper",
            "alt": "Three sentences changed from they and we to I",
            "body": [
              {
                "is": "head",
                "title": "Swap 1: say “I”"
              },
              {
                "is": "table",
                "cols": [
                  "Instead of",
                  "Say"
                ],
                "rows": [
                  [
                    "“We’re looking into it.”",
                    {
                      "text": "“I’m looking into it.”",
                      "mark": 1
                    }
                  ],
                  [
                    "“They said it’s not ready.”",
                    {
                      "text": "“I’ll call the workshop now.”",
                      "mark": 2
                    }
                  ],
                  [
                    "“Sorry about that.”",
                    {
                      "text": "“I’m sorry. I’m printing you a new one.”",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Name the thing",
          "points": [
            "“Your order” becomes “**your two blue curtains**”.",
            "“That issue” becomes “the leak under your sink”.",
            "“Someone will contact you” becomes “**Musa will call you before four**”."
          ],
          "tip": "Exact words show you listened, and they catch mistakes early. Studies of real service calls found that customers were more satisfied, and spent more, when staff spoke this way.",
          "picture": {
            "on": "paper",
            "alt": "Three vague sentences made exact",
            "body": [
              {
                "is": "head",
                "title": "Swap 2: name the thing"
              },
              {
                "is": "table",
                "cols": [
                  "Instead of",
                  "Say"
                ],
                "rows": [
                  [
                    "“Your order is ready.”",
                    {
                      "text": "“Your two blue curtains are ready.”",
                      "mark": 1
                    }
                  ],
                  [
                    "“We’ll fix that issue.”",
                    {
                      "text": "“I’ll send a plumber for the leak.”",
                      "mark": 2
                    }
                  ],
                  [
                    "“Someone will call.”",
                    {
                      "text": "“Musa will call before four.”",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Say what you can do",
          "points": [
            "“We don’t open till nine” becomes “**I can see you from nine**”.",
            "“It’s out of stock” becomes “I can have it here on Tuesday, or show you one like it now”.",
            "“You can’t pay here” becomes “The cashier by the door will take that. Come, I’ll show you.”"
          ],
          "careful": "If the answer is no, say no. Don’t hide it in nice words until they find out later.",
          "picture": {
            "on": "paper",
            "alt": "Three refusals turned into something you can do",
            "body": [
              {
                "is": "head",
                "title": "Swap 3: what you can do"
              },
              {
                "is": "table",
                "cols": [
                  "Instead of",
                  "Say"
                ],
                "rows": [
                  [
                    "“We don’t open till nine.”",
                    {
                      "text": "“I can see you from nine.”",
                      "mark": 1
                    }
                  ],
                  [
                    "“It’s out of stock.”",
                    {
                      "text": "“I can have it here on Tuesday.”",
                      "mark": 2
                    }
                  ],
                  [
                    "“You can’t pay here.”",
                    {
                      "text": "“The cashier’s this way.”",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Take out the blame",
          "points": [
            "Talk about the thing, not the person: “**The form needs a phone number**”, not “You didn’t fill it in”.",
            "“Your blender was faulty” becomes “**The blender was faulty**”.",
            "“Why did you do that?” becomes “What happened when you switched it on?”",
            "Drop “as I said”, “like I told you” and “calm down”. They all start fights."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three sentences that blame the customer, changed to talk about the thing",
            "body": [
              {
                "is": "head",
                "title": "Swap 4: no blame"
              },
              {
                "is": "table",
                "cols": [
                  "Instead of",
                  "Say"
                ],
                "rows": [
                  [
                    "“You didn’t fill this in.”",
                    {
                      "text": "“The form needs a phone number.”",
                      "mark": 1
                    }
                  ],
                  [
                    "“Your blender was faulty.”",
                    {
                      "text": "“The blender was faulty.”",
                      "mark": 2
                    }
                  ],
                  [
                    "“Why did you do that?”",
                    {
                      "text": "“What happened when you switched it on?”",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Warm, practical, warm",
          "points": [
            "**Start warm.** Greet them and show you’ve understood.",
            "**Be practical in the middle.** Facts, prices and times. Not the moment for “no wahala, dear”.",
            "**End warm.** Thank them, and say what happens next."
          ],
          "tip": "Studies of real service calls found that this order works better than being warm from beginning to end.",
          "picture": {
            "on": "phone",
            "alt": "A message in three parts: a warm greeting, the facts, and a warm ending",
            "body": [
              {
                "is": "head",
                "title": "Mrs Okafor"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "Any news on my curtains?"
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Start",
                    "text": "Good afternoon, Mrs Okafor. I know you need them for Saturday.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Middle",
                    "text": "Your two blue curtains are ready. We’re open till six today, and from nine tomorrow. Balance: ₦12,000.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "End",
                    "text": "Thank you for your patience. I’ll have them at the counter with your name on.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "“It’s not my department.”",
        "“That’s our policy”, with nothing after it.",
        "“There’s nothing I can do.”"
      ],
      "trouble": [
        [
          "You’ve already said “they said”",
          "Start again: “Let me check it myself. I’ll call you by four.”"
        ],
        [
          "The customer says “you people”",
          "Don’t answer for everyone. “I’m Ada, and I’m going to sort this out with you.”"
        ],
        [
          "They don’t follow what you’re saying",
          "Use shorter sentences and the words they use. Show them the thing, or write the number down."
        ]
      ],
      "remember": {
        "rule": "Say “I”, and name the thing.",
        "turn": "Write down one sentence you say every day that starts with “they” or “we don’t”. Now rewrite it."
      },
      "rules": [
        "Words we use: {say|Words we use|“I’ll check that for you now”}.",
        "Words we never use: {never|Words we never use|“it’s not my job”, “oga is not around”}."
      ],
      "questions": [
        {
          "ask": "A customer asks about a late repair. Which answer is best?",
          "options": [
            "“I’ll call the workshop now and ring you by noon.”",
            "“They said it isn’t ready yet, please check back.”",
            "“We’re sorry for any inconvenience this has caused.”"
          ],
          "why": "One person, one action and one time. The others leave the work with the customer.",
          "hint": "Look for the one with “I” and a time in it."
        },
        {
          "ask": "A form is missing a phone number. What do you say?",
          "options": [
            "“The form needs a phone number. What’s the best one?”",
            "“You didn’t fill this in properly. Please do it again.”",
            "“Why didn’t you write your phone number here?”"
          ],
          "why": "It talks about the form, not the person, and asks for exactly what you need.",
          "hint": "Which one doesn’t blame anybody?"
        },
        {
          "ask": "From an earlier lesson: someone orders 40 chairs by phone. What do you do before you type it in?",
          "options": [
            "Say the number, place and day back to them",
            "Ask them to send it again by email",
            "Tell them you’ve got it, and thank them"
          ],
          "why": "Checking back catches “fourteen” and “forty” while it’s still free to fix.",
          "hint": "Ask, listen, and then?"
        }
      ]
    },
    {
      "code": "E-05",
      "title": "Give an honest answer",
      "when": "Someone asks about a product, a price or a guarantee",
      "aim": "Be the person whose answers customers can rely on, even when the honest answer costs you the sale.",
      "facts": [
        [
          "Who",
          "Anyone who sells or advises"
        ],
        [
          "Where",
          "Counter, phone, chat"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "What to say when you don’t know"
        ]
      ],
      "slides": [
        {
          "title": "“It has two years’ guarantee, right?”",
          "points": [
            "Tunde didn’t want to lose the sale. The company lost the customer, and may owe him money.",
            "Ada could have lost the sale too. Instead, she gained someone who believes her."
          ],
          "careful": "Silence counts. If you can see that a customer has misunderstood and you say nothing, the law can treat that as misleading them.",
          "picture": {
            "on": "scene",
            "alt": "Mr Bello thinks the guarantee is two years. Tunde lets him believe it and it goes wrong. Ada corrects him and he thanks her.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "And it has two years’ guarantee, right?"
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "Don’t worry, sir."
                          },
                          {
                            "from": "note",
                            "text": "It fails in month fourteen. The guarantee was one year."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "It’s one year, not two. This other one has two. Shall I show you?"
                          },
                          {
                            "from": "them",
                            "who": "Mr Bello",
                            "text": "Please. Thank you for telling me."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Know five things about what you sell",
          "points": [
            "**The price**, with anything extra they’ll pay.",
            "**What it does**, in the customer’s words, not the box’s.",
            "**What it doesn’t do.** Say it before they find out.",
            "**How long it lasts**, and how to look after it.",
            "**What happens if it fails:** guarantee, repairs, who to call."
          ],
          "tip": "Learn one product or service a day, starting with the ones people ask about most. Used or refurbished? The law says you must tell them.",
          "picture": {
            "on": "paper",
            "alt": "A fact card for a kettle: price, what it does, what it doesn’t do, how long it lasts and what happens if it fails",
            "body": [
              {
                "is": "head",
                "title": "Kettle, 1.7 litres"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Price",
                    "value": "₦18,500. Delivery in Lagos ₦2,000",
                    "mark": 1
                  },
                  {
                    "label": "Does",
                    "value": "Boils seven cups in five minutes",
                    "mark": 2
                  },
                  {
                    "label": "Doesn’t",
                    "value": "Keep the water hot",
                    "mark": 3
                  },
                  {
                    "label": "Lasts",
                    "value": "About three years. Clean it monthly",
                    "mark": 4
                  },
                  {
                    "label": "If it fails",
                    "value": "One-year guarantee, with the receipt",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When you’re not sure",
          "points": [
            "Say so: “**I don’t want to guess. Give me five minutes.**”",
            "Ask the person or look in the place that knows, not whoever is nearest.",
            "Go back when you said you would, even if you’re still checking.",
            "Write the answer down, so the next person doesn’t have to wait for it."
          ],
          "careful": "A confident wrong answer does more harm than “let me check”.",
          "picture": {
            "on": "scene",
            "alt": "Ada says she doesn’t want to guess, checks with the workshop, comes back with the answer and writes it down",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Will it run my freezer and two fans?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I don’t want to guess. Give me five minutes.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "She calls the workshop.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It’ll run the freezer and one fan. For two fans you need the bigger one.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "In the product folder",
                "body": [
                  {
                    "is": "note",
                    "text": "Small generator: one freezer and one fan."
                  }
                ],
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Offer, don’t push",
          "points": [
            "**The price on display is the price.** If two are showing, the lower one counts.",
            "Suggest one thing that will help, and say why.",
            "If they say no, it’s no.",
            "Never make someone buy one thing to get another.",
            "“Last one” and “price goes up tomorrow” only if they’re true."
          ],
          "tip": "The first and fourth are the law as well as good manners.",
          "picture": {
            "on": "scene",
            "alt": "The price is on show. Ada suggests a surge protector, explains why, and accepts no for an answer.",
            "body": [
              {
                "is": "card",
                "title": "On the shelf",
                "body": [
                  {
                    "is": "facts",
                    "items": [
                      {
                        "label": "Kettle, 1.7 litres",
                        "value": "₦18,500",
                        "mark": 1
                      }
                    ]
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "If your light jumps, a surge protector will save it. ₦6,000. Would you like one?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "No, just the kettle."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "No problem. That’s ₦18,500, please.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say “I think so” about a price, safety, health or a guarantee.",
        "Let someone pay for something they’ve misunderstood.",
        "Run down another company. Say what yours does."
      ],
      "trouble": [
        [
          "You gave someone a wrong answer",
          "Call before they find out: “I told you two years. It’s one. Do you still want it?”"
        ],
        [
          "“But online it says …”",
          "Ask to see it, and check it together. If your own page is wrong, tell whoever runs it today."
        ],
        [
          "Nobody knows the answer",
          "Say so, take their number, and give a time you’ll call with whatever you have."
        ]
      ],
      "remember": {
        "rule": "Sure? Say it. Not sure? Find out.",
        "turn": "Which question do you always answer with “I think so”? Find the real answer today."
      },
      "rules": [
        "Product and service facts are kept in {facts_place|Where product facts are kept|the blue folder at the counter}.",
        "If you’re not sure, ask {expert|Who to ask|the workshop, on extension 3}.",
        "We never promise {never_promise|What staff must never promise|same-day delivery outside Lagos}."
      ],
      "questions": [
        {
          "ask": "A customer is about to pay because they think the guarantee is two years. It’s one. What do you do?",
          "options": [
            "Tell them before they pay, and show another choice",
            "Take the payment, as it’s printed on the box",
            "Mention it if they ask you about it again"
          ],
          "why": "It’s honest, and staying quiet about a clear misunderstanding can make the company liable.",
          "hint": "What will they say in month fourteen?"
        },
        {
          "ask": "You don’t know whether a generator can run a freezer. What do you say?",
          "options": [
            "“I don’t want to guess. Give me five minutes.”",
            "“It should be able to. Most of them can.”",
            "“You’d have to ask your electrician that.”"
          ],
          "why": "You’ve been honest, and you’ve kept the work for yourself.",
          "hint": "Which one leaves them with a real answer?"
        },
        {
          "ask": "From an earlier lesson: which sentence names the thing?",
          "options": [
            "“Musa will call you before four about the leak.”",
            "“Someone will contact you about that issue.”",
            "“Your request is being looked into right now.”"
          ],
          "why": "Who, when and what are all in it.",
          "hint": "Which one could you check at four o’clock?"
        }
      ]
    },
    {
      "code": "E-06",
      "title": "Make it easy",
      "when": "Someone needs more than you can do alone",
      "aim": "Take the work off the customer: one person, one story, one trip.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, phone, between departments"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A three-line handover"
        ]
      ],
      "slides": [
        {
          "title": "Mr Bello tells his story three times",
          "points": [
            "He’s sent away, and starts from the beginning with each new person.",
            "Ada walks with him and tells his story for him. He says nothing twice."
          ],
          "tip": "It’s the same invoice and the same correction. Only his effort is different.",
          "picture": {
            "on": "scene",
            "alt": "Mr Bello’s invoice has the wrong name. In the first version he’s sent from desk to desk. In the second Ada takes him to Temi and explains.",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Passed around",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "them",
                            "who": "Mr Bello",
                            "text": "I paid on Monday. My invoice …"
                          },
                          {
                            "from": "us",
                            "who": "Front desk",
                            "text": "That’s accounts. Upstairs."
                          },
                          {
                            "from": "them",
                            "who": "Mr Bello",
                            "text": "I paid on Monday. My invoice …"
                          },
                          {
                            "from": "us",
                            "who": "Accounts",
                            "text": "Who sent you here?"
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
                    "title": "Handed over",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Temi, this is Mr Bello. He paid on Monday and needs his invoice in the company name."
                          },
                          {
                            "from": "us",
                            "who": "Temi",
                            "text": "I have it here, sir. Two minutes."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What tires customers",
          "points": [
            "**Coming back** for something you could have finished today.",
            "**Repeating** themselves to someone new.",
            "**Being passed on:** “go to that desk”.",
            "**Filling in** what you already know.",
            "**Chasing:** calling to find out what’s happening."
          ],
          "picture": {
            "on": "paper",
            "alt": "Mr Bello’s week: he came back, explained again, was sent to another desk, filled in a form and had to call",
            "body": [
              {
                "is": "head",
                "title": "Mr Bello’s week"
              },
              {
                "is": "table",
                "cols": [
                  "Day",
                  "What it took to change one name"
                ],
                "rows": [
                  [
                    "Mon",
                    "Paid. Invoice had the wrong name"
                  ],
                  [
                    "Tue",
                    {
                      "text": "Came back to change it",
                      "mark": 1
                    }
                  ],
                  [
                    "Tue",
                    {
                      "text": "Told the story again",
                      "mark": 2
                    }
                  ],
                  [
                    "Tue",
                    {
                      "text": "Sent upstairs to accounts",
                      "mark": 3
                    }
                  ],
                  [
                    "Wed",
                    {
                      "text": "Wrote his address on a new form",
                      "mark": 4
                    }
                  ],
                  [
                    "Fri",
                    {
                      "text": "Called to ask if it was done",
                      "mark": 5
                    }
                  ]
                ],
                "widths": [
                  1,
                  5
                ]
              }
            ]
          }
        },
        {
          "title": "Own it until it’s closed",
          "points": [
            "Give your name and your line: “I’m Ada. This is how to reach me.”",
            "Say what you’ll do, and **when they’ll hear**.",
            "Write it where the whole team can see it, in case you’re off tomorrow.",
            "Passed it to someone? **It’s still yours.** Check that it’s done.",
            "Close it with the customer, not only in the book: “Is it right now?”"
          ],
          "picture": {
            "on": "paper",
            "alt": "A job note with an owner, a time the customer will hear, who it’s with, and how it was closed",
            "body": [
              {
                "is": "head",
                "title": "Invoice for Mr Bello",
                "tag": {
                  "text": "On the team board",
                  "tone": "blue",
                  "mark": 3
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Needs",
                    "value": "Invoice in the company name"
                  },
                  {
                    "label": "Owner",
                    "value": "Ada",
                    "mark": 1
                  },
                  {
                    "label": "He’ll hear by",
                    "value": "Today, 4 pm",
                    "mark": 2
                  },
                  {
                    "label": "With",
                    "value": "Temi, accounts. Checked at 3:10",
                    "mark": 4
                  },
                  {
                    "label": "Closed",
                    "value": "3:40 pm. Mr Bello says it’s right",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Hand over in front of them",
          "points": [
            "**Go with them**, or stay on the line until they’re connected.",
            "Tell your colleague three things: **who** it is, **what happened** and **what they need**.",
            "Say it where the customer can hear, so they can correct you."
          ],
          "careful": "If it’s private, such as a debt or someone’s health, do it away from the queue.",
          "picture": {
            "on": "scene",
            "alt": "Ada walks Mr Bello to accounts and says who he is, what happened and what he needs",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Come with me, sir. I’ll introduce you.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Temi, this is Mr Bello.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "He paid on Monday.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "He needs his invoice in the company name.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "And the new address, please.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Temi",
                    "text": "Name and address. Have a seat, sir."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Fix the next problem too",
          "points": [
            "Before they go, ask yourself: **what will they have to come back for?**",
            "Do it now, or tell them now.",
            "Selling a printer? “It takes this ink. One lasts about 200 pages.”",
            "Booking a visit? “Bring your ID and your old card, so it’s one trip.”"
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada thinks ahead: she offers the right ink with a printer, and tells a visitor what to bring",
            "body": [
              {
                "is": "note",
                "text": "What will they come back for?",
                "tone": "blue",
                "mark": 1
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It takes this ink. One lasts about 200 pages.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Then add two, please."
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "For Tuesday, bring your ID and your old card, so it’s one trip.",
                    "mark": 4
                  },
                  {
                    "from": "them",
                    "who": "Mr Sani",
                    "text": "Good. I’d have forgotten the card."
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say “go to that desk” and point.",
        "Ask for something they’ve already given you.",
        "Tell them to call back. You call them."
      ],
      "trouble": [
        [
          "The right colleague isn’t there",
          "Take it yourself: name, number, the story in two lines, and a time they’ll hear."
        ],
        [
          "You’re off tomorrow",
          "Hand it to one named person and tell the customer: “Temi has it from tomorrow, and knows the whole story.”"
        ],
        [
          "“It isn’t my job”",
          "It’s your customer. Find out whose job it is, and hand over properly."
        ]
      ],
      "remember": {
        "rule": "Own it until it’s done.",
        "turn": "What do customers come back for most often? What would let you finish it in one visit?"
      },
      "rules": [
        "Without asking anyone, you may {allowed|What staff can sort out alone|reprint receipts, correct a name or address, swap a size}.",
        "For invoices, go to {invoices|Who handles invoices|Temi in accounts}. For deliveries, {deliveries|Who handles deliveries|Musa in dispatch}.",
        "For anything else, {other|Who takes everything else|the duty manager}."
      ],
      "questions": [
        {
          "ask": "You need to pass a customer to accounts. What do you tell accounts?",
          "options": [
            "Who he is, what happened and what he needs",
            "That he’s upset, so they should be careful",
            "Nothing, as he can explain it better himself"
          ],
          "why": "Those three things mean he never has to start from the beginning.",
          "hint": "What would he have to repeat if you said nothing?"
        },
        {
          "ask": "You’ve passed a job to a colleague. Whose is it now?",
          "options": [
            "Still yours, until the customer says it’s right",
            "Your colleague’s, as they’re the one doing it",
            "Nobody’s, until the customer calls again"
          ],
          "why": "The customer knows you. You check that it’s done, and you close it with them.",
          "hint": "Whose name does the customer have?"
        },
        {
          "ask": "From an earlier lesson: two prices are showing on one kettle. Which one does the customer pay?",
          "options": [
            "The lower one",
            "The higher one",
            "Whichever the cashier picks"
          ],
          "why": "The price on display is the price. When there are two, the law gives the customer the lower one.",
          "hint": "It’s the law as well as good manners."
        }
      ]
    },
    {
      "code": "E-07",
      "title": "Waits and delays",
      "when": "There’s a queue, or something is slow",
      "aim": "Make waiting bearable, by telling people what’s happening and keeping it fair.",
      "facts": [
        [
          "Who",
          "Anyone who serves a queue"
        ],
        [
          "Where",
          "Counter, waiting room, phone"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Three things to say when it’s slow"
        ]
      ],
      "slides": [
        {
          "title": "Twelve people, and no network",
          "points": [
            "One word, and twelve people left to guess. Four go, and two start to shout.",
            "Two sentences, and everyone can decide for themselves."
          ],
          "tip": "The network was down for the same 20 minutes both times.",
          "picture": {
            "on": "scene",
            "alt": "The network fails with twelve people waiting. Tunde says one word. Ada explains why, how long and what people can do.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Someone in the queue",
                    "text": "What’s happening?"
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "Network."
                          },
                          {
                            "from": "note",
                            "text": "Nobody knows if it’s five minutes or an hour."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Good afternoon, everyone. The network is down. The bank says about 20 minutes."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "You can wait, pay cash, or leave me your number and I’ll call you."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Why a wait feels long",
          "points": [
            "**Nobody says why.**",
            "**Nobody says how long.** Ten minutes you know about feels shorter than five you don’t.",
            "**It looks unfair.** Someone came later and left first.",
            "**Nothing seems to happen.** Staff are chatting while people stand.",
            "**They’re worried:** a sick child, a driver outside, a boss calling."
          ],
          "picture": {
            "on": "scene",
            "alt": "What five people in the queue are thinking",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "First in line",
                    "text": "Why has she stopped?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Second",
                    "text": "Should I go and come back?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Third",
                    "text": "That man came after me!",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Fourth",
                    "text": "Two of them are just talking.",
                    "mark": 4
                  },
                  {
                    "from": "them",
                    "who": "Fifth",
                    "text": "My daughter is in the car.",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Say three things",
          "points": [
            "**Why:** “The network is down.”",
            "**How long:** “About 20 minutes.” If you don’t know, say when you’ll next tell them.",
            "**What they can do:** wait, pay another way, or be called.",
            "Go back **before the time is up**, even with no news."
          ],
          "careful": "If a service will be late, the law gives customers a right to be told in good time, not when they arrive to collect.",
          "picture": {
            "on": "scene",
            "alt": "Ada gives the reason, the time and the choices, then returns after 15 minutes with an update",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "The network is down.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "The bank says about 20 minutes.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You can wait, pay cash, or I’ll call you when it’s back.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "15 minutes later"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Still down. They’re testing it now. I’ll tell you again at half past.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Keep the queue fair",
          "points": [
            "One queue everyone can see, or a number for each person.",
            "**By law, people with disabilities are served first**, outside the queue.",
            "Older people, pregnant women, someone unwell: follow your company’s rule, and say it aloud.",
            "**No favours.** Your friend and your boss’s friend join the queue."
          ],
          "tip": "If you say who you’re calling first and why, most people agree with you.",
          "picture": {
            "on": "paper",
            "alt": "A numbered queue list where Mr Sani, who uses a wheelchair, is served first and Tunde’s friend waits his turn",
            "body": [
              {
                "is": "head",
                "title": "Today’s queue"
              },
              {
                "is": "table",
                "cols": [
                  "No.",
                  "Name",
                  ""
                ],
                "rows": [
                  [
                    "14",
                    "Mr Sani, uses a wheelchair",
                    {
                      "tag": {
                        "text": "Served first",
                        "tone": "green",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    {
                      "text": "11",
                      "mark": 1
                    },
                    "Mrs Okafor",
                    "Now"
                  ],
                  [
                    "12",
                    "Baba Musa, 78",
                    {
                      "tag": {
                        "text": "Our rule",
                        "tone": "blue",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    "13",
                    "Mr Bello",
                    "Next"
                  ],
                  [
                    "15",
                    "Tunde’s friend",
                    {
                      "tag": {
                        "text": "Waits",
                        "tone": "amber",
                        "mark": 4
                      }
                    }
                  ]
                ],
                "widths": [
                  0.8,
                  3,
                  1.7
                ]
              }
            ]
          }
        },
        {
          "title": "Use the wait",
          "points": [
            "Offer a seat, water, shade or the fan.",
            "Start what can start: a form, a measurement, a search for their file.",
            "Ask down the line: “**Is anyone here only to collect?**” They may be done in a minute.",
            "Let them see you working. Take breaks and calls out of sight."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada walks along the queue, offers a seat, starts a form and serves someone who’s only collecting",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Please, take this chair.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You can start the form while you wait. I’ll check it with you.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Is anyone here only to collect?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Me. I’ve paid already."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Here you are, sir. Thank you for waiting."
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say “network” and look back at your screen.",
        "Let someone you know jump in.",
        "Disappear. If you have to leave the counter, say when you’ll be back."
      ],
      "trouble": [
        [
          "“You let your friend jump in”",
          "“You’re right to ask. You’re next.” Then serve them next, whoever the friend is."
        ],
        [
          "Two people both say they’re next",
          "“I’m sorry, I didn’t see who came first.” Serve one, and tell the other they’re straight after."
        ],
        [
          "The 20 minutes pass and it’s still down",
          "Say so, give a new time, and offer the other choices again."
        ]
      ],
      "remember": {
        "rule": "Why, how long, what next.",
        "turn": "Write the three sentences you’ll say the next time the light or the network goes. Keep them at the counter."
      },
      "rules": [
        "Our queue works like this: {queue|How your queue works|take a number at the door}.",
        "People with disabilities always go first. We also serve first: {first|Who else goes first|people over 65, pregnant women, anyone with a small child}.",
        "Call the manager when {manager|When to call the manager|the wait passes 20 minutes, or ten people are waiting}."
      ],
      "questions": [
        {
          "ask": "The network is down and people are queuing. What do you tell them?",
          "options": [
            "Why, about how long, and what they can do",
            "That it’s the bank’s fault and not the company’s",
            "Nothing yet, until you know when it’s back"
          ],
          "why": "With those three things, people can choose. Without them, they can only get angry.",
          "hint": "What would let someone decide whether to stay?"
        },
        {
          "ask": "You said 20 minutes. It’s been 15 and there’s no news. What do you do?",
          "options": [
            "Go back now, say so, and give the next time",
            "Wait for the 20 minutes to finish first",
            "Stay behind the counter until it’s fixed"
          ],
          "why": "Going back before the time is up shows you haven’t forgotten them.",
          "hint": "Who should speak first, you or them?"
        },
        {
          "ask": "From an earlier lesson: what’s the best way to hand a customer to a colleague?",
          "options": [
            "Go with them and explain it for them",
            "Give them the name and the floor",
            "Send your colleague a quick message"
          ],
          "why": "They meet the right person and don’t have to repeat a word.",
          "hint": "Mr Bello told his story three times. How did Ada stop that?"
        }
      ]
    },
    {
      "code": "E-08",
      "title": "Keep your promise",
      "when": "Before you give a date, a time or a “yes”",
      "aim": "Promise only what you control, write it down, and speak first when it’s going to slip.",
      "facts": [
        [
          "Who",
          "Anyone who gives dates or times"
        ],
        [
          "Where",
          "Counter, phone, chat, deliveries"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A promise you can keep"
        ]
      ],
      "slides": [
        {
          "title": "“Thursday, maybe”",
          "points": [
            "Tunde turned a maybe into a promise. It wasn’t his to make.",
            "Ada promised what she could control: a safe day, and a phone call."
          ],
          "tip": "If the dress is ready on Thursday, Ada is a day early. Tunde is only just on time.",
          "picture": {
            "on": "scene",
            "alt": "Mrs Okafor needs a dress for a wedding on Saturday. The workshop says Thursday, maybe. Tunde promises Thursday. Ada promises Friday noon and a call.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "It’s for a wedding on Saturday."
                  },
                  {
                    "from": "them",
                    "who": "Workshop",
                    "text": "Thursday, maybe."
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "No problem ma. Thursday!"
                          },
                          {
                            "from": "note",
                            "text": "Thursday comes. It isn’t ready."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Friday by noon. And I’ll call you on Thursday to say how it’s going."
                          },
                          {
                            "from": "them",
                            "who": "Mrs Okafor",
                            "text": "Friday is fine."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Promise what you control",
          "points": [
            "**Ask first.** Check with whoever does the work before you give a date.",
            "**Add a margin.** They say Thursday, you say Friday.",
            "**Say what it depends on:** “If the part arrives on Monday.”",
            "Can’t promise the thing? **Promise the next call:** “I’ll ring you at four, whatever happens.”"
          ],
          "tip": "People compare what they got with what they were told. The same day can be early or late.",
          "picture": {
            "on": "scene",
            "alt": "Ada checks with the workshop, adds a day, says what it depends on and promises a call",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada, to the workshop",
                    "text": "When, honestly?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Workshop",
                    "text": "Thursday, if the zip comes."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can promise you Friday by noon.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It depends on one part, due on Wednesday.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’ll ring you on Thursday at four either way.",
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
            "**Who** it’s for, and a **phone number** you’ve read back to them.",
            "**What** exactly: “hem taken up 4 cm”, not “dress”.",
            "**When:** the day and the hour.",
            "Put it where you’ll see it tomorrow morning, not only in your head."
          ],
          "picture": {
            "on": "paper",
            "alt": "A promise book with who, what and when for three customers, checked each morning",
            "body": [
              {
                "is": "head",
                "title": "Promises",
                "tag": {
                  "text": "Checked at 8:30",
                  "tone": "green",
                  "mark": 4
                }
              },
              {
                "is": "table",
                "cols": [
                  "Who",
                  "What",
                  "By"
                ],
                "rows": [
                  [
                    {
                      "text": "Mrs Okafor",
                      "mark": 1,
                      "small": "0800 000 0011"
                    },
                    {
                      "text": "Blue dress, hem up 4 cm",
                      "mark": 2
                    },
                    {
                      "text": "Fri, 12 noon",
                      "mark": 3
                    }
                  ],
                  [
                    {
                      "text": "Mr Bello",
                      "small": "0800 000 0022"
                    },
                    "Invoice, company name",
                    "Today, 4 pm"
                  ],
                  [
                    {
                      "text": "Dr Eze",
                      "small": "0800 000 0033"
                    },
                    "Call about the size 42",
                    "Thu, 10 am"
                  ]
                ],
                "widths": [
                  1.3,
                  1.6,
                  1
                ]
              }
            ]
          }
        },
        {
          "title": "Going to miss it? Say so first",
          "points": [
            "Look at tomorrow’s promises **before you go home today**.",
            "Call before the day, not when they’re standing in front of you.",
            "Say it plainly, with a new date you’re sure of.",
            "Offer a way out: “If Saturday morning is too late, tell me, and we’ll find another way.”"
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada calls the day before, says what went wrong, gives a new time and offers a way out",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Thursday, 4 pm",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Mrs Okafor, it’s Ada. Your dress won’t be ready by noon tomorrow.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "The zip came late. It’ll be ready at six, and I’ll bring it to you myself.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "If that’s too late, tell me. We’ll find another way.",
                    "mark": 4
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Six is fine. Thank you for calling."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Words that aren’t promises",
          "points": [
            "“**Soon**”: give an hour, “by four today”.",
            "“**Any moment from now**”: “I don’t have a time yet. I’ll call you at noon.”",
            "“**I’m on my way**”: say where you are, “I’m leaving Yaba now. About 40 minutes.”",
            "“**I’ll try**”: “I can’t promise Friday. I can promise Monday.”"
          ],
          "picture": {
            "on": "paper",
            "alt": "Four phrases that promise nothing, and what to say",
            "body": [
              {
                "is": "head",
                "title": "Say when"
              },
              {
                "is": "table",
                "cols": [
                  "Instead of",
                  "Say"
                ],
                "rows": [
                  [
                    "“Soon.”",
                    {
                      "text": "“By four today.”",
                      "mark": 1
                    }
                  ],
                  [
                    "“Any moment from now.”",
                    {
                      "text": "“I’ll call you at noon.”",
                      "mark": 2
                    }
                  ],
                  [
                    "“I’m on my way.”",
                    {
                      "text": "“I’m leaving Yaba now. 40 minutes.”",
                      "mark": 3
                    }
                  ],
                  [
                    "“I’ll try for Friday.”",
                    {
                      "text": "“I can promise Monday.”",
                      "mark": 4
                    }
                  ]
                ],
                "widths": [
                  1,
                  1.4
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Give a date just to end the conversation.",
        "Say you’re on the way when you haven’t left.",
        "Let the customer be the one who calls to find out."
      ],
      "trouble": [
        [
          "They push you for an earlier date",
          "“I’d rather tell you Friday and be right than tell you Thursday and let you down.”"
        ],
        [
          "A colleague promised something impossible",
          "Tell the customer today, not on the day. Then agree with your team who can give dates."
        ],
        [
          "You forgot",
          "Call now. “I said I’d ring you at four, and I didn’t. I’m sorry. This is where things are.”"
        ]
      ],
      "remember": {
        "rule": "Promise what you control.",
        "turn": "Which promise have you made this week that isn’t written down? Write it down now."
      },
      "rules": [
        "Our usual delivery time is {delivery|Usual delivery time|two working days in Lagos, five outside}.",
        "Our usual time for a job or repair is {job|Usual job or repair time|five working days}.",
        "When something will be late, tell {late|Who to tell inside the company|the duty manager} the same day."
      ],
      "questions": [
        {
          "ask": "The workshop says “Thursday, maybe”. What do you tell the customer?",
          "options": [
            "“Friday by noon, and I’ll call you on Thursday.”",
            "“Thursday”, because that’s what they said",
            "“I’m not sure. Check with us on Thursday.”"
          ],
          "why": "You’ve added a margin, and the call is a promise you can keep whatever happens.",
          "hint": "Which one can you keep, even if the workshop is slow?"
        },
        {
          "ask": "It’s Thursday afternoon, and tomorrow’s order won’t be ready. When do you call?",
          "options": [
            "Now, with a new time you’re sure of",
            "Tomorrow, once you know how late it is",
            "When they come in, so you can explain"
          ],
          "why": "Today they can still plan around it. Tomorrow they can’t.",
          "hint": "When does the news still help them?"
        },
        {
          "ask": "From an earlier lesson: who goes to the front of the queue by law?",
          "options": [
            "People with disabilities",
            "Your regular customers",
            "Anyone who says it’s urgent"
          ],
          "why": "The Disability Act gives them first consideration in queues. Your company can add others, such as older people.",
          "hint": "It’s the first line of Today’s queue."
        }
      ]
    },
    {
      "code": "E-09",
      "title": "On the phone",
      "when": "The phone rings, or you make a call",
      "aim": "Help someone who can’t see you, so that no silence is a mystery and nothing is left unclear.",
      "facts": [
        [
          "Who",
          "Anyone who answers calls"
        ],
        [
          "Where",
          "Front desk, call centre, mobile"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "What to say before you put someone on hold"
        ]
      ],
      "slides": [
        {
          "title": "“I’ve been cut off twice”",
          "points": [
            "Silence. The caller can’t see Tunde looking for the file. They only hear nothing.",
            "Ada takes the number first. If the line drops again, she can call back."
          ],
          "tip": "She also gave her name and said she’d stay with it. That’s owning it.",
          "picture": {
            "on": "scene",
            "alt": "A caller has been cut off twice. Tunde says hold on and goes silent. Ada apologises, gives her name and takes the number first.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "Hello? I’ve been cut off twice now."
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "Hold on."
                          },
                          {
                            "from": "note",
                            "text": "Three minutes of nothing."
                          },
                          {
                            "from": "them",
                            "who": "Caller",
                            "text": "Hello? … Hello?"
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "I’m sorry about that. I’m Ada. What number can I call you back on?"
                          },
                          {
                            "from": "them",
                            "who": "Caller",
                            "text": "This one."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Thank you. I’ll stay with this until it’s done."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Answer well",
          "points": [
            "Say the greeting, the company and your name, then ask **how you can help**.",
            "Smile. People can hear it.",
            "Ask for their name early, write it down, and use it.",
            "No food, no side talk, no loud television behind you."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada answers with a greeting, the company, her name and an offer of help, then asks the caller’s name",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good morning, Lekki Store. This is Ada. How can I help?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "I’m calling about a delivery."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Of course. Who am I speaking with, please?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "Ngozi Eze."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you, Ngozi. Let’s find it."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Tell them before you do it",
          "points": [
            "**Hold:** “Can I put you on hold for two minutes while I check?” Then wait for yes.",
            "**Go back** before the two minutes are up, even with nothing.",
            "**Typing:** “I’m writing this down, so I’ll be quiet for a moment.”",
            "**Transfer:** say who to and why. Stay on, and tell their story for them."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada asks before holding, returns early, explains her typing and introduces the caller to a colleague",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Can I put you on hold for two minutes while I check with dispatch?",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m back. They’re still looking. One more minute?",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m typing it now, so I’ll be quiet a moment.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Musa runs dispatch. I’ll stay on and explain it to him.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Bad lines and numbers",
          "points": [
            "“**You’re breaking up. Can I call you back on this number now?**” Then do it at once.",
            "Read numbers back one digit at a time.",
            "Spell names with words everyone knows: “B for Benin, P for Port Harcourt”.",
            "Send what you agreed by text or WhatsApp, so it’s in writing."
          ],
          "picture": {
            "on": "phone",
            "alt": "A call back after a bad line, the number read back digit by digit, and the agreement sent in writing",
            "body": [
              {
                "is": "head",
                "title": "Lekki Store"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "On the call",
                    "text": "You’re breaking up. Can I call you back now?",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "On the call",
                    "text": "So that’s zero, eight, zero, zero …",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "On the call",
                    "text": "Is that Eze, E for Enugu?",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "WhatsApp",
                    "text": "As agreed: Musa delivers your fridge on Friday, 10 to 12. Ada, Lekki Store",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Before you hang up",
          "points": [
            "Repeat what you both agreed: **who does what, by when**.",
            "Ask once: “Is there anything else I can help with?”",
            "Thank them by name, and let them hang up first.",
            "Write it up at once, before the next call."
          ],
          "picture": {
            "on": "paper",
            "alt": "A call note with the agreement repeated, nothing else needed, and written up straight after the call",
            "body": [
              {
                "is": "head",
                "title": "Call note",
                "tag": {
                  "text": "Written at 10:42",
                  "tone": "green",
                  "mark": 4
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Caller",
                    "value": "Ngozi Eze, 0800 000 0033"
                  },
                  {
                    "label": "Wanted",
                    "value": "To know when her fridge will come"
                  },
                  {
                    "label": "Agreed",
                    "value": "Musa delivers on Friday, 10 to 12",
                    "mark": 1
                  },
                  {
                    "label": "Ada will",
                    "value": "Call on Thursday to confirm",
                    "mark": 1
                  },
                  {
                    "label": "Anything else",
                    "value": "No",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Put someone on hold without asking.",
        "Drop the phone on the counter. They can hear everything.",
        "Give out a colleague’s or a customer’s number."
      ],
      "trouble": [
        [
          "The call drops",
          "Call them back at once. Don’t wait for them to do it."
        ],
        [
          "They want someone who’s out",
          "Say when that person is back, offer to help, or take a message with a time they’ll be called."
        ],
        [
          "It rings while you’re serving someone",
          "Ask the person in front of you. Then answer, take the number and a time to call back, and return to them."
        ]
      ],
      "remember": {
        "rule": "Tell them before you do it.",
        "turn": "Ring your own company’s line today. What do you hear in the first ten seconds?"
      },
      "rules": [
        "We answer with: {greeting|Your phone greeting|Good morning, Lekki Store. This is Ada. How can I help?}",
        "We answer within {rings|How fast to answer|three rings}. The longest hold is {hold|Longest hold|two minutes}.",
        "Missed calls are returned within {callback|When missed calls are returned|one hour} by {callback_by|Who returns missed calls|the front desk}."
      ],
      "questions": [
        {
          "ask": "You need to check something with dispatch. What do you say to the caller?",
          "options": [
            "“Can I put you on hold for two minutes while I check?”",
            "“Hold on, please”, and then go and find out",
            "“Can you call back when I’ve had time to check?”"
          ],
          "why": "They know why, for how long, and they’ve said yes.",
          "hint": "Which one tells them what the silence is for?"
        },
        {
          "ask": "A call begins with “I’ve been cut off twice.” What do you ask for first?",
          "options": [
            "Their number, so you can call back if it drops",
            "The name of the person who cut them off",
            "The whole story again, from the beginning"
          ],
          "why": "A third cut can’t hurt if you can ring them.",
          "hint": "What if the line drops again in ten seconds?"
        },
        {
          "ask": "From an earlier lesson: what’s better than “any moment from now”?",
          "options": [
            "“I don’t have a time yet. I’ll call you at noon.”",
            "“Very soon, I promise you. Just give us a bit.”",
            "“It should be there today. Let’s hope so.”"
          ],
          "why": "You can’t promise the thing, but you can promise the call.",
          "hint": "Which one has an hour in it?"
        }
      ]
    },
    {
      "code": "E-10",
      "title": "WhatsApp, chat and email",
      "when": "A customer writes to you",
      "aim": "Answer in one good message instead of ten short ones.",
      "facts": [
        [
          "Who",
          "Anyone who replies in writing"
        ],
        [
          "Where",
          "WhatsApp, Instagram, web chat, email"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A reply that gets a “yes”"
        ]
      ],
      "slides": [
        {
          "title": "“How much?”",
          "points": [
            "She asked for a price and got a greeting. By the third message she’s asking someone else.",
            "The price comes first, then everything she’d have asked next, then one easy question."
          ],
          "tip": "Ask for a DM and you’ve asked a customer to work for a price you already know.",
          "picture": {
            "on": "scene",
            "alt": "A customer asks how much under a picture. In the first version she’s told to send a DM. In the second she gets the price, colours, delivery and an easy question.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "How much?"
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Ten messages",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Store",
                            "text": "Good afternoon dear, kindly DM."
                          },
                          {
                            "from": "them",
                            "who": "Customer",
                            "text": "I’m asking here."
                          },
                          {
                            "from": "us",
                            "who": "Store",
                            "text": "Which one please?"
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
                    "title": "One message",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Store",
                            "text": "₦18,500. Black or silver, both in stock. Delivery in Lagos is ₦2,000. Which colour would you like?"
                          },
                          {
                            "from": "them",
                            "who": "Customer",
                            "text": "Black, please."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Answer in the first line",
          "points": [
            "The answer first. The greeting can share the line: “**Good afternoon! It’s ₦18,500.**”",
            "If you can’t answer yet, say when: “I’m checking the size. You’ll have it by three.”",
            "Then do what you said, by three."
          ],
          "careful": "A blue tick with no reply feels like being ignored at the counter. Two lines are better than none.",
          "picture": {
            "on": "phone",
            "alt": "A chat where the price is in the first line, and a question that needs checking gets a time",
            "body": [
              {
                "is": "head",
                "title": "Mrs Okafor"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Good afternoon. How much is the black one?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good afternoon! It’s ₦18,500.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Will it fit a 2-burner cooker?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m checking that. You’ll have it by three.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "2:40 pm"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It fits. I’ve just measured it: 48 cm.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Send one complete message",
          "points": [
            "**The price**, and what it includes.",
            "**What you have:** colours, sizes, dates.",
            "**Delivery:** what it costs and when it arrives.",
            "**How to pay**, from your company’s saved text.",
            "End with **one easy question**, so they know what to do next."
          ],
          "picture": {
            "on": "phone",
            "alt": "One message with price, stock, delivery, payment and a question at the end",
            "body": [
              {
                "is": "head",
                "title": "One message"
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Kettle, 1.7 litres",
                        "value": "₦18,500",
                        "mark": 1
                      },
                      {
                        "text": "Black or silver",
                        "value": "In stock",
                        "mark": 2
                      },
                      {
                        "text": "Delivery in Lagos",
                        "value": "₦2,000, tomorrow",
                        "mark": 3
                      },
                      {
                        "text": "Pay by",
                        "value": "Transfer or card",
                        "mark": 4
                      }
                    ]
                  },
                  {
                    "is": "note",
                    "text": "Shall I keep a black one for you?",
                    "tone": "green",
                    "mark": 5
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Yes, black. Thank you!"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Saved replies and voice notes",
          "points": [
            "Saved replies are fine. **Add their name and what they asked about.**",
            "Read it before you send it. The wrong saved reply is worse than a slow one.",
            "Voice note? **Listen to the end**, twice if there are numbers.",
            "Then answer **in writing**, with the details, so they can check them."
          ],
          "picture": {
            "on": "phone",
            "alt": "A saved reply made personal, and a voice note answered in writing with the details",
            "body": [
              {
                "is": "head",
                "title": "Mr Bello"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Saved reply, with his name",
                    "text": "Good morning, Mr Bello. Your generator repair takes five working days.",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "file",
                "name": "Voice note",
                "text": "1 minute 12 seconds",
                "mark": 3
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you, I’ve listened. So: collect on Tuesday, 12 Allen Avenue, and call your driver, Sunday. Is that right?",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Email that gets read",
          "points": [
            "A **subject** that says what it is: “Your invoice 1042, corrected”.",
            "The answer in the first line, then the details. One subject per email.",
            "Before you send: right person, right name, file attached.",
            "Your name, and how to reach you."
          ],
          "picture": {
            "on": "paper",
            "alt": "A short email with a clear subject, the answer first, a file attached and a name at the end",
            "body": [
              {
                "is": "facts",
                "items": [
                  {
                    "label": "To",
                    "value": "accounts@bello-and-sons.example",
                    "mark": 3
                  },
                  {
                    "label": "Subject",
                    "value": "Your invoice 1042, corrected",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Good morning, Mr Bello."
                  },
                  {
                    "text": "Here’s invoice 1042 in the company name.",
                    "value": "",
                    "strong": true,
                    "mark": 2
                  },
                  {
                    "text": "The amount hasn’t changed. You don’t need to do anything."
                  }
                ]
              },
              {
                "is": "file",
                "name": "Invoice-1042.pdf",
                "text": "Attached",
                "mark": 3
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Ada",
                    "value": "Front desk, 0800 000 0000",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Keep it safe",
          "points": [
            "Use the **company’s number**, never your own.",
            "No customer’s name, number, address or picture in a group.",
            "Send payment details only as the company’s **saved text**. Never type them from memory.",
            "Told that the account number has changed? **Call your manager** before you send it to anyone."
          ],
          "careful": "Thieves copy company pages and send “our new account number”. One wrong message, and a customer pays them instead of you.",
          "picture": {
            "on": "phone",
            "alt": "A message claiming to be from head office gives a new account number, and Ada checks with her manager first",
            "body": [
              {
                "is": "head",
                "title": "Company phone",
                "tag": {
                  "text": "Not your own",
                  "tone": "green",
                  "mark": 1
                }
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Unknown number",
                    "text": "This is head office. Our account has changed. Use this one from today.",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada, to her manager",
                    "text": "I’ve had this message. Is it true?"
                  }
                ]
              },
              {
                "is": "note",
                "text": "It isn’t. Ada has just saved a customer’s money.",
                "tone": "green"
              }
            ]
          }
        }
      ],
      "never": [
        "“Hi dear, kindly DM.”",
        "Argue in a chat. Call them.",
        "Leave a customer on “read” overnight without a word."
      ],
      "trouble": [
        [
          "You sent the wrong price",
          "Say so straight away: “I’m sorry, that was the wrong price. It’s ₦18,500.” Then ask your manager what you’ll honour."
        ],
        [
          "A message arrives just as you close",
          "Answer it if you can. If not: “We’re back at nine. You’ll have the price first thing.”"
        ],
        [
          "A long, angry message",
          "Don’t write a long one back. “I’m sorry, Mr Bello. I’m calling you now.” Then call."
        ]
      ],
      "remember": {
        "rule": "Answer in the first line.",
        "turn": "Open the last five chats you answered. In how many was the answer in your first line?"
      },
      "rules": [
        "We reply within {reply|Reply time|15 minutes}, {hours|Hours for messages|8 am to 6 pm, Monday to Saturday}.",
        "Our payment details, word for word: {account|The exact text for payment details|Pay only to Lekki Store Ltd, with your order number as the reference}.",
        "Emojis: {emojis|Your rule on emojis|one is fine, never in a complaint}."
      ],
      "questions": [
        {
          "ask": "“How much?” appears under a picture. What do you reply?",
          "options": [
            "The price, colours, delivery and one question",
            "“Good afternoon, thank you for your interest.”",
            "“Please send us a DM for the price and details.”"
          ],
          "why": "It’s what they asked for, plus the next three things they’d have asked.",
          "hint": "What do they want to know?"
        },
        {
          "ask": "Someone messages that the company’s account number has changed. What do you do?",
          "options": [
            "Call your manager on the number you know",
            "Send it on to customers who are paying today",
            "Reply and ask them if they’re sure"
          ],
          "why": "A real change can wait for a phone call. A fake one costs a customer their money.",
          "hint": "Who could tell you for certain?"
        },
        {
          "ask": "From an earlier lesson: when do you repeat what was agreed on a call?",
          "options": [
            "Before you hang up, with who does what by when",
            "Only if the customer asks you to go over it",
            "The next day, once you’ve started the work"
          ],
          "why": "If you’ve understood it differently, you’ll both hear it.",
          "hint": "When can they still correct you?"
        }
      ]
    },
    {
      "code": "E-11",
      "title": "Every customer, treated fairly",
      "when": "Every customer, every time",
      "aim": "Give everyone the same welcome, and know what to do when someone needs something different.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, phone, home visits"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Four ways to help, and one question"
        ]
      ],
      "slides": [
        {
          "title": "Everyone talks to the friend",
          "points": [
            "Mr Sani is deaf. Tunde talks about him as if he weren’t there.",
            "Ada greets **him**, faces him, and writes. He tells her what he wants."
          ],
          "tip": "The money was in his pocket both times.",
          "picture": {
            "on": "scene",
            "alt": "Mr Sani, who is deaf, comes in with a hearing friend. Tunde speaks to the friend and Mr Sani leaves. Ada speaks and writes to Mr Sani and he buys.",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde, to the friend",
                            "text": "What does he want?"
                          },
                          {
                            "from": "them",
                            "who": "Friend",
                            "text": "Why not ask him?"
                          },
                          {
                            "from": "note",
                            "text": "They leave. He’d come to spend ₦90,000."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "note",
                            "text": "She faces him, smiles and waves."
                          },
                          {
                            "from": "us",
                            "who": "Ada, writing",
                            "text": "Good morning! What can I get you?"
                          },
                          {
                            "from": "them",
                            "who": "Mr Sani, writing",
                            "text": "A phone. Up to ₦90,000."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Ask, don’t assume",
          "points": [
            "**Who’s buying.** Greet everyone who came in. Don’t decide it’s the man, or the older one.",
            "**What they can afford.** Show the range, and let them choose.",
            "**Whether they want help.** “Would you like a hand?” Then wait for the answer.",
            "Same welcome, same price, same patience, whatever their tribe, faith, age, dress or accent."
          ],
          "picture": {
            "on": "scene",
            "alt": "Three guesses staff make about customers, and what to ask instead",
            "body": [
              {
                "is": "table",
                "cols": [
                  "The guess",
                  "What to say"
                ],
                "rows": [
                  [
                    "He’s the one paying",
                    {
                      "text": "“Good morning, both. Who’s choosing?”",
                      "mark": 1
                    }
                  ],
                  [
                    "She can’t afford that one",
                    {
                      "text": "“They run from ₦20,000 to ₦200,000.”",
                      "mark": 2
                    }
                  ],
                  [
                    "He needs help with the door",
                    {
                      "text": "“Would you like a hand?”",
                      "mark": 3
                    }
                  ]
                ],
                "widths": [
                  1,
                  1.3
                ]
              }
            ]
          }
        },
        {
          "title": "Language and reading",
          "points": [
            "Offer a language you both speak: “Would you prefer Yoruba?”",
            "Offer to read forms aloud to **everyone**: “Shall we go through it together?” Then nobody has to say they can’t read.",
            "Never let someone sign what they don’t understand."
          ],
          "careful": "It’s against the law to take advantage of someone because they can’t read, or don’t know the language of an agreement.",
          "picture": {
            "on": "scene",
            "alt": "Ada offers another language, reads a form with a customer, and checks they understand before they sign",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Would you prefer Yoruba?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Baba Musa",
                    "text": "Yes. Thank you."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Shall we go through the form together? I do it with everyone.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "This line means you pay ₦5,000 every month until June. Is that what you want?",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "A customer who is deaf",
          "points": [
            "Get their attention first: step into view, or give a small wave.",
            "**Face them**, in good light, with your mouth clear.",
            "Speak plainly at your normal speed. Shouting doesn’t help.",
            "**Write it down**, or type it on your phone and show them.",
            "Speak to them, not to whoever came with them."
          ],
          "picture": {
            "on": "paper",
            "alt": "Five things to do when a customer is deaf, with a written note as an example",
            "body": [
              {
                "is": "head",
                "title": "Customer who is deaf"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Wave, step into view",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Face them, in the light",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Normal voice, plain words",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Look at them, not the friend",
                    "on": true,
                    "mark": 5
                  }
                ]
              },
              {
                "is": "file",
                "name": "This one is ₦85,000. It has 128 GB.",
                "text": "On your phone",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "A customer who is blind",
          "points": [
            "Say who you are: “**Good morning, I’m Ada. I work here.**”",
            "Ask if they’d like help, and how. If they do, **offer your arm**. Don’t pull theirs.",
            "Describe the way: “Two steps down, then the counter is on your left.”",
            "Read prices aloud, and count money into their hand.",
            "Say when you’re leaving, so they aren’t left talking to nobody."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada says who she is, offers her arm, describes the steps, counts the change and says when she’s leaving",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good morning, I’m Ada. I work here.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Would you like my arm?",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Two steps down, then the counter is on your left.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Your change is ₦1,500: a thousand, and five hundred.",
                    "mark": 4
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m going to get your bag. One minute.",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "A customer who uses a wheelchair",
          "points": [
            "Speak to **them**, not to the person with them.",
            "If it’s a long talk, sit down, so your eyes are level.",
            "Don’t touch or push the chair unless they ask you to.",
            "Know the way in without steps, and keep it clear.",
            "By law, they don’t have to queue."
          ],
          "careful": "Refusing, delaying or treating someone worse because of a disability is an offence, for the company and for you.",
          "picture": {
            "on": "paper",
            "alt": "What to do for a customer who uses a wheelchair, with a blocked side entrance to clear",
            "body": [
              {
                "is": "head",
                "title": "Customer who uses a wheelchair"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Talk to them",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Sit, if it’s a long talk",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Hands off the chair",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Side door clear",
                    "on": false,
                    "mark": 4
                  },
                  {
                    "text": "Served first",
                    "on": true,
                    "mark": 5
                  }
                ]
              },
              {
                "is": "note",
                "text": "Two boxes are blocking the side door. Move them.",
                "tone": "amber"
              }
            ]
          }
        }
      ],
      "never": [
        "Ask “what’s wrong with you?”",
        "Talk about someone to the person beside them.",
        "Refuse, rush or delay someone because of a disability."
      ],
      "trouble": [
        [
          "You don’t know how to help",
          "Ask: “What’s the best way for me to help?” They know better than you do."
        ],
        [
          "You can’t understand what they’re saying",
          "Say so. “I’m sorry, I missed that. Would you say it again, or write it?” Don’t pretend."
        ],
        [
          "Someone complains about who went first",
          "“You’re next.” Don’t explain another person’s disability to the queue."
        ]
      ],
      "remember": {
        "rule": "Ask, don’t assume.",
        "turn": "Walk from the street to your counter. Where would a wheelchair have to stop?"
      },
      "rules": [
        "Between us, we speak {languages|Languages staff speak|English, Yoruba, Igbo, Hausa and Pidgin}.",
        "The way in without steps is {entrance|Your way in without steps|the side door by the car park}.",
        "If a customer needs more help, call {helper|Who can help|the duty manager, on extension 4}."
      ],
      "questions": [
        {
          "ask": "A deaf customer comes in with a friend who can hear. Who do you speak to?",
          "options": [
            "The customer, and write it down if that helps",
            "The friend, who can pass on what you say",
            "Both of them, but louder than usual"
          ],
          "why": "They’re your customer. The friend may not even know what they want.",
          "hint": "Who’s buying?"
        },
        {
          "ask": "You want to help a blind customer to the counter. What do you do?",
          "options": [
            "Say who you are, and offer your arm",
            "Take their arm and lead them there",
            "Call out directions from the counter"
          ],
          "why": "They decide whether they want help, and they hold on to you, not the other way round.",
          "hint": "Which one lets them choose?"
        },
        {
          "ask": "From an earlier lesson: a customer sends a long voice note. How do you answer?",
          "options": [
            "In writing, with the key details to check",
            "With a voice note of about the same length",
            "With a thumbs up, to show you’ve heard it"
          ],
          "why": "They can read the details and tell you if one is wrong.",
          "hint": "How will they know you got the address right?"
        }
      ]
    },
    {
      "code": "E-12",
      "title": "Keep their details safe",
      "when": "You ask for, write down or share someone’s details",
      "aim": "Look after customers’ details as you’d want your own looked after, and know what to do if something leaks.",
      "facts": [
        [
          "Who",
          "Everyone who sees customer details"
        ],
        [
          "Where",
          "Forms, screens, phones, chats"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "What to say when a “husband” calls"
        ]
      ],
      "slides": [
        {
          "title": "“I’m her husband”",
          "points": [
            "Tunde was trying to help. He gave a stranger a woman’s address.",
            "Ada doesn’t accuse anyone. She keeps the rule, and offers a way that’s safe."
          ],
          "careful": "You can’t hear whether a caller is who they say they are, or why someone may not want to be found.",
          "picture": {
            "on": "scene",
            "alt": "A caller says he’s Mrs Okafor’s husband and asks for her delivery address. Tunde gives it. Ada offers to ask Mrs Okafor to call him.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "I’m Mrs Okafor’s husband. What address did she give for the delivery?"
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "Let me check. It’s number 14 …"
                          },
                          {
                            "from": "note",
                            "text": "She’d moved out, and hadn’t told him where."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "I can’t share a customer’s details. I can let her know you called."
                          },
                          {
                            "from": "them",
                            "who": "Caller",
                            "text": "But I’m her husband!"
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "I understand. I’d say the same to anyone asking about you."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Ask only for what you need",
          "points": [
            "A delivery needs an address. Someone paying cash for a kettle doesn’t have to give a phone number.",
            "**Say why** you’re asking: “It’s so the driver can call you.”",
            "Want to send them offers? That’s a separate question, and they can say no."
          ],
          "tip": "What you never collected can’t leak.",
          "picture": {
            "on": "paper",
            "alt": "A delivery form that asks for a name, address and phone, leaves out date of birth and religion, and asks separately about offers",
            "body": [
              {
                "is": "head",
                "title": "Delivery form"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Name",
                    "value": "Mrs Okafor"
                  },
                  {
                    "label": "Address",
                    "value": "14 Adeola Close",
                    "mark": 1
                  },
                  {
                    "label": "Phone, so the driver can call",
                    "value": "0800 000 0011",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Yes, send me offers on WhatsApp",
                    "on": false,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Date of birth, religion, marital status: not needed.",
                "tone": "red"
              }
            ]
          }
        },
        {
          "title": "Not out loud",
          "points": [
            "Phone numbers, addresses, balances and anything about health: **write it, show it or say it quietly**.",
            "Turn the screen or the paper, and let them check it themselves.",
            "When they type a PIN, look away.",
            "No customer stories on the bus, at lunch or in a group chat."
          ],
          "picture": {
            "on": "scene",
            "alt": "Tunde reads a customer’s debt out loud with a queue behind. Ada turns the paper round and points.",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "Mrs Okafor! You’re still owing ₦45,000!"
                          },
                          {
                            "from": "note",
                            "text": "Six people behind her hear it."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada, turning the page",
                            "text": "Is this figure right?",
                            "mark": 2
                          },
                          {
                            "from": "them",
                            "who": "Mrs Okafor",
                            "text": "Yes. I’ll pay on Friday."
                          }
                        ]
                      }
                    ],
                    "mark": 1,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Check who’s asking",
          "points": [
            "Before you share anything, check it’s really them. Ask something only they’d know, such as an order number.",
            "If in doubt, call back on the number **you already have**.",
            "The rule is the same for a husband, a wife, a parent, a boss or “head office”.",
            "Police or an official? Be polite, and take them to your manager. Don’t hand anything over yourself."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada checks a caller with an order number, and calls back on the number in the record when the answer is wrong",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "It’s Mr Bello. What’s my balance?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "What’s the number on your last invoice, please?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "I don’t have it here."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "No problem. I’ll call you back now, on the number we have for you.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "The caller hangs up."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Lock it, and speak up fast",
          "points": [
            "**Lock the screen** and close the book, even for one minute.",
            "Keep customers’ details **off your own phone**.",
            "**Never ask for a PIN**, and never keep someone’s ID or bank card.",
            "Sent it to the wrong person? Lost a phone or a book? **Tell your manager at once.**"
          ],
          "careful": "The company may have only 72 hours to tell the regulator. Say it today, even if it was your mistake.",
          "picture": {
            "on": "paper",
            "alt": "A desk at closing: screen locked, book closed, nothing on a personal phone, and a leak reported at once",
            "body": [
              {
                "is": "head",
                "title": "Before you leave your desk"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Screen locked",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Customer book in the drawer",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Nothing on my own phone",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "No ID or card left with us",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "Reported today, 11:20",
                "body": [
                  {
                    "is": "note",
                    "text": "A customer list went to the wrong email address. Manager told at 11:25.",
                    "tone": "amber"
                  }
                ],
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Ask for a PIN, a password or a one-time code.",
        "Keep someone’s ID or bank card.",
        "Post a customer’s picture or name without a written yes."
      ],
      "trouble": [
        [
          "You sent details to the wrong person",
          "Tell your manager now. Ask the person to delete it, and don’t delete your own copy: it shows what went out."
        ],
        [
          "A customer asks what you hold about them",
          "It’s their right to ask. Take the request down, and pass it to the person named in your company’s rules."
        ],
        [
          "A colleague asks you for a customer’s number",
          "Ask what it’s for. If it isn’t for the customer’s own job, the answer is no."
        ]
      ],
      "remember": {
        "rule": "Only what you need, only where it’s safe.",
        "turn": "Look at your desk right now. What could a stranger read from the other side?"
      },
      "rules": [
        "We collect {collect|What you collect from customers|name, phone and delivery address}, and keep it in {kept|Where it’s kept|the order system, not on paper}.",
        "If anything leaks or goes missing, tell {leak|Who to tell about a leak|the operations manager} at once, day or night.",
        "If a customer asks about their data, pass it to {requests|Who answers data requests|the HR and compliance lead}."
      ],
      "questions": [
        {
          "ask": "A caller says he’s a customer’s husband and wants her delivery address. What do you say?",
          "options": [
            "“I can’t share that. I can let her know you called.”",
            "“What’s her full name? Let me look it up for you.”",
            "“You’re lying. She never mentioned a husband.”"
          ],
          "why": "It’s the same answer for everyone, so nobody is accused and nobody is put at risk.",
          "hint": "You need the rule and the respect together."
        },
        {
          "ask": "You emailed a customer list to the wrong person. What do you do?",
          "options": [
            "Tell your manager now",
            "Delete the email and hope",
            "Wait to see if anyone complains"
          ],
          "why": "The company may have only 72 hours to report it, and customers may need a warning.",
          "hint": "Who’s running out of time?"
        },
        {
          "ask": "From an earlier lesson: how do you offer to go through a form without embarrassing anyone?",
          "options": [
            "“Shall we go through it together? I do it with everyone.”",
            "“Can you read this, or do you need some help with it?”",
            "“Just sign here. It’s the normal form we all use.”"
          ],
          "why": "If you offer it to everyone, nobody has to admit they can’t read it.",
          "hint": "Which one doesn’t single anybody out?"
        }
      ]
    },
    {
      "code": "E-13",
      "title": "Finish well",
      "when": "Before the customer leaves or hangs up",
      "aim": "Make sure it’s really solved, and that they leave knowing what happens next.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, phone, chat, delivery"
        ],
        [
          "Takes",
          "6 minutes to learn, 30 seconds to do"
        ],
        [
          "You’ll leave with",
          "A last line worth hearing"
        ]
      ],
      "slides": [
        {
          "title": "“I hope it won’t be like last time”",
          "points": [
            "Tunde heard a sentence. He missed a complaint.",
            "Ada asked. Now she knows what would lose this customer, and can stop it."
          ],
          "tip": "Customers often save what matters for the end, said lightly, as a joke or on their way out.",
          "picture": {
            "on": "scene",
            "alt": "After paying, Mrs Okafor hopes it won’t be like last time. Tunde calls the next customer. Ada asks what happened and makes a promise about it.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Thank you. I hope it won’t be like last time!"
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tunde",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Tunde",
                            "text": "Haha. Next, please!"
                          },
                          {
                            "from": "note",
                            "text": "She stops smiling."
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
                    "title": "Ada",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "What happened last time?"
                          },
                          {
                            "from": "them",
                            "who": "Mrs Okafor",
                            "text": "It came two days late."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "This one is for Friday noon. I’ll call you on Thursday to confirm."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Check it’s solved",
          "points": [
            "Ask: “**Is there anything you’re still not sure about?**” It gets a better answer than “OK?”",
            "Look at it together: open the box, try the size, read the name on the invoice.",
            "Listen for a half-complaint: “It’s fine, I suppose.” Ask about it."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada asks what the customer isn’t sure about, opens the box with him, and follows up on a hesitation",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Is there anything you’re still not sure about?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "No, no."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Let’s open it and check it together.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "It’s fine, I suppose."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "“I suppose”? What’s bothering you?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "I thought it came with a cable."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Give a proper receipt",
          "points": [
            "**Who sold it:** the company’s name and address.",
            "**When:** the date.",
            "**What:** each item, how many, and the price of one.",
            "**How much:** the total before tax, the tax, and the total."
          ],
          "careful": "The law lists all of these. Give one every time, without waiting to be asked.",
          "picture": {
            "on": "paper",
            "alt": "A receipt with the seller’s name and address, date, items, unit prices, quantities, tax and total",
            "body": [
              {
                "is": "head",
                "title": "Lekki Store Ltd"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "5 Admiralty Way, Lekki",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Date",
                    "value": "21 December 2026",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Item",
                  "Each",
                  "Qty",
                  "Total"
                ],
                "rows": [
                  [
                    {
                      "text": "Kettle, 1.7 litres",
                      "mark": 3
                    },
                    "₦18,500",
                    "2",
                    "₦37,000"
                  ]
                ],
                "widths": [
                  2.4,
                  1.1,
                  0.6,
                  1.1
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Before tax",
                    "value": "₦37,000",
                    "mark": 4
                  },
                  {
                    "text": "VAT, 7.5%",
                    "value": "₦2,775"
                  },
                  {
                    "text": "Total",
                    "value": "₦39,775",
                    "strong": true
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Say what happens next",
          "points": [
            "**When** it arrives, or when they’ll hear from you.",
            "**Who to call**, by name, if anything is wrong.",
            "**How to look after it**, and how to return it."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada says when the fridge arrives, who to call and what to do with it first",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Musa brings it on Friday, between ten and twelve.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "If anything’s wrong, call me. My number’s on the receipt.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Let it stand for four hours before you switch it on. And keep the box for a week.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Thank them for something real",
          "points": [
            "“**Thank you for waiting for the right size**” beats “thank you for your patronage”.",
            "Use their name, and look at them. Don’t call the next person yet.",
            "If they’re happy, you can ask for a review. Ask for an **honest** one, and offer nothing for it."
          ],
          "tip": "People remember how something ended. The last ten seconds are worth getting right.",
          "picture": {
            "on": "scene",
            "alt": "Ada thanks Mrs Okafor for something specific, uses her name and asks for an honest review",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you, Mrs Okafor, for waiting while we found the right size.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "You’ve been very kind, Ada."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "If you have a minute later, tell others how it went. Good or bad, it helps us.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Safe journey. See you on Friday.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say “next!” before they’ve picked up their things.",
        "Make someone ask twice for a receipt.",
        "Offer money or a gift for a good review."
      ],
      "trouble": [
        [
          "The receipt printer is down",
          "Write one by hand with the same details, and keep a copy."
        ],
        [
          "They find a mistake on the way out",
          "Bring them back to the front, not to the end of the queue."
        ],
        [
          "“I’ll never come back here”",
          "Don’t let it go. “I’m sorry. Would you tell me what happened?” Then write it down for your manager."
        ]
      ],
      "remember": {
        "rule": "Check, thank, say what’s next.",
        "turn": "What do you say in the last ten seconds with a customer? Write a better last line, and use it today."
      },
      "rules": [
        "Every receipt ends with: {receipt|Wording at the end of a receipt|Questions? Call Ada on 0800 000 0000}.",
        "When someone changes their mind, our rule is: {returns|Your returns policy|back within 7 days, unused, with the receipt}. Faulty goods are different: the law gives customers more.",
        "To ask for a review, we say: {review|How you ask for a review|Would you tell others how it went, on Google?}"
      ],
      "questions": [
        {
          "ask": "A customer laughs and says “I hope it won’t be like last time.” What do you do?",
          "options": [
            "Ask what happened last time",
            "Laugh with them, and say goodbye",
            "Promise it’ll be perfect this time"
          ],
          "why": "It’s a complaint, said gently. You can only fix what you know about.",
          "hint": "What don’t you know yet?"
        },
        {
          "ask": "Which thank you works best?",
          "options": [
            "“Thank you for waiting for the right size.”",
            "“Thank you for your patronage, dear customer.”",
            "“Thank you. Please rate us five stars.”"
          ],
          "why": "It could only be said to this customer, today.",
          "hint": "Which one couldn’t you say to everybody?"
        },
        {
          "ask": "From an earlier lesson: who do you give a customer’s phone number to?",
          "options": [
            "Only someone who needs it for that customer’s own job",
            "Anyone inside the company who asks you politely",
            "Family members, once they’ve told you their name"
          ],
          "why": "Only what you need, only where it’s safe.",
          "hint": "What would the customer expect?"
        }
      ]
    },
    {
      "code": "E-14",
      "title": "A day at the front",
      "when": "After the other thirteen lessons",
      "aim": "Follow one ordinary day with Ada, and use everything you’ve learned in the order it really comes at you.",
      "facts": [
        [
          "Who",
          "Everyone who’s done E-01 to E-13"
        ],
        [
          "Where",
          "Lekki Store, on a Friday"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "What to do when it all comes at once"
        ]
      ],
      "slides": [
        {
          "title": "8:40 Three at once",
          "points": [
            "**Greet everyone in one breath**, before you do anything else.",
            "**Mr Sani uses a wheelchair, so he’s first.** You don’t need to explain it.",
            "Tell the others **how long**, and find out who only needs a minute.",
            "The phone rings. Ask, answer, **take the number**, and give a time you’ll call."
          ],
          "picture": {
            "on": "scene",
            "alt": "Three people are waiting as the store opens. Ada greets them all, serves Mr Sani first, tells the others how long and takes a number from a caller.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good morning, everyone. You’re welcome!",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Mr Sani, good morning. What can I do for you?",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Mrs Okafor, I’ll be with you in five minutes. Are you collecting?",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "The phone rings."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Lekki Store, this is Ada. Can I ring you at nine?",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "10:15 Fourteen chairs, not forty",
          "points": [
            "**No blame**, for him or for a colleague. The note says 14. He said 40.",
            "**Say “I”, and name the thing:** the 26 chairs that are missing.",
            "**Check back** this time: number, place, day, hour.",
            "**Promise what you control.** Ask the store before you give him a time."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mr Bello received 14 chairs instead of 40. Ada takes it on, checks with the store, repeats the number and promises a time.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "I ordered forty chairs. I got fourteen!"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "That’s 26 chairs short, and you need them today.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m calling the store now, while you’re here.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Twenty-six more, two six, to Allen Avenue, by one. Is that right?",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "They leave at noon. I’ll ring you when they do.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "1:30 A voice you don’t know",
          "points": [
            "You’re serving Dr Eze. **Ask her** before you pick up the phone.",
            "The caller wants a customer’s address. **Same answer for everyone.**",
            "Offer the safe way: you’ll pass on a message.",
            "Then go back to Dr Eze, and **thank her for waiting**."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada asks Dr Eze before answering the phone, doesn’t give out an address, and thanks her for waiting",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Dr Eze, may I take this quickly?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "I’m Mrs Okafor’s brother. Where is she staying now?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can’t share a customer’s details, sir. I’d say the same about you.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can tell her that you called.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you for waiting, Dr Eze. So, size 42.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "4:10 The van won’t make it",
          "points": [
            "Musa is stuck on Third Mainland Bridge. Mrs Okafor’s fridge was promised by five.",
            "**Call her before five**, not after.",
            "**Why, how long, what next.**",
            "Give her a choice, then **write down** what she picks."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada calls Mrs Okafor before the promised time, explains the delay, gives a new time and offers a choice",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "4:15 pm",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Mrs Okafor, it’s Ada. Your fridge won’t be there by five. The bridge is blocked.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Musa thinks seven. Would you like it tonight, or tomorrow at nine?",
                    "mark": 4
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Tomorrow. I’m glad you called."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Promises: Mrs Okafor, fridge, Sat 9 am",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "5:55 Five minutes to closing",
          "points": [
            "“How much?” on WhatsApp. **The price is in the first line**, even now.",
            "Look at **tomorrow’s promises**, and hand over anything you won’t be here for.",
            "Lock the screen, close the book, and leave nothing with a name on it."
          ],
          "tip": "Ada served about forty people today. Not one of them had to tell their story twice.",
          "picture": {
            "on": "phone",
            "alt": "Ada answers a last WhatsApp message, then checks tomorrow’s promises and locks up",
            "body": [
              {
                "is": "head",
                "title": "Lekki Store",
                "tag": {
                  "text": "5:55 pm",
                  "tone": "amber"
                }
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "How much is the silver one?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good evening! ₦18,500, and it’s in stock. We’re open from nine tomorrow. Shall I keep one for you?",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Tomorrow’s promises read",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Mrs Okafor’s fridge: Temi has it",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Screen locked, book away",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "remember": {
        "rule": "Make it easy, keep your word, show respect.",
        "turn": "Which lesson did you need most this week? Do that one again, and tell a colleague one thing from it."
      },
      "rules": [
        "At closing, open jobs are handed over {handover|How open jobs are handed over|on the board by the staff door, with a name beside each one}.",
        "If it’s all too much at once, call {backup|Who to call for help|the duty manager}. Asking early is part of the job."
      ],
      "questions": [
        {
          "ask": "You open the door to three people, and the phone is ringing. What comes first?",
          "options": [
            "Greet all three, then say who you’ll see first",
            "Answer the phone, as it’s making the noise",
            "Serve the first person, and the rest will wait"
          ],
          "why": "One sentence, and nobody is ignored. Then you can put things in order.",
          "hint": "What takes three seconds and helps everyone?"
        },
        {
          "ask": "A delivery promised by five will arrive at seven. When do you call, and what do you say?",
          "options": [
            "Before five: why, how long, and a choice",
            "At five: that it’s on the way and very close",
            "After seven: to say sorry that it was late"
          ],
          "why": "She can still change her plans, and she heard it from you first.",
          "hint": "Two lessons in one: waits, and promises."
        },
        {
          "ask": "The order note says 14 and the customer says 40. What do you say?",
          "options": [
            "“That’s 26 chairs short. I’m calling the store now.”",
            "“Our note says fourteen, so you must have said it.”",
            "“The person who took your order isn’t here today.”"
          ],
          "why": "It names the problem, blames nobody, and something is already happening.",
          "hint": "Say “I”, name the thing, and leave out the blame."
        }
      ]
    }
  ]
}$course$::jsonb, 5, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'customer-service-essentials'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'customer-service-essentials';

COMMIT;
