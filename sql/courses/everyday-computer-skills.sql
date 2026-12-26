-- Publishes Everyday Computer Skills (everyday-computer-skills), 8 lessons, as
-- number 26 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/everyday-computer-skills.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('everyday-computer-skills', $course${
  "slug": "everyday-computer-skills",
  "title": "Everyday Computer Skills",
  "category": "Workplace skills",
  "summary": "The computer skills most offices expect and few people are taught: the shortcuts that save hours, finding any file in seconds, email without mistakes, tidy documents, and Excel from the first cell to formulas, filters and charts. It ends with how to fix common problems yourself.",
  "audience": "Anyone who uses a computer at work and learned by watching others",
  "suggestedRoles": [
    "admin",
    "receptionist",
    "office",
    "storekeeper",
    "sales",
    "accounts",
    "supervisor",
    "intern"
  ],
  "colour": "green",
  "addedOn": "2026-12-26",
  "sample": "CS-06",
  "lessons": [
    {
      "code": "CS-01",
      "title": "Move faster",
      "when": "Every day at the keyboard",
      "aim": "Learn the few keys that save the most time, move between windows easily, and undo almost any mistake.",
      "facts": [
        [
          "Who",
          "Everyone who uses a computer"
        ],
        [
          "Where",
          "Your desk"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Eight keys worth knowing"
        ]
      ],
      "slides": [
        {
          "title": "The keys you’ll use most",
          "points": [
            "**Ctrl + C** copies, **Ctrl + X** cuts, and **Ctrl + V** pastes.",
            "**Ctrl + Z** undoes the last thing you did. Press it again to go back further.",
            "**Ctrl + S** saves. **Ctrl + F** finds a word on the page.",
            "They work in **almost every program.** On a Mac, press **Cmd** instead of Ctrl."
          ],
          "tip": "Learn two this week. When they’re a habit, learn two more.",
          "picture": {
            "on": "paper",
            "alt": "Six shortcuts: copy, cut, paste, undo, save and find",
            "body": [
              {
                "is": "head",
                "title": "Six keys",
                "tag": {
                  "text": "Ctrl +",
                  "tone": "blue",
                  "mark": 4
                }
              },
              {
                "is": "table",
                "cols": [
                  "Press",
                  "It",
                  "Think of"
                ],
                "rows": [
                  [
                    {
                      "text": "C",
                      "mark": 1
                    },
                    "Copies",
                    "Copy"
                  ],
                  [
                    "X",
                    "Cuts",
                    "Scissors"
                  ],
                  [
                    "V",
                    "Pastes",
                    "Next to C"
                  ],
                  [
                    {
                      "text": "Z",
                      "mark": 2
                    },
                    "Undoes",
                    "Back to sleep"
                  ],
                  [
                    {
                      "text": "S",
                      "mark": 3
                    },
                    "Saves",
                    "Save"
                  ],
                  [
                    {
                      "text": "F",
                      "mark": 3
                    },
                    "Finds",
                    "Find"
                  ]
                ],
                "widths": [
                  1,
                  2,
                  2
                ]
              }
            ]
          }
        },
        {
          "title": "Choose text without fighting it",
          "points": [
            "**Double-click** a word to choose it. **Triple-click** for the whole paragraph.",
            "For a long piece: click at the start, hold **Shift**, click at the end.",
            "**Ctrl + A** chooses everything on the page.",
            "Pasted text looks strange? Use **Ctrl + Shift + V** in many programs, to paste only the words."
          ],
          "picture": {
            "on": "paper",
            "alt": "Four ways to choose text: double-click, triple-click, shift-click and Ctrl A",
            "body": [
              {
                "is": "head",
                "title": "Choosing text"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "A word",
                    "value": "Double-click",
                    "mark": 1
                  },
                  {
                    "text": "A paragraph",
                    "value": "Triple-click",
                    "mark": 1
                  },
                  {
                    "text": "From here to there",
                    "value": "Click, Shift + click",
                    "mark": 2
                  },
                  {
                    "text": "Everything",
                    "value": "Ctrl + A",
                    "mark": 3
                  },
                  {
                    "text": "Only the words",
                    "value": "Ctrl + Shift + V",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Move between windows",
          "points": [
            "**Alt + Tab** jumps to the last window. Keep holding Alt and press Tab to choose another.",
            "**Windows key + left or right arrow** puts two windows side by side. Good for copying from one to the other.",
            "**Windows key + L** locks the screen when you stand up.",
            "**Windows key + Shift + S** takes a picture of part of the screen."
          ],
          "picture": {
            "on": "paper",
            "alt": "A price list and an order form side by side on one screen",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Price list",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Rice 50 kg",
                            "value": "78,000"
                          },
                          {
                            "text": "Oil 25 l",
                            "value": "61,500"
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
                    "title": "Order form",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Rice 50 kg",
                            "value": "78,000"
                          },
                          {
                            "text": "Oil 25 l",
                            "value": "Typing…"
                          }
                        ]
                      }
                    ],
                    "mark": 2
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Jump between them",
                    "value": "Alt + Tab",
                    "mark": 1
                  },
                  {
                    "label": "Standing up",
                    "value": "Windows + L",
                    "mark": 3
                  },
                  {
                    "label": "Picture of the screen",
                    "value": "Windows + Shift + S",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Panic after a mistake. Press Ctrl + Z first.",
        "Walk away from an unlocked screen.",
        "Take a photo of the screen with your phone when a screenshot is clearer."
      ],
      "trouble": [
        [
          "Ctrl + V pastes the wrong thing",
          "The computer remembers only the last copy. Go back, copy again, then paste. On Windows, Windows key + V shows earlier copies."
        ],
        [
          "Everything is in CAPITALS",
          "Press Caps Lock once. It’s on the left of the keyboard."
        ],
        [
          "The keys type the wrong symbols",
          "The keyboard may be set to another language. Look for the letters near the clock, and choose yours."
        ]
      ],
      "remember": {
        "rule": "Made a mistake? Ctrl + Z.",
        "turn": "For the rest of today, don’t use the mouse to copy and paste. Only Ctrl + C and Ctrl + V."
      },
      "questions": [
        {
          "ask": "You just deleted a whole paragraph by accident. What do you press?",
          "options": [
            "Ctrl + Z",
            "Ctrl + X",
            "Ctrl + S"
          ],
          "why": "Ctrl + Z takes back the last thing you did. Saving now would keep the mistake.",
          "hint": "Which one goes back a step?"
        },
        {
          "ask": "You’re looking for one name in a forty-page document. What’s quickest?",
          "options": [
            "Ctrl + F, then type the name",
            "Scroll slowly from the top",
            "Print it and look"
          ],
          "why": "Find takes you straight to each place the name appears.",
          "hint": "F is for…"
        }
      ]
    },
    {
      "code": "CS-02",
      "title": "Find any file in seconds",
      "when": "Each time you save something",
      "aim": "Name files so anyone can find them, keep folders simple, and share one copy instead of ten.",
      "facts": [
        [
          "Who",
          "Everyone who saves files"
        ],
        [
          "Where",
          "Computer, shared drive, cloud"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Date, subject, version"
        ]
      ],
      "slides": [
        {
          "title": "A name that explains itself",
          "points": [
            "Start with the **date, year first**: 2026-06-14. Files then line up in order by themselves.",
            "Then **what it is**, in words others would search for: “Supplier invoice Bola Foods”.",
            "Add a **version** if it changes: v1, v2. **Never “final”, “final2”, “final real”.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "Badly named files beside well-named ones",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Which one?",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Document1"
                          },
                          {
                            "text": "final"
                          },
                          {
                            "text": "final2 REAL"
                          },
                          {
                            "text": "scan0043"
                          }
                        ]
                      }
                    ],
                    "mark": 3,
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Clear",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "2026-06-14 Invoice Bola Foods",
                            "mark": 1
                          },
                          {
                            "text": "2026-06-20 Price list v2",
                            "mark": 2
                          },
                          {
                            "text": "2026-06-30 Stock count Ikeja",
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
          "title": "Few folders, not many",
          "points": [
            "Build folders the way you’d **look for things**: by customer, by month, or by job. Choose one way.",
            "Go **no more than three deep.** Deeper than that, people get lost.",
            "**Empty Downloads and the desktop every Friday.** Move what matters, delete the rest."
          ],
          "picture": {
            "on": "paper",
            "alt": "A simple folder structure, three levels deep",
            "body": [
              {
                "is": "head",
                "title": "Shared drive"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Suppliers",
                    "value": "",
                    "strong": true,
                    "mark": 1
                  },
                  {
                    "text": "Suppliers › Bola Foods",
                    "value": ""
                  },
                  {
                    "text": "Suppliers › Bola Foods › 2026",
                    "value": "14 files",
                    "mark": 2
                  },
                  {
                    "text": "Suppliers › Kano Packaging",
                    "value": ""
                  },
                  {
                    "text": "Stock counts",
                    "value": "",
                    "strong": true
                  },
                  {
                    "text": "Staff rotas",
                    "value": "",
                    "strong": true
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Downloads",
                    "value": "Emptied on Friday",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Let the computer look",
          "points": [
            "Press the **Windows key and start typing** the file’s name. On a Mac, Cmd + Space.",
            "In File Explorer or your cloud drive, use the **search box** and one or two words you’re sure of.",
            "Can’t remember the name? Open **Recent**, or sort the folder by **Date modified.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "Searching for a file by two words, and sorting by date modified",
            "body": [
              {
                "is": "search",
                "text": "invoice bola",
                "mark": 2
              },
              {
                "is": "table",
                "cols": [
                  "Name",
                  "Date modified"
                ],
                "rows": [
                  [
                    {
                      "text": "2026-06-14 Invoice Bola Foods"
                    },
                    {
                      "text": "Today, 09:12",
                      "mark": 3
                    }
                  ],
                  [
                    "2026-05-11 Invoice Bola Foods",
                    "11 May"
                  ],
                  [
                    "2026-04-13 Invoice Bola Foods",
                    "13 April"
                  ]
                ],
                "widths": [
                  3,
                  2
                ]
              },
              {
                "is": "note",
                "text": "Or press the Windows key and just type.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Share one copy",
          "points": [
            "Emailing a file makes **a new copy for each person.** Soon there are five versions and nobody knows which is right.",
            "Save it on the **shared or cloud drive** (OneDrive, Google Drive) and send **a link.** Everyone opens the same one.",
            "Choose who can **view** and who can **edit.** Give editing only to people who need it.",
            "Avoid **“anyone with the link”** for anything private."
          ],
          "picture": {
            "on": "paper",
            "alt": "A share window: one person can edit, two can view, and it isn’t open to anyone with the link",
            "body": [
              {
                "is": "head",
                "title": "Share: Price list v2",
                "buttons": [
                  {
                    "text": "Copy link",
                    "main": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Person",
                  "Can"
                ],
                "rows": [
                  [
                    "Grace",
                    {
                      "tag": {
                        "text": "Edit",
                        "tone": "amber",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    "Samuel",
                    {
                      "tag": {
                        "text": "View",
                        "tone": "blue",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    "Sales team",
                    {
                      "tag": {
                        "text": "View",
                        "tone": "blue"
                      }
                    }
                  ]
                ],
                "widths": [
                  3,
                  1
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Anyone with the link",
                    "value": "Off",
                    "mark": 4
                  },
                  {
                    "label": "Copies sent by email",
                    "value": "None",
                    "mark": 1
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Name a file “final”.",
        "Keep the only copy of work files on your own desktop.",
        "Share a folder of staff or customer details with “anyone with the link”."
      ],
      "trouble": [
        [
          "Someone deleted a shared file",
          "Look in the Recycle Bin, or the cloud drive’s Trash. Files usually stay there for weeks."
        ],
        [
          "You saved over the good version",
          "In OneDrive or Google Drive, open Version history and bring the old one back."
        ],
        [
          "The file opens but you can’t change it",
          "It may be view-only, or came from an email. Save a copy first, or ask the owner for editing."
        ]
      ],
      "rules": [
        "We save files in {where|Where files are saved|the shared drive, under the customer’s name}, named {style|How files are named|date, subject, version}."
      ],
      "remember": {
        "rule": "Year first. Clear name. One copy.",
        "turn": "Rename the five files you use most: date, subject, version."
      },
      "questions": [
        {
          "ask": "Which file name will still make sense in a year?",
          "options": [
            "2026-06-30 Stock count Ikeja",
            "stock final2",
            "New document (3)"
          ],
          "why": "It says when, what and where, and lines up in order with the others.",
          "hint": "Which one tells you what’s inside?"
        },
        {
          "ask": "Five people need to work from the same price list. What’s best?",
          "options": [
            "Save it on the shared drive and send a link",
            "Email it to all five",
            "Print five copies"
          ],
          "why": "With a link, everyone sees the same file, and a change reaches all of them at once.",
          "hint": "How many price lists do you want?"
        },
        {
          "ask": "You saved your changes over last month’s report in the cloud drive. What now?",
          "options": [
            "Open Version history and bring back the old one",
            "Type it all again",
            "Turn the computer off without saving"
          ],
          "why": "Cloud drives keep earlier versions, so very little is ever truly lost.",
          "hint": "What do cloud drives remember?"
        }
      ]
    },
    {
      "code": "CS-03",
      "title": "Email without mistakes",
      "when": "Sending, replying and tidying up",
      "aim": "Send to the right people with the right attachment, protect other people’s addresses, and keep the inbox under control.",
      "facts": [
        [
          "Who",
          "Everyone with an email address"
        ],
        [
          "Where",
          "Outlook, Gmail or any other"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "To, Cc, Bcc, and a safe order"
        ]
      ],
      "slides": [
        {
          "title": "To, Cc and Bcc",
          "points": [
            "**To:** people who need to **do** something.",
            "**Cc:** people who should **know**, but don’t need to answer.",
            "**Bcc:** nobody else can see them. Use it when writing to **many customers at once**, so you don’t give away their addresses."
          ],
          "picture": {
            "on": "paper",
            "alt": "A message to forty customers with their addresses in Bcc",
            "body": [
              {
                "is": "head",
                "title": "New message"
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "To",
                    "value": "orders@ our company",
                    "mark": 1
                  },
                  {
                    "label": "Cc",
                    "value": "Grace (manager)",
                    "mark": 2
                  },
                  {
                    "label": "Bcc",
                    "value": "40 customers",
                    "mark": 3
                  },
                  {
                    "label": "Subject",
                    "value": "Closed on Friday 12 June for stocktaking"
                  }
                ]
              },
              {
                "is": "note",
                "text": "In To or Cc, all 40 would see each other’s addresses.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Fill it in backwards",
          "points": [
            "**1. Attach the file first**, before you write “please find attached”.",
            "**2. Write** the message and the subject.",
            "**3. Put the address in last.** Then it can’t go too early or half finished.",
            "**4. Look at the name again.** Email guesses, and there may be two people called Musa."
          ],
          "picture": {
            "on": "paper",
            "alt": "The safe order: attach, write, address, check the name",
            "body": [
              {
                "is": "head",
                "title": "Before Send"
              },
              {
                "is": "file",
                "name": "2026-06-14 Quote Lekki Schools.pdf",
                "text": "Opened it: right file, 2 pages",
                "mark": 1
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Message and subject written",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Address added last",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Musa Ibrahim, not Musa Idris",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Reply, Reply all, Forward",
          "points": [
            "**Reply** goes to the sender only. Use it most of the time.",
            "**Reply all** goes to everyone. Use it only when **everyone needs your answer.** “Thanks!” isn’t for forty people.",
            "**Forward** sends **the whole conversation below** too. Scroll down and read it before you send."
          ],
          "careful": "More private things leak through Forward than through hackers. The part you need to check is at the bottom.",
          "picture": {
            "on": "paper",
            "alt": "Forwarding an email with a private comment about the customer further down",
            "body": [
              {
                "is": "head",
                "title": "Fwd: Order for Friday"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "Hi Mrs. Kamau, here are the delivery details."
                  },
                  {
                    "from": "note",
                    "text": "Further down, from last Tuesday:"
                  },
                  {
                    "from": "them",
                    "text": "“She always complains, just give her a discount.”"
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Reply",
                    "mark": 1
                  },
                  {
                    "text": "Reply all",
                    "mark": 2
                  },
                  {
                    "text": "Forward",
                    "main": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Keep the inbox under control",
          "points": [
            "Open each email **once** and choose: **do it, date it, file it or delete it.**",
            "Use **search** instead of scrolling: type the person’s name and one word.",
            "Set times to read email, such as **9, 12 and 4.** In between, get on with the work.",
            "Sent it too soon? Many programs let you **undo for a few seconds.** Turn it on in Settings."
          ],
          "picture": {
            "on": "paper",
            "alt": "Four choices for each email: do, date, file or delete",
            "body": [
              {
                "is": "head",
                "title": "Inbox",
                "tag": {
                  "text": "6 new",
                  "tone": "blue"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Email",
                  "Choice"
                ],
                "rows": [
                  [
                    "Customer: which size?",
                    {
                      "tag": {
                        "text": "Do it",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Report due Thursday",
                    {
                      "tag": {
                        "text": "Date it",
                        "tone": "amber",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Signed contract",
                    {
                      "tag": {
                        "text": "File it",
                        "tone": "blue",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Special offer!",
                    {
                      "tag": {
                        "text": "Delete it",
                        "tone": "grey",
                        "mark": 1
                      }
                    }
                  ]
                ],
                "widths": [
                  3,
                  1
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Search",
                    "value": "grace invoice",
                    "mark": 2
                  },
                  {
                    "label": "Read email at",
                    "value": "9, 12 and 4",
                    "mark": 3
                  },
                  {
                    "label": "Undo send",
                    "value": "On, 30 seconds",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Put a list of customers in To or Cc.",
        "Forward an email without reading what’s underneath.",
        "Use Reply all to say thank you."
      ],
      "trouble": [
        [
          "You sent it to the wrong person",
          "If it has private details, tell your manager now: it’s a data matter. Otherwise, a short apology is enough."
        ],
        [
          "The file is too big to send",
          "Save it on the shared drive and send a link, or save it as a PDF to make it smaller."
        ],
        [
          "Your email went to their spam",
          "Call or message them to check. Avoid ALL CAPITALS and lots of links in the subject and message."
        ]
      ],
      "remember": {
        "rule": "Attach, write, then address.",
        "turn": "Turn on Undo send in your email settings, and set it as long as it goes."
      },
      "questions": [
        {
          "ask": "You’re writing to sixty customers at once. Where do their addresses go?",
          "options": [
            "Bcc",
            "To",
            "Cc"
          ],
          "why": "In Bcc, nobody sees anyone else’s address. In the others, you’ve shared sixty people’s details.",
          "hint": "Which one is hidden from the others?"
        },
        {
          "ask": "Why add the address last?",
          "options": [
            "So it can’t be sent before it’s finished",
            "So the subject looks better",
            "Because email works faster"
          ],
          "why": "Without an address, an accidental Send does nothing.",
          "hint": "What happens if you press Send with no address?"
        },
        {
          "ask": "What must you check before you press Forward?",
          "options": [
            "Everything underneath, down to the bottom",
            "The spelling of the subject",
            "The time it was sent"
          ],
          "why": "The whole conversation goes along with it, including things not meant for the new reader.",
          "hint": "What travels with a forwarded email?"
        }
      ]
    },
    {
      "code": "CS-04",
      "title": "Documents that look right",
      "when": "Letters, reports, notices and forms",
      "aim": "Make a tidy document in Word or Google Docs, work on it with others, and send it in a form that can’t shift.",
      "facts": [
        [
          "Who",
          "Anyone who writes documents"
        ],
        [
          "Where",
          "Word or Google Docs"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Styles, comments, PDF"
        ]
      ],
      "slides": [
        {
          "title": "Use the tools, not the space bar",
          "points": [
            "For a title, choose **Heading 1** from Styles, instead of making the words big and bold by hand.",
            "For a new page, press **Ctrl + Enter**, not Enter twenty times.",
            "To line things up, use a **table** or the align buttons. **Never a row of spaces**: it falls apart on the next computer."
          ],
          "picture": {
            "on": "paper",
            "alt": "A document laid out with spaces, beside one using styles and a table",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "By hand",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "P R I C E   L I S T"
                          },
                          {
                            "text": "Rice………….78,000"
                          },
                          {
                            "text": "Oil……61,500"
                          }
                        ]
                      }
                    ],
                    "mark": 3,
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "With the tools",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Price list",
                            "value": "Heading 1",
                            "strong": true,
                            "mark": 1
                          }
                        ]
                      },
                      {
                        "is": "table",
                        "cols": [
                          "Item",
                          "Price"
                        ],
                        "rows": [
                          [
                            "Rice",
                            "78,000"
                          ],
                          [
                            "Oil",
                            "61,500"
                          ]
                        ]
                      },
                      {
                        "is": "note",
                        "text": "New page: Ctrl + Enter",
                        "tone": "grey",
                        "mark": 2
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
          "title": "Easy to read",
          "points": [
            "**One font, two sizes**: one for headings, one for the text. 11 or 12 is right for most letters.",
            "Short paragraphs, with **space between them.** Use a list when there are three or more things.",
            "Look for the **red and blue lines** under words, then **read it aloud** once. Spell check won’t catch “form” for “from”."
          ],
          "picture": {
            "on": "paper",
            "alt": "A clear notice with a heading, short paragraphs and a list, after a spelling check",
            "body": [
              {
                "is": "head",
                "title": "Notice: new opening hours"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Font",
                    "value": "Calibri, 16 and 11",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "From Monday 1 June we open at 8:00."
                  },
                  {
                    "text": "Please bring:",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "• your staff card"
                  },
                  {
                    "text": "• your locker key"
                  }
                ]
              },
              {
                "is": "note",
                "text": "“Open form Monday”: read aloud, and caught.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Work on it together",
          "points": [
            "To suggest changes to someone’s document, turn on **Track changes** in Word, or **Suggesting** in Google Docs. They can accept or refuse each one.",
            "To ask or explain, add a **comment.** Don’t type questions into the text.",
            "Before it goes out, **accept or reject every change and delete the comments.** Customers can see them."
          ],
          "picture": {
            "on": "paper",
            "alt": "A letter with a suggested change and a comment, both cleared before it goes out",
            "body": [
              {
                "is": "head",
                "title": "Letter to Lekki Schools",
                "tag": {
                  "text": "Suggesting",
                  "tone": "green"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Delivery on Tuesday 9 June",
                    "value": "Was Monday",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "Samuel: do they know about the ramp?"
                  },
                  {
                    "from": "us",
                    "text": "Grace: yes, I called."
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Comments are beside the text, not in it",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "All changes accepted, comments deleted",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Send it as a PDF",
          "points": [
            "A Word file can **shift** on another computer or phone, and anyone can change it. **A PDF stays as you made it.**",
            "In Word: **File, Save as, PDF.** In Google Docs: **File, Download, PDF.**",
            "Open the PDF and **look at every page** before you send it.",
            "Send a Word file only when you **want** the other person to change it."
          ],
          "picture": {
            "on": "phone",
            "alt": "A quote opened as a PDF on a phone looks the same as on the computer",
            "body": [
              {
                "is": "head",
                "title": "Quote for Lekki Schools"
              },
              {
                "is": "file",
                "name": "2026-06-14 Quote Lekki Schools.pdf",
                "text": "2 pages, looks the same everywhere",
                "mark": 1
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "File, Save as, PDF",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Opened it and checked both pages",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Wants to change it?",
                    "value": "Then send Word",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Line things up with spaces or dots.",
        "Send a customer a document with tracked changes in it.",
        "Type over someone’s document without Track changes."
      ],
      "trouble": [
        [
          "The layout jumps when you add a picture",
          "Click the picture, choose Wrap text or Layout options, then “In line with text”."
        ],
        [
          "The computer went off and you hadn’t saved",
          "Open Word again: it often offers a recovered copy. Then turn on AutoSave, which works when the file is in OneDrive."
        ],
        [
          "The PDF is too big for WhatsApp or email",
          "Large photos are usually why. Compress the pictures in Word, then save the PDF again."
        ]
      ],
      "rules": [
        "Letters and quotes use {template|The template to start from|the company letterhead on the shared drive}."
      ],
      "remember": {
        "rule": "Styles, not spaces. PDF, not Word.",
        "turn": "Open a document you made by hand and give its titles Heading 1 and Heading 2."
      },
      "questions": [
        {
          "ask": "You want a price list with neat columns. What do you use?",
          "options": [
            "A table",
            "The space bar",
            "A row of dots"
          ],
          "why": "A table stays lined up on any screen or printer. Spaces and dots don’t.",
          "hint": "What still looks right on another computer?"
        },
        {
          "ask": "You’re sending a quote to a customer. Which form is best?",
          "options": [
            "A PDF",
            "A Word file",
            "A photo of the screen"
          ],
          "why": "A PDF looks the same everywhere and can’t be changed by accident.",
          "hint": "Which one stays as you made it?"
        },
        {
          "ask": "A colleague asks you to improve their report. How do you make your changes?",
          "options": [
            "With Track changes or Suggesting turned on",
            "By typing over it, to save time",
            "By writing a new report"
          ],
          "why": "They can see each change and decide, and nothing of theirs is lost.",
          "hint": "Whose report is it?"
        }
      ]
    },
    {
      "code": "CS-05",
      "title": "Excel: start with a tidy sheet",
      "when": "Lists of stock, sales, staff or payments",
      "aim": "Set up a spreadsheet that Excel can sort, filter and add up, and avoid the mess that makes it useless.",
      "facts": [
        [
          "Who",
          "Anyone who keeps a list"
        ],
        [
          "Where",
          "Excel or Google Sheets"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Four rules for a tidy sheet"
        ]
      ],
      "slides": [
        {
          "title": "Cells, rows and columns",
          "points": [
            "**Columns** go down and have letters. **Rows** go across and have numbers.",
            "Where they meet is a **cell**, named by both: **C4** is column C, row 4.",
            "**Enter** moves down, **Tab** moves right. **F2** lets you change a cell without starting again."
          ],
          "picture": {
            "on": "paper",
            "alt": "A small sheet with columns A to C and rows 1 to 4, and cell C4 pointed out",
            "body": [
              {
                "is": "head",
                "title": "Sales, June"
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "A",
                  "B",
                  "C"
                ],
                "rows": [
                  [
                    "1",
                    "Date",
                    "Item",
                    "Amount"
                  ],
                  [
                    "2",
                    "01/06",
                    "Rice",
                    "78,000"
                  ],
                  [
                    "3",
                    "01/06",
                    "Oil",
                    "61,500"
                  ],
                  [
                    {
                      "text": "4",
                      "mark": 1
                    },
                    "02/06",
                    "Rice",
                    {
                      "text": "156,000",
                      "mark": 2
                    }
                  ]
                ],
                "widths": [
                  1,
                  2,
                  2,
                  2
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Down",
                    "value": "Enter",
                    "mark": 3
                  },
                  {
                    "label": "Right",
                    "value": "Tab",
                    "mark": 3
                  },
                  {
                    "label": "Change a cell",
                    "value": "F2",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Four rules for a tidy sheet",
          "points": [
            "**One row for one thing:** one sale, one person, one item.",
            "**One column for one kind of fact**, with a heading at the top. Not “78,000 paid cash” in one cell.",
            "**No empty rows** and no merged cells in the middle. Excel thinks the list has ended.",
            "**Write things the same way each time.** “Lagos”, “lagos ” and “LAG” are three places to Excel."
          ],
          "picture": {
            "on": "paper",
            "alt": "A messy sheet with mixed cells beside a tidy one",
            "body": [
              {
                "is": "card",
                "title": "Messy",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Rice 78,000 paid cash",
                        "value": "Three facts, one cell"
                      },
                      {
                        "text": "(nothing)",
                        "value": "Empty row",
                        "mark": 3
                      },
                      {
                        "text": "oil, 61500 (Lagos)",
                        "value": "Typed another way"
                      }
                    ]
                  }
                ],
                "way": "wrong"
              },
              {
                "is": "card",
                "title": "Tidy",
                "body": [
                  {
                    "is": "table",
                    "cols": [
                      "Item",
                      "Amount",
                      "Paid",
                      "Shop"
                    ],
                    "rows": [
                      [
                        {
                          "text": "Rice",
                          "mark": 1
                        },
                        {
                          "text": "78,000",
                          "mark": 2
                        },
                        "Cash",
                        {
                          "text": "Lagos",
                          "mark": 4
                        }
                      ],
                      [
                        "Oil",
                        "61,500",
                        "Card",
                        "Lagos"
                      ]
                    ]
                  }
                ],
                "way": "right"
              }
            ]
          }
        }
      ],
      "never": [
        "Put two facts in one cell.",
        "Merge cells inside a list.",
        "Leave empty rows to make it look nicer."
      ],
      "trouble": [
        [
          "Excel won’t add up a column",
          "Some numbers may be stored as text. Look for small green corners, click one, then Convert to number."
        ],
        [
          "A long number shows as 2.35E+11",
          "Excel shortened it. Set the column to Text, then type it again. It matters for account numbers."
        ],
        [
          "You typed over a formula",
          "Ctrl + Z. If you’ve closed the file, copy the formula from the row above."
        ]
      ],
      "remember": {
        "rule": "One row, one thing. One cell, one fact.",
        "turn": "Take a messy list you use at work and give each fact its own column."
      },
      "questions": [
        {
          "ask": "Your sheet has a cell saying “61,500 card Lagos”. What’s the problem?",
          "options": [
            "Three facts in one cell, so Excel can’t add, sort or filter them",
            "It’s too long",
            "It needs a full stop"
          ],
          "why": "Amount, payment and shop each need their own column. Then Excel can do the work.",
          "hint": "How many facts are in that cell?"
        },
        {
          "ask": "You type 0803… and Excel shows 803…. How do you fix it?",
          "options": [
            "Set the column to Text, then type the numbers",
            "Type two zeros",
            "Make the column wider"
          ],
          "why": "Excel thinks it’s a number, and numbers don’t start with 0. As text, it stays as you typed it.",
          "hint": "Is a phone number really a number?"
        },
        {
          "ask": "A cell shows #####. What does it mean?",
          "options": [
            "The column is too narrow to show the number",
            "The number is wrong",
            "The file is damaged"
          ],
          "why": "Your number is safe. Drag the column wider and it appears.",
          "hint": "What would you do if words didn’t fit on a label?"
        }
      ]
    },
    {
      "code": "CS-06",
      "title": "Excel: formulas that do the work",
      "when": "Totals, percentages and checks",
      "aim": "Write the five formulas that cover most office work, copy them safely, and read the error when one breaks.",
      "facts": [
        [
          "Who",
          "Anyone who adds things up"
        ],
        [
          "Where",
          "Excel or Google Sheets"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "Five formulas"
        ]
      ],
      "slides": [
        {
          "title": "It starts with =",
          "points": [
            "Every formula starts with **=**. Without it, Excel sees only words.",
            "Point at **cells, not numbers**: **=B2*C2**, not =4*78000. When a price changes, the answer does too.",
            "The signs: **+** adds, **-** takes away, **/** divides, and a **star** multiplies. The star is Shift + 8 on most keyboards."
          ],
          "picture": {
            "on": "paper",
            "alt": "Quantity times price, using the cells instead of typing the numbers",
            "body": [
              {
                "is": "table",
                "cols": [
                  "",
                  "A",
                  "B",
                  "C",
                  "D"
                ],
                "rows": [
                  [
                    "1",
                    "Item",
                    "Qty",
                    "Price",
                    "Total"
                  ],
                  [
                    "2",
                    "Rice",
                    "4",
                    "78,000",
                    {
                      "text": "=B2*C2",
                      "mark": 1
                    }
                  ],
                  [
                    "3",
                    "Oil",
                    "2",
                    "61,500",
                    {
                      "text": "123,000",
                      "mark": 2
                    }
                  ]
                ],
                "widths": [
                  1,
                  2,
                  1,
                  2,
                  2
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Times",
                    "value": "*",
                    "mark": 3
                  },
                  {
                    "label": "Divide",
                    "value": "/",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Five that cover most work",
          "points": [
            "**=SUM(D2:D31)** adds everything from D2 to D31. The colon means “to”.",
            "**=AVERAGE(D2:D31)** gives the average. **=COUNT(D2:D31)** counts the numbers.",
            "**=IF(E2<10,\"Order\",\"OK\")** gives one answer or another.",
            "**=SUMIF(B:B,\"Kumasi\",D:D)** adds only the rows for Kumasi."
          ],
          "tip": "Quick total without a formula: choose the cells and look at the bottom of the window.",
          "picture": {
            "on": "paper",
            "alt": "Five formulas with what each one tells you",
            "body": [
              {
                "is": "head",
                "title": "Five formulas"
              },
              {
                "is": "table",
                "cols": [
                  "Formula",
                  "Tells you"
                ],
                "rows": [
                  [
                    {
                      "text": "=SUM(D2:D31)",
                      "mark": 1
                    },
                    "Total sales"
                  ],
                  [
                    {
                      "text": "=AVERAGE(D2:D31)",
                      "mark": 2
                    },
                    "Usual day"
                  ],
                  [
                    {
                      "text": "=COUNT(D2:D31)",
                      "mark": 2
                    },
                    "How many days"
                  ],
                  [
                    {
                      "text": "=IF(E2<10,\"Order\",\"OK\")",
                      "mark": 3
                    },
                    "What to reorder"
                  ],
                  [
                    {
                      "text": "=SUMIF(B:B,\"Kumasi\",D:D)",
                      "mark": 4
                    },
                    "One shop’s total"
                  ]
                ],
                "widths": [
                  3,
                  2
                ]
              }
            ]
          }
        },
        {
          "title": "Copy it down, and lock what mustn’t move",
          "points": [
            "Drag the corner and the formula **moves with each row**: B2 becomes B3, then B4.",
            "Sometimes one cell must **stay still**, like a delivery rate in F1. Write it **$F$1**, or press **F4** while typing it.",
            "So **=D2*$F$1** copied down becomes =D3*$F$1. The rate stays; the row moves."
          ],
          "picture": {
            "on": "paper",
            "alt": "A formula copied down, with the rate locked by dollar signs",
            "body": [
              {
                "is": "facts",
                "items": [
                  {
                    "label": "F1: delivery rate",
                    "value": "5%",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Order",
                  "Delivery"
                ],
                "rows": [
                  [
                    "312,000",
                    {
                      "text": "=D2*$F$1",
                      "mark": 1
                    }
                  ],
                  [
                    "123,000",
                    {
                      "text": "=D3*$F$1",
                      "mark": 3
                    }
                  ],
                  [
                    "90,000",
                    {
                      "text": "=D4*$F$1",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Percentages, and errors that talk",
          "points": [
            "**Share of a total:** part ÷ total. =D2/D32, then press the **%** button.",
            "**Change:** (new − old) ÷ old. From 200 to 250 is **25% up.**",
            "**#DIV/0!** divided by an empty cell. **#NAME?** a spelling mistake. **#REF!** a cell it needs was deleted.",
            "**#VALUE!** there’s a word where a number should be."
          ],
          "picture": {
            "on": "paper",
            "alt": "Two percentage sums, and what four Excel errors mean",
            "body": [
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Rice’s share",
                    "value": "=D2/D32, then %",
                    "mark": 1
                  },
                  {
                    "text": "200 to 250",
                    "value": "=(250-200)/200 = 25%",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Error",
                  "It’s saying"
                ],
                "rows": [
                  [
                    {
                      "text": "#DIV/0!",
                      "mark": 3
                    },
                    "I can’t divide by nothing"
                  ],
                  [
                    {
                      "text": "#NAME?",
                      "mark": 3
                    },
                    "I don’t know that word"
                  ],
                  [
                    {
                      "text": "#REF!",
                      "mark": 3
                    },
                    "You deleted my cell"
                  ],
                  [
                    {
                      "text": "#VALUE!",
                      "mark": 4
                    },
                    "That’s not a number"
                  ]
                ],
                "widths": [
                  1,
                  2
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Add it up on a calculator and type in the answer.",
        "Trust a new formula before you’ve tested it on two rows by hand.",
        "Type a rate or price inside the formula. Give it its own cell."
      ],
      "trouble": [
        [
          "The cell shows the formula, not the answer",
          "The cell is set to Text. Change it to General, click into it, and press Enter."
        ],
        [
          "The total misses the newest rows",
          "Look at the range. =SUM(D2:D31) doesn’t include row 32. A table (Ctrl + T) grows by itself."
        ],
        [
          "Copied formulas give 0 or strange answers",
          "Something needed locking. Add $ to the cell that should stay still, and copy again."
        ]
      ],
      "remember": {
        "rule": "Start with =. Point at cells. Test two rows.",
        "turn": "Find a total in one of your sheets that someone typed in. Replace it with =SUM."
      },
      "questions": [
        {
          "ask": "Which formula adds up everything from D2 to D31?",
          "options": [
            "=SUM(D2:D31)",
            "SUM D2 to D31",
            "=D2+D31"
          ],
          "why": "It starts with =, and the colon means “to”. The last one adds only two cells.",
          "hint": "What does every formula start with?"
        },
        {
          "ask": "Why write =B2*C2 rather than =4*78000?",
          "options": [
            "If the price changes, the answer changes too",
            "It’s shorter",
            "Excel can’t multiply numbers"
          ],
          "why": "Pointing at cells keeps the sheet right when something changes.",
          "hint": "What happens next week, when the price goes up?"
        },
        {
          "ask": "You copy a formula down and it stops using the rate in F1. What was missing?",
          "options": [
            "Dollar signs: $F$1",
            "A full stop at the end",
            "A second equals sign"
          ],
          "why": "The dollar signs lock the cell, so it stays F1 in every row.",
          "hint": "Which key locks a cell?"
        }
      ]
    },
    {
      "code": "CS-07",
      "title": "Excel: answers people can see",
      "when": "Someone asks “so what does it show?”",
      "aim": "Sort and filter to find the answer, make a chart that says one thing, and share a sheet others can use and print.",
      "facts": [
        [
          "Who",
          "Anyone who reports figures"
        ],
        [
          "Where",
          "Excel or Google Sheets"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "One question, one chart"
        ]
      ],
      "slides": [
        {
          "title": "Sort and filter",
          "points": [
            "**Sort** puts rows in order: biggest sale first, or oldest debt first.",
            "**Filter** hides what you don’t need: only Nakuru, only “Owing”.",
            "Click **any cell in the list**, then Data, Filter. Small arrows appear beside each heading.",
            "Always sort **the whole list**, never one column by itself, or names and amounts come apart."
          ],
          "picture": {
            "on": "paper",
            "alt": "Debts filtered to one shop and sorted with the largest first",
            "body": [
              {
                "is": "head",
                "title": "Who owes us?",
                "tag": {
                  "text": "Filter: Nakuru",
                  "tone": "blue",
                  "mark": 2
                }
              },
              {
                "is": "table",
                "cols": [
                  "Customer ▾",
                  "Shop ▾",
                  "Owes ▾"
                ],
                "rows": [
                  [
                    "Wambui Stores",
                    "Nakuru",
                    {
                      "text": "240,000",
                      "mark": 1
                    }
                  ],
                  [
                    "Rift Hotel",
                    "Nakuru",
                    "185,000"
                  ],
                  [
                    "Kiprono",
                    "Nakuru",
                    "12,000"
                  ]
                ],
                "widths": [
                  3,
                  2,
                  2
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Arrows",
                    "value": "Data, Filter",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Sort the list, not one column.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "One question, one chart",
          "points": [
            "Start with the question: **“Which shop sells most?”** Then choose the chart.",
            "**Bars** to compare things. **A line** for change over time. **Avoid pies** with more than three slices.",
            "Give it a **title that says the answer**: “Kumasi sells twice as much as Tema”."
          ],
          "picture": {
            "on": "paper",
            "alt": "A bar chart with a title that says the answer",
            "body": [
              {
                "is": "bars",
                "title": "Kumasi sells twice as much as Tema",
                "items": [
                  {
                    "label": "Kumasi",
                    "share": 100,
                    "value": "4.2m"
                  },
                  {
                    "label": "Accra",
                    "share": 81,
                    "value": "3.4m"
                  },
                  {
                    "label": "Tema",
                    "share": 50,
                    "value": "2.1m"
                  }
                ],
                "mark": 3
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Compare",
                    "value": "Bars",
                    "mark": 2
                  },
                  {
                    "text": "Over time",
                    "value": "Line",
                    "mark": 2
                  },
                  {
                    "text": "My question",
                    "value": "Which shop sells most?",
                    "mark": 1
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Let Excel summarise: PivotTable",
          "points": [
            "A **PivotTable** adds up a long list for you: sales by shop, by month, by person. **No formulas.**",
            "Click in the list, then **Insert, PivotTable, OK.**",
            "Drag **Shop to Rows** and **Amount to Values.** That’s it.",
            "New rows added? Right-click it and choose **Refresh.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "A pivot table adding up 1,240 sales by shop",
            "body": [
              {
                "is": "head",
                "title": "1,240 sales, added up",
                "tag": {
                  "text": "Insert, PivotTable",
                  "tone": "blue",
                  "mark": 2
                }
              },
              {
                "is": "table",
                "cols": [
                  "Shop",
                  "Sum of Amount"
                ],
                "rows": [
                  [
                    "Accra",
                    "3,400,000"
                  ],
                  [
                    "Kumasi",
                    "4,200,000"
                  ],
                  [
                    "Tema",
                    "2,100,000"
                  ]
                ],
                "widths": [
                  2,
                  2
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Rows",
                    "value": "Shop",
                    "mark": 3
                  },
                  {
                    "label": "Values",
                    "value": "Amount",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "A summary, with no formulas.",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "New sales? Right-click, Refresh.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Share it and print it",
          "points": [
            "Put the **answer at the top**, and the list below or on another tab.",
            "Name the tabs: **“June sales”**, not “Sheet3”.",
            "To print, choose **Fit all columns on one page**, and repeat the heading row on each page.",
            "Lock cells people shouldn’t change: **Review, Protect sheet.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "A sheet with the answer at the top, named tabs and print settings",
            "body": [
              {
                "is": "tabs",
                "items": [
                  "Summary",
                  "June sales",
                  "Shops"
                ],
                "on": "Summary",
                "mark": 2
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "June total",
                    "value": "9,700,000",
                    "mark": 1
                  },
                  {
                    "label": "Best shop",
                    "value": "Kumasi",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Fit all columns on one page",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Heading row on every page",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Formulas protected",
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
        "Sort one column without the rest of the list.",
        "Use a 3D chart. It bends the sizes.",
        "Send forty rows and say “see attached”. Say what they show."
      ],
      "trouble": [
        [
          "Rows seem to have disappeared",
          "A filter is probably on. Look for a small funnel beside a heading, and choose Clear filter."
        ],
        [
          "The PivotTable shows Kumasi twice",
          "It’s spelled two ways, or has a space after it. Fix the list, then Refresh."
        ],
        [
          "It prints on eleven pages",
          "File, Print, then “Fit all columns on one page”, and turn the paper sideways (Landscape)."
        ]
      ],
      "remember": {
        "rule": "Put the answer at the top.",
        "turn": "Take a report you send each month. Write its answer in one sentence, and put that first."
      },
      "questions": [
        {
          "ask": "You want to show how sales changed over twelve months. Which chart?",
          "options": [
            "A line",
            "A pie",
            "A 3D chart"
          ],
          "why": "A line shows movement over time at a glance. Pies show parts of one whole.",
          "hint": "What shows a road going up and down?"
        },
        {
          "ask": "Half of your rows seem to have vanished. What’s most likely?",
          "options": [
            "A filter is on",
            "Someone deleted them",
            "The file is damaged"
          ],
          "why": "Filters hide rows without deleting them. Clear the filter and they come back.",
          "hint": "What hides rows without deleting them?"
        },
        {
          "ask": "What’s the best title for a sales chart?",
          "options": [
            "“Kumasi sells twice as much as Tema”",
            "“Chart 1”",
            "“Sales”"
          ],
          "why": "A title that says the answer means nobody has to work it out.",
          "hint": "Which one tells you what the chart shows?"
        }
      ]
    },
    {
      "code": "CS-08",
      "title": "Fix it yourself first",
      "when": "Something won’t work",
      "aim": "Solve the most common computer, internet and printer problems calmly, and ask for help in a way that gets it fast.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Your desk"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Five things to try"
        ]
      ],
      "slides": [
        {
          "title": "Five things to try, in order",
          "points": [
            "**1. Read the message.** It often says what’s wrong.",
            "**2. Check it’s plugged in** and switched on: power, cable, Wi-Fi.",
            "**3. Close it and open it again.** Then **restart** the computer.",
            "**4. Try it another way:** another file, browser or computer. Now you know where the problem is.",
            "**5. Search** the exact words of the message, with the program’s name."
          ],
          "picture": {
            "on": "paper",
            "alt": "Five steps to try before asking for help",
            "body": [
              {
                "is": "head",
                "title": "Before I call"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Read the message",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Plugged in, Wi-Fi on",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Closed, opened, restarted",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Works in another browser!",
                    "on": true,
                    "mark": 4
                  },
                  {
                    "text": "Searched the words",
                    "on": false,
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The internet is down",
          "points": [
            "Is it **only you?** Ask a colleague, or look at your phone on the same Wi-Fi.",
            "**Only you:** turn your Wi-Fi off and on, then restart.",
            "**Everyone:** switch the router off, count to thirty, switch it on, and wait three minutes.",
            "Urgent? Use your **phone as a hotspot**, and turn off updates and video first to save data."
          ],
          "picture": {
            "on": "paper",
            "alt": "Two paths when the internet is down: only you, or everyone",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Only me",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Wi-Fi off, then on"
                          },
                          {
                            "text": "Restart the computer"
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
                    "title": "Everyone",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Router off, 30 seconds"
                          },
                          {
                            "text": "On, wait 3 minutes"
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
                "text": "Ask a neighbour first.",
                "tone": "blue",
                "mark": 1
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Urgent",
                    "value": "Phone hotspot",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The printer won’t print",
          "points": [
            "Look at the **printer’s own screen**: paper, ink, a jam, an open door.",
            "Check you chose **the right printer.** The job may be waiting in another room.",
            "Open the **print queue**, cancel everything, and print **one page** again. Don’t press Print ten times."
          ],
          "picture": {
            "on": "paper",
            "alt": "A print queue with eight copies of the same document waiting",
            "body": [
              {
                "is": "head",
                "title": "Printer: Store (not Office!)",
                "tag": {
                  "text": "Wrong one",
                  "tone": "red",
                  "mark": 2
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Delivery note",
                    "value": "Waiting"
                  },
                  {
                    "text": "Delivery note",
                    "value": "Waiting"
                  },
                  {
                    "text": "Delivery note",
                    "value": "Waiting"
                  },
                  {
                    "text": "…and 5 more",
                    "value": "Waiting",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Printer’s screen says",
                    "value": "Tray 2 empty",
                    "mark": 1
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Ask so you get help fast",
          "points": [
            "Say **what you were doing**, **what happened**, and **what you’ve tried.**",
            "Send a **screenshot** of the whole message. Not “it’s not working”.",
            "Say **how urgent** it is and why: “Payslips go out at 3.”"
          ],
          "picture": {
            "on": "phone",
            "alt": "Two messages to IT: one that says nothing, and one that gets fixed in ten minutes",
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
                    "text": "Hi, I was exporting the payroll sheet to PDF. It says “Access denied”. I’ve restarted and tried another file. Payslips go out at 3."
                  },
                  {
                    "from": "them",
                    "text": "Clear, thanks. It’s a folder permission. Fixed, try now."
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Doing, happened, tried",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "Screenshot attached",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "Needed by 3",
                    "value": "",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Call a “support” number that appeared in a pop-up. It’s a scam.",
        "Pull the plug on a computer that’s updating.",
        "Press the same button twenty times."
      ],
      "trouble": [
        [
          "The computer is frozen",
          "Wait a minute. Then Ctrl + Alt + Delete, Task Manager, choose the program, End task."
        ],
        [
          "It’s very slow",
          "Close browser tabs and programs you’re not using, then restart. If it’s slow every day, tell IT."
        ],
        [
          "The power goes often",
          "Save as you work, keep files in the cloud drive, and ask about a UPS, a small battery for the computer."
        ]
      ],
      "rules": [
        "For help, contact {who|Who helps with computers|IT on extension 204}. Urgent problems: {urgent|How to report something urgent|call, don’t email}."
      ],
      "remember": {
        "rule": "Doing, happened, tried.",
        "turn": "Write your next request for help with those three things, and a screenshot. See how fast it goes."
      },
      "questions": [
        {
          "ask": "A program stops responding. What do you do first?",
          "options": [
            "Wait a moment, then close it and open it again",
            "Pull out the power cable",
            "Install it again"
          ],
          "why": "Closing and reopening fixes most problems, and nothing gets damaged.",
          "hint": "What’s third on the list?"
        },
        {
          "ask": "Which message will get help fastest?",
          "options": [
            "“Exporting to PDF says ‘Access denied’. I’ve restarted. Needed by 3. Screenshot attached.”",
            "“My computer isn’t working, please come.”",
            "“URGENT!!!”"
          ],
          "why": "It says what you were doing, what happened, what you tried and when it’s needed.",
          "hint": "Which one could IT solve without asking a question?"
        },
        {
          "ask": "A page says “Your computer has a virus, call this number now”. What is it?",
          "options": [
            "A scam. Close the page and tell IT",
            "A message from Microsoft",
            "A free check of your computer"
          ],
          "why": "Real companies don’t put phone numbers in pop-ups. The person who answers wants your money or your computer.",
          "hint": "Who is really at the end of that number?"
        }
      ]
    }
  ]
}$course$::jsonb, 26, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'everyday-computer-skills'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'everyday-computer-skills';

COMMIT;
