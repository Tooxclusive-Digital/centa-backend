-- Publishes Food Hygiene (food-hygiene), 7 lessons, as
-- number 22 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/food-hygiene.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('food-hygiene', $course${
  "slug": "food-hygiene",
  "title": "Food Hygiene",
  "category": "Compliance",
  "summary": "For everyone who handles, stores or sells food: why it matters, personal hygiene, cleaning and pests, keeping raw and cooked apart, safe temperatures and power cuts, deliveries, storage and dates, and allergies and complaints.",
  "audience": "Anyone who handles, stores, prepares or sells food",
  "suggestedRoles": [
    "food handler",
    "cook",
    "storekeeper",
    "sales associate",
    "cashier",
    "supervisor"
  ],
  "colour": "teal",
  "addedOn": "2026-12-21",
  "sample": "FH-05",
  "lessons": [
    {
      "code": "FH-01",
      "title": "Why food hygiene matters",
      "when": "Before you handle any food",
      "aim": "Understand how food makes people ill, the law you work under, and the five keys to safer food.",
      "facts": [
        [
          "Who",
          "Everyone who handles food"
        ],
        [
          "Where",
          "Shop, store, kitchen, canteen"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "The five keys to safer food"
        ]
      ],
      "slides": [
        {
          "title": "Food can make people very ill",
          "points": [
            "Germs in food cause **diarrhoea, vomiting, typhoid and cholera**. They can kill, especially children and older people.",
            "**Lassa fever** spreads through food and surfaces soiled by **rats**.",
            "Most food illness comes from simple slips: dirty hands, food left out, raw and cooked mixed."
          ],
          "picture": {
            "on": "paper",
            "alt": "What unsafe food causes, and the simple slips behind most of it",
            "body": [
              {
                "is": "head",
                "title": "Unsafe food causes"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Diarrhoea and vomiting",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Typhoid and cholera",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Lassa fever, from rats",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Usually: dirty hands, food left out, raw and cooked mixed.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "The five keys",
          "points": [
            "**Keep clean.**",
            "**Separate raw and cooked.**",
            "**Cook thoroughly.**",
            "**Keep food at safe temperatures.**",
            "**Use safe water and raw materials.** These are the World Health Organization’s Five Keys to Safer Food."
          ],
          "picture": {
            "on": "paper",
            "alt": "The WHO Five Keys to Safer Food",
            "body": [
              {
                "is": "head",
                "title": "Five keys to safer food"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "1",
                    "value": "Keep clean",
                    "mark": 1
                  },
                  {
                    "text": "2",
                    "value": "Separate raw and cooked",
                    "mark": 2
                  },
                  {
                    "text": "3",
                    "value": "Cook thoroughly",
                    "mark": 3
                  },
                  {
                    "text": "4",
                    "value": "Safe temperatures",
                    "mark": 4
                  },
                  {
                    "text": "5",
                    "value": "Safe water and raw materials",
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The law",
          "points": [
            "NAFDAC’s **Food Hygiene Regulations 2025** set the rules for places that handle food.",
            "Food handlers need a valid **food handler’s test report** from a registered doctor. Keep yours up to date.",
            "Selling **expired** or unsafe food is an offence. NAFDAC can seize goods and close premises."
          ],
          "picture": {
            "on": "paper",
            "alt": "The law: NAFDAC Food Hygiene Regulations 2025, a food handler’s test report, and no expired food",
            "body": [
              {
                "is": "head",
                "title": "NAFDAC rules"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Food Hygiene Regulations 2025",
                    "mark": 1
                  },
                  {
                    "text": "Food handler’s test report",
                    "value": "Valid, from a registered doctor",
                    "mark": 2
                  },
                  {
                    "text": "Expired or unsafe food",
                    "value": "Never sold",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Handle food without a valid food handler’s test report, if your job needs one.",
        "Think “it’s only a small slip”. Small slips cause most food illness."
      ],
      "trouble": [
        [
          "Your food handler’s test report has expired",
          "Tell your supervisor before your next shift, and get it renewed."
        ],
        [
          "A customer says your food made them ill",
          "Take it seriously, write down the details, and tell your supervisor straight away. See FH-07."
        ]
      ],
      "rules": [
        "Food handler’s test reports are renewed every {how|How often|6 months}, arranged by {who|Who arranges them|the store manager}."
      ],
      "remember": {
        "rule": "Clean, separate, cook, chill, safe water.",
        "turn": "Check the date on your food handler’s test report. Is it still valid?"
      },
      "questions": [
        {
          "ask": "Which disease spreads through food and surfaces soiled by rats?",
          "options": [
            "Lassa fever",
            "Malaria",
            "Measles"
          ],
          "why": "Lassa fever spreads from rats’ urine and droppings on food and surfaces.",
          "hint": "It’s linked to rats."
        },
        {
          "ask": "What do food handlers need under NAFDAC’s Food Hygiene Regulations 2025?",
          "options": [
            "A valid food handler’s test report from a registered doctor",
            "A university degree",
            "Nothing, if they wear gloves"
          ],
          "why": "The regulations require people handling food to have a valid food handler’s test report.",
          "hint": "It’s about your health."
        }
      ]
    },
    {
      "code": "FH-02",
      "title": "Personal hygiene",
      "when": "Every shift",
      "aim": "Keep your hands, body and clothes clean, and stay off food when you’re ill.",
      "facts": [
        [
          "Who",
          "Everyone who handles food"
        ],
        [
          "Where",
          "Every shift"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "When and how to wash your hands"
        ]
      ],
      "slides": [
        {
          "title": "Wash your hands properly",
          "points": [
            "Use **soap and clean running water**, for at least **20 seconds**.",
            "Wash palms, backs, between fingers, thumbs, nails and wrists.",
            "Dry with a clean towel or paper. Not on your uniform."
          ],
          "picture": {
            "on": "paper",
            "alt": "Hand washing: soap and running water, at least 20 seconds, every part of the hand, dried on a clean towel",
            "body": [
              {
                "is": "head",
                "title": "Washing hands"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Soap, running water",
                    "value": "20 seconds or more",
                    "mark": 1
                  },
                  {
                    "text": "Palms, backs, fingers",
                    "value": "Thumbs, nails, wrists",
                    "mark": 2
                  },
                  {
                    "text": "Dry",
                    "value": "Clean towel or paper",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When to wash",
          "points": [
            "**Before** you start work, and before you touch ready-to-eat food.",
            "**After** the toilet, touching raw meat, fish or eggs, and handling rubbish or money.",
            "**After** coughing, sneezing, touching your face or phone, and after breaks."
          ],
          "picture": {
            "on": "paper",
            "alt": "When to wash hands: before work and ready-to-eat food; after the toilet, raw food, rubbish, money, coughing or phone",
            "body": [
              {
                "is": "head",
                "title": "Wash your hands"
              },
              {
                "is": "table",
                "cols": [
                  "Before",
                  "After"
                ],
                "rows": [
                  [
                    {
                      "text": "Starting work",
                      "mark": 1
                    },
                    {
                      "text": "The toilet",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": "Ready-to-eat food",
                      "mark": 1
                    },
                    {
                      "text": "Raw meat, fish, eggs",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": ""
                    },
                    {
                      "text": "Rubbish, money",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "text": ""
                    },
                    {
                      "text": "Coughing, your phone, breaks",
                      "mark": 3
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Clean and covered",
          "points": [
            "A **clean uniform** or apron every shift. Hair **tied back and covered**.",
            "Short, clean **nails**. No nail polish or false nails near open food.",
            "Remove **rings, bracelets and watches**: germs and bits hide under them.",
            "Cover cuts with a **bright waterproof plaster**, so it’s easy to spot if it falls in."
          ],
          "picture": {
            "on": "paper",
            "alt": "Clean and covered: uniform, hair covered, short nails, no jewellery, cuts under a blue plaster",
            "body": [
              {
                "is": "head",
                "title": "Ready for the shift"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Clean uniform, hair covered",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Short nails, no polish",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "No rings or watch",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Cut covered, blue plaster",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Ill? Stay off food",
          "points": [
            "Tell your supervisor **before your shift** if you have diarrhoea, vomiting, fever, or a skin or eye infection.",
            "Don’t handle food until **48 hours after** diarrhoea or vomiting stops. It’s a widely used food-safety rule.",
            "You won’t be punished for telling. Working ill puts customers at risk."
          ],
          "careful": "Coming in ill to “not let the team down” can spread illness to customers and colleagues.",
          "picture": {
            "on": "phone",
            "alt": "A staff member messages the supervisor before the shift to say she has diarrhoea, and the supervisor agrees",
            "body": [
              {
                "is": "head",
                "title": "Tunde (Supervisor)"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Bisi",
                    "text": "Good morning. I’ve had diarrhoea since last night. I can’t do the deli today.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Tunde",
                    "text": "Thanks for telling me. Rest, and don’t come back to food until 48 hours after it stops."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Off food until 48 hours after symptoms stop.",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Telling is the right thing.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Handle food with diarrhoea or vomiting.",
        "Dry your hands on your uniform or apron."
      ],
      "trouble": [
        [
          "There’s no soap or water at the sink",
          "Tell your supervisor straight away. Don’t handle food until it’s fixed."
        ],
        [
          "You cut yourself at work",
          "Clean it, cover it with a waterproof plaster, and wear a glove over it."
        ]
      ],
      "rules": [
        "Staff tell {who|Who to tell|the supervisor} about any illness before their shift, by {how|How|phone or WhatsApp}."
      ],
      "remember": {
        "rule": "Wash often, 20 seconds. Ill? Off food.",
        "turn": "Wash your hands the full way now, counting to 20, and see how long it really takes."
      },
      "questions": [
        {
          "ask": "For how long should you wash your hands?",
          "options": [
            "At least 20 seconds",
            "3 seconds",
            "Just a quick rinse"
          ],
          "why": "At least 20 seconds with soap and running water removes the germs a quick rinse leaves behind.",
          "hint": "Longer than most people think."
        },
        {
          "ask": "You had diarrhoea last night but feel better this morning. Can you work on the deli?",
          "options": [
            "No: stay off food until 48 hours after it stops",
            "Yes, if you wash your hands well",
            "Yes, if you wear gloves"
          ],
          "why": "You can still carry the germs after you feel better. Stay off food until 48 hours after symptoms stop.",
          "hint": "Can you still spread it?"
        }
      ]
    },
    {
      "code": "FH-03",
      "title": "Clean as you go, and keep pests out",
      "when": "Every shift",
      "aim": "Keep surfaces and equipment clean, and stop rats, cockroaches and flies getting to food.",
      "facts": [
        [
          "Who",
          "Everyone who handles food"
        ],
        [
          "Where",
          "Counters, kitchens, stores"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Clean, pest-free food areas"
        ]
      ],
      "slides": [
        {
          "title": "Clean as you go",
          "points": [
            "**Wipe spills** straight away, and clean surfaces between jobs.",
            "**Clean, then disinfect**: wash off dirt with hot soapy water first, then use the disinfectant.",
            "Follow the **cleaning schedule**, and sign it when done."
          ],
          "picture": {
            "on": "paper",
            "alt": "A cleaning schedule: what, how often, and signed when done",
            "body": [
              {
                "is": "head",
                "title": "Cleaning schedule: deli"
              },
              {
                "is": "table",
                "cols": [
                  "What",
                  "How often",
                  "Done"
                ],
                "rows": [
                  [
                    {
                      "text": "Counters and boards",
                      "mark": 1
                    },
                    {
                      "text": "After each job"
                    },
                    {
                      "tag": {
                        "text": "Signed",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Slicer",
                      "mark": 2
                    },
                    {
                      "text": "Every 4 hours"
                    },
                    {
                      "tag": {
                        "text": "Signed",
                        "tone": "green",
                        "mark": 3
                      }
                    }
                  ],
                  [
                    {
                      "text": "Floor"
                    },
                    {
                      "text": "End of shift"
                    },
                    {
                      "tag": {
                        "text": "Due",
                        "tone": "amber"
                      }
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Cloths and bins",
          "points": [
            "Use **separate cloths** for raw food areas and for everything else. Wash or change them often.",
            "**Bins** have lids, are emptied often, and are kept away from food.",
            "Wash your hands after touching bins or rubbish."
          ],
          "picture": {
            "on": "paper",
            "alt": "Separate cloths, lidded bins away from food, and washing hands after rubbish",
            "body": [
              {
                "is": "head",
                "title": "Cloths and bins"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Red cloth",
                    "value": "Raw meat area only",
                    "mark": 1
                  },
                  {
                    "text": "Blue cloth",
                    "value": "Everything else",
                    "mark": 1
                  },
                  {
                    "text": "Bins",
                    "value": "Lids on, emptied often, away from food",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Wash hands after rubbish.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Keep pests out",
          "points": [
            "Store food in **sealed containers**, off the floor.",
            "Look for signs: **droppings**, gnawed packets, cockroaches, flies.",
            "Seen signs? **Report it** straight away, and throw away any food they may have touched.",
            "Keep doors closed or screened, and fill gaps and holes."
          ],
          "careful": "Rat droppings near food can mean Lassa fever risk. Never sweep them dry: it spreads dust. Report it and follow your supervisor’s instructions.",
          "picture": {
            "on": "paper",
            "alt": "Pest checks: sealed containers off the floor, signs of rats and cockroaches, report and throw away",
            "body": [
              {
                "is": "head",
                "title": "Pest check: store room"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Food sealed, off the floor",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Droppings found by the rice",
                    "on": false,
                    "mark": 2
                  },
                  {
                    "text": "Reported to supervisor",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Gnawed bags thrown away",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Door kept closed, gaps filled.",
                "tone": "grey",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Store food on the floor or in open bags.",
        "Sweep up rat droppings dry, or ignore them."
      ],
      "trouble": [
        [
          "You see a rat in the store",
          "Tell your supervisor now. Check and throw away anything it could have touched."
        ],
        [
          "There’s no time to clean",
          "Tell your supervisor. Cleaning isn’t optional with food."
        ]
      ],
      "rules": [
        "Pest control visits every {how|How often|month}. Sightings are reported to {who|Who to tell|the store manager} straight away."
      ],
      "remember": {
        "rule": "Clean as you go. Sealed and off the floor.",
        "turn": "Walk your food store. Is anything open, on the floor, or showing signs of pests?"
      },
      "questions": [
        {
          "ask": "You find rat droppings beside bags of rice. What do you do?",
          "options": [
            "Report it now, and throw away any bags they may have touched",
            "Sweep them up and carry on",
            "Move the rice and say nothing"
          ],
          "why": "Rats can spread Lassa fever. Report it, throw away anything at risk, and don’t sweep droppings dry.",
          "hint": "What can rats spread?"
        },
        {
          "ask": "What’s the right order for cleaning a surface?",
          "options": [
            "Clean off the dirt first, then disinfect",
            "Disinfect first, then wipe",
            "Just spray disinfectant"
          ],
          "why": "Disinfectant works badly on dirt. Clean first, then disinfect.",
          "hint": "Can disinfectant reach germs under dirt?"
        }
      ]
    },
    {
      "code": "FH-04",
      "title": "Keep raw and cooked apart",
      "when": "Whenever you handle raw meat, fish or eggs",
      "aim": "Stop germs moving from raw food to food that’s ready to eat.",
      "facts": [
        [
          "Who",
          "Everyone who handles food"
        ],
        [
          "Where",
          "Kitchens, counters, fridges"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "How to keep them apart"
        ]
      ],
      "slides": [
        {
          "title": "How germs spread",
          "points": [
            "**Raw** meat, chicken, fish and eggs carry germs that cooking kills.",
            "If their juices touch **ready-to-eat** food, like bread, salad or cooked meat, nothing kills them.",
            "They spread on **hands, boards, knives, cloths and surfaces**."
          ],
          "picture": {
            "on": "paper",
            "alt": "Germs from raw chicken spread on a knife to cooked food",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Spreads germs",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Raw chicken, then bread on the same board",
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
                    "title": "Kept apart",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Separate board and knife",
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
                "text": "Cooking kills germs. Ready-to-eat food isn’t cooked again.",
                "tone": "amber",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Separate everything",
          "points": [
            "Use **separate boards and knives** for raw and ready-to-eat food, often colour-coded.",
            "If you must share, **wash and disinfect** in between.",
            "Wash your hands after touching raw food, every time."
          ],
          "picture": {
            "on": "paper",
            "alt": "Colour-coded boards: red for raw meat, blue for raw fish, green for vegetables, white for ready-to-eat",
            "body": [
              {
                "is": "head",
                "title": "Boards"
              },
              {
                "is": "table",
                "cols": [
                  "Colour",
                  "For"
                ],
                "rows": [
                  [
                    {
                      "text": "Red",
                      "mark": 1
                    },
                    {
                      "text": "Raw meat and chicken"
                    }
                  ],
                  [
                    {
                      "text": "Blue",
                      "mark": 1
                    },
                    {
                      "text": "Raw fish"
                    }
                  ],
                  [
                    {
                      "text": "Green"
                    },
                    {
                      "text": "Vegetables and fruit"
                    }
                  ],
                  [
                    {
                      "text": "White",
                      "mark": 1
                    },
                    {
                      "text": "Ready-to-eat food"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Shared? Wash and disinfect in between.",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Hands washed after raw food.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Store it the right way up",
          "points": [
            "In the fridge, keep **ready-to-eat food at the top**, and **raw meat at the bottom**, covered.",
            "That way, raw juices can’t drip onto food that won’t be cooked.",
            "In the shop, keep raw and ready-to-eat food in **separate displays**."
          ],
          "picture": {
            "on": "paper",
            "alt": "Fridge shelves: ready-to-eat at the top, raw meat covered at the bottom",
            "body": [
              {
                "is": "head",
                "title": "Fridge"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Top",
                    "value": "Cooked meat, dairy, salads",
                    "mark": 1
                  },
                  {
                    "text": "Middle",
                    "value": "Vegetables"
                  },
                  {
                    "text": "Bottom",
                    "value": "Raw meat and fish, covered",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Raw juices can’t drip down onto anything.",
                "tone": "green",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Separate displays in the shop.",
                "tone": "grey",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Use the same board or knife for raw and ready-to-eat food without cleaning it.",
        "Store raw meat above ready-to-eat food."
      ],
      "trouble": [
        [
          "Raw meat dripped onto cooked food",
          "Throw the cooked food away. Clean and disinfect the shelf."
        ],
        [
          "There’s only one board",
          "Prepare ready-to-eat food first, then raw, and clean thoroughly after."
        ]
      ],
      "remember": {
        "rule": "Raw below. Separate boards. Wash between.",
        "turn": "Look in your fridge. Is anything raw stored above ready-to-eat food? Move it now."
      },
      "questions": [
        {
          "ask": "Where should raw chicken go in the fridge?",
          "options": [
            "On the bottom shelf, covered",
            "On the top shelf",
            "Next to the cooked meat"
          ],
          "why": "At the bottom, its juices can’t drip onto ready-to-eat food.",
          "hint": "Where can’t it drip onto anything?"
        },
        {
          "ask": "Raw chicken juice drips onto a tray of cooked jollof rice. What do you do?",
          "options": [
            "Throw the rice away and clean the shelf",
            "Scoop off the top and sell the rest",
            "Heat it up again and sell it"
          ],
          "why": "Germs from raw chicken can spread through it. It isn’t safe. Throw it away.",
          "hint": "Will it be cooked again properly before eating?"
        }
      ]
    },
    {
      "code": "FH-05",
      "title": "Temperatures and power cuts",
      "when": "Whenever food is cooked, chilled or left out",
      "aim": "Keep food out of the danger zone, cook it through, and protect it when the power goes.",
      "facts": [
        [
          "Who",
          "Everyone who handles food"
        ],
        [
          "Where",
          "Fridges, freezers, displays, kitchens"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The temperatures that matter"
        ]
      ],
      "slides": [
        {
          "title": "The danger zone",
          "points": [
            "Germs grow fastest between **5°C and 60°C**: the **danger zone**.",
            "Keep cold food **below 5°C**, and hot food **above 60°C**.",
            "Don’t leave cooked food at room temperature for more than **two hours**."
          ],
          "picture": {
            "on": "paper",
            "alt": "The danger zone between 5°C and 60°C, cold food below 5°C, hot food above 60°C, and the two-hour limit",
            "body": [
              {
                "is": "head",
                "title": "Safe temperatures"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Hot food",
                    "value": "Above 60°C",
                    "mark": 2
                  },
                  {
                    "text": "Danger zone",
                    "value": "5°C – 60°C",
                    "strong": true,
                    "mark": 1
                  },
                  {
                    "text": "Cold food",
                    "value": "Below 5°C",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Cooked food out: 2 hours at most.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Cook it through",
          "points": [
            "Cook food until it’s **70°C** in the middle, or steaming hot all the way through.",
            "Chicken: no pink, and juices run **clear**.",
            "**Reheat** until steaming hot, only once."
          ],
          "picture": {
            "on": "paper",
            "alt": "Cooking: 70°C in the middle, chicken juices clear, reheat once until steaming",
            "body": [
              {
                "is": "head",
                "title": "Cooking"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Centre temperature",
                    "value": "70°C",
                    "strong": true,
                    "mark": 1
                  },
                  {
                    "text": "Chicken",
                    "value": "No pink, clear juices",
                    "mark": 2
                  },
                  {
                    "text": "Reheating",
                    "value": "Steaming hot, once only",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Check and record",
          "points": [
            "Check **fridge and freezer** temperatures at least twice a day, and write them down.",
            "Fridges **below 5°C**. Freezers at **–18°C** or colder.",
            "Too warm? Tell your supervisor, and check the food inside."
          ],
          "picture": {
            "on": "paper",
            "alt": "A temperature log: fridges below 5°C, freezer at −18°C, and a warm reading reported",
            "body": [
              {
                "is": "head",
                "title": "Temperatures: 21 December"
              },
              {
                "is": "table",
                "cols": [
                  "Unit",
                  "8 AM",
                  "4 PM"
                ],
                "rows": [
                  [
                    {
                      "text": "Dairy fridge",
                      "mark": 2
                    },
                    {
                      "text": "3°C"
                    },
                    {
                      "text": "4°C"
                    }
                  ],
                  [
                    {
                      "text": "Meat fridge",
                      "mark": 2
                    },
                    {
                      "text": "4°C"
                    },
                    {
                      "text": "9°C",
                      "red": true,
                      "mark": 3
                    }
                  ],
                  [
                    {
                      "text": "Freezer",
                      "mark": 2
                    },
                    {
                      "text": "–19°C"
                    },
                    {
                      "text": "–18°C"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Checked twice a day.",
                "tone": "grey",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Meat fridge 9°C: reported at 4:05 PM.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "When the power goes",
          "points": [
            "**Keep the doors shut.** A closed fridge keeps food cold for about **4 hours**; a full, closed freezer for about **48**.",
            "Start the **generator** for fridges and freezers as soon as you can, following the safety rules.",
            "When power is back, check temperatures. If chilled food has been above 5°C for more than two hours, **throw it away**."
          ],
          "careful": "Never run a generator indoors or near windows. See Health and Safety at Work, lesson HS-04.",
          "picture": {
            "on": "paper",
            "alt": "In a power cut: doors shut, generator on outside, then check temperatures and throw out chilled food warm for over two hours",
            "body": [
              {
                "is": "head",
                "title": "Power cut"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Doors",
                    "value": "Shut",
                    "mark": 1
                  },
                  {
                    "text": "Closed fridge",
                    "value": "About 4 hours",
                    "mark": 1
                  },
                  {
                    "text": "Full, closed freezer",
                    "value": "About 48 hours",
                    "mark": 1
                  },
                  {
                    "text": "Generator",
                    "value": "On, outside",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Chilled food above 5°C for 2+ hours: throw it away.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Leave cooked food out for more than two hours.",
        "Refreeze food that has thawed, or sell chilled food that’s been warm too long."
      ],
      "trouble": [
        [
          "The fridge reads 9°C",
          "Tell your supervisor. Check how long it’s been warm, and move food to another fridge."
        ],
        [
          "You don’t know how long the power was off",
          "If in doubt, throw it out. It isn’t worth someone’s health."
        ]
      ],
      "rules": [
        "Fridge and freezer temperatures are checked at {times|When they’re checked|8 AM and 4 PM} by {who|Who checks|the shift supervisor}."
      ],
      "remember": {
        "rule": "Below 5, above 60. Two hours, no more.",
        "turn": "Check your fridge thermometer now. Is it below 5°C? Is there a log, and is it filled in?"
      },
      "questions": [
        {
          "ask": "What’s the danger zone where germs grow fastest?",
          "options": [
            "5°C to 60°C",
            "0°C to 5°C",
            "Above 70°C"
          ],
          "why": "Between 5°C and 60°C germs multiply fast. Keep food colder or hotter than that.",
          "hint": "Between cold and hot."
        },
        {
          "ask": "The power has been off for five hours, and the fridge was opened often. What about the chilled food?",
          "options": [
            "Check the temperature; if it’s been above 5°C for over two hours, throw it away",
            "Sell it quickly before it spoils",
            "Put it in the freezer"
          ],
          "why": "Chilled food that has been warm too long isn’t safe, even if it looks fine.",
          "hint": "How long has it been in the danger zone?"
        },
        {
          "ask": "How hot should food be in the middle when it’s cooked?",
          "options": [
            "70°C",
            "40°C",
            "50°C"
          ],
          "why": "Cooking to 70°C in the centre kills most germs. That’s the WHO guidance.",
          "hint": "Hotter than the danger zone’s top."
        }
      ]
    },
    {
      "code": "FH-06",
      "title": "Deliveries, storage and dates",
      "when": "When stock arrives, and every day after",
      "aim": "Accept only safe food, store it properly, and take it off sale before its date.",
      "facts": [
        [
          "Who",
          "Storekeepers and shop staff"
        ],
        [
          "Where",
          "Delivery bay, store room, shelves"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Safe stock, start to finish"
        ]
      ],
      "slides": [
        {
          "title": "Check deliveries",
          "points": [
            "**Chilled and frozen** food arrives cold: check it with a thermometer.",
            "**Packaging** is whole: no tears, swollen or dented cans, or leaks.",
            "Packaged food has a **NAFDAC number** and a date. No number, no date: don’t accept it.",
            "Reject anything unsafe, and write down why."
          ],
          "picture": {
            "on": "paper",
            "alt": "A delivery check: chilled temperature, packaging, NAFDAC number and date, and a rejected item",
            "body": [
              {
                "is": "head",
                "title": "Delivery: 21 December"
              },
              {
                "is": "table",
                "cols": [
                  "Item",
                  "Check",
                  "Result"
                ],
                "rows": [
                  [
                    {
                      "text": "Frozen chicken"
                    },
                    {
                      "text": "–17°C",
                      "mark": 1
                    },
                    {
                      "tag": {
                        "text": "Accept",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Tinned tomatoes"
                    },
                    {
                      "text": "3 dented, swollen",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Reject 3",
                        "tone": "red",
                        "mark": 4
                      }
                    }
                  ],
                  [
                    {
                      "text": "Biscuits"
                    },
                    {
                      "text": "No NAFDAC number",
                      "mark": 3
                    },
                    {
                      "tag": {
                        "text": "Reject",
                        "tone": "red",
                        "mark": 4
                      }
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Store it properly",
          "points": [
            "Chilled and frozen food goes away **first**, within minutes.",
            "Everything **off the floor**, sealed, in a cool, dry place.",
            "**First expiry, first out**: new stock goes behind older stock."
          ],
          "picture": {
            "on": "paper",
            "alt": "Storage: chilled first, off the floor and sealed, older stock in front",
            "body": [
              {
                "is": "head",
                "title": "Storing stock"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Chilled and frozen",
                    "value": "Away first, in minutes",
                    "mark": 1
                  },
                  {
                    "text": "Dry goods",
                    "value": "Off the floor, sealed",
                    "mark": 2
                  },
                  {
                    "text": "Shelves",
                    "value": "Earliest date at the front",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Dates and expired food",
          "points": [
            "Check dates **every day**. Take food off sale **before** its expiry or use-by date.",
            "Put expired food in a **separate, labelled** area, as NAFDAC requires, until it’s disposed of properly.",
            "**Never change or cover a date**, or repack food to hide it. That’s fraud and a crime."
          ],
          "careful": "Changing expiry dates is a serious offence. If anyone asks you to do it, refuse and report it.",
          "picture": {
            "on": "paper",
            "alt": "Expired food: off sale before its date, kept apart and labelled, and never relabelled",
            "body": [
              {
                "is": "head",
                "title": "Expired stock"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Daily date check",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Expired: separate, labelled area",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Never change, cover or repack a date.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Accept packaged food with no NAFDAC number or date.",
        "Sell expired food, or change its date."
      ],
      "trouble": [
        [
          "A manager says “sell it, it’s only a day out of date”",
          "Don’t. Explain it’s against NAFDAC rules, and tell HR if pushed."
        ],
        [
          "A delivery is warm",
          "Reject it, note the temperature, and tell your supervisor."
        ]
      ],
      "rules": [
        "Dates are checked every {when|When|morning} by {who|Who checks|the shelf supervisor}. Expired stock goes to {where|Where it’s kept|the red-labelled shelf in the store}."
      ],
      "remember": {
        "rule": "Check it in. First out. Off before the date.",
        "turn": "Check the dates on one shelf now. Is the earliest at the front? Is anything close to its date?"
      },
      "questions": [
        {
          "ask": "A delivery includes tins that are swollen. What do you do?",
          "options": [
            "Reject them and write down why",
            "Accept them at a discount",
            "Put them at the back"
          ],
          "why": "Swollen or damaged tins can mean the food inside is unsafe.",
          "hint": "Why might a tin swell?"
        },
        {
          "ask": "A manager asks you to put new date stickers over expired ones. What do you do?",
          "options": [
            "Refuse and report it",
            "Do it, since the manager asked",
            "Do it for items only a day out"
          ],
          "why": "Changing dates is fraud and a crime, and puts customers at risk.",
          "hint": "Who could be harmed?"
        }
      ]
    },
    {
      "code": "FH-07",
      "title": "Allergies and complaints",
      "when": "When customers ask about ingredients or complain",
      "aim": "Give accurate allergy information, never guess, and handle illness complaints properly.",
      "facts": [
        [
          "Who",
          "Everyone who serves or sells food"
        ],
        [
          "Where",
          "Counters, tills, kitchens"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Allergy answers and complaint steps"
        ]
      ],
      "slides": [
        {
          "title": "Allergies can kill",
          "points": [
            "Some people react **badly, even fatally**, to tiny amounts of certain foods.",
            "Common ones: **groundnuts and other nuts**, milk, eggs, wheat, soya, fish, shellfish and sesame.",
            "Signs: swelling of the face or lips, trouble breathing, rash, collapse. **Call 112** straight away."
          ],
          "picture": {
            "on": "paper",
            "alt": "Common allergens, and signs of a serious reaction that need 112",
            "body": [
              {
                "is": "head",
                "title": "Common allergens"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Groundnuts and other nuts",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Milk, eggs, wheat, soya",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Fish, shellfish, sesame",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Swelling, can’t breathe, collapse: call 112.",
                "tone": "red",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Tiny amounts can be fatal.",
                "tone": "amber",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Never guess",
          "points": [
            "If a customer asks what’s in something, **check the label or the recipe**.",
            "Don’t know? Say so: “**I’m not sure, let me check**.” Never say “It should be fine.”",
            "Watch for hidden traces: shared oil, shared spoons, groundnut oil in frying."
          ],
          "picture": {
            "on": "scene",
            "alt": "A customer asks if the chin-chin has groundnuts; Bisi checks the label rather than guessing",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Does this chin-chin have groundnuts? My son is allergic.",
                    "mark": 1
                  },
                  {
                    "from": "us",
                    "who": "Bisi",
                    "text": "Let me check the label rather than guess.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Bisi",
                    "text": "It says “may contain nuts”. I wouldn’t give it to him.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "Customer",
                    "text": "Thank you for checking."
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When someone says they were ill",
          "points": [
            "Take it **seriously**, and be kind. Don’t argue or blame them.",
            "Write down **what** they ate, **when** they bought it, the **batch** or date, and their symptoms.",
            "**Keep** any of the same food aside, and tell your supervisor straight away.",
            "Your supervisor decides whether to take the product off sale and who to tell."
          ],
          "picture": {
            "on": "paper",
            "alt": "An illness complaint record: what, when, batch and symptoms, food kept aside, supervisor told",
            "body": [
              {
                "is": "head",
                "title": "Complaint: 21 December"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Customer",
                    "value": "Mr Bello, 0803 •••• 902",
                    "mark": 1
                  },
                  {
                    "text": "Ate",
                    "value": "Chicken pie, bought 20 Dec",
                    "mark": 2
                  },
                  {
                    "text": "Batch",
                    "value": "Use by 22 Dec, tray 3",
                    "mark": 2
                  },
                  {
                    "text": "Symptoms",
                    "value": "Vomiting overnight",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Tray 3 kept aside. Supervisor told at 10:20.",
                "tone": "amber",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Supervisor decides on removing it.",
                "tone": "grey",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Guess what’s in a product for someone with an allergy.",
        "Argue with a customer who says they were ill."
      ],
      "trouble": [
        [
          "Someone has a serious allergic reaction in the shop",
          "Call 112, help them use their own medicine if they have it, and stay with them."
        ],
        [
          "Several customers complain about the same product",
          "Tell your supervisor at once. It may need to come off sale everywhere."
        ]
      ],
      "rules": [
        "Allergy questions are answered from {source|Where allergy answers come from|the label or the recipe file}. Illness complaints go to {who|Who handles them|the store manager}."
      ],
      "remember": {
        "rule": "Check, don’t guess. Record every complaint.",
        "turn": "Pick three foods you sell. Find where their ingredients and allergy warnings are written."
      },
      "questions": [
        {
          "ask": "A customer asks if a snack has nuts. You don’t know. What do you say?",
          "options": [
            "“Let me check the label for you.”",
            "“It should be fine.”",
            "“I don’t think so.”"
          ],
          "why": "A wrong guess can be fatal for someone with an allergy. Always check.",
          "hint": "What if you’re wrong?"
        },
        {
          "ask": "A customer says your chicken pie made them ill. What do you do first?",
          "options": [
            "Take it seriously and write down the details",
            "Tell them it can’t have been the pie",
            "Give them a refund and forget it"
          ],
          "why": "The details help find out what happened and protect other customers.",
          "hint": "What would help find the cause?"
        }
      ]
    }
  ]
}$course$::jsonb, 22, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'food-hygiene'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'food-hygiene';

COMMIT;
