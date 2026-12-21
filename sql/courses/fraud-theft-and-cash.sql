-- Publishes Fraud, Theft and Cash Handling (fraud-theft-and-cash), 8 lessons, as
-- number 12 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/fraud-theft-and-cash.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('fraud-theft-and-cash', $course${
  "slug": "fraud-theft-and-cash",
  "title": "Fraud, Theft and Cash Handling",
  "category": "Compliance",
  "summary": "How to protect the business, and yourself, from fraud and theft: how fraud happens, fake alerts and receipts, cash at the till, refunds and voids, stock and deliveries, impersonation and changed bank details, gifts and conflicts of interest, and speaking up.",
  "audience": "Everyone who handles money, stock, payments or suppliers",
  "suggestedRoles": [
    "cashier",
    "sales",
    "shop assistant",
    "storekeeper",
    "finance",
    "accounts",
    "procurement",
    "manager"
  ],
  "colour": "plum",
  "addedOn": "2026-12-21",
  "sample": "FT-02",
  "lessons": [
    {
      "code": "FT-01",
      "title": "How fraud happens",
      "when": "Before you handle money, stock or payments",
      "aim": "Understand why fraud happens, who commits it, and why everyone’s small checks are what stop it.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Till, store, office, accounts"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The fraud triangle"
        ]
      ],
      "slides": [
        {
          "title": "Three things come together",
          "points": [
            "**Opportunity:** a gap in the checks, like a till nobody counts or approvals nobody reads.",
            "**Pressure:** money worries, debts, or a target someone can’t meet.",
            "**An excuse:** “I’ll pay it back”, “they underpay me anyway”, “everybody does it”.",
            "A business can’t remove pressure or excuses. **It can close the opportunities.** That’s what checks are for."
          ],
          "picture": {
            "on": "paper",
            "alt": "The fraud triangle: opportunity, pressure and an excuse, with opportunity marked as the one the business controls",
            "body": [
              {
                "is": "head",
                "title": "The fraud triangle"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Opportunity",
                    "value": "A gap in the checks",
                    "mark": 1,
                    "strong": true
                  },
                  {
                    "text": "Pressure",
                    "value": "Debts, money worries, targets",
                    "mark": 2
                  },
                  {
                    "text": "An excuse",
                    "value": "“I’ll pay it back”",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Checks close the opportunity.",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Outside and inside",
          "points": [
            "**From outside:** customers with fake alerts, scam callers, people pretending to be suppliers or directors.",
            "**From inside:** staff taking cash or stock, fake refunds, suppliers paid for goods never delivered.",
            "**Together:** a staff member working with a driver, a supplier or a “customer”."
          ],
          "picture": {
            "on": "paper",
            "alt": "Where fraud comes from: outside, inside and both together, with an example of each",
            "body": [
              {
                "is": "head",
                "title": "Where it comes from"
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "Example"
                ],
                "rows": [
                  [
                    {
                      "text": "Outside",
                      "mark": 1
                    },
                    "Fake transfer alert at the till"
                  ],
                  [
                    {
                      "text": "Inside",
                      "mark": 2
                    },
                    "Refunds to a friend’s account"
                  ],
                  [
                    {
                      "text": "Together",
                      "mark": 3
                    },
                    "Driver and storekeeper share missing cartons"
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Checks protect honest people too",
          "points": [
            "Counting the till with a witness, signing for deliveries, and getting approvals **aren’t signs of distrust.**",
            "When money goes missing and there were no checks, **everyone is under suspicion.** With checks, honest people are cleared fast.",
            "Studies of thousands of cases find that **tips from colleagues uncover more fraud than anything else.**"
          ],
          "tip": "Never skip a check “to save time” or because you trust someone. The check protects them as much as the business.",
          "picture": {
            "on": "scene",
            "alt": "The till is short by ₦20,000. Because Musa and Joy counted together at the start, both are cleared quickly.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Supervisor",
                    "text": "The till is ₦20,000 short."
                  },
                  {
                    "from": "us",
                    "who": "Musa",
                    "text": "Joy and I counted the float together at 8. Here’s the sheet we both signed.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Supervisor",
                    "text": "Good. Then it went missing after the 2 pm change.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "The check cleared two honest people.",
                "tone": "green",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Skip a check because you trust the person.",
        "Tell yourself a small amount doesn’t matter.",
        "Ignore something that doesn’t add up."
      ],
      "trouble": [
        [
          "A colleague is under money pressure and you’re worried",
          "Suggest they talk to HR about support, like a salary advance policy, before it becomes something worse."
        ],
        [
          "A check seems pointless",
          "Ask your manager what it protects against. If it really is pointless, suggest a better one."
        ],
        [
          "Someone asks you to skip a check, just this once",
          "Say no kindly, and do the check. “Just this once” is how most frauds start."
        ]
      ],
      "remember": {
        "rule": "Close the gaps. Never skip the check.",
        "turn": "Name one check in your job, like counting the float. What would happen if nobody did it for a month?"
      },
      "questions": [
        {
          "ask": "Of the three parts of the fraud triangle, which can the business control best?",
          "options": [
            "Opportunity, by having good checks",
            "Pressure, by paying people more",
            "Excuses, by putting up posters"
          ],
          "why": "Checks close the gaps that make fraud possible, whatever the pressure or excuse.",
          "hint": "Which one is about gaps in the process?"
        },
        {
          "ask": "Why does counting the till with a witness help honest staff?",
          "options": [
            "If money goes missing, the record shows who counted what, and clears them",
            "It doesn’t, it only helps the business",
            "It makes the count faster"
          ],
          "why": "Without a record, everyone is suspected. With one, honest people are cleared quickly.",
          "hint": "What happened when the till was short?"
        }
      ]
    },
    {
      "code": "FT-02",
      "title": "Fake alerts and transfer receipts",
      "when": "A customer pays by bank transfer",
      "aim": "Never release goods until the money is confirmed in the business’s own account, and spot the fake alerts and receipts that try to rush you.",
      "facts": [
        [
          "Who",
          "Anyone who takes transfer payments"
        ],
        [
          "Where",
          "Till, counter, deliveries, online orders"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Confirm first, release after"
        ]
      ],
      "slides": [
        {
          "title": "An SMS is not money",
          "points": [
            "Apps can make **fake credit alerts** and **fake transfer receipts** that look exactly like the real thing.",
            "A screenshot, an SMS or a receipt on the customer’s phone **proves nothing** about your account.",
            "**Only your company’s own account**, checked in the bank app or by finance, shows the money arrived."
          ],
          "picture": {
            "on": "phone",
            "alt": "A transfer receipt on a customer’s phone that looks real, with a note that it proves nothing until the money shows in the company’s account",
            "body": [
              {
                "is": "head",
                "title": "Transfer successful ✅"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Amount",
                    "value": "₦145,000",
                    "mark": 1
                  },
                  {
                    "label": "To",
                    "value": "Prime Foods Ltd ****0921",
                    "mark": 1
                  },
                  {
                    "label": "Status",
                    "value": "Successful",
                    "mark": 1
                  },
                  {
                    "label": "Ref",
                    "value": "TRF/2026/11/882193",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "On their phone. Not in your account.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Confirm first, release after",
          "points": [
            "Check the money is **in the company’s account**: in the business banking app, on the till’s payment screen, or by asking finance.",
            "Check the **amount** and the **name** match the order.",
            "**Only then hand over the goods.** If it hasn’t arrived, the goods wait."
          ],
          "picture": {
            "on": "scene",
            "alt": "Joy checks the business banking app before handing over goods. The ₦145,000 isn’t there, so the goods wait.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "I’ve sent it. Look, here’s my receipt."
                  },
                  {
                    "from": "us",
                    "who": "Joy",
                    "text": "Thank you. I’ll just confirm it in our account.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "She checks the business banking app. Nothing has arrived.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Joy",
                    "text": "It hasn’t reached us yet. The goods will be ready the moment it does.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The stories that come with fakes",
          "points": [
            "**“The network is slow, it will reflect.”** Then the goods wait until it does.",
            "**“I’m in a hurry, my driver is outside.”** Pressure is a warning sign, not a reason.",
            "**“I sent too much, please refund the extra.”** Check the account first. Often nothing arrived at all."
          ],
          "careful": "Be polite. Most delays are real. But the rule is the same for everyone: goods go when the money arrives.",
          "picture": {
            "on": "paper",
            "alt": "Three stories that often come with fake payments, and the same answer to each",
            "body": [
              {
                "is": "head",
                "title": "Same answer every time"
              },
              {
                "is": "table",
                "cols": [
                  "They say",
                  "You say"
                ],
                "rows": [
                  [
                    {
                      "text": "“Network is slow, it will reflect.”",
                      "mark": 1
                    },
                    "Goods ready when it arrives"
                  ],
                  [
                    {
                      "text": "“My driver is waiting.”",
                      "mark": 2
                    },
                    "Goods ready when it arrives"
                  ],
                  [
                    {
                      "text": "“I sent too much, refund me.”",
                      "mark": 3
                    },
                    "Let me check our account first"
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "POS and card payments",
          "points": [
            "Wait for the terminal to say **“Approved”** and print the receipt. **“Declined”, “Pending” or a blank receipt is not paid.**",
            "Keep the merchant copy. It’s your proof if the customer later says they were charged twice.",
            "If someone says they were debited but the terminal says declined, **take their details and let finance check** with the bank. Don’t pay out cash."
          ],
          "picture": {
            "on": "paper",
            "alt": "Two POS slips: one approved, one declined, and what each means",
            "body": [
              {
                "is": "head",
                "title": "POS slips"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Paid",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Status",
                            "value": "APPROVED"
                          },
                          {
                            "text": "Amount",
                            "value": "₦32,500"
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
                    "title": "Not paid",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Status",
                            "value": "DECLINED"
                          },
                          {
                            "text": "Amount",
                            "value": "₦32,500"
                          }
                        ]
                      }
                    ],
                    "mark": 1,
                    "way": "wrong"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Keep the merchant copy.",
                "tone": "blue",
                "mark": 2
              },
              {
                "is": "note",
                "text": "“I was debited”: finance checks. No cash refund.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Release goods on an SMS, a screenshot or a receipt on the customer’s phone.",
        "Refund an “overpayment” before checking it arrived.",
        "Let a customer’s hurry change the rule."
      ],
      "trouble": [
        [
          "The customer is a regular and gets angry",
          "Apologise for the wait, and explain it’s the same for everyone. Call your supervisor if needed."
        ],
        [
          "You can’t check the account yourself",
          "Call or message finance with the amount and name, and wait for their yes."
        ],
        [
          "You already released goods and the money didn’t come",
          "Tell your supervisor at once, with the customer’s details and any receipt they showed."
        ]
      ],
      "remember": {
        "rule": "Confirm first, release after.",
        "turn": "Find out today exactly how you check a transfer has reached the company account, and who to ask if you can’t."
      },
      "rules": [
        "Transfers are confirmed by {how|How transfers are confirmed|checking the business banking app, or asking finance on 0803 000 0000}."
      ],
      "questions": [
        {
          "ask": "A customer shows a transfer receipt on their phone and asks for their goods. What do you do?",
          "options": [
            "Check the money is in the company’s account first",
            "Hand over the goods, since the receipt shows “successful”",
            "Take a photo of the receipt, then hand over the goods"
          ],
          "why": "Receipts and alerts can be faked. Only the company’s own account shows the money is there.",
          "hint": "Where does the money need to be?"
        },
        {
          "ask": "“The network is slow, it will reflect soon.” What’s the right answer?",
          "options": [
            "“The goods will be ready the moment it arrives.”",
            "“Okay, take them and we’ll check later.”",
            "“Then please leave your phone with us as security.”"
          ],
          "why": "The rule is polite and the same for everyone: goods go when the money arrives.",
          "hint": "What’s the rule?"
        },
        {
          "ask": "The POS slip says “Declined”, but the customer says they were debited. What do you do?",
          "options": [
            "Take their details for finance to check. Don’t pay out cash",
            "Refund them in cash, since they were debited",
            "Run the card again until it’s approved"
          ],
          "why": "Finance can check with the bank. Paying cash on a claim is how reversal scams work.",
          "hint": "What does the terminal say happened?"
        }
      ]
    },
    {
      "code": "FT-03",
      "title": "Cash at the till",
      "when": "Taking cash, giving change, opening and closing",
      "aim": "Handle cash so every naira is accounted for: counted openly, change given carefully, notes checked, and the till counted with a witness.",
      "facts": [
        [
          "Who",
          "Cashiers and anyone using a till"
        ],
        [
          "Where",
          "The till"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Five habits for every cash sale"
        ]
      ],
      "slides": [
        {
          "title": "Count it where they can see",
          "points": [
            "Count the customer’s money **out loud and in front of them**: “Ten, twenty, thirty thousand.”",
            "**Leave their notes on top of the till** until they have their change. Then put them in.",
            "Count the change into their hand, out loud, from the total up."
          ],
          "tip": "Leaving their note out stops the “I gave you ₦10,000, not ₦5,000” argument. Both of you can see it.",
          "picture": {
            "on": "scene",
            "alt": "Musa counts a customer’s money out loud, leaves the notes on top of the till while giving change, then puts them away",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Musa",
                    "text": "That’s ₦7,500. From ₦10,000…",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "He leaves the ₦10,000 on top of the till.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Musa",
                    "text": "…eight, nine, ten thousand. ₦2,500 change.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "Then he puts the ₦10,000 in the drawer.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The quick-change trick",
          "points": [
            "A customer asks for change, then changes their mind, then asks for different notes, **talking fast and handing money back and forth.**",
            "The aim is to confuse you into giving more than they gave.",
            "**Stop. Close the drawer. Finish one transaction at a time**, slowly, before starting another."
          ],
          "careful": "If you’re confused, it’s working. Call your supervisor and count everything again from the start.",
          "picture": {
            "on": "scene",
            "alt": "A customer keeps changing what they want and passing notes back and forth. Musa closes the drawer and finishes one transaction first.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Actually, give me two fives. No wait, take this one back and give me a twenty…",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Musa",
                    "text": "Let me finish this one first, sir.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "He closes the drawer.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Musa",
                    "text": "Your change is ₦2,500. Now, what would you like changed?",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Confused? Stop and count again.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Check the notes",
          "points": [
            "**Feel:** real naira notes have raised print you can feel with your fingertip.",
            "**Look:** hold the note to the light to see the watermark and the security thread.",
            "**Tilt:** look for the parts that change colour or shine as you tilt it.",
            "Not sure? Compare it with a note you know is real, and ask your supervisor. Don’t hand a doubtful note back to circulate."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three checks on a naira note: feel the raised print, look for the watermark and thread against the light, tilt for colour change",
            "body": [
              {
                "is": "head",
                "title": "Check the note"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Feel",
                    "value": "Raised print under your fingertip",
                    "mark": 1
                  },
                  {
                    "text": "Look",
                    "value": "Watermark and thread against light",
                    "mark": 2
                  },
                  {
                    "text": "Tilt",
                    "value": "Colour change or shine",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Not sure? Compare with a real one, ask your supervisor.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Open and close with a witness",
          "points": [
            "**Start:** count the float with a second person, and both sign the sheet.",
            "**During:** no personal money near the till. Move large amounts to the safe as your company’s rules say.",
            "**End:** count with a witness, record any difference **honestly**, and report it the same day."
          ],
          "picture": {
            "on": "paper",
            "alt": "A till sheet with the opening float, cash moved to the safe, the closing count, a ₦500 difference and two signatures",
            "body": [
              {
                "is": "head",
                "title": "Till 2, Tuesday",
                "tag": {
                  "text": "Signed by 2",
                  "tone": "green"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Opening float",
                    "value": "₦20,000 · Musa + Joy",
                    "mark": 1
                  },
                  {
                    "label": "To safe, 1 pm",
                    "value": "₦150,000 · Musa + supervisor",
                    "mark": 2
                  },
                  {
                    "label": "Expected at close",
                    "value": "₦86,500",
                    "mark": 3
                  },
                  {
                    "label": "Counted at close",
                    "value": "₦86,000 · Musa + Joy",
                    "mark": 3
                  },
                  {
                    "label": "Difference",
                    "value": "₦500 short, reported",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Keep personal money in or near the till.",
        "Let anyone else use your till login or drawer.",
        "Make up a shortage from your own pocket, or hide an overage. Record it."
      ],
      "trouble": [
        [
          "The till is short at closing",
          "Count again with your witness, record the real figure, and tell your supervisor. Never top it up yourself."
        ],
        [
          "A customer says you gave the wrong change after leaving the till",
          "Call your supervisor. The till can be counted to check."
        ],
        [
          "You think a note is fake",
          "Don’t accuse the customer. Say you can’t accept that note, and call your supervisor."
        ]
      ],
      "remember": {
        "rule": "Count it out loud, note on top, witness at close.",
        "turn": "On your next cash sale, leave the customer’s note on top of the till until they have their change."
      },
      "rules": [
        "The float for each till is {float|Your opening float|₦20,000}, and cash over {limit|When cash goes to the safe|₦100,000} goes to the safe.",
        "Till differences over {report|Differences you must report|₦200} are reported to {who|Who till differences go to|the supervisor} the same day."
      ],
      "questions": [
        {
          "ask": "Where should the customer’s ₦10,000 note be while you count their change?",
          "options": [
            "On top of the till, where you both can see it",
            "In the drawer, straight away",
            "In your hand, so it’s safe"
          ],
          "why": "If there’s any argument about what they gave you, the note is still there to see.",
          "hint": "What stops “I gave you more than that”?"
        },
        {
          "ask": "A customer keeps changing what change they want and passing notes back and forth. What do you do?",
          "options": [
            "Close the drawer and finish one transaction before starting another",
            "Keep up with them so they aren’t kept waiting",
            "Give them what they ask for to end it quickly"
          ],
          "why": "Confusion is the trick. Slowing down and finishing one thing at a time stops it.",
          "hint": "Who benefits from the confusion?"
        },
        {
          "ask": "The till is ₦500 short at closing. What do you do?",
          "options": [
            "Count again with your witness, record it, and report it",
            "Put in ₦500 of your own so it balances",
            "Leave it, since ₦500 is too small to matter"
          ],
          "why": "Honest records protect you. Topping up hides the problem and the cause.",
          "hint": "What would the record show if you topped it up?"
        }
      ]
    },
    {
      "code": "FT-04",
      "title": "Refunds, discounts and voids",
      "when": "Giving money back, cutting a price, or cancelling a sale",
      "aim": "Follow the checks on refunds, discounts and voids that stop the most common till frauds, and keep yourself clear of suspicion.",
      "facts": [
        [
          "Who",
          "Cashiers, sales staff and supervisors"
        ],
        [
          "Where",
          "Till and sales system"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Who approves what, and why"
        ]
      ],
      "slides": [
        {
          "title": "Where till fraud hides",
          "points": [
            "**Fake refunds:** money “returned” for goods nobody brought back.",
            "**Voids after the customer leaves:** the sale is cancelled and the cash kept.",
            "**Sweethearting:** discounts or free items for friends and family.",
            "These are the most common till frauds because they look like normal work. **The checks make them visible.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "A week of refunds, voids and discounts on one till, with a pattern of voids after customers left marked",
            "body": [
              {
                "is": "head",
                "title": "Till 3, this week"
              },
              {
                "is": "table",
                "cols": [
                  "Time",
                  "Type",
                  "Amount",
                  "Approved by"
                ],
                "rows": [
                  [
                    "Mon 10:12",
                    "Refund",
                    "₦8,000",
                    "Supervisor"
                  ],
                  [
                    {
                      "text": "Tue 17:58",
                      "mark": 2
                    },
                    "Void",
                    "₦12,500",
                    {
                      "text": "—",
                      "red": true
                    }
                  ],
                  [
                    {
                      "text": "Thu 17:55",
                      "mark": 2
                    },
                    "Void",
                    "₦9,000",
                    {
                      "text": "—",
                      "red": true
                    }
                  ],
                  [
                    {
                      "text": "Fri 13:20",
                      "mark": 3
                    },
                    "Discount 30%",
                    "₦6,000",
                    {
                      "text": "—",
                      "red": true
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Unapproved voids near closing: a pattern.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Refunds: the goods, the receipt, the same way back",
          "points": [
            "**The goods come back first**, and are checked. No goods, no refund, unless a supervisor approves.",
            "Find the **original sale**: receipt, phone number or order number.",
            "**Refund the same way they paid**: card to card, transfer to the same account. **Never to a different account** someone gives you."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer asks for a refund to his brother’s account. Joy explains it can only go back to the account it came from.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Please send the refund to my brother’s account instead.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Joy",
                    "text": "I can only refund it the same way you paid, to the account it came from.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Okay, my own account then."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Goods checked, original sale found.",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Discounts and voids need a second person",
          "points": [
            "**Voids** are done while the customer is still there, with a reason, and approved as your rules say.",
            "**Discounts** follow the price list or a supervisor’s approval, with the reason recorded.",
            "**Never discount, void or refund for friends or family yourself.** Ask a colleague to serve them."
          ],
          "careful": "Using a supervisor’s approval code or login when they’re not there is fraud, even if they gave it to you.",
          "picture": {
            "on": "paper",
            "alt": "Who can approve what: voids, discounts up to and over a limit, and refunds, with a reason always recorded",
            "body": [
              {
                "is": "head",
                "title": "Who approves"
              },
              {
                "is": "table",
                "cols": [
                  "Action",
                  "Who approves",
                  "Reason recorded"
                ],
                "rows": [
                  [
                    {
                      "text": "Void",
                      "mark": 1
                    },
                    "Supervisor, customer present",
                    {
                      "tag": {
                        "text": "Always",
                        "tone": "blue"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Discount up to 10%",
                      "mark": 2
                    },
                    "Cashier, from price list",
                    {
                      "tag": {
                        "text": "Always",
                        "tone": "blue"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Discount over 10%",
                      "mark": 2
                    },
                    "Supervisor",
                    {
                      "tag": {
                        "text": "Always",
                        "tone": "blue"
                      }
                    }
                  ],
                  [
                    "Refund",
                    "Supervisor",
                    {
                      "tag": {
                        "text": "Always",
                        "tone": "blue"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Friends and family: a colleague serves them.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Refund to a different account or person from the one who paid.",
        "Void a sale after the customer has gone.",
        "Use someone else’s approval code or login."
      ],
      "trouble": [
        [
          "A regular asks for a discount you can’t give",
          "Say no kindly and offer what you can, like the price list discount, or call your supervisor."
        ],
        [
          "You rang up the wrong item and the customer has left",
          "Don’t void it yourself. Tell your supervisor, who can correct it with a record."
        ],
        [
          "A colleague asks you to approve their refund without seeing the goods",
          "Say no. Ask to see the goods and the original sale."
        ]
      ],
      "remember": {
        "rule": "Goods back, same way back, second person.",
        "turn": "Find out who approves voids, discounts and refunds at your branch, and the limits for each."
      },
      "rules": [
        "Cashiers can give discounts up to {limit|The discount cashiers can give|10%} from the price list. Above that, {who|Who approves bigger discounts|the supervisor} approves."
      ],
      "questions": [
        {
          "ask": "A customer asks for a refund to be sent to a different account. What do you do?",
          "options": [
            "Refund only the way they paid, to the same account",
            "Send it where they ask, since it’s their money",
            "Refund it in cash instead"
          ],
          "why": "Refunds to a different account are a common fraud. The money goes back the way it came.",
          "hint": "Where did the money come from?"
        },
        {
          "ask": "Your cousin comes to your till. What should happen?",
          "options": [
            "A colleague serves them",
            "You serve them, at the normal price",
            "You serve them and give the staff discount"
          ],
          "why": "Serving family puts you in a position where any discount or mistake looks like fraud.",
          "hint": "How would it look if anything went wrong?"
        },
        {
          "ask": "Your supervisor gives you their approval code so you don’t have to call them. Should you use it?",
          "options": [
            "No. Each approval must be done by the person approving",
            "Yes, since they gave it to you",
            "Yes, but only for small amounts"
          ],
          "why": "Approval codes are personal. Using one when they aren’t there removes the check altogether.",
          "hint": "What is the approval supposed to prove?"
        }
      ]
    },
    {
      "code": "FT-05",
      "title": "Stock and deliveries",
      "when": "Receiving, storing, moving or taking stock",
      "aim": "Receive and move stock so that what’s signed for is what arrived, nothing leaves without a record, and losses show up quickly.",
      "facts": [
        [
          "Who",
          "Storekeepers, sales staff, drivers, supervisors"
        ],
        [
          "Where",
          "Store, warehouse, shop floor"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Count, check, then sign"
        ]
      ],
      "slides": [
        {
          "title": "Count, check, then sign",
          "points": [
            "**Count every carton against the delivery note** before you sign. Not after, not tomorrow.",
            "Check for damage, expiry dates and the right items.",
            "**Sign only for what actually arrived.** Write any shortage or damage on the note, and have the driver sign it too."
          ],
          "picture": {
            "on": "paper",
            "alt": "A delivery note for 40 cartons where 38 arrived, with the shortage written on and signed by the storekeeper and the driver",
            "body": [
              {
                "is": "head",
                "title": "Delivery note DN-5531",
                "tag": {
                  "text": "Okoro Supplies",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Item",
                  "On note",
                  "Arrived"
                ],
                "rows": [
                  [
                    "Vegetable oil 5L",
                    "40 cartons",
                    {
                      "text": "38 cartons",
                      "mark": 1,
                      "red": true
                    }
                  ],
                  [
                    "Rice 50kg",
                    "20 bags",
                    "20 bags"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "“2 cartons oil short.” Signed: Kunle, store. Driver: Ade.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Nothing leaves without a record",
          "points": [
            "Stock leaves only with a **sale, transfer or dispatch note**, recorded in the system.",
            "**Returns, damaged goods and samples are recorded too.** They’re where stock quietly disappears.",
            "Staff purchases go through the till like any other sale, served by someone else."
          ],
          "picture": {
            "on": "paper",
            "alt": "Every way stock can leave, each with its record: sale, transfer, dispatch, return to supplier, damaged, staff purchase",
            "body": [
              {
                "is": "head",
                "title": "Every way out has a record"
              },
              {
                "is": "table",
                "cols": [
                  "Leaves as",
                  "Record"
                ],
                "rows": [
                  [
                    "Sale",
                    "Receipt"
                  ],
                  [
                    "Transfer to Lekki",
                    "Transfer note"
                  ],
                  [
                    "Delivery",
                    "Dispatch note, signed"
                  ],
                  [
                    {
                      "text": "Damaged",
                      "mark": 2
                    },
                    "Damage record, photo"
                  ],
                  [
                    {
                      "text": "Staff purchase",
                      "mark": 3
                    },
                    "Receipt, served by a colleague"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "No record, it doesn’t leave.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Regular counts find losses early",
          "points": [
            "Count stock regularly, and a **small sample often**, not only once a year.",
            "Look into any difference **straight away**, while people still remember.",
            "A pattern, like the same item short every week, is worth reporting even if each loss is small."
          ],
          "careful": "Never change a count to match the system. Record what’s really there, and let the difference be looked into.",
          "picture": {
            "on": "paper",
            "alt": "Weekly counts of vegetable oil showing two to three cartons short every week for a month",
            "body": [
              {
                "is": "head",
                "title": "Weekly count: Vegetable oil 5L"
              },
              {
                "is": "table",
                "cols": [
                  "Week",
                  "System",
                  "Counted",
                  "Difference"
                ],
                "rows": [
                  [
                    "1",
                    "120",
                    "118",
                    {
                      "text": "−2",
                      "red": true,
                      "mark": 3
                    }
                  ],
                  [
                    "2",
                    "96",
                    "93",
                    {
                      "text": "−3",
                      "red": true,
                      "mark": 3
                    }
                  ],
                  [
                    "3",
                    "140",
                    "138",
                    {
                      "text": "−2",
                      "red": true,
                      "mark": 3
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Same item, every week. Report it.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Sign for a delivery before counting it.",
        "Let stock leave without a record.",
        "Change a count to match the system."
      ],
      "trouble": [
        [
          "The driver is in a hurry and won’t wait for the count",
          "The count still happens. If they must go, write “not counted” on the note and tell your supervisor."
        ],
        [
          "You find a shortage after the driver has left",
          "Tell your supervisor at once, with photos. The sooner the supplier hears, the better."
        ],
        [
          "A colleague takes items “to pay later”",
          "Stop them kindly, and tell your supervisor. Everything goes through the till."
        ]
      ],
      "remember": {
        "rule": "Count, check, sign. No record, no exit.",
        "turn": "On the next delivery, count every line against the note before you sign."
      },
      "rules": [
        "Stock is counted {how_often|How often stock is counted|every Friday, a sample of 20 items}, and differences over {limit|Differences you report|2 units} are reported to {who|Who stock differences go to|the store manager}."
      ],
      "questions": [
        {
          "ask": "The delivery note says 40 cartons but 38 arrived. What do you do?",
          "options": [
            "Write the shortage on the note, and have the driver sign it",
            "Sign for 40, and tell the supplier later",
            "Refuse the whole delivery"
          ],
          "why": "Signing for what arrived, with the shortage noted, is the only record the supplier will accept.",
          "hint": "What will your signature say?"
        },
        {
          "ask": "The same item is two or three short every week. What should you do?",
          "options": [
            "Report the pattern, even though each loss is small",
            "Nothing, since the amounts are small",
            "Adjust the count to match the system"
          ],
          "why": "A steady pattern often means something deliberate, and gets bigger if ignored.",
          "hint": "What does it add up to over a year?"
        }
      ]
    },
    {
      "code": "FT-06",
      "title": "Impersonation and changed bank details",
      "when": "A request to pay, or to change where money goes",
      "aim": "Stop the frauds that steal the most: messages pretending to be the boss, and letters pretending a supplier has changed bank details.",
      "facts": [
        [
          "Who",
          "Finance, admin, managers and anyone who can pay"
        ],
        [
          "Where",
          "WhatsApp, email, phone"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Call back on a number you know"
        ]
      ],
      "slides": [
        {
          "title": "“It’s me, the MD. New number”",
          "points": [
            "A message from an unknown number, with the MD’s photo: **“This is my new number. I need you to pay a supplier urgently. I’m in a meeting, can’t talk.”**",
            "The signs: **new number, urgency, secrecy, and a reason they can’t talk.**",
            "**Call the MD on the number you already have.** Not the new one. Pay nothing until you’ve spoken to them."
          ],
          "picture": {
            "on": "phone",
            "alt": "A WhatsApp message from an unknown number using the MD’s photo, asking for an urgent ₦2.8m transfer and saying he can’t talk",
            "body": [
              {
                "is": "head",
                "title": "+234 912 448 0071",
                "tag": {
                  "text": "Not saved",
                  "tone": "amber"
                }
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "Good morning Aisha. This is Mr Adebayo, my new number."
                  },
                  {
                    "from": "them",
                    "text": "Pay ₦2.8m to this account now for the generator supplier. I’m in a board meeting, can’t talk. Keep this between us."
                  }
                ]
              },
              {
                "is": "note",
                "text": "New number, urgent, secret, can’t talk.",
                "tone": "red",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Call him on the number you have.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "“We’ve changed our bank account”",
          "points": [
            "An email or letter from a supplier says their bank details have changed, often just before a big payment.",
            "It may come from a **real supplier’s email that has been hacked.** It can look perfect.",
            "**Call the supplier on the number you already have on file**, not one in the letter, and confirm with someone you know."
          ],
          "careful": "Once money goes to a fraudster’s account, it’s usually gone within hours. The call takes two minutes.",
          "picture": {
            "on": "paper",
            "alt": "An email from a supplier announcing new bank details, with the number to call crossed out and the known number on file used instead",
            "body": [
              {
                "is": "head",
                "title": "From: accounts@okorosupplies.com"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Subject",
                    "value": "URGENT: Change of bank details",
                    "mark": 1
                  },
                  {
                    "text": "",
                    "value": "",
                    "small": "Please pay invoice INV-0442 (₦4.6m) to our new account at Providus Bank. Call 0701 555 8812 to confirm.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Don’t call the number in the email.",
                "tone": "red",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Call Mr Okoro on the number on file: 0803 410 2210.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Two people for every change",
          "points": [
            "A change of bank details is **checked by call-back and approved by a second person** before any payment.",
            "**Large payments need two approvals**, however senior the person asking.",
            "If anyone, even the MD, asks you to skip these checks, that’s the moment to be most careful."
          ],
          "picture": {
            "on": "paper",
            "alt": "The steps for a bank detail change: request received, call-back on the known number, second person approves, then payment",
            "body": [
              {
                "is": "head",
                "title": "Bank details change"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "1. Request received",
                    "value": "Email from Okoro Supplies",
                    "mark": 1
                  },
                  {
                    "text": "2. Call back on known number",
                    "value": "Mr Okoro: “We didn’t send that!”",
                    "mark": 1,
                    "strong": true
                  },
                  {
                    "text": "3. Second person approves",
                    "value": "Not needed: it was fraud",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Large payments: two approvals, always.",
                "tone": "blue",
                "mark": 2
              },
              {
                "is": "note",
                "text": "“Skip the check” is a warning sign.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Pay on a message from a new number without calling the known number.",
        "Change a supplier’s bank details without a call-back and a second approval.",
        "Skip a check because the request seems to come from someone senior."
      ],
      "trouble": [
        [
          "You already paid and realise it was a scam",
          "Call your bank immediately to try to stop it, then tell your manager. Minutes matter."
        ],
        [
          "The real MD is annoyed you called to check",
          "Most leaders are grateful. Your company’s rules back you up."
        ],
        [
          "The supplier’s known number doesn’t answer",
          "Don’t pay to the new account until you reach them. Pay late rather than pay a fraudster."
        ]
      ],
      "remember": {
        "rule": "Call back on a number you already know.",
        "turn": "Save the known numbers of your MD, finance head and top suppliers, so you can always call back."
      },
      "rules": [
        "Bank detail changes need {approval|Who approves bank detail changes|a call-back and the finance manager’s approval}.",
        "Payments over {limit|Payments that need two approvals|₦1,000,000} need two approvals."
      ],
      "questions": [
        {
          "ask": "A message from a new number with the MD’s photo asks you to pay ₦2.8m urgently. What do you do?",
          "options": [
            "Call the MD on the number you already have before doing anything",
            "Pay it, since he’s in a meeting and it’s urgent",
            "Reply to the new number asking him to confirm"
          ],
          "why": "Replying to the new number only reaches the fraudster. The known number reaches the real MD.",
          "hint": "Who answers the new number?"
        },
        {
          "ask": "A supplier’s email says their bank account has changed and gives a number to call. What do you do?",
          "options": [
            "Call the supplier on the number you already have on file",
            "Call the number in the email to confirm",
            "Update the details, since it came from their real email"
          ],
          "why": "The email, and the number in it, may be from a fraudster using a hacked account.",
          "hint": "Who might answer the number in the email?"
        }
      ]
    },
    {
      "code": "FT-07",
      "title": "Gifts, kickbacks and conflicts of interest",
      "when": "Someone offers you something, or a decision involves people you know",
      "aim": "Keep every business decision clean: decline cash and kickbacks, declare gifts and personal connections, and step back from decisions where you have an interest.",
      "facts": [
        [
          "Who",
          "Everyone, especially buyers and managers"
        ],
        [
          "Where",
          "Suppliers, customers, hiring"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Decline, declare, step back"
        ]
      ],
      "slides": [
        {
          "title": "When a gift is a problem",
          "points": [
            "**Small, occasional, openly given** gifts, like a calendar or a Christmas hamper, are usually fine if your company’s rules allow and you declare them.",
            "**Cash, transfers, or anything given around a decision** about a contract, order or payment is a problem, however it’s described.",
            "“A little something for you” in return for choosing a supplier is a **kickback**. It’s fraud against your employer."
          ],
          "picture": {
            "on": "paper",
            "alt": "Gifts that are usually fine to declare, beside ones that must be declined: cash, transfers and gifts around a decision",
            "body": [
              {
                "is": "head",
                "title": "Gifts"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Usually fine, declared",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Branded calendar",
                            "on": true
                          },
                          {
                            "text": "Christmas hamper",
                            "on": true
                          },
                          {
                            "text": "Lunch at a trade event",
                            "on": true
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
                    "title": "Decline",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Cash or a transfer",
                            "on": false
                          },
                          {
                            "text": "A “thank you” for an order",
                            "on": false
                          },
                          {
                            "text": "Anything during a tender",
                            "on": false
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "wrong"
                  }
                ]
              },
              {
                "is": "note",
                "text": "“A little something” for an order is a kickback.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Say no, and record it",
          "points": [
            "Decline politely: **“Thank you, but I can’t accept that. We choose suppliers on price and quality.”**",
            "**Tell your manager**, and record it in the gift register, even when you said no. It protects you if anyone asks later.",
            "If someone offers something in return for a favour, that’s worth reporting, not just declining."
          ],
          "picture": {
            "on": "scene",
            "alt": "A supplier offers Kunle an envelope after an order. Kunle declines and records it in the gift register.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Supplier",
                    "text": "Thank you for the order. A little something for your weekend.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "Thank you, but I can’t accept that. We choose on price and quality.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "Later, he writes it in the gift register and tells his manager.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Conflicts of interest",
          "points": [
            "A conflict of interest is when **your personal interest could affect a work decision**: a supplier owned by your relative, a job applicant who’s your friend, a side business that competes.",
            "Having a conflict isn’t wrong. **Hiding it is.**",
            "**Declare it, and step back** from the decision. Someone else decides."
          ],
          "careful": "Using company information, like prices or customer lists, for a side business or a relative is a serious breach, even if you never take any money.",
          "picture": {
            "on": "paper",
            "alt": "Kunle’s declaration: his brother-in-law owns one of the companies bidding to supply rice, so he steps back from the decision",
            "body": [
              {
                "is": "head",
                "title": "Declaration of interest",
                "tag": {
                  "text": "Recorded",
                  "tone": "green"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Who",
                    "value": "Kunle Bakare, storekeeper",
                    "mark": 1
                  },
                  {
                    "label": "Interest",
                    "value": "Brother-in-law owns Bakare Grains",
                    "mark": 1
                  },
                  {
                    "label": "Decision",
                    "value": "Choosing the 2027 rice supplier",
                    "mark": 2
                  },
                  {
                    "label": "Action",
                    "value": "Kunle steps back; Aisha decides",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Accept cash or transfers from a supplier, customer or job applicant.",
        "Take part in a decision that involves your relative, friend or side business.",
        "Use company information for your own or a relative’s benefit."
      ],
      "trouble": [
        [
          "Refusing a gift might offend",
          "Thank them warmly and explain it’s company policy. Most people understand."
        ],
        [
          "A gift arrives at your home",
          "Tell your manager and record it. Return it if it’s over the limit."
        ],
        [
          "You only realise there’s a conflict halfway through",
          "Declare it as soon as you realise, and step back from what’s left."
        ]
      ],
      "remember": {
        "rule": "Decline cash. Declare gifts. Step back.",
        "turn": "Think of any supplier, customer or applicant you have a personal link to. Is it declared?"
      },
      "rules": [
        "Gifts worth more than {limit|The gift value you must decline|₦20,000} are declined. All gifts go in {register|Where gifts are recorded|the gift register, kept by HR}."
      ],
      "questions": [
        {
          "ask": "A supplier offers you an envelope of cash after you approve their order. What do you do?",
          "options": [
            "Decline it, tell your manager, and record it",
            "Accept it, since the order is already approved",
            "Accept it and share it with the team"
          ],
          "why": "Cash in return for an order is a kickback, whenever it’s offered.",
          "hint": "What is the cash in return for?"
        },
        {
          "ask": "Your brother-in-law’s company is bidding to supply your branch. What should you do?",
          "options": [
            "Declare it, and step back from the decision",
            "Make sure he gets a fair chance, then decide",
            "Say nothing, since you’ll choose fairly anyway"
          ],
          "why": "The conflict itself isn’t wrong. Hiding it, or deciding anyway, is.",
          "hint": "Would others trust the decision if they found out later?"
        }
      ]
    },
    {
      "code": "FT-08",
      "title": "Speaking up",
      "when": "Something doesn’t look right",
      "aim": "Report a suspicion safely and early, without needing proof, without investigating it yourself, and knowing you’re protected.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Wherever you see it"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Who to tell, and how"
        ]
      ],
      "slides": [
        {
          "title": "You need a suspicion, not proof",
          "points": [
            "You don’t need to be sure. **A reasonable suspicion is enough to report.**",
            "Signs worth reporting: someone who **never takes leave** and won’t let others do their work, **voids near closing**, a lifestyle that doesn’t add up, documents that keep going missing.",
            "Report what you saw, not what you think it means."
          ],
          "picture": {
            "on": "paper",
            "alt": "Warning signs worth reporting: never takes leave, won’t let others do their work, voids near closing, missing documents",
            "body": [
              {
                "is": "head",
                "title": "Worth reporting"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Never takes leave, guards their work",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Voids and refunds near closing",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Documents often “missing”",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Supplier always paid early, no questions",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Report what you saw. Not proof, not guesses.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Report it, don’t investigate it",
          "points": [
            "Tell your **manager**, or if they may be involved, **HR, finance, a director or the whistleblowing line.**",
            "**Don’t confront the person, search their things or tell colleagues.** It warns them, and can ruin an investigation.",
            "Write down what you saw, when, and anything that backs it up. Then let the company look into it."
          ],
          "careful": "Don’t tip anyone off, even a friend. Telling the person they’re suspected can let evidence disappear.",
          "picture": {
            "on": "phone",
            "alt": "Joy reports to the whistleblowing line what she saw: voids after closing on two days, with dates and times",
            "body": [
              {
                "is": "head",
                "title": "Whistleblowing line"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "I saw two voids on Till 3 after customers had left: Tuesday 5:58 pm and Thursday 5:55 pm. No supervisor approved them."
                  },
                  {
                    "from": "them",
                    "text": "Thank you. This is confidential. We’ll look into it. Please don’t discuss it with anyone."
                  }
                ]
              },
              {
                "is": "note",
                "text": "What, when, where. No confronting, no gossip.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "You’re protected",
          "points": [
            "Reports made **honestly** are protected, even if nothing wrong is found.",
            "Punishing or isolating someone for reporting is **serious misconduct** in itself.",
            "If anything changes for you after you report, tell HR or the person you reported to."
          ],
          "tip": "Most frauds are found because someone noticed something small and said so.",
          "picture": {
            "on": "paper",
            "alt": "What happens after an honest report: it’s kept confidential, looked into, and the reporter is protected from retaliation",
            "body": [
              {
                "is": "head",
                "title": "After you report"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Confidential",
                    "value": "Only those who need to know",
                    "mark": 1
                  },
                  {
                    "text": "Looked into",
                    "value": "By the right people",
                    "mark": 1
                  },
                  {
                    "text": "Protected",
                    "value": "No punishment for honest reports",
                    "mark": 2,
                    "strong": true
                  }
                ]
              },
              {
                "is": "note",
                "text": "Anything changes for you? Tell HR.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Wait for proof before reporting.",
        "Confront, search or warn the person you suspect.",
        "Punish or freeze out a colleague who reported something."
      ],
      "trouble": [
        [
          "You suspect your own manager",
          "Report to HR, finance, a director or the whistleblowing line instead."
        ],
        [
          "You’re afraid it’s a friend",
          "Report what you saw anyway. It’s the company’s job to find out the truth, fairly."
        ],
        [
          "You were involved, and want to stop",
          "Speak up now. Coming forward yourself is always better than being found."
        ]
      ],
      "remember": {
        "rule": "Suspicion is enough. Report, don’t investigate.",
        "turn": "Find your company’s whistleblowing route today, and save it somewhere you’ll find it."
      },
      "rules": [
        "Concerns can be reported to {who|Who concerns can be reported to|the finance manager}, or confidentially to {line|Your confidential reporting route|whistleblow@ our company}."
      ],
      "questions": [
        {
          "ask": "You’ve noticed a colleague’s voids near closing, but you’re not sure it’s fraud. What do you do?",
          "options": [
            "Report what you saw. Suspicion is enough",
            "Wait until you have proof",
            "Ask the colleague to explain the voids"
          ],
          "why": "You don’t need proof. Reporting early lets the right people find out the truth.",
          "hint": "Whose job is it to investigate?"
        },
        {
          "ask": "You suspect your own manager is involved. Who do you tell?",
          "options": [
            "HR, finance, a director or the whistleblowing line",
            "Your manager, as your line manager",
            "Your colleagues, to see if they’ve noticed too"
          ],
          "why": "Report to someone not involved. Telling colleagues can tip the person off.",
          "hint": "Should you report to the person you suspect?"
        }
      ]
    }
  ]
}$course$::jsonb, 12, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'fraud-theft-and-cash'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'fraud-theft-and-cash';

COMMIT;
