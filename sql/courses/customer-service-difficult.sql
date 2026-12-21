-- Publishes Customer Service: Difficult Situations (customer-service-difficult), 11 lessons, as
-- number 6 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/customer-service-difficult.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('customer-service-difficult', $course${
  "slug": "customer-service-difficult",
  "title": "Customer Service: Difficult Situations",
  "category": "Customer service",
  "summary": "What to do when it goes wrong: anger, apologies, complaints, refunds and the law, saying no, transfers that haven’t landed, abuse, and bad reviews. Best taken after Essentials.",
  "audience": "Front desk, shop floor, phones, chat and delivery",
  "suggestedRoles": [
    "customer service",
    "customer care",
    "front desk",
    "cashier",
    "call centre",
    "supervisor",
    "shop manager"
  ],
  "colour": "indigo",
  "addedOn": "2026-12-22",
  "sample": "D-08",
  "lessons": [
    {
      "code": "D-01",
      "title": "Steady yourself first",
      "when": "You feel your temper or your voice going",
      "aim": "Keep hold of yourself, so you can help the person in front of you and be fair to the next one.",
      "facts": [
        [
          "Who",
          "Everyone who faces customers"
        ],
        [
          "Where",
          "Anywhere"
        ],
        [
          "Takes",
          "5 minutes to learn, 5 seconds to do"
        ],
        [
          "You’ll leave with",
          "A pause that nobody notices"
        ]
      ],
      "slides": [
        {
          "title": "Two minutes after the shouting",
          "points": [
            "Baba Musa did nothing wrong. He got what was meant for someone else.",
            "Two minutes away, and he gets the welcome he deserves."
          ],
          "tip": "Nobody can go from being shouted at to smiling in five seconds. It’s not weakness to need a gap.",
          "picture": {
            "on": "scene",
            "alt": "A customer has just shouted at Ada and left. In the first version she snaps at Baba Musa. In the second she takes two minutes, then welcomes him.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "A customer has just shouted at Ada and walked out."
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Straight on",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "them",
                            "who": "Baba Musa",
                            "text": "Good afternoon. A small question …"
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Yes?! What is it?"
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
                    "title": "Two minutes",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Ada, to Temi",
                            "text": "Cover me for two minutes?"
                          },
                          {
                            "from": "note",
                            "text": "Water. A slow breath."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Good afternoon, sir. You’re welcome."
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
          "title": "What anger does to you",
          "points": [
            "**Your voice** gets faster and louder, so theirs does too.",
            "**Your ears** close. You hear the insult and miss the problem.",
            "**You want to win.** But if you win the argument, you’ve still lost the customer.",
            "**Your body tells you first:** a hot face, a tight jaw, short answers. Learn your own sign."
          ],
          "picture": {
            "on": "scene",
            "alt": "An argument climbs as each person answers more sharply than the last, and Ada notices her own signs",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "This is nonsense!"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "There’s no need to be rude, sir.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "I’m rude? I paid you on Monday!"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "So I should do magic?",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Hot face. Tight jaw. This is the moment to stop.",
                "tone": "amber",
                "mark": 4
              },
              {
                "is": "note",
                "text": "What she missed: he paid on Monday.",
                "tone": "grey",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Pause, then answer",
          "points": [
            "**Breathe out**, slowly, for longer than you breathed in.",
            "**Drop your shoulders** and open your hands.",
            "Say **one short sentence**, slowly: “Let me look at this with you.”",
            "Need longer? Make the pause useful: “Let me get your file.”"
          ],
          "tip": "To the customer it looks like you’re thinking about their problem.",
          "picture": {
            "on": "paper",
            "alt": "A five-second pause in four steps: breathe out, drop your shoulders, one sentence, and a reason to step away",
            "body": [
              {
                "is": "head",
                "title": "Five seconds"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Breathe out",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Shoulders down, hands open",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Let me look at this with you.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’ll get your file. One minute.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Change the story in your head",
          "points": [
            "“He’s so rude” becomes “**he’s been let down twice**”.",
            "“She thinks I’m stupid” becomes “**she’s worried about the money**”.",
            "“They’re attacking me” becomes “**they’re angry at what happened, and I’m the one standing here**”."
          ],
          "tip": "You may be wrong about the reason. It still helps you answer the problem and not the insult.",
          "careful": "This is for anger. Nobody has to put up with insults, threats or touching. That’s lesson D-09.",
          "picture": {
            "on": "paper",
            "alt": "Three angry thoughts, and a calmer way to see each",
            "body": [
              {
                "is": "head",
                "title": "Same customer, new story"
              },
              {
                "is": "table",
                "cols": [
                  "What you think",
                  "What may be true"
                ],
                "rows": [
                  [
                    "“He’s so rude.”",
                    {
                      "text": "He’s been let down twice",
                      "mark": 1
                    }
                  ],
                  [
                    "“She thinks I’m stupid.”",
                    {
                      "text": "She’s worried about the money",
                      "mark": 2
                    }
                  ],
                  [
                    "“They’re attacking me.”",
                    {
                      "text": "I’m the one standing here",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Afterwards",
          "points": [
            "**Step away** for two minutes: water, air, a wall to look at.",
            "**Say it once** to a colleague, then leave it there.",
            "If it was serious, **write it down** while you remember it.",
            "**Start fresh.** The next person has their own story."
          ],
          "careful": "Research links faking a smile all day to burnout. If it’s becoming too much, tell your supervisor early. That’s not a complaint against you.",
          "picture": {
            "on": "scene",
            "alt": "Ada steps away, tells Temi what happened, writes a note and returns to a new customer",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Outside, two minutes",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "That man called me a thief. In front of everyone.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Temi",
                    "text": "That was wrong. You kept your voice down, well done."
                  }
                ]
              },
              {
                "is": "card",
                "title": "Note, 2:15 pm",
                "body": [
                  {
                    "is": "note",
                    "text": "Customer shouted, called me a thief. Temi saw it."
                  }
                ],
                "mark": 3
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good afternoon! You’re welcome.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Answer an insult with an insult.",
        "Take it out on the next customer, or on a colleague.",
        "Tell yourself that being shouted at is just part of the job."
      ],
      "trouble": [
        [
          "You’ve already snapped",
          "“I’m sorry, that was sharp. Let me start again.” Most people will let you."
        ],
        [
          "You’re shaking, or about to cry",
          "“I’ll get a colleague to help you with this.” Then go. That’s allowed."
        ],
        [
          "You can’t leave the counter",
          "Do it small: breathe out, sip some water, look at something far away. Then greet the next person."
        ]
      ],
      "remember": {
        "rule": "Pause, then answer.",
        "turn": "What’s your first sign: a hot face, a fast voice, short answers? Tell one colleague, so they can spot it too."
      },
      "rules": [
        "When you need two minutes, {cover|Who covers for you|the person at the next counter} covers for you. You can go to {place|Where staff can step away|the staff room}.",
        "If it’s been too much, talk to {support|Who to talk to|your supervisor or HR}. It stays private."
      ],
      "questions": [
        {
          "ask": "A customer has just shouted at you and left. A gentle old man is next. What do you do?",
          "options": [
            "Ask a colleague to cover for two minutes",
            "Carry on at once, so you don’t hold him up",
            "Tell him what the last customer did to you"
          ],
          "why": "Two minutes costs less than snapping at someone who did nothing.",
          "hint": "What does he deserve from you?"
        },
        {
          "ask": "You feel your face getting hot. What’s the first thing to do?",
          "options": [
            "Breathe out slowly",
            "Explain your side",
            "Speak a little louder"
          ],
          "why": "The body settles first, and the right words come after it.",
          "hint": "It takes five seconds, and nobody can see it."
        },
        {
          "ask": "From Essentials: the person who can fix it isn’t there. What do you do?",
          "options": [
            "Take it on yourself, and give a time they’ll hear",
            "Ask the customer to come back tomorrow morning",
            "Give them that colleague’s number to call"
          ],
          "why": "Own it until it’s done. The customer shouldn’t have to chase.",
          "hint": "Who should do the next bit of work?"
        }
      ]
    },
    {
      "code": "D-02",
      "title": "Calm an angry customer",
      "when": "Someone is angry about something that went wrong",
      "aim": "Bring the temperature down, so the two of you can fix the problem.",
      "facts": [
        [
          "Who",
          "Anyone who faces customers"
        ],
        [
          "Where",
          "Counter, phone, delivery"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The first sentence to say"
        ]
      ],
      "slides": [
        {
          "title": "Mr Bello’s third visit",
          "points": [
            "“Calm down” has never calmed anyone. And the workshop isn’t in the room. Tunde is.",
            "Ada says what happened to him, and how it feels. Then he can ask for what he needs."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mr Bello is angry on his third visit about a generator. Tunde tells him to calm down and it gets worse. Ada names the problem and he asks what she’ll do.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Third time! Third time! You people are useless!"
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
                            "text": "Sir, calm down. It’s the workshop."
                          },
                          {
                            "from": "them",
                            "who": "Mr Bello",
                            "text": "Don’t tell me to calm down!"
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
                            "text": "You’ve come three times, and the generator still isn’t ready. I’d be upset too."
                          },
                          {
                            "from": "them",
                            "who": "Mr Bello",
                            "text": "So what are you going to do about it?"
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
          "title": "Let them finish",
          "points": [
            "**Say nothing until they stop.** If you interrupt, they start again from the top.",
            "No “but”, no “actually”, no “that’s not true”. Not yet.",
            "Show you’re listening: nod, and write down the facts.",
            "Listen for what they want underneath: the generator, an answer, or some respect."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mr Bello speaks without being interrupted while Ada writes down three facts",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "I paid ₦60,000! You said Tuesday, then Thursday. My freezer is off, all my fish has spoiled, and nobody called me!",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "Ada nods, and writes.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "What she wrote",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Promised Tuesday, then Thursday"
                      },
                      {
                        "text": "Lost the food in his freezer"
                      },
                      {
                        "text": "Nobody called him",
                        "value": "",
                        "strong": true,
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
          "title": "Voice, face, space",
          "points": [
            "**Voice:** calm and clear, and a little slower than theirs.",
            "**Face:** look at them, a little to one side, with your hands where they can see them.",
            "**Space:** more than an arm’s length. Never touch someone who’s angry, even kindly.",
            "Move somewhere quieter, if you can: “Let’s sit down and sort this out.”"
          ],
          "tip": "If people are watching or filming, change nothing. You’re already doing it right.",
          "picture": {
            "on": "paper",
            "alt": "How to stand and speak: slower voice, facing them slightly to one side, more than an arm’s length away, somewhere quieter",
            "body": [
              {
                "is": "head",
                "title": "Before you say a word"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Voice: slower and lower than theirs",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Hands open, where they can see them",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "More than an arm’s length away",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Two chairs, away from the crowd",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Name it, then do one thing",
          "points": [
            "**Name what happened, and how it feels.** Use their facts: three visits, spoiled food, no call.",
            "That isn’t taking the blame. It’s showing you’ve understood.",
            "**Then do one thing now, where they can see it.** Pick up the phone. Open the file.",
            "Say what you’re doing while you do it."
          ],
          "careful": "Don’t say “I understand” on its own. Say what you understand.",
          "picture": {
            "on": "scene",
            "alt": "Ada names Mr Bello’s three visits and spoiled food, then calls the workshop in front of him and says what she’s doing",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Three visits, a freezer full of spoiled fish, and nobody rang you. I’d be upset too.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Exactly!"
                  },
                  {
                    "from": "note",
                    "text": "She picks up the phone.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m calling the workshop now, on speaker, so we both hear the answer.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Give them a way out",
          "points": [
            "Offer **a choice of two things** you can really do.",
            "Choosing gives them back some control, and a way to stop shouting without losing face.",
            "Agree it, then **say it back**: who, what, when.",
            "Going round in circles? **Bring your manager in**, and tell the story yourself so they don’t have to."
          ],
          "careful": "If it turns into insults, threats or touching, it isn’t a complaint any more. Go to lesson D-09.",
          "picture": {
            "on": "scene",
            "alt": "Ada offers Mr Bello a loan generator or his deposit back, he chooses, and she repeats what’s agreed",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can lend you one of ours till Friday, or return your deposit today. Which would help more?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Lend me one. But Friday must be Friday."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "A loan generator now. Yours by Friday noon. And I’ll call you on Thursday myself.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Thank you. You’re the first person to listen."
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say “calm down”.",
        "Raise your voice to match theirs.",
        "Promise anything just to end the noise."
      ],
      "trouble": [
        [
          "They won’t stop",
          "Say their name and one thing you’ll do: “Mr Bello, I’m calling the workshop now.” Then do it."
        ],
        [
          "“I want your manager!”",
          "“Yes. I’ll call the manager now, and explain it so you don’t have to say it all again.”"
        ],
        [
          "They’re angry about something you can’t change",
          "Say so once, then say what you can do. That’s lesson D-07."
        ]
      ],
      "remember": {
        "rule": "Hear it, name it, do one thing.",
        "turn": "Think of the last angry customer you had. Write the one sentence that would have named their problem."
      },
      "rules": [
        "If you need help with an angry customer, call {who|Who to call|the duty manager, on extension 2}.",
        "On the spot, you can offer {offer|What staff can offer on the spot|a loan unit, free delivery, or up to ₦5,000 off}."
      ],
      "questions": [
        {
          "ask": "A customer is shouting about a third wasted visit. What do you say when he stops?",
          "options": [
            "“Three visits and it’s still not ready. I’d be upset too.”",
            "“Please calm down, sir, so that I can help you.”",
            "“I understand, but it’s the workshop that’s late.”"
          ],
          "why": "He knows you heard him. “Calm down” and “but” both tell him you didn’t.",
          "hint": "Which one uses his own facts?"
        },
        {
          "ask": "You’ve named the problem. What next?",
          "options": [
            "Do one thing about it now, where he can see",
            "Explain how the delay happened, step by step",
            "Ask him to fill in the complaint form first"
          ],
          "why": "Seeing something happen calms people more than hearing about it.",
          "hint": "He’s heard a lot of words already."
        },
        {
          "ask": "From an earlier lesson: which is a calmer story to tell yourself about him?",
          "options": [
            "“He’s been let down twice.”",
            "“He’s doing it for the crowd.”",
            "“He’s always been difficult.”"
          ],
          "why": "It points you at the problem, and not at the person.",
          "hint": "Which one tells you what to fix?"
        }
      ]
    },
    {
      "code": "D-03",
      "title": "Say sorry properly",
      "when": "Your company got it wrong",
      "aim": "Give an apology that people believe, because something comes with it.",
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
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "An apology in three lines"
        ]
      ],
      "slides": [
        {
          "title": "The cake that came too late",
          "points": [
            "An “if”, a “but” and an excuse. By the end, nobody has said that anything went wrong.",
            "What happened, whose mistake it was, and what’s being done about it. Then why."
          ],
          "picture": {
            "on": "scene",
            "alt": "A wedding cake arrived three hours late. Tunde’s apology is full of excuses. Ada owns it, says what she’s doing and then explains.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Bride’s sister",
                    "text": "The cake came after we’d cut a bread roll for the photos!"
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
                            "text": "We’re sorry if you were upset, but traffic was terrible. Please forgive us."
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
                            "text": "I promised two o’clock and it came at five. That was our mistake."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "You’ll have the full ₦120,000 back today. The driver left too late."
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
          "title": "First, own it",
          "points": [
            "Say exactly what went wrong: “**I gave you the wrong date.**”",
            "Say whose it was: “I” or “we”. Never “they”.",
            "Say what it cost them: “You had to take the photos without it.”"
          ],
          "tip": "In studies of apologies, admitting the mistake mattered most, and offering to repair it came next. Asking for forgiveness mattered least.",
          "picture": {
            "on": "scene",
            "alt": "Ada says what went wrong, whose mistake it was, and what it cost the customer",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I promised two o’clock. It came at five.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "That was our mistake.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You had to take your wedding photos without a cake, and you can’t take them again.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Bride’s sister",
                    "text": "No. We can’t."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Then fix it, then explain it",
          "points": [
            "**What you’ll do, and by when.** The bigger the harm, the more this matters.",
            "**Explain in one sentence**, after the fix. If it comes first, it sounds like an excuse.",
            "Say what will stop it happening again, but only if it’s true."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada gives the fix with a time, a one-line reason, and what will change",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "My manager has approved the full ₦120,000. You’ll have it by four today.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "The driver had two drops before yours, and left late.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "From this week, wedding cakes go out first, on their own.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What to leave out",
          "points": [
            "“**But**” wipes out everything before it.",
            "“**If** you were upset”: they were. Don’t doubt it.",
            "“**My colleague** forgot”: to them, you’re one company.",
            "“**Please forgive us**” asks them to do something for you.",
            "Sorry, sorry, sorry. Once is enough, if you mean it."
          ],
          "picture": {
            "on": "paper",
            "alt": "An apology with five phrases to cross out: but, if, my colleague, please forgive us, and repeated sorry",
            "body": [
              {
                "is": "head",
                "title": "Cross these out"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "“Sorry, but the traffic …”",
                    "value": "but",
                    "mark": 1,
                    "small": "Say: “It came three hours late.”"
                  },
                  {
                    "text": "“If you were upset …”",
                    "value": "if",
                    "mark": 2,
                    "small": "Say: “You had every right to be upset.”"
                  },
                  {
                    "text": "“My colleague forgot.”",
                    "value": "them",
                    "mark": 3,
                    "small": "Say: “We forgot.”"
                  },
                  {
                    "text": "“Please forgive us.”",
                    "value": "asking",
                    "mark": 4,
                    "small": "Say: “I’ll put it right today.”"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Match it to the size of the mistake",
          "points": [
            "**A small wait:** “Thank you for waiting” often works better than “sorry”.",
            "**A real mistake:** own it, fix it, explain it.",
            "**Someone is hurt, or has lost a lot:** get help first, and call your manager. Be kind, and don’t guess at the cause."
          ],
          "careful": "With something serious, words before action can make it worse. Do something first.",
          "picture": {
            "on": "paper",
            "alt": "Three sizes of mistake and what each needs, from a five-minute wait to an injury",
            "body": [
              {
                "is": "head",
                "title": "How big is it?"
              },
              {
                "is": "table",
                "cols": [
                  "What happened",
                  "What to do"
                ],
                "rows": [
                  [
                    "Five minutes in a queue",
                    {
                      "text": "“Thank you for waiting.”",
                      "mark": 1
                    }
                  ],
                  [
                    "Wrong size, late delivery",
                    {
                      "text": "Own it, fix it, explain it",
                      "mark": 2
                    }
                  ],
                  [
                    "Someone slipped and is hurt",
                    {
                      "text": "Help first. Call the manager",
                      "mark": 3,
                      "red": true
                    }
                  ]
                ],
                "widths": [
                  1,
                  1.2
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Apologise for how they feel. Apologise for what happened.",
        "Promise compensation you can’t approve.",
        "Say sorry, and then do nothing."
      ],
      "trouble": [
        [
          "You don’t know yet if it was your fault",
          "You can still care: “That’s not what should have happened. I’m finding out why now, and I’ll call you by three.”"
        ],
        [
          "They won’t accept it",
          "Don’t beg. “I understand.” Then do what you said you’d do, on time."
        ],
        [
          "It was partly their mistake",
          "Own your part and fix it. You don’t have to list theirs."
        ]
      ],
      "remember": {
        "rule": "Own it, fix it, explain it.",
        "turn": "Take the last apology you gave. Cross out every “but” and “if”. What’s left?"
      },
      "rules": [
        "To put something right, you can offer {offer|What staff may offer|free delivery, or 10% off the next order}.",
        "Anything more is approved by {approver|Who approves compensation|the branch manager}, usually {approve_time|How long approval takes|the same day}."
      ],
      "questions": [
        {
          "ask": "A delivery came three hours late. Which apology is best?",
          "options": [
            "“I said two, and it came at five. You’ll have your money back today.”",
            "“We’re so sorry if this upset you. Traffic was really bad today.”",
            "“Please forgive us. My colleague gave the driver the wrong time.”"
          ],
          "why": "It says what went wrong, and what’s being done. The others doubt, excuse and blame.",
          "hint": "Look for “if”, “but” and “my colleague”."
        },
        {
          "ask": "When do you explain why it happened?",
          "options": [
            "After you’ve said what you’ll do about it",
            "First, so that they understand the problem",
            "Only when they ask you to put it in writing"
          ],
          "why": "After the fix it’s information. Before it, it’s an excuse.",
          "hint": "Own it, then what?"
        },
        {
          "ask": "From an earlier lesson: an angry customer has just stopped talking. What do you do first?",
          "options": [
            "Name what happened, in their own facts",
            "Offer a discount before they start again",
            "Point out the part they’ve got wrong"
          ],
          "why": "Hear it, name it, then do one thing.",
          "hint": "What tells them that you listened?"
        }
      ]
    },
    {
      "code": "D-04",
      "title": "Take a complaint",
      "when": "Someone tells you they’re not happy",
      "aim": "Turn a complaint into something the company can act on, and make sure the customer hears back.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, phone, chat, home visits"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Five facts to write down"
        ]
      ],
      "slides": [
        {
          "title": "“Don’t worry, forget it”",
          "points": [
            "It sounds like the problem is over. It’s the customer who’s over.",
            "Ada asks once more, and finds out about four calls that nobody returned."
          ],
          "tip": "Most unhappy people never say anything. The one who does is doing you a favour.",
          "picture": {
            "on": "scene",
            "alt": "Mrs Okafor says forget it and heads for the door. Tunde lets her go. Ada asks what happened and learns she’s called four times.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Don’t worry. Forget it."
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
                            "text": "OK ma. Have a nice day!"
                          },
                          {
                            "from": "note",
                            "text": "She never comes back. Nobody knows why."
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
                            "text": "I’d really like to know. What happened?"
                          },
                          {
                            "from": "them",
                            "who": "Mrs Okafor",
                            "text": "I’ve called four times about my refund."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "Thank you for telling me. Let me write it down."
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
          "title": "Thank them, then get the facts",
          "points": [
            "Say “**thank you for telling me**”, and mean it.",
            "Ask what happened, when, and who they spoke to.",
            "Ask **what they’d like to happen**. It’s often less than you fear.",
            "Don’t defend, explain or decide yet. You’re only listening."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada thanks Mrs Okafor, asks when and who, and asks what she’d like to happen",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Thank you for telling me.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "When did you first call? Who did you speak to?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "On the 8th. A man. He said he’d ring me back."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "What would you like to happen now?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "My ₦12,000. And for someone to answer the phone."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Write it down the same day",
          "points": [
            "**In their words.** “He said he’d ring and he didn’t”, not “communication issue”.",
            "With a **reference**, the date and your name.",
            "Read it back: “Have I got that right?”",
            "In the company’s complaints record, not your own notebook. Do it even if you’ve already fixed it."
          ],
          "tip": "One complaint is a bad day. The same one eight times is something the company can stop.",
          "picture": {
            "on": "paper",
            "alt": "A complaint form with a reference, the customer’s own words, what she wants, and who wrote it",
            "body": [
              {
                "is": "head",
                "title": "Complaint",
                "tag": {
                  "text": "No. 0117",
                  "tone": "blue",
                  "mark": 2
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Customer",
                    "value": "Mrs Okafor, 0800 000 0011"
                  },
                  {
                    "label": "What happened",
                    "value": "“I’ve called four times. He said he’d ring back and he didn’t.”",
                    "mark": 1
                  },
                  {
                    "label": "She’d like",
                    "value": "₦12,000 back, and calls answered"
                  },
                  {
                    "label": "Read back to her",
                    "value": "Yes",
                    "mark": 3
                  },
                  {
                    "label": "Written by",
                    "value": "Ada, 21 December",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Say who, when, and what until then",
          "points": [
            "**Who** is handling it, by name.",
            "**When** they’ll hear. You’ll call that day, even if there’s no answer yet.",
            "**What happens until then:** a loan, a hold, a pause on what they owe.",
            "Send them the reference in writing."
          ],
          "picture": {
            "on": "phone",
            "alt": "A message to Mrs Okafor with the reference, who’s handling it, when she’ll hear and what happens until then",
            "body": [
              {
                "is": "head",
                "title": "Mrs Okafor"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Your complaint is number 0117.",
                    "mark": 4
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Mr Adeyemi, the branch manager, has it today.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’ll call you by 5 pm on Wednesday, whatever happens.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Until then, I’ve kept your points and paused the reminder messages.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Thank you, Ada."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Make it safe to complain",
          "points": [
            "**It’s free.** No fee, and no “bring a lawyer”.",
            "**It’s private.** Only the people who need to fix it get to see it.",
            "**It’s never held against them.** Same welcome the next time.",
            "Any way they like: in person, by phone, by WhatsApp, or through someone who speaks for them.",
            "Not happy with the answer? Tell them who they can go to next."
          ],
          "careful": "A complaint about a colleague goes to the manager, not to that colleague.",
          "picture": {
            "on": "paper",
            "alt": "A notice to customers saying that complaining is free, private, never held against them and open to everyone",
            "body": [
              {
                "is": "head",
                "title": "Tell us when we get it wrong"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "It’s free",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "It’s private",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "We’ll treat you the same next time",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Counter, phone, WhatsApp, or send someone",
                    "on": true,
                    "mark": 4
                  },
                  {
                    "text": "Still not happy? Ask for the next step",
                    "on": true,
                    "mark": 5
                  }
                ]
              },
              {
                "is": "note",
                "text": "This follows the international standard for complaints."
              }
            ]
          }
        }
      ],
      "never": [
        "“Are you sure?”",
        "Warn the colleague it’s about before the manager knows.",
        "Close a complaint without calling the customer."
      ],
      "trouble": [
        [
          "They don’t want to give their name",
          "Take it anyway. Write down what happened and when, and tell them how to find out what was done."
        ],
        [
          "It’s about you",
          "Thank them, and get someone else to write it down. It’s fairer to both of you."
        ],
        [
          "It’s the same complaint again",
          "Link the two references, and tell your manager it’s come back. The first fix didn’t work."
        ]
      ],
      "remember": {
        "rule": "Thank them, write it down, give a date.",
        "turn": "Think of a complaint you fixed and never wrote down. Write it down today."
      },
      "rules": [
        "We record complaints in {where|Where complaints are recorded|the complaints book at the front desk}.",
        "Every complaint gets an answer within {days|How soon to reply|three working days}. The person who decides is {decider|Who decides|the branch manager}.",
        "If they’re still not happy, the next step is {next_step|Where they can go next|the head of operations, then the FCCPC}."
      ],
      "questions": [
        {
          "ask": "A customer says “Don’t worry, forget it” and turns to go. What do you say?",
          "options": [
            "“I’d really like to know. What happened?”",
            "“All right then. Have a lovely day!”",
            "“You can write to our head office.”"
          ],
          "why": "You get one more chance to hear it. After the door closes, you don’t.",
          "hint": "Is the problem over, or is the customer?"
        },
        {
          "ask": "You fixed the problem on the spot. Do you still write it down?",
          "options": [
            "Yes, or nobody sees that it keeps happening",
            "No, because the customer is happy now",
            "Only if it cost the company some money"
          ],
          "why": "You fixed it for one person. The record is how it gets fixed for everyone.",
          "hint": "What if six colleagues fixed the same thing this week?"
        },
        {
          "ask": "From an earlier lesson: which word wipes out an apology?",
          "options": [
            "“But”",
            "“Today”",
            "“Mistake”"
          ],
          "why": "“Sorry, but …” means “not really sorry”.",
          "hint": "It usually comes just before the traffic."
        }
      ]
    },
    {
      "code": "D-05",
      "title": "What the law gives them",
      "when": "Something comes back, or is cancelled",
      "aim": "Know what customers have a right to in Nigeria, so you never turn away someone the law protects.",
      "facts": [
        [
          "Who",
          "Anyone who handles returns"
        ],
        [
          "Where",
          "Counter, phone, delivery"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "The law",
          "Consumer Protection Act, 2018"
        ]
      ],
      "slides": [
        {
          "title": "The iron, three weeks later",
          "points": [
            "The sign is on the wall. It still can’t take away a right the law gives him.",
            "Ada knows the law, so it takes one sentence, and nobody has to fight."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mr Bello returns an iron that stopped working after three weeks. Tunde points to a no refund sign. Ada offers a repair, a new one or a refund.",
            "body": [
              {
                "is": "note",
                "text": "No refund after payment",
                "tone": "red"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "I bought this three weeks ago. It’s stopped working."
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
                            "text": "Read the sign, sir."
                          },
                          {
                            "from": "them",
                            "who": "Mr Bello",
                            "text": "And the law says?"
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
                            "text": "I’m sorry about that. We’ll repair it, change it or refund you. Let me test it with you."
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
          "title": "It’s faulty: three months",
          "points": [
            "Goods must be good quality, in working order, safe, and last a reasonable time.",
            "If they’re not, the customer can bring them back **within three months** of getting them.",
            "The company must **repair it, replace it or refund the price**.",
            "It’s at the **company’s cost**, including getting it back to you."
          ],
          "tip": "The law doesn’t say who picks between the three. Ask what they’d prefer, then follow your company’s rule.",
          "picture": {
            "on": "paper",
            "alt": "A returns note for a faulty iron, inside three months, with the three things the company can do",
            "body": [
              {
                "is": "head",
                "title": "Return",
                "tag": {
                  "text": "Faulty",
                  "tone": "red",
                  "mark": 1
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Item",
                    "value": "Iron. No heat after three weeks"
                  },
                  {
                    "label": "Bought",
                    "value": "30 November"
                  },
                  {
                    "label": "Three months ends",
                    "value": "28 February",
                    "mark": 2
                  },
                  {
                    "label": "Transport and testing",
                    "value": "We pay",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Repair, replace or refund",
                    "value": "He’d prefer a new one",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "It isn’t what they were told",
          "points": [
            "**Not right for the job they told you about:** a full refund, if they come back within a reasonable time.",
            "**Not what was described,** and they couldn’t check it before delivery: the same.",
            "So a phone case ordered from a picture that fits the wrong phone comes back for a full refund."
          ],
          "careful": "This is why you write down what they said it was for (E-03), and why pictures and descriptions must be true.",
          "picture": {
            "on": "scene",
            "alt": "Two returns that must be refunded in full: a pump that can’t reach the second floor as asked, and a blue dress that arrived green",
            "body": [
              {
                "is": "table",
                "cols": [
                  "What they said or saw",
                  "What they got",
                  ""
                ],
                "rows": [
                  [
                    "“It’s to pump water to the second floor”",
                    "It only reaches the first",
                    {
                      "tag": {
                        "text": "Full refund",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "A blue dress, in the picture",
                    "A green one, by delivery",
                    {
                      "tag": {
                        "text": "Full refund",
                        "tone": "green",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "“Fits Galaxy A15”",
                    "It fits the A05",
                    {
                      "tag": {
                        "text": "Full refund",
                        "tone": "green",
                        "mark": 3
                      }
                    }
                  ]
                ],
                "widths": [
                  1.5,
                  1.2,
                  0.9
                ]
              }
            ]
          }
        },
        {
          "title": "What a sign can’t do",
          "points": [
            "“**No refund after payment**” is void when goods are faulty or not as described.",
            "“**You break it, you buy it**”: an honest accident with goods on display isn’t their bill. Recklessness is different.",
            "You can’t make people leave an **ID or bank card**, or sign their rights away."
          ],
          "careful": "A change of mind isn’t a fault. There, your company’s own policy decides.",
          "picture": {
            "on": "paper",
            "alt": "Three shop signs, what the law says about each, and a sign that is fine",
            "body": [
              {
                "is": "head",
                "title": "Signs on the wall"
              },
              {
                "is": "table",
                "cols": [
                  "The sign",
                  ""
                ],
                "rows": [
                  [
                    "“No refund after payment”",
                    {
                      "tag": {
                        "text": "Void for faults",
                        "tone": "red",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "“You break it, you buy it”",
                    {
                      "tag": {
                        "text": "Not for accidents",
                        "tone": "red",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "“Leave your ID to view”",
                    {
                      "tag": {
                        "text": "Not allowed",
                        "tone": "red",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    "“Changed your mind? 7 days, unused”",
                    {
                      "tag": {
                        "text": "Fine",
                        "tone": "green"
                      }
                    }
                  ]
                ],
                "widths": [
                  1.6,
                  1
                ]
              }
            ]
          }
        },
        {
          "title": "Bookings and services",
          "points": [
            "**They cancel a booking or order:** they can. You may keep a fair charge, but not everything by default.",
            "**No charge at all** if they can’t come because the person it was for has died or is in hospital.",
            "**The service was poor:** put it right, or give back a fair part of the price.",
            "**It’ll be late:** they have a right to be told in good time."
          ],
          "picture": {
            "on": "paper",
            "alt": "Four bookings and what each customer is owed, from a fair cancellation charge to part of the price back",
            "body": [
              {
                "is": "head",
                "title": "This week"
              },
              {
                "is": "table",
                "cols": [
                  "What happened",
                  "What we do"
                ],
                "rows": [
                  [
                    "Cancelled the hall, a month ahead",
                    {
                      "text": "Small charge. Refund the rest",
                      "mark": 1
                    }
                  ],
                  [
                    "Father in hospital, party off",
                    {
                      "text": "Refund everything",
                      "mark": 2
                    }
                  ],
                  [
                    "One room left unpainted",
                    {
                      "text": "Finish it, or part refund",
                      "mark": 3
                    }
                  ],
                  [
                    "Repair two days behind",
                    {
                      "text": "Call today",
                      "mark": 4
                    }
                  ]
                ],
                "widths": [
                  1.2,
                  1.2
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say “read the sign” to someone with a faulty item.",
        "Charge a customer to test, collect or send back faulty goods.",
        "Tell someone they have no rights because they lost the receipt."
      ],
      "trouble": [
        [
          "You think they broke it themselves",
          "Don’t accuse. “Let’s test it together.” If you still aren’t sure, take it in and give a date for an answer."
        ],
        [
          "It’s been four months",
          "The three months have passed, but a guarantee may still cover it. Check it before you say no."
        ],
        [
          "They say “I’ll report you to the FCCPC”",
          "Stay polite. It’s their right. “You can, and I’d still like to put this right today.” Then call your manager."
        ]
      ],
      "remember": {
        "rule": "A sign can’t cancel a right.",
        "turn": "Read every sign and receipt in your workplace today. Does any of them say something the law doesn’t allow?"
      },
      "rules": [
        "For a change of mind, our policy is {returns|Your returns policy for a change of mind|back within 7 days, unused, with proof of purchase}.",
        "Refunds are approved by {approver|Who approves refunds|the duty manager}, and paid within {refund_time|How long refunds take|two working days}.",
        "If a customer cancels a booking, we keep {cancel|Your cancellation charge|10%, or nothing with two weeks’ notice}."
      ],
      "questions": [
        {
          "ask": "An iron stops working after three weeks. The sign says “No refund after payment”. What can the customer have?",
          "options": [
            "A repair, a new one or a refund",
            "Nothing, as the sign was on show",
            "Half of the price, as it’s been used"
          ],
          "why": "Faulty goods can come back within three months, and a sign can’t change that.",
          "hint": "Which is stronger, the sign or the law?"
        },
        {
          "ask": "A customer bought the right shirt, and it’s fine, but they’ve gone off the colour. What decides?",
          "options": [
            "Your company’s returns policy",
            "The three-month rule in the Act",
            "Whoever is at the counter that day"
          ],
          "why": "The law covers faults and wrong descriptions. A change of mind is up to the company.",
          "hint": "Is anything wrong with the shirt?"
        },
        {
          "ask": "From an earlier lesson: what do you tell someone when you take their complaint?",
          "options": [
            "Who has it, when they’ll hear, and what happens until then",
            "That it’s been noted, and somebody will be in touch soon",
            "That complaints usually take a while to be looked at"
          ],
          "why": "Those three things mean they don’t have to chase you.",
          "hint": "What did Ada write to Mrs Okafor?"
        }
      ]
    },
    {
      "code": "D-06",
      "title": "Put it right",
      "when": "You’ve agreed that something went wrong",
      "aim": "Agree a fix that fits the problem, do it when you said, and make sure it worked.",
      "facts": [
        [
          "Who",
          "Anyone who can offer a fix"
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
          "One question to ask before you offer"
        ]
      ],
      "slides": [
        {
          "title": "The wrong name on the cake",
          "points": [
            "Tunde offered what was easy for him. Money doesn’t help at four o’clock.",
            "Ada asked. It took 20 minutes, some icing and a dispatch rider."
          ],
          "tip": "The right fix is often smaller than the one you’d have guessed.",
          "picture": {
            "on": "scene",
            "alt": "A birthday cake says Tolu, not Tobi, two hours before the party. Tunde offers a discount. Ada asks what would put it right.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mother",
                    "text": "It says Tolu. My son is Tobi! The party is at six!"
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
                            "text": "Sorry ma. 20% off your next cake."
                          },
                          {
                            "from": "them",
                            "who": "Mother",
                            "text": "Next cake?!"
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
                            "text": "What would put this right for you?"
                          },
                          {
                            "from": "them",
                            "who": "Mother",
                            "text": "Just the right name, before six."
                          },
                          {
                            "from": "us",
                            "who": "Ada",
                            "text": "I’ll send our baker to you now. Where are you?"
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
          "title": "Ask before you offer",
          "points": [
            "Ask: “**What would put this right for you?**” Then wait.",
            "Listen for what matters: time, money, or being taken seriously.",
            "If they ask for something you can do, **do it**. Don’t bargain them down."
          ],
          "picture": {
            "on": "scene",
            "alt": "Three customers with the same late order each want something different when they’re asked",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "What would put this right for you?",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Same late order",
                  "What matters"
                ],
                "rows": [
                  [
                    "“I need it before Friday.”",
                    {
                      "text": "Time",
                      "mark": 2
                    }
                  ],
                  [
                    "“I paid for next-day delivery.”",
                    {
                      "text": "Money: the ₦2,000",
                      "mark": 2
                    }
                  ],
                  [
                    "“Somebody should have told me.”",
                    {
                      "text": "Respect: a call, and a name",
                      "mark": 2
                    }
                  ]
                ],
                "widths": [
                  1.3,
                  1
                ]
              }
            ]
          }
        },
        {
          "title": "Offer what fits",
          "points": [
            "**Do it again**, properly.",
            "**Repair or replace** what’s broken.",
            "**Refund**, all or part.",
            "**Make up for the trouble**, if it cost them time or money.",
            "Know your limit, and go above it only with approval."
          ],
          "careful": "Vouchers and discounts aren’t a fix. If something is broken, fix that first.",
          "picture": {
            "on": "paper",
            "alt": "Four kinds of fix with an example for each, and the limit staff can approve",
            "body": [
              {
                "is": "head",
                "title": "What can I offer?",
                "tag": {
                  "text": "Your limit",
                  "tone": "amber",
                  "mark": 5
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Do it again",
                    "value": "Ice the cake again",
                    "mark": 1
                  },
                  {
                    "text": "Repair or replace",
                    "value": "New iron, same model",
                    "mark": 2
                  },
                  {
                    "text": "Refund",
                    "value": "The delivery fee",
                    "mark": 3
                  },
                  {
                    "text": "Make up for the trouble",
                    "value": "Pay for the taxi they took",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Explain the decision",
          "points": [
            "Say what you’ve decided and why, in plain words.",
            "If it’s a no, say it kindly, and say what you can do.",
            "Tell them who they can ask, if they don’t agree."
          ],
          "picture": {
            "on": "scene",
            "alt": "Ada explains a part refund, why it isn’t the full amount, and who can look at it again",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "We’re refunding the delivery and half of the cake. That’s ₦14,500.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It isn’t the full price, because the cake was right in the end and you used it.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "If that doesn’t seem fair, Mr Adeyemi can look at it again. Shall I ask?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mother",
                    "text": "No, that’s fair. Tobi loved it."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Do it, then check",
          "points": [
            "Do it **when you said** you would. A late fix is a second mistake.",
            "Then call: “**Did it arrive? Is it right?**”",
            "Write down what you did, and what it cost."
          ],
          "careful": "Don’t count on a great rescue to win people over. Studies show it leaves them happier, but doesn’t reliably bring them back. Getting it right first does.",
          "picture": {
            "on": "scene",
            "alt": "Ada calls after the party to check the cake was right and the money arrived, and closes the complaint",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "5:20 pm: baker at the house",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Did the name come out right?",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mother",
                    "text": "Perfect. Everyone sang."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "And the ₦14,500? You should have it by now.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mother",
                    "text": "Yes, it came."
                  }
                ]
              },
              {
                "is": "note",
                "text": "No. 0121, closed. Name redone, ₦14,500 refunded.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Offer a voucher before you’ve offered a fix.",
        "Make them ask twice for money you’ve agreed to pay.",
        "Say “that’s the best I can do” when someone else could do more."
      ],
      "trouble": [
        [
          "They ask for much more than it’s worth",
          "Don’t laugh or argue. Say what you can do and why, and offer your manager’s decision."
        ],
        [
          "You can’t fix it in time",
          "Say so now. “I can’t get there before six. I can send you a plain cake from Ikeja in 40 minutes. Would that help?”"
        ],
        [
          "The refund hasn’t arrived",
          "Don’t tell them to check with their bank and wait. Get the proof of payment, and send it to them."
        ]
      ],
      "remember": {
        "rule": "Ask, agree, do it, check.",
        "turn": "What’s the last thing you put right? Call that customer today, and ask if it worked."
      },
      "rules": [
        "Without approval, you can spend up to ₦{staff_limit|Staff limit to put something right|5,000} to put something right.",
        "{manager|Who approves more|The duty manager} can approve up to ₦{manager_limit|That person’s limit|50,000}.",
        "Refunds reach the customer within {refund_time|How long refunds take|two working days}."
      ],
      "questions": [
        {
          "ask": "The cake has the wrong name, two hours before the party. What do you say first?",
          "options": [
            "“What would put this right for you?”",
            "“We can give you 20% off your next one.”",
            "“Who took your order? Was it one of us?”"
          ],
          "why": "They know what they need. It may be easier than anything you’d have offered.",
          "hint": "Who knows best what would help?"
        },
        {
          "ask": "You’ve sent the refund. What’s left to do?",
          "options": [
            "Call to check it arrived, and write it up",
            "Nothing, as the money is on its way",
            "Ask them to leave you a good review"
          ],
          "why": "It’s only closed when the customer says it is.",
          "hint": "How do you know it worked?"
        },
        {
          "ask": "From an earlier lesson: a faulty iron comes back after three weeks. Who pays to send it for testing?",
          "options": [
            "The company",
            "The customer",
            "They share it equally"
          ],
          "why": "Faulty goods come back at the company’s cost and risk.",
          "hint": "Whose iron was faulty?"
        }
      ]
    },
    {
      "code": "D-07",
      "title": "Say no and keep the customer",
      "when": "Someone asks for what you can’t give",
      "aim": "Say no clearly and kindly, once, and leave them with something you can do.",
      "facts": [
        [
          "Who",
          "Anyone who’s asked for discounts, credit or favours"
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
          "A no in three parts"
        ]
      ],
      "slides": [
        {
          "title": "“But we’re family”",
          "points": [
            "Three reasons, and Chief answers each of them. A list of reasons sounds like a negotiation.",
            "One reason, said kindly, then something Ada can do. There’s nothing left to argue about."
          ],
          "picture": {
            "on": "scene",
            "alt": "A regular customer asks for credit. Tunde gives several weak reasons and gets drawn into an argument. Ada says no once and offers a way to pay in parts.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Chief Ade",
                    "text": "Give it to me now, I’ll pay you at month end. We’re family!"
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
                            "text": "Ah, Chief, my manager isn’t around, and the system … and last time …"
                          },
                          {
                            "from": "them",
                            "who": "Chief Ade",
                            "text": "Then call your manager. What about last time?"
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
                            "text": "I can’t give credit, Chief. It’s the same for everyone. I can hold it for you till Friday with ₦10,000 down."
                          },
                          {
                            "from": "them",
                            "who": "Chief Ade",
                            "text": "Hmm. Hold it, then."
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
          "title": "A no in three parts",
          "points": [
            "**What I can’t do.** Clearly, in the first sentence.",
            "**Why.** One true reason, in one line.",
            "**What I can do.** Something real, that helps with what they need.",
            "Say it **once**. If they ask again, use the same words, just as kindly."
          ],
          "careful": "“I’ll see what I can do” isn’t a no. It’s a promise you’ll have to break later.",
          "picture": {
            "on": "scene",
            "alt": "Ada says what she can’t do, why, and what she can do, then repeats it kindly when asked again",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can’t deliver today.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "The last van left at three.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can put you first tomorrow, by nine.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Please now, try for me."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can’t today. You’ll be first tomorrow, by nine.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Haggling",
          "points": [
            "**Know your lowest price** before you start, and never go under it.",
            "**Trade, don’t drop.** “I can’t do ₦40,000, but I can add free delivery.”",
            "Every discount gets something back: two instead of one, cash today, collect it yourself.",
            "Give the next customer the same deal, if they ask for the same thing."
          ],
          "tip": "If you drop the price at once, they wonder what the real one was.",
          "picture": {
            "on": "scene",
            "alt": "Mr Bello asks for ₦40,000. Ada offers free delivery and then a price for two",
            "body": [
              {
                "is": "card",
                "title": "Before you start",
                "body": [
                  {
                    "is": "facts",
                    "items": [
                      {
                        "label": "Price",
                        "value": "₦45,000"
                      },
                      {
                        "label": "The lowest I can go",
                        "value": "₦43,000",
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
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "₦40,000, last."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I can’t do ₦40,000. I can add free delivery.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "And if I take two?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "₦43,000 each, and free delivery.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "“Do you know who I am?”",
          "points": [
            "**Same rule, same respect**, whoever they are.",
            "Be glad to see them. Being firm isn’t being cold.",
            "Don’t test it: no “and so?”, and no asking them to prove it.",
            "**Bring in your manager for a decision**, not to get rid of someone. Explain it first."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer says he knows the chairman. Ada stays warm, keeps the rule, and offers to ask the manager",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Do you know who I am? I know your chairman!"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You’re very welcome here, sir.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "The limit’s the same for everyone, so I can’t go higher myself.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "My manager can decide. I’ll explain it, so you don’t have to.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Say yes to get rid of someone.",
        "Hide behind “the system won’t let me”, if it isn’t true.",
        "Give a friend what you’ve just refused a stranger."
      ],
      "trouble": [
        [
          "They keep asking",
          "Same words, same tone. Then: “I’ve told you what I can do. Would you like it, or some time to think?”"
        ],
        [
          "Your manager says yes after you said no",
          "Don’t argue in front of the customer. Afterwards, ask what the rule should be next time."
        ],
        [
          "You already said yes, and you shouldn’t have",
          "Tell them now: “I told you something I can’t do. I’m sorry. This is what I can do.” Then tell your manager."
        ]
      ],
      "remember": {
        "rule": "What I can’t, why, what I can.",
        "turn": "What do people ask you for most often that you have to refuse? Write your three-part no."
      },
      "rules": [
        "You can give up to {discount|Discount staff can give|5%} off. Above that, ask {approver|Who approves more|the duty manager}.",
        "Credit: {credit|Your rule on credit|none. We hold goods for a week with a deposit}.",
        "Only {exceptions|Who can make an exception|the branch manager} can make an exception, and it’s written down."
      ],
      "questions": [
        {
          "ask": "A regular customer wants to pay at month end. You don’t give credit. What do you say?",
          "options": [
            "“I can’t give credit. I can hold it for you till Friday.”",
            "“Let me see what I can do. Check with me tomorrow.”",
            "“Last time you paid late, and my manager was angry.”"
          ],
          "why": "It’s clear, it’s kind, and there’s still a way for them to get what they need.",
          "hint": "What you can’t, and then what you can."
        },
        {
          "ask": "Someone wants ₦5,000 off. Your limit is ₦2,000. What’s a good answer?",
          "options": [
            "“I can’t do that, but I can add free delivery.”",
            "“OK, just this once. Please don’t tell anyone.”",
            "“That’s already the last price. Take it or leave it.”"
          ],
          "why": "You’ve traded, not dropped. They’ve gained something, and so have you.",
          "hint": "What could you give that isn’t money?"
        },
        {
          "ask": "From an earlier lesson: what do you ask before you offer a fix?",
          "options": [
            "“What would put this right for you?”",
            "“How much did you pay for it in all?”",
            "“Would you take a voucher for it?”"
          ],
          "why": "They may want something much easier than what you were about to give.",
          "hint": "What did Ada ask Tobi’s mother?"
        }
      ]
    },
    {
      "code": "D-08",
      "title": "The transfer hasn’t landed",
      "when": "A customer shows an alert, but the money isn’t in your account",
      "aim": "Check every transfer in the company’s own account before goods leave, without treating an honest customer like a thief.",
      "facts": [
        [
          "Who",
          "Anyone who takes payment"
        ],
        [
          "Where",
          "Counter, WhatsApp, delivery"
        ],
        [
          "Takes",
          "7 minutes to learn, 2 to do"
        ],
        [
          "You’ll leave with",
          "What to say while you check"
        ]
      ],
      "slides": [
        {
          "title": "Two ways to get it wrong",
          "points": [
            "**Too hard.** Mr Bello’s money was real, and the bank was slow. Now the whole shop has turned to look at him.",
            "**Too soft.** This alert came from an app. At closing, the account is ₦45,000 short.",
            "**Just right.** Same check for everyone, and the blender goes nowhere until it’s paid for."
          ],
          "picture": {
            "on": "scene",
            "alt": "Three ways to answer “I’ve sent it, see the alert”: accusing the customer, letting the goods go, and checking politely while keeping the goods aside",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "I’ve sent it. ₦45,000. See the alert."
                  }
                ]
              },
              {
                "is": "card",
                "title": "Too hard",
                "body": [
                  {
                    "is": "chat",
                    "items": [
                      {
                        "from": "us",
                        "who": "Tunde",
                        "text": "We’ve seen nothing. People do this to us every day."
                      },
                      {
                        "from": "them",
                        "who": "Mr Bello",
                        "text": "So I’m a thief?"
                      }
                    ]
                  }
                ],
                "mark": 1,
                "way": "wrong"
              },
              {
                "is": "card",
                "title": "Too soft",
                "body": [
                  {
                    "is": "chat",
                    "items": [
                      {
                        "from": "us",
                        "who": "Kemi",
                        "text": "Thank you sir. Here’s your blender!"
                      }
                    ]
                  }
                ],
                "mark": 2,
                "way": "wrong"
              },
              {
                "is": "card",
                "title": "Just right",
                "body": [
                  {
                    "is": "chat",
                    "items": [
                      {
                        "from": "us",
                        "who": "Ada",
                        "text": "Thank you, Mr Bello. I’m checking our account now. It takes a minute or two."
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
          "title": "What counts as paid",
          "points": [
            "Only money showing in **our** account. Open the bank app, or ask the person who can.",
            "Match three things: the **amount**, the **sender’s name** and the **time**.",
            "A text, a screenshot or a “Successful” receipt proves nothing. Apps can make all three.",
            "Don’t call a number or open a link they give you to confirm it."
          ],
          "careful": "Once the goods have gone, checking is too late.",
          "picture": {
            "on": "phone",
            "alt": "The company’s bank app, with one transfer that matches on amount, name and time, and a screenshot that proves nothing",
            "body": [
              {
                "is": "head",
                "title": "Our account",
                "tag": {
                  "text": "Company phone",
                  "tone": "blue",
                  "mark": 1
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "B. BELLO",
                    "value": "+ ₦45,000",
                    "mark": 2,
                    "small": "Today, 4:12 pm",
                    "strong": true
                  },
                  {
                    "text": "N. EZE",
                    "value": "+ ₦12,000",
                    "small": "Today, 1:40 pm"
                  }
                ]
              },
              {
                "is": "file",
                "name": "Screenshot: “Successful”",
                "text": "From the customer",
                "mark": 3
              },
              {
                "is": "note",
                "text": "“Call this number to confirm”",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "While you check",
          "points": [
            "Say **what you’re doing and how long** it takes.",
            "Put the goods aside **with their name on**.",
            "Give a choice: **wait, pay another way, or collect it later**.",
            "Use the same words with everyone, your regulars too."
          ],
          "tip": "Say “I’m checking our account”, not “I’m checking if you really paid”. It’s the same check. It doesn’t mean the same thing.",
          "picture": {
            "on": "scene",
            "alt": "Ada says what she’s checking, puts the blender aside with Mr Bello’s name on it, and gives him three choices",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m checking our account. It takes a minute or two.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It hasn’t shown yet. Your blender’s here, with your name on it.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You can wait, pay by card, or collect it when the money lands. Which is easiest?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Let me try my card."
                  }
                ]
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "facts",
                    "items": [
                      {
                        "label": "On the shelf behind",
                        "value": "MR BELLO, blender",
                        "mark": 2
                      }
                    ]
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Still nothing",
          "points": [
            "Say that banks can be slow, and ask them to check that **their own account was debited**.",
            "Write it in the transfer book: name, phone, amount, time, and the bank it came from.",
            "Give **a time you’ll call**, and call then, even with no news.",
            "Never hold their phone, ID or bank card."
          ],
          "tip": "If they get loud, use “hear it, name it, do one thing”, and call your supervisor.",
          "picture": {
            "on": "scene",
            "alt": "Mr Bello’s card fails too. Ada stays kind, keeps the rule, writes the transfer in the book and promises a call",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Do you know how long I’ve been buying here?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "A long time, and I’m glad. I do this check for everyone."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’ll call you myself by five. Is this still your number?",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "Transfer book",
                "body": [
                  {
                    "is": "facts",
                    "items": [
                      {
                        "label": "Mr Bello, 0800 000 0022",
                        "value": "₦45,000"
                      },
                      {
                        "label": "Sent 3:35 pm",
                        "value": "From his Access account"
                      }
                    ]
                  }
                ],
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "How it ends",
          "points": [
            "The money lands at **4:12**. Ada matches the amount, the name and the time.",
            "She **calls him first**, before he has to ask.",
            "He sends his driver. She checks the driver’s name with him before she hands it over."
          ],
          "tip": "Next week he pays by transfer again. Nobody made him feel like a thief, and nobody lost ₦45,000.",
          "picture": {
            "on": "scene",
            "alt": "The money arrives, Ada calls Mr Bello, and he sends his driver to collect",
            "body": [
              {
                "is": "note",
                "text": "+ ₦45,000 from B. BELLO, 4:12 pm",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Mr Bello, it’s Ada. It’s landed. Your blender’s ready.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Good. I’ll send my driver."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "What’s the driver’s name, please?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mr Bello",
                    "text": "Sunday. Thank you, Ada."
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Release goods on a text, a screenshot or a receipt.",
        "Say “fake” or “fraud” to a customer before you know.",
        "Hold someone’s phone, ID or bank card, or ask for a PIN."
      ],
      "trouble": [
        [
          "The goods have gone, and the money never came",
          "Tell your supervisor at once. Write down the name, number, time and what was taken. The company calls its bank."
        ],
        [
          "They sent too much, and want the extra in cash",
          "Don’t pay it from the till. Confirm the money landed, then send the extra back to the account it came from, with approval."
        ],
        [
          "“Your boss has seen it. Release it.”",
          "Call your boss on the number you already have, not one they give you."
        ]
      ],
      "remember": {
        "rule": "No credit, no goods, no quarrel.",
        "turn": "Think of the last time a transfer was slow. Write the first sentence you’ll say next time."
      },
      "rules": [
        "Transfers are paid into {account|Account name and bank|Lekki Store Ltd, with the order number as the reference}.",
        "{checker|Who can see the account|The cashier and the duty manager} can see the account and confirm a payment.",
        "Unpaid goods are held for {hold|How long goods are held|48 hours}. If nobody can check the account, {nobody|What to do if nobody can check|the goods stay here, and we call the customer}."
      ],
      "questions": [
        {
          "ask": "A regular customer shows you a debit alert, but your account shows nothing. What do you do?",
          "options": [
            "Keep the goods aside, and call when it lands",
            "Release the goods, because you know them",
            "Take a photo of the alert, and release them"
          ],
          "why": "The money may well be on its way. The goods wait here until it arrives.",
          "hint": "What does an alert prove?"
        },
        {
          "ask": "Which of these proves that a customer has paid?",
          "options": [
            "The money showing in the company’s account",
            "A debit alert on the customer’s own phone",
            "A receipt that says “Successful” at the top"
          ],
          "why": "Apps can make alerts and receipts. They can’t put money in your account.",
          "hint": "Which one can’t be made up?"
        },
        {
          "ask": "From an earlier lesson: the network is down, and people are queuing. What do you tell them?",
          "options": [
            "Why there’s a wait, how long, and what they can do",
            "That it’s the bank, and it isn’t the company’s fault",
            "Nothing yet, until you know a little more about it"
          ],
          "why": "Why, how long, what next. It’s the same for one slow transfer.",
          "hint": "Three things, from the lesson on waits."
        }
      ]
    },
    {
      "code": "D-09",
      "title": "Abuse and threats",
      "when": "Someone insults, threatens or touches you",
      "aim": "Know where the line is, get yourself safe, and get help. No sale is worth more than you are.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Counter, phone, deliveries, home visits"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "Remember",
          "You’re allowed to leave"
        ]
      ],
      "slides": [
        {
          "title": "Where the line is",
          "points": [
            "**Shouting about a problem is a complaint.** Use “hear it, name it, do one thing”.",
            "**Insults about you**, your body, tribe, faith or family are abuse.",
            "**Threats**, sexual comments, following you, or taking pictures of you to scare you are abuse.",
            "**Any touch you didn’t agree to** is over the line, however small."
          ],
          "tip": "You don’t have to be sure. If it feels wrong, treat it as wrong.",
          "picture": {
            "on": "paper",
            "alt": "Four things a customer might do: one is a complaint, and three are abuse",
            "body": [
              {
                "is": "head",
                "title": "Complaint or abuse?"
              },
              {
                "is": "table",
                "cols": [
                  "What they say or do",
                  ""
                ],
                "rows": [
                  [
                    "“Your service is rubbish! Third time!”",
                    {
                      "tag": {
                        "text": "Complaint",
                        "tone": "blue",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "“You’re as stupid as you look.”",
                    {
                      "tag": {
                        "text": "Abuse",
                        "tone": "red",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "“I know what time you close.”",
                    {
                      "tag": {
                        "text": "Abuse",
                        "tone": "red",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    "Holds your wrist, smiling",
                    {
                      "tag": {
                        "text": "Abuse",
                        "tone": "red",
                        "mark": 4
                      }
                    }
                  ]
                ],
                "widths": [
                  1.9,
                  1
                ]
              }
            ]
          }
        },
        {
          "title": "Say it once",
          "points": [
            "Calmly: “**I want to help you. I can’t while you’re insulting me.**”",
            "If they stop, carry on as if nothing happened.",
            "If they don’t, end it: “I’m going to stop here. My manager will speak to you.”",
            "On the phone: “I’m ending this call now.” Then do, and write it down."
          ],
          "careful": "You only need to warn someone about insults. For a threat or a touch, skip this and get away.",
          "picture": {
            "on": "scene",
            "alt": "Ada tells a customer once that she can’t help while being insulted, and when it goes on she ends it and gets her manager",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Are you deaf, or just stupid?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I want to help you. I can’t while you’re insulting me.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Stupid girl!"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m going to stop here. My manager will speak to you.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "If it feels unsafe, go",
          "points": [
            "**Trust the feeling.** You don’t need proof, and you don’t need permission.",
            "Have a reason ready: “**I need to check with my manager.**” It gets you out of the room.",
            "Go where there are people. Use your code word, so a colleague knows.",
            "In danger? Get out and **call 112**."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer comments on Ada’s body and touches her arm. She steps back, says she needs to check something, and uses the code word with Temi",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Such a fine body, hidden behind a counter …"
                  },
                  {
                    "from": "note",
                    "text": "He puts a hand on her arm. She steps back.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I need to check with my manager.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada, to Temi",
                    "text": "Temi, have you seen the red file?",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "“The red file” is their code word. Temi comes at once."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Stay out of reach",
          "points": [
            "Keep **more than an arm’s length** away, with something between you if you can.",
            "**Never block the door.** Let them leave.",
            "Don’t chase, grab or touch them, even over stolen goods.",
            "At someone’s home, stay near the way out, and don’t go in if you’re not sure."
          ],
          "careful": "Goods can be replaced. Let them go, remember the face, and call for help.",
          "picture": {
            "on": "paper",
            "alt": "Four things to do with your body: keep a distance, leave the door clear, don’t chase, stay near the way out",
            "body": [
              {
                "is": "head",
                "title": "Where to stand"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "An arm’s length, and the counter between us",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Door clear, so they can go",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Not chasing anyone",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "On a home visit: I can see the way out",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Report it the same day",
          "points": [
            "Write what was said and done, when, who saw it, and **their exact words**.",
            "Tell your manager or HR, even if it was “only words”.",
            "**Ask for what you need:** a break, a lift home, not to serve that person again.",
            "If you saw it happen to a colleague, go to them, and be their witness."
          ],
          "tip": "Being abused isn’t part of the job, and reporting it never counts against you.",
          "picture": {
            "on": "paper",
            "alt": "An incident report with the exact words, the time, a witness, and what Ada asked for",
            "body": [
              {
                "is": "head",
                "title": "Incident",
                "tag": {
                  "text": "Same day",
                  "tone": "green",
                  "mark": 2
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "When",
                    "value": "21 December, 3:20 pm"
                  },
                  {
                    "label": "What",
                    "value": "Comment on my body. Hand on my arm",
                    "mark": 1
                  },
                  {
                    "label": "Saw it",
                    "value": "Temi",
                    "mark": 4
                  },
                  {
                    "label": "Told",
                    "value": "Mr Adeyemi and HR, 3:45 pm",
                    "mark": 2
                  },
                  {
                    "label": "I’ve asked for",
                    "value": "Not to serve him again. A lift tonight",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Stay because “the customer is always right”.",
        "Meet a customer alone to sort it out after hours.",
        "Tell a colleague to laugh it off."
      ],
      "trouble": [
        [
          "It’s a big customer",
          "It makes no difference. Report it the same way. Whether to keep them is the company’s decision, and never yours to put up with."
        ],
        [
          "You froze and said nothing",
          "That’s normal, and it isn’t your fault. Report it now. It still counts."
        ],
        [
          "It keeps happening in messages",
          "Don’t reply. Keep the messages, take screenshots, and give them to your manager."
        ]
      ],
      "remember": {
        "rule": "Safe first, service second.",
        "turn": "Agree a code word with the person you work next to. Do it before you go home today."
      },
      "rules": [
        "If you feel unsafe, call {who|Who to call at once|the duty manager on extension 2, or security at the gate}. Our code word is {code|Your code word for help|“the red file”}.",
        "Report it to {report|Who to report to|your manager or HR} the same day.",
        "A customer is refused service when {ban|When a customer is banned|they threaten or touch anyone who works here}."
      ],
      "questions": [
        {
          "ask": "A customer puts his hand on your arm and won’t let go of the joke. What do you do?",
          "options": [
            "Step away: “I need to check with my manager.”",
            "Laugh it off, as he hasn’t really hurt you",
            "Finish serving him first, and report it later"
          ],
          "why": "You need a reason to leave, not his agreement. Then get help and write it down.",
          "hint": "Safe first. What comes second?"
        },
        {
          "ask": "Someone runs out with a phone from the counter. What do you do?",
          "options": [
            "Let them go, remember the face, and call for help",
            "Run after them before they can reach the gate",
            "Lock the door quickly, so that they can’t get out"
          ],
          "why": "A phone can be replaced. Chasing or trapping someone is how people get hurt.",
          "hint": "What can’t be replaced?"
        },
        {
          "ask": "From an earlier lesson: Chief wants credit, and you don’t give it. What do you say?",
          "options": [
            "What you can’t do, why, and what you can do",
            "That you’ll see, and he should ask you tomorrow",
            "That it’s the manager’s fault, and not yours"
          ],
          "why": "Once, kindly, with something real at the end.",
          "hint": "Three parts."
        }
      ]
    },
    {
      "code": "D-10",
      "title": "Reviews and public posts",
      "when": "Someone writes about your company where others can see",
      "aim": "Answer in public in a way that helps the person who wrote it, and everyone else who’s reading.",
      "facts": [
        [
          "Who",
          "Whoever may reply for the company"
        ],
        [
          "Where",
          "Google, Instagram, X, Facebook"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A reply in four lines"
        ]
      ],
      "slides": [
        {
          "title": "“SCAMMERS. Don’t buy here!”",
          "points": [
            "Tunde argues in front of everyone, and tells the world what she ordered.",
            "Ada answers for the forty people reading as well as the one who wrote it."
          ],
          "tip": "People don’t expect a company never to get it wrong. They look at what it does next.",
          "picture": {
            "on": "scene",
            "alt": "A public post calls the company scammers. Tunde argues and shares order details. Ada thanks her, owns the delay, says what’s happening and moves it to a private message.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Public post, 40 comments",
                    "text": "SCAMMERS! Paid ₦35,000 two weeks ago, nothing. Don’t buy here!"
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
                            "who": "Store",
                            "text": "Madam, stop lying! You ordered the pink wig on the 6th and gave us a wrong address!"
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
                            "who": "Store",
                            "text": "Two weeks is far too long, and I’m sorry. I’m finding your order now. I’ve sent you a message so we can sort it out today. Ada"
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
          "title": "A reply in four lines",
          "points": [
            "**Thank them**, or say you’re sorry, for something exact.",
            "**Own what’s true.** If you don’t know yet, say you’re finding out.",
            "**Say what you’re doing**, and by when.",
            "**Move it somewhere private**, and sign with a real name."
          ],
          "picture": {
            "on": "phone",
            "alt": "A public reply with the four parts marked: thanks, owning it, what’s being done, and moving to a private message",
            "body": [
              {
                "is": "head",
                "title": "Reply to Ngozi"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Thank",
                    "text": "Thank you for telling us, Ngozi.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Own",
                    "text": "You were promised Friday, and it didn’t come.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Do",
                    "text": "I’m with our dispatch team now. You’ll hear by four.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Move",
                    "text": "I’ve sent you a private message for your order number. Ada",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Answer the good ones too",
          "points": [
            "Thank them for **something they said**, not “thanks for the love”.",
            "Tell the colleague they praised. Better still, give a shoutout.",
            "Go back to a bad one once it’s fixed: “Glad it arrived today, Ngozi.”"
          ],
          "tip": "A study of hotels found that the ones that started replying to reviews got better ratings, and more of them.",
          "picture": {
            "on": "phone",
            "alt": "A reply to a good review that names what the customer liked, and an update under a bad one that’s been fixed",
            "body": [
              {
                "is": "head",
                "title": "Reviews"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Dr Eze, five stars",
                    "text": "Ada waited while I tried four sizes!"
                  },
                  {
                    "from": "us",
                    "who": "Store",
                    "text": "Thank you, Dr Eze. I’ve told Ada. She says the 42 was worth it.",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Shoutout sent to Ada",
                "tone": "green",
                "mark": 2
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Store",
                    "text": "Glad it arrived today, Ngozi. Ada",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What never goes in public",
          "points": [
            "Anyone’s **order, address, number or balance**, even if they posted it first.",
            "**An argument.** One reply, then private. Don’t answer every comment.",
            "**A guess** about who they are, or whether they’re really a customer.",
            "**A fake review**, for you or against someone else. Never write one or ask for one."
          ],
          "careful": "To use a customer’s words in an advert, you need their permission in writing. That’s the law.",
          "picture": {
            "on": "paper",
            "alt": "A checklist to read before posting a reply, with a fake review crossed out",
            "body": [
              {
                "is": "head",
                "title": "Before you press Post"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "No order, address or number in it",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "It’s one reply, not an argument",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "I’m not guessing who they are",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "“Can you all leave five stars from your own phones?”  No.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Someone’s filming you",
          "points": [
            "**Carry on being helpful.** The video will show that.",
            "Don’t grab the phone, cover it, or tell them to delete it.",
            "Speak to the customer, not the camera.",
            "If other customers can be seen, ask politely: “Could you keep the others out of it, please?”",
            "Tell your manager straight away, before it’s online."
          ],
          "picture": {
            "on": "scene",
            "alt": "A bystander films while Ada helps an angry customer. She keeps going, and asks that other customers are left out",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Man with a phone",
                    "text": "I’m filming this. Everybody will see!"
                  },
                  {
                    "from": "us",
                    "who": "Ada, to Mr Bello",
                    "text": "I’m calling the workshop now, sir.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Could you keep the other customers out of it, please? Thank you.",
                    "mark": 4
                  },
                  {
                    "from": "note",
                    "text": "What the video shows: someone doing her job well."
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Reply while you’re angry.",
        "Delete a complaint because it looks bad.",
        "Answer for the company from your own account."
      ],
      "trouble": [
        [
          "The post isn’t true",
          "Don’t say “lies”. “We can’t find this order, and we’d like to. Please send us the number.” Readers will understand."
        ],
        [
          "It’s spreading fast",
          "One clear reply, pinned if you can. Tell your manager, and don’t answer each comment."
        ],
        [
          "It’s about you by name",
          "Don’t reply yourself. Tell your manager, and let someone else answer."
        ]
      ],
      "remember": {
        "rule": "Thank, own, move it private.",
        "turn": "Find a review of your company that nobody answered. Write the four lines, and show them to whoever may reply."
      },
      "rules": [
        "Only {who|Who may reply in public|the customer care lead} may reply for the company in public, within {time|How fast to reply|four hours, 8 am to 8 pm}.",
        "We move conversations to {private|Where you move them|WhatsApp on 0800 000 0000}.",
        "If a post is spreading, tell {escalate|Who to tell|the operations manager} at once."
      ],
      "questions": [
        {
          "ask": "A post says “SCAMMERS!” about an order that’s two weeks late. Which reply is best?",
          "options": [
            "“Two weeks is too long. I’m on it, and I’ve messaged you. Ada”",
            "“We’re a registered company, and we’ve been here for ten years!”",
            "“You gave the wrong address on the 6th. Check your own message.”"
          ],
          "why": "It owns the delay, says what’s happening, and moves the details out of sight.",
          "hint": "What would the other forty readers think of each one?"
        },
        {
          "ask": "Your manager asks everyone to post five stars from their own phones. What’s wrong with that?",
          "options": [
            "They’re fake reviews, and they mislead customers",
            "Nothing is wrong, as you all know the company",
            "It’s only wrong if you give it fewer than five"
          ],
          "why": "People choose with their money because of reviews. Ask real customers for honest ones.",
          "hint": "Who’s reading them, and what do they think they are?"
        },
        {
          "ask": "From an earlier lesson: a customer says “I know what time you close.” Is that a complaint?",
          "options": [
            "No, it’s a threat. Get away, and tell someone",
            "Yes, so thank them and write it down for later",
            "Neither, so just carry on serving them"
          ],
          "why": "You don’t have to be sure. If it feels wrong, treat it as wrong.",
          "hint": "How would you feel, walking to the bus?"
        }
      ]
    },
    {
      "code": "D-11",
      "title": "The hardest day",
      "when": "After the other ten lessons",
      "aim": "Follow Ada through a day when everything goes wrong, and see how one good choice early on makes the next one easier.",
      "facts": [
        [
          "Who",
          "Everyone who’s done D-01 to D-10"
        ],
        [
          "Where",
          "Lekki Store, the Saturday before Christmas"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "What to do first, when it’s all urgent"
        ]
      ],
      "slides": [
        {
          "title": "9:05 Two of you, no light",
          "points": [
            "Two colleagues are sick and the power has gone. **Tell people before they ask:** why, how long, what next.",
            "**Agree who does what.** Temi takes the queue, and Ada takes the problems.",
            "Call the manager **now**, not at noon when you’re drowning."
          ],
          "tip": "Asking for help at nine is planning. Asking at one is an emergency.",
          "picture": {
            "on": "scene",
            "alt": "Ada tells the waiting customers about the power cut, splits the work with Temi and calls her manager early",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Good morning, everyone. The light’s gone, so it’s cash or transfer until about ten. You can wait, or leave me your number.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada, to Temi",
                    "text": "You take the queue, I’ll take the problems.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada, on the phone",
                    "text": "Mr Adeyemi, there are two of us today. Can you send one person by eleven?",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "10:40 The hamper that isn’t there",
          "points": [
            "A hamper promised for today has gone missing. **Hear it, name it, do one thing.**",
            "**Own it** in one sentence. No “but the dispatch rider”.",
            "**Ask what would put it right** before you offer.",
            "**Write it down today**, with a reference, however busy you are."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mrs Okafor’s hamper for her in-laws is missing. Ada names it, owns it, asks what would help, and records it",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "My in-laws arrive at two! Where’s my hamper?"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You need it by two, and it isn’t here. We’ve lost it, and that’s our mistake.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "What would put this right for you?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Mrs Okafor",
                    "text": "Any hamper! As long as it’s beautiful."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’ll pack it myself now. Ten minutes.",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "No. 0126. Hamper lost. New one packed, 10:55. Find out why.",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "12:20 “I’ve sent it!”",
          "points": [
            "The shop is full, and a ₦180,000 transfer isn’t showing. **Nothing leaves until it’s in our account.**",
            "**Same words for everyone:** “I’m checking our account now.”",
            "He wants his money’s worth of attention. **Give a choice**, and a time you’ll look again."
          ],
          "careful": "A busy shop is when fake alerts work best. “Everybody’s waiting, just give it to me” is a reason to slow down.",
          "picture": {
            "on": "scene",
            "alt": "A customer in a hurry shows an alert for ₦180,000 on a busy day. Ada checks, keeps the goods aside and offers a choice",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "I’ve sent ₦180,000. My car’s blocking the road!"
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I’m checking our account now. One minute.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "It isn’t there yet. I’ve put everything aside for you.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "You can move the car and come back, or pay by card. I’ll look again in ten minutes.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "3:15 Over the line",
          "points": [
            "He’s back, and there’s still no money. Now he’s calling Temi names and leaning over the counter.",
            "**Say it once.** “I want to help you. I can’t while you’re insulting my colleague.”",
            "He bangs the counter. **That’s enough.** Use the code word, and step back.",
            "**Leave the door clear**, and let him go. Then write it down."
          ],
          "picture": {
            "on": "scene",
            "alt": "The customer insults Temi and bangs the counter. Ada warns once, then uses the code word, steps back and lets him leave",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Useless girl! Give me my things!",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "I want to help you. I can’t while you’re insulting my colleague.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "He bangs the counter with his fist."
                  },
                  {
                    "from": "us",
                    "who": "Ada",
                    "text": "Mr Adeyemi, we need the red file, please.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "Everyone steps back. The door is open. He goes.",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "6:30 After closing",
          "points": [
            "**Look after each other first.** Sit down. Say what happened, once.",
            "**Finish the reports:** the hamper, the transfer, the man at the counter.",
            "The ₦180,000 never came. **The goods are still here.**",
            "Tomorrow’s promises: read them, and give each one a name."
          ],
          "tip": "It was a terrible day, and nobody got hurt, nobody was cheated, and Mrs Okafor’s in-laws had a beautiful hamper.",
          "picture": {
            "on": "paper",
            "alt": "The end of the day: three reports written, goods still on the shelf, tomorrow’s promises each with a name",
            "body": [
              {
                "is": "head",
                "title": "Saturday, 6:30 pm"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Temi all right? A lift home arranged",
                    "on": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "0126, lost hamper",
                    "value": "Written up",
                    "mark": 2
                  },
                  {
                    "text": "₦180,000 transfer",
                    "value": "Never came",
                    "mark": 3
                  },
                  {
                    "text": "Man at the counter",
                    "value": "Told HR, 3:40 pm",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Monday, 9 am: Dr Eze’s call",
                    "value": "Ada",
                    "mark": 4
                  },
                  {
                    "label": "Monday, noon: 26 chairs",
                    "value": "Temi",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        }
      ],
      "remember": {
        "rule": "Safe first. Then one thing at a time.",
        "turn": "What was your hardest day this year? With what you know now, what would you do first?"
      },
      "rules": [
        "When we’re short of people, we call {short|Who to call when short-staffed|the branch manager} before {short_time|By what time|10 am}.",
        "After a hard day, {after|What happens after a hard day|the manager calls each person who was on}."
      ],
      "questions": [
        {
          "ask": "It’s nine, there are two of you, and the light has gone. When do you call your manager?",
          "options": [
            "Now, while there’s still time to send someone",
            "When the queue gets longer than ten people",
            "At closing, with a full report of the day"
          ],
          "why": "At nine they can help. By one they can only say sorry.",
          "hint": "When is help still useful?"
        },
        {
          "ask": "The shop is packed, and someone is rushing you to release goods on an alert. What does the rush tell you?",
          "options": [
            "To slow down, and check your account",
            "To be quick, as others are waiting",
            "To trust them, as nobody would lie here"
          ],
          "why": "Honest people get hurried too. The check is the same, and it protects everyone.",
          "hint": "When do fake alerts work best?"
        },
        {
          "ask": "A lost hamper, an insult to Temi and a slow transfer all come at once. What’s first?",
          "options": [
            "Temi, then the hamper, then the transfer",
            "The transfer, as it’s the most money",
            "The hamper, as she came in first"
          ],
          "why": "Safe first, service second. Then what can’t wait, then what can.",
          "hint": "Which one is about a person’s safety?"
        }
      ]
    }
  ]
}$course$::jsonb, 6, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'customer-service-difficult'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'customer-service-difficult';

COMMIT;
