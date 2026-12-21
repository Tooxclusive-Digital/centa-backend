-- Publishes Data Protection (NDPA) (data-protection), 8 lessons, as
-- number 11 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/data-protection.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('data-protection', $course${
  "slug": "data-protection",
  "title": "Data Protection (NDPA)",
  "category": "Compliance",
  "summary": "How to handle customers’ and colleagues’ personal data under the Nigeria Data Protection Act 2023: what counts, the rules, everyday care, sharing safely, passwords and scams, people’s rights, what to do when something goes wrong, and staff records.",
  "audience": "Everyone who handles customer or staff information",
  "suggestedRoles": [
    "all staff",
    "customer service",
    "front desk",
    "sales",
    "cashier",
    "hr",
    "finance",
    "manager"
  ],
  "colour": "indigo",
  "addedOn": "2026-12-21",
  "sample": "DP-04",
  "lessons": [
    {
      "code": "DP-01",
      "title": "What personal data is",
      "when": "Before you handle anyone’s information",
      "aim": "Recognise personal data, and the sensitive kinds that need extra care, and know which law and regulator protect it.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Anywhere information is kept"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "What counts, and what’s sensitive"
        ]
      ],
      "slides": [
        {
          "title": "Anything that points to a person",
          "points": [
            "**Personal data** is any information about a person who can be identified from it, alone or with other information.",
            "Obvious examples: **name, phone number, address, email, photo.**",
            "Less obvious: **account and card numbers, NIN, BVN, CCTV footage, voice notes, a delivery note with a name on it.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "A customer record from the front desk, with every piece of personal data marked: name, phone, address, account number, photo and NIN",
            "body": [
              {
                "is": "head",
                "title": "Customer: Mr Danladi",
                "tag": {
                  "text": "Personal data",
                  "tone": "blue"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Name",
                    "value": "Ibrahim Danladi",
                    "mark": 2
                  },
                  {
                    "label": "Phone",
                    "value": "0805 211 7730",
                    "mark": 2
                  },
                  {
                    "label": "Delivery address",
                    "value": "14 Bode Thomas St, Surulere",
                    "mark": 2
                  },
                  {
                    "label": "Account",
                    "value": "Zenith ****4417",
                    "mark": 3
                  },
                  {
                    "label": "NIN",
                    "value": "On file, from ID card",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Every line here is personal data.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Sensitive data needs extra care",
          "points": [
            "Some data can do more harm if misused. The Act calls it **sensitive personal data**.",
            "It includes **health, religion or beliefs, ethnic origin, sex life, political opinions, trade union membership, and genetic and biometric data** like fingerprints and face scans.",
            "Collect it only when truly needed, and keep it locked down tighter than anything else."
          ],
          "careful": "A sick note, a fingerprint clock-in or a note of someone’s religion is sensitive data. Treat it that way.",
          "picture": {
            "on": "paper",
            "alt": "Kinds of sensitive personal data under the Act, with a workplace example of each",
            "body": [
              {
                "is": "head",
                "title": "Sensitive personal data"
              },
              {
                "is": "table",
                "cols": [
                  "Kind",
                  "At work, for example"
                ],
                "rows": [
                  [
                    {
                      "text": "Health",
                      "mark": 2
                    },
                    "Sick notes, medical reports"
                  ],
                  [
                    {
                      "text": "Biometric",
                      "mark": 2
                    },
                    "Fingerprint clock-in"
                  ],
                  [
                    "Religion or beliefs",
                    "Prayer time requests"
                  ],
                  [
                    "Ethnic origin",
                    "Forms asking tribe"
                  ],
                  [
                    "Trade union membership",
                    "Union dues on payroll"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Extra care, always.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "The law and the regulator",
          "points": [
            "The **Nigeria Data Protection Act 2023** sets the rules for anyone handling personal data about people in Nigeria.",
            "The **Nigeria Data Protection Commission (NDPC)** enforces it, and can fine companies that break it.",
            "Our company is responsible for the data it holds. **Everyone who handles it shares that responsibility.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "The Act and the Commission: who sets the rules, who enforces them, and who is responsible day to day",
            "body": [
              {
                "is": "head",
                "title": "Who’s who"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "The law",
                    "value": "Nigeria Data Protection Act 2023",
                    "mark": 1
                  },
                  {
                    "text": "The regulator",
                    "value": "Nigeria Data Protection Commission",
                    "mark": 2
                  },
                  {
                    "text": "Responsible",
                    "value": "Our company, and each of us",
                    "mark": 3,
                    "strong": true
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Think information doesn’t count because it’s “only a phone number”.",
        "Collect sensitive data you don’t need.",
        "Assume data protection is only IT’s job."
      ],
      "trouble": [
        [
          "You’re not sure if something is personal data",
          "If it could point to a real person, treat it as personal data."
        ],
        [
          "A form asks for something that seems unnecessary",
          "Ask your manager or the data protection officer whether it’s needed."
        ],
        [
          "You find sensitive data stored carelessly",
          "Don’t share or move it yourself. Tell your manager or the data protection lead."
        ]
      ],
      "remember": {
        "rule": "If it points to a person, protect it.",
        "turn": "Look at one form or screen you use daily. Point to every piece of personal data on it."
      },
      "rules": [
        "Our data protection lead is {dpo|Your data protection lead|Ifeoma Nwosu}, on {contact|How to reach them|dpo@ our company}."
      ],
      "questions": [
        {
          "ask": "Which of these is personal data?",
          "options": [
            "All of them: a phone number, CCTV of a customer, and a delivery note with a name",
            "Only the phone number",
            "Only the CCTV, because it shows a face"
          ],
          "why": "Each can identify a real person, so each is personal data.",
          "hint": "Could each one point to a particular person?"
        },
        {
          "ask": "A staff member hands in a sick note. What kind of data is it?",
          "options": [
            "Sensitive personal data, because it’s about health",
            "Ordinary personal data, like a phone number",
            "Not personal data, because it’s a company record"
          ],
          "why": "Health information is sensitive personal data and needs extra protection.",
          "hint": "What is the note about?"
        }
      ]
    },
    {
      "code": "DP-02",
      "title": "The rules for using it",
      "when": "Collecting, using or keeping personal data",
      "aim": "Know the principles in the Act: a clear purpose, only what’s needed, accurate, not kept too long, kept secure, and used openly with a lawful reason.",
      "facts": [
        [
          "Who",
          "Everyone who handles personal data"
        ],
        [
          "Where",
          "Forms, systems, files"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Six rules on one card"
        ]
      ],
      "slides": [
        {
          "title": "Six rules on one card",
          "points": [
            "**1. For a clear purpose,** said at the time. **2. Only what’s needed** for it.",
            "**3. Accurate,** and corrected when it’s wrong. **4. Not kept longer** than needed.",
            "**5. Kept secure.** **6. Used openly and fairly:** people know what you do with it.",
            "The company must be able to show it follows them. That’s **accountability**."
          ],
          "picture": {
            "on": "paper",
            "alt": "The six principles of the Act on one card: purpose, only what’s needed, accurate, not kept too long, secure, open and fair",
            "body": [
              {
                "is": "head",
                "title": "The six rules",
                "tag": {
                  "text": "NDPA s.24",
                  "tone": "blue"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "1. Clear purpose",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "2. Only what’s needed",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "3. Accurate",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "4. Not kept too long",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "5. Secure",
                    "value": "",
                    "mark": 3
                  },
                  {
                    "text": "6. Open and fair",
                    "value": "",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "And be able to show it: accountability.",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Only what you need",
          "points": [
            "For a delivery, you need a **name, phone and address**. You don’t need their date of birth or a photo of their ID.",
            "Every extra thing you collect is something you must protect, and something that can leak.",
            "Before adding a field to a form, ask: **what will we use this for?**"
          ],
          "picture": {
            "on": "paper",
            "alt": "A delivery form with fields that are needed beside ones that aren’t: date of birth, ID photo, religion",
            "body": [
              {
                "is": "head",
                "title": "Delivery form"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Needed",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Name",
                            "on": true
                          },
                          {
                            "text": "Phone",
                            "on": true
                          },
                          {
                            "text": "Delivery address",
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
                    "title": "Not needed",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Date of birth",
                            "on": false
                          },
                          {
                            "text": "Photo of ID",
                            "on": false
                          },
                          {
                            "text": "Religion",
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
                "text": "If you won’t use it, don’t ask for it.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "A lawful reason for each use",
          "points": [
            "The Act lists the reasons data can be used. Common ones at work: **to deliver what someone asked for** (a contract), **because the law requires it** (like tax), and **with their consent**.",
            "Consent must be **freely given, specific and clear**, and as easy to withdraw as to give.",
            "**Marketing messages need consent.** Having someone’s number for a delivery doesn’t mean you can add them to promotions."
          ],
          "careful": "Adding a customer to a promotions broadcast list just because you have their number can break the law.",
          "picture": {
            "on": "phone",
            "alt": "A customer receives promotion messages after giving her number only for a delivery, and asks how they got it",
            "body": [
              {
                "is": "head",
                "title": "Prime Foods Promotions"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "🎉 30% off this weekend! Reply STOP to opt out"
                  },
                  {
                    "from": "us",
                    "text": "I only gave you my number for one delivery. Who said you can send me adverts?"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Number given for a delivery, used for adverts: no consent.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Keep it accurate, and not forever",
          "points": [
            "Correct wrong details as soon as you find them, in every place they’re kept.",
            "Follow your company’s **retention rules**: how long each kind of record is kept, then deleted or shredded.",
            "Old data nobody uses is pure risk: it can still leak, and you still have to protect it."
          ],
          "picture": {
            "on": "paper",
            "alt": "A retention schedule: how long each kind of record is kept before it’s deleted or shredded",
            "body": [
              {
                "is": "head",
                "title": "How long we keep it"
              },
              {
                "is": "table",
                "cols": [
                  "Record",
                  "Kept for",
                  "Then"
                ],
                "rows": [
                  [
                    "Delivery notes",
                    {
                      "text": "2 years",
                      "mark": 2
                    },
                    "Shred"
                  ],
                  [
                    "Invoices and receipts",
                    "6 years",
                    "Delete or shred"
                  ],
                  [
                    "CCTV footage",
                    "30 days",
                    "Auto-delete"
                  ],
                  [
                    "Unsuccessful job applications",
                    {
                      "text": "6 months",
                      "mark": 2
                    },
                    "Delete"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Wrong details fixed everywhere they’re kept.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Collect information “just in case”.",
        "Use data for something different from what people were told.",
        "Send marketing to people who haven’t agreed to it."
      ],
      "trouble": [
        [
          "Your manager wants to use customer numbers for promotions",
          "Check whether those customers agreed to marketing. If not, raise it with the data protection lead."
        ],
        [
          "You find records far older than the retention period",
          "Tell your manager. Don’t delete them yourself without checking they aren’t needed."
        ],
        [
          "A customer says their details are wrong",
          "Correct them in every system, and confirm with the customer."
        ]
      ],
      "remember": {
        "rule": "Need it, say why, keep it right, then let go.",
        "turn": "Look at one form your team uses. Is there a field you never use? Suggest removing it."
      },
      "rules": [
        "Our retention rules are in {where|Where retention rules are kept|the data protection policy, in Documents}."
      ],
      "questions": [
        {
          "ask": "For a home delivery, what should you collect?",
          "options": [
            "Name, phone and delivery address",
            "Name, phone, address, date of birth and a photo of their ID",
            "Whatever the customer is willing to give"
          ],
          "why": "Only what’s needed for the purpose. Extra data is extra risk.",
          "hint": "What does the driver actually need?"
        },
        {
          "ask": "You have a customer’s number from a delivery. Can you add them to your promotions list?",
          "options": [
            "Not without their consent to marketing",
            "Yes, since they’re already a customer",
            "Yes, if you include a way to opt out"
          ],
          "why": "Marketing needs its own consent. A delivery number was given for a different purpose.",
          "hint": "What did they give the number for?"
        },
        {
          "ask": "Why should old records be deleted when they’re no longer needed?",
          "options": [
            "They can still leak, and the law says not to keep data longer than needed",
            "To save space on the computer",
            "Because old records are always inaccurate"
          ],
          "why": "Data kept longer than needed breaks the rules and is still at risk.",
          "hint": "What happens to old records if there’s a breach?"
        }
      ]
    },
    {
      "code": "DP-03",
      "title": "Everyday care",
      "when": "Every day, at the counter, desk and printer",
      "aim": "Protect personal data in the small moments where most leaks happen: screens, paper, printers, phones and conversations.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, desk, printer, phone"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A clean-desk and screen habit"
        ]
      ],
      "slides": [
        {
          "title": "Screens others can see",
          "points": [
            "Turn screens at the counter so **customers can’t read other customers’ details**.",
            "**Lock your screen every time you walk away**: Windows key and L, or Control, Command and Q on a Mac.",
            "Close a customer’s record before serving the next one."
          ],
          "picture": {
            "on": "scene",
            "alt": "At the counter, the next customer in the queue can read Mr Danladi’s details on Chioma’s screen. She turns it and closes the record.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "The next customer leans in and reads the screen.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Chioma",
                    "text": "Sorry, one moment.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "She turns the screen away and closes Mr Danladi’s record.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Locked when she steps away: Windows + L.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Paper is data too",
          "points": [
            "**Collect printouts at once.** The printer tray is where payslips and contracts get read by the wrong person.",
            "Keep forms and files **in a locked drawer**, not on the desk overnight.",
            "**Shred** anything with personal data. Never put it in the bin whole, or reuse it as scrap paper."
          ],
          "picture": {
            "on": "paper",
            "alt": "A clean-desk check at the end of the day: printer tray empty, drawer locked, screen locked, shredding done",
            "body": [
              {
                "is": "head",
                "title": "End of day"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Printer tray empty",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Forms and files in the locked drawer",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Screen locked or logged off",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Old forms shredded, not binned",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Phones and photos",
          "points": [
            "Don’t photograph customers’ ID cards, forms or screens on your **personal phone**.",
            "If an ID must be copied, use the company’s system, and delete any copy from your phone.",
            "Lock your phone with a PIN or fingerprint. Work chats on it may hold personal data."
          ],
          "careful": "Photos on a personal phone end up in cloud backups, WhatsApp media and shared albums, far beyond your control.",
          "picture": {
            "on": "phone",
            "alt": "Chioma’s phone gallery with a photo of a customer’s ID next to family photos, synced to the cloud",
            "body": [
              {
                "is": "head",
                "title": "Gallery",
                "tag": {
                  "text": "Backed up to cloud",
                  "tone": "amber"
                }
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "",
                  ""
                ],
                "rows": [
                  [
                    "Birthday",
                    {
                      "text": "Customer ID card",
                      "red": true,
                      "mark": 1
                    },
                    "Beach"
                  ],
                  [
                    "Church",
                    "Family",
                    "Market"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Delete it. Use the company system.",
                "tone": "red",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Careful what you say aloud",
          "points": [
            "Don’t read out account numbers, balances or medical details where others can hear.",
            "On the phone in a busy space, **confirm details without saying them in full**: “Is that the number ending 7730?”",
            "Gossip about a customer’s or colleague’s private life is a data leak too."
          ],
          "picture": {
            "on": "scene",
            "alt": "On the phone in a busy shop, Chioma checks the customer’s number by asking about the last four digits instead of reading it out",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Out loud",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Chioma",
                            "text": "Your number is 0805 211 7730 and you owe ₦84,000?"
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
                    "title": "Discreet",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Chioma",
                            "text": "Is that the number ending 7730?"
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
        }
      ],
      "never": [
        "Leave a screen with personal data unlocked when you step away.",
        "Put papers with personal data in an ordinary bin.",
        "Keep customers’ ID photos on your personal phone."
      ],
      "trouble": [
        [
          "You find someone else’s payslip on the printer",
          "Don’t read it. Hand it to them sealed, or to HR."
        ],
        [
          "There’s no shredder",
          "Keep papers in a locked box until they can be shredded. Ask your manager for one."
        ],
        [
          "A customer photographs your screen",
          "Ask them to delete it and tell your supervisor. Turn the screen away."
        ]
      ],
      "remember": {
        "rule": "Lock it, collect it, shred it, hush it.",
        "turn": "Before you leave today, do the end-of-day check: printer, drawer, screen, shredding."
      },
      "rules": [
        "Shredding is {where|Where shredding happens|in the locked box by the back office, emptied on Fridays}."
      ],
      "questions": [
        {
          "ask": "You need to step away from the counter for two minutes. What do you do?",
          "options": [
            "Lock the screen",
            "Leave it on. You’ll be right back",
            "Ask the customer at the counter to keep an eye on it"
          ],
          "why": "Two minutes is plenty of time for someone to read or photograph a record.",
          "hint": "Who could see the screen while you’re gone?"
        },
        {
          "ask": "A customer’s old order forms are no longer needed. How do you dispose of them?",
          "options": [
            "Shred them",
            "Put them in the bin",
            "Use the back as scrap paper"
          ],
          "why": "Paper with personal data must be destroyed so nobody can read it.",
          "hint": "Who could read them in the bin or as scrap?"
        },
        {
          "ask": "On a busy shop floor, how do you confirm a caller’s phone number?",
          "options": [
            "Ask them to confirm the last four digits",
            "Read the full number back to them clearly",
            "Ask them to spell out their account number"
          ],
          "why": "It confirms it’s right without everyone nearby hearing their details.",
          "hint": "Who else is listening?"
        }
      ]
    },
    {
      "code": "DP-04",
      "title": "Sharing safely",
      "when": "Someone asks for information, or you need to send it",
      "aim": "Check who’s asking and why before sharing anyone’s details, share only what’s needed, and send it the safe way.",
      "facts": [
        [
          "Who",
          "Everyone who gets asked for information"
        ],
        [
          "Where",
          "Phone, counter, email, WhatsApp"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Three checks before you share"
        ]
      ],
      "slides": [
        {
          "title": "Three checks before you share",
          "points": [
            "**Who are they?** Check identity, not just a confident voice.",
            "**Are they entitled to it?** A husband, a friend or a “cousin” is not the customer.",
            "**What’s the least they need?** Share only that, by the safe route."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three checks before sharing anyone’s information: who they are, whether they’re entitled to it, and the least they need",
            "body": [
              {
                "is": "head",
                "title": "Before you share"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Who are they?",
                    "value": "Check, don’t assume",
                    "mark": 1
                  },
                  {
                    "text": "Are they entitled?",
                    "value": "The person, or someone allowed",
                    "mark": 2
                  },
                  {
                    "text": "Least they need?",
                    "value": "Only that, the safe way",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "“I’m calling for my wife”",
          "points": [
            "A caller says he’s Mrs Danladi’s husband and wants her order history and address. **He isn’t the customer.**",
            "Don’t confirm she’s a customer at all. Offer to pass a message to her, or ask her to call.",
            "Callers who push hard, or say it’s urgent, are often the ones to be most careful with."
          ],
          "careful": "Someone trying to find a person who’s left them, or who owes them money, may pretend to be family. Your care can keep someone safe.",
          "picture": {
            "on": "scene",
            "alt": "A caller claiming to be Mrs Danladi’s husband asks for her address. Chioma won’t confirm anything and offers to pass on a message.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "I’m Mrs Danladi’s husband. Give me the address on her order.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Chioma",
                    "text": "I can’t share any customer’s details, sir.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Chioma",
                    "text": "If she’s a customer, I can pass her a message to call you.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "This is urgent!"
                  },
                  {
                    "from": "us",
                    "who": "Chioma",
                    "text": "I understand. I still can’t share it.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Police, lawyers and “head office”",
          "points": [
            "Requests from **police, courts, lawyers or regulators** go to your manager or the data protection lead, in writing. **Don’t hand data over at the counter.**",
            "Requests by email from “head office” or a “director” asking for staff or customer lists: **check by calling a number you already know**.",
            "Real requests can wait an hour for the right person. Scams can’t."
          ],
          "picture": {
            "on": "phone",
            "alt": "An email that looks like it’s from the MD asking for a list of all customers and phone numbers urgently, from a gmail address",
            "body": [
              {
                "is": "head",
                "title": "Email"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "From: Mr Adebayo (adebayo.md.office@gmail.com)"
                  },
                  {
                    "from": "them",
                    "text": "Send me the full customer list with phone numbers in the next 30 minutes. Very urgent. Don’t discuss."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Gmail address, urgency, “don’t discuss”: call him on his known number.",
                "tone": "red",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Police or lawyers: to the manager, in writing.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Send it the safe way",
          "points": [
            "Use the **company email or system**, not your personal WhatsApp or Gmail.",
            "**Double-check the address** before you send. Autocomplete puts the wrong person in.",
            "Emailing many people? Use **Bcc**. Sending a file with lots of personal data? Ask about a password or a secure link."
          ],
          "picture": {
            "on": "paper",
            "alt": "Sending a customer list safely: company email, the address checked, Bcc for groups, and a password-protected file",
            "body": [
              {
                "is": "head",
                "title": "Sending personal data"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Company email, not personal WhatsApp",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Address checked, not autocompleted",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Groups in Bcc",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "file",
                "name": "Customer list Dec.xlsx",
                "text": "Password sent separately",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Confirm someone is a customer, or give their details, to a caller you can’t verify.",
        "Hand data to police or lawyers at the counter without your manager.",
        "Send personal data from a personal phone or email account."
      ],
      "trouble": [
        [
          "The caller says they are the customer",
          "Check something only the customer would know, as your company’s process says, before you discuss anything."
        ],
        [
          "A colleague from another branch asks for a customer’s details",
          "Share only if they need it for their work, through the company system."
        ],
        [
          "You sent data to the wrong person",
          "That’s a breach. Tell your manager straight away. Lesson DP-07 covers what happens next."
        ]
      ],
      "remember": {
        "rule": "Who, entitled, least needed, safe way.",
        "turn": "Agree with your team today what you check before discussing an account with a caller."
      },
      "rules": [
        "Before discussing an account by phone we check {check|What you check on the phone|the customer’s full name and the last order date}.",
        "Requests from police, courts or lawyers go to {who|Who handles official requests|the data protection lead}."
      ],
      "questions": [
        {
          "ask": "A caller says he’s a customer’s husband and wants her delivery address. What do you do?",
          "options": [
            "Share nothing, and offer to pass her a message",
            "Give him the address, since they’re married",
            "Ask him for her date of birth, then share it"
          ],
          "why": "He isn’t the customer, and even confirming she’s a customer can put someone at risk.",
          "hint": "Whose data is it?"
        },
        {
          "ask": "An urgent email from the MD’s Gmail asks for the full customer list. What’s right?",
          "options": [
            "Call the MD on a number you already know to check",
            "Send it, since the MD can see any data",
            "Reply to the email to ask if it’s really him"
          ],
          "why": "Urgency, a personal address and secrecy are signs of a scam. Check by another route.",
          "hint": "If it’s a scam, who answers a reply to the email?"
        },
        {
          "ask": "A police officer at the counter asks for a customer’s address. What do you do?",
          "options": [
            "Politely pass it to your manager or the data protection lead, in writing",
            "Give it, because police can always have it",
            "Refuse and ask them to leave"
          ],
          "why": "Official requests are real, but they must be checked and handled by the right person.",
          "hint": "Who should decide what is shared?"
        }
      ]
    },
    {
      "code": "DP-05",
      "title": "Passwords, phones and scams",
      "when": "Signing in, using phones, reading messages",
      "aim": "Keep accounts safe with strong, unshared passwords and codes, and spot the phishing messages and calls that try to trick you.",
      "facts": [
        [
          "Who",
          "Everyone with a work login"
        ],
        [
          "Where",
          "Email, systems, phones"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Five signs of a scam"
        ]
      ],
      "slides": [
        {
          "title": "Passwords and codes",
          "points": [
            "Use a **long passphrase**: three or four unrelated words, like “Mango-Bridge-Kettle-Rain”. Longer beats complicated.",
            "**A different password for each account.** One leak shouldn’t unlock everything.",
            "**Never share your login**, even with your manager. Ask IT to give them their own.",
            "**One-time codes (OTPs) are never shared.** No real bank, IT team or supplier will ask for one."
          ],
          "picture": {
            "on": "paper",
            "alt": "Weak passwords beside a long passphrase, and a reminder that one-time codes are never shared",
            "body": [
              {
                "is": "head",
                "title": "Passwords"
              },
              {
                "is": "table",
                "cols": [
                  "Weak",
                  "Strong"
                ],
                "rows": [
                  [
                    {
                      "text": "Chioma123",
                      "red": true
                    },
                    {
                      "text": "Mango-Bridge-Kettle-Rain",
                      "mark": 1
                    }
                  ],
                  [
                    {
                      "text": "Same for every account",
                      "red": true
                    },
                    {
                      "text": "Different each time",
                      "mark": 2
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Your login is yours alone.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "note",
                "text": "An OTP is never shared. Not with anyone.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Five signs of a scam message",
          "points": [
            "**Urgency or fear:** “Your account will be closed in 1 hour.”",
            "**A strange sender:** a Gmail address, a misspelt company name, an unknown number.",
            "**A link or attachment** you weren’t expecting.",
            "**A request for codes, passwords or money.** **Secrecy:** “Don’t tell anyone.”"
          ],
          "picture": {
            "on": "phone",
            "alt": "An SMS pretending to be from a bank, with the signs of a scam marked",
            "body": [
              {
                "is": "head",
                "title": "SMS from 0907 112 4459"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "BANK ALERT: Your acc0unt is restricted. Verify within 1 hour or it will be closed: bit.ly/acct-verify. Share the OTP sent to you. Do not disclose this message."
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Urgent: “within 1 hour”",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "A phone number, not your bank’s name; “acc0unt”",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "A short link",
                    "value": "",
                    "mark": 3
                  },
                  {
                    "text": "Asks for the OTP, and secrecy",
                    "value": "",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Calls that pretend to be IT or the bank",
          "points": [
            "A caller says they’re from **IT, the bank or a supplier**, and needs your password, a code, or remote access to “fix” something.",
            "**Hang up, and call back on a number you already know.** Real teams won’t mind.",
            "Never install apps or give remote access because a caller asked."
          ],
          "picture": {
            "on": "scene",
            "alt": "A caller says he’s from IT and needs Chioma’s password to fix her email. She hangs up and calls the IT desk on the known number.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Caller",
                    "text": "This is IT. Your email is broken. Give me your password and I’ll fix it.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Chioma",
                    "text": "I’ll call the IT desk back on the usual number.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "She calls the known number. IT never called her.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Never give a password over the phone.",
                "tone": "red",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Phones, and when one is lost",
          "points": [
            "Lock your phone with a PIN or fingerprint, and keep it updated.",
            "Only install apps from the official store.",
            "**Lost or stolen phone with work apps or chats?** Tell your manager or IT **the same hour**, so accounts can be locked."
          ],
          "careful": "If you clicked a link or gave a code, say so at once. It’s far easier to fix in minutes than in days.",
          "picture": {
            "on": "phone",
            "alt": "Chioma messages IT within the hour after losing her phone, and IT signs her out of her work accounts",
            "body": [
              {
                "is": "head",
                "title": "IT help"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "My phone was stolen at the bus stop 20 minutes ago. Work email and WhatsApp were on it."
                  },
                  {
                    "from": "them",
                    "text": "Thanks for telling us fast. We’ve signed you out of email and changed your password."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Reported in 20 minutes.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Share a password or one-time code with anyone.",
        "Click a link in an unexpected message asking you to “verify” or “unlock”.",
        "Give remote access to a caller you didn’t call."
      ],
      "trouble": [
        [
          "You clicked a suspicious link",
          "Tell IT or your manager straight away. Change your password if they say to."
        ],
        [
          "A colleague asks to borrow your login",
          "Say no kindly. Ask your manager to get them their own access."
        ],
        [
          "You can’t remember all your passwords",
          "Ask IT about a password manager. Don’t write them on a note by the screen."
        ]
      ],
      "remember": {
        "rule": "Long passphrase. Never share. Check, then click.",
        "turn": "Change one weak password today to a long passphrase of three or four words."
      },
      "rules": [
        "Suspicious messages are reported to {who|Who suspicious messages go to|it@ our company}.",
        "A lost work phone is reported to {lost|Who you tell about a lost phone|IT on 0803 000 0000} within an hour."
      ],
      "questions": [
        {
          "ask": "Which is the strongest password?",
          "options": [
            "Mango-Bridge-Kettle-Rain",
            "Chioma@123",
            "P@ssw0rd!"
          ],
          "why": "Length matters most. Four unrelated words are long and hard to guess.",
          "hint": "Which is longest, and not about you?"
        },
        {
          "ask": "A caller from “the bank” asks for the code you just received by SMS. What do you do?",
          "options": [
            "Never share it. Hang up and call the bank on its known number",
            "Share it, since they called you and know your name",
            "Share it only if they can tell you your balance"
          ],
          "why": "One-time codes are never shared. Anyone asking is trying to get into your account.",
          "hint": "Who should ever know your one-time code?"
        },
        {
          "ask": "You clicked a link in a strange message, then realised. What now?",
          "options": [
            "Tell IT or your manager straight away",
            "Delete the message and hope it was nothing",
            "Wait to see if anything goes wrong first"
          ],
          "why": "Minutes matter. IT can lock accounts and limit the damage if they know quickly.",
          "hint": "When is it easiest to fix?"
        }
      ]
    },
    {
      "code": "DP-06",
      "title": "People’s rights",
      "when": "Someone asks about their data",
      "aim": "Recognise when a customer or colleague is using their rights under the Act, and pass their request on the same day so it’s answered properly.",
      "facts": [
        [
          "Who",
          "Everyone who deals with customers or staff"
        ],
        [
          "Where",
          "Counter, phone, email, chat"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Spot the request, pass it on"
        ]
      ],
      "slides": [
        {
          "title": "The rights people have",
          "points": [
            "People have the right to **know what data you hold** about them and get a copy, to have it **corrected**, and in many cases **deleted**.",
            "They can **object** to some uses, like marketing, and **withdraw consent** they gave, at any time.",
            "These rights are in Part VI of the Act. They belong to customers and staff alike."
          ],
          "picture": {
            "on": "paper",
            "alt": "The rights people have over their data: to know and get a copy, to correct, to delete, to object and to withdraw consent",
            "body": [
              {
                "is": "head",
                "title": "People’s rights",
                "tag": {
                  "text": "NDPA Part VI",
                  "tone": "blue"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Know, and get a copy",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Correct it",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Delete it, in many cases",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Object, e.g. to marketing",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "Withdraw consent",
                    "value": "",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Spot the request",
          "points": [
            "People rarely say “I’m making a request under section 34”. They say **“What do you have on me?”**, **“Stop texting me”** or **“Delete my details.”**",
            "It can come at the counter, on the phone, by email, or in a chat.",
            "Any of these is a request. **Don’t ignore it, argue, or refuse it yourself.**"
          ],
          "picture": {
            "on": "phone",
            "alt": "Three customer messages that are each a rights request in plain words: what do you have, stop texting, delete my details",
            "body": [
              {
                "is": "head",
                "title": "Customer messages"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "What information do you people have about me?"
                  },
                  {
                    "from": "them",
                    "text": "Please stop sending me these promotions."
                  },
                  {
                    "from": "them",
                    "text": "I’ve closed my account. Delete my details."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Each one is a rights request.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Pass it on the same day",
          "points": [
            "Thank them, and say it’ll be dealt with. Note **who, how to reach them, and exactly what they asked.**",
            "Pass it to the **data protection lead or your manager the same day.** There are time limits for answering.",
            "Opt-outs from marketing can usually be done at once: **stop the messages today.**"
          ],
          "careful": "Don’t hand over a copy of someone’s data yourself unless that’s your job. Their identity must be checked first, or you could give it to the wrong person.",
          "picture": {
            "on": "paper",
            "alt": "Chioma’s note of a request passed to the data protection lead the same day: who, contact, what they asked and when",
            "body": [
              {
                "is": "head",
                "title": "Rights request",
                "tag": {
                  "text": "Passed on today",
                  "tone": "green"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Who",
                    "value": "Ibrahim Danladi",
                    "mark": 1
                  },
                  {
                    "label": "Contact",
                    "value": "0805 211 7730",
                    "mark": 1
                  },
                  {
                    "label": "Asked",
                    "value": "“Delete my details, I’ve closed my account”",
                    "mark": 1
                  },
                  {
                    "label": "Received",
                    "value": "14 Nov, 11:20 am, WhatsApp",
                    "mark": 2
                  },
                  {
                    "label": "Passed to",
                    "value": "Ifeoma, data protection lead, 11:35 am",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Marketing stopped today.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Ignore or argue with a request about someone’s data.",
        "Hand over a copy of someone’s data without checking who they are.",
        "Keep sending marketing after someone asks you to stop."
      ],
      "trouble": [
        [
          "They want everything deleted, but they owe money",
          "Pass it on anyway. Some records must be kept by law; the data protection lead will explain what can and can’t be deleted."
        ],
        [
          "A colleague asks for their own HR file",
          "That’s a request too. Pass it to HR."
        ],
        [
          "They’re angry about how their data was used",
          "Listen, apologise, note it, and pass it on the same day."
        ]
      ],
      "remember": {
        "rule": "Spot it, note it, pass it on today.",
        "turn": "Find out who in your company handles data requests, and how to reach them."
      },
      "rules": [
        "Data requests go to {who|Who handles data requests|the data protection lead, Ifeoma} the same day, by {how|How requests are passed on|email to dpo@ our company}."
      ],
      "questions": [
        {
          "ask": "A customer says “Stop sending me these promotions.” What is it?",
          "options": [
            "A request to object to marketing, to act on today",
            "A complaint to ignore if they’re still a customer",
            "Something to raise at the next team meeting"
          ],
          "why": "People can object to marketing at any time. Stop the messages and pass it on.",
          "hint": "Which right are they using?"
        },
        {
          "ask": "A caller asks for a copy of all the data you hold on him. What do you do?",
          "options": [
            "Note the request and pass it on the same day",
            "Email him his file straight away",
            "Tell him that information is confidential"
          ],
          "why": "It’s his right, but identity must be checked and it must be answered properly.",
          "hint": "What if the caller isn’t who he says?"
        }
      ]
    },
    {
      "code": "DP-07",
      "title": "When something goes wrong",
      "when": "Data is lost, stolen, sent wrongly or seen by the wrong person",
      "aim": "Recognise a data breach, report it inside the company at once, and know why speed matters: the company may have only 72 hours to tell the Commission.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Wherever data is"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Report it in the first hour"
        ]
      ],
      "before": [
        "You know who your data protection lead is (DP-01)."
      ],
      "beforeNote": {
        "title": "Mistakes happen",
        "text": "Hiding a breach is what turns a mistake into a disaster. Reporting quickly is what the company needs from you."
      },
      "slides": [
        {
          "title": "What a breach is",
          "points": [
            "A breach is when personal data is **lost, stolen, destroyed, changed, or seen by someone who shouldn’t see it**, by accident or on purpose.",
            "Examples: an email to the wrong customer, a stolen laptop, a list posted in the wrong group, a hacked account, files thrown away whole.",
            "It doesn’t have to be a hacker. Most breaches are everyday mistakes."
          ],
          "picture": {
            "on": "paper",
            "alt": "Everyday breaches: an invoice emailed to the wrong customer, a stolen laptop, a staff list in the wrong group, papers in the bin",
            "body": [
              {
                "is": "head",
                "title": "These are all breaches"
              },
              {
                "is": "table",
                "cols": [
                  "What happened",
                  "Breach?"
                ],
                "rows": [
                  [
                    "Invoice emailed to the wrong customer",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "red",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Laptop with customer files stolen",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "red",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Staff salary list posted in a group",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "red",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "Forms put in the bin whole",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "red",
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
          "title": "Report it in the first hour",
          "points": [
            "Tell your **manager and the data protection lead at once**, even if you’re not sure it’s a breach.",
            "Say: **what happened, when, what data, how many people, and what you’ve done so far.**",
            "Don’t try to investigate it yourself, and don’t delete evidence like the sent email."
          ],
          "picture": {
            "on": "phone",
            "alt": "Segun reports to the data protection lead within minutes: wrong email, what data, how many people, what he’s done",
            "body": [
              {
                "is": "head",
                "title": "Ifeoma, data protection lead"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "I’ve just emailed the December statement list to the wrong customer, at 2:10."
                  },
                  {
                    "from": "us",
                    "text": "It has 40 customers’ names, phones and balances. I’ve asked her to delete it."
                  },
                  {
                    "from": "them",
                    "text": "Thank you for telling me straight away. Call me now, please."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Reported at 2:15. Five minutes.",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "What, when, what data, how many, what’s done.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Why minutes matter",
          "points": [
            "If a breach is likely to put people at risk, the company must tell the **Nigeria Data Protection Commission within 72 hours** of becoming aware (section 40).",
            "If the risk to people is high, **they must be told too**, quickly, so they can protect themselves.",
            "The company can only do this if it hears about the breach first, **from you.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "The 72-hour clock after a breach: staff report in the first hour, the company assesses, then tells the Commission and, if needed, the people affected",
            "body": [
              {
                "is": "head",
                "title": "After a breach",
                "tag": {
                  "text": "72 hours",
                  "tone": "red"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "First hour",
                    "value": "You report it inside",
                    "mark": 3,
                    "strong": true
                  },
                  {
                    "text": "Same day",
                    "value": "Company checks the risk, contains it",
                    "mark": 1
                  },
                  {
                    "text": "Within 72 hours",
                    "value": "Tells the Commission, if there’s risk",
                    "mark": 1
                  },
                  {
                    "text": "Quickly",
                    "value": "Tells the people, if risk is high",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The cost of getting it wrong",
          "points": [
            "The Commission can fine companies up to **₦10 million or 2% of the previous year’s gross revenue, whichever is higher**, for the most significant companies, and **₦2 million or 2%** for others (section 48).",
            "The bigger cost is often **trust**: customers who leave, and staff who stop sharing.",
            "Hidden breaches are always worse when they come out. Reported ones can usually be contained."
          ],
          "tip": "Nobody is ever in trouble for reporting a breach quickly. The trouble starts when one is hidden.",
          "picture": {
            "on": "paper",
            "alt": "The penalties under the Act: the higher of ₦10 million or 2% of revenue for the most significant companies, ₦2 million or 2% for others",
            "body": [
              {
                "is": "head",
                "title": "Penalties",
                "tag": {
                  "text": "NDPA s.48",
                  "tone": "blue"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Company",
                  "Up to, whichever is higher"
                ],
                "rows": [
                  [
                    {
                      "text": "Of major importance",
                      "mark": 1
                    },
                    "₦10 million or 2% of revenue"
                  ],
                  [
                    {
                      "text": "Others",
                      "mark": 1
                    },
                    "₦2 million or 2% of revenue"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "And the cost in trust.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Hide a breach, or hope nobody notices.",
        "Delete the evidence, like the email you sent by mistake.",
        "Contact the people affected yourself before the company decides how."
      ],
      "trouble": [
        [
          "You’re not sure it’s really a breach",
          "Report it anyway. Let the data protection lead decide."
        ],
        [
          "It happened at the weekend",
          "Report it as soon as you know, using the out-of-hours contact. The 72 hours don’t pause."
        ],
        [
          "A colleague caused it and asked you not to tell",
          "You must still report it. Encourage them to report it with you."
        ]
      ],
      "remember": {
        "rule": "A breach is reported in the first hour.",
        "turn": "Save your data protection lead’s number in your phone today."
      },
      "rules": [
        "Breaches are reported to {who|Who breaches are reported to|Ifeoma, the data protection lead, on 0803 000 0000}, day or night."
      ],
      "questions": [
        {
          "ask": "You email a list of customers’ balances to the wrong customer. What do you do first?",
          "options": [
            "Tell your manager and the data protection lead at once",
            "Ask the customer to delete it, and leave it there",
            "Delete it from your sent folder so it’s gone"
          ],
          "why": "The company needs to know straight away to contain it and meet its 72-hour duty.",
          "hint": "Who needs to know to start the 72-hour clock?"
        },
        {
          "ask": "How long might the company have to tell the Commission about a breach?",
          "options": [
            "72 hours from becoming aware",
            "Two weeks",
            "Until the end of the month"
          ],
          "why": "Section 40 of the Act gives 72 hours where a breach is likely to put people at risk.",
          "hint": "It’s counted in hours."
        },
        {
          "ask": "You’re not sure whether a lost USB stick had personal data on it. What do you do?",
          "options": [
            "Report it anyway, and let the data protection lead decide",
            "Wait until you’re sure before saying anything",
            "Keep looking for it before telling anyone"
          ],
          "why": "Unsure is reason enough. Waiting uses up time the company may not have.",
          "hint": "What happens to the 72 hours while you wait?"
        }
      ]
    },
    {
      "code": "DP-08",
      "title": "Staff and HR records",
      "when": "You can see colleagues’ information",
      "aim": "Treat colleagues’ data with the same care as customers’: look only at what your role needs, keep pay and health private, and never share it.",
      "facts": [
        [
          "Who",
          "Managers, HR, finance, and everyone"
        ],
        [
          "Where",
          "HR system, payroll, files"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Look only at what your role needs"
        ]
      ],
      "slides": [
        {
          "title": "Colleagues’ data is personal data",
          "points": [
            "Staff records hold some of the most private data a company has: **salary, bank details, home address, health, disciplinary records.**",
            "It’s protected by the same Act, with the same rights, as customers’ data.",
            "Being a colleague, or a manager, doesn’t give you a right to see it."
          ],
          "picture": {
            "on": "paper",
            "alt": "A staff record with private fields: salary, bank account, home address, sick notes and a disciplinary record",
            "body": [
              {
                "is": "head",
                "title": "Staff record: Segun Ade",
                "tag": {
                  "text": "Private",
                  "tone": "red"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Salary",
                    "value": "₦380,000 a month",
                    "mark": 1
                  },
                  {
                    "label": "Bank",
                    "value": "GTBank ****2210",
                    "mark": 1
                  },
                  {
                    "label": "Home address",
                    "value": "22 Ojuelegba Rd",
                    "mark": 1
                  },
                  {
                    "label": "Sick notes",
                    "value": "2 this year",
                    "mark": 2
                  },
                  {
                    "label": "Disciplinary",
                    "value": "One warning, 2025",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Look only at what your role needs",
          "points": [
            "Systems may let you see more than you need. **Only open what your work requires.**",
            "A manager needs their team’s leave and goals; usually **not** their bank details or medical notes.",
            "Looking up a colleague’s salary or address out of curiosity is misuse, even if the system lets you."
          ],
          "careful": "Most HR systems record who looked at what. Curiosity leaves a trail.",
          "picture": {
            "on": "paper",
            "alt": "What a manager needs to see about their team, beside what they don’t",
            "body": [
              {
                "is": "head",
                "title": "A manager needs"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Usually yes",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Leave and absence",
                            "on": true
                          },
                          {
                            "text": "Goals and reviews",
                            "on": true
                          },
                          {
                            "text": "Work contact details",
                            "on": true
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Usually no",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Bank details",
                            "on": false
                          },
                          {
                            "text": "Medical notes",
                            "on": false
                          },
                          {
                            "text": "Home address",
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
                "text": "Every look is logged.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Pay and health stay private",
          "points": [
            "**Never share a colleague’s salary, bonus or deductions** with others. Payslips go only to the person.",
            "**Health information** goes only to those who must know, like HR, and only what they need: “unfit for lifting for two weeks”, not the diagnosis.",
            "If someone tells you about their health in confidence, don’t pass it on without their agreement, unless someone’s safety is at risk."
          ],
          "picture": {
            "on": "scene",
            "alt": "A colleague asks Ngozi in payroll what Segun earns. She doesn’t say.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Colleague",
                    "text": "Ngozi, how much does Segun earn? Just between us.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ngozi",
                    "text": "I can’t share anyone’s pay. I’d say the same about yours.",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Sick note to HR: “no lifting for two weeks”, not the diagnosis.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "When people leave, and when you move role",
          "points": [
            "When someone leaves, their records are kept only as long as the retention rules say, then deleted.",
            "When **you** change role, your access should change too. **Tell IT if you can still see things you no longer need.**",
            "Never take staff or customer data with you when you leave, on paper, phone or flash drive."
          ],
          "picture": {
            "on": "phone",
            "alt": "Segun moved from HR to sales and tells IT he can still see payroll, so his access is removed",
            "body": [
              {
                "is": "head",
                "title": "IT help"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "I moved from HR to Sales on Monday, but I can still see payroll in the system."
                  },
                  {
                    "from": "them",
                    "text": "Thanks for flagging. We’ve removed your HR access."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Moved role? Access should move too.",
                "tone": "green",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Look up a colleague’s pay, address or health out of curiosity.",
        "Share anyone’s salary, bonus or health details.",
        "Take staff or customer data with you when you leave."
      ],
      "trouble": [
        [
          "You can see more than you need",
          "Don’t open it. Tell IT or HR so your access can be put right."
        ],
        [
          "A colleague asks what someone else earns",
          "Say you can’t share anyone’s pay, including theirs."
        ],
        [
          "A manager asks for a team member’s medical details",
          "Share only what affects work, through HR: what they can and can’t do, for how long."
        ]
      ],
      "remember": {
        "rule": "Only what your role needs, never shared.",
        "turn": "Check what you can see in your HR or payroll system. Is any of it more than your job needs?"
      },
      "rules": [
        "Staff records are kept in {where|Where staff records are kept|Centa HR}, and only {who|Who can see full staff records|HR and the MD} can see them in full."
      ],
      "questions": [
        {
          "ask": "You’re a manager and the system shows your team’s bank details. Should you look?",
          "options": [
            "No. Only open what your work needs, and tell IT or HR",
            "Yes, since the system lets you",
            "Only to check they’re correct"
          ],
          "why": "Access isn’t permission. Look only at what your role requires.",
          "hint": "Does managing the team need their bank details?"
        },
        {
          "ask": "A colleague is off sick. Their manager asks HR what’s wrong. What should HR share?",
          "options": [
            "Only what affects work, like “no lifting for two weeks”",
            "The full diagnosis, so the manager understands",
            "Nothing at all, not even when they’re back"
          ],
          "why": "Health data is sensitive. Share only what the manager needs to plan the work.",
          "hint": "What does the manager need to know to plan?"
        }
      ]
    }
  ]
}$course$::jsonb, 11, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'data-protection'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'data-protection';

COMMIT;
