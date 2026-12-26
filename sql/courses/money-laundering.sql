-- Publishes Money Laundering: Spot It, Report It (money-laundering), 8 lessons, as
-- number 23 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/money-laundering.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('money-laundering', $course${
  "slug": "money-laundering",
  "title": "Money Laundering: Spot It, Report It",
  "category": "Compliance",
  "summary": "What Nigeria’s money laundering law asks of businesses outside banking, and of the people who work in them: who’s covered, the cash limits, knowing your customer, politically exposed persons, red flags, reporting within 24 hours, and the records to keep. The law asks for staff training at least once a year.",
  "audience": "Everyone who deals with customers or money at a car dealer, estate agent, hotel, jeweller, supermarket, professional firm or other business the law covers",
  "suggestedRoles": [
    "cashier",
    "sales",
    "front desk",
    "receptionist",
    "finance",
    "accounts",
    "compliance",
    "estate agent",
    "manager",
    "director"
  ],
  "colour": "indigo",
  "addedOn": "2026-12-26",
  "sample": "ML-03",
  "lessons": [
    {
      "code": "ML-01",
      "title": "What money laundering is",
      "when": "Before you take money from customers",
      "aim": "Understand how criminals make stolen money look clean, why they need ordinary businesses to do it, and what it costs a business that lets them.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, showroom, office, front desk"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The three stages"
        ]
      ],
      "slides": [
        {
          "title": "Dirty money needs a clean story",
          "points": [
            "Money from fraud, bribery, drugs, kidnapping or theft is hard to spend. **Someone will ask where it came from.**",
            "**Money laundering** is giving that money a clean story: a car sale, a land deal, a hotel bill.",
            "Banks now ask many questions. So criminals look for **businesses that don’t.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "Money from crime goes through a car sale and comes out looking like an honest sale",
            "body": [
              {
                "is": "head",
                "title": "How ₦40 million gets a clean story"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Stolen from a company account",
                    "value": "₦40m",
                    "mark": 1
                  },
                  {
                    "text": "Spent on two cars, in cash",
                    "value": "₦40m",
                    "mark": 2
                  },
                  {
                    "text": "Cars sold a month later",
                    "value": "₦37m",
                    "mark": 2
                  },
                  {
                    "text": "“Where’s it from?” “I sold two cars.”",
                    "value": "Looks clean",
                    "strong": true
                  }
                ]
              },
              {
                "is": "note",
                "text": "It only works if the dealer asks nothing.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "The three stages",
          "points": [
            "**Placing it:** getting the cash into the system, often by buying something or paying it in, in small amounts.",
            "**Hiding it:** moving it around, through other accounts, companies and names, until nobody can follow it.",
            "**Using it:** taking it out as something that looks honest, like rent, a refund or the sale of a house."
          ],
          "tip": "Your business is most useful to a launderer at the first stage and the last: where cash comes in, and where goods or property go out.",
          "picture": {
            "on": "paper",
            "alt": "The three stages of money laundering: placing, hiding and using, with an example of each",
            "body": [
              {
                "is": "head",
                "title": "Three stages"
              },
              {
                "is": "table",
                "cols": [
                  "Stage",
                  "What it can look like"
                ],
                "rows": [
                  [
                    {
                      "text": "1. Placing",
                      "mark": 1
                    },
                    "₦4.8m cash for a car, three days running"
                  ],
                  [
                    {
                      "text": "2. Hiding",
                      "mark": 2
                    },
                    "Paid by a company nobody has heard of"
                  ],
                  [
                    {
                      "text": "3. Using",
                      "mark": 3
                    },
                    "“Change of plan. Refund it to my brother’s account.”"
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "What’s at stake",
          "points": [
            "For **laundering** itself, a person faces **4 to 14 years in prison**, a fine of at least five times the money, or both.",
            "It’s enough that you **should have known**. “I didn’t ask” is not a defence.",
            "For staff and directors who **skip the checks or reports**: a ₦10 million fine, at least three years in prison, or both. For the company, ₦25 million.",
            "And behind the money is a real victim: somebody was robbed, cheated or taken."
          ],
          "picture": {
            "on": "paper",
            "alt": "The penalties in the Act for laundering and for skipping the checks",
            "body": [
              {
                "is": "head",
                "title": "The Act’s penalties",
                "tag": {
                  "text": "MLPPA 2022",
                  "tone": "blue"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Laundering, a person",
                    "value": "4 to 14 years, or 5× the money",
                    "mark": 1
                  },
                  {
                    "label": "“Ought to have known”",
                    "value": "Counts too",
                    "mark": 2
                  },
                  {
                    "label": "Skipping checks, a person",
                    "value": "₦10m, or 3 years or more",
                    "mark": 3
                  },
                  {
                    "label": "Skipping checks, the company",
                    "value": "₦25m",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Sections 18 and 19 of the Act.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Think “it’s not my business where the money came from”. The law says it is.",
        "Help someone make a payment look like something it isn’t.",
        "Change a name, a date or an amount on a receipt to suit a customer."
      ],
      "trouble": [
        [
          "You think a past sale was laundering",
          "Tell your compliance officer now. A late report is far better than none."
        ],
        [
          "A colleague says “everybody takes cash”",
          "Cash is legal, up to a limit. Lesson ML-03 has the limits, and what to do above them."
        ],
        [
          "You feel rude asking about money",
          "You’re asking everyone the same thing, because the law says so. Honest customers understand."
        ]
      ],
      "remember": {
        "rule": "Dirty money needs a business that won’t ask.",
        "turn": "Name one thing your business sells that a criminal could buy with cash and sell again next month."
      },
      "questions": [
        {
          "ask": "What is money laundering?",
          "options": [
            "Making money from crime look as if it came from something honest",
            "Paying for something expensive in cash",
            "Forgetting to pay tax on a sale"
          ],
          "why": "It’s about hiding where the money came from. Paying cash isn’t laundering by itself, but it’s how laundering often starts.",
          "hint": "What does the criminal need the money to have?"
        },
        {
          "ask": "A customer buys two cars in cash, then sells them a month later at a loss. Why might that make sense to a criminal?",
          "options": [
            "The money now has a clean story: “I sold two cars”",
            "Cars always go up in value",
            "It avoids paying for insurance"
          ],
          "why": "Losing a little is a price worth paying to be able to explain the rest.",
          "hint": "What can they now say when asked where the money came from?"
        },
        {
          "ask": "You had a strong feeling the money was stolen, but you didn’t ask and took it anyway. Where do you stand?",
          "options": [
            "You can still be guilty, because you ought to have known",
            "You’re safe, because nobody told you",
            "Only the company is responsible"
          ],
          "why": "The Act covers people who “reasonably ought to have known”. Looking away is not a defence.",
          "hint": "Is “I didn’t ask” a defence?"
        }
      ]
    },
    {
      "code": "ML-02",
      "title": "Is our business covered?",
      "when": "When you join, and when the business changes",
      "aim": "Know which businesses the law covers, who watches over them, and who in your company you go to.",
      "facts": [
        [
          "Who",
          "Everyone, and directors most of all"
        ],
        [
          "Where",
          "Every branch"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Who to go to, and what each body does"
        ]
      ],
      "slides": [
        {
          "title": "It’s not only banks",
          "points": [
            "The law also covers businesses criminals like to use. It calls them **designated non-financial businesses and professions.**",
            "On the list: **car dealers, estate agents and developers, hotels, supermarkets, jewellers**, luxury goods, construction, mechanised farming, travel agencies.",
            "And professions: **lawyers, accountants, auditors, tax advisers, consultants**, estate surveyors, clearing and forwarding agents, casinos and betting."
          ],
          "tip": "Dealers in high-value goods are covered too: goods worth over ₦5 million.",
          "picture": {
            "on": "paper",
            "alt": "Some of the businesses the law covers, from car dealers to consultants",
            "body": [
              {
                "is": "head",
                "title": "Covered by the law",
                "tag": {
                  "text": "2024 Regulations",
                  "tone": "blue"
                }
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Businesses",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Car dealers"
                          },
                          {
                            "text": "Estate agents, developers"
                          },
                          {
                            "text": "Hotels"
                          },
                          {
                            "text": "Supermarkets"
                          },
                          {
                            "text": "Jewellers, luxury goods"
                          },
                          {
                            "text": "Construction"
                          }
                        ]
                      }
                    ],
                    "mark": 2
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Professions",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Law firms"
                          },
                          {
                            "text": "Accountants, auditors"
                          },
                          {
                            "text": "Tax advisers"
                          },
                          {
                            "text": "Consultants"
                          },
                          {
                            "text": "Clearing agents"
                          },
                          {
                            "text": "Estate surveyors"
                          }
                        ]
                      }
                    ],
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Not banks, but the same duty to check and report.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Two names to know",
          "points": [
            "**SCUML**, the Special Control Unit against Money Laundering, is part of the EFCC. It **registers and inspects** businesses like yours.",
            "**NFIU**, the Nigerian Financial Intelligence Unit, receives the **suspicious transaction reports.**",
            "A business that’s covered must **register with SCUML before it starts trading.** Banks often ask for the certificate."
          ],
          "picture": {
            "on": "paper",
            "alt": "SCUML registers and inspects businesses. The NFIU receives reports of suspicious transactions.",
            "body": [
              {
                "is": "head",
                "title": "Who does what"
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "What it does",
                  "What it gets from you"
                ],
                "rows": [
                  [
                    {
                      "text": "SCUML",
                      "mark": 1
                    },
                    "Registers, inspects",
                    "Reports of large transactions"
                  ],
                  [
                    {
                      "text": "NFIU",
                      "mark": 2
                    },
                    "Follows the money",
                    "Reports of suspicious ones"
                  ]
                ],
                "widths": [
                  1,
                  2,
                  2
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "SCUML certificate",
                    "value": "On the wall, up to date",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Who does what in our company",
          "points": [
            "Every covered business needs a **compliance officer at management level**, at head office and in each branch.",
            "**You** ask the questions, check the ID, and tell the compliance officer when something’s wrong.",
            "**They** decide, file the report and deal with SCUML and the NFIU. You don’t have to.",
            "Staff must be trained **at least once every year.** This course is part of that."
          ],
          "picture": {
            "on": "paper",
            "alt": "You spot and tell. The compliance officer decides and reports. Everyone is trained once a year.",
            "body": [
              {
                "is": "head",
                "title": "Our part"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Compliance officer",
                    "value": "Funke Adeyemi",
                    "mark": 1
                  },
                  {
                    "text": "You",
                    "value": "Ask, check, tell",
                    "mark": 2
                  },
                  {
                    "text": "Compliance officer",
                    "value": "Decides, reports",
                    "mark": 3
                  },
                  {
                    "text": "Training",
                    "value": "Every year",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Ibrahim, sales: trained 14 March",
                    "on": true
                  },
                  {
                    "text": "Peace, front desk: due this month",
                    "on": false,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Assume small businesses are left out. The list is about what you do, not how big you are.",
        "Contact SCUML or the NFIU about a customer without your compliance officer knowing.",
        "Sign that you’ve been trained when you haven’t."
      ],
      "trouble": [
        [
          "You’re not sure your business is on the list",
          "Ask your compliance officer or accountant to check with SCUML. Don’t guess."
        ],
        [
          "Nobody is the compliance officer",
          "Raise it with a director this week. The law asks for one, at management level."
        ],
        [
          "A SCUML officer arrives to inspect",
          "Be polite, ask for their ID, call the compliance officer, and show records only with them there."
        ]
      ],
      "rules": [
        "Our compliance officer is {officer|Your compliance officer|Funke Adeyemi, 0803 000 0000}.",
        "When they’re away, go to {deputy|Who stands in for them|the finance manager}."
      ],
      "remember": {
        "rule": "You spot and tell. They decide and report.",
        "turn": "Save your compliance officer’s number in your phone today, under “Compliance”."
      },
      "questions": [
        {
          "ask": "Which of these businesses does the law cover?",
          "options": [
            "All of them: a hotel, a car dealer and a law firm",
            "Only the car dealer",
            "None, because it’s for banks"
          ],
          "why": "The list goes far beyond banks, to any business criminals often use to clean money.",
          "hint": "Is it only banks?"
        },
        {
          "ask": "Where do suspicious transaction reports go?",
          "options": [
            "To the NFIU, through your compliance officer",
            "To the nearest police station",
            "To the customer’s bank"
          ],
          "why": "The Nigerian Financial Intelligence Unit follows the money. Your compliance officer files the report.",
          "hint": "Which body follows the money?"
        },
        {
          "ask": "How often must staff be trained?",
          "options": [
            "At least once a year",
            "Once, when they join",
            "Only after a problem"
          ],
          "why": "The 2024 Regulations ask for at least one training a year for every employee.",
          "hint": "Think of the training record on the slide."
        }
      ]
    },
    {
      "code": "ML-03",
      "title": "The cash limits",
      "when": "A customer wants to pay in cash",
      "aim": "Know the most cash the law lets you take, spot a payment split to dodge the limit, and know what gets reported.",
      "facts": [
        [
          "Who",
          "Anyone who takes payments"
        ],
        [
          "Where",
          "Till, showroom, accounts"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "₦5 million and ₦10 million"
        ]
      ],
      "slides": [
        {
          "title": "The most cash you can take",
          "points": [
            "From a **person**: no more than **₦5 million** in cash.",
            "From a **company**: no more than **₦10 million** in cash.",
            "Above that, it must go **through a bank**: a transfer, a card or a bank draft.",
            "It binds **both sides.** Paying it is an offence, and so is accepting it."
          ],
          "picture": {
            "on": "paper",
            "alt": "The cash limits: 5 million naira from a person, 10 million from a company, and anything above through a bank",
            "body": [
              {
                "is": "head",
                "title": "Cash limits",
                "tag": {
                  "text": "Section 2",
                  "tone": "blue"
                }
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "From a person",
                    "value": "₦5m",
                    "small": "at most",
                    "mark": 1
                  },
                  {
                    "label": "From a company",
                    "value": "₦10m",
                    "small": "at most",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Above the limit",
                    "value": "Bank only",
                    "strong": true,
                    "mark": 3
                  },
                  {
                    "text": "Paying or accepting it",
                    "value": "Both offences",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Splitting doesn’t change it",
          "points": [
            "“₦3 million today, ₦3 million tomorrow, ₦3 million on Friday” for one car is **one ₦9 million payment.**",
            "So is ₦4 million each from the buyer, a brother and a driver for the **same item.**",
            "Splitting a payment to avoid a report is **itself an offence**. Never suggest it, even to be helpful."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer offers to split nine million naira cash over three days. Ibrahim says it’s one payment and it goes through the bank.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "I’ll bring three million a day. Then it’s under the limit.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ibrahim",
                    "text": "It’s one car, so it counts as one payment, sir. It has to come through the bank.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Okay, my brother will bring some of it.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ibrahim",
                    "text": "It’s the same car. I’ll give you our account details.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Never help someone split a payment.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Two other lines to know",
          "points": [
            "**Cash of more than US$1,000**, or the same in naira: fill in the customer’s details and see photo ID **before** the sale.",
            "**A transaction over ₦5 million (person) or ₦10 million (company)**, even through a bank: finance reports it to SCUML **within seven days.**",
            "A report is **routine**. It doesn’t mean the customer did anything wrong."
          ],
          "careful": "The dollar figure moves with the exchange rate. Use the naira amount your company sets.",
          "picture": {
            "on": "paper",
            "alt": "What happens at each amount: ID above 1,000 dollars in cash, a report over 5 or 10 million, and no cash above that",
            "body": [
              {
                "is": "head",
                "title": "What happens when"
              },
              {
                "is": "table",
                "cols": [
                  "The payment",
                  "What we do"
                ],
                "rows": [
                  [
                    {
                      "text": "Cash over US$1,000",
                      "mark": 1
                    },
                    "Form and photo ID first"
                  ],
                  [
                    {
                      "text": "Over ₦5m / ₦10m",
                      "mark": 2
                    },
                    "Through a bank, and reported in 7 days"
                  ],
                  [
                    {
                      "text": "Suspicious, any amount"
                    },
                    {
                      "tag": {
                        "text": "Tell compliance now",
                        "tone": "red"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Most reports are routine.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "How to say no to the cash",
          "points": [
            "**Say it’s the law**, not your opinion of them: “The law doesn’t let us take more than five million in cash.”",
            "**Offer the way that works:** “Here are our account details. We’ll have the car ready when it lands.”",
            "If they get angry, **offer your manager.** If they walk away because of the question, **tell compliance.**"
          ],
          "picture": {
            "on": "scene",
            "alt": "Peace explains the cash limit politely and offers a transfer",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Puts them off",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Peace",
                            "text": "Where did you get all this cash?!"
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
                    "title": "Keeps the sale",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Peace",
                            "text": "The law stops us at five million in cash, madam.",
                            "mark": 1
                          },
                          {
                            "from": "us",
                            "who": "Peace",
                            "text": "A transfer takes ten minutes. I’ll sit with you while it lands.",
                            "mark": 2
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
                "text": "Left when asked for a transfer? Tell compliance.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Take more than ₦5 million in cash from a person, or ₦10 million from a company.",
        "Suggest splitting a payment, or write two receipts for one sale.",
        "Take the cash “for now” and promise to sort it out later."
      ],
      "trouble": [
        [
          "The cash is already on the desk",
          "Don’t count it in. Explain the limit, and ask them to pay it into their bank and transfer it."
        ],
        [
          "The manager says take it",
          "Say you’re worried about the law, and call the compliance officer. Taking it is an offence for you too."
        ],
        [
          "A regular has always paid this way",
          "The limit is the same for everyone. Give them the account details and a warm explanation."
        ]
      ],
      "rules": [
        "Photo ID and the customer form are needed for cash above {id|The naira amount where ID starts|₦1,000,000}.",
        "Large transactions go to {who|Who files the reports|finance}, the same day."
      ],
      "remember": {
        "rule": "₦5m from a person, ₦10m from a company.",
        "turn": "Practise your sentence for turning down too much cash, until it sounds friendly."
      },
      "questions": [
        {
          "ask": "A customer wants to pay ₦7 million in cash for a used car. What do you say?",
          "options": [
            "The law stops us at ₦5 million in cash, so please pay by transfer",
            "Yes, if you show your ID",
            "Yes, if you pay ₦3.5 million today and ₦3.5 million tomorrow"
          ],
          "why": "ID doesn’t lift the limit, and splitting is an offence by itself. A transfer solves it.",
          "hint": "What’s the limit from a person?"
        },
        {
          "ask": "Three people each bring ₦4 million in cash for the same plot of land. How do you count it?",
          "options": [
            "As one ₦12 million payment",
            "As three payments, all under the limit",
            "As a company payment"
          ],
          "why": "It’s one sale, so it’s one payment, however many hands carry it.",
          "hint": "How many plots of land?"
        },
        {
          "ask": "A company pays ₦15 million by bank transfer. What happens?",
          "options": [
            "It’s allowed, and finance reports it to SCUML within seven days",
            "It must be refused, because it’s over ₦10 million",
            "Nothing, because it came through a bank"
          ],
          "why": "The limit is on cash. Large transactions through a bank are fine, and still get a routine report.",
          "hint": "Is the limit about cash, or about all money?"
        }
      ]
    },
    {
      "code": "ML-04",
      "title": "Know your customer",
      "when": "A new customer, a big purchase, or cash above US$1,000",
      "aim": "Identify who you’re really dealing with, check it properly, and stop politely when it can’t be done.",
      "facts": [
        [
          "Who",
          "Sales, front desk, agents, accounts"
        ],
        [
          "Where",
          "At the start, before the deal"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Four questions to answer"
        ]
      ],
      "slides": [
        {
          "title": "Four questions",
          "points": [
            "**Who are you?** Name, address, date of birth, NIN and a photo ID.",
            "**Who is it for?** Themselves, a relative, or a company?",
            "**What do you do?** Their work or business.",
            "**Where is the money from?** Salary, savings, a loan, a sale. Ask for more proof when the amount is big."
          ],
          "picture": {
            "on": "paper",
            "alt": "A customer form with the four questions answered",
            "body": [
              {
                "is": "head",
                "title": "Customer form",
                "tag": {
                  "text": "Before the sale",
                  "tone": "amber"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Name",
                    "value": "Halima Bello",
                    "mark": 1
                  },
                  {
                    "label": "NIN and ID",
                    "value": "Seen, passport",
                    "mark": 1
                  },
                  {
                    "label": "Buying for",
                    "value": "Herself",
                    "mark": 2
                  },
                  {
                    "label": "Work",
                    "value": "Pharmacist, owns 2 shops",
                    "mark": 3
                  },
                  {
                    "label": "Money from",
                    "value": "Business savings",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Check the ID, don’t just copy it",
          "points": [
            "Accept only: **international passport, national ID card, driver’s licence or voter’s card.** The original, not a photo on a phone.",
            "**Look at the face**, then the photo. Check the name matches the payment and the expiry date.",
            "Keep a **clear copy**, with the date and your name on it."
          ],
          "tip": "A copy nobody looked at is no use. The check is comparing the person, the card and the payment.",
          "picture": {
            "on": "paper",
            "alt": "Checking an ID: the original seen, the face matches, the name matches the payment, and a copy kept",
            "body": [
              {
                "is": "head",
                "title": "ID check"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Original seen: driver’s licence",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Face matches the photo",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "In date: expires 2028",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Name matches the bank transfer",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Copy kept, 12 May, checked by Peace",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When the buyer is a company",
          "points": [
            "Ask for its **registration (CAC) documents**, address and the name of the person dealing with you.",
            "Ask who **really owns it**: anyone with **5% or more** of the shares or votes. The law calls them **beneficial owners.**",
            "Ask for a **letter** showing the person in front of you is allowed to act for it."
          ],
          "picture": {
            "on": "paper",
            "alt": "A company customer: CAC documents, the real owners with 5% or more, and a letter of authority",
            "body": [
              {
                "is": "head",
                "title": "Bright Harbour Ltd"
              },
              {
                "is": "table",
                "cols": [
                  "Owner",
                  "Share",
                  "ID"
                ],
                "rows": [
                  [
                    "Tunde Bakare",
                    {
                      "text": "60%",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Seen",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    "Sola Bakare",
                    {
                      "text": "35%",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Seen",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    "Coastline Holdings",
                    {
                      "text": "5%",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Who owns this?",
                        "tone": "amber"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "CAC documents",
                    "value": "Seen",
                    "mark": 1
                  },
                  {
                    "text": "Letter for Mr. James",
                    "value": "Waiting",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "If they won’t, or can’t",
          "points": [
            "No proper ID means **no deal.** The law says don’t carry out the transaction.",
            "Be kind about it: **“I can’t complete this without it, but I’ll hold it for you until tomorrow.”**",
            "If they refuse to say who it’s for, or leave when asked, **tell compliance the same day.**"
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer refuses to say who a house is for. Kunle stops, politely, and tells compliance.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Buyer",
                    "text": "The owner doesn’t want his name on it. Just use mine."
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "I understand. But I can’t go ahead without knowing who it’s for.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "I’ll hold the viewing notes till Thursday if that changes.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "The buyer leaves. Kunle calls the compliance officer.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Go ahead “for now” and collect the ID later.",
        "Accept a photo of an ID on a phone, or an expired one.",
        "Put your own name, or a friend’s, on a customer’s deal."
      ],
      "trouble": [
        [
          "An older customer has no ID with them",
          "Hold the item and let them come back with it. The kind thing is to save them the queue, not skip the check."
        ],
        [
          "The payment comes from a different name",
          "Pause. Ask who paid and why, write it down, and ask compliance before you release anything."
        ],
        [
          "The customer says you’re insulting them",
          "“We ask everyone, sir, even our own director.” Then make sure that’s true."
        ]
      ],
      "rules": [
        "Copies of ID and customer forms are kept in {where|Where customer ID is kept|the locked compliance folder on the shared drive}."
      ],
      "remember": {
        "rule": "Who are you, who’s it for, where’s it from?",
        "turn": "Take the last big sale you handled. Could you show who really paid, and who it was for?"
      },
      "questions": [
        {
          "ask": "A customer shows a photo of their driver’s licence on their phone. What do you do?",
          "options": [
            "Ask for the original, and hold the item until they bring it",
            "Accept it, since the name is clear",
            "Accept it if they send it to you by WhatsApp"
          ],
          "why": "You can’t check a photo of a card. See the original, compare the face, then keep a copy.",
          "hint": "What are you comparing the card with?"
        },
        {
          "ask": "A company is buying four vehicles. Whose identity do you need?",
          "options": [
            "The company, the person in front of you, and anyone who owns 5% or more",
            "Only the person in front of you",
            "Only the company’s name from its letterhead"
          ],
          "why": "Criminals hide behind companies. The law asks who really owns and controls it.",
          "hint": "What is a beneficial owner?"
        },
        {
          "ask": "A buyer won’t say who the house is really for. What do you do?",
          "options": [
            "Don’t go ahead, and tell your compliance officer the same day",
            "Go ahead and write “not known” on the form",
            "Go ahead, but charge a higher fee"
          ],
          "why": "If you can’t complete the checks, the law says no deal, and the refusal may need reporting.",
          "hint": "What does the law say when a check can’t be finished?"
        }
      ]
    },
    {
      "code": "ML-05",
      "title": "Customers who need a closer look",
      "when": "A public figure, a hidden owner, or a buyer you never meet",
      "aim": "Know which customers need extra checks, and do them with respect.",
      "facts": [
        [
          "Who",
          "Sales, agents, front desk, managers"
        ],
        [
          "Where",
          "Before you agree to the deal"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Who, why and what extra"
        ]
      ],
      "slides": [
        {
          "title": "Politically exposed persons",
          "points": [
            "A **politically exposed person (PEP)** holds, or has held, a senior public job: ministers, governors, lawmakers, senior judges and military officers, heads of state companies, party leaders.",
            "Buying through a relative, an aide or a company **still makes it their deal.**",
            "It’s **not an accusation.** People with public money and power are at more risk of bribery, so the law asks for more care."
          ],
          "picture": {
            "on": "paper",
            "alt": "Who counts as a politically exposed person, and who doesn’t",
            "body": [
              {
                "is": "head",
                "title": "Is this a PEP?"
              },
              {
                "is": "table",
                "cols": [
                  "Customer",
                  ""
                ],
                "rows": [
                  [
                    "A serving commissioner",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "amber",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "A former senator",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "amber",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Aide paying for a governor",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "amber",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "A clerk at the ministry",
                    {
                      "tag": {
                        "text": "No",
                        "tone": "green"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "More care, not less respect.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Others to look at closely",
          "points": [
            "A customer **you never meet in person**, or who always sends someone.",
            "A company with **owners you can’t find**, or no real office or business.",
            "Money from a country on SCUML’s **high-risk list.**",
            "Anyone whose **details didn’t add up** the first time."
          ],
          "picture": {
            "on": "paper",
            "alt": "Four kinds of customer who need a closer look",
            "body": [
              {
                "is": "head",
                "title": "Look closer",
                "tag": {
                  "text": "Higher risk",
                  "tone": "amber"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Buys by phone, sends a driver",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Company, 3 weeks old, no office",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "Transfer from a high-risk country",
                    "value": "",
                    "mark": 3
                  },
                  {
                    "text": "Address turned out to be a car wash",
                    "value": "",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What extra care looks like",
          "points": [
            "Ask for **proof of where the money came from**: a sale agreement, bank statement, payslips or a loan letter.",
            "Get **a senior manager’s approval before** you agree the deal, not after.",
            "**Watch what comes next:** new names, changed amounts, a sudden refund.",
            "PEP transactions also go on a **monthly report** to SCUML. Tell compliance about every one."
          ],
          "picture": {
            "on": "paper",
            "alt": "The extra checks for a higher-risk customer, with a manager’s approval before the deal",
            "body": [
              {
                "is": "head",
                "title": "Extra checks: Hon. A. Musa"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Sale agreement for the old house",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Bank statement, 6 months",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Approved by the MD, 3 June",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "On the monthly PEP report",
                    "on": false,
                    "mark": 4
                  }
                ]
              },
              {
                "is": "note",
                "text": "Refund asked for to a new name? Stop and call.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Ask with respect",
          "points": [
            "**Same words for everyone:** “For a purchase this size we ask where the funds are from. Something like a sale agreement is fine.”",
            "Take them somewhere **private.** Never ask across a counter.",
            "**Don’t say “PEP” or “high risk”** to a customer. Those are our words, for our records."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ngozi takes a customer to a private office and asks where the funds are from, in the same words she uses for everyone",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ngozi",
                    "text": "Let’s sit in the office, it’s quieter.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ngozi",
                    "text": "For a purchase this size, we ask everyone where the funds are from.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "I sold a property in Ikoyi in April."
                  },
                  {
                    "from": "us",
                    "who": "Ngozi",
                    "text": "Perfect. A copy of the agreement is all I need.",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "“High risk” stays in the file.",
                "tone": "grey",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Skip the extra checks because someone is powerful or famous.",
        "Refuse a customer only because they hold public office.",
        "Tell a customer how you’ve rated them."
      ],
      "trouble": [
        [
          "An aide says “Do you know who this is for?”",
          "“Yes, and that’s why we want to get it exactly right.” Then ask your manager to join you."
        ],
        [
          "You only find out later that they’re a PEP",
          "Tell compliance the same day. They’ll do the checks now and get the approval."
        ],
        [
          "You’re not sure the job counts as senior",
          "Ask. It’s for senior roles, not middle or junior ones."
        ]
      ],
      "rules": [
        "Higher-risk customers are approved by {who|Who approves higher-risk customers|the managing director}, before the deal."
      ],
      "remember": {
        "rule": "More risk, more proof, same respect.",
        "turn": "Write the one sentence you’ll use to ask where money is from. Use it with your next big customer."
      },
      "questions": [
        {
          "ask": "A state commissioner’s driver comes to pay for a house in the driver’s own name. What do you do?",
          "options": [
            "Treat it as the commissioner’s deal, and do the extra checks",
            "Put it in the driver’s name, as asked",
            "Refuse, because politicians can’t buy houses"
          ],
          "why": "The law looks at who it’s really for. A public figure can buy a house; the money just has to be explained.",
          "hint": "Whose house will it be?"
        },
        {
          "ask": "When do you get senior approval for a politically exposed person?",
          "options": [
            "Before you agree the deal",
            "After they’ve paid",
            "Only if a journalist asks"
          ],
          "why": "Approval is there to decide whether to go ahead. Afterwards is too late.",
          "hint": "What is the approval deciding?"
        },
        {
          "ask": "How do you ask where the money is from?",
          "options": [
            "In private, in the same words you use for everyone",
            "At the counter, so there are witnesses",
            "By telling them they’re on the high-risk list"
          ],
          "why": "It’s a normal question for a big purchase. Asked the same way each time, nobody is singled out.",
          "hint": "Who else do you ask?"
        }
      ]
    },
    {
      "code": "ML-06",
      "title": "Red flags in your line of work",
      "when": "Something about a customer or payment feels wrong",
      "aim": "Recognise the signs of laundering in your own trade, and know the difference between unusual and suspicious.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Wherever customers pay"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "The signs, trade by trade"
        ]
      ],
      "slides": [
        {
          "title": "What makes it suspicious",
          "points": [
            "**It doesn’t fit the person:** a student paying cash for a new SUV.",
            "**It makes no business sense:** happy to pay more, or lose money, without a reason.",
            "**It’s too complicated:** three companies and two countries to buy one shop.",
            "**It’s too often:** just under the limit, again and again."
          ],
          "tip": "Trust the feeling that made you look twice. Then find the fact behind it.",
          "picture": {
            "on": "paper",
            "alt": "Four signs: doesn’t fit the person, makes no sense, too complicated, too often",
            "body": [
              {
                "is": "head",
                "title": "Four signs"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Doesn’t fit the person",
                    "value": "Student, ₦60m SUV",
                    "mark": 1
                  },
                  {
                    "text": "Makes no sense",
                    "value": "Didn’t ask the price",
                    "mark": 2
                  },
                  {
                    "text": "Too complicated",
                    "value": "3 companies, 1 shop",
                    "mark": 3
                  },
                  {
                    "text": "Too often",
                    "value": "₦4.9m, five times",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Cars, property and jewellery",
          "points": [
            "**Cars:** no test drive, no interest in the price, several cars at once, papers in another name.",
            "**Property:** buying without viewing, a price far above or below value, a quick resale at a loss.",
            "**Jewellery and gold:** big cash purchases with no interest in quality, or selling with no receipt or story."
          ],
          "picture": {
            "on": "scene",
            "alt": "A buyer wants three cars without looking at any of them, with papers in three names",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Buyer",
                    "text": "I’ll take the three black ones.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ibrahim",
                    "text": "Would you like to drive one first?"
                  },
                  {
                    "from": "them",
                    "who": "Buyer",
                    "text": "No need. Put the papers in these three names.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "Ibrahim finishes the conversation politely, then calls compliance."
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Property",
                    "value": "Bought unseen, sold at a loss",
                    "mark": 2
                  },
                  {
                    "text": "Gold",
                    "value": "No receipt, no story",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Hotels, shops and offices",
          "points": [
            "**Hotels:** long stays paid in cash by someone else; a hall booked, paid for, cancelled, and **the refund wanted elsewhere.**",
            "**Supermarkets and shops:** bulk gift cards or phones for cash, returns that want a transfer back.",
            "**Law, accounting, consulting:** “just pass it through your account”, or a company with no reason to exist."
          ],
          "careful": "A refund to a different person or account is one of the most common tricks. Refund only the way it was paid.",
          "picture": {
            "on": "phone",
            "alt": "A customer cancels a hall booking and wants the refund sent to someone else’s account",
            "body": [
              {
                "is": "head",
                "title": "Events desk"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "We have to cancel the hall. Please refund the ₦6m."
                  },
                  {
                    "from": "us",
                    "text": "Sorry to hear that. It will go back to the account that paid us."
                  },
                  {
                    "from": "them",
                    "text": "No, send it to this one, it’s my cousin’s."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Refund to a different name: stop and tell compliance.",
                "tone": "red",
                "mark": 1
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Shop",
                    "value": "40 gift cards, all cash",
                    "mark": 2
                  },
                  {
                    "text": "Office",
                    "value": "“Pass it through your account”",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Unusual isn’t always suspicious",
          "points": [
            "One odd thing often has a **good explanation**. A farmer after harvest may well have cash. **Ask, and listen.**",
            "If the answer makes sense and the proof matches, **write it down and carry on.**",
            "If it doesn’t, or there are **several signs together, tell compliance.** You don’t need to prove anything."
          ],
          "picture": {
            "on": "paper",
            "alt": "Two customers with cash: one has a good explanation, the other has several signs together",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Unusual, explained",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Rice farmer, cash"
                          },
                          {
                            "text": "Harvest in October"
                          },
                          {
                            "text": "Buyer’s receipt shown"
                          }
                        ]
                      }
                    ],
                    "mark": 1,
                    "way": "right"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Suspicious",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Cash, no trade given"
                          },
                          {
                            "text": "Won’t say who it’s for"
                          },
                          {
                            "text": "Wants two receipts"
                          }
                        ]
                      }
                    ],
                    "mark": 3,
                    "way": "wrong"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Explained and proven? Note it and carry on.",
                "tone": "green",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Decide someone is a criminal because of their tribe, accent, age or clothes.",
        "Refund money to a different person or account from the one that paid.",
        "Wait until you’re certain. Suspicion is enough."
      ],
      "trouble": [
        [
          "You noticed only after the sale",
          "Report it anyway. The law covers completed deals and attempts alike."
        ],
        [
          "A colleague says you’re imagining it",
          "Tell compliance what you saw. It’s their job to weigh it, not your colleague’s."
        ],
        [
          "The customer is a friend of the boss",
          "Same signs, same report. If your boss is involved, go to the compliance officer directly."
        ]
      ],
      "rules": [
        "Refunds go back only to {refund|How refunds are paid|the account or card that paid}, never to another name."
      ],
      "remember": {
        "rule": "Doesn’t fit, no sense, too complex, too often.",
        "turn": "Write down the two red flags most likely in your own job, and stick them where you’ll see them."
      },
      "questions": [
        {
          "ask": "A customer cancels a ₦6 million booking and wants the refund paid to a cousin. What do you do?",
          "options": [
            "Say it can only go back to the account that paid, and tell compliance",
            "Pay the cousin, if the customer signs for it",
            "Refund in cash instead"
          ],
          "why": "A refund to someone new gives dirty money a clean source: you. It goes back the way it came.",
          "hint": "What would the cousin be able to say about the money?"
        },
        {
          "ask": "A farmer wants to buy a ₦4 million generator in cash, and shows the receipt from selling his rice. What now?",
          "options": [
            "Take his details, note the explanation, and sell it",
            "Refuse, because cash is always suspicious",
            "Report him to the police"
          ],
          "why": "It’s under the limit, it fits the person, and the proof matches. Record it and carry on.",
          "hint": "Does it fit the person? Is there proof?"
        },
        {
          "ask": "Which is the strongest reason to tell compliance?",
          "options": [
            "The buyer doesn’t care about the price and wants the papers in another name",
            "The buyer has a foreign accent",
            "The buyer is young"
          ],
          "why": "Signs are about what people do with money. How someone looks or speaks is never one.",
          "hint": "Which one is about the deal, not the person?"
        }
      ]
    },
    {
      "code": "ML-07",
      "title": "Report it, and tell no one else",
      "when": "You suspect something, whatever the amount",
      "aim": "Report a suspicion the same day, in a way that’s useful, and never let the customer know.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "To your compliance officer"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "What to write, and what never to say"
        ]
      ],
      "slides": [
        {
          "title": "The clock is short",
          "points": [
            "**You:** tell the compliance officer **straight away**, the same day.",
            "**The company:** must report to the NFIU immediately, with a full written report **within 24 hours.**",
            "It counts for **any amount**, and for deals that **didn’t happen**: the person who left when you asked for ID."
          ],
          "picture": {
            "on": "paper",
            "alt": "A suspicion at 10 am, told to compliance at 10:20, and reported to the NFIU by the next morning",
            "body": [
              {
                "is": "head",
                "title": "The 24 hours"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "10:00",
                    "value": "Customer leaves when asked for ID"
                  },
                  {
                    "text": "10:20",
                    "value": "Peace calls compliance",
                    "mark": 1
                  },
                  {
                    "text": "14:00",
                    "value": "Compliance has checked the facts"
                  },
                  {
                    "text": "By 10:00 next day",
                    "value": "Report with the NFIU",
                    "strong": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "No sale happened. It still gets reported.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Write what you saw",
          "points": [
            "**Who, what, when, how much**, and how they wanted to pay.",
            "**What was odd**, in plain facts: “Asked for papers in three names”, not “He looked like a thief”.",
            "**Their exact words**, if you remember them. Add copies of ID, receipts and messages."
          ],
          "picture": {
            "on": "paper",
            "alt": "A good internal report: facts, exact words and copies attached",
            "body": [
              {
                "is": "head",
                "title": "Report to compliance",
                "tag": {
                  "text": "Private",
                  "tone": "red"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Who",
                    "value": "Man, gave name D. Obi, no ID",
                    "mark": 1
                  },
                  {
                    "label": "When",
                    "value": "9 June, 10:00, showroom",
                    "mark": 1
                  },
                  {
                    "label": "Wanted",
                    "value": "3 SUVs, ₦180m, part cash",
                    "mark": 1
                  },
                  {
                    "label": "Odd",
                    "value": "No test drive, papers in 3 names",
                    "mark": 2
                  },
                  {
                    "label": "Said",
                    "value": "“My oga doesn’t want his name on it”",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Never tip them off",
          "points": [
            "Telling a customer they’ve been, or may be, reported is **tipping off. It’s an offence**, even as a kindness.",
            "That includes **hints**: “I’d be careful if I were you”, or “Compliance is asking about you”.",
            "If they ask about a delay, **give a normal, true reason**: “It’s still being processed. I’ll call you when I have news.”"
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer asks why it’s taking long. Peace gives a normal answer and doesn’t mention a report.",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Tipping off",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "them",
                            "who": "Customer",
                            "text": "Why the delay?"
                          },
                          {
                            "from": "us",
                            "who": "Peace",
                            "text": "Compliance had to report it…",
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
                    "title": "Says nothing",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "them",
                            "who": "Customer",
                            "text": "Why the delay?"
                          },
                          {
                            "from": "us",
                            "who": "Peace",
                            "text": "It’s still being processed. I’ll call you when I have news.",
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
                "text": "A hint counts too.",
                "tone": "red",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "You’re protected",
          "points": [
            "If you report **honestly**, the law protects you from being sued or charged for it, **even if you turn out to be wrong.**",
            "You **don’t need proof**, or to know what the crime was.",
            "After you report, **do nothing on your own.** Don’t investigate, don’t follow anyone, and wait to be told whether to go ahead."
          ],
          "picture": {
            "on": "paper",
            "alt": "Someone who reports in good faith is protected, even if there was no crime",
            "body": [
              {
                "is": "head",
                "title": "If I report and I’m wrong?"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Can the customer sue me?",
                    "value": "No, if you were honest",
                    "mark": 1
                  },
                  {
                    "text": "Do I need proof?",
                    "value": "No",
                    "mark": 2
                  },
                  {
                    "text": "Should I look into it myself?",
                    "value": "No. Wait for compliance.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Section 7(11) of the Act, regulation 35(3).",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Tell the customer, or hint, that you’ve reported them.",
        "Talk about it with colleagues, friends or on WhatsApp.",
        "Keep it to yourself because the sale fell through."
      ],
      "trouble": [
        [
          "The compliance officer isn’t answering",
          "Go to whoever stands in for them, the same day. The 24 hours don’t stop."
        ],
        [
          "The customer comes back and wants to go ahead",
          "Ask compliance before you do anything. Until then: “I’m still waiting for one approval.”"
        ],
        [
          "You think someone at work is helping them",
          "Go straight to the compliance officer or a director you trust, and tell nobody else."
        ]
      ],
      "rules": [
        "Suspicions go to {how|How staff report a suspicion|the compliance officer by phone, then by email to compliance@ our company}, the same day."
      ],
      "remember": {
        "rule": "Report today. Tell nobody.",
        "turn": "Say this out loud: “It’s still being processed. I’ll call you when I have news.” That’s your answer."
      },
      "questions": [
        {
          "ask": "A customer walked out when you asked for ID. No sale was made. What do you do?",
          "options": [
            "Tell your compliance officer the same day",
            "Nothing, since there was no sale",
            "Call the customer to ask why they left"
          ],
          "why": "Attempts count too, whatever the amount. The company has 24 hours to report.",
          "hint": "Does the deal have to happen for a report to be needed?"
        },
        {
          "ask": "A regular customer you like has been reported. They ask why their deal is slow. What do you say?",
          "options": [
            "“It’s still being processed. I’ll call you when I have news.”",
            "“Between us, compliance is asking questions.”",
            "“You’ve been reported, but I’m sure it’s fine.”"
          ],
          "why": "Telling them, or hinting, is an offence, however well you mean it.",
          "hint": "Which answer gives nothing away?"
        },
        {
          "ask": "You report someone honestly, and it turns out they did nothing wrong. What happens to you?",
          "options": [
            "Nothing. The law protects honest reports",
            "The customer can sue you",
            "You’re fined for a false report"
          ],
          "why": "The Act and the Regulations protect anyone who reports in good faith, even if there was no crime.",
          "hint": "What matters: being right, or being honest?"
        }
      ]
    },
    {
      "code": "ML-08",
      "title": "Records, returns and the inspection",
      "when": "After every sale, every month and every year",
      "aim": "Keep records that would let anyone follow a deal five years later, and know the dates the business has to meet.",
      "facts": [
        [
          "Who",
          "Compliance, finance, managers, and anyone who files"
        ],
        [
          "Where",
          "Files, shared drive, SCUML’s portal"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "What to keep, and a calendar"
        ]
      ],
      "slides": [
        {
          "title": "Keep it for five years",
          "points": [
            "Transaction records: **at least five years after the deal.**",
            "Customer ID, forms and letters: **at least five years after you stop dealing with them.**",
            "If there’s an investigation: **five years after the case closes.**",
            "Destroying a record you must keep is **an offence.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "How long to keep transaction records, customer ID and investigation files",
            "body": [
              {
                "is": "head",
                "title": "Keep until"
              },
              {
                "is": "table",
                "cols": [
                  "Record",
                  "Keep for at least"
                ],
                "rows": [
                  [
                    "Sale, receipt, transfer",
                    {
                      "text": "5 years after the deal",
                      "mark": 1
                    }
                  ],
                  [
                    "ID, form, letters",
                    {
                      "text": "5 years after they leave",
                      "mark": 2
                    }
                  ],
                  [
                    "Under investigation",
                    {
                      "text": "5 years after it closes",
                      "mark": 3
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Don’t shred it to save space.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "The five-year test",
          "points": [
            "Could a stranger open the file and see **who paid, how, how much, when, and for what?**",
            "Write **why** you were satisfied: “Sold house in Ikoyi, agreement seen.”",
            "Keep customer files **locked away.** They’re personal data, so only people who need them should see them.",
            "Keep reports to the NFIU **apart from the customer’s file**, so nobody shows one by accident."
          ],
          "picture": {
            "on": "paper",
            "alt": "A complete file for one sale, with the reason the seller was satisfied",
            "body": [
              {
                "is": "head",
                "title": "Sale 2231, Toyota Prado"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Buyer’s form and ID copy",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Bank transfer, name matches",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Invoice and delivery note",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "“Funds: sold house in Ikoyi, agreement seen. NA”",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Locked folder. NFIU reports kept separately.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Never put a report in this folder.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "The calendar",
          "points": [
            "**Within 24 hours:** suspicious transactions, to the NFIU.",
            "**Within 7 days:** transactions over ₦5 million or ₦10 million, and cash over US$1,000, to SCUML.",
            "**Every month:** transactions with politically exposed persons. If there was nothing to report, send a **“nil” return.**",
            "**By 31 March:** the year’s staff training programme."
          ],
          "picture": {
            "on": "paper",
            "alt": "The reporting calendar: 24 hours, 7 days, every month and by 31 March",
            "body": [
              {
                "is": "head",
                "title": "Compliance calendar"
              },
              {
                "is": "table",
                "cols": [
                  "When",
                  "What",
                  "To"
                ],
                "rows": [
                  [
                    {
                      "text": "24 hours",
                      "mark": 1
                    },
                    "Suspicious",
                    "NFIU"
                  ],
                  [
                    {
                      "text": "7 days",
                      "mark": 2
                    },
                    "Large, and cash over US$1,000",
                    "SCUML"
                  ],
                  [
                    {
                      "text": "Monthly",
                      "mark": 3
                    },
                    "PEPs, and nil returns",
                    "SCUML"
                  ],
                  [
                    {
                      "text": "31 March",
                      "mark": 4
                    },
                    "Training programme",
                    "SCUML"
                  ]
                ],
                "widths": [
                  2,
                  3,
                  1
                ]
              }
            ]
          }
        },
        {
          "title": "If you’re inspected",
          "points": [
            "SCUML may ask for **your certificate, policy, customer files, reports and training records.**",
            "Staff may be asked: **“Who’s your compliance officer? What’s the cash limit? What would you report?”** You now know.",
            "Answer truthfully. **“I don’t know, I’ll get the person who does”** is a good answer. Guessing isn’t."
          ],
          "picture": {
            "on": "paper",
            "alt": "What an inspector may ask to see, and what they may ask staff",
            "body": [
              {
                "is": "head",
                "title": "Ready for a visit"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Certificate",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Written policy",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Reports sent, with dates",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Who was trained, and when",
                    "on": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Inspector",
                    "text": "What’s the most cash you’d take from a person?",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Peace",
                    "text": "Five million naira.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Not sure? Say so, and call compliance.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Change, backdate or tidy up a record after the event.",
        "Skip a month because there was nothing to report. Send the nil return.",
        "Hide a mistake from an inspector. Show what you did to fix it."
      ],
      "trouble": [
        [
          "You find a sale with no ID on file",
          "Tell compliance, try to get it now, and write down when and why. Don’t invent it."
        ],
        [
          "A return was missed",
          "Send it late rather than not at all, and tell your compliance officer the same day."
        ],
        [
          "The files are on one laptop",
          "Ask IT for a safe shared folder with a backup. A lost laptop shouldn’t lose five years."
        ]
      ],
      "rules": [
        "The monthly returns are sent by {who|Who sends the monthly returns|the finance manager}, on or before {day|Day of the month they’re sent|the 5th}."
      ],
      "remember": {
        "rule": "If it isn’t written down, it wasn’t checked.",
        "turn": "Open one file from last month and give it the five-year test. What’s missing?"
      },
      "questions": [
        {
          "ask": "How long do you keep the records of a sale?",
          "options": [
            "At least five years after the deal",
            "Until the end of the year",
            "Until the customer asks you to delete them"
          ],
          "why": "The Act asks for at least five years, so a deal can be followed long afterwards.",
          "hint": "What’s the name of the test?"
        },
        {
          "ask": "There were no transactions to report this month. What do you send SCUML?",
          "options": [
            "A nil return",
            "Nothing",
            "Last month’s report again"
          ],
          "why": "A nil return shows you checked and found nothing. Silence looks like you forgot.",
          "hint": "How would they know you’d checked?"
        },
        {
          "ask": "An inspector asks you something you don’t know. What’s the best answer?",
          "options": [
            "“I’m not sure. I’ll get our compliance officer.”",
            "A confident guess",
            "“We don’t do that here.”"
          ],
          "why": "Honest and helpful beats a guess that turns out to be wrong.",
          "hint": "Which one is true?"
        }
      ]
    }
  ]
}$course$::jsonb, 23, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'money-laundering'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'money-laundering';

COMMIT;
