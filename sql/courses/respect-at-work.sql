-- Publishes Respect at Work (respect-at-work), 8 lessons, as
-- number 10 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/respect-at-work.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('respect-at-work', $course${
  "slug": "respect-at-work",
  "title": "Respect at Work",
  "category": "Compliance",
  "summary": "What respect at work looks like, and what to do when it’s missing: sexual harassment, bullying, discrimination, banter that goes too far, what to do if it happens to you or in front of you, and how managers handle a complaint.",
  "audience": "Everyone at work, with a lesson for managers",
  "suggestedRoles": [
    "all staff",
    "manager",
    "supervisor",
    "team lead",
    "hr",
    "officer",
    "sales",
    "customer service"
  ],
  "colour": "clay",
  "addedOn": "2026-12-21",
  "sample": "RW-05",
  "lessons": [
    {
      "code": "RW-01",
      "title": "What respect at work looks like",
      "when": "Every working day",
      "aim": "Know the standard of behaviour everyone is owed at work, where it applies, and why the effect of what you do matters more than what you meant.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Office, shop floor, chats, events"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "One test for any behaviour"
        ]
      ],
      "slides": [
        {
          "title": "Everyone is owed dignity",
          "points": [
            "Everyone at work should be able to do their job **without being humiliated, frightened, harassed or treated unfairly.**",
            "That applies to everyone: cleaners and directors, new starters and old hands, staff, customers and suppliers.",
            "Respect isn’t the same as liking everyone. It’s how you treat people, especially the ones you don’t agree with."
          ],
          "picture": {
            "on": "paper",
            "alt": "A company’s respect standard: everyone can work without being humiliated, frightened, harassed or treated unfairly",
            "body": [
              {
                "is": "head",
                "title": "Our standard"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Nobody is humiliated or shouted down",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Nobody is frightened or threatened",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Nobody is harassed, in person or online",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Everyone is judged on their work",
                    "on": true,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "For every role, from the gate to the boardroom.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Impact matters more than intent",
          "points": [
            "“I was only joking” doesn’t undo the effect. **What matters is how it was received**, and whether a reasonable person would see why.",
            "If someone tells you something you said hurt, the right answer is “I’m sorry, I won’t do it again”, not “you’re too sensitive”.",
            "You won’t always know how something lands. When someone tells you, believe them."
          ],
          "picture": {
            "on": "scene",
            "alt": "Femi makes a comment about Amaka’s accent in a meeting. She tells him later it hurt. One version of Femi argues; the other apologises.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Amaka",
                    "text": "Femi, the comment about my accent in the meeting hurt.",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Argues",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Femi",
                            "text": "It was a joke. You’re too sensitive."
                          }
                        ]
                      }
                    ],
                    "mark": 2,
                    "way": "wrong"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Apologises",
                    "body": [
                      {
                        "is": "chat",
                        "items": [
                          {
                            "from": "us",
                            "who": "Femi",
                            "text": "I’m sorry. I won’t do that again."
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
          "title": "Work is wherever work happens",
          "points": [
            "The standard applies **at the office or site, in work chats and groups, on calls, at work events and parties**, and when travelling for work.",
            "A message sent at midnight from your own phone to a colleague is still work, if it’s about work or a colleague.",
            "It also applies to how you treat customers and suppliers, and how they treat you."
          ],
          "picture": {
            "on": "paper",
            "alt": "The places the standard applies: office, shop floor, work WhatsApp groups, calls, the end-of-year party and work trips",
            "body": [
              {
                "is": "head",
                "title": "Where the standard applies"
              },
              {
                "is": "table",
                "cols": [
                  "Place",
                  "Applies?"
                ],
                "rows": [
                  [
                    "Office and shop floor",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Work WhatsApp groups and calls",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "End-of-year party",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Work trip to Abuja",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Message to a colleague at midnight",
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green",
                        "mark": 2
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Customers and suppliers too, both ways.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Excuse hurtful behaviour as “just a joke”.",
        "Treat someone with less respect because of their role.",
        "Think the standard stops when you leave the building."
      ],
      "trouble": [
        [
          "You think someone is overreacting",
          "Ask yourself whether a reasonable person in their position could feel the same. Usually, yes."
        ],
        [
          "A customer is disrespectful to you",
          "You’re owed respect too. Tell your supervisor; the company should deal with it."
        ],
        [
          "You’re not sure if something is okay",
          "Use the test in RW-05, or ask HR in confidence."
        ]
      ],
      "remember": {
        "rule": "Dignity for everyone, everywhere work happens.",
        "turn": "Think of one place your team works that isn’t the office, like a group chat. Does the standard hold there?"
      },
      "rules": [
        "Our respect at work policy is {where|Where the policy is kept|in Centa HR, under Documents}."
      ],
      "questions": [
        {
          "ask": "Femi says his comment was only a joke. Does that settle it?",
          "options": [
            "No. What matters is its effect, and whether a reasonable person would see why",
            "Yes. If he didn’t mean harm, it isn’t a problem",
            "Only if other people laughed too"
          ],
          "why": "Intent doesn’t undo impact. The right response is to apologise and stop.",
          "hint": "Does meaning well change how Amaka felt?"
        },
        {
          "ask": "Where does the respect at work standard apply?",
          "options": [
            "Anywhere work happens, including chats, calls, trips and parties",
            "Only at the office during working hours",
            "Only when a manager is present"
          ],
          "why": "Behaviour at work events, in work chats and on work trips is still work.",
          "hint": "Is the end-of-year party a work event?"
        }
      ]
    },
    {
      "code": "RW-02",
      "title": "Sexual harassment",
      "when": "Understanding what it is, and that it’s never acceptable",
      "aim": "Recognise sexual harassment in its many forms, including offers or threats tied to work, and know that it’s unlawful as well as against policy.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Anywhere work happens"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "What counts, and what the law says"
        ]
      ],
      "slides": [
        {
          "title": "Unwanted, and of a sexual nature",
          "points": [
            "Sexual harassment is **unwanted behaviour of a sexual nature** that offends, humiliates or frightens someone, or makes work hostile for them.",
            "**Unwanted** is the key word. It doesn’t matter whether the person meant it as a compliment or a joke.",
            "It can happen once, or build up over time. Anyone can harass, and anyone can be harassed."
          ],
          "picture": {
            "on": "paper",
            "alt": "What sexual harassment is: unwanted, of a sexual nature, and offending, humiliating or frightening the person",
            "body": [
              {
                "is": "head",
                "title": "Sexual harassment"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Unwanted",
                    "value": "By the person receiving it",
                    "mark": 2,
                    "strong": true
                  },
                  {
                    "text": "Sexual in nature",
                    "value": "Words, looks, touch, messages",
                    "mark": 1
                  },
                  {
                    "text": "Its effect",
                    "value": "Offends, humiliates, frightens",
                    "mark": 1
                  },
                  {
                    "text": "How often",
                    "value": "Once can be enough",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What it can look like",
          "points": [
            "**Words:** comments about someone’s body or clothes, sexual jokes, questions about their sex life.",
            "**Messages:** sexual texts, images or videos, late-night “are you alone?” chats.",
            "**Touch:** hugging, touching or brushing against someone who hasn’t welcomed it.",
            "**Persistence:** asking someone out again after they’ve said no."
          ],
          "picture": {
            "on": "phone",
            "alt": "A supervisor’s late-night messages to Blessing asking if she’s alone and complimenting her body, which she hasn’t answered",
            "body": [
              {
                "is": "head",
                "title": "Mr Okeke, Supervisor"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "Are you alone? 😏"
                  },
                  {
                    "from": "them",
                    "text": "That dress today… you should wear it more often"
                  },
                  {
                    "from": "them",
                    "text": "Why are you not replying?"
                  }
                ]
              },
              {
                "is": "note",
                "text": "11:48 pm. Unanswered. Unwanted.",
                "tone": "red",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "When work is part of the deal",
          "points": [
            "Offering a **job, promotion, good shift, pay rise or good review** in exchange for a sexual favour is sexual harassment.",
            "So is threatening someone’s job, hours or review if they refuse.",
            "It’s often done by someone with power over the other person. **That makes it more serious, not less.**"
          ],
          "careful": "Agreeing out of fear isn’t consent. Someone saying yes to keep their job hasn’t welcomed it.",
          "picture": {
            "on": "scene",
            "alt": "A manager hints that Blessing’s promotion depends on her meeting him at a hotel. She says no and leaves.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Manager",
                    "text": "The promotion is between you and Ngozi. Come and discuss it at the hotel on Saturday.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Blessing",
                    "text": "No. I’d like to discuss it here, at work.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Manager",
                    "text": "Then don’t be surprised if Ngozi gets it.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Promotion tied to a favour, then a threat.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "It’s against the law, too",
          "points": [
            "Nigeria’s Constitution gives the **National Industrial Court** power to hear cases of sexual harassment at work (section 254C(1)(g)).",
            "The Court can order compensation and other remedies. Its rules describe the kinds of behaviour that count.",
            "Companies are expected to prevent it and deal with it. Your company’s policy sets out how."
          ],
          "tip": "You don’t need to go to court to be protected. Reporting inside the company comes first, and you can still go to court.",
          "picture": {
            "on": "paper",
            "alt": "What the law says: the National Industrial Court hears sexual harassment cases, and can order compensation",
            "body": [
              {
                "is": "head",
                "title": "What the law says"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Court",
                    "value": "National Industrial Court of Nigeria",
                    "mark": 1
                  },
                  {
                    "label": "Power from",
                    "value": "Constitution, section 254C(1)(g)",
                    "mark": 1
                  },
                  {
                    "label": "It can order",
                    "value": "Compensation and other remedies",
                    "mark": 2
                  },
                  {
                    "label": "Inside the company",
                    "value": "Report under the policy first",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Comment on a colleague’s body, or ask about their sex life.",
        "Send sexual messages, images or jokes to colleagues.",
        "Link anyone’s job, pay or shifts to a personal or sexual relationship."
      ],
      "trouble": [
        [
          "The person harassing you is your manager",
          "Report to someone else: HR, their manager, or the person named in the policy. You don’t have to go through them."
        ],
        [
          "You’re not sure if it counts",
          "If it’s sexual and unwanted, it counts. Keep a record and talk to HR in confidence."
        ],
        [
          "You liked them once, but not now",
          "You can say no at any time. Once it’s unwanted, it must stop."
        ]
      ],
      "remember": {
        "rule": "Sexual and unwanted means harassment.",
        "turn": "Find out who, other than your manager, you could report to under your company’s policy."
      },
      "rules": [
        "Harassment can be reported to {who|Who harassment can be reported to|the HR manager, or the MD if HR is involved}."
      ],
      "questions": [
        {
          "ask": "A colleague keeps complimenting Amaka’s figure. He says he means it kindly. Is it sexual harassment?",
          "options": [
            "Yes, if it’s unwanted. His intention doesn’t change that",
            "No, because compliments are meant kindly",
            "Only if he touches her as well"
          ],
          "why": "What makes it harassment is that it’s sexual and unwanted, not what he meant.",
          "hint": "Which word in the definition matters most?"
        },
        {
          "ask": "A manager suggests a promotion depends on meeting him privately at a hotel. What is this?",
          "options": [
            "Sexual harassment: work offered in exchange for a favour",
            "Inappropriate, but not harassment unless something happens",
            "A private matter between the two of them"
          ],
          "why": "Tying a promotion to a sexual favour is harassment, and the power he holds makes it worse.",
          "hint": "What is being offered, and for what?"
        },
        {
          "ask": "The person harassing you is your own manager. Who can you report to?",
          "options": [
            "HR, their manager, or whoever the policy names",
            "Only your manager, as your line manager",
            "Nobody inside the company. You’d have to go to court"
          ],
          "why": "Good policies give another route when the manager is involved. You don’t have to report to them.",
          "hint": "Should you have to report to the person doing it?"
        }
      ]
    },
    {
      "code": "RW-03",
      "title": "Bullying",
      "when": "Behaviour that wears someone down",
      "aim": "Tell bullying apart from firm, fair management, and recognise it whether it comes from a manager or a colleague.",
      "facts": [
        [
          "Who",
          "Everyone, and managers especially"
        ],
        [
          "Where",
          "Anywhere work happens"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Bullying versus firm management"
        ]
      ],
      "slides": [
        {
          "title": "What bullying is",
          "points": [
            "Bullying is **repeated, unreasonable behaviour** that humiliates, frightens or undermines someone.",
            "It’s often a pattern: no single moment seems big, but together they wear the person down.",
            "It can come from a manager, a colleague, or even someone junior, and can happen in person or online."
          ],
          "picture": {
            "on": "paper",
            "alt": "Two weeks of small incidents aimed at Ibrahim: left out of a meeting, mocked in the group, shouted at, his work dismissed",
            "body": [
              {
                "is": "head",
                "title": "Ibrahim’s fortnight"
              },
              {
                "is": "table",
                "cols": [
                  "Day",
                  "What happened"
                ],
                "rows": [
                  [
                    "Mon",
                    "Left out of the team meeting"
                  ],
                  [
                    "Wed",
                    {
                      "text": "Mocked in the team group",
                      "mark": 1
                    }
                  ],
                  [
                    "Fri",
                    "Shouted at in front of customers"
                  ],
                  [
                    "Tue",
                    {
                      "text": "His report called “rubbish” in front of others",
                      "mark": 1
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Each small. Together, a pattern.",
                "tone": "red",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "What it looks like",
          "points": [
            "**Shouting, insults or humiliation,** especially in front of others.",
            "**Exclusion:** leaving someone out of meetings, information or the team.",
            "**Impossible demands:** deadlines nobody could meet, set to make someone fail.",
            "**Undermining:** spreading rumours, taking credit, constant unfair criticism."
          ],
          "picture": {
            "on": "scene",
            "alt": "A supervisor shouts at Ibrahim in front of customers and calls him useless. Customers look away.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Supervisor",
                    "text": "Are you useless? Even a child could do this!",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "Customers at the counter look away.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Ibrahim",
                    "text": "…"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Humiliation, in public.",
                "tone": "red",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Firm management isn’t bullying",
          "points": [
            "**Setting clear standards, giving honest feedback in private, and managing poor performance fairly** is a manager’s job.",
            "The difference is in **how**: firm management is about the work, fair and respectful. Bullying is about the person, and meant to belittle.",
            "Being told your work isn’t good enough can be uncomfortable. That alone doesn’t make it bullying."
          ],
          "tip": "Managers: talk about the work, in private, with facts. That’s rarely mistaken for bullying.",
          "picture": {
            "on": "paper",
            "alt": "Firm management beside bullying: the same late report handled in private with facts, and in public with insults",
            "body": [
              {
                "is": "head",
                "title": "The same late report"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Firm",
                    "body": [
                      {
                        "is": "note",
                        "text": "In private: “The report was two days late. What got in the way, and how do we fix it?”"
                      }
                    ],
                    "mark": 1,
                    "way": "right"
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Bullying",
                    "body": [
                      {
                        "is": "note",
                        "text": "In front of the team: “Lazy as always. Why do we even pay you?”"
                      }
                    ],
                    "mark": 2,
                    "way": "wrong"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The effect is real",
          "points": [
            "People being bullied often stop sleeping well, dread work, make more mistakes and eventually leave.",
            "Teams with a bully lose good people and hide problems from managers.",
            "Taking it seriously early protects the person, the team and the business."
          ],
          "picture": {
            "on": "paper",
            "alt": "What bullying does: to the person, to the team, and to the business",
            "body": [
              {
                "is": "head",
                "title": "What it costs"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "The person",
                    "value": "Sleep, health, confidence",
                    "mark": 1
                  },
                  {
                    "text": "The team",
                    "value": "Fear, silence, people leave",
                    "mark": 2
                  },
                  {
                    "text": "The business",
                    "value": "Mistakes, turnover, reputation",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Shout at, insult or humiliate anyone.",
        "Leave someone out on purpose to make them feel unwanted.",
        "Give someone tasks designed to make them fail."
      ],
      "trouble": [
        [
          "You think your manager is bullying you",
          "Keep a record of dates and what happened. Talk to HR, or the person named in the policy."
        ],
        [
          "You’re told you’re a bully",
          "Listen without arguing. Ask what you did, and what you could do differently. Take it seriously."
        ],
        [
          "It’s a colleague, not a manager",
          "It still counts. Report it the same way."
        ]
      ],
      "remember": {
        "rule": "About the work, in private, with respect.",
        "turn": "Think of the last time you corrected someone. Was it about the work, in private, and respectful?"
      },
      "questions": [
        {
          "ask": "A manager tells Ibrahim, in private, that his last two reports were late, and asks what got in the way. Is that bullying?",
          "options": [
            "No. It’s fair management: about the work, private and respectful",
            "Yes. Any criticism of someone’s work is bullying",
            "Yes, if Ibrahim feels uncomfortable about it"
          ],
          "why": "Raising performance fairly, in private, with facts, is part of a manager’s job.",
          "hint": "Is it about Ibrahim, or about the reports?"
        },
        {
          "ask": "Which of these is most likely bullying?",
          "options": [
            "Mocking someone in the team group, week after week",
            "Setting a clear deadline for a report",
            "Giving someone honest feedback in a one-to-one"
          ],
          "why": "Repeated humiliation in front of others is bullying. The others are normal management.",
          "hint": "Which one is meant to belittle?"
        }
      ]
    },
    {
      "code": "RW-04",
      "title": "Discrimination and fair treatment",
      "when": "Hiring, shifts, pay, promotion, and every day",
      "aim": "Treat people by their work, not by their tribe, religion, sex, pregnancy, disability, HIV status or other things they can’t or shouldn’t have to change.",
      "facts": [
        [
          "Who",
          "Everyone, and anyone making decisions"
        ],
        [
          "Where",
          "Hiring, rotas, pay, promotion"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "A fairness check for decisions"
        ]
      ],
      "slides": [
        {
          "title": "Judged on the work",
          "points": [
            "Discrimination is treating someone **less well because of who they are**, not what they do.",
            "Common grounds in Nigerian workplaces: **ethnic group or tribe, state of origin, religion, sex, pregnancy, marital status, disability, HIV status and age.**",
            "It can happen in hiring, pay, shifts, promotion, training and dismissal, and in everyday treatment."
          ],
          "picture": {
            "on": "paper",
            "alt": "Things people must not be judged on at work, from ethnic group to HIV status",
            "body": [
              {
                "is": "head",
                "title": "Not part of the decision"
              },
              {
                "is": "table",
                "cols": [
                  "",
                  ""
                ],
                "rows": [
                  [
                    {
                      "text": "Ethnic group or tribe",
                      "mark": 2
                    },
                    "State of origin"
                  ],
                  [
                    "Religion",
                    "Sex"
                  ],
                  [
                    "Pregnancy",
                    "Marital status"
                  ],
                  [
                    "Disability",
                    {
                      "text": "HIV status",
                      "mark": 2
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Judge the work. Only the work.",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "What the law says",
          "points": [
            "The **Constitution** (section 42) protects people from discrimination because of their community, ethnic group, place of origin, sex, religion or political opinion.",
            "The **Disabilities Act 2018** protects people with disabilities from discrimination at work.",
            "The **HIV and AIDS (Anti-Discrimination) Act 2014** protects people from discrimination at work because of their HIV status."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three laws that protect people from discrimination at work: the Constitution, the Disabilities Act 2018 and the HIV and AIDS Act 2014",
            "body": [
              {
                "is": "head",
                "title": "What the law says"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Constitution, section 42",
                    "value": "Ethnic group, origin, sex, religion…",
                    "mark": 1
                  },
                  {
                    "text": "Disabilities Act 2018",
                    "value": "People with disabilities",
                    "mark": 2
                  },
                  {
                    "text": "HIV and AIDS Act 2014",
                    "value": "HIV status",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "The National Industrial Court hears these cases.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "It can be subtle",
          "points": [
            "**“We need someone who fits in”** can hide hiring people from one tribe or church.",
            "**Not offering a promotion to a woman because she’s just married** and “may soon have children” is discrimination.",
            "Giving one group the best shifts, or refusing reasonable time for prayer to one faith but not another, is unfair treatment."
          ],
          "careful": "Asking job applicants about their religion, tribe, pregnancy plans or HIV status is almost never relevant, and can be used to discriminate.",
          "picture": {
            "on": "scene",
            "alt": "Two managers discuss a promotion. One suggests passing over Bisi because she just got married. The other points out that’s discrimination.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Manager 1",
                    "text": "Bisi is the best, but she just got married. She’ll be pregnant soon.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "That’s not something we can decide on. Who did the job best?",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Manager 1",
                    "text": "Bisi."
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Then it’s Bisi."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Fair decisions, every time",
          "points": [
            "Before you decide, write down **what the role or decision needs**: skills, results, availability.",
            "Judge everyone **against the same things**, with evidence.",
            "Make **reasonable adjustments** where someone has a disability, like a ground-floor desk or changed hours.",
            "Keep notes on why you decided. If you couldn’t explain it to the person, look again."
          ],
          "picture": {
            "on": "paper",
            "alt": "A promotion decision written down: what the role needs, three candidates scored against it, and the reason for the choice",
            "body": [
              {
                "is": "head",
                "title": "Sales lead: decision",
                "tag": {
                  "text": "Recorded",
                  "tone": "green"
                }
              },
              {
                "is": "table",
                "cols": [
                  "",
                  "Results",
                  "Leads others",
                  "Customers"
                ],
                "rows": [
                  [
                    {
                      "text": "Bisi",
                      "mark": 2
                    },
                    "₦26m",
                    "Trained 2",
                    "4.8 / 5"
                  ],
                  [
                    "Femi",
                    "₦19m",
                    "Trained 1",
                    "4.5 / 5"
                  ],
                  [
                    "Kelechi",
                    "₦21m",
                    "None",
                    "4.3 / 5"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Needs written first. Same test for all.",
                "tone": "blue",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Why Bisi: best on all three.",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Make a decision about someone based on their tribe, religion, sex, pregnancy, disability or HIV status.",
        "Ask job applicants about their religion, tribe, pregnancy plans or HIV status.",
        "Share anyone’s HIV status or health details."
      ],
      "trouble": [
        [
          "A customer refuses to be served by someone because of their tribe or sex",
          "Don’t swap staff to please them. Tell your supervisor; the company decides how to handle the customer."
        ],
        [
          "You think you were passed over unfairly",
          "Ask for the reasons in writing. If they don’t add up, talk to HR."
        ],
        [
          "Someone asks for time or space to pray",
          "Treat every faith’s request the same way, and agree what works for the job."
        ]
      ],
      "remember": {
        "rule": "Same test, same evidence, for everyone.",
        "turn": "For the next decision you make about people, write down what it needs before you think about who."
      },
      "rules": [
        "Requests for adjustments go to {who|Who adjustment requests go to|the HR manager}, and are answered within {days|How fast adjustment requests are answered|five working days}."
      ],
      "questions": [
        {
          "ask": "Bisi is the best candidate for promotion, but she recently married. A manager worries she’ll have a baby soon. What’s right?",
          "options": [
            "Promote on the work. Her marriage and future plans are not part of it",
            "Promote someone else to avoid the cover problem",
            "Ask Bisi about her plans before deciding"
          ],
          "why": "Deciding on her marriage or possible pregnancy is discrimination. Only the work counts.",
          "hint": "Who did the job best?"
        },
        {
          "ask": "Which question should you not ask in a job interview?",
          "options": [
            "“Which church or mosque do you go to?”",
            "“Tell me about a difficult customer you handled.”",
            "“Can you work Saturdays, as the role needs?”"
          ],
          "why": "Religion has nothing to do with the job, and asking about it can lead to discrimination.",
          "hint": "Which one has nothing to do with doing the job?"
        },
        {
          "ask": "What makes a promotion decision fair?",
          "options": [
            "Everyone judged against the same written needs, with evidence",
            "Choosing the person who best fits the team’s culture",
            "Choosing the person the manager trusts most"
          ],
          "why": "The same test for everyone, written down first, keeps hidden bias out.",
          "hint": "Which one could you explain to every candidate?"
        }
      ]
    },
    {
      "code": "RW-05",
      "title": "Banter, jokes and group chats",
      "when": "Joking around, at work and in work chats",
      "aim": "Enjoy humour at work without crossing into harassment, and know what to do when a joke or a group chat goes too far.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Workplace and work WhatsApp groups"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A three-question test"
        ]
      ],
      "slides": [
        {
          "title": "When banter becomes harassment",
          "points": [
            "Laughter is good for teams. Banter crosses a line when it’s about **someone’s tribe, religion, body, sex, disability or personal life**, or when it’s always aimed at the same person.",
            "If the target isn’t laughing, it isn’t banter.",
            "**Nicknames** can be fond, or a daily humiliation. Ask the person, privately, if they mind."
          ],
          "picture": {
            "on": "scene",
            "alt": "The team laughs at a joke about Yusuf’s tribe. Everyone laughs except Yusuf.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Colleague",
                    "text": "Ask Yusuf, his people know all about money 😂",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "Everyone laughs, except Yusuf.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "If the target isn’t laughing, it isn’t banter.",
                "tone": "red",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Three questions before you say it",
          "points": [
            "**Would I say it if they were standing here?**",
            "**Would I say it in front of the MD, or my mother?**",
            "**Would I be happy for it to be read out at a disciplinary hearing?**",
            "If the answer to any is no, don’t say it, don’t post it, don’t forward it."
          ],
          "picture": {
            "on": "paper",
            "alt": "Three questions to test a joke or a post before sharing it",
            "body": [
              {
                "is": "head",
                "title": "Before you say or post it"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Would I say it if they were here?",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "Would I say it in front of the MD?",
                    "on": false,
                    "mark": 2
                  },
                  {
                    "text": "Would I be happy to hear it read out at a hearing?",
                    "on": false,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Any “no”: don’t say it, post it or forward it.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Group chats are not private",
          "points": [
            "Anything you post in a work group can be **screenshotted, forwarded and shown to HR or a court.**",
            "Forwarding someone else’s offensive meme is the same as posting it.",
            "Group admins: remove offensive posts, remind people of the standard, and tell HR if it’s serious."
          ],
          "careful": "A private chat about a colleague, mocking them, can still be harassment if it gets back to them, and it usually does.",
          "picture": {
            "on": "phone",
            "alt": "A work group where someone forwards a sexist meme. The group admin deletes it and reminds the group of the standard.",
            "body": [
              {
                "is": "head",
                "title": "Sales team",
                "tag": {
                  "text": "22 members",
                  "tone": "grey"
                }
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "📷 Forwarded: “Why women can’t do sales” 😂"
                  },
                  {
                    "from": "note",
                    "text": "Message deleted by admin"
                  },
                  {
                    "from": "us",
                    "text": "Reminder: this group follows our respect at work policy. Jokes about women, tribes or religion don’t belong here."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Forwarding is posting.",
                "tone": "red",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Admin acts, reminds the standard.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Make jokes about someone’s tribe, religion, body, sex or disability.",
        "Forward offensive memes or videos in work groups.",
        "Keep using a nickname someone has asked you to stop using."
      ],
      "trouble": [
        [
          "You made a joke that upset someone",
          "Apologise simply, without excuses, and don’t repeat it."
        ],
        [
          "You’re the target and everyone thinks it’s funny",
          "You can say “I don’t find that funny, please stop”, or tell HR. You don’t have to laugh along."
        ],
        [
          "Someone posts something offensive in a group you’re in",
          "Don’t react with laughter. Tell the admin or HR, and keep a screenshot for them."
        ]
      ],
      "remember": {
        "rule": "If they’re not laughing, it isn’t banter.",
        "turn": "Scroll back through one work group you’re in. Is there anything there that fails the three questions?"
      },
      "questions": [
        {
          "ask": "Everyone laughs at a joke about Yusuf’s tribe, except Yusuf. What is it?",
          "options": [
            "Harassment, not banter",
            "Banter, since most people found it funny",
            "Fine, as long as it was only once"
          ],
          "why": "Jokes about someone’s tribe can be harassment, and the person it’s about isn’t laughing.",
          "hint": "Who matters most in deciding if it was funny?"
        },
        {
          "ask": "You forward a sexist meme someone else made into the work group. Are you responsible?",
          "options": [
            "Yes. Forwarding is the same as posting",
            "No, because you didn’t make it",
            "Only if you add a comment of your own"
          ],
          "why": "You chose to share it with colleagues. The effect is the same.",
          "hint": "Who put it in front of the group?"
        }
      ]
    },
    {
      "code": "RW-06",
      "title": "If it happens to you",
      "when": "You’re harassed, bullied or treated unfairly",
      "aim": "Know your options, keep a record that will help, and report it safely, knowing what happens next and that you’re protected.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Inside the company first"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "A record that helps, and who to tell"
        ]
      ],
      "slides": [
        {
          "title": "You have options",
          "points": [
            "**Say it, if it feels safe:** “Please stop. I don’t find that okay.” Sometimes that’s enough.",
            "**Report it:** to your manager, HR, or the person your policy names, especially if it’s serious or keeps happening.",
            "You can do both, or go straight to reporting. **You don’t have to confront anyone first.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "Three options when it happens to you: say it to them if safe, report it, or both",
            "body": [
              {
                "is": "head",
                "title": "Your options"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Tell them to stop",
                    "value": "If it feels safe",
                    "mark": 1
                  },
                  {
                    "text": "Report it",
                    "value": "Manager, HR or named person",
                    "mark": 2,
                    "strong": true
                  },
                  {
                    "text": "Both",
                    "value": "Your choice",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "You never have to confront them first.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Keep a record",
          "points": [
            "Write down each incident as soon as you can: **date, time, place, what was said or done, and who saw it.**",
            "Keep messages, emails and screenshots. **Don’t delete anything**, even if it’s upsetting.",
            "Note how it affected you and your work. A record made at the time is strong evidence."
          ],
          "picture": {
            "on": "paper",
            "alt": "Blessing’s record of three incidents with dates, what happened, witnesses and screenshots saved",
            "body": [
              {
                "is": "head",
                "title": "My record",
                "tag": {
                  "text": "Private",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Date",
                  "What happened",
                  "Who saw",
                  "Evidence"
                ],
                "rows": [
                  [
                    "3 Nov",
                    "Comment on my dress",
                    "Amaka",
                    "—"
                  ],
                  [
                    "10 Nov",
                    {
                      "text": "Messages at 11:48 pm",
                      "mark": 2
                    },
                    "—",
                    {
                      "text": "Screenshots",
                      "mark": 2
                    }
                  ],
                  [
                    "14 Nov",
                    "Promotion and hotel",
                    "—",
                    "Notes same day"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Written the same day each time.",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Report it, and what happens next",
          "points": [
            "Tell HR or the named person, in writing if you can. Say what happened, and what you’d like to happen.",
            "They should **listen, take it seriously, keep it as confidential as possible**, and explain the next steps and timing.",
            "You can bring a colleague for support to meetings, if your policy allows."
          ],
          "tip": "If the person is senior or close to HR, use the other route your policy gives, such as a director or a confidential line.",
          "picture": {
            "on": "scene",
            "alt": "Blessing reports to the HR manager, who listens, says what will happen next and when, and that her report is protected",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Blessing",
                    "text": "I want to report my supervisor. Here are my notes and the screenshots.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "HR manager",
                    "text": "Thank you for telling me. I’ll keep this as confidential as I can.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "HR manager",
                    "text": "I’ll speak to the MD today and update you by Friday on next steps.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "HR manager",
                    "text": "Nobody will be allowed to treat you badly for reporting this.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "You’re protected for reporting",
          "points": [
            "Treating someone badly **because they reported**, or helped someone else report, is victimisation. It’s serious misconduct in itself.",
            "If anything changes for you after reporting, like hours, shifts or how you’re treated, tell HR straight away.",
            "If the company doesn’t act, you can still take the matter to the **National Industrial Court**."
          ],
          "careful": "Report honestly. A report made in good faith is protected even if it isn’t upheld; a knowingly false one is misconduct.",
          "picture": {
            "on": "paper",
            "alt": "What counts as victimisation after reporting: cut hours, worse shifts, being left out, and what to do",
            "body": [
              {
                "is": "head",
                "title": "After you report"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Hours cut",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "Moved to worse shifts",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "Left out of meetings or chats",
                    "on": false,
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Any of these? Tell HR at once.",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Outside help: the National Industrial Court.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Delete messages or evidence, even upsetting ones.",
        "Feel you must confront the person before reporting.",
        "Wait so long that the details are forgotten."
      ],
      "trouble": [
        [
          "You’re afraid of losing your job",
          "Victimisation for reporting is itself serious misconduct. Keep a record of anything that changes after you report."
        ],
        [
          "It happened a while ago",
          "You can still report it. Write down what you remember now."
        ],
        [
          "You just want it to stop, not a big process",
          "Say so. HR can often deal with it informally first, if it isn’t serious."
        ]
      ],
      "remember": {
        "rule": "Write it down, keep everything, report it.",
        "turn": "Find your company’s policy and note the name of the person you’d report to if your manager were involved."
      },
      "rules": [
        "Reports can be made to {who|Who reports can be made to|the HR manager} or, if HR is involved, to {other|Who to go to if HR is involved|the MD}.",
        "We reply to every report within {days|How fast reports are acknowledged|two working days}."
      ],
      "questions": [
        {
          "ask": "Blessing’s supervisor sends her sexual messages at night. What should she do with them?",
          "options": [
            "Keep them, with screenshots, and report them",
            "Delete them so she doesn’t have to see them",
            "Reply asking him to stop, then delete them"
          ],
          "why": "Messages are strong evidence. Deleting them makes a report harder to prove.",
          "hint": "What will help most when she reports it?"
        },
        {
          "ask": "Must you tell the person to stop before you report them?",
          "options": [
            "No. You can go straight to reporting",
            "Yes, or the report won’t be accepted",
            "Yes, but only if they’re a colleague, not a manager"
          ],
          "why": "Confronting someone isn’t always safe. Reporting directly is always an option.",
          "hint": "What if it doesn’t feel safe to confront them?"
        },
        {
          "ask": "After Blessing reports, her shifts are changed to the worst ones. What is that?",
          "options": [
            "Victimisation, which she should tell HR about at once",
            "A normal rota change she has to accept",
            "A coincidence, unless she can prove otherwise"
          ],
          "why": "Treating someone worse because they reported is victimisation, and serious misconduct.",
          "hint": "What changed right after she reported?"
        }
      ]
    },
    {
      "code": "RW-07",
      "title": "If you see it",
      "when": "You see or hear someone being harassed or bullied",
      "aim": "Use one of five safe ways to step in, so the person isn’t left alone with it, and the behaviour isn’t treated as normal.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Wherever it happens"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "The five Ds"
        ]
      ],
      "slides": [
        {
          "title": "Silence says it’s okay",
          "points": [
            "When others see harassment and say nothing, the person feels alone, and the one doing it thinks it’s accepted.",
            "You don’t have to be a hero. There are **five ways to help**, and most of them are safe and quick.",
            "Doing something small is far better than doing nothing."
          ],
          "picture": {
            "on": "scene",
            "alt": "Femi makes a comment about Amaka in a meeting. Three colleagues stay silent. Amaka looks around for support.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Femi",
                    "text": "Amaka, smile more, you’d get more customers 😉",
                    "mark": 1
                  },
                  {
                    "from": "note",
                    "text": "Three colleagues look down at their phones.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "Amaka looks around. Nobody meets her eye.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The five Ds",
          "points": [
            "**Direct:** say something: “That’s not okay.” Only if it feels safe.",
            "**Distract:** interrupt it: “Amaka, can you help me with this order?”",
            "**Delegate:** get help from a manager, HR or security.",
            "**Delay:** check on the person afterwards: “Are you okay? That wasn’t right.”",
            "**Document:** write down what you saw, or keep the message, and offer it to them."
          ],
          "picture": {
            "on": "paper",
            "alt": "The five ways to step in when you see harassment: direct, distract, delegate, delay and document",
            "body": [
              {
                "is": "head",
                "title": "The five Ds"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Direct",
                    "value": "“That’s not okay.”",
                    "mark": 1
                  },
                  {
                    "text": "Distract",
                    "value": "“Amaka, can you help me?”",
                    "mark": 2
                  },
                  {
                    "text": "Delegate",
                    "value": "Get a manager or HR",
                    "mark": 3
                  },
                  {
                    "text": "Delay",
                    "value": "“Are you okay?” afterwards",
                    "mark": 4
                  },
                  {
                    "text": "Document",
                    "value": "Write it down, offer it to her",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Pick what fits the moment",
          "points": [
            "If you’re senior to the person doing it, **Direct** is often best. Your words carry weight.",
            "If you’re junior, or it might escalate, **Distract** or **Delegate** keeps you safer.",
            "Almost always add **Delay**: checking on them afterwards is what people remember most."
          ],
          "tip": "Ask the person what they want before you report on their behalf, unless someone is in danger.",
          "picture": {
            "on": "scene",
            "alt": "Ngozi distracts Femi by asking Amaka for help, then checks on her afterwards and offers to note what she saw",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Ngozi",
                    "text": "Amaka, can you come and check this invoice with me?",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "Later, away from the others.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Ngozi",
                    "text": "Are you okay? That comment wasn’t right.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Amaka",
                    "text": "Thank you. It happens a lot."
                  },
                  {
                    "from": "us",
                    "who": "Ngozi",
                    "text": "I wrote down what I heard, if you want to report it.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Distract, then delay, then document.",
                "tone": "green",
                "mark": 1
              }
            ]
          }
        }
      ],
      "never": [
        "Laugh along, or stay silent and look away.",
        "Put yourself in danger. Get help instead.",
        "Report on someone’s behalf without asking them, unless they’re in danger."
      ],
      "trouble": [
        [
          "The person doing it is very senior",
          "Delegate: tell HR or the named person. Document what you saw."
        ],
        [
          "The person says “leave it, it’s fine”",
          "Respect that, but let them know you’re there, and keep your note in case they change their mind."
        ],
        [
          "Someone is in danger",
          "Get help at once: security, a manager, or the police on 112."
        ]
      ],
      "remember": {
        "rule": "Direct, distract, delegate, delay, document.",
        "turn": "Picture the last time you saw a comment that wasn’t okay. Which of the five Ds could you have used?"
      },
      "questions": [
        {
          "ask": "You’re junior to Femi, and he makes a sexual comment to Amaka. What’s a safe way to help?",
          "options": [
            "Distract: give Amaka a reason to leave, then check on her",
            "Do nothing. It’s not your place as a junior",
            "Confront Femi loudly in front of everyone"
          ],
          "why": "Distracting stops it without putting you at risk, and checking afterwards shows her support.",
          "hint": "Which D keeps you safer?"
        },
        {
          "ask": "Which of the five Ds do people most often remember afterwards?",
          "options": [
            "Delay: someone checking on them later",
            "Document: a written note of what happened",
            "Delegate: someone fetching a manager"
          ],
          "why": "Knowing someone noticed and cared often matters most to the person it happened to.",
          "hint": "What helps someone feel less alone?"
        }
      ]
    },
    {
      "code": "RW-08",
      "title": "For managers: handling a complaint",
      "when": "Someone tells you they’ve been harassed, bullied or treated unfairly",
      "aim": "Respond in a way that’s fair to everyone: listen, take it seriously, protect the person, act promptly with HR, and never let them be punished for speaking up.",
      "facts": [
        [
          "Who",
          "Managers and supervisors"
        ],
        [
          "Where",
          "In private, then with HR"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "Your first-hour steps"
        ]
      ],
      "before": [
        "You know where your company’s respect at work policy is.",
        "You know who in HR handles complaints."
      ],
      "beforeNote": {
        "title": "Your first reaction matters most",
        "text": "People decide in the first few minutes whether reporting was a mistake. Being believed, and taken seriously, is what they remember."
      },
      "slides": [
        {
          "title": "Listen, and take it seriously",
          "points": [
            "Find somewhere private. Let them tell it their way. **Don’t interrupt, judge or defend anyone.**",
            "Thank them for telling you. Say it’s taken seriously.",
            "Write down what they say, in their words, with dates. Ask what they’d like to happen."
          ],
          "picture": {
            "on": "scene",
            "alt": "Mrs Bello listens to Amaka in a private office, thanks her, writes down what she says and asks what she’d like to happen",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Amaka",
                    "text": "Femi keeps making comments about my body. I’ve asked him to stop."
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "Thank you for telling me. I’m taking this seriously.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "She writes it down, in Amaka’s words.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Mrs Bello",
                    "text": "What would you like to happen?",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Private room. No interrupting.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Confidential, but honest about limits",
          "points": [
            "Keep it to **only those who need to know**, usually you and HR.",
            "**Don’t promise total secrecy.** If it’s serious, the company must act, and the other person must hear the allegation to respond fairly.",
            "Explain what will happen next, and when they’ll hear from you."
          ],
          "careful": "Never tell the person complained about before HR has decided how to handle it.",
          "picture": {
            "on": "paper",
            "alt": "Who needs to know about the complaint: Mrs Bello and HR now, Femi only when HR decides, and nobody else",
            "body": [
              {
                "is": "head",
                "title": "Who needs to know"
              },
              {
                "is": "table",
                "cols": [
                  "Who",
                  "When"
                ],
                "rows": [
                  [
                    "Mrs Bello, manager",
                    {
                      "tag": {
                        "text": "Now",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "HR manager",
                    {
                      "tag": {
                        "text": "Today",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "Femi",
                    {
                      "text": "When HR decides how to proceed",
                      "mark": 3
                    }
                  ],
                  [
                    "Rest of team",
                    {
                      "text": "No",
                      "red": true,
                      "mark": 1
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "“As confidential as possible”, not “totally secret”.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Act promptly, with HR",
          "points": [
            "**Tell HR the same day.** Don’t investigate alone, and don’t try to get the two to “settle it”.",
            "Agree any steps to protect the person while it’s looked into, like different shifts for the **accused**, not the person who complained.",
            "The person complained about must get a fair chance to respond before anything is decided."
          ],
          "picture": {
            "on": "paper",
            "alt": "The steps after a complaint: tell HR the same day, protect the person, a fair investigation, a decision, and follow-up",
            "body": [
              {
                "is": "head",
                "title": "After a complaint",
                "tag": {
                  "text": "With HR",
                  "tone": "blue"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Today",
                    "value": "Tell HR, in writing",
                    "mark": 1
                  },
                  {
                    "text": "This week",
                    "value": "Femi moved to the other shift",
                    "mark": 2
                  },
                  {
                    "text": "Investigation",
                    "value": "Both heard, witnesses spoken to",
                    "mark": 3
                  },
                  {
                    "text": "Decision",
                    "value": "Under the policy",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Don’t move Amaka to protect her. Move him.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Protect them afterwards",
          "points": [
            "Watch for **victimisation**: changes to shifts, being left out, gossip, or cold treatment from others.",
            "Check in with them regularly, whatever the outcome.",
            "Make clear to the team, without details, that retaliation for reporting will be treated as serious misconduct."
          ],
          "picture": {
            "on": "paper",
            "alt": "Mrs Bello’s follow-up with Amaka over the next month: weekly check-ins and checks for victimisation",
            "body": [
              {
                "is": "head",
                "title": "Follow-up: Amaka",
                "tag": {
                  "text": "Private",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Week",
                  "Check-in",
                  "Any change?"
                ],
                "rows": [
                  [
                    "1",
                    "Done",
                    {
                      "tag": {
                        "text": "No",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "2",
                    "Done",
                    {
                      "tag": {
                        "text": "Left out of group chat",
                        "tone": "amber",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    "3",
                    "Done",
                    {
                      "tag": {
                        "text": "Fixed, and team reminded",
                        "tone": "green",
                        "mark": 3
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Weekly, whatever the outcome.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Dismiss a complaint as “a misunderstanding” before it’s looked into.",
        "Move the person who complained to “protect” them, against their wishes.",
        "Try to sort it out by getting the two together to make peace."
      ],
      "trouble": [
        [
          "They ask you to keep it secret and do nothing",
          "Explain you may have to act if it’s serious. Talk to HR about the safest way forward."
        ],
        [
          "The complaint is about a friend of yours",
          "Tell HR, and ask someone else to handle it. You can’t be fair to both."
        ],
        [
          "The complaint is about you",
          "Don’t contact the person about it. Tell HR or your own manager, and let them handle it."
        ]
      ],
      "remember": {
        "rule": "Listen, record, tell HR, protect.",
        "turn": "Find out today exactly who in HR you’d call if someone told you about harassment, and how."
      },
      "rules": [
        "Managers tell {who|Who managers tell about a complaint|the HR manager} about any complaint on the same day."
      ],
      "questions": [
        {
          "ask": "Amaka tells you Femi has been harassing her. What’s your first response?",
          "options": [
            "Listen in private, thank her, and say it’s taken seriously",
            "Ask whether she might have misunderstood him",
            "Call Femi in so you can hear both sides now"
          ],
          "why": "Her first experience of reporting shapes everything. Listening and taking it seriously comes first.",
          "hint": "What will make her glad she told you?"
        },
        {
          "ask": "Amaka asks you to promise you’ll tell nobody. What do you say?",
          "options": [
            "You’ll keep it as confidential as possible, but may need to involve HR",
            "You promise to tell nobody at all",
            "You can’t help unless she lets you tell everyone involved"
          ],
          "why": "You may have to act on serious matters. Being honest about that now avoids breaking a promise later.",
          "hint": "What if it’s serious enough that the company must act?"
        },
        {
          "ask": "While it’s investigated, they shouldn’t work the same shift. Who moves?",
          "options": [
            "Femi, the person complained about",
            "Amaka, so she feels safer",
            "Both of them, to be fair"
          ],
          "why": "Moving the person who complained can feel like punishment, and puts others off reporting.",
          "hint": "Who should carry the inconvenience?"
        }
      ]
    }
  ]
}$course$::jsonb, 10, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'respect-at-work'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'respect-at-work';

COMMIT;
