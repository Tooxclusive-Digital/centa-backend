-- Publishes Hotel and Restaurant Service (hotel-and-restaurant-service), 8 lessons, as
-- number 28 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/hotel-and-restaurant-service.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('hotel-and-restaurant-service', $course${
  "slug": "hotel-and-restaurant-service",
  "title": "Hotel and Restaurant Service",
  "category": "Customer service",
  "summary": "Service for hotels, guest houses, restaurants and bars, from the first hello to the last goodbye: check-in, rooms that are truly ready, taking orders, serving a table, the bill and tips, what to do when the power or the kitchen lets you down, and keeping guests and staff safe.",
  "audience": "Front desk, housekeeping, waiters, bar and kitchen staff, porters and duty managers",
  "suggestedRoles": [
    "receptionist",
    "front desk",
    "housekeeping",
    "waiter",
    "waitress",
    "bartender",
    "chef",
    "porter",
    "duty manager"
  ],
  "colour": "plum",
  "addedOn": "2026-12-26",
  "sample": "HT-02",
  "lessons": [
    {
      "code": "HT-01",
      "title": "Think like a guest",
      "when": "At the start of every shift",
      "aim": "See your place through a guest’s eyes, know the moments they remember, and start each shift ready for them.",
      "facts": [
        [
          "Who",
          "Everyone on the team"
        ],
        [
          "Where",
          "Gate to garden, front to back"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "The moments that count"
        ]
      ],
      "slides": [
        {
          "title": "They’re away from home",
          "points": [
            "A shop customer leaves in ten minutes. **Your guest sleeps, eats and washes here.** Small things matter more.",
            "Many arrive **tired, hungry or worried**: a long road, a late flight, a big meeting tomorrow.",
            "You can’t fix the road. You can make the next ten minutes **easy.**"
          ],
          "picture": {
            "on": "scene",
            "alt": "A guest arrives after nine hours on the road, and the porter makes the first minute easy",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "9:40 pm. A guest gets down after nine hours on the road.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Moses, porter",
                    "text": "Welcome to Lakeside. Let me take those bags for you.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Moses, porter",
                    "text": "Reception is just here, and the kitchen’s still open.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Tonight, this is home.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "The moments they remember",
          "points": [
            "**Arriving:** the gate, the greeting, how long they stood waiting.",
            "**The room or the table:** clean, and as promised.",
            "**When something went wrong**, and what you did.",
            "**Leaving:** the bill, and the last person who spoke to them."
          ],
          "picture": {
            "on": "paper",
            "alt": "A guest’s stay in four moments, with what they wrote about each",
            "body": [
              {
                "is": "head",
                "title": "What guests write about"
              },
              {
                "is": "table",
                "cols": [
                  "Moment",
                  "“…”"
                ],
                "rows": [
                  [
                    {
                      "text": "Arriving",
                      "mark": 1
                    },
                    "“They knew my name”"
                  ],
                  [
                    {
                      "text": "Room",
                      "mark": 2
                    },
                    "“Spotless, but no hot water”"
                  ],
                  [
                    {
                      "text": "A problem",
                      "mark": 3
                    },
                    "“Fixed in ten minutes!”"
                  ],
                  [
                    {
                      "text": "Leaving",
                      "mark": 4
                    },
                    "“Mama Rose packed me breakfast”"
                  ]
                ],
                "widths": [
                  1,
                  2
                ]
              }
            ]
          }
        },
        {
          "title": "Ready before they are",
          "points": [
            "**Look the part:** clean uniform, name badge, tidy hair and nails, light perfume or none.",
            "**Know today:** arrivals, big groups, what’s run out, what’s broken, who has a birthday.",
            "**Walk the guest’s way in.** Come through the front door once each shift and look for what they’d see first."
          ],
          "picture": {
            "on": "paper",
            "alt": "A five-minute briefing at the start of the shift",
            "body": [
              {
                "is": "head",
                "title": "Today’s briefing",
                "tag": {
                  "text": "6:45 am",
                  "tone": "grey"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Arrivals",
                    "value": "14, and 1 group of 22 at noon",
                    "mark": 2
                  },
                  {
                    "label": "Run out",
                    "value": "Tilapia, pineapple juice",
                    "mark": 2
                  },
                  {
                    "label": "Broken",
                    "value": "Lift. Porter helps with bags",
                    "mark": 2
                  },
                  {
                    "label": "Birthday",
                    "value": "Room 12, Mrs. Mwale",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Uniform and badge",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Walked in through the front door: dead plant moved",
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
        "Say “it’s not my department”. Take the message, and see it’s done.",
        "Chat with colleagues or use your phone while a guest waits.",
        "Walk past rubbish, a spill or a guest who looks lost."
      ],
      "trouble": [
        [
          "There’s no briefing on your shift",
          "Ask the person going off three questions: who’s coming, what’s run out, what’s broken."
        ],
        [
          "You’re tired and it shows",
          "Take a minute outside before you start. Guests read your face before they hear your words."
        ],
        [
          "A guest greets you warmly and you’re busy",
          "Look up, smile and greet them back. It takes two seconds, and they’ll remember it."
        ]
      ],
      "remember": {
        "rule": "Tonight, this is their home.",
        "turn": "Walk in through the front door before your next shift. Fix the first thing that looks wrong."
      },
      "questions": [
        {
          "ask": "What makes a hotel guest different from a shop customer?",
          "options": [
            "They sleep, eat and wash here, so small things matter more",
            "They pay more",
            "They never complain"
          ],
          "why": "For a night or a week, your place is their home. A cold shower matters more than a slow till.",
          "hint": "Where will they be at three in the morning?"
        },
        {
          "ask": "A guest asks a gardener where breakfast is. What’s the best answer?",
          "options": [
            "“This way, I’ll walk with you”",
            "“Ask reception”",
            "“I only do the garden”"
          ],
          "why": "To a guest, everyone in a uniform is the hotel.",
          "hint": "Who is the hotel, to a guest?"
        }
      ]
    },
    {
      "code": "HT-02",
      "title": "Check-in",
      "when": "A guest arrives at the desk",
      "aim": "Get a guest from the door to their room in five minutes, with the right checks, the right words and their privacy kept.",
      "facts": [
        [
          "Who",
          "Front desk, porters, duty managers"
        ],
        [
          "Where",
          "Reception"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Six steps to the room"
        ]
      ],
      "flow": {
        "stages": [
          "Booked",
          "Arrives",
          "Checked in",
          "In the room",
          "Leaves"
        ],
        "to": "Checked in"
      },
      "slides": [
        {
          "title": "Before they arrive",
          "points": [
            "Look through **today’s arrivals** at the start of the shift: names, times, special requests, how they’re paying.",
            "Choose rooms early. **Check that each one is clean and working** before you give it away.",
            "Learn to say the **names**. If you’re not sure, ask: “Have I said that right?”"
          ],
          "picture": {
            "on": "paper",
            "alt": "Today’s arrivals with rooms chosen, requests noted and one room not ready yet",
            "body": [
              {
                "is": "head",
                "title": "Arrivals today"
              },
              {
                "is": "table",
                "cols": [
                  "Guest",
                  "Room",
                  "Note"
                ],
                "rows": [
                  [
                    {
                      "text": "Mr. Nkosi",
                      "mark": 3
                    },
                    {
                      "tag": {
                        "text": "14 ready",
                        "tone": "green",
                        "mark": 2
                      }
                    },
                    {
                      "text": "Late, 10 pm",
                      "mark": 1
                    }
                  ],
                  [
                    "Dr. Fofana",
                    {
                      "tag": {
                        "text": "7 ready",
                        "tone": "green"
                      }
                    },
                    {
                      "text": "Quiet room",
                      "mark": 1
                    }
                  ],
                  [
                    "Mr. and Mrs. Mwale",
                    {
                      "tag": {
                        "text": "12 cleaning",
                        "tone": "amber",
                        "mark": 2
                      }
                    },
                    {
                      "text": "Birthday",
                      "mark": 1
                    }
                  ]
                ],
                "widths": [
                  2,
                  2,
                  2
                ]
              }
            ]
          }
        },
        {
          "title": "Six steps at the desk",
          "points": [
            "**1. Greet first**, before they do. Stand up, look at them, smile.",
            "**2. Find the booking:** “May I have your name, please?”",
            "**3. Check ID and fill in the register**, as your country’s rules ask.",
            "**4. Repeat what they booked:** nights, room, price, what’s included.",
            "**5. Take payment or a deposit**, with a receipt.",
            "**6. Give the key**, breakfast times and Wi-Fi, and **walk or point the way.**"
          ],
          "picture": {
            "on": "scene",
            "alt": "Adjoa checks in a guest, step by step",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "Good evening, welcome to Lakeside.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "May I have your name, please?",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "Thank you, Mr. Nkosi. And your ID, for the register.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "Two nights, with breakfast. The balance is 45,000.",
                    "mark": 4
                  },
                  {
                    "from": "note",
                    "text": "He pays, and she gives him the receipt.",
                    "mark": 5
                  },
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "Breakfast is from 6:30. Moses will show you up.",
                    "mark": 6
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Keep them private",
          "points": [
            "**Never say the room number out loud.** Write it on the key card and point: “You’re in this one.”",
            "Someone asks **“Which room is Mr. Nkosi in?”** Say: “I can’t give out guests’ details. I can take a message.” Don’t even say he’s here.",
            "**Never give a second key** to someone who isn’t on the booking, even a husband or wife. Call the guest first."
          ],
          "picture": {
            "on": "scene",
            "alt": "A visitor asks for a guest’s room number, and Adjoa offers to take a message instead",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Heard by everyone",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Adjoa",
                            "text": "Mr. Nkosi, you’re in room 14!",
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
                    "title": "Private",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "them",
                            "who": "Visitor",
                            "text": "I’m his wife. A key for his room, please.",
                            "mark": 3
                          },
                          {
                            "from": "us",
                            "who": "Adjoa",
                            "text": "I can’t give out guests’ details, madam. May I take a message?",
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
          "title": "When the room isn’t there",
          "points": [
            "**Not ready yet:** say how long, honestly. Offer a seat, water, somewhere to leave bags, and call them when it’s done.",
            "**No booking found:** never say “you didn’t book”. Ask for the message or receipt, and look for a room while you check.",
            "**Full, and it’s your mistake:** find a room of the same class nearby, **pay for the transport and any difference**, and call them tomorrow."
          ],
          "picture": {
            "on": "phone",
            "alt": "The hotel is overbooked. The duty manager finds another room, pays for the taxi and calls the next day.",
            "body": [
              {
                "is": "head",
                "title": "Duty manager"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "Mr. Banda, we made a mistake and we’re full tonight. I’m truly sorry."
                  },
                  {
                    "from": "us",
                    "text": "I’ve a room for you at Hillview, 5 minutes away. We’re paying for the taxi and the difference."
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Room 12: 20 minutes",
                    "value": "Told honestly",
                    "mark": 1
                  },
                  {
                    "text": "Booking not found",
                    "value": "Asked for the message",
                    "mark": 2
                  },
                  {
                    "text": "Call Mr. Banda",
                    "value": "Tomorrow, 9 am",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say a guest’s room number where others can hear.",
        "Tell a caller or visitor whether someone is staying.",
        "Send a guest to a room you haven’t checked."
      ],
      "trouble": [
        [
          "A guest refuses to show ID",
          "Explain kindly that you must record it for everyone. If they still refuse, call the duty manager."
        ],
        [
          "Three people arrive at once",
          "Look at each one: “Good evening, I’ll be with you in a moment.” Being seen makes waiting shorter."
        ],
        [
          "A police officer asks for a guest’s details",
          "Be polite, ask for their ID, and call the duty manager. Don’t hand over the register yourself."
        ]
      ],
      "rules": [
        "For the register we record {record|What the register needs|name, address, nationality and ID number}, and accept {id|Which ID you accept|a passport, national ID or driver’s licence}.",
        "Late arrivals are held until {time|How long you hold a room|midnight, or all night if paid}."
      ],
      "remember": {
        "rule": "Greet first. Say the room number never.",
        "turn": "Practise giving someone their room without saying the number out loud."
      },
      "questions": [
        {
          "ask": "A woman says she’s a guest’s wife and wants a key to his room. She isn’t on the booking. What do you do?",
          "options": [
            "Say you can’t share guests’ details, and offer to take a message",
            "Give her a key if she knows his full name",
            "Tell her he’s out, but give her the room number"
          ],
          "why": "You can’t know why she’s asking, or if it’s true. A guest’s safety may depend on your answer.",
          "hint": "What if she isn’t his wife? What if he’s hiding from her?"
        },
        {
          "ask": "You can’t find a guest’s booking. What do you say?",
          "options": [
            "“Let me sort this out for you. Do you have the message we sent?”",
            "“You didn’t book.”",
            "“You’ll have to call the booking website.”"
          ],
          "why": "Mistakes happen on both sides. You’re helping, not judging.",
          "hint": "Which one starts to solve it?"
        },
        {
          "ask": "The hotel is full and it’s your mistake. What does the guest get?",
          "options": [
            "A room of the same class nearby, with the taxi and any difference paid",
            "Their money back and an apology",
            "A seat in the lobby until morning"
          ],
          "why": "They were promised a bed tonight. Putting that right is your job, not theirs.",
          "hint": "What did you promise them?"
        }
      ]
    },
    {
      "code": "HT-03",
      "title": "A room that’s truly ready",
      "when": "Cleaning a room, for a new guest or one who’s staying",
      "aim": "Clean a room in the right order, check it like a guest would, and respect what belongs to them.",
      "facts": [
        [
          "Who",
          "Housekeeping, supervisors"
        ],
        [
          "Where",
          "Rooms and bathrooms"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The order, and the last look"
        ]
      ],
      "slides": [
        {
          "title": "Knock, wait, say who you are",
          "points": [
            "**Knock and say “Housekeeping.”** Wait ten seconds. Knock and say it again. Then open slowly.",
            "**“Do not disturb” means don’t.** Not even a quiet look. Note the time, and tell your supervisor if it’s still there in the evening.",
            "If the guest is in, ask: **“Is now good, or shall I come back?”**"
          ],
          "picture": {
            "on": "scene",
            "alt": "Grace knocks twice and says who she is before opening the door",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Grace",
                    "text": "(knocks) Housekeeping.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "She waits ten seconds, and knocks again.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Grace",
                    "text": "Good morning, madam. Is now good, or shall I come back?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Guest",
                    "text": "Twenty minutes, please."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Room 9: Do not disturb. Noted 10:15.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "The order saves you time",
          "points": [
            "**Open the window** or switch on the fan, then take out rubbish and used linen.",
            "**Top to bottom:** dust falls, so do shelves and tables before the floor.",
            "**Bathroom with its own cloths:** one for the toilet only, a different colour for the basin and glasses.",
            "**The floor last**, walking backwards to the door."
          ],
          "careful": "Never clean a glass or cup with a bathroom cloth. Take it to be washed.",
          "picture": {
            "on": "paper",
            "alt": "The cleaning order, from opening the window to the floor last",
            "body": [
              {
                "is": "head",
                "title": "One room, one order"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "1. Air, rubbish, linen",
                    "value": "",
                    "mark": 1
                  },
                  {
                    "text": "2. Bed made"
                  },
                  {
                    "text": "3. Dust, high to low",
                    "value": "",
                    "mark": 2
                  },
                  {
                    "text": "4. Bathroom",
                    "value": "Red cloth: toilet only",
                    "mark": 3
                  },
                  {
                    "text": "5. Refill soap, paper, water"
                  },
                  {
                    "text": "6. Floor, backwards to the door",
                    "value": "",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The last look",
          "points": [
            "**Put your eyes where theirs will be:** from the pillow, look at the ceiling. From the toilet, look at the door.",
            "**Try everything:** lights, sockets, remote, air conditioning, hot water, flush, lock.",
            "**One hair** undoes an hour’s work. Check the basin, the shower and the sheets.",
            "Something broken? **Report it now**, and don’t let the room be given out."
          ],
          "picture": {
            "on": "paper",
            "alt": "The final check of room 12, with a broken air conditioner reported",
            "body": [
              {
                "is": "head",
                "title": "Room 12, last look"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Ceiling: no cobwebs",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Lights, remote, hot water, lock",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Air conditioning: not cold",
                    "on": false,
                    "mark": 2
                  },
                  {
                    "text": "Basin, shower, sheets: no hairs",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Told reception 11:20. Room held until it’s fixed.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Their things are theirs",
          "points": [
            "**Move as little as you can**, and put it back where it was. Never open bags, drawers or a wardrobe.",
            "**Never throw anything away** unless it’s in the bin. A scrap of paper may be a phone number.",
            "**Money or jewellery lying out?** Leave it, tell your supervisor, and note the time.",
            "Something left behind? **Write down the room, date and item**, and hand it in the same hour."
          ],
          "picture": {
            "on": "paper",
            "alt": "Lost property written down with the room, date, item and who found it",
            "body": [
              {
                "is": "head",
                "title": "Lost property"
              },
              {
                "is": "table",
                "cols": [
                  "Room",
                  "Found",
                  "By"
                ],
                "rows": [
                  [
                    {
                      "text": "7",
                      "mark": 4
                    },
                    "Gold earring, 9 June, 11:05",
                    "Grace"
                  ],
                  [
                    {
                      "text": "15",
                      "mark": 4
                    },
                    "Phone charger, 9 June, 12:30",
                    "Peter"
                  ]
                ],
                "widths": [
                  1,
                  3,
                  1
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Paper on the desk",
                    "value": "Left where it was",
                    "mark": 2
                  },
                  {
                    "label": "Suitcase",
                    "value": "Not touched",
                    "mark": 1
                  },
                  {
                    "label": "Cash on the table, room 3",
                    "value": "Left. Supervisor told 10:40",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Go in without knocking twice and saying who you are.",
        "Use the toilet cloth on anything else.",
        "Let anyone into a room because they say they forgot their key. Send them to reception."
      ],
      "trouble": [
        [
          "There’s no water for cleaning",
          "Tell your supervisor before you start. Use stored clean water for the bathroom first, and don’t hand out a room that isn’t ready."
        ],
        [
          "You broke something",
          "Say so straight away, and leave the pieces. Guests forgive an honest accident, not a hidden one."
        ],
        [
          "The guest offers you their leftover things",
          "Ask them to write a short note, or ask your supervisor. It protects you at the gate."
        ]
      ],
      "rules": [
        "A room should take about {time|Minutes to clean a room|30 minutes}. Lost property goes to {where|Where lost property goes|reception} and is kept for {days|How long it’s kept|90 days}."
      ],
      "remember": {
        "rule": "Top to bottom, floor last, one last look.",
        "turn": "In your next room, bring your eyes down to the pillow and look up. What do you see?"
      },
      "questions": [
        {
          "ask": "You see a wad of cash on a guest’s table while cleaning. What do you do?",
          "options": [
            "Leave it, tell your supervisor and note the time",
            "Put it in the drawer to keep it safe",
            "Count it and leave a note"
          ],
          "why": "If you touch it and any goes missing, you’re in a hard place. Leaving it and telling someone protects you.",
          "hint": "What if they later say some is missing?"
        },
        {
          "ask": "Why do you dust before you do the floor?",
          "options": [
            "Dust falls, so the floor would need cleaning again",
            "The floor is less important",
            "It’s easier to remember"
          ],
          "why": "Working from top to bottom means you never clean the same place twice.",
          "hint": "Which way does dust go?"
        },
        {
          "ask": "The air conditioning in a room doesn’t work. The next guest arrives in an hour. What now?",
          "options": [
            "Tell reception now, so the room isn’t given out until it’s fixed",
            "Finish cleaning, and hope they don’t need it",
            "Leave a note in the room for the guest"
          ],
          "why": "A guest finding it at 11 at night is a much bigger problem than a call at 11 in the morning.",
          "hint": "Who will give that room away?"
        }
      ]
    },
    {
      "code": "HT-04",
      "title": "Taking the order",
      "when": "Guests sit down to eat or drink",
      "aim": "Welcome a table quickly, know the menu well enough to help, and get every order right the first time.",
      "facts": [
        [
          "Who",
          "Waiters, bar staff, hosts"
        ],
        [
          "Where",
          "Restaurant, bar, room service"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Two minutes, and repeat it back"
        ]
      ],
      "slides": [
        {
          "title": "The first two minutes",
          "points": [
            "**Greet within a minute**, even if you can’t stop: “Welcome! I’ll be right with you.”",
            "Bring **menus and water** first, and wipe the table while they can see you do it.",
            "**Tell them what’s run out before they choose.** Nobody likes hearing it after they’ve decided."
          ],
          "picture": {
            "on": "scene",
            "alt": "Fatou welcomes a table and tells them what’s run out before they read the menu",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "Good afternoon, welcome! Please, have a seat.",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "She brings water and menus, and wipes the table.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "We’ve no tilapia today, but the grilled chicken is very good.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Know what you’re selling",
          "points": [
            "For each dish, know **what’s in it, how hot it is, how big, and how long it takes.**",
            "**Taste it** if the kitchen lets you. “I like the pepper soup, it’s hot!” sells better than any menu.",
            "**Allergies:** never guess. Say “Let me check with the kitchen”, then go and check. The course Food Hygiene has the details."
          ],
          "picture": {
            "on": "paper",
            "alt": "What a waiter should know about each dish",
            "body": [
              {
                "is": "head",
                "title": "Learn five a week"
              },
              {
                "is": "table",
                "cols": [
                  "Dish",
                  "What’s in it",
                  "Heat",
                  "Takes"
                ],
                "rows": [
                  [
                    {
                      "text": "Groundnut soup",
                      "mark": 1
                    },
                    "Peanuts, chicken",
                    "Medium",
                    "15 min"
                  ],
                  [
                    {
                      "text": "Pepper soup",
                      "mark": 2
                    },
                    "Goat, chilli",
                    "Very hot",
                    "10 min"
                  ],
                  [
                    {
                      "text": "Pilau",
                      "mark": 1
                    },
                    "Rice, beef, spices",
                    "Mild",
                    "20 min"
                  ]
                ],
                "widths": [
                  2,
                  2,
                  1,
                  1
                ]
              },
              {
                "is": "note",
                "text": "“Any nuts in this?” Go and ask the kitchen.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Write it, then say it back",
          "points": [
            "**Number the seats**, starting from the same place each time. Then nobody has to shout “Who’s having the fish?”",
            "Ask the **small questions**: how cooked, how hot, which side, ice or no ice.",
            "**Repeat it all back**, looking at each person: “One pilau, no chilli. One chicken, with plantain.”"
          ],
          "picture": {
            "on": "paper",
            "alt": "An order written by seat number, with the small details",
            "body": [
              {
                "is": "head",
                "title": "Table 6",
                "tag": {
                  "text": "19:12",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Seat",
                  "Order",
                  "Note"
                ],
                "rows": [
                  [
                    {
                      "text": "1",
                      "mark": 1
                    },
                    "Pilau",
                    {
                      "text": "No chilli",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "2",
                      "mark": 1
                    },
                    "Grilled chicken",
                    {
                      "text": "Plantain, not chips",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "3",
                      "mark": 1
                    },
                    "Fish, small",
                    {
                      "text": "Allergic to nuts!",
                      "red": true
                    }
                  ]
                ],
                "widths": [
                  1,
                  2,
                  2
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "So that’s one pilau, no chilli…",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Suggest, don’t push",
          "points": [
            "Offer **one thing that goes with it**: “Would you like a cold ginger drink with that?”",
            "Offer something **real and named**, not “Anything else?” That’s easy to say no to.",
            "If they say no, **smile and move on.** Asking twice feels like pressure.",
            "Say **how long it will take**: “About twenty minutes for the pilau. Shall I bring samosas while you wait?”"
          ],
          "picture": {
            "on": "scene",
            "alt": "Two ways to suggest something, and an honest waiting time",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Easy to refuse",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Waiter",
                            "text": "Anything else?",
                            "mark": 2
                          },
                          {
                            "from": "us",
                            "who": "Waiter",
                            "text": "Are you sure? Nothing?",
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
                    "title": "Helpful",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Fatou",
                            "text": "Would you like a cold ginger drink with that?",
                            "mark": 1
                          },
                          {
                            "from": "us",
                            "who": "Fatou",
                            "text": "The pilau takes 20 minutes. Samosas while you wait?",
                            "mark": 4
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
        "Say “I think it’s fine” about an allergy.",
        "Take an order from memory for more than two people.",
        "Let a table sit for five minutes without anyone speaking to them."
      ],
      "trouble": [
        [
          "They ask what’s good",
          "Name two dishes, and say why. “Everything is good” helps nobody."
        ],
        [
          "The guest wants something off the menu",
          "Ask the kitchen before you promise. “Let me see what the chef can do” is honest."
        ],
        [
          "You forgot to write one thing",
          "Go back straight away: “Forgive me, how did you want the chicken?” It’s better than guessing."
        ]
      ],
      "rules": [
        "Greet every table within {time|How fast you greet a table|one minute}. Allergy questions go to {who|Who answers allergy questions|the head chef}, never guessed."
      ],
      "remember": {
        "rule": "Greet in a minute. Repeat it back.",
        "turn": "Learn what’s in five dishes this week, and how long each takes. Ask the chef to test you."
      },
      "questions": [
        {
          "ask": "When do you tell guests that the tilapia has run out?",
          "options": [
            "Before they choose",
            "When they order it",
            "When the food comes"
          ],
          "why": "Hearing it first, they choose happily. Hearing it later, they’ve lost something.",
          "hint": "When does it disappoint them least?"
        },
        {
          "ask": "A guest asks if the soup has nuts in it. You’re fairly sure it doesn’t. What do you say?",
          "options": [
            "“Let me check with the kitchen”, and you go and ask",
            "“No, I don’t think so”",
            "“You can try a little first”"
          ],
          "why": "For some people, a little is enough to kill. Fairly sure isn’t sure.",
          "hint": "What could happen if you’re wrong?"
        },
        {
          "ask": "Why write down seat numbers?",
          "options": [
            "So anyone can serve the right dish without asking",
            "So the kitchen cooks faster",
            "So the bill is shorter"
          ],
          "why": "The right plate lands in front of the right person, even if a colleague carries it.",
          "hint": "What do you avoid shouting across the table?"
        }
      ]
    },
    {
      "code": "HT-05",
      "title": "Serving the table",
      "when": "From the first plate to the last",
      "aim": "Bring food out right, notice what a table needs without being asked, and work smoothly with the kitchen.",
      "facts": [
        [
          "Who",
          "Waiters, runners, kitchen"
        ],
        [
          "Where",
          "The floor and the pass"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The two-minute check"
        ]
      ],
      "slides": [
        {
          "title": "Look before you carry",
          "points": [
            "At the pass, **check the plate against the order**: right dish, right side, hot, clean edges, nothing missing.",
            "Hold plates by the **edge**, and glasses by the **bottom or stem.** Never put fingers where food or lips will be.",
            "Take **everyone’s food out together** where you can. If one is late, say so before the others get cold."
          ],
          "picture": {
            "on": "paper",
            "alt": "Checking three plates at the pass before taking them out",
            "body": [
              {
                "is": "head",
                "title": "At the pass: table 6"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Pilau, no chilli",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Chicken with plantain",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Fish: chips on the plate, should be rice",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "Edges wiped, plates held by the rim",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Fish in 3 minutes. Tell the table.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Put it down well",
          "points": [
            "Say what it is as you serve: **“Pilau, no chilli.”** It’s the last chance to catch a mistake.",
            "**Hot plate?** Warn them: “Please be careful, it’s very hot.”",
            "Serve **elders or guests of honour first**, if that’s the custom at the table. Watch who the others are waiting for."
          ],
          "picture": {
            "on": "scene",
            "alt": "Fatou serves the eldest guest first and warns about the hot plate",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "For you, Mama. Grilled chicken with plantain.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "Please be careful, the plate is hot.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "And the pilau, no chilli.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Guest",
                    "text": "Perfect, thank you."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The two-minute check",
          "points": [
            "Go back **two minutes after serving**: “How’s the fish?” Any problem can still be fixed.",
            "After that, **look instead of asking**: empty glass, dropped fork, a menu being picked up, a head turning.",
            "Clear plates when **everyone has finished**, unless they push theirs away."
          ],
          "picture": {
            "on": "paper",
            "alt": "What a table is telling you without words",
            "body": [
              {
                "is": "head",
                "title": "Read the table"
              },
              {
                "is": "table",
                "cols": [
                  "You see",
                  "You do"
                ],
                "rows": [
                  [
                    "Two minutes since the food came",
                    {
                      "text": "“How’s the fish?”",
                      "mark": 1
                    }
                  ],
                  [
                    "Glass nearly empty",
                    {
                      "text": "“Another one?”",
                      "mark": 2
                    }
                  ],
                  [
                    "Looking round",
                    {
                      "text": "Go over now",
                      "mark": 2
                    }
                  ],
                  [
                    "Everyone’s put down their forks",
                    {
                      "text": "Clear the table",
                      "mark": 3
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
        },
        {
          "title": "One team with the kitchen",
          "points": [
            "**Write clearly, and say allergies out loud**, even if they’re on the ticket. Wait for “Heard!”",
            "Kitchen behind? **Tell the table before they ask**, with a real time.",
            "Something ran out? **Tell every waiter at once**, not only the next one who orders it.",
            "Never argue in front of guests. **Settle it after service.**"
          ],
          "picture": {
            "on": "scene",
            "alt": "Fatou calls an allergy to the kitchen, and the chef tells everyone the goat has run out",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "Table 6, seat 3: nut allergy!",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Chef",
                    "text": "Heard! And everyone: goat is finished.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "Fatou goes to table 9, who are still waiting.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Fatou",
                    "text": "Ten more minutes for your food. I’m sorry. Some more bread?",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "“You gave me the wrong ticket!” After service.",
                "tone": "grey",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Carry food out that you can see is wrong.",
        "Touch the rim of a glass or the food with your fingers.",
        "Disappear when the food is late."
      ],
      "trouble": [
        [
          "You spill something on a guest",
          "Say sorry, bring clean cloths and water, call the manager, and offer to pay for cleaning. Don’t rub it yourself."
        ],
        [
          "Two tables call you at once",
          "Look at both: “I’m coming to you next.” Then keep the order."
        ],
        [
          "A guest clicks fingers or shouts",
          "Go over calmly: “Yes sir, how can I help?” If it turns to abuse, call your manager."
        ]
      ],
      "remember": {
        "rule": "Say it, serve it, back in two minutes.",
        "turn": "At your next table, go back after two minutes and ask about one dish by name."
      },
      "questions": [
        {
          "ask": "At the pass, you see chips where the guest asked for rice. What do you do?",
          "options": [
            "Have it corrected before it goes out, and tell the table",
            "Take it out, and see if they notice",
            "Take it out, and offer a discount"
          ],
          "why": "Three minutes in the kitchen is much cheaper than a wrong plate at the table.",
          "hint": "Where is it easiest to fix?"
        },
        {
          "ask": "Why go back two minutes after serving?",
          "options": [
            "There’s still time to fix a problem",
            "To collect the plates",
            "To bring the bill"
          ],
          "why": "By the time they’ve finished, all you can do is say sorry.",
          "hint": "What could you still do about cold food after two minutes?"
        },
        {
          "ask": "The kitchen is running 20 minutes late. What’s best?",
          "options": [
            "Tell the table now, with a real time, and offer something small",
            "Stay in the kitchen until it’s ready",
            "Tell them it’s coming in two minutes"
          ],
          "why": "People can wait when they know how long. They can’t forgive being forgotten, or lied to.",
          "hint": "What makes a wait feel longer?"
        }
      ]
    },
    {
      "code": "HT-06",
      "title": "The bill, tips and goodbye",
      "when": "Guests are ready to leave",
      "aim": "Bring a bill that’s right, take payment safely however they pay, share tips fairly, and send them off wanting to come back.",
      "facts": [
        [
          "Who",
          "Waiters, cashiers, front desk"
        ],
        [
          "Where",
          "Table, bar, checkout"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A bill with no surprises"
        ]
      ],
      "slides": [
        {
          "title": "A bill with no surprises",
          "points": [
            "**Check it before they do**: every item, the right table, no doubles, nothing they sent back.",
            "If you add a **service charge or tax**, it should be on the menu too, not a surprise at the end.",
            "Bring it **quickly when they ask**, and never before, unless you’re closing. Then explain kindly."
          ],
          "picture": {
            "on": "paper",
            "alt": "A bill checked against the order, with a drink that was charged twice corrected",
            "body": [
              {
                "is": "head",
                "title": "Table 6"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Pilau",
                    "value": "4,500"
                  },
                  {
                    "text": "Grilled chicken",
                    "value": "5,200"
                  },
                  {
                    "text": "Fish, small",
                    "value": "4,800"
                  },
                  {
                    "text": "Ginger drink × 2",
                    "value": "1,600",
                    "mark": 1,
                    "small": "Was × 3. Corrected"
                  },
                  {
                    "text": "Service 10%, as on the menu",
                    "value": "1,610",
                    "mark": 2
                  },
                  {
                    "text": "Total",
                    "value": "17,710",
                    "strong": true
                  }
                ]
              },
              {
                "is": "note",
                "text": "Asked at 20:41, on the table at 20:43.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "However they pay",
          "points": [
            "**Cash:** count it in front of them, and bring change without being asked.",
            "**Card:** bring the machine to them. **The card never leaves their sight.** Look away while they enter the PIN.",
            "**Mobile money or transfer:** wait until it shows in **the business’s own account.** A message on their phone isn’t proof.",
            "**To the room:** check the name and room, and get a signature."
          ],
          "picture": {
            "on": "paper",
            "alt": "Four ways to pay, and what to do for each",
            "body": [
              {
                "is": "head",
                "title": "Taking payment"
              },
              {
                "is": "table",
                "cols": [
                  "They pay by",
                  "You"
                ],
                "rows": [
                  [
                    {
                      "text": "Cash",
                      "mark": 1
                    },
                    "Count it with them"
                  ],
                  [
                    {
                      "text": "Card",
                      "mark": 2
                    },
                    "Take the machine to them"
                  ],
                  [
                    {
                      "text": "Mobile money",
                      "mark": 3
                    },
                    "See it arrive first"
                  ],
                  [
                    {
                      "text": "Room 14",
                      "mark": 4
                    },
                    "Name, room, signature"
                  ]
                ],
                "widths": [
                  2,
                  3
                ]
              }
            ]
          }
        },
        {
          "title": "Tips, fairly",
          "points": [
            "A tip is a **thank you, not a fee.** Never ask, hint, or hold back the change to see if they’ll leave it.",
            "**Know how tips are shared** where you work. The kitchen and the cleaners earned some of it too.",
            "Tips paid **by card or mobile money** go through the business, so ask when and how they’re paid out."
          ],
          "picture": {
            "on": "paper",
            "alt": "A simple way to share tips, written down where everyone can see",
            "body": [
              {
                "is": "head",
                "title": "Tips, week of 8 June",
                "tag": {
                  "text": "On the staff board",
                  "tone": "green"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Team",
                  "Share"
                ],
                "rows": [
                  [
                    "Waiters",
                    "60%"
                  ],
                  [
                    "Kitchen",
                    "25%"
                  ],
                  [
                    {
                      "text": "Cleaners, porters",
                      "mark": 2
                    },
                    "15%"
                  ]
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Card tips",
                    "value": "Paid out on Friday",
                    "mark": 3
                  },
                  {
                    "label": "Change",
                    "value": "Always brought back",
                    "mark": 1
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The last thing they hear",
          "points": [
            "**Checkout in five minutes:** have the bill ready the night before for guests leaving early.",
            "Ask one real question: **“Was there anything we could have done better?”** Listen, and write it down.",
            "**Check the room for forgotten things** while they’re still here: chargers, passports, the safe.",
            "Say goodbye **by name**: “Safe journey, Mr. Nkosi. See you next time.” Help with the bags."
          ],
          "picture": {
            "on": "scene",
            "alt": "Adjoa checks out a guest who’s leaving early, and Grace finds a forgotten charger",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "Good morning, Mr. Nkosi. Your bill’s ready, all paid.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "Was there anything we could have done better?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mr. Nkosi",
                    "text": "The shower took a while to get hot."
                  },
                  {
                    "from": "us",
                    "who": "Grace",
                    "text": "You left this charger by the bed, sir!",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Adjoa",
                    "text": "Safe journey, Mr. Nkosi. See you next time.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Walk away with a guest’s card.",
        "Ask for a tip, or make someone feel bad for not leaving one.",
        "Let a guest leave with nobody saying goodbye."
      ],
      "trouble": [
        [
          "They say they didn’t order something",
          "Take it off or call your manager, kindly. Arguing over one drink can lose a guest for good."
        ],
        [
          "A group wants to split the bill",
          "Your seat numbers make it easy. Offer: “Shall I do one each, or split it evenly?”"
        ],
        [
          "Someone leaves without paying",
          "Don’t chase them into the street. Note the time, what they had and what they looked like, and tell your manager."
        ]
      ],
      "rules": [
        "Tips are {tips|How tips are shared|shared: 60% waiters, 25% kitchen, 15% cleaners and porters}, paid out every {when|When tips are paid out|Friday}."
      ],
      "remember": {
        "rule": "Check the bill. Say their name. Safe journey.",
        "turn": "With your next guest leaving, ask: “Was there anything we could have done better?” Then write it down."
      },
      "questions": [
        {
          "ask": "A guest wants to pay by card at the table. What do you do?",
          "options": [
            "Bring the machine to them, and look away for the PIN",
            "Take the card to the till",
            "Ask them for the PIN to save time"
          ],
          "why": "A card that leaves their sight can be copied. Kept in view, both of you are protected.",
          "hint": "Where should the card be?"
        },
        {
          "ask": "A guest shows you a mobile money message saying they’ve paid. What next?",
          "options": [
            "Check it’s arrived in the business’s account",
            "Thank them and clear the table",
            "Take a photo of their phone"
          ],
          "why": "Messages can be faked. Your own account can’t.",
          "hint": "Whose account needs to show it?"
        },
        {
          "ask": "The change from a bill is 300. The guest is putting on a jacket. What do you do?",
          "options": [
            "Bring the change back",
            "Wait to see if they ask",
            "Keep it as a tip"
          ],
          "why": "It’s theirs until they give it to you. A tip that’s given feels good to both of you.",
          "hint": "Whose money is it?"
        }
      ]
    },
    {
      "code": "HT-07",
      "title": "When things go wrong",
      "when": "No power, no water, cold food, noise at midnight",
      "aim": "Take charge of the problems guests meet most, with a plan ready and the freedom to put things right.",
      "facts": [
        [
          "Who",
          "Everyone, duty managers most of all"
        ],
        [
          "Where",
          "Rooms, restaurant, reception"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "A plan for the five usual problems"
        ]
      ],
      "slides": [
        {
          "title": "Four steps, every time",
          "points": [
            "**Listen** to the end. Don’t explain yet.",
            "**Say sorry for how it feels:** “I’m sorry, that’s not the evening you wanted.”",
            "**Say what you’ll do, and by when:** “I’ll have a fan up in ten minutes.”",
            "**Come back** and ask if it’s right now. This is the step most people forget."
          ],
          "tip": "A problem fixed fast often makes a more loyal guest than no problem at all.",
          "picture": {
            "on": "scene",
            "alt": "A guest’s room is too hot. Kofi listens, says sorry, gives a time and comes back.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs. Mwale",
                    "text": "It’s boiling in here and I can’t sleep!",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Kofi",
                    "text": "I’m so sorry, that’s not the night you wanted.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Kofi",
                    "text": "I’ll bring a fan in ten minutes, and check if room 16 is cooler.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "Twenty minutes later, he calls.",
                    "mark": 4
                  },
                  {
                    "from": "us",
                    "who": "Kofi",
                    "text": "Is it better now, Mrs. Mwale?",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Power and water",
          "points": [
            "Guests can live with a power cut. **They can’t live with not knowing.** Tell them what’s happening and how long.",
            "Say it **before they find out**, at check-in: “The generator rests from 2 to 5 in the morning. There’s a lamp by the bed.”",
            "**Be ready:** torches or lamps, stored water in buckets, ice for the fridge, the engineer’s number."
          ],
          "picture": {
            "on": "paper",
            "alt": "What to have ready for a power or water cut, and what to tell guests",
            "body": [
              {
                "is": "head",
                "title": "Power off? We’re ready"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Lamp in every room, charged",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Two buckets of clean water per room",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Ice in the kitchen freezer",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Engineer’s number at the desk",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "What we say",
                "body": [
                  {
                    "is": "note",
                    "text": "“The power’s gone across town. Our generator starts in two minutes.”",
                    "tone": "blue",
                    "mark": 1
                  },
                  {
                    "is": "note",
                    "text": "At check-in: “It rests from 2 to 5 am. There’s a lamp by the bed.”",
                    "tone": "green",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Food, noise and the wrong room",
          "points": [
            "**Food’s wrong or cold:** take it back at once, no debate. Bring the new one first, with everyone’s still hot.",
            "**Noise:** call the noisy room, politely. Still loud after ten minutes? Go in person, **two of you.** Offer the other guest a quieter room.",
            "**Room not as promised:** move them today if you can. If not, say what you’ll do about the price."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three common problems, what to do first and what to do next",
            "body": [
              {
                "is": "head",
                "title": "First, then"
              },
              {
                "is": "table",
                "cols": [
                  "Problem",
                  "First",
                  "Then"
                ],
                "rows": [
                  [
                    {
                      "text": "Cold food",
                      "mark": 1
                    },
                    "Take it back",
                    "New plate, quickly"
                  ],
                  [
                    {
                      "text": "Noise, room 10",
                      "mark": 2
                    },
                    "Call them",
                    "Two of you visit"
                  ],
                  [
                    {
                      "text": "No sea view",
                      "mark": 3
                    },
                    "Move them",
                    "Or change the price"
                  ]
                ],
                "widths": [
                  2,
                  2,
                  2
                ]
              }
            ]
          }
        },
        {
          "title": "What you can offer",
          "points": [
            "Match it to the harm: **a late dessert, a free drink. A sleepless night, money off the room.**",
            "Know what **you** can give without asking, and what your **manager** can. Then you can act in one minute.",
            "**Write down** every problem and what you did. Three about the same shower means a plumber, not a free breakfast."
          ],
          "picture": {
            "on": "paper",
            "alt": "A guide to what staff can offer, and a log showing the same shower three times",
            "body": [
              {
                "is": "head",
                "title": "Putting it right"
              },
              {
                "is": "table",
                "cols": [
                  "It was",
                  "Offer",
                  "Who decides"
                ],
                "rows": [
                  [
                    {
                      "text": "Small",
                      "mark": 1
                    },
                    "Drink, dessert",
                    {
                      "text": "You",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "Medium",
                      "mark": 1
                    },
                    "Meal, late checkout",
                    {
                      "text": "Supervisor",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "Serious",
                      "mark": 1
                    },
                    "Money off, free night",
                    {
                      "text": "Duty manager",
                      "mark": 2
                    }
                  ]
                ]
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Shower, room 8",
                    "value": "3 times",
                    "small": "this month",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say “the others didn’t complain”.",
        "Blame the kitchen, the owner or the power company to a guest.",
        "Promise something and go off shift without telling anyone."
      ],
      "trouble": [
        [
          "They want everything free",
          "Offer what fits the problem, once and clearly. If it isn’t enough, bring the duty manager."
        ],
        [
          "A guest posts a bad review",
          "Tell your manager. One calm public answer, then fix the cause. Lesson D-10 in Customer Service: Difficult Situations covers it."
        ],
        [
          "The generator won’t start",
          "Tell guests the truth and a time. Move those who need power, for medicine or a baby’s bottle, first."
        ]
      ],
      "rules": [
        "Without asking, you can offer {staff|What staff can offer|a free drink or dessert}. Your supervisor can offer {sup|What supervisors can offer|a meal or late checkout}.",
        "The engineer is {eng|The engineer’s number|0803 000 0000}, day and night."
      ],
      "remember": {
        "rule": "Listen, sorry, when, come back.",
        "turn": "Find out what you’re allowed to offer a guest without asking anyone."
      },
      "questions": [
        {
          "ask": "The power goes off across town at 8 pm. What do guests need most from you?",
          "options": [
            "To know what’s happening and how long it’ll be",
            "An explanation of who’s to blame",
            "Nothing, since they can see it’s off"
          ],
          "why": "Not knowing is what makes people angry. A time, even a rough one, calms them.",
          "hint": "What would you want to hear, sitting in the dark?"
        },
        {
          "ask": "You’ve sent someone to fix a guest’s shower. Are you finished?",
          "options": [
            "No. Call the guest afterwards to check it’s right",
            "Yes, once the plumber’s on the way",
            "Yes, unless they call again"
          ],
          "why": "Coming back shows you cared, and catches it if it’s still not working.",
          "hint": "What’s the fourth step?"
        },
        {
          "ask": "The shower in room 8 has gone cold three times this month, and each guest got a free breakfast. What’s missing?",
          "options": [
            "Fixing the shower",
            "A better breakfast",
            "A sign in the room"
          ],
          "why": "Saying sorry again and again costs more than a plumber. The log shows what to fix.",
          "hint": "What will the fourth guest find?"
        }
      ]
    },
    {
      "code": "HT-08",
      "title": "Safe guests, safe staff",
      "when": "Every shift, and most of all at night",
      "aim": "Keep guests and colleagues safe, handle drink and harassment firmly, and notice when someone may be in danger.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Rooms, corridors, bar, gate"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "What to notice, and who to tell"
        ]
      ],
      "slides": [
        {
          "title": "Look after yourself",
          "points": [
            "**Cleaning a room:** prop the door open and leave your trolley in the doorway. If a guest comes in and you feel uneasy, leave.",
            "**Room service:** hand it over at the door if you’d rather. You don’t have to go in.",
            "A guest who touches you, or says something sexual, is **harassing you.** Leave, and tell your manager. **No guest is worth it.**"
          ],
          "picture": {
            "on": "scene",
            "alt": "Grace leaves a room when a guest makes her uneasy, and her supervisor backs her up",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Her trolley is in the doorway and the door is open.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Guest",
                    "text": "Stay a while. Shut the door.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Grace",
                    "text": "I’ll come back later, sir.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "She leaves, and tells her supervisor."
                  },
                  {
                    "from": "them",
                    "who": "Supervisor",
                    "text": "You did right. Peter and I will do that room from now on."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Room service can stop at the door.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "At the bar",
          "points": [
            "**Check age** if you’re not sure. No ID, no alcohol.",
            "**Know the signs:** loud, slurring, stumbling, spilling. **Slow down first**: water, food, a longer wait.",
            "**Stop kindly, and privately:** “I’ll get you some water, and call you a taxi.” Bring a colleague.",
            "**Never let them drive.** And watch for someone being taken away by a person they don’t seem to know."
          ],
          "picture": {
            "on": "scene",
            "alt": "Sipho stops serving a guest, kindly, with a colleague beside him",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Guest",
                    "text": "Another! I’m driving home, I’m fine.",
                    "mark": 4
                  },
                  {
                    "from": "us",
                    "who": "Sipho",
                    "text": "Water first, my friend, and some food is coming.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Sipho",
                    "text": "I can’t serve you another, but I’ll call you a taxi.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Under 25? Not sure?",
                    "value": "Ask for ID",
                    "mark": 1
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Fire and emergencies",
          "points": [
            "Know **two ways out** from each floor, where the extinguishers are, and where everyone meets.",
            "**In a fire:** raise the alarm, knock and shout on every door as you go, use the **stairs, never the lift**, and don’t go back.",
            "At the meeting place, **use the guest list** to see who’s missing. That’s one more reason to keep the register right.",
            "Keep escape routes **clear**: no trolleys, chairs or locked doors."
          ],
          "picture": {
            "on": "paper",
            "alt": "A fire plan for the second floor, with two ways out and the meeting place",
            "body": [
              {
                "is": "head",
                "title": "Second floor"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Way out 1",
                    "value": "Main stairs",
                    "mark": 1
                  },
                  {
                    "label": "Way out 2",
                    "value": "Back stairs, by room 21",
                    "mark": 1
                  },
                  {
                    "label": "Meet",
                    "value": "Car park, by the big tree",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Alarm, knock, stairs",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Guest list taken by reception",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Back stairs clear",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When someone may be trapped",
          "points": [
            "Hotels are sometimes used to **exploit people, including children.** You may be the only one who notices.",
            "**Signs:** someone who can’t speak for themselves, has no ID or phone, looks afraid, or is always watched. A child with an adult who can’t explain who they are.",
            "Many different visitors to one room; staff always refused, but **more and more towels** asked for.",
            "**Don’t confront anyone.** Tell your manager **now**, write down what you saw, and call the police if someone’s in danger."
          ],
          "careful": "One sign alone may mean nothing. Never judge by looks, clothes or who’s with whom. Report what you saw, and let trained people decide.",
          "picture": {
            "on": "paper",
            "alt": "A note to the duty manager: what was seen, with times, and no guesses",
            "body": [
              {
                "is": "head",
                "title": "To the duty manager",
                "tag": {
                  "text": "Private",
                  "tone": "red",
                  "mark": 1
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "14:10",
                    "value": "Man, 50s, with girl of about 14",
                    "mark": 2
                  },
                  {
                    "text": "14:12",
                    "value": "He answered every question for her",
                    "mark": 2
                  },
                  {
                    "text": "16:00 to 21:00",
                    "value": "6 different visitors, room 18",
                    "mark": 3
                  },
                  {
                    "text": "21:05",
                    "value": "Duty manager told. Police called",
                    "strong": true,
                    "mark": 4
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Confront them"
                  },
                  {
                    "text": "Report it",
                    "main": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Go into a room, or stay in one, where you don’t feel safe.",
        "Serve someone who’s already drunk, or let them drive.",
        "Confront someone you suspect. It can put the victim in more danger."
      ],
      "trouble": [
        [
          "The guest who harassed you is a regular",
          "It changes nothing. Tell your manager, or HR if your manager brushes it off. The course Respect at Work has more."
        ],
        [
          "You’re not sure what you saw",
          "Report it as just that: “I’m not sure, but…”. Checking and finding nothing is a good result."
        ],
        [
          "You’re alone at the desk at night",
          "Keep the main door locked after hours, let people in one at a time, and know who to call."
        ]
      ],
      "rules": [
        "In an emergency call {emergency|The emergency number|112}, then the duty manager on {manager|The duty manager’s number|0803 000 0000}.",
        "If you think someone is being exploited, call {line|The trafficking or child helpline in your country|the police, and the national helpline}.",
        "We serve alcohol only to people aged {age|The drinking age where you are|18} or over."
      ],
      "remember": {
        "rule": "Notice. Don’t confront. Tell someone now.",
        "turn": "Walk both ways out from the floor you work on. Is anything blocking them?"
      },
      "questions": [
        {
          "ask": "You’re cleaning when a guest comes back, closes the door and makes a comment that worries you. What do you do?",
          "options": [
            "Leave straight away and tell your supervisor",
            "Finish quickly, so there’s no complaint",
            "Ask him to sit down while you clean"
          ],
          "why": "Your safety comes before the room. You don’t need a reason you could prove.",
          "hint": "What matters more than a clean room?"
        },
        {
          "ask": "An adult checks in with a frightened-looking child and answers every question for them. What do you do?",
          "options": [
            "Tell the duty manager at once, and write down what you saw",
            "Ask the adult if they’re hurting the child",
            "Refuse them a room and send them away"
          ],
          "why": "Confronting them, or sending them away, can move the child out of reach. Telling someone gets help.",
          "hint": "If they leave, who can help the child?"
        },
        {
          "ask": "The fire alarm goes off. A guest wants to go back for a laptop. What do you say?",
          "options": [
            "“Please keep going, down the stairs. Don’t go back.”",
            "“Be quick.”",
            "“Take the lift, it’s faster.”"
          ],
          "why": "People die going back for things. Lifts can stop, or open onto the fire.",
          "hint": "What’s worth more than a laptop?"
        }
      ]
    }
  ]
}$course$::jsonb, 28, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'hotel-and-restaurant-service'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'hotel-and-restaurant-service';

COMMIT;
