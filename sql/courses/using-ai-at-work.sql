-- Publishes Using AI at Work (using-ai-at-work), 8 lessons, as
-- number 25 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/using-ai-at-work.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('using-ai-at-work', $course${
  "slug": "using-ai-at-work",
  "title": "Using AI at Work",
  "category": "Workplace skills",
  "summary": "How to get real help from AI tools like ChatGPT, Claude, Gemini and Copilot, and stay out of trouble: what they’re good at, how to ask, what never to type in, how to check the answer, writing to customers, numbers and meetings, fairness, and simple rules for a team.",
  "audience": "Everyone who writes, plans or handles information at work",
  "suggestedRoles": [
    "admin",
    "office",
    "sales",
    "marketing",
    "customer service",
    "hr",
    "finance",
    "manager",
    "director"
  ],
  "colour": "teal",
  "addedOn": "2026-12-26",
  "sample": "AI-02",
  "lessons": [
    {
      "code": "AI-01",
      "title": "What it’s good at, and what it isn’t",
      "when": "Before you use an AI tool for work",
      "aim": "Understand what an AI assistant is really doing, so you know when to trust it and when not to.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Phone or computer"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Which jobs to give it"
        ]
      ],
      "slides": [
        {
          "title": "A fast helper who has read a lot",
          "points": [
            "Tools like **ChatGPT, Claude, Gemini, Copilot and Meta AI** have learned from huge amounts of writing.",
            "They answer by working out **what words are likely to come next.** That’s why they write so well.",
            "They **don’t know your company**, your customers or what happened this morning, unless you tell them."
          ],
          "picture": {
            "on": "scene",
            "alt": "Think of AI as a new assistant: quick and well read, but on their first day",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "New assistant",
                    "text": "I’ve read thousands of letters. I can write one in ten seconds.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Thabo",
                    "text": "Do you know why this customer is upset?"
                  },
                  {
                    "from": "them",
                    "who": "New assistant",
                    "text": "No. But I can write something that sounds likely.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Thabo",
                    "text": "Then let me tell you first.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Good jobs to give it",
          "points": [
            "**Start something:** a first draft of a letter, job advert, plan or training note.",
            "**Change something:** make it shorter, kinder, simpler, or a different language.",
            "**Think with you:** ideas, questions you haven’t asked, both sides of a choice.",
            "**Explain something:** a hard word, an Excel formula, a long document."
          ],
          "picture": {
            "on": "paper",
            "alt": "Four good jobs for AI: start, change, think and explain",
            "body": [
              {
                "is": "head",
                "title": "Give it these"
              },
              {
                "is": "table",
                "cols": [
                  "Job",
                  "Example"
                ],
                "rows": [
                  [
                    {
                      "text": "Start",
                      "mark": 1
                    },
                    "Draft an advert for a driver"
                  ],
                  [
                    {
                      "text": "Change",
                      "mark": 2
                    },
                    "Make this email half as long"
                  ],
                  [
                    {
                      "text": "Think",
                      "mark": 3
                    },
                    "10 ways to reduce late deliveries"
                  ],
                  [
                    {
                      "text": "Explain",
                      "mark": 4
                    },
                    "What does “net 30 days” mean?"
                  ]
                ],
                "widths": [
                  1,
                  3
                ]
              }
            ]
          }
        },
        {
          "title": "Jobs to keep",
          "points": [
            "**Facts that must be right:** laws, tax rates, doses, prices, names and dates. Check these at the source.",
            "**Decisions about people:** who to hire, warn, promote or let go.",
            "**Moments that need a person:** bad news, a real apology, someone in grief.",
            "It can help you **prepare** for all three. It shouldn’t do them for you."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three kinds of job a person keeps: must-be-right facts, decisions about people, and human moments",
            "body": [
              {
                "is": "head",
                "title": "Keep these"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "The new tax rate",
                    "value": "Check the tax office",
                    "mark": 1
                  },
                  {
                    "text": "Who gets the job",
                    "value": "People decide",
                    "mark": 2
                  },
                  {
                    "text": "Condolence message",
                    "value": "Yours, in your words",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Prepare with it. Decide without it.",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Treat an AI answer as a fact because it sounds sure of itself.",
        "Let it make a decision about a person.",
        "Hide that you’re using it from a manager who asks."
      ],
      "trouble": [
        [
          "You’re worried it will take your job",
          "It’s better at tasks than at jobs. People who know how to use it well are the ones teams rely on."
        ],
        [
          "You’ve tried it and the answer was useless",
          "It probably didn’t know enough. The next lesson shows how to ask."
        ],
        [
          "Data is expensive",
          "Text uses very little. Voice, pictures and video use far more, so save those for Wi-Fi."
        ]
      ],
      "remember": {
        "rule": "A quick helper on their first day.",
        "turn": "Name one thing you write every week that takes too long. That’s your first job for AI."
      },
      "questions": [
        {
          "ask": "How does an AI assistant come up with its answer?",
          "options": [
            "It works out which words are likely to come next",
            "It looks up the right answer in a list of facts",
            "A person types it very quickly"
          ],
          "why": "That’s why it sounds fluent even when it’s wrong. Likely isn’t the same as true.",
          "hint": "Why does it always write so smoothly?"
        },
        {
          "ask": "Which job suits it best?",
          "options": [
            "A first draft of a job advert",
            "Choosing which person to hire",
            "Telling you this year’s tax rate for certain"
          ],
          "why": "A draft is easy for you to check and change. Decisions and exact facts need a person and a source.",
          "hint": "Which one can you easily check and improve?"
        }
      ]
    },
    {
      "code": "AI-02",
      "title": "Ask well, and ask again",
      "when": "Every time you type a request",
      "aim": "Get useful answers by giving four things, then improving what comes back instead of starting over.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Any AI tool"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Task, facts, reader, shape"
        ]
      ],
      "slides": [
        {
          "title": "Four things to give it",
          "points": [
            "**The task:** what you want, in one line. “Write a message to customers.”",
            "**The facts:** what it can’t know. “We’re closed Friday for stocktaking, open again Saturday at 9.”",
            "**The reader:** who it’s for. “Regular customers, on WhatsApp.”",
            "**The shape:** how long and how it should sound. “Under 50 words, friendly, no slang.”"
          ],
          "picture": {
            "on": "phone",
            "alt": "A request with the task, the facts, the reader and the shape",
            "body": [
              {
                "is": "head",
                "title": "New chat"
              },
              {
                "is": "card",
                "title": "Your request",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Write a message to customers.",
                        "value": "Task",
                        "mark": 1
                      },
                      {
                        "text": "Closed Friday for stocktaking. Open Saturday at 9.",
                        "value": "Facts",
                        "mark": 2
                      },
                      {
                        "text": "Regular customers, on WhatsApp.",
                        "value": "Reader",
                        "mark": 3
                      },
                      {
                        "text": "Under 50 words, friendly.",
                        "value": "Shape",
                        "mark": 4
                      }
                    ]
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The difference it makes",
          "points": [
            "**“Write a letter about late payment”** gets a letter for nobody, about nothing.",
            "Add the facts and the reader, and you get something you can **nearly send.**",
            "Two more lines from you can save ten minutes of fixing."
          ],
          "picture": {
            "on": "paper",
            "alt": "A vague request and what it gives, beside a clear one and what it gives",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "“Write about late payment”",
                    "body": [
                      {
                        "is": "note",
                        "text": "Dear Sir/Madam, we write with regard to the above subject…",
                        "tone": "grey"
                      }
                    ],
                    "mark": 1,
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "With the four things",
                    "body": [
                      {
                        "is": "note",
                        "text": "Dear Mr. Otieno, thank you for your order in March. Invoice 204 for 86,000 was due on 30 April…",
                        "tone": "green"
                      }
                    ],
                    "mark": 2,
                    "way": "right"
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Extra typing",
                    "value": "2 lines",
                    "mark": 3
                  },
                  {
                    "label": "Fixing saved",
                    "value": "About 10 minutes",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Then talk to it",
          "points": [
            "The first answer is **a start.** Tell it what to change: “Shorter.” “Warmer.” “Take out the second paragraph.”",
            "Ask for **choices:** “Give me three versions.”",
            "Let it ask you: **“What else do you need to know to do this well?”**",
            "Start **a new chat** for a new subject, so old details don’t creep in."
          ],
          "picture": {
            "on": "phone",
            "alt": "A conversation that improves a draft step by step",
            "body": [
              {
                "is": "head",
                "title": "Late payment letter"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "Make it half as long, and kinder. He’s a good customer."
                  },
                  {
                    "from": "them",
                    "text": "Here’s a shorter version…"
                  },
                  {
                    "from": "us",
                    "text": "Good. Give me three first lines to choose from."
                  },
                  {
                    "from": "them",
                    "text": "1… 2… 3…"
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Said what to change",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Asked for choices",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "Asked what it needs",
                    "value": "",
                    "mark": 3
                  },
                  {
                    "text": "New subject, new chat",
                    "value": "",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Show it an example",
          "points": [
            "Paste something you like: **“Write it in the style of this one.”** It copies the length, tone and layout.",
            "Take out names and private details first. The next lesson says which.",
            "**Keep requests that worked** in a note on your phone, and use them again."
          ],
          "tip": "You don’t need perfect English. Write the way you speak, or use your own language, then ask for the answer in the one you need.",
          "picture": {
            "on": "paper",
            "alt": "A note with three saved requests that worked well",
            "body": [
              {
                "is": "head",
                "title": "My requests that work"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Weekly report",
                    "value": "“Turn my notes into 5 bullets…”",
                    "mark": 1
                  },
                  {
                    "text": "Reply to a complaint",
                    "value": "“Sorry, next step, 80 words…”",
                    "mark": 3
                  },
                  {
                    "text": "Job advert",
                    "value": "“Ask me 3 questions first…”",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Names and amounts taken out.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Give up after one bad answer. Say what’s wrong with it.",
        "Send the first draft without changing a word.",
        "Paste an example with customers’ names still in it."
      ],
      "trouble": [
        [
          "It’s too long and too grand",
          "Say: “Plain English. Short sentences. Under 80 words.”"
        ],
        [
          "It keeps getting one thing wrong",
          "Start a new chat and put the right fact in the first line."
        ],
        [
          "You don’t know what to ask",
          "Say what you’re trying to get done, and ask it to suggest three ways it could help."
        ]
      ],
      "remember": {
        "rule": "Task, facts, reader, shape.",
        "turn": "Take a message you have to write today. Give those four things to an AI tool and compare it with yours."
      },
      "questions": [
        {
          "ask": "Which request will get the most useful answer?",
          "options": [
            "“Write to regular customers on WhatsApp: closed Friday, open Saturday at 9. Friendly, under 50 words.”",
            "“Write a good message for my business.”",
            "“Closed Friday.”"
          ],
          "why": "It has the task, the facts, the reader and the shape. The others leave it guessing.",
          "hint": "Which one has all four things?"
        },
        {
          "ask": "The first draft is too formal. What’s the quickest fix?",
          "options": [
            "Tell it: “Make it warmer and shorter”",
            "Close it and write it all yourself",
            "Send it anyway"
          ],
          "why": "It improves in the conversation. One line from you can fix it.",
          "hint": "What do you do after the first answer?"
        },
        {
          "ask": "You’re starting work on something completely different. What should you do?",
          "options": [
            "Start a new chat",
            "Carry on in the same one",
            "Delete your account"
          ],
          "why": "Details from the last subject can creep into the next answer.",
          "hint": "What might it remember from the old one?"
        }
      ]
    },
    {
      "code": "AI-03",
      "title": "What never goes in",
      "when": "Before you paste or upload anything",
      "aim": "Keep people’s details and the company’s secrets out of AI tools, and still get the help you need.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Every AI tool, on every phone"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The notice-board test"
        ]
      ],
      "slides": [
        {
          "title": "Where does it go?",
          "points": [
            "What you type **leaves your phone** and goes to a company’s computers, often in another country.",
            "With many free tools, it may be **kept, read by people checking quality, or used to teach the AI**, unless you turn that off.",
            "A version **your company pays for** usually comes with better promises. Ask which tool you’re allowed to use."
          ],
          "picture": {
            "on": "paper",
            "alt": "What you type goes to another company’s computers, where it may be kept or used",
            "body": [
              {
                "is": "head",
                "title": "What happens to what you type"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "You paste a customer list",
                    "value": "Your phone"
                  },
                  {
                    "text": "It’s sent",
                    "value": "Computers abroad",
                    "mark": 1
                  },
                  {
                    "text": "It may be",
                    "value": "Kept, checked, learned from",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Free, personal account",
                    "body": [
                      {
                        "is": "note",
                        "text": "Fewer promises",
                        "tone": "amber"
                      }
                    ]
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Company account",
                    "body": [
                      {
                        "is": "note",
                        "text": "Better promises",
                        "tone": "green"
                      }
                    ],
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The notice-board test",
          "points": [
            "Would you pin it on **a notice board in the street?** If not, don’t paste it.",
            "**People:** names with phone numbers, ID numbers, health, pay, complaints, CVs.",
            "**The company:** passwords, bank details, contracts, prices not yet public, plans.",
            "**Other people’s secrets:** what a client told you in confidence."
          ],
          "picture": {
            "on": "paper",
            "alt": "What can go in and what can’t, using the notice-board test",
            "body": [
              {
                "is": "head",
                "title": "On a street notice board?",
                "tag": {
                  "text": "The test",
                  "tone": "blue"
                }
              },
              {
                "is": "table",
                "cols": [
                  "What you want to paste",
                  ""
                ],
                "rows": [
                  [
                    "A blank leave policy",
                    {
                      "tag": {
                        "text": "Fine",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "The staff salary list",
                    {
                      "tag": {
                        "text": "Never",
                        "tone": "red",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "A supplier’s contract",
                    {
                      "tag": {
                        "text": "Never",
                        "tone": "red",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    "A client’s private problem",
                    {
                      "tag": {
                        "text": "Never",
                        "tone": "red",
                        "mark": 4
                      }
                    }
                  ]
                ],
                "widths": [
                  3,
                  1
                ]
              }
            ]
          }
        },
        {
          "title": "Get the help anyway",
          "points": [
            "**Take the person out.** “A customer” instead of “Mrs. Achieng, 0722…”.",
            "**Change the numbers.** Ask for the formula with made-up figures, then use it on the real ones yourself.",
            "**Ask for the pattern:** “Write a warning letter with [NAME] and [DATE] for me to fill in.”"
          ],
          "picture": {
            "on": "paper",
            "alt": "The same request with private details, then with them taken out",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Too much",
                    "body": [
                      {
                        "is": "note",
                        "text": "Write to Grace Achieng, 0722 000 000, about her unpaid 86,000 and her illness…",
                        "tone": "red"
                      }
                    ],
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Same help",
                    "body": [
                      {
                        "is": "note",
                        "text": "Write to a customer whose payment is late because of illness. Leave [NAME] and [AMOUNT] for me.",
                        "tone": "green"
                      }
                    ],
                    "mark": 1,
                    "way": "right"
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Real salaries",
                    "value": "Stay in our sheet",
                    "mark": 2
                  },
                  {
                    "label": "To the AI",
                    "value": "100, 200, 300",
                    "mark": 2
                  },
                  {
                    "label": "Gaps",
                    "value": "[NAME], [DATE], [AMOUNT]",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Photos, voice and files too",
          "points": [
            "A **photo** of a form, a screen or a whiteboard has names in it. **Look at the edges.**",
            "A **voice recording** of a meeting has everyone’s words. Ask them first.",
            "A **whole spreadsheet** may have hidden columns and other tabs. Copy only what you need."
          ],
          "careful": "If you’ve already put in something you shouldn’t have, tell your data protection lead today. It counts as sharing it.",
          "picture": {
            "on": "phone",
            "alt": "Before uploading a photo and a spreadsheet: check the edges, hidden columns and other tabs",
            "body": [
              {
                "is": "head",
                "title": "Before you upload"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Photo: ID card in the corner, cropped",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Recording: everyone said yes",
                    "on": false,
                    "mark": 2
                  },
                  {
                    "text": "Sheet: only columns B and C copied",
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
        "Paste a list of customers or staff into an AI tool.",
        "Type in a password, PIN, code or bank detail.",
        "Use your personal account for company documents."
      ],
      "trouble": [
        [
          "You’ve already pasted something private",
          "Delete the chat, and tell your data protection lead the same day. They’ll decide what’s next."
        ],
        [
          "The company has no approved tool",
          "Ask your manager. Until there’s one, use only things that pass the notice-board test."
        ],
        [
          "Taking the names out is slow",
          "Use Find and Replace: “Achieng” to “[CUSTOMER]”. Then put it back at the end."
        ]
      ],
      "rules": [
        "We may use {tool|The AI tool your company allows|the company’s Copilot account} for work.",
        "Questions about what may go in go to {who|Who decides what may go in|the data protection lead}."
      ],
      "remember": {
        "rule": "Not on a notice board? Not in the AI.",
        "turn": "Open your AI tool’s settings and find whether it learns from your chats. Turn it off if you can."
      },
      "questions": [
        {
          "ask": "You want help with a formula for the staff salary list. What do you do?",
          "options": [
            "Ask with made-up figures, then use the formula on the real list yourself",
            "Upload the list, then delete the chat",
            "Upload it with the names in a different colour"
          ],
          "why": "The formula works the same on any numbers. The salaries never need to leave your sheet.",
          "hint": "Does it need the real numbers to help you?"
        },
        {
          "ask": "What’s the notice-board test?",
          "options": [
            "Would you pin it up in the street? If not, don’t paste it",
            "Is it short enough to read quickly?",
            "Has your manager seen it?"
          ],
          "why": "It’s a quick way to remember that what you type leaves your hands.",
          "hint": "Where would the notice board be?"
        },
        {
          "ask": "Which of these is safe to paste into a free AI tool?",
          "options": [
            "Your public opening hours, to make a poster",
            "A CV someone sent for a job",
            "A client’s contract, to summarise it"
          ],
          "why": "Opening hours are already public. A CV and a contract belong to other people.",
          "hint": "Which is already on your front door?"
        }
      ]
    },
    {
      "code": "AI-04",
      "title": "Check before you use it",
      "when": "Before an answer leaves your screen",
      "aim": "Know the mistakes AI makes, and check the few things that matter in two minutes.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Between the answer and the send button"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "What to check, every time"
        ]
      ],
      "slides": [
        {
          "title": "It can be wrong, and sound certain",
          "points": [
            "It can **make things up**: a law, a quote, a website, a study, a phone number. It isn’t lying. It’s guessing.",
            "It uses **the same confident voice** whether it’s right or wrong.",
            "Asking “Are you sure?” isn’t a check. It may **apologise and give you another guess.**"
          ],
          "picture": {
            "on": "phone",
            "alt": "An assistant gives a law section that doesn’t exist, then another when asked if it’s sure",
            "body": [
              {
                "is": "head",
                "title": "Assistant"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "How many days’ maternity leave does the law give?"
                  },
                  {
                    "from": "them",
                    "text": "Section 88(4) gives 105 days."
                  },
                  {
                    "from": "us",
                    "text": "Are you sure?"
                  },
                  {
                    "from": "them",
                    "text": "Apologies! It’s Section 61, 98 days."
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Neither was right",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Same confident voice",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "Asked again, guessed again",
                    "value": "",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "It knows less about here",
          "points": [
            "It has read far more about **America and Europe** than about Lusaka, Kano or Mombasa.",
            "So watch for the **wrong country’s law**, currency, holidays, school terms, phone format or prices.",
            "It may also be **out of date.** Always ask: which country, and as of when?"
          ],
          "picture": {
            "on": "paper",
            "alt": "An answer that uses American rules, corrected for the reader’s own country",
            "body": [
              {
                "is": "head",
                "title": "Spot the wrong country"
              },
              {
                "is": "table",
                "cols": [
                  "It said",
                  "Should be"
                ],
                "rows": [
                  [
                    {
                      "text": "“File your W-2 by April 15”",
                      "mark": 2,
                      "red": true
                    },
                    "Your own tax form and date"
                  ],
                  [
                    {
                      "text": "“Closed for Thanksgiving”",
                      "mark": 2,
                      "red": true
                    },
                    "Your public holidays"
                  ],
                  [
                    {
                      "text": "“The rate is 5%”",
                      "mark": 3,
                      "red": true
                    },
                    "This year’s rate, from the tax office"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Say your country and the year when you ask.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "The two-minute check",
          "points": [
            "Circle every **name, number, date, law, link and quote.** Check each at its source.",
            "Do the **sums yourself**, or in a spreadsheet.",
            "Read it as **the person who’ll receive it.** Is it true? Is it kind? Is it us?",
            "Anything you can’t check, **take it out.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "A draft with every name, number, date and link circled and checked",
            "body": [
              {
                "is": "head",
                "title": "Draft: notice to staff"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "“Public holiday on 1 October”: calendar checked",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "“Overtime is 1.5 times”: our handbook says so",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Total 412,000: added up in Excel",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Read aloud, as staff will hear it",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "“Studies show 73%…”: no source, taken out",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Your name is on it",
          "points": [
            "If it’s wrong, **“the AI wrote it” is no excuse.** You sent it.",
            "So **the more it matters, the more you check:** a caption, a quick look; a contract or a safety notice, a second person who knows.",
            "For **law, tax, health or safety**, use AI to understand the question, and a professional for the answer."
          ],
          "picture": {
            "on": "paper",
            "alt": "How much to check depends on what goes wrong if it’s wrong",
            "body": [
              {
                "is": "head",
                "title": "How much checking?"
              },
              {
                "is": "table",
                "cols": [
                  "What it’s for",
                  "Check"
                ],
                "rows": [
                  [
                    "Ideas for a team lunch",
                    {
                      "tag": {
                        "text": "A glance",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Price list for customers",
                      "mark": 1
                    },
                    {
                      "tag": {
                        "text": "Every line",
                        "tone": "amber"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Safety notice, contract",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Second person",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Legal or medical question",
                      "mark": 3
                    },
                    {
                      "tag": {
                        "text": "A professional",
                        "tone": "red"
                      }
                    }
                  ]
                ],
                "widths": [
                  3,
                  2
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Quote a law, rate or statistic from AI without finding the source yourself.",
        "Use “Are you sure?” as your only check.",
        "Send out a link you haven’t opened."
      ],
      "trouble": [
        [
          "It gave a source, but the link is dead",
          "It may have made it up. Search for the title yourself. If you can’t find it, don’t use it."
        ],
        [
          "There’s no time to check",
          "Then cut it down to what you know is true, and send that."
        ],
        [
          "You already sent something wrong",
          "Correct it quickly and plainly: “The date in my last message was wrong. It’s 3 October.”"
        ]
      ],
      "remember": {
        "rule": "Check every name, number, date, law, link.",
        "turn": "Ask an AI tool three things about your own town or trade. Count how many it gets right."
      },
      "questions": [
        {
          "ask": "An AI tool gives you a law section, with total confidence. What does the confidence tell you?",
          "options": [
            "Nothing. It sounds the same when it’s wrong",
            "It must have looked it up",
            "It’s right, but may be old"
          ],
          "why": "It writes likely words in a confident voice, whether they’re true or not.",
          "hint": "Does its voice change when it guesses?"
        },
        {
          "ask": "What’s the best check on a tax rate it gives you?",
          "options": [
            "The tax office’s own website",
            "Asking the AI again",
            "Asking a different AI"
          ],
          "why": "Go to the source. Two tools can share the same old or wrong fact.",
          "hint": "Who sets the rate?"
        },
        {
          "ask": "There’s a statistic in your draft that you can’t find anywhere. What do you do?",
          "options": [
            "Take it out",
            "Leave it, since it sounds right",
            "Write “according to research” in front of it"
          ],
          "why": "If it can’t be found, it may not exist, and your name is on the document.",
          "hint": "Whose name is on it?"
        }
      ]
    },
    {
      "code": "AI-05",
      "title": "Writing to customers and colleagues",
      "when": "Emails, WhatsApp replies, adverts and translations",
      "aim": "Use AI to write faster and clearer, and still sound like a person from your company.",
      "facts": [
        [
          "Who",
          "Anyone who writes to people"
        ],
        [
          "Where",
          "Email, chat, social media"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Draft, trim, make it yours"
        ]
      ],
      "slides": [
        {
          "title": "Draft, trim, make it yours",
          "points": [
            "**Draft** with AI. Give it the four things: task, facts, reader, shape.",
            "**Trim.** Cut the long greeting, the repeated ending and the grand words.",
            "**Make it yours:** add one line only you could write, like their order, their name, your last chat."
          ],
          "picture": {
            "on": "phone",
            "alt": "An AI draft, then the same reply trimmed and made personal",
            "body": [
              {
                "is": "head",
                "title": "Reply to Mr. Phiri"
              },
              {
                "is": "card",
                "title": "Draft",
                "body": [
                  {
                    "is": "note",
                    "text": "I hope this message finds you well. I am writing to inform you that your esteemed order…",
                    "tone": "grey",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "card",
                "title": "Sent",
                "body": [
                  {
                    "is": "note",
                    "text": "Morning Mr. Phiri! Your 12 chairs leave Lusaka at 10 and reach you by 4. The blue ones, as you asked.",
                    "tone": "green",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Words",
                    "value": "61, now 21",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Signs nobody read it",
          "points": [
            "**“I hope this message finds you well”**, “esteemed”, “delve”, “in today’s fast-paced world”.",
            "Square brackets left in: **“Dear [Customer Name]”.**",
            "Promises you never made: **“Our 24-hour support team”**, “a full refund guaranteed”."
          ],
          "careful": "A promise in a message to a customer is your company’s promise, whoever wrote it. Read for promises first.",
          "picture": {
            "on": "paper",
            "alt": "A message with the giveaway signs marked: stock phrases, leftover brackets and a promise nobody made",
            "body": [
              {
                "is": "head",
                "title": "Don’t send this"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "“I hope this finds you well…”",
                    "value": "Stock phrase",
                    "mark": 1
                  },
                  {
                    "text": "“Dear [Customer Name]”",
                    "value": "Bracket left in",
                    "mark": 2
                  },
                  {
                    "text": "“…with our 24-hour support”",
                    "value": "We close at 6",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Hard messages",
          "points": [
            "Tell it **how you want them to feel**: “They should feel heard, not blamed.”",
            "Ask it to **read your own draft**: “How might an upset customer take this?”",
            "For **bad news, an apology or condolences**, use it for ideas only. Then write your own, or call."
          ],
          "picture": {
            "on": "phone",
            "alt": "Farida asks AI how an upset customer might read their reply, then changes one line",
            "body": [
              {
                "is": "head",
                "title": "Check my reply"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "How might an upset customer take this? “As stated in our policy…”"
                  },
                  {
                    "from": "them",
                    "text": "It may sound cold. Start with what went wrong for them."
                  },
                  {
                    "from": "note",
                    "text": "Farida rewrites the first line, then calls the customer."
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Feeling: heard, not blamed",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Asked how it reads",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "Then picked up the phone",
                    "value": "",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Other languages",
          "points": [
            "It’s strong in **English, French, Portuguese and Arabic**, good in **Swahili**, and weaker in many of our other languages.",
            "It can miss **respect and tone**: the right way to address an elder, a joke, a proverb.",
            "For anything that matters, **ask someone who speaks it** to read it before it goes out."
          ],
          "tip": "Quick check: ask it to translate its own answer back into your language. If the meaning moved, the translation is off.",
          "picture": {
            "on": "paper",
            "alt": "A translated notice read by a native speaker, who corrects the greeting",
            "body": [
              {
                "is": "head",
                "title": "Notice in Yoruba"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Translated by",
                    "value": "AI"
                  },
                  {
                    "label": "Read by",
                    "value": "Bukola, who speaks it",
                    "mark": 3
                  },
                  {
                    "label": "Changed",
                    "value": "Greeting, to show respect to elders",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Language",
                  "How far to trust it"
                ],
                "rows": [
                  [
                    "English, French",
                    {
                      "tag": {
                        "text": "High",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Swahili",
                    {
                      "tag": {
                        "text": "Good",
                        "tone": "blue",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Many others",
                    {
                      "tag": {
                        "text": "Ask a speaker",
                        "tone": "amber",
                        "mark": 1
                      }
                    }
                  ]
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Send an AI draft you haven’t read to the end.",
        "Let it promise something your company doesn’t offer.",
        "Post a translation nobody who speaks the language has read."
      ],
      "trouble": [
        [
          "Everything you send now sounds the same",
          "Give it two of your own old messages as examples, and tell it to copy how you write."
        ],
        [
          "A customer asks “Is this a robot?”",
          "Tell the truth: “I had help drafting it, but it’s me, Farida. How can I help?”"
        ],
        [
          "A colleague sends you pages of AI text",
          "Ask for the three points that matter. Long isn’t the same as clear."
        ]
      ],
      "remember": {
        "rule": "Draft, trim, make it yours.",
        "turn": "Take your last long email. Ask AI to halve it, then add back the one line only you could write."
      },
      "questions": [
        {
          "ask": "What should you look for first in a draft to a customer?",
          "options": [
            "Promises your company hasn’t made",
            "Long words",
            "The date format"
          ],
          "why": "A promise binds the company, whoever wrote it. Style can wait.",
          "hint": "What could cost the company money?"
        },
        {
          "ask": "A customer’s mother has died, and you want to write to them. How should AI help?",
          "options": [
            "For ideas only. The words should be yours",
            "It should write it all, since it writes better",
            "Not at all, because AI can’t write about sad things"
          ],
          "why": "People can feel the difference, and this is a moment for a person.",
          "hint": "Which moments need a person?"
        },
        {
          "ask": "You need a notice in a language you don’t speak. What’s the safest way?",
          "options": [
            "Translate it with AI, then have a speaker read it",
            "Translate it twice with AI",
            "Post it with a note saying it may be wrong"
          ],
          "why": "A speaker hears the tone and respect that a tool can miss.",
          "hint": "Who can tell if it sounds rude?"
        }
      ]
    },
    {
      "code": "AI-06",
      "title": "Numbers, notes and meetings",
      "when": "Spreadsheets, long documents and minutes",
      "aim": "Let AI speed up formulas, summaries and meeting notes, and catch the mistakes it makes with each.",
      "facts": [
        [
          "Who",
          "Office, finance, managers"
        ],
        [
          "Where",
          "Excel, documents, meetings"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The known-answer test"
        ]
      ],
      "slides": [
        {
          "title": "Ask for the formula, not the answer",
          "points": [
            "It can slip on **sums**, especially long lists. So don’t ask for the total.",
            "Ask: **“What Excel formula adds column C only where column B says Paid?”** Then let Excel do the sum.",
            "Test it on **three rows where you already know the answer.** Right on three? Use it on the rest."
          ],
          "picture": {
            "on": "paper",
            "alt": "A formula tested on three rows with a known answer before it’s used on the whole list",
            "body": [
              {
                "is": "head",
                "title": "=SUMIF(B:B,\"Paid\",C:C)"
              },
              {
                "is": "table",
                "cols": [
                  "A",
                  "B",
                  "C"
                ],
                "rows": [
                  [
                    "Kofi",
                    "Paid",
                    "200"
                  ],
                  [
                    "Ama",
                    "Owing",
                    "500"
                  ],
                  [
                    "Yaw",
                    "Paid",
                    "300"
                  ]
                ],
                "widths": [
                  1,
                  1,
                  1
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "It gave a formula, not a total",
                    "value": "Good",
                    "mark": 2
                  },
                  {
                    "label": "I expect",
                    "value": "500",
                    "mark": 3
                  },
                  {
                    "label": "Excel says",
                    "value": "500",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Don’t trust it to add a long list itself.",
                "tone": "amber",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Long documents",
          "points": [
            "Ask for **what you need**: “List every date and amount I must act on”, not just “Summarise this.”",
            "Ask **where it says so**: “Give the page and the exact words.” Then look.",
            "Summaries **drop the exceptions**: “unless”, “except”, “subject to”. Read those parts yourself."
          ],
          "picture": {
            "on": "paper",
            "alt": "A summary that missed an exception in the lease, found by reading the page",
            "body": [
              {
                "is": "head",
                "title": "Shop lease, 14 pages"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Rent due",
                    "value": "1st of each month",
                    "mark": 1,
                    "small": "Page 3"
                  },
                  {
                    "text": "Notice to leave",
                    "value": "3 months",
                    "mark": 2,
                    "small": "Page 9: “three calendar months”"
                  },
                  {
                    "text": "Missed by the summary",
                    "value": "“…except in the first year”",
                    "mark": 3,
                    "small": "Page 9, next line"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Meetings",
          "points": [
            "**Ask first:** “Is everyone happy for me to record this for notes?” If one person says no, take notes by hand.",
            "**Not for sensitive meetings:** discipline, health, pay, or anything confidential.",
            "Check **names, figures and who agreed to do what.** It mixes up voices and accents."
          ],
          "picture": {
            "on": "scene",
            "alt": "Lerato asks everyone before recording, and corrects the notes afterwards",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Lerato",
                    "text": "Is everyone okay if I record this, just for the notes?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Everyone",
                    "text": "Yes."
                  },
                  {
                    "from": "note",
                    "text": "Afterwards, Lerato checks the actions.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "The notes said",
                  "Really"
                ],
                "rows": [
                  [
                    {
                      "text": "Sipho to call the bank",
                      "mark": 3
                    },
                    "It was Simphiwe"
                  ],
                  [
                    {
                      "text": "50 units",
                      "mark": 3
                    },
                    "15 units"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Staff hearing on Thursday: no recording.",
                "tone": "red",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Report a total that AI added up and nobody checked.",
        "Record a meeting without asking everyone in it.",
        "Sign a contract because the summary sounded fine."
      ],
      "trouble": [
        [
          "The formula gives an error",
          "Paste the formula and the error message back, with no real data, and ask what’s wrong."
        ],
        [
          "The summary seems too neat",
          "Ask: “What did you leave out? What are the exceptions?” Then read those pages."
        ],
        [
          "Someone joins the call with a recording bot",
          "Ask whose it is, and whether everyone agreed. Remove it if not."
        ]
      ],
      "rules": [
        "Meetings may be recorded for notes only if {rule|When recording is allowed|everyone agrees at the start}, and recordings are deleted after {time|How long they’re kept|30 days}."
      ],
      "remember": {
        "rule": "Test it where you know the answer.",
        "turn": "Ask AI for one formula you’ve always done by hand. Test it on three rows you know."
      },
      "questions": [
        {
          "ask": "You need the total of 400 payments. What’s the best way to use AI?",
          "options": [
            "Ask for the formula, and let the spreadsheet add it up",
            "Paste all 400 and ask for the total",
            "Ask twice and use the average"
          ],
          "why": "Spreadsheets add perfectly. AI guesses words, and can slip on long sums.",
          "hint": "Which tool is built for adding?"
        },
        {
          "ask": "What do summaries most often lose?",
          "options": [
            "The exceptions, like “unless” and “except”",
            "The title",
            "The first paragraph"
          ],
          "why": "Exceptions look like small details. In a contract, they’re often what matters most.",
          "hint": "What did the lease summary miss?"
        },
        {
          "ask": "You’d like AI notes of a disciplinary meeting. What’s right?",
          "options": [
            "Don’t record it with AI. Take notes by hand",
            "Record it, but don’t tell anyone",
            "Record it, and delete it a year later"
          ],
          "why": "It’s private and serious. The person’s words shouldn’t go into an outside tool.",
          "hint": "Which meetings are never for recording?"
        }
      ]
    },
    {
      "code": "AI-07",
      "title": "Fair, honest and human",
      "when": "When AI touches people, pictures or credit",
      "aim": "Keep people in charge of decisions about people, be honest about where work came from, and respect faces and ownership.",
      "facts": [
        [
          "Who",
          "Everyone, managers and HR most of all"
        ],
        [
          "Where",
          "Hiring, reviews, marketing"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A person decides"
        ]
      ],
      "slides": [
        {
          "title": "It learned our unfairness too",
          "points": [
            "AI learned from people’s writing, so it can **repeat people’s bias**: about women, tribes, accents, age, schools or names.",
            "It can rank a good candidate low because **their CV looks different** from the ones it knows.",
            "It won’t tell you. **You have to look for it.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "Two equal CVs scored differently because of the school and the name",
            "body": [
              {
                "is": "head",
                "title": "AI scores for the same job"
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "Candidate A",
                  "Candidate B"
                ],
                "rows": [
                  [
                    "Experience",
                    "6 years",
                    "6 years"
                  ],
                  [
                    "School",
                    "Known abroad",
                    {
                      "text": "Local polytechnic",
                      "mark": 2
                    }
                  ],
                  [
                    "AI score",
                    "88",
                    {
                      "text": "61",
                      "mark": 1,
                      "red": true
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Same skills. Would you have noticed?",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "A person decides about a person",
          "points": [
            "Hiring, pay, reviews, warnings and dismissals are **decided by a named person** who can explain why.",
            "Many countries’ laws give people the **right not to be judged by a computer alone.**",
            "AI can **help you prepare**: better interview questions, a clearer letter, a fairer checklist."
          ],
          "picture": {
            "on": "paper",
            "alt": "What AI may do in hiring, and what a person must do",
            "body": [
              {
                "is": "head",
                "title": "Hiring a cashier"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "AI may help",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Draft the advert"
                          },
                          {
                            "text": "Suggest questions"
                          },
                          {
                            "text": "Tidy my notes"
                          }
                        ]
                      }
                    ],
                    "mark": 3
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "A person does",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Reads every CV"
                          },
                          {
                            "text": "Interviews"
                          },
                          {
                            "text": "Decides, and says why"
                          }
                        ]
                      }
                    ],
                    "mark": 1
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "“Why wasn’t I chosen?”",
                    "value": "Must have a human answer",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Be honest about it",
          "points": [
            "If someone asks whether you used AI, **say yes.**",
            "Say so **without being asked** when it matters: a report others rely on, an exam, a tender, a job application.",
            "It’s **not something to be ashamed of.** Hiding it is what breaks trust."
          ],
          "picture": {
            "on": "scene",
            "alt": "A manager asks how a report was written. Yusuf says what AI did and what they checked.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Manager",
                    "text": "This is good. Did you write it?"
                  },
                  {
                    "from": "us",
                    "who": "Yusuf",
                    "text": "AI helped with the first draft. The figures are mine, and I checked each one.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Manager",
                    "text": "Perfect. Put that at the bottom, so the board knows.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Honest beats impressive.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Pictures, faces and other people’s work",
          "points": [
            "**Never make a fake picture, voice or video of a real person**, not even as a joke in the staff group.",
            "Don’t show **made-up products or customers** as real. A picture of your cake must be your cake.",
            "Don’t copy another company’s **logo, characters or songs**, even if the tool will make them."
          ],
          "picture": {
            "on": "paper",
            "alt": "What’s fine and what’s not with AI pictures",
            "body": [
              {
                "is": "head",
                "title": "AI pictures"
              },
              {
                "is": "table",
                "cols": [
                  "Picture",
                  ""
                ],
                "rows": [
                  [
                    "Your colleague’s face on a dancer",
                    {
                      "tag": {
                        "text": "Never",
                        "tone": "red",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "A cake you don’t sell",
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "A cartoon star on your poster",
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    "A drawing of a shop for a safety poster",
                    {
                      "tag": {
                        "text": "Fine",
                        "tone": "green"
                      }
                    }
                  ]
                ],
                "widths": [
                  3,
                  1
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Reject a candidate because an AI tool scored them low.",
        "Make a picture, voice or video of a real person without their clear yes.",
        "Say you did something yourself when a tool did it."
      ],
      "trouble": [
        [
          "Your hiring tool ranks CVs automatically",
          "Ask HR how it scores, and read the ones it rejected as well. You may find your best person there."
        ],
        [
          "A fake video of a colleague is going round",
          "Don’t forward it. Tell HR or your manager. The course Respect at Work covers this."
        ],
        [
          "A student on placement did the whole report with AI",
          "Talk about what they learned. Ask them to explain it to you without the page."
        ]
      ],
      "rules": [
        "We say when AI was used in {where|Where your company wants it said|reports to clients and the board}."
      ],
      "remember": {
        "rule": "AI can help. A person decides.",
        "turn": "Think of a decision you make about people. Could you explain it to them, in your own words?"
      },
      "questions": [
        {
          "ask": "An AI tool gives a candidate a low score. What should happen?",
          "options": [
            "A person reads the CV and decides",
            "The candidate is rejected",
            "The tool is asked to score it again"
          ],
          "why": "Tools repeat bias they learned from. A named person must decide, and be able to say why.",
          "hint": "Who has to explain the decision?"
        },
        {
          "ask": "Your client asks if AI helped write the report. It did. What do you say?",
          "options": [
            "“Yes, with the first draft. I checked every figure.”",
            "“No.”",
            "“I can’t discuss how we work.”"
          ],
          "why": "Honest, and it shows what you added. Being found out later costs far more.",
          "hint": "What breaks trust?"
        },
        {
          "ask": "A colleague makes a funny fake video of the boss for the staff group. What’s right?",
          "options": [
            "Don’t share it, and tell them to take it down",
            "Share it only in the small group",
            "Share it with “AI-made” written on it"
          ],
          "why": "It’s someone’s face and voice, used without a yes. As a joke, it can still hurt and can still travel.",
          "hint": "Did the boss say yes?"
        }
      ]
    },
    {
      "code": "AI-08",
      "title": "Bring it to your team",
      "when": "Your team is starting to use AI, or already is",
      "aim": "Agree simple rules, start with one task, and see whether it really helps.",
      "facts": [
        [
          "Who",
          "Managers and team leads"
        ],
        [
          "Where",
          "Team meeting"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A one-page rule"
        ]
      ],
      "slides": [
        {
          "title": "They’re already using it",
          "points": [
            "Someone in your team uses AI today, probably on **their own phone and account.** Ask, without blame.",
            "If you ban it, **it goes quiet, not away.** Then nobody asks what’s safe.",
            "Rules on **one page** that people remember beat ten pages nobody opens."
          ],
          "picture": {
            "on": "scene",
            "alt": "Naledi asks the team who’s already using AI, and nobody gets in trouble for saying yes",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Naledi",
                    "text": "Who’s used ChatGPT or something like it for work? No trouble, I use it too.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Joseph",
                    "text": "Me, for replies to customers."
                  },
                  {
                    "from": "them",
                    "who": "Rita",
                    "text": "Me… I pasted the stock list once.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Naledi",
                    "text": "Thank you. That’s why we need one page of rules.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The one page",
          "points": [
            "**Which tool** we use, and which account.",
            "**What never goes in:** people’s details, passwords, contracts, unpublished prices.",
            "**What’s always checked**, and by whom: anything to customers, any figure, any law.",
            "**Who to ask**, and that owning up to a mistake is always safe."
          ],
          "picture": {
            "on": "paper",
            "alt": "A one-page team rule for using AI",
            "body": [
              {
                "is": "head",
                "title": "How we use AI",
                "tag": {
                  "text": "One page",
                  "tone": "green"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Tool",
                    "value": "Company Copilot account",
                    "mark": 1
                  },
                  {
                    "label": "Never in",
                    "value": "People, passwords, contracts, new prices",
                    "mark": 2
                  },
                  {
                    "label": "Always checked",
                    "value": "Customers, figures, laws",
                    "mark": 3
                  },
                  {
                    "label": "Ask",
                    "value": "Naledi. Mistakes are safe to report.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Start with one task",
          "points": [
            "Pick something **frequent, slow and low-risk**: weekly reports, product descriptions, replies to common questions.",
            "Time it **before and after**, for two weeks. Count the mistakes too.",
            "If it helps, **share the request that works** with everyone. If not, stop, and try another."
          ],
          "tip": "Decide together what the saved time is for: more visits to customers, or going home on time.",
          "picture": {
            "on": "paper",
            "alt": "Two weeks of testing: a weekly report takes 25 minutes instead of 90, with one mistake caught",
            "body": [
              {
                "is": "head",
                "title": "Test: weekly report"
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Before",
                    "value": "90 min",
                    "small": "each week",
                    "mark": 2
                  },
                  {
                    "label": "With AI",
                    "value": "25 min",
                    "small": "with checks",
                    "mark": 2
                  },
                  {
                    "label": "Mistakes",
                    "value": "1",
                    "small": "caught in check",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Picked because",
                    "value": "Weekly, slow, low risk",
                    "mark": 1
                  },
                  {
                    "text": "Request that works",
                    "value": "Pinned in the team chat",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Punish someone for admitting they pasted the wrong thing.",
        "Pay for ten tools before one task has worked.",
        "Expect twice the work because people now have AI."
      ],
      "trouble": [
        [
          "Some people refuse to try it",
          "Pair them with someone who likes it, on one small task of their own. Don’t force it."
        ],
        [
          "Work is faster, but worse",
          "Check the check. Someone’s skipping it. Go back to one task until the quality returns."
        ],
        [
          "The team trusts it too much",
          "Bring a wrong answer to the next meeting and ask everyone to find the mistake."
        ]
      ],
      "rules": [
        "Our AI rules are kept in {where|Where your AI rules are|the staff handbook}, and looked at again every {often|How often they’re reviewed|six months}."
      ],
      "remember": {
        "rule": "One tool, one page, one task first.",
        "turn": "Ask your team this week who already uses AI, and for what. Then just listen."
      },
      "questions": [
        {
          "ask": "Why not simply ban AI?",
          "options": [
            "People will use it quietly, and nobody will ask what’s safe",
            "It’s against the law to ban it",
            "It would slow the internet down"
          ],
          "why": "Clear rules make it safe to ask. A ban makes it safe only to hide.",
          "hint": "What do people do with a ban?"
        },
        {
          "ask": "Which task is best to start with?",
          "options": [
            "A weekly report that’s slow and low-risk",
            "Deciding pay rises",
            "Writing the company’s safety rules"
          ],
          "why": "It comes round often, so you learn quickly, and a mistake is easy to catch.",
          "hint": "Frequent, slow and…?"
        }
      ]
    }
  ]
}$course$::jsonb, 25, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'using-ai-at-work'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'using-ai-at-work';

COMMIT;
