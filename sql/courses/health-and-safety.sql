-- Publishes Health and Safety at Work (health-and-safety), 8 lessons, as
-- number 13 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/health-and-safety.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('health-and-safety', $course${
  "slug": "health-and-safety",
  "title": "Health and Safety at Work",
  "category": "Compliance",
  "summary": "How to keep yourself and others safe at work: whose job safety is, spotting hazards, fire, generators and electricity, lifting and ladders, first aid in an emergency, reporting accidents and near misses, and looking after your health.",
  "audience": "Everyone at work, in shops, offices, sites and warehouses",
  "suggestedRoles": [
    "all staff",
    "storekeeper",
    "warehouse",
    "driver",
    "cleaner",
    "security",
    "supervisor",
    "manager"
  ],
  "colour": "teal",
  "addedOn": "2026-12-21",
  "sample": "HS-04",
  "lessons": [
    {
      "code": "HS-01",
      "title": "Safety is everyone’s job",
      "when": "From your first day",
      "aim": "Know what your employer must do to keep you safe, what you must do, and that you can stop work that’s dangerous.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Every workplace"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Your duties and your rights"
        ]
      ],
      "slides": [
        {
          "title": "What the employer must do",
          "points": [
            "Provide a **safe place to work**, safe equipment, and the training to use it.",
            "Provide **protective equipment** where it’s needed, at no cost to you.",
            "Have **first aid, fire safety and emergency plans** in place.",
            "Cover staff for work injuries under the **Employee’s Compensation Act 2010**, through the NSITF."
          ],
          "picture": {
            "on": "paper",
            "alt": "What the employer must do: safe workplace, safe equipment and training, free protective equipment, emergency plans and injury cover",
            "body": [
              {
                "is": "head",
                "title": "The employer’s side"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "A safe workplace and equipment",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Training to use it",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Protective equipment, free",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "First aid, fire and emergency plans",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Cover for work injuries (NSITF)",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What you must do",
          "points": [
            "**Follow the safety rules and training**, even when you’re in a hurry.",
            "**Use the protective equipment** you’re given: gloves, boots, hi-vis, masks.",
            "**Report hazards, accidents and near misses** straight away.",
            "**Don’t take shortcuts** that put you or others at risk."
          ],
          "picture": {
            "on": "paper",
            "alt": "What each person must do: follow the rules, use protective equipment, report hazards and incidents, no risky shortcuts",
            "body": [
              {
                "is": "head",
                "title": "Your side"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Follow the rules",
                    "value": "Even when busy",
                    "mark": 1
                  },
                  {
                    "text": "Use the equipment",
                    "value": "Gloves, boots, hi-vis",
                    "mark": 2
                  },
                  {
                    "text": "Report it",
                    "value": "Hazards, accidents, near misses",
                    "mark": 3
                  },
                  {
                    "text": "No shortcuts",
                    "value": "If it’s risky, don’t",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "You can stop dangerous work",
          "points": [
            "If a task could **seriously hurt you or someone else**, stop, make it safe if you can, and tell your supervisor.",
            "Nobody should be punished for stopping work they honestly believed was dangerous.",
            "**“We’ve always done it this way”** isn’t a reason to keep doing something unsafe."
          ],
          "careful": "Never be pressured into using broken equipment or working at height without the right gear, whoever is asking.",
          "picture": {
            "on": "scene",
            "alt": "Kunle is told to climb high shelving without a ladder. He stops, and asks his supervisor for the proper ladder.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Colleague",
                    "text": "Just climb the shelves, it’s faster."
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "No, that could collapse. I’ll get the ladder.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "Bisi, the ladder’s missing from the store. Can we find it before I go up?",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Bisi",
                    "text": "Good call. I’ll get one from Lekki.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Remove or skip a safety guard, sign or check.",
        "Use equipment you haven’t been trained on.",
        "Keep quiet about something dangerous."
      ],
      "trouble": [
        [
          "You haven’t been given the equipment you need",
          "Don’t start the task. Ask your supervisor for it."
        ],
        [
          "A colleague is doing something unsafe",
          "Say so kindly, and tell your supervisor if it continues."
        ],
        [
          "You don’t know the safety rules for a task",
          "Ask before you start. It’s always the right question."
        ]
      ],
      "remember": {
        "rule": "If it’s unsafe, stop and say so.",
        "turn": "Find out today who your safety lead or first aider is, and where the first aid box is."
      },
      "rules": [
        "Our safety lead is {lead|Your safety lead|Mr Ojo}, on {contact|How to reach them|0803 000 0000}."
      ],
      "questions": [
        {
          "ask": "You’re asked to climb shelving because the ladder is missing. What do you do?",
          "options": [
            "Stop, and ask for the ladder before going up",
            "Climb carefully, since it’s quick",
            "Ask a colleague to hold the shelving while you climb"
          ],
          "why": "You can stop work that could seriously hurt you. Find the right equipment first.",
          "hint": "What could happen if the shelving gives way?"
        },
        {
          "ask": "Who pays for protective equipment you need for your job?",
          "options": [
            "The employer",
            "You, from your salary",
            "You share the cost with the employer"
          ],
          "why": "Protective equipment needed for the job is the employer’s responsibility.",
          "hint": "Whose duty is a safe workplace?"
        }
      ]
    },
    {
      "code": "HS-02",
      "title": "Spot the hazard",
      "when": "Walking through your workplace, every day",
      "aim": "Notice the everyday hazards that cause most injuries, judge how serious they are, and fix, flag or report them.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Shop floor, store, office, yard"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Fix it, flag it, report it"
        ]
      ],
      "slides": [
        {
          "title": "Most injuries are ordinary",
          "points": [
            "**Slips, trips and falls** cause more injuries at work than almost anything else.",
            "Wet floors, trailing cables, boxes in walkways, poor lighting, uneven floors and loose mats.",
            "Heavy things stored high, blocked fire exits, and broken equipment that’s still in use."
          ],
          "picture": {
            "on": "paper",
            "alt": "A shop floor with five hazards marked: a wet floor, a trailing cable, boxes in the walkway, heavy cartons stored high and a blocked fire exit",
            "body": [
              {
                "is": "head",
                "title": "Spot the hazards: shop floor"
              },
              {
                "is": "table",
                "cols": [
                  "Where",
                  "Hazard"
                ],
                "rows": [
                  [
                    "Entrance",
                    {
                      "text": "Wet floor, no sign",
                      "mark": 1
                    }
                  ],
                  [
                    "Till 2",
                    {
                      "text": "Cable across the walkway",
                      "mark": 1
                    }
                  ],
                  [
                    "Aisle 3",
                    {
                      "text": "Boxes left in the aisle",
                      "mark": 2
                    }
                  ],
                  [
                    "Store",
                    {
                      "text": "Heavy cartons on the top shelf",
                      "mark": 3
                    }
                  ],
                  [
                    "Back door",
                    {
                      "text": "Fire exit blocked by pallets",
                      "mark": 3,
                      "red": true
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "How likely, and how bad?",
          "points": [
            "For each hazard ask: **how likely is someone to get hurt?** And **how badly?**",
            "A blocked fire exit may rarely matter, but when it does, people can die. **Deal with it now.**",
            "A loose mat is more likely to trip someone, with a sprain. **Fix it today.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "Hazards sorted by how likely and how bad: blocked fire exit, wet floor, heavy cartons up high and a loose mat",
            "body": [
              {
                "is": "head",
                "title": "How serious?"
              },
              {
                "is": "table",
                "cols": [
                  "Hazard",
                  "Likely?",
                  "How bad?",
                  "Act"
                ],
                "rows": [
                  [
                    {
                      "text": "Blocked fire exit",
                      "mark": 2
                    },
                    "Rarely",
                    "Deaths",
                    {
                      "tag": {
                        "text": "Now",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    "Wet floor, no sign",
                    "Often",
                    "Broken bones",
                    {
                      "tag": {
                        "text": "Now",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    "Cartons up high",
                    "Sometimes",
                    "Head injury",
                    {
                      "tag": {
                        "text": "Today",
                        "tone": "amber"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Loose mat",
                      "mark": 3
                    },
                    "Often",
                    "Sprain",
                    {
                      "tag": {
                        "text": "Today",
                        "tone": "amber"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Likely × bad = how fast to act.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Fix it, flag it, report it",
          "points": [
            "**Fix it** if it’s quick and safe: mop the spill, move the box, tape down the cable.",
            "**Flag it** if you can’t fix it now: a wet floor sign, a cone, a note on broken equipment.",
            "**Report it** so it gets fixed properly, and so the same hazard doesn’t come back."
          ],
          "tip": "Walking past a hazard you could have fixed in ten seconds makes it your hazard too.",
          "picture": {
            "on": "scene",
            "alt": "Joy sees a spill by the entrance, puts out a wet floor sign, mops it, and reports the leaking freezer behind it",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Joy sees a puddle by the entrance."
                  },
                  {
                    "from": "note",
                    "text": "She puts out the wet floor sign.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "She mops it up.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Joy",
                    "text": "Bisi, the freezer by the door is leaking. That’s where the water’s from.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Walk past a hazard you could fix safely in seconds.",
        "Block a fire exit, even for a few minutes.",
        "Keep using equipment you know is broken."
      ],
      "trouble": [
        [
          "The same hazard keeps coming back",
          "Report the cause, not just the hazard: the leaking freezer, not the puddle."
        ],
        [
          "You don’t have the authority to fix it",
          "Flag it to keep people away, and report it straight away."
        ],
        [
          "Your report was ignored",
          "Report it again, in writing, to your supervisor and the safety lead."
        ]
      ],
      "remember": {
        "rule": "See it, sort it: fix, flag, report.",
        "turn": "Walk through your area today and find one hazard. Fix it, flag it, or report it."
      },
      "rules": [
        "Hazards are reported to {who|Who hazards are reported to|the supervisor on shift} and written in {where|Where hazards are recorded|the safety book by the back office}."
      ],
      "questions": [
        {
          "ask": "Which hazard needs dealing with first?",
          "options": [
            "Pallets blocking the fire exit",
            "A slightly loose mat in the staff room",
            "A flickering light in the store"
          ],
          "why": "A blocked exit can cost lives in a fire. It’s rare, but the harm is the worst.",
          "hint": "Which one could be the worst if something went wrong?"
        },
        {
          "ask": "You see a spill and have a mop nearby. What do you do?",
          "options": [
            "Put out a sign, mop it, and report where it came from",
            "Tell a cleaner when you see one",
            "Walk round it carefully"
          ],
          "why": "Fix it if it’s quick and safe, flag it while you do, and report the cause.",
          "hint": "Who will slip on it while you look for the cleaner?"
        }
      ]
    },
    {
      "code": "HS-03",
      "title": "Fire",
      "when": "Preventing fire, and if one starts",
      "aim": "Prevent the fires most common in Nigerian workplaces, raise the alarm and get out safely, and know when, and how, to use an extinguisher.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Every workplace"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "Alarm, out, 112"
        ]
      ],
      "slides": [
        {
          "title": "How fires start at work",
          "points": [
            "**Overloaded extension boards**, boards plugged into boards, and cheap cables that get hot.",
            "**Fuel stored indoors**, especially petrol or diesel for the generator.",
            "Cooking in the office, candles, smoking, and rubbish piled near electrical equipment."
          ],
          "picture": {
            "on": "paper",
            "alt": "Common causes of fire at work: an overloaded extension board, boards plugged into boards, petrol stored indoors, rubbish by the electrics",
            "body": [
              {
                "is": "head",
                "title": "Fire risks"
              },
              {
                "is": "table",
                "cols": [
                  "What",
                  "Instead"
                ],
                "rows": [
                  [
                    {
                      "text": "Six plugs on one board",
                      "red": true,
                      "mark": 1
                    },
                    "One board, a few plugs"
                  ],
                  [
                    {
                      "text": "Board plugged into board",
                      "red": true,
                      "mark": 1
                    },
                    "A proper socket fitted"
                  ],
                  [
                    {
                      "text": "Petrol jerrycan in the store",
                      "red": true,
                      "mark": 2
                    },
                    "Outside, in a ventilated, locked place"
                  ],
                  [
                    {
                      "text": "Cartons by the fuse box",
                      "red": true,
                      "mark": 3
                    },
                    "Clear space around it"
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "If there’s a fire: alarm, out, 112",
          "points": [
            "**Raise the alarm**: shout “Fire!” and use the alarm if there is one.",
            "**Get out** by the nearest safe exit. Don’t stop for belongings. Don’t use the lift.",
            "**Call 112**, Nigeria’s emergency number, once you’re safe.",
            "Go to the **assembly point** and stay there, so someone can check everyone is out."
          ],
          "picture": {
            "on": "paper",
            "alt": "What to do in a fire, in order: raise the alarm, get out, call 112, go to the assembly point",
            "body": [
              {
                "is": "head",
                "title": "Fire!",
                "tag": {
                  "text": "In order",
                  "tone": "red"
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "1. Raise the alarm",
                    "value": "Shout, press the alarm",
                    "mark": 1
                  },
                  {
                    "text": "2. Get out",
                    "value": "Nearest exit, no lift, no bags",
                    "mark": 2
                  },
                  {
                    "text": "3. Call 112",
                    "value": "Once you’re safe",
                    "mark": 3,
                    "strong": true
                  },
                  {
                    "text": "4. Assembly point",
                    "value": "Stay, be counted",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Extinguishers: only for small fires",
          "points": [
            "Only tackle a fire if it’s **small** (no bigger than a waste bin), you’ve been trained, and **your way out is behind you.**",
            "**Pull** the pin. **Aim** at the base of the fire. **Squeeze** the handle. **Sweep** side to side.",
            "**Never use water on electrical or fuel fires.** Use a CO₂ or dry powder extinguisher."
          ],
          "careful": "If it isn’t out within a few seconds, stop and get out. Close the door behind you if you can.",
          "picture": {
            "on": "paper",
            "alt": "Using an extinguisher: pull, aim, squeeze, sweep, and which type to use for electrical, fuel and paper fires",
            "body": [
              {
                "is": "head",
                "title": "Pull, aim, squeeze, sweep"
              },
              {
                "is": "table",
                "cols": [
                  "Fire",
                  "Use",
                  "Never"
                ],
                "rows": [
                  [
                    "Paper, wood, cloth",
                    "Water or powder",
                    "—"
                  ],
                  [
                    {
                      "text": "Electrical",
                      "mark": 3
                    },
                    "CO₂ or powder",
                    {
                      "text": "Water",
                      "red": true
                    }
                  ],
                  [
                    {
                      "text": "Petrol, diesel, oil",
                      "mark": 3
                    },
                    "Powder or foam",
                    {
                      "text": "Water",
                      "red": true
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Only if small, trained, exit behind you.",
                "tone": "amber",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Base of the fire, side to side.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Know your way out before you need it",
          "points": [
            "Know **two ways out** of where you work, and where the **assembly point** is.",
            "Keep exits, corridors and the route to them **clear every day.** A locked or blocked exit is a death trap.",
            "Take part in fire drills seriously. They’re how you’ll know what to do when it’s real."
          ],
          "picture": {
            "on": "paper",
            "alt": "A simple floor plan with two exits from the shop floor, the store, and the assembly point across the road",
            "body": [
              {
                "is": "head",
                "title": "Ways out: Ikeja branch"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Shop floor",
                    "value": "Front door, or back door",
                    "mark": 1
                  },
                  {
                    "text": "Store",
                    "value": "Back door, or through the shop",
                    "mark": 1
                  },
                  {
                    "text": "Assembly point",
                    "value": "Car park across the road",
                    "mark": 1,
                    "strong": true
                  }
                ]
              },
              {
                "is": "note",
                "text": "Back door checked clear every morning.",
                "tone": "green",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Next drill: first Monday of March.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Plug an extension board into another extension board.",
        "Store petrol or diesel indoors.",
        "Use water on an electrical or fuel fire."
      ],
      "trouble": [
        [
          "The fire exit is kept locked for security",
          "Report it straight away. Exits must open from inside without a key while people are in the building."
        ],
        [
          "Someone’s clothes are on fire",
          "Stop, drop and roll, or smother the flames with a coat or fire blanket. Call 112."
        ],
        [
          "You smell burning but can’t see a fire",
          "Tell your supervisor at once. Switch off equipment that seems hot, if it’s safe."
        ]
      ],
      "remember": {
        "rule": "Alarm, out, 112. Small fires only.",
        "turn": "Find both ways out of where you work, and the assembly point, before you leave today."
      },
      "rules": [
        "Our assembly point is {assembly|Your assembly point|the car park across the road}.",
        "Our local fire service number is {fire|Your local fire service number|112, or the state fire service on 0803 000 0000}."
      ],
      "questions": [
        {
          "ask": "A fire starts in the store. What do you do first?",
          "options": [
            "Raise the alarm",
            "Call 112",
            "Fetch the extinguisher"
          ],
          "why": "Everyone needs to know so they can get out. Then get out, then call 112.",
          "hint": "Who else is in the building?"
        },
        {
          "ask": "A small fire starts at an extension board. Which extinguisher do you use?",
          "options": [
            "CO₂ or dry powder",
            "Water",
            "Any extinguisher you can reach"
          ],
          "why": "Water conducts electricity and can electrocute you. CO₂ or powder is safe on electrical fires.",
          "hint": "What happens when water meets electricity?"
        },
        {
          "ask": "When should you try to put out a fire yourself?",
          "options": [
            "Only if it’s small, you’re trained, and your exit is behind you",
            "Whenever there’s an extinguisher nearby",
            "Only if the fire service is taking too long"
          ],
          "why": "Your safety comes first. A growing fire, or one between you and the exit, means get out.",
          "hint": "What if it doesn’t go out?"
        }
      ]
    },
    {
      "code": "HS-04",
      "title": "Generators and electricity",
      "when": "Running, refuelling or working near generators and power",
      "aim": "Prevent the carbon monoxide poisoning, burns and electric shocks that generators and faulty power cause, and know the signs and what to do.",
      "facts": [
        [
          "Who",
          "Everyone, and anyone who runs the generator"
        ],
        [
          "Where",
          "Generator area, sockets, wiring"
        ],
        [
          "Takes",
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "Outside, away, off to refuel"
        ]
      ],
      "slides": [
        {
          "title": "Generator fumes kill",
          "points": [
            "Generators make **carbon monoxide**: you can’t see it or smell it, and it kills people every year in Nigeria.",
            "**Never run a generator indoors**, in a store, a corridor, a garage or on a veranda, even with doors open.",
            "Keep it **outside, well away from doors, windows and air vents**, with the exhaust pointing away from the building."
          ],
          "careful": "When it rains, never move a running generator inside or under a covered veranda to protect it. That’s when people die.",
          "picture": {
            "on": "paper",
            "alt": "Where a generator can and can’t go: never indoors, on a veranda or by a window; outside, well away, exhaust pointing away",
            "body": [
              {
                "is": "head",
                "title": "Where the generator goes"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Never",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "In the store or a corridor",
                            "on": false
                          },
                          {
                            "text": "On a covered veranda",
                            "on": false
                          },
                          {
                            "text": "By a window or door",
                            "on": false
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
                    "title": "Always",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Outside, in the open",
                            "on": true
                          },
                          {
                            "text": "Well away from windows and doors",
                            "on": true
                          },
                          {
                            "text": "Exhaust pointing away",
                            "on": true
                          }
                        ]
                      }
                    ],
                    "mark": 3,
                    "way": "right"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Carbon monoxide: no colour, no smell.",
                "tone": "red",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Know the signs",
          "points": [
            "Carbon monoxide poisoning starts with **headache, dizziness, nausea, tiredness and confusion.** It can feel like flu.",
            "If several people feel this at once, or it gets better outside, **suspect carbon monoxide.**",
            "**Get everyone into fresh air at once, switch off the generator if it’s safe, and call 112.** Don’t go back in."
          ],
          "picture": {
            "on": "scene",
            "alt": "Two staff in the back office feel dizzy with headaches while the generator runs near the window. Bisi gets everyone outside and calls 112.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Emeka",
                    "text": "My head is pounding. I feel dizzy.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Joy",
                    "text": "Me too. And sick.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Bisi",
                    "text": "Everyone outside, now. The generator is by the window.",
                    "mark": 3
                  },
                  {
                    "from": "note",
                    "text": "Outside, she calls 112 and switches the generator off.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Refuelling safely",
          "points": [
            "**Switch it off and let it cool** before refuelling. Petrol on a hot engine can catch fire.",
            "**No smoking, phones or naked flames** nearby.",
            "Store fuel **outside the building**, in proper containers, away from the generator."
          ],
          "picture": {
            "on": "paper",
            "alt": "Refuelling checklist: generator off and cool, no smoking or flames, fuel stored outside in proper containers",
            "body": [
              {
                "is": "head",
                "title": "Refuelling"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Switched off, left to cool",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "No smoking, phones or flames",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Fuel stored outside, proper cans",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Electricity",
          "points": [
            "**Never touch switches or plugs with wet hands**, or use electrical equipment near water.",
            "**Damaged cables, scorched sockets or a burning smell**: stop using it, unplug it if safe, and report it.",
            "Only a **qualified electrician** repairs wiring or connects generators to the building.",
            "When power is restored after an outage, surges can damage equipment. Switch off what you can during outages."
          ],
          "tip": "If someone gets an electric shock, switch off the power before you touch them.",
          "picture": {
            "on": "paper",
            "alt": "Electrical warning signs: a frayed cable, a scorched socket and a burning smell, with what to do",
            "body": [
              {
                "is": "head",
                "title": "Stop and report"
              },
              {
                "is": "table",
                "cols": [
                  "Sign",
                  "Do"
                ],
                "rows": [
                  [
                    {
                      "text": "Frayed or taped-up cable",
                      "mark": 2
                    },
                    "Stop using, report"
                  ],
                  [
                    {
                      "text": "Scorched or hot socket",
                      "mark": 2
                    },
                    "Unplug if safe, report"
                  ],
                  [
                    {
                      "text": "Burning smell",
                      "mark": 2
                    },
                    "Switch off at the board, report"
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Wet hands: never.",
                "tone": "red",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Repairs: qualified electrician only.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Run a generator indoors, on a veranda, or near windows and doors.",
        "Refuel a generator while it’s running or hot.",
        "Repair wiring yourself, or touch electrics with wet hands."
      ],
      "trouble": [
        [
          "The only space for the generator is near a window",
          "Tell your manager. Keep the window shut while it runs, and get the generator moved."
        ],
        [
          "Someone has collapsed near a running generator",
          "Don’t rush in if fumes may be there. Switch it off if you safely can, get fresh air in, call 112."
        ],
        [
          "Someone is stuck to a live cable",
          "Don’t touch them. Switch off at the board, or push the cable away with dry wood. Then call 112."
        ]
      ],
      "remember": {
        "rule": "Generator outside, away. Off to refuel.",
        "turn": "Look at where your workplace’s generator runs. Is it outside and well away from windows and doors?"
      },
      "rules": [
        "The generator is run and refuelled only by {who|Who runs the generator|the security team}."
      ],
      "questions": [
        {
          "ask": "It starts to rain. Where should the running generator go?",
          "options": [
            "Stay outside, away from the building. Switch it off if it must be covered",
            "Under the covered veranda, to keep it dry",
            "Just inside the store, with the door open"
          ],
          "why": "Carbon monoxide builds up even with doors open. Moving it in is how people die.",
          "hint": "What happens to the fumes under a roof?"
        },
        {
          "ask": "Several people in the back office have headaches and feel dizzy. The generator is running. What do you do?",
          "options": [
            "Get everyone into fresh air, switch off the generator if safe, and call 112",
            "Open a window and carry on working",
            "Give them water and let them rest at their desks"
          ],
          "why": "These are signs of carbon monoxide poisoning. Fresh air at once, then emergency help.",
          "hint": "What can’t you see or smell?"
        },
        {
          "ask": "When is it safe to refuel the generator?",
          "options": [
            "When it’s switched off and has cooled down",
            "While it’s running, if you’re careful",
            "As soon as it’s switched off"
          ],
          "why": "Fuel on a hot engine can ignite. Off and cool, every time.",
          "hint": "What happens to petrol on a hot engine?"
        }
      ]
    },
    {
      "code": "HS-05",
      "title": "Lifting, moving and ladders",
      "when": "Carrying stock, moving loads, working at height",
      "aim": "Lift and move loads without injuring your back, stack safely, and use ladders the right way.",
      "facts": [
        [
          "Who",
          "Anyone who lifts, carries or climbs"
        ],
        [
          "Where",
          "Store, warehouse, shop floor, deliveries"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Plan, close, bend, no twist"
        ]
      ],
      "slides": [
        {
          "title": "Before you lift",
          "points": [
            "**Think first:** how heavy is it, how far is it going, and is the way clear?",
            "**Use a trolley or pallet truck** wherever you can. Carrying should be the last choice.",
            "Too heavy, awkward or big for one? **Get help.** A team lift is not a weakness."
          ],
          "picture": {
            "on": "paper",
            "alt": "Before lifting a 50kg bag of rice: check the weight, the route and whether a trolley or a second person is needed",
            "body": [
              {
                "is": "head",
                "title": "Before you lift: rice, 50kg"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "How heavy?",
                    "value": "50kg: too heavy for one",
                    "mark": 1,
                    "strong": true
                  },
                  {
                    "text": "How far?",
                    "value": "Store to van, 30 metres",
                    "mark": 1
                  },
                  {
                    "text": "Route clear?",
                    "value": "Yes",
                    "mark": 1
                  },
                  {
                    "text": "Better way?",
                    "value": "Trolley, or two people",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Get help. Every time.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Lift the right way",
          "points": [
            "**Feet apart**, one slightly forward. **Bend your knees**, not your back.",
            "**Hold the load close** to your body, at waist height.",
            "**Don’t twist.** Turn with your feet.",
            "Put it down the same way: bend your knees, keep it close."
          ],
          "picture": {
            "on": "paper",
            "alt": "How to lift: feet apart, bend the knees, hold it close, don’t twist, set down the same way",
            "body": [
              {
                "is": "head",
                "title": "Lifting"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Do",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Feet apart, knees bent",
                            "on": true
                          },
                          {
                            "text": "Load close to the body",
                            "on": true
                          },
                          {
                            "text": "Turn with your feet",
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
                    "title": "Don’t",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Bend from the back",
                            "on": false
                          },
                          {
                            "text": "Hold it at arm’s length",
                            "on": false
                          },
                          {
                            "text": "Twist while holding",
                            "on": false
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
                "text": "Down the same way.",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Stack it safely",
          "points": [
            "**Heavy at the bottom, light at the top.** Things at head height or above should be light.",
            "Don’t stack higher than the shelf or the label says, and never against a door or exit.",
            "Check shelving is **fixed and not bent**. Report damaged racking at once."
          ],
          "picture": {
            "on": "paper",
            "alt": "Shelving with heavy rice bags at the bottom, medium cartons in the middle and light boxes at the top",
            "body": [
              {
                "is": "head",
                "title": "Store shelving"
              },
              {
                "is": "table",
                "cols": [
                  "Shelf",
                  "What goes there"
                ],
                "rows": [
                  [
                    "Top",
                    {
                      "text": "Light: tissue, paper plates",
                      "mark": 1
                    }
                  ],
                  [
                    "Middle",
                    "Cartons up to 15kg"
                  ],
                  [
                    "Bottom",
                    {
                      "text": "Heavy: rice, oil, drinks",
                      "mark": 1
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Bent upright on bay 4: reported.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Ladders",
          "points": [
            "Use a **proper ladder**, never chairs, boxes or shelves.",
            "Check it before use: **no broken rungs, feet in good order, on firm, level ground.**",
            "Keep **three points of contact**: two feet and a hand, or two hands and a foot. Don’t lean out; move the ladder."
          ],
          "careful": "Don’t carry heavy loads up a ladder. If you need both hands, use a platform or get help.",
          "picture": {
            "on": "scene",
            "alt": "Kunle uses a checked ladder on level ground with Emeka footing it, keeping three points of contact while he reaches a box",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Kunle checks the ladder: rungs and feet fine.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Emeka",
                    "text": "I’ll foot it for you.",
                    "mark": 2
                  },
                  {
                    "from": "note",
                    "text": "He climbs, keeping one hand on the ladder.",
                    "mark": 3
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "It’s too far to the right. I’ll come down and move it.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Lift something too heavy alone to save time.",
        "Stand on chairs, boxes or shelves to reach.",
        "Store heavy items above shoulder height."
      ],
      "trouble": [
        [
          "There’s no trolley and nobody to help",
          "Wait, or split the load. Tell your supervisor you need a trolley."
        ],
        [
          "Your back hurts after lifting",
          "Stop, tell your supervisor, and report it, even if it seems minor."
        ],
        [
          "The ladder is damaged",
          "Don’t use it. Label it “do not use” and report it."
        ]
      ],
      "remember": {
        "rule": "Plan, close, bend the knees, no twist.",
        "turn": "Before your next heavy lift, stop and ask: is there a trolley, or someone to help?"
      },
      "rules": [
        "Loads over {limit|The weight that needs two people or a trolley|25kg} need two people or a trolley."
      ],
      "questions": [
        {
          "ask": "You need to move a 50kg bag of rice to the van. What’s best?",
          "options": [
            "Use a trolley, or lift it with a colleague",
            "Lift it carefully on your own",
            "Drag it along the floor"
          ],
          "why": "Too heavy for one person. A trolley or a team lift avoids a back injury.",
          "hint": "Is it safe for one person?"
        },
        {
          "ask": "You’re on a ladder and the box is just out of reach. What do you do?",
          "options": [
            "Come down and move the ladder",
            "Lean out and stretch for it",
            "Stand on the top step"
          ],
          "why": "Leaning out is how falls happen. Moving the ladder takes a minute.",
          "hint": "What happens to your balance when you lean?"
        }
      ]
    },
    {
      "code": "HS-06",
      "title": "First aid and emergencies",
      "when": "Someone is hurt or taken ill",
      "aim": "Know what to do in the first minutes: check for danger, get help, call 112, and give simple first aid for bleeding, burns, falls and shocks.",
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
          "9 minutes"
        ],
        [
          "You’ll leave with",
          "Danger, help, 112, then care"
        ]
      ],
      "before": [
        "You know where the first aid box is, and who your first aiders are (HS-01)."
      ],
      "beforeNote": {
        "title": "This isn’t a first aid course",
        "text": "It covers what anyone can do until a trained first aider or the emergency services arrive. Trained first aiders do more."
      },
      "slides": [
        {
          "title": "The first minute",
          "points": [
            "**Danger:** is it safe for you to go near? Don’t become a second casualty.",
            "**Help:** shout for a first aider and someone to help.",
            "**112:** call, or ask someone to, if it’s serious. Say where you are, what happened, and how the person is.",
            "**Stay with them**, keep them calm, and don’t give food, drink or medicine."
          ],
          "picture": {
            "on": "paper",
            "alt": "The first minute after an accident: check for danger, shout for help, call 112, stay with them",
            "body": [
              {
                "is": "head",
                "title": "Someone is hurt"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Danger?",
                    "value": "Safe to go near?",
                    "mark": 1
                  },
                  {
                    "text": "Help!",
                    "value": "First aider, and a helper",
                    "mark": 2
                  },
                  {
                    "text": "112",
                    "value": "Where, what, how they are",
                    "mark": 3,
                    "strong": true
                  },
                  {
                    "text": "Stay",
                    "value": "Calm, no food, drink or pills",
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Bleeding and burns",
          "points": [
            "**Bleeding:** press firmly on the wound with a clean cloth or dressing, and keep pressing. Raise it if you can.",
            "**Burns:** cool under **cool running water for 20 minutes**. Remove rings or watches nearby, unless stuck.",
            "Cover a burn loosely with cling film or a clean, non-fluffy cloth. **No butter, toothpaste or oil.**"
          ],
          "picture": {
            "on": "paper",
            "alt": "First aid for bleeding and burns: firm pressure on a wound, and cool running water for 20 minutes on a burn",
            "body": [
              {
                "is": "head",
                "title": "Bleeding and burns"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Bleeding",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Firm pressure, clean cloth",
                            "on": true
                          },
                          {
                            "text": "Keep pressing",
                            "on": true
                          },
                          {
                            "text": "Raise it if you can",
                            "on": true
                          }
                        ]
                      }
                    ],
                    "mark": 1
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Burns",
                    "body": [
                      {
                        "is": "checks",
                        "items": [
                          {
                            "text": "Cool running water, 20 min",
                            "on": true
                          },
                          {
                            "text": "Cover loosely, cling film",
                            "on": true
                          },
                          {
                            "text": "No butter or toothpaste",
                            "on": false
                          }
                        ]
                      }
                    ],
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Falls, shocks and collapses",
          "points": [
            "**After a fall**, if they may have hurt their head, neck or back, **don’t move them** unless they’re in danger. Call 112.",
            "**Electric shock:** switch off the power **before** you touch them.",
            "**Collapsed and not breathing normally:** call 112 straight away and follow the call handler’s instructions. A trained first aider will start CPR."
          ],
          "careful": "Never move someone after a bad fall “to make them comfortable”. Moving a hurt neck or back can cause lasting injury.",
          "picture": {
            "on": "scene",
            "alt": "A colleague falls from a ladder. Joy tells them to stay still, sends Emeka for the first aider, and calls 112.",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Kunle falls from the ladder and lands on his back."
                  },
                  {
                    "from": "us",
                    "who": "Joy",
                    "text": "Kunle, don’t move. Stay still.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Joy",
                    "text": "Emeka, get Bisi, the first aider!",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Joy",
                    "text": "Hello, 112? A man has fallen from a ladder at 14 Allen Avenue, Ikeja. He’s awake but his back hurts.",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The first aid box",
          "points": [
            "Know **where it is**, and keep it **stocked**. Tell your supervisor when something runs out.",
            "It holds dressings, bandages, gloves, plasters and cleansing wipes. **Not medicines.**",
            "Use gloves when dealing with blood or body fluids, and wash your hands after."
          ],
          "picture": {
            "on": "paper",
            "alt": "A first aid box checklist with dressings, bandages, gloves, plasters and wipes, and a note that it shouldn’t contain medicines",
            "body": [
              {
                "is": "head",
                "title": "First aid box",
                "tag": {
                  "text": "Checked monthly",
                  "tone": "green"
                }
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Sterile dressings",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Bandages and plasters",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Disposable gloves",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Cleansing wipes",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "No medicines in the box.",
                "tone": "amber",
                "mark": 2
              }
            ]
          }
        }
      ],
      "never": [
        "Rush in where there’s danger, like live electricity or fumes.",
        "Move someone who may have hurt their head, neck or back.",
        "Give someone medicine from your own bag."
      ],
      "trouble": [
        [
          "Nobody is answering 112",
          "Keep trying, and call your local emergency or hospital number. Send someone to the road to guide help in."
        ],
        [
          "The person refuses help",
          "Stay with them, keep encouraging them, and tell your supervisor. Call 112 anyway if it’s serious."
        ],
        [
          "You’re not sure if it’s serious",
          "Call 112 and ask. It’s better to call and not need them."
        ]
      ],
      "remember": {
        "rule": "Danger, help, 112, then care.",
        "turn": "Save 112 and your nearest hospital’s number in your phone, and find the first aid box."
      },
      "rules": [
        "Our first aiders are {aiders|Your first aiders|Bisi and Mr Ojo}. The first aid box is {box|Where the first aid box is|in the back office, by the door}.",
        "The nearest hospital is {hospital|Your nearest hospital|the General Hospital, Ikeja, 0803 000 0000}."
      ],
      "questions": [
        {
          "ask": "A colleague is lying still beside a cable sparking on the floor. What do you do first?",
          "options": [
            "Switch off the power before going near",
            "Pull them away from the cable",
            "Check if they’re breathing"
          ],
          "why": "Touching them while the power is on could electrocute you too.",
          "hint": "What could happen to you?"
        },
        {
          "ask": "A colleague burns their hand on the generator. What do you do?",
          "options": [
            "Cool it under cool running water for 20 minutes",
            "Rub butter or toothpaste on it",
            "Wrap it tightly in a bandage"
          ],
          "why": "Cool running water limits the damage. Butter and toothpaste trap heat and can cause infection.",
          "hint": "What takes the heat out?"
        },
        {
          "ask": "Someone falls from a ladder and says their back hurts. What do you do?",
          "options": [
            "Tell them not to move, get the first aider, and call 112",
            "Help them up and onto a chair",
            "Give them painkillers and let them rest"
          ],
          "why": "Moving someone with a back injury can make it much worse.",
          "hint": "What might moving them do?"
        }
      ]
    },
    {
      "code": "HS-07",
      "title": "Report accidents and near misses",
      "when": "After any accident, injury, illness or near miss",
      "aim": "Report every accident and near miss promptly, so the cause gets fixed, and so injured staff get the compensation the law provides.",
      "facts": [
        [
          "Who",
          "Everyone, and supervisors"
        ],
        [
          "Where",
          "Accident book, HR system"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Report it the same day"
        ]
      ],
      "slides": [
        {
          "title": "Report every one",
          "points": [
            "Report **every accident and injury at work**, however small: a cut, a strain, a fall with no injury.",
            "Report **near misses** too: the shelf that nearly fell, the van that nearly reversed into someone.",
            "Near misses are **free lessons.** The next one may not miss."
          ],
          "picture": {
            "on": "paper",
            "alt": "A month’s accident and near miss log at one branch, showing near misses that came before an injury in the same place",
            "body": [
              {
                "is": "head",
                "title": "Accident and near miss log",
                "tag": {
                  "text": "November",
                  "tone": "grey"
                }
              },
              {
                "is": "table",
                "cols": [
                  "Date",
                  "What",
                  "Injury?"
                ],
                "rows": [
                  [
                    "2 Nov",
                    {
                      "text": "Box fell from top shelf, bay 4",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Near miss",
                        "tone": "amber"
                      }
                    }
                  ],
                  [
                    "9 Nov",
                    {
                      "text": "Box fell from top shelf, bay 4",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Near miss",
                        "tone": "amber"
                      }
                    }
                  ],
                  [
                    "20 Nov",
                    "Box fell from bay 4, hit Kunle’s shoulder",
                    {
                      "tag": {
                        "text": "Injury",
                        "tone": "red",
                        "mark": 3
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Every one goes in the log.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "What to write",
          "points": [
            "**When and where** it happened, **who** was involved, and **who saw it.**",
            "**What happened**, in plain words, and **any injury** and treatment.",
            "**What could stop it happening again.** You often know better than anyone."
          ],
          "picture": {
            "on": "paper",
            "alt": "An accident report with when, where, who, witnesses, what happened, injury, treatment and an idea to prevent it",
            "body": [
              {
                "is": "head",
                "title": "Accident report",
                "tag": {
                  "text": "Same day",
                  "tone": "green"
                }
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "When, where",
                    "value": "20 Nov, 10:40, store bay 4",
                    "mark": 1
                  },
                  {
                    "label": "Who",
                    "value": "Kunle Bakare",
                    "mark": 1
                  },
                  {
                    "label": "Saw it",
                    "value": "Emeka",
                    "mark": 1
                  },
                  {
                    "label": "What happened",
                    "value": "Box fell from the top shelf onto his shoulder",
                    "mark": 2
                  },
                  {
                    "label": "Injury",
                    "value": "Bruised shoulder, first aid given",
                    "mark": 2
                  },
                  {
                    "label": "To stop it",
                    "value": "Move heavy boxes off the top shelf of bay 4",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "What the law says about injuries",
          "points": [
            "Under the **Employee’s Compensation Act 2010**, an injured employee must tell the employer **within 14 days**. Tell them straight away if you can.",
            "The employer must report the injury to the **NSITF within 7 days** of being told. Deaths must be reported at once.",
            "Reporting is what makes compensation possible. **An injury that isn’t reported may not be covered.**"
          ],
          "tip": "Even a small injury can turn serious later. Report it now, so you’re covered if it does.",
          "picture": {
            "on": "paper",
            "alt": "The reporting timeline under the Employee’s Compensation Act: employee tells employer within 14 days, employer tells NSITF within 7 days",
            "body": [
              {
                "is": "head",
                "title": "Employee’s Compensation Act 2010"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Injury happens",
                    "value": "Tell your supervisor now",
                    "mark": 1,
                    "strong": true
                  },
                  {
                    "text": "Within 14 days",
                    "value": "Employee tells the employer",
                    "mark": 1
                  },
                  {
                    "text": "Within 7 days of that",
                    "value": "Employer reports to the NSITF",
                    "mark": 2
                  },
                  {
                    "text": "A death",
                    "value": "Reported at once",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Not reported may mean not covered.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Keep quiet about an injury because it seems small.",
        "Ignore a near miss because nobody was hurt.",
        "Discourage anyone from reporting an accident."
      ],
      "trouble": [
        [
          "You were hurt but didn’t report it at the time",
          "Report it now. Within 14 days is what the law expects, but late is better than never."
        ],
        [
          "You’re worried you’ll be blamed",
          "Reports are to fix causes, not to blame people. Report what happened honestly."
        ],
        [
          "A visitor or customer is hurt",
          "Give first aid, and report it the same way, with their contact details."
        ]
      ],
      "remember": {
        "rule": "Every accident, every near miss, same day.",
        "turn": "Think of a near miss you’ve seen at work. Was it reported? If not, report it today."
      },
      "rules": [
        "Accidents and near misses are recorded in {where|Where accidents are recorded|the accident book and Centa HR} and reported to {who|Who accidents are reported to|the safety lead}."
      ],
      "questions": [
        {
          "ask": "A box falls from a shelf and lands next to you, but doesn’t hit you. What do you do?",
          "options": [
            "Report it as a near miss",
            "Nothing, since nobody was hurt",
            "Pick it up and put it back on the shelf"
          ],
          "why": "Near misses show where the next injury will happen. Reporting it gets the cause fixed.",
          "hint": "What might happen next time?"
        },
        {
          "ask": "Under the Employee’s Compensation Act, how long has an injured employee to tell the employer?",
          "options": [
            "14 days",
            "7 days",
            "30 days"
          ],
          "why": "The Act gives 14 days; the employer then has 7 days to report to the NSITF. Telling them at once is best.",
          "hint": "The employer’s deadline to the NSITF is shorter."
        }
      ]
    },
    {
      "code": "HS-08",
      "title": "Your health at work",
      "when": "Every day, and when work gets hard",
      "aim": "Look after your health at work: heat and water, screens and posture, tiredness and long hours, driving for work, stress, and aggression from others.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Shop floor, desk, road, everywhere"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Small habits that add up"
        ]
      ],
      "slides": [
        {
          "title": "Heat and water",
          "points": [
            "In hot stores, kitchens and yards, **drink water regularly**, before you feel thirsty.",
            "Take breaks in the shade or a cooler room. **Watch for headache, dizziness, cramps or confusion.**",
            "If someone feels faint from heat: move them somewhere cool, loosen tight clothing, give sips of water. Call 112 if they’re confused or collapse."
          ],
          "picture": {
            "on": "paper",
            "alt": "Staying safe in heat: drink water before you’re thirsty, take breaks in the shade, watch for warning signs",
            "body": [
              {
                "is": "head",
                "title": "Hot days"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Water every hour, before thirsty",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Breaks in the shade or a cool room",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Watch: headache, dizziness, cramps",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Confused or collapsed: 112.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Screens and posture",
          "points": [
            "Screen **at eye level**, about an arm’s length away. Feet flat, back supported.",
            "**Look away every 20 minutes** at something far away, for a few seconds.",
            "**Stand up and move** at least once an hour. Long sitting is hard on your back and your health."
          ],
          "picture": {
            "on": "paper",
            "alt": "Setting up a desk: screen at eye level and arm’s length, feet flat, back supported, look away and move regularly",
            "body": [
              {
                "is": "head",
                "title": "At your desk"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Screen",
                    "value": "Eye level, arm’s length",
                    "mark": 1
                  },
                  {
                    "text": "Feet and back",
                    "value": "Flat, supported",
                    "mark": 1
                  },
                  {
                    "text": "Eyes",
                    "value": "Look far away every 20 min",
                    "mark": 2
                  },
                  {
                    "text": "Body",
                    "value": "Stand and move every hour",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Tiredness and driving for work",
          "points": [
            "**Long hours and night shifts** make mistakes and injuries more likely. Take your breaks; they’re for safety, not just rest.",
            "**Driving for work:** seat belt always, **no phone while driving**, and stop to rest if you’re tired.",
            "Never drive, operate machinery or work at height after alcohol, or medicine that makes you drowsy."
          ],
          "careful": "If you’re too tired to work safely, tell your supervisor. Pushing on is how serious accidents happen.",
          "picture": {
            "on": "phone",
            "alt": "A delivery driver messages his supervisor that he’s too tired after a long day to drive safely, and they agree a plan",
            "body": [
              {
                "is": "head",
                "title": "Bisi, supervisor"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "text": "I’ve been driving since 6. I’m too tired to do the Lekki run safely tonight."
                  },
                  {
                    "from": "them",
                    "text": "Thanks for saying. Emeka will take it. Go home and rest."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Seat belt, no phone, rest when tired.",
                "tone": "blue",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Stress, and aggression from others",
          "points": [
            "**Stress** is a health issue, not a weakness. Workload, conflict or problems at home can all build up.",
            "Talk to your manager or HR early. **Many problems are easier to fix before they’re big.**",
            "**Customers or anyone else who threaten or attack you:** move away, get help, and report it. Nobody should accept violence as part of the job."
          ],
          "picture": {
            "on": "scene",
            "alt": "Emeka tells his manager in a one-to-one that the workload is affecting his sleep, and they agree to move one task",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Emeka",
                    "text": "I haven’t been sleeping well. The extra deliveries are too much.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Manager",
                    "text": "Thank you for telling me. Let’s move the Saturday run to Kunle for now.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Manager",
                    "text": "And HR can tell you about the support we offer.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Threatened or attacked? Move away, get help, report it.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Skip water and breaks on hot days.",
        "Use your phone while driving for work.",
        "Keep working when you’re too tired or unwell to work safely."
      ],
      "trouble": [
        [
          "There’s no drinking water at work",
          "Tell your supervisor. Clean drinking water is a basic welfare need."
        ],
        [
          "Your manager is the cause of the stress",
          "Talk to HR in confidence, or another manager you trust."
        ],
        [
          "A customer threatens you",
          "Move away, call your supervisor or security, and report it. Follow the steps in your company’s safety plan."
        ]
      ],
      "remember": {
        "rule": "Water, breaks, movement, and speak up early.",
        "turn": "Set a reminder to stand up and look away from your screen once an hour tomorrow."
      },
      "rules": [
        "Staff can get support from {support|Where staff can get support|HR, and our staff health insurance (HMO)}."
      ],
      "questions": [
        {
          "ask": "On a hot day in the store, when should you drink water?",
          "options": [
            "Regularly, before you feel thirsty",
            "Only when you feel thirsty",
            "At lunchtime and at the end of the shift"
          ],
          "why": "By the time you’re thirsty you’re already losing water. Small amounts often keep you safe.",
          "hint": "What happens in the heat before you notice thirst?"
        },
        {
          "ask": "You’ve been driving since 6 am and feel too tired for the last delivery. What do you do?",
          "options": [
            "Tell your supervisor you’re too tired to drive safely",
            "Drink something with caffeine and carry on",
            "Drive slowly with the window down"
          ],
          "why": "Tired driving causes serious crashes. Saying so lets your supervisor plan safely.",
          "hint": "What happens if you fall asleep at the wheel?"
        }
      ]
    }
  ]
}$course$::jsonb, 13, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'health-and-safety'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'health-and-safety';

COMMIT;
