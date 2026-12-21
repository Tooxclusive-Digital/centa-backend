-- Publishes Selling in Store (selling-in-store), 8 lessons, as
-- number 19 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/selling-in-store.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('selling-in-store', $course${
  "slug": "selling-in-store",
  "title": "Selling in Store",
  "category": "Customer service",
  "summary": "How to help customers buy what’s right for them, without pushing: greeting, finding out what they need, showing products well, talking about price, handling doubts, suggesting add-ons, closing the sale, and selling honestly.",
  "audience": "Sales associates, cashiers and anyone who serves customers in store",
  "suggestedRoles": [
    "sales associate",
    "cashier",
    "store assistant",
    "supervisor",
    "store manager"
  ],
  "colour": "blue",
  "addedOn": "2026-12-21",
  "sample": "SL-02",
  "lessons": [
    {
      "code": "SL-01",
      "title": "Greet and open",
      "when": "Every customer, as they walk in",
      "aim": "Greet every customer warmly, and open a conversation that’s easy for them to answer.",
      "facts": [
        [
          "Who",
          "Everyone on the floor"
        ],
        [
          "Where",
          "The door and the aisles"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Openers that work"
        ]
      ],
      "slides": [
        {
          "title": "Notice them, straight away",
          "points": [
            "**Look up and greet** every customer as they come in, even if you’re busy.",
            "A smile and “Good afternoon, welcome!” tells them they’re seen.",
            "Busy with someone else? “I’ll be with you in a moment.” Then keep your word."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada looks up from stacking shelves and greets a customer, then tells another she’ll be with her shortly",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good afternoon, ma! Welcome to Ireti Stores.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Good afternoon."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m just helping this gentleman. I’ll be with you in a moment.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Looked up from the shelf straight away.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Open questions, not “Can I help you?”",
          "points": [
            "“Can I help you?” usually gets “**No, I’m just looking**.”",
            "Ask something easy and open instead: “**What brings you in today?**”",
            "Or talk about what they’re looking at: “That kettle’s our best seller. Is it for home?”"
          ],
          "picture": {
            "on": "paper",
            "alt": "A closed question that ends the conversation next to open questions that start one",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Ends it",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“Can I help you?”",
                            "mark": 1
                          },
                          {
                            "text": "→ “No, just looking.”"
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
                    "title": "Opens it",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“What brings you in today?”",
                            "mark": 2
                          },
                          {
                            "text": "“Is the kettle for home?”",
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
          "title": "“Just looking” is fine",
          "points": [
            "If they say they’re just looking, **respect it**: “No problem. I’m Ada, I’m nearby if you need me.”",
            "Give them **space**. Don’t follow them around the shop.",
            "Watch for a sign they’re ready: picking something up, looking around for someone, comparing two things."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer says she’s just looking; Ada gives her name and space, then returns when she compares two kettles",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "I’m just looking, thanks."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "No problem. I’m Ada. Call me if you need anything.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "Two minutes later",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Comparing those two? I can tell you the difference.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Ignore a customer because you’re on your phone or chatting.",
        "Follow a customer who’s said they’re just looking."
      ],
      "trouble": [
        [
          "You’re alone and three customers come in",
          "Greet each one, help one at a time, and tell the others you’ll be right with them."
        ],
        [
          "A customer seems annoyed when you greet them",
          "Smile, give them space, and stay nearby."
        ]
      ],
      "rules": [
        "Every customer is greeted within {time|How quickly|a few seconds} of coming in, with {greeting|Our greeting|“Good morning, welcome to Ireti Stores”}."
      ],
      "remember": {
        "rule": "See them. Greet them. Open, don’t close.",
        "turn": "Swap “Can I help you?” for “What brings you in today?” with your next five customers."
      },
      "questions": [
        {
          "ask": "Which opener is most likely to start a conversation?",
          "options": [
            "“What brings you in today?”",
            "“Can I help you?”",
            "“Are you buying anything?”"
          ],
          "why": "An open question is easy to answer and invites them to tell you what they want.",
          "hint": "Which one can’t be answered with “no”?"
        },
        {
          "ask": "A customer says “I’m just looking.” What’s best?",
          "options": [
            "Say your name, give them space, and stay nearby",
            "Follow them in case they need help",
            "Leave them and go on your phone"
          ],
          "why": "Respect it, but make it easy to ask. Watch for signs they’re ready.",
          "hint": "How would you like to be treated?"
        }
      ]
    },
    {
      "code": "SL-02",
      "title": "Find out what they need",
      "when": "Before you show anything",
      "aim": "Ask a few good questions and listen, so you can recommend what’s right for them.",
      "facts": [
        [
          "Who",
          "Everyone who sells"
        ],
        [
          "Where",
          "On the floor"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Five questions that find the need"
        ]
      ],
      "flow": {
        "stages": [
          "Greet",
          "Find the need",
          "Show",
          "Close"
        ],
        "to": "Find the need"
      },
      "slides": [
        {
          "title": "Five questions",
          "points": [
            "**Who** is it for?",
            "**What** will they use it for, and how often?",
            "**What** do they have now, and what don’t they like about it?",
            "**What** matters most: price, size, quality, colour?",
            "**When** do they need it?"
          ],
          "picture": {
            "on": "paper",
            "alt": "Five questions to find the need: who for, what for, what they have now, what matters most, when",
            "body": [
              {
                "is": "head",
                "title": "Find the need"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Who is it for?",
                    "mark": 1
                  },
                  {
                    "text": "What will it be used for?",
                    "mark": 2
                  },
                  {
                    "text": "What do they have now?",
                    "mark": 3
                  },
                  {
                    "text": "What matters most?",
                    "mark": 4
                  },
                  {
                    "text": "When do they need it?",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Listen more than you talk",
          "points": [
            "Let them **finish**. The useful detail often comes at the end.",
            "**Play it back**: “So it’s for your mum, for cooking for the family, and it needs to be easy to clean?”",
            "Ask about **budget** gently: “Do you have a price range in mind?”"
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada asks who the blender is for, listens, plays it back, and asks gently about budget",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Who’s it for?"
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "My mum. She makes pepper soup and smoothies for the whole family.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "So it needs to be strong, and easy to clean?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Yes, her old one was a pain to wash."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Do you have a price range in mind?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Under ₦60,000."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Then recommend, not list",
          "points": [
            "Use what they told you: “For your mum, I’d go for **this one**.”",
            "Give **one or two** recommendations, not the whole shelf.",
            "Say **why** it fits: “It’s strong enough for pepper, and the jar goes in the sink in one piece.”"
          ],
          "picture": {
            "on": "paper",
            "alt": "Ada’s recommendation, linked to what the customer said: strong, easy to clean and under ₦60,000",
            "body": [
              {
                "is": "head",
                "title": "For your mum"
              },
              {
                "is": "card",
                "title": "1.5 L blender, 700 W",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Strong for pepper",
                        "value": "What she cooks",
                        "mark": 3
                      },
                      {
                        "text": "One-piece jar",
                        "value": "Easy to wash",
                        "mark": 3
                      },
                      {
                        "text": "₦52,000",
                        "value": "Under budget",
                        "mark": 2
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "One recommendation, with why it fits.",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Start showing products before you know what they need.",
        "Ignore what they told you to push what you want to sell."
      ],
      "trouble": [
        [
          "They don’t know what they want",
          "Ask about how they’ll use it. The answer usually points to the right product."
        ],
        [
          "They’re buying for someone else",
          "Ask about that person: their home, their habits, what they have now."
        ]
      ],
      "remember": {
        "rule": "Ask, listen, then recommend.",
        "turn": "With your next customer, ask at least three of the five questions before showing anything."
      },
      "questions": [
        {
          "ask": "A customer asks “Which blender is good?” What do you do first?",
          "options": [
            "Ask who it’s for and what they’ll use it for",
            "Show them the most expensive one",
            "List every blender on the shelf"
          ],
          "why": "You can’t recommend well until you know the need. A couple of questions makes the right choice clear.",
          "hint": "Good for what?"
        },
        {
          "ask": "Why play back what the customer said?",
          "options": [
            "To check you’ve understood, and show you listened",
            "To fill the silence",
            "To make the sale take longer"
          ],
          "why": "Playing it back checks your understanding, and customers trust people who clearly listened.",
          "hint": "What does it show them?"
        }
      ]
    },
    {
      "code": "SL-03",
      "title": "Show, don’t just tell",
      "when": "When you show a product",
      "aim": "Show products so customers see how they’d use them, and talk about what they get, not just the specs.",
      "facts": [
        [
          "Who",
          "Everyone who sells"
        ],
        [
          "Where",
          "On the floor"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Features turned into benefits"
        ]
      ],
      "slides": [
        {
          "title": "Benefits, not just features",
          "points": [
            "A **feature** is what it has: “700 watts”.",
            "A **benefit** is what that means for them: “It crushes pepper and ice in seconds.”",
            "Link the two with “**so you can…**”: “It has a one-piece jar, so you can rinse it in one go.”"
          ],
          "picture": {
            "on": "paper",
            "alt": "Features turned into benefits with “so you can…”",
            "body": [
              {
                "is": "head",
                "title": "Feature → benefit"
              },
              {
                "is": "table",
                "cols": [
                  "Feature",
                  "So you can…"
                ],
                "rows": [
                  [
                    {
                      "text": "700 watts",
                      "mark": 1
                    },
                    {
                      "text": "Crush pepper and ice in seconds",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "One-piece jar"
                    },
                    {
                      "text": "Rinse it in one go",
                      "mark": 3
                    }
                  ],
                  [
                    {
                      "text": "2-year warranty"
                    },
                    {
                      "text": "Get it fixed free if it fails"
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Let them hold it",
          "points": [
            "Put it **in their hands**: lift it, open it, press the buttons.",
            "Show it **working** if you can: plug it in, show the screen, turn it on.",
            "Point out the one thing that matters most to them, from what they told you."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada hands the blender to the customer, shows the jar coming off in one piece, and plugs it in",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Here, feel the weight. It doesn’t wobble.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "See how the jar lifts off in one piece? That’s the easy cleaning.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Let me plug it in so you can hear it.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Oh, it’s quieter than I thought."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Two or three options, not ten",
          "points": [
            "Show **two or three** that fit. Too many choices makes people walk away.",
            "Often it helps to show **good, better, best**: a cheaper one, the one you recommend, and a premium one.",
            "Be honest about the **differences**, and which you’d pick for them."
          ],
          "picture": {
            "on": "paper",
            "alt": "Good, better, best: three blenders with prices and what each adds, and the recommended one",
            "body": [
              {
                "is": "head",
                "title": "Three blenders"
              },
              {
                "is": "table",
                "cols": [
                  "Option",
                  "Price",
                  "What it adds"
                ],
                "rows": [
                  [
                    {
                      "text": "Good"
                    },
                    {
                      "text": "₦38,000"
                    },
                    {
                      "text": "Basic, 500 W"
                    }
                  ],
                  [
                    {
                      "text": "Better",
                      "mark": 3
                    },
                    {
                      "text": "₦52,000"
                    },
                    {
                      "text": "700 W, one-piece jar",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "Best"
                    },
                    {
                      "text": "₦85,000"
                    },
                    {
                      "text": "1,000 W, glass jar, 5 speeds"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Recommended: Better.",
                "tone": "green",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Three to choose from, not ten.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Read out the box and hope it sells itself.",
        "Overwhelm a customer with every model you have."
      ],
      "trouble": [
        [
          "You don’t know a product well",
          "Say so, check the label or ask a colleague. Don’t guess."
        ],
        [
          "It can’t be shown working",
          "Show a video on your phone or a photo of it in use."
        ]
      ],
      "remember": {
        "rule": "In their hands. “So you can…”",
        "turn": "Pick your three best sellers. Write one “so you can…” benefit for each."
      },
      "questions": [
        {
          "ask": "Which is a benefit, not a feature?",
          "options": [
            "“You can rinse it in one go”",
            "“It has a one-piece jar”",
            "“It’s 700 watts”"
          ],
          "why": "A benefit is what the feature means for the customer. “So you can…” turns one into the other.",
          "hint": "Which one is about the customer?"
        },
        {
          "ask": "How many options should you usually show?",
          "options": [
            "Two or three that fit",
            "Every model you stock",
            "Only the most expensive"
          ],
          "why": "Too many choices make it hard to decide. Two or three that fit the need is easiest.",
          "hint": "What happens with too many choices?"
        }
      ]
    },
    {
      "code": "SL-04",
      "title": "Talking about price",
      "when": "When price comes up",
      "aim": "Talk about price confidently, show the value, and help customers find something that fits their budget.",
      "facts": [
        [
          "Who",
          "Everyone who sells"
        ],
        [
          "Where",
          "On the floor and at the till"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "What to say to “It’s too expensive”"
        ]
      ],
      "slides": [
        {
          "title": "Say the price with confidence",
          "points": [
            "Say the price **clearly**, then what it includes: “It’s ₦52,000, with a two-year warranty.”",
            "Don’t apologise for it, or rush past it.",
            "Make sure the price on the shelf, the label and the till all **match**."
          ],
          "picture": {
            "on": "paper",
            "alt": "The price said clearly with what it includes, and shelf, label and till prices matching",
            "body": [
              {
                "is": "head",
                "title": "Saying the price"
              },
              {
                "is": "note",
                "text": "“It’s ₦52,000, with a two-year warranty.”",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Not: “It’s… um, sorry, it’s ₦52,000.”",
                "tone": "red",
                "mark": 2
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Shelf ₦52,000",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Label ₦52,000",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Till ₦52,000",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "“It’s too expensive”",
          "points": [
            "**Agree it’s a fair question**: “I understand, it’s a big spend.”",
            "**Ask** what they had in mind: “What were you hoping to spend?”",
            "**Show the value** if it’s worth it: how long it lasts, the warranty, what it saves.",
            "Or **offer** the cheaper option honestly: “This one is ₦38,000. You lose the one-piece jar.”"
          ],
          "picture": {
            "on": "scene",
            "alt": "The customer says it’s too expensive; Ada agrees, asks the budget, explains the value, and offers a cheaper option",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "₦52,000? That’s too much."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I understand, it’s a big spend.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "What were you hoping to spend?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "About ₦40,000."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "This one is ₦38,000. It’s good, but the jar comes in parts.",
                    "mark": 4
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "The ₦52,000 one has a two-year warranty, so it often works out cheaper.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Never run down a product",
          "points": [
            "Don’t call the cheaper one “**rubbish**” to sell the dearer one. If you sell it, it’s worth selling.",
            "Don’t run down other shops. Talk about what **you** offer.",
            "Offer discounts only if you’re **allowed** to, following your store’s rules."
          ],
          "picture": {
            "on": "paper",
            "alt": "Running down a product or a competitor next to talking honestly about differences",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Don’t",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“That cheap one is rubbish.”",
                            "mark": 1
                          },
                          {
                            "text": "“The shop next door sells fakes.”",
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
                    "title": "Do",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“This one does the basics well.”"
                          },
                          {
                            "text": "“Here, you get our warranty.”"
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
                "text": "Discounts: only as the store allows.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Give a discount you’re not allowed to give.",
        "Call a product you sell “rubbish”."
      ],
      "trouble": [
        [
          "They’ve seen it cheaper online",
          "Check it’s the same model, then explain what you offer: warranty, returns, today."
        ],
        [
          "The shelf and till prices don’t match",
          "Give the customer the price they saw, if your store’s rule allows, and tell your supervisor."
        ]
      ],
      "rules": [
        "Staff can give up to {discount|Discount staff can give|5%} off; more needs {approver|Who approves bigger discounts|the supervisor}."
      ],
      "remember": {
        "rule": "Price with confidence. Value, then options.",
        "turn": "Practise saying the price and what it includes for your three best sellers."
      },
      "questions": [
        {
          "ask": "A customer says “It’s too expensive.” What’s the best first reply?",
          "options": [
            "“I understand. What were you hoping to spend?”",
            "“It’s the price, ma.”",
            "“I’ll give you 20% off.”"
          ],
          "why": "Agree it’s a fair question, then find out their budget. That shows you which way to go.",
          "hint": "What do you need to know?"
        },
        {
          "ask": "The shelf says ₦48,000 but the till says ₦52,000. What do you do?",
          "options": [
            "Follow your store’s rule for the customer, and tell your supervisor",
            "Charge ₦52,000 and say nothing",
            "Tell the customer the shelf is wrong, tough luck"
          ],
          "why": "Mismatched prices damage trust. Follow the store’s rule, and get it fixed so it doesn’t happen again.",
          "hint": "What would keep the customer’s trust?"
        }
      ]
    },
    {
      "code": "SL-05",
      "title": "Handling doubts",
      "when": "When a customer hesitates",
      "aim": "Find out what’s really holding a customer back, and answer it honestly.",
      "facts": [
        [
          "Who",
          "Everyone who sells"
        ],
        [
          "Where",
          "On the floor"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Listen, agree, ask, answer"
        ]
      ],
      "slides": [
        {
          "title": "Doubts are good news",
          "points": [
            "A customer with a doubt is **still interested**. Someone who isn’t just leaves.",
            "Common doubts: **price**, “Will it work for me?”, “Is it genuine?”, “What if it breaks?”, “I need to ask my husband.”",
            "Your job isn’t to argue. It’s to help them decide."
          ],
          "picture": {
            "on": "paper",
            "alt": "Common doubts: price, whether it suits them, whether it’s genuine, what if it breaks, asking someone else",
            "body": [
              {
                "is": "head",
                "title": "Common doubts"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "“It’s expensive.”",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "“Will it work for me?”",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "“Is it genuine?”",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "“What if it breaks?”",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "A doubt means they’re still interested.",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Listen, agree, ask, answer",
          "points": [
            "**Listen** to the whole doubt, without interrupting.",
            "**Agree** it’s fair: “That’s a good question.”",
            "**Ask** to understand it: “What worries you most?”",
            "**Answer** honestly, with facts: the warranty, the returns policy, the NAFDAC or SON label."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer worries the phone charger is fake; Ada listens, agrees, asks, and shows the label and warranty",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "How do I know this charger isn’t fake?",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "That’s a fair question. Lots of fakes around.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Is it that it might damage your phone?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Yes, my last one did."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "This one’s from the brand’s distributor. Here’s the label, and you get a 6-month warranty with us.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "“I’ll think about it”",
          "points": [
            "Respect it. Ask kindly: “Of course. Is there anything you’re unsure about?”",
            "Answer it if they tell you. If not, give them what they need to decide: the price, the model, your name.",
            "Offer to **save it** for them, or to message them the details, if they want."
          ],
          "picture": {
            "on": "phone",
            "alt": "A message with the product, price and the seller’s name, sent because the customer asked for it",
            "body": [
              {
                "is": "head",
                "title": "Mrs Adeyemi"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Hello Mrs Adeyemi, it’s Ada from Ireti Stores. Here’s the blender we looked at: 700 W, ₦52,000, 2-year warranty.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can keep one aside until Saturday if you’d like.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mrs Adeyemi",
                    "text": "Thank you, please keep one."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Sent because she asked for the details.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Argue with a customer’s doubt, or make them feel silly for it.",
        "Invent facts to get past a doubt."
      ],
      "trouble": [
        [
          "You don’t know the answer",
          "Say “Let me check,” and find out. Never guess."
        ],
        [
          "They need to ask someone first",
          "Give them the details to share, and offer to answer that person’s questions."
        ]
      ],
      "remember": {
        "rule": "Listen, agree, ask, answer.",
        "turn": "Think of the doubt you hear most. Write your honest answer to it, with a fact."
      },
      "questions": [
        {
          "ask": "A customer asks if a product is genuine. What’s best?",
          "options": [
            "Agree it’s fair, and show the label, source and warranty",
            "Say “Of course it is” and move on",
            "Tell them every shop has fakes, so it doesn’t matter"
          ],
          "why": "Treat the doubt seriously and answer with facts they can check.",
          "hint": "What would prove it?"
        },
        {
          "ask": "A customer says “I’ll think about it.” What do you say?",
          "options": [
            "“Of course. Is there anything you’re unsure about?”",
            "“This offer ends today, so decide now.”",
            "“Okay,” and walk away"
          ],
          "why": "Respect it, and kindly check if there’s a doubt you can answer.",
          "hint": "Is there something holding them back?"
        }
      ]
    },
    {
      "code": "SL-06",
      "title": "Add-ons that help",
      "when": "Once they’ve chosen",
      "aim": "Suggest extras that genuinely help the customer, so they get more out of what they bought.",
      "facts": [
        [
          "Who",
          "Everyone who sells"
        ],
        [
          "Where",
          "On the floor and at the till"
        ],
        [
          "Takes",
          "5 minutes"
        ],
        [
          "You’ll leave with",
          "Add-ons that feel helpful"
        ]
      ],
      "slides": [
        {
          "title": "Think about what they’ll need",
          "points": [
            "Ask yourself: what will they need **to use it** straight away?",
            "Batteries for a remote, a case for a phone, a surge protector for a TV, a bag of rice for a new pot.",
            "Suggest **one** thing that fits. Not a list."
          ],
          "picture": {
            "on": "paper",
            "alt": "Products and the add-on each one usually needs",
            "body": [
              {
                "is": "head",
                "title": "Goes with"
              },
              {
                "is": "table",
                "cols": [
                  "They bought",
                  "Suggest"
                ],
                "rows": [
                  [
                    {
                      "text": "TV"
                    },
                    {
                      "text": "Surge protector",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "Phone"
                    },
                    {
                      "text": "Case and screen guard",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "Remote-control toy"
                    },
                    {
                      "text": "Batteries",
                      "mark": 2
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "One suggestion that fits.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "note",
                "text": "What do they need to use it today?",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Say why it helps",
          "points": [
            "Link it to them: “With our power cuts and surges, a surge protector **keeps the TV safe**.”",
            "Make it easy to say no: “Would you like one, or are you fine?”",
            "If they say no, **drop it**. Don’t ask twice."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada suggests a surge protector for the TV, says why, and accepts no without pushing",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "With the power going on and off, a surge protector keeps the TV safe. Would you like one, or are you fine?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "I have one at home already."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Perfect. Let’s get you to the till.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Easy to say no to.",
                "tone": "green",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Add things to a customer’s bag or bill they didn’t agree to.",
        "Push an extra after they’ve said no."
      ],
      "trouble": [
        [
          "They feel pressured",
          "Apologise, drop it, and focus on finishing the sale they came for."
        ],
        [
          "The add-on is out of stock",
          "Tell them, and say where they could get it."
        ]
      ],
      "remember": {
        "rule": "One helpful extra. No means no.",
        "turn": "For your top three products, decide the one add-on each customer is most likely to need."
      },
      "questions": [
        {
          "ask": "A customer buys a TV. Which add-on is most helpful to suggest?",
          "options": [
            "A surge protector, with why it helps",
            "Every accessory you stock",
            "Nothing: it’s pushy to suggest anything"
          ],
          "why": "One relevant extra that protects what they bought is genuinely helpful.",
          "hint": "What do they need to use it safely?"
        },
        {
          "ask": "They say no to the add-on. What next?",
          "options": [
            "Drop it and finish the sale",
            "Ask again at the till",
            "Add it to the bill anyway"
          ],
          "why": "Once they’ve said no, asking again turns help into pressure.",
          "hint": "What does no mean?"
        }
      ]
    },
    {
      "code": "SL-07",
      "title": "Close the sale and take payment",
      "when": "When the customer is ready",
      "aim": "Spot when a customer is ready, help them decide, and take payment safely.",
      "facts": [
        [
          "Who",
          "Everyone who sells"
        ],
        [
          "Where",
          "On the floor and at the till"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A confident, safe close"
        ]
      ],
      "slides": [
        {
          "title": "Signs they’re ready",
          "points": [
            "They ask about **delivery, warranty or colours** of one product.",
            "They pick it up and **keep holding it**.",
            "They ask “**How do I pay?**” or start looking for their card or phone."
          ],
          "picture": {
            "on": "paper",
            "alt": "Buying signs: questions about delivery or colour, holding the product, asking how to pay",
            "body": [
              {
                "is": "head",
                "title": "Ready to buy"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "“Does it come in black?”",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "“Can you deliver Saturday?”",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Still holding it",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "“Can I pay by transfer?”",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Help them decide",
          "points": [
            "**Sum up** what fits: “So, the 700 W, one-piece jar, under your budget.”",
            "**Ask** simply: “Shall I get you a boxed one?”",
            "If they’re choosing between two: “Which one feels right for your mum?”"
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada sums up why the blender fits, and asks simply if she should get a boxed one",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "So that’s the 700 W, easy to wash, and under ₦60,000.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Shall I get you a boxed one?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Yes, please."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Take payment safely",
          "points": [
            "For **transfers**, check the money is in the account, in the bank app or with the cashier. A screenshot or SMS isn’t proof.",
            "For **cash**, count it in front of them and count the change back.",
            "Give a **receipt**, and explain the warranty and returns."
          ],
          "careful": "Fake transfer alerts are common. Never hand over goods until the money is confirmed. See Fraud, Theft and Cash Handling.",
          "picture": {
            "on": "phone",
            "alt": "A transfer confirmed in the account before the goods are handed over",
            "body": [
              {
                "is": "head",
                "title": "Account: incoming"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "₦52,000",
                    "value": "Received 2:41 PM",
                    "strong": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Confirmed in the account, not from a screenshot.",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Cash: counted in front of them.",
                "tone": "grey",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Receipt given, warranty explained.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Hand over goods on a screenshot or SMS alone.",
        "Rush a customer who isn’t ready."
      ],
      "trouble": [
        [
          "The transfer hasn’t arrived",
          "Politely ask them to wait or to check with their bank. Don’t release the goods."
        ],
        [
          "They change their mind at the till",
          "That’s fine. Thank them, and say they’re welcome back."
        ]
      ],
      "rules": [
        "Transfers are confirmed by {who|Who confirms transfers|the cashier, in the bank app} before goods leave the counter."
      ],
      "remember": {
        "rule": "Sum up, ask, confirm the money.",
        "turn": "At your next sale, sum up why it fits before you ask “Shall I get you one?”"
      },
      "questions": [
        {
          "ask": "A customer shows a transfer screenshot. What do you do?",
          "options": [
            "Check the money is in the account first",
            "Hand over the goods: the screenshot is proof",
            "Ask them to forward the screenshot"
          ],
          "why": "Screenshots and SMS alerts can be faked. Only money confirmed in the account counts.",
          "hint": "Where is the money really?"
        },
        {
          "ask": "Which is a sign the customer is ready to buy?",
          "options": [
            "“Can you deliver on Saturday?”",
            "“I’m just looking.”",
            "They walk towards the door"
          ],
          "why": "Questions about delivery, colour or payment mean they’re picturing owning it.",
          "hint": "Who asks about delivery?"
        }
      ]
    },
    {
      "code": "SL-08",
      "title": "Selling honestly",
      "when": "Every sale",
      "aim": "Sell honestly, know the customer’s legal rights, and build customers who come back.",
      "facts": [
        [
          "Who",
          "Everyone who sells"
        ],
        [
          "Where",
          "Every sale, every return"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Customers who trust you"
        ]
      ],
      "slides": [
        {
          "title": "Only say what’s true",
          "points": [
            "Never claim what a product **can’t do**, or that it’s genuine, new or on offer if it isn’t.",
            "The Federal Competition and Consumer Protection Act 2018 bans **misleading claims** about goods.",
            "Not sure? “**Let me check**” is always better than a guess."
          ],
          "picture": {
            "on": "paper",
            "alt": "Misleading claims next to honest ones",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Misleading",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“It never breaks.”",
                            "mark": 1
                          },
                          {
                            "text": "“It’s original” (it isn’t)",
                            "mark": 1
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
                    "title": "Honest",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "“2-year warranty if it does.”"
                          },
                          {
                            "text": "“Let me check the box.”",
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
                "text": "FCCPA 2018: no misleading claims.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "The customer’s right to return",
          "points": [
            "If goods are **defective**, unsafe, or not as described, the customer can return them for a **refund** (FCCPA 2018, s.122).",
            "A “**No refund**” sign doesn’t take that right away for faulty goods.",
            "For goods that aren’t faulty, follow your store’s returns policy, and explain it before they buy."
          ],
          "picture": {
            "on": "paper",
            "alt": "Faulty, unsafe or not as described: refund by law. Not faulty: the store’s policy",
            "body": [
              {
                "is": "head",
                "title": "Returns"
              },
              {
                "is": "table",
                "cols": [
                  "Situation",
                  "What happens"
                ],
                "rows": [
                  [
                    {
                      "text": "Faulty or unsafe",
                      "mark": 1
                    },
                    {
                      "text": "Refund: their legal right"
                    }
                  ],
                  [
                    {
                      "text": "Not as described",
                      "mark": 1
                    },
                    {
                      "text": "Refund: their legal right"
                    }
                  ],
                  [
                    {
                      "text": "Changed their mind",
                      "mark": 3
                    },
                    {
                      "text": "Store’s returns policy"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "“No refund” signs don’t override the law for faulty goods.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Customers who come back",
          "points": [
            "The sale isn’t the end. A good experience brings them **back**, and they tell others.",
            "If they agree, take their number to tell them about new stock, and keep it private.",
            "Thank them, and say your name: “I’m Ada. Ask for me next time.”"
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada thanks the customer, gives her name, and asks permission before saving her number",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you, Mrs Adeyemi. I’m Ada; ask for me next time.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Would you like us to message you when new kitchen things arrive?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mrs Adeyemi",
                    "text": "Yes, that would be nice."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Great. We’ll only use it for that.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Good service brings them back.",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Refuse a refund on faulty goods because of a “No refund” sign.",
        "Say something about a product you don’t know is true."
      ],
      "trouble": [
        [
          "A customer brings back something faulty",
          "Apologise, check the fault, and follow the refund or replacement process."
        ],
        [
          "You realise you told a customer something wrong",
          "Call them and correct it. It costs less than losing their trust."
        ]
      ],
      "rules": [
        "Non-faulty returns are accepted within {days|Days to return|7 days} with a receipt, in {condition|Condition|the original packaging}."
      ],
      "remember": {
        "rule": "True claims. Fair returns. Come-back customers.",
        "turn": "Check what your store’s returns policy says, and how you’d explain it to a customer."
      },
      "questions": [
        {
          "ask": "A customer returns a blender that stopped working after a week. The shop has a “No refund” sign. What applies?",
          "options": [
            "The customer can get a refund: it’s faulty",
            "No refund, because of the sign",
            "Only a credit note"
          ],
          "why": "Under the FCCPA 2018, s.122, defective goods can be returned for a refund. A sign can’t take that right away.",
          "hint": "Is the product faulty?"
        },
        {
          "ask": "A customer asks if a phone is brand new. You’re not sure. What do you say?",
          "options": [
            "“Let me check for you.”",
            "“Yes, of course.”",
            "“They’re all the same.”"
          ],
          "why": "A guess could be a misleading claim. Checking keeps it honest and keeps their trust.",
          "hint": "Do you know?"
        }
      ]
    }
  ]
}$course$::jsonb, 19, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'selling-in-store'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'selling-in-store';

COMMIT;
