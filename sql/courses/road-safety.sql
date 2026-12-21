-- Publishes Road Safety: Drivers and Riders (road-safety), 8 lessons, as
-- number 21 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/road-safety.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('road-safety', $course${
  "slug": "road-safety",
  "title": "Road Safety: Drivers and Riders",
  "category": "Compliance",
  "summary": "For anyone who drives or rides for work: papers and checks before you set off, speed and space, phones, motorcycles and helmets, tiredness and alcohol, loads and cash on delivery, what to do after a crash, and staying safe on the road.",
  "audience": "Drivers, dispatch riders and anyone who drives for work",
  "suggestedRoles": [
    "driver",
    "dispatch rider",
    "delivery",
    "sales rep",
    "logistics",
    "manager"
  ],
  "colour": "clay",
  "addedOn": "2026-12-21",
  "sample": "RS-01",
  "lessons": [
    {
      "code": "RS-01",
      "title": "Before you set off",
      "when": "Before every trip",
      "aim": "Carry the right papers, and check the vehicle is safe, before you move.",
      "facts": [
        [
          "Who",
          "Drivers and riders"
        ],
        [
          "Where",
          "Before you start the engine"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A five-minute daily check"
        ]
      ],
      "slides": [
        {
          "title": "The papers you carry",
          "points": [
            "Your valid **driver’s licence**, for the right class of vehicle.",
            "The **vehicle licence** and **proof of ownership**.",
            "A current **roadworthiness certificate**.",
            "**Insurance**: third-party cover is compulsory. Keep the certificate in the vehicle."
          ],
          "picture": {
            "on": "paper",
            "alt": "The papers to carry: driver’s licence, vehicle licence and ownership, roadworthiness and insurance",
            "body": [
              {
                "is": "head",
                "title": "Papers in the van"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Driver’s licence, right class",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Vehicle licence, proof of ownership",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Roadworthiness certificate",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Insurance certificate",
                    "on": true,
                    "mark": 4
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "The daily check",
          "points": [
            "**Tyres**: enough tread, no bulges, the right pressure, and a good spare.",
            "**Lights and indicators**: front, back, brake lights.",
            "**Brakes**, **horn**, **mirrors** and **wipers**.",
            "**Fuel**, oil and water for the trip."
          ],
          "picture": {
            "on": "paper",
            "alt": "A daily vehicle check: tyres and spare, lights, brakes, horn, mirrors, wipers, fuel and fluids",
            "body": [
              {
                "is": "head",
                "title": "Daily check: van 3"
              },
              {
                "is": "table",
                "cols": [
                  "Check",
                  "Okay?"
                ],
                "rows": [
                  [
                    {
                      "text": "Tyres and spare",
                      "mark": 1
                    },
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Lights and indicators",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Brake light out",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Brakes, horn, mirrors, wipers",
                      "mark": 3
                    },
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Fuel, oil, water",
                      "mark": 4
                    },
                    {
                      "tag": {
                        "text": "Yes",
                        "tone": "green"
                      }
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Safety kit on board",
          "points": [
            "A working **fire extinguisher**, within reach.",
            "**Warning triangles**, to put out behind you if you break down.",
            "A **first aid kit**, and a charged phone.",
            "Something wrong? **Report it and don’t drive** until it’s fixed."
          ],
          "careful": "If a manager tells you to drive a vehicle that isn’t safe, say no and explain why. You can stop work that could seriously hurt you.",
          "picture": {
            "on": "paper",
            "alt": "Safety kit: fire extinguisher, warning triangles, first aid kit and phone; and a fault reported before driving",
            "body": [
              {
                "is": "head",
                "title": "Safety kit"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Fire extinguisher",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Warning triangles",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "First aid kit and phone",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Brake light out: reported, not driven until fixed.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Drive without a valid licence, insurance or roadworthiness certificate.",
        "Drive a vehicle you know has a safety fault."
      ],
      "trouble": [
        [
          "A paper has expired",
          "Tell your manager before you set off, and don’t drive until it’s renewed."
        ],
        [
          "You find a fault mid-trip",
          "Stop somewhere safe, put out your triangles, and call your manager."
        ]
      ],
      "rules": [
        "Faults are reported to {who|Who to report faults to|the logistics supervisor} on {how|How to report|the vehicle check sheet} before the vehicle moves."
      ],
      "remember": {
        "rule": "Papers, check, kit. Then drive.",
        "turn": "Do the five-minute check on your vehicle before your next trip, and write down anything wrong."
      },
      "questions": [
        {
          "ask": "One brake light isn’t working. What do you do?",
          "options": [
            "Report it and don’t drive until it’s fixed",
            "Drive carefully and fix it at the weekend",
            "Drive, but only in daylight"
          ],
          "why": "Drivers behind you can’t see you’re stopping. Report it, and wait until it’s fixed.",
          "hint": "Who can’t see you stop?"
        },
        {
          "ask": "Which kind of motor insurance is compulsory?",
          "options": [
            "Third-party insurance",
            "Comprehensive insurance",
            "None is compulsory"
          ],
          "why": "Third-party cover is compulsory. It pays for harm you cause to others.",
          "hint": "It protects other people."
        }
      ]
    },
    {
      "code": "RS-02",
      "title": "Speed and space",
      "when": "Every journey",
      "aim": "Keep to the limits, leave enough space, and slow down when the road or weather is bad.",
      "facts": [
        [
          "Who",
          "Drivers and riders"
        ],
        [
          "Where",
          "Every road"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Speeds and gaps that keep you safe"
        ]
      ],
      "slides": [
        {
          "title": "The limits",
          "points": [
            "Keep to the **posted limit**. In towns and near schools and markets it’s much lower.",
            "On highways: **100 km/h** for cars, **90** for taxis and buses, **60** for articulated trucks (National Road Traffic Regulations 2012).",
            "A limit is the most you may do, not a target. Many roads aren’t safe at the limit."
          ],
          "picture": {
            "on": "paper",
            "alt": "Highway limits: 100 km/h for cars, 90 for taxis and buses, 60 for articulated trucks; lower in towns",
            "body": [
              {
                "is": "head",
                "title": "Speed limits"
              },
              {
                "is": "table",
                "cols": [
                  "Vehicle",
                  "Highway"
                ],
                "rows": [
                  [
                    {
                      "text": "Cars",
                      "mark": 2
                    },
                    {
                      "text": "100 km/h"
                    }
                  ],
                  [
                    {
                      "text": "Taxis and buses",
                      "mark": 2
                    },
                    {
                      "text": "90 km/h"
                    }
                  ],
                  [
                    {
                      "text": "Articulated trucks",
                      "mark": 2
                    },
                    {
                      "text": "60 km/h"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Towns, schools, markets: follow the signs.",
                "tone": "amber",
                "mark": 1
              },
              {
                "is": "note",
                "text": "A limit, not a target.",
                "tone": "grey",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Leave a gap",
          "points": [
            "Keep at least **two seconds** behind the vehicle in front. Double it in rain or on bad roads.",
            "Count it: when they pass a pole, say “one thousand and one, one thousand and two”. You shouldn’t reach it before you finish.",
            "Watch for **sudden stops**: buses, keke and okada pull over without warning."
          ],
          "picture": {
            "on": "paper",
            "alt": "The two-second gap, doubled in rain, and vehicles that stop suddenly",
            "body": [
              {
                "is": "head",
                "title": "Your gap"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Dry road",
                    "value": "2 seconds",
                    "mark": 1
                  },
                  {
                    "text": "Rain or bad road",
                    "value": "4 seconds",
                    "mark": 1
                  },
                  {
                    "text": "Count it",
                    "value": "“One thousand and one, one thousand and two”",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Buses, keke and okada stop without warning.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Slow down for the conditions",
          "points": [
            "**Rain**: slow down early. Roads are slippery and potholes hide under water.",
            "**Night**: you see less. Slow down, and watch for unlit vehicles and people.",
            "**Potholes and bad roads**: lower speed means less damage and more time to steer."
          ],
          "picture": {
            "on": "paper",
            "alt": "Slow down in rain, at night and on bad roads, and why",
            "body": [
              {
                "is": "head",
                "title": "Slow down for"
              },
              {
                "is": "table",
                "cols": [
                  "When",
                  "Why"
                ],
                "rows": [
                  [
                    {
                      "text": "Rain",
                      "mark": 1
                    },
                    {
                      "text": "Slippery; potholes hidden"
                    }
                  ],
                  [
                    {
                      "text": "Night",
                      "mark": 2
                    },
                    {
                      "text": "Unlit vehicles and people"
                    }
                  ],
                  [
                    {
                      "text": "Bad roads",
                      "mark": 3
                    },
                    {
                      "text": "More time to steer"
                    }
                  ]
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Speed to make up for a late start.",
        "Tailgate to push someone out of the way."
      ],
      "trouble": [
        [
          "A customer is pushing you to hurry",
          "Tell them your new arrival time. Don’t speed."
        ],
        [
          "Someone is tailgating you",
          "Let them pass when it’s safe. Don’t brake to punish them."
        ]
      ],
      "rules": [
        "Company vehicles must not go above {limit|Our top speed|80 km/h}, even where the limit is higher."
      ],
      "remember": {
        "rule": "Under the limit. Two seconds back.",
        "turn": "On your next trip, count your gap to the vehicle in front at least three times."
      },
      "questions": [
        {
          "ask": "What’s the highway speed limit for a car under the National Road Traffic Regulations?",
          "options": [
            "100 km/h",
            "120 km/h",
            "140 km/h"
          ],
          "why": "The regulations set 100 km/h for private cars on highways, lower where signs say.",
          "hint": "It’s lower than many people drive."
        },
        {
          "ask": "It’s raining heavily. What gap should you leave?",
          "options": [
            "At least double the usual two seconds",
            "The usual two seconds",
            "One second, to keep up with traffic"
          ],
          "why": "Wet roads take longer to stop on. Double the gap in rain.",
          "hint": "How long does it take to stop on a wet road?"
        }
      ]
    },
    {
      "code": "RS-03",
      "title": "Phones and distractions",
      "when": "Every time you’re behind the wheel",
      "aim": "Keep your eyes, hands and mind on the road, and deal with calls and messages safely.",
      "facts": [
        [
          "Who",
          "Drivers and riders"
        ],
        [
          "Where",
          "Every journey"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "A phone rule you can keep"
        ]
      ],
      "slides": [
        {
          "title": "No phone in your hand",
          "points": [
            "Using a phone while driving is an **offence** under the National Road Traffic Regulations, with a fine and penalty points.",
            "A text takes your eyes off the road for **seconds**. At 60 km/h, that’s the length of a football pitch.",
            "Put the phone **away** or in a holder before you move."
          ],
          "picture": {
            "on": "paper",
            "alt": "Phone use while driving: an offence, eyes off the road for seconds, and the phone away before moving",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "While driving",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Texting",
                            "mark": 1
                          },
                          {
                            "text": "Holding a call",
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
                    "title": "Before moving",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Phone in the holder or away",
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
                "text": "A few seconds = a football pitch at 60 km/h.",
                "tone": "red",
                "mark": 2
              }
            ]
          }
        },
        {
          "title": "Calls and directions",
          "points": [
            "Set your **route before** you leave.",
            "Calls and messages can wait. If it’s urgent, **pull over somewhere safe** and stop first.",
            "Tell customers and your manager: “I don’t answer while driving. I’ll call back when I stop.”"
          ],
          "picture": {
            "on": "phone",
            "alt": "An auto-reply telling callers the driver will call back when stopped, and the route set before leaving",
            "body": [
              {
                "is": "head",
                "title": "Driving mode"
              },
              {
                "is": "note",
                "text": "Route set: Ikeja to Lekki, before leaving.",
                "tone": "green",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Auto-reply: “I’m driving. I’ll call back when I stop.”",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Missed call",
                    "value": "Mrs Okafor, 11:42",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Other distractions",
          "points": [
            "**Eating**, adjusting the radio or reaching for something: do it before you move, or stop.",
            "**Passengers**: ask them to keep calm and quiet in busy traffic.",
            "**Roadside events**: don’t slow down to look at a crash. That causes more."
          ],
          "picture": {
            "on": "paper",
            "alt": "Other distractions to avoid: eating, reaching, noisy passengers and looking at crashes",
            "body": [
              {
                "is": "head",
                "title": "Also distracting"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Eating while driving",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "Reaching into the back",
                    "on": false,
                    "mark": 1
                  },
                  {
                    "text": "Loud passengers in traffic",
                    "on": false,
                    "mark": 2
                  },
                  {
                    "text": "Slowing to look at a crash",
                    "on": false,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Text, browse or hold a call while driving or riding.",
        "Expect a colleague to answer your calls while they drive."
      ],
      "trouble": [
        [
          "Your manager keeps calling while you drive",
          "Let it ring. Call back when you’ve stopped, and agree a better way with them."
        ],
        [
          "You’re lost",
          "Pull over somewhere safe before you check the map."
        ]
      ],
      "rules": [
        "Managers must not call drivers while they’re driving. Updates go by {how|How updates are sent|text, read at stops}."
      ],
      "remember": {
        "rule": "Phone away. Pull over to use it.",
        "turn": "Set up a “driving” auto-reply on your phone today."
      },
      "questions": [
        {
          "ask": "A customer calls while you’re driving. What do you do?",
          "options": [
            "Let it ring, and call back when you’ve stopped safely",
            "Answer quickly and keep it short",
            "Text back at the next red light"
          ],
          "why": "Using a phone while driving is an offence and a leading cause of crashes. Stop first.",
          "hint": "Is a red light “stopped safely”?"
        },
        {
          "ask": "When should you set your route?",
          "options": [
            "Before you leave",
            "While driving, at slow speeds",
            "At traffic lights"
          ],
          "why": "Setting it before you leave keeps your eyes and hands on the road.",
          "hint": "When is the car not moving?"
        }
      ]
    },
    {
      "code": "RS-04",
      "title": "Riders: helmets and the rules",
      "when": "Every ride",
      "aim": "Ride safely and legally: the right helmet, the right kit, and only where motorcycles are allowed.",
      "facts": [
        [
          "Who",
          "Dispatch and delivery riders"
        ],
        [
          "Where",
          "Every ride"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Kit, rules and safe habits"
        ]
      ],
      "slides": [
        {
          "title": "Helmet, every time",
          "points": [
            "A **crash helmet** is required by law, for the rider and any passenger.",
            "It must **fit snugly** and the strap must be **fastened**. A loose helmet comes off in a crash.",
            "Replace it after any crash, even if it looks fine."
          ],
          "picture": {
            "on": "paper",
            "alt": "A helmet that fits, strap fastened, for rider and passenger, replaced after a crash",
            "body": [
              {
                "is": "head",
                "title": "Helmet"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Rider and passenger",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Fits snugly",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Strap fastened",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Replaced after any crash",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Be seen, be protected",
          "points": [
            "Wear a **reflective vest**, especially at night and in rain.",
            "**Closed shoes**, long trousers and gloves. Slippers aren’t riding shoes.",
            "Keep your **headlight** on, day and night."
          ],
          "picture": {
            "on": "paper",
            "alt": "Rider kit: reflective vest, closed shoes, long trousers, gloves and headlight on",
            "body": [
              {
                "is": "head",
                "title": "Rider kit"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Reflective vest",
                    "value": "Night and rain",
                    "mark": 1
                  },
                  {
                    "text": "Closed shoes, trousers, gloves",
                    "value": "Not slippers",
                    "mark": 2
                  },
                  {
                    "text": "Headlight",
                    "value": "Always on",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Where you can ride",
          "points": [
            "Several states, **Lagos** among them, ban or restrict motorcycles on **highways, bridges** and in some areas.",
            "Know the **routes you’re allowed** on before you set off. Your manager should plan deliveries around them.",
            "Breaking the rules can mean your bike is **seized**, and the delivery is lost."
          ],
          "picture": {
            "on": "paper",
            "alt": "Planning a route that avoids restricted roads, and what happens if a bike is seized",
            "body": [
              {
                "is": "head",
                "title": "Route: Ikeja to Yaba"
              },
              {
                "is": "table",
                "cols": [
                  "Road",
                  "Bikes?"
                ],
                "rows": [
                  [
                    {
                      "text": "Third Mainland Bridge",
                      "mark": 1
                    },
                    {
                      "tag": {
                        "text": "Not allowed",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Ikorodu Road highway",
                      "mark": 1
                    },
                    {
                      "tag": {
                        "text": "Check the rules",
                        "tone": "amber"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Inner roads via Jibowu",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Planned route",
                        "tone": "green"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Breaking it: bike seized, delivery lost.",
                "tone": "red",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Ride safe",
          "points": [
            "Carry **one passenger at most**, and only if your job allows it.",
            "Don’t **weave** between lanes or ride against traffic, even when it’s quicker.",
            "Watch for doors opening, potholes, and vehicles turning without signalling."
          ],
          "picture": {
            "on": "paper",
            "alt": "Safe riding: one passenger at most, no weaving or riding against traffic, and hazards to watch for",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Don’t",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Two passengers",
                            "mark": 1
                          },
                          {
                            "text": "Weaving, riding against traffic",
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
                    "title": "Watch for",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Opening doors",
                            "mark": 3
                          },
                          {
                            "text": "Potholes"
                          },
                          {
                            "text": "Turns with no signal"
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
        "Ride without a fastened helmet, or carry a passenger without one.",
        "Ride on roads where motorcycles aren’t allowed."
      ],
      "trouble": [
        [
          "Your helmet is cracked or lost",
          "Tell your manager. Don’t ride until you have a new one."
        ],
        [
          "The quickest route is a banned road",
          "Take the allowed route, and tell the customer the new time."
        ]
      ],
      "rules": [
        "Riders are given {kit|What the company provides|a helmet and reflective vest}, replaced by {who|Who replaces kit|the logistics supervisor} when damaged."
      ],
      "remember": {
        "rule": "Helmet fastened. Allowed roads only.",
        "turn": "Check your helmet strap and fit now. Then check today’s route avoids restricted roads."
      },
      "questions": [
        {
          "ask": "Who must wear a crash helmet on a motorcycle?",
          "options": [
            "The rider and any passenger",
            "Only the rider",
            "Only on highways"
          ],
          "why": "The law requires helmets for both rider and passenger, every ride.",
          "hint": "Who could hit the road?"
        },
        {
          "ask": "The quickest route to a customer is a bridge where bikes aren’t allowed. What do you do?",
          "options": [
            "Take an allowed route, and update the customer",
            "Use the bridge quickly",
            "Use it only if traffic is light"
          ],
          "why": "Breaking the restriction risks your safety, a fine and the bike being seized.",
          "hint": "What happens if you’re caught?"
        }
      ]
    },
    {
      "code": "RS-05",
      "title": "Tiredness, alcohol and medicines",
      "when": "Before and during every trip",
      "aim": "Only drive or ride when you’re fit to: rested, sober and not affected by medicines.",
      "facts": [
        [
          "Who",
          "Drivers and riders"
        ],
        [
          "Where",
          "Every journey"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Fit to drive, every time"
        ]
      ],
      "slides": [
        {
          "title": "Tiredness kills",
          "points": [
            "Tired drivers react slowly and can fall asleep for **seconds** without knowing.",
            "Warning signs: **yawning**, heavy eyes, drifting, missing a turning, not remembering the last few kilometres.",
            "On long trips, take a **break at least every two hours**."
          ],
          "picture": {
            "on": "paper",
            "alt": "Signs of tiredness and a break every two hours on long trips",
            "body": [
              {
                "is": "head",
                "title": "Tired?"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Yawning, heavy eyes",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Drifting in the lane",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Can’t remember the last few km",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Microsleeps last seconds, without warning.",
                "tone": "red",
                "mark": 1
              },
              {
                "is": "note",
                "text": "Long trip: a break every 2 hours.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "If you’re tired, stop",
          "points": [
            "Pull over somewhere **safe**, and rest for 15 to 20 minutes.",
            "Coffee and loud music only help for a short time. **Sleep** is the only real cure.",
            "Tell your manager if a route or schedule doesn’t leave time for rest."
          ],
          "picture": {
            "on": "phone",
            "alt": "A driver tells the manager he is stopping to rest, and the manager agrees",
            "body": [
              {
                "is": "head",
                "title": "Tunde (Manager)"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "I’m tired. Stopping at the filling station at Ogere for 20 minutes.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Tunde",
                    "text": "Good. Text me when you move."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Coffee helps briefly. Sleep fixes it.",
                "tone": "grey",
                "mark": 2
              },
              {
                "is": "note",
                "text": "No time to rest? Tell your manager.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Alcohol and medicines",
          "points": [
            "Never drive or ride after **drinking alcohol**. It’s an offence, and it slows your reactions.",
            "Some **medicines** cause drowsiness: cold and allergy tablets, some painkillers. Read the label, or ask the pharmacist.",
            "Never drive after using **drugs**, including “just weed”."
          ],
          "careful": "If you’ve had a drink at lunch or a party, you’re not fit to drive. Tell your manager. It’s better than a crash.",
          "picture": {
            "on": "paper",
            "alt": "Not fit to drive: after alcohol, drowsy medicines or drugs",
            "body": [
              {
                "is": "head",
                "title": "Not fit to drive"
              },
              {
                "is": "table",
                "cols": [
                  "After",
                  "Drive?"
                ],
                "rows": [
                  [
                    {
                      "text": "Any alcohol",
                      "mark": 1
                    },
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Drowsy medicine",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Check the label",
                        "tone": "amber"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Drugs, including weed",
                      "mark": 3
                    },
                    {
                      "tag": {
                        "text": "No",
                        "tone": "red"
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
        "Drive or ride after drinking alcohol or using drugs.",
        "Push on when you’re falling asleep."
      ],
      "trouble": [
        [
          "You slept badly before an early trip",
          "Tell your manager before you set off. Plan extra breaks or swap drivers."
        ],
        [
          "A colleague is about to drive after drinking",
          "Stop them, take the keys if you can, and tell your manager."
        ]
      ],
      "rules": [
        "Drivers on trips over {length|Long trip length|3 hours} must take a break every {break|How often|2 hours}."
      ],
      "remember": {
        "rule": "Tired? Stop. Drunk? Don’t start.",
        "turn": "Check any medicine you take for a “may cause drowsiness” warning."
      },
      "questions": [
        {
          "ask": "You keep yawning and drifting in your lane. What’s the right thing to do?",
          "options": [
            "Pull over safely and rest",
            "Turn the music up and keep going",
            "Open the window and drive faster to arrive sooner"
          ],
          "why": "These are signs you could fall asleep. Only rest fixes it.",
          "hint": "What really cures tiredness?"
        },
        {
          "ask": "You took a cold tablet that says “may cause drowsiness”. Can you drive?",
          "options": [
            "No: wait until it wears off, or ask the pharmacist",
            "Yes, it’s only a cold tablet",
            "Yes, if you drive slowly"
          ],
          "why": "Drowsy medicines slow your reactions as much as tiredness or alcohol.",
          "hint": "What does the label warn?"
        }
      ]
    },
    {
      "code": "RS-06",
      "title": "Loads and deliveries",
      "when": "Every delivery",
      "aim": "Load safely, never overload, and deliver goods and handle payment safely at the door.",
      "facts": [
        [
          "Who",
          "Drivers, riders and loaders"
        ],
        [
          "Where",
          "Loading and at the customer"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Safe loads and safe handovers"
        ]
      ],
      "slides": [
        {
          "title": "Load it right",
          "points": [
            "**Never overload.** It’s an offence, and an overloaded vehicle brakes and steers badly.",
            "**Heavy at the bottom**, light on top. Tie or strap everything down.",
            "On a bike, keep loads **balanced** and within what you can control. Nothing sticking out wide."
          ],
          "picture": {
            "on": "paper",
            "alt": "Loading: within the limit, heavy at the bottom, tied down; on a bike, balanced and not wide",
            "body": [
              {
                "is": "head",
                "title": "Loading"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Within the vehicle’s limit",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Heavy at the bottom",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Strapped down",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Bike: balanced, not wide",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "At the customer",
          "points": [
            "Park **safely and legally**. Don’t block the road or stop on a bend.",
            "Check it’s the **right customer**: name, order number, phone.",
            "Hand over the goods and get a **signature or confirmation**."
          ],
          "picture": {
            "on": "phone",
            "alt": "A delivery checklist: right customer confirmed, goods handed over and signed for",
            "body": [
              {
                "is": "head",
                "title": "Delivery: order 4812"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Customer",
                    "value": "Mrs Okafor, 0803 •••• 214",
                    "mark": 2
                  },
                  {
                    "text": "Parked",
                    "value": "Off the road, hazards on",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Signed for: 2:15 PM",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Cash and transfers on delivery",
          "points": [
            "For **transfers**, wait until the office or the bank app **confirms the money arrived**. A screenshot isn’t proof.",
            "For **cash**, count it in front of the customer, and keep it out of sight.",
            "Hand cash in as soon as your route allows. Carry as little as possible."
          ],
          "careful": "If you’re threatened for cash or goods, hand them over. Nothing you carry is worth your life.",
          "picture": {
            "on": "phone",
            "alt": "The office confirms a transfer has arrived before the driver hands over the goods",
            "body": [
              {
                "is": "head",
                "title": "Office"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "Order 4812, Mrs Okafor says she’s sent ₦52,000.",
                    "mark": 1
                  },
                  {
                    "from": "them",
                    "who": "Office",
                    "text": "Confirmed in the account, 2:13 PM. You can hand over.",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Cash: counted in front of her, kept out of sight.",
                "tone": "grey",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Cash handed in at the next stop.",
                "tone": "blue",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Overload the vehicle or bike, even “just this once”.",
        "Hand over goods on a transfer screenshot."
      ],
      "trouble": [
        [
          "The customer isn’t home",
          "Call them, wait a short time, then follow your company’s rule. Don’t leave goods unattended."
        ],
        [
          "The customer insists they’ve paid",
          "Stay polite, wait for the office to confirm, and call your manager if needed."
        ]
      ],
      "rules": [
        "Drivers carry no more than {limit|Most cash carried|₦200,000} in cash, and hand it in at {where|Where cash is handed in|the nearest branch}."
      ],
      "remember": {
        "rule": "Within the limit. Money confirmed first.",
        "turn": "Check your vehicle’s load limit, and where you hand in cash on your usual route."
      },
      "questions": [
        {
          "ask": "A customer shows you a transfer screenshot at the door. What do you do?",
          "options": [
            "Wait for the office or bank app to confirm the money arrived",
            "Hand over the goods: the screenshot is proof",
            "Take a photo of the screenshot and leave"
          ],
          "why": "Screenshots can be faked. Only money confirmed in the account counts.",
          "hint": "Where is the money really?"
        },
        {
          "ask": "You’re threatened by someone demanding the cash you’re carrying. What do you do?",
          "options": [
            "Hand it over, then get safe and report it",
            "Refuse and protect the cash",
            "Drive off at speed"
          ],
          "why": "Your safety comes first. Money and goods can be replaced; you can’t.",
          "hint": "What can’t be replaced?"
        }
      ]
    },
    {
      "code": "RS-07",
      "title": "If there’s a crash",
      "when": "If you’re in or come across a crash",
      "aim": "Know what to do in the first minutes after a crash, and how to report it.",
      "facts": [
        [
          "Who",
          "Drivers and riders"
        ],
        [
          "Where",
          "At the scene"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "The steps after a crash"
        ]
      ],
      "flow": {
        "stages": [
          "Make safe",
          "Call for help",
          "Help the injured",
          "Record",
          "Report"
        ],
        "to": "Report"
      },
      "slides": [
        {
          "title": "Make it safe",
          "points": [
            "**Stop.** Never drive away from a crash you’re involved in.",
            "Switch on your **hazard lights**, turn off the engine, and put out your **warning triangles**.",
            "Get everyone who can walk **off the road**, to a safe place."
          ],
          "picture": {
            "on": "paper",
            "alt": "Making a crash scene safe: stop, hazard lights, engine off, triangles out, people off the road",
            "body": [
              {
                "is": "head",
                "title": "Make it safe"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Stopped",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Hazards on, engine off",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Triangles out behind",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Everyone off the road",
                    "on": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Call for help",
          "points": [
            "Call **112** for emergencies, or the FRSC on **122**.",
            "Say **where you are**, how many are hurt, and how badly.",
            "If there’s fire, leaking fuel or someone trapped, say so straight away."
          ],
          "picture": {
            "on": "phone",
            "alt": "Calling 112: location, how many are hurt, and any fire or fuel leak",
            "body": [
              {
                "is": "head",
                "title": "Calling 112"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "There’s been a crash on Ikorodu Road, by Ketu bus stop.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "Two people hurt. One is bleeding badly. There’s fuel on the road.",
                    "mark": 3
                  },
                  {
                    "from": "them",
                    "who": "112",
                    "text": "Help is coming. Keep people away from the fuel."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Emergency: 112 · FRSC: 122",
                "tone": "red",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Help the injured, safely",
          "points": [
            "Don’t move an injured person unless they’re in **danger**, such as fire or traffic.",
            "Press firmly on **bleeding** with a clean cloth. Keep them warm and talk to them.",
            "Don’t give food or water. Wait for help."
          ],
          "picture": {
            "on": "paper",
            "alt": "First aid at a crash: don’t move them unless in danger, press on bleeding, keep warm, nothing to eat or drink",
            "body": [
              {
                "is": "head",
                "title": "Helping the injured"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Moving them",
                    "value": "Only if in danger",
                    "mark": 1
                  },
                  {
                    "text": "Bleeding",
                    "value": "Press firmly, clean cloth",
                    "mark": 2
                  },
                  {
                    "text": "Keep them",
                    "value": "Warm, talking",
                    "mark": 2
                  },
                  {
                    "text": "Food or water",
                    "value": "None",
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Record and report",
          "points": [
            "**Photos**: the scene, the vehicles, number plates and damage.",
            "**Details** of the other driver: name, phone, plate, insurance. And any witnesses.",
            "**Tell your manager** straight away. If you’re hurt, the Employee’s Compensation Act 2010 covers injuries while you work, and it must be reported quickly."
          ],
          "picture": {
            "on": "paper",
            "alt": "What to record after a crash, and reporting it to your manager straight away",
            "body": [
              {
                "is": "head",
                "title": "Crash record"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Photos of scene, plates, damage",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Other driver’s name, phone, plate, insurance",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Two witnesses’ numbers",
                    "on": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Reported to Tunde at 3:05 PM.",
                "tone": "green",
                "mark": 3
              }
            ]
          }
        }
      ],
      "never": [
        "Drive away from a crash you’re involved in.",
        "Argue or fight at the scene. Stay calm and let the police and FRSC deal with it."
      ],
      "trouble": [
        [
          "A crowd gathers and gets angry",
          "If you feel unsafe, move to a safe place nearby, such as a police station, and call for help from there."
        ],
        [
          "The other driver won’t give details",
          "Photograph their plate and vehicle, and tell the police."
        ]
      ],
      "rules": [
        "Every crash is reported to {who|Who crashes are reported to|the logistics supervisor} within {when|How quickly|1 hour}, even if nobody is hurt."
      ],
      "remember": {
        "rule": "Safe, call, help, record, report.",
        "turn": "Save 112 and 122 in your phone now, and check your triangles are in the vehicle."
      },
      "questions": [
        {
          "ask": "You’re in a minor crash. What do you do first?",
          "options": [
            "Stop, put hazards and triangles out, and get people off the road",
            "Drive on and report it later",
            "Start arguing about whose fault it was"
          ],
          "why": "Make the scene safe first, so nobody else is hurt.",
          "hint": "What stops it getting worse?"
        },
        {
          "ask": "An injured person is lying on the road with no fire or traffic near. Should you move them?",
          "options": [
            "No: only move them if they’re in danger",
            "Yes, sit them up straight away",
            "Yes, carry them to your car"
          ],
          "why": "Moving an injured person can make injuries worse. Only move them if they’re in danger.",
          "hint": "Are they in danger where they are?"
        }
      ]
    },
    {
      "code": "RS-08",
      "title": "Staying safe on the road",
      "when": "Every journey",
      "aim": "Plan safe routes, deal calmly with checkpoints, and protect yourself from crime on the road.",
      "facts": [
        [
          "Who",
          "Drivers and riders"
        ],
        [
          "Where",
          "Every route"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Safer habits on every trip"
        ]
      ],
      "slides": [
        {
          "title": "Plan and share your route",
          "points": [
            "Plan your route **before** you go, and avoid known trouble spots.",
            "Tell your manager your **route and arrival time**, and update them if it changes.",
            "Avoid long trips at **night** where you can."
          ],
          "picture": {
            "on": "phone",
            "alt": "A trip message to the manager with the route and arrival time, and an update when delayed",
            "body": [
              {
                "is": "head",
                "title": "Tunde (Manager)"
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "Leaving Ikeja for Ibadan now, via the expressway. Arriving about 2 PM.",
                    "mark": 2
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "Traffic at Berger. New time 2:45.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Tunde",
                    "text": "Thanks. Safe trip."
                  }
                ]
              },
              {
                "is": "note",
                "text": "Route planned, avoiding night travel.",
                "tone": "blue",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Checkpoints",
          "points": [
            "Slow down, stay **calm and polite**, and keep your hands visible.",
            "Show your **papers** when asked. That’s why you carry them.",
            "**Never offer or pay a bribe.** If there’s a problem, stay calm and call your manager."
          ],
          "picture": {
            "on": "scene",
            "alt": "At a checkpoint, Kunle is calm, shows his papers, and calls his manager rather than paying",
            "body": [
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "who": "Officer",
                    "text": "Papers."
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "Good afternoon. Here’s my licence, the vehicle licence and insurance.",
                    "mark": 2
                  },
                  {
                    "from": "them",
                    "who": "Officer",
                    "text": "Something for the boys?"
                  },
                  {
                    "from": "us",
                    "who": "Kunle",
                    "text": "I’m sorry, I can’t. Let me call my manager.",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "Calm, polite, hands visible.",
                "tone": "grey",
                "mark": 1
              }
            ]
          }
        },
        {
          "title": "Protect yourself",
          "points": [
            "Keep **doors locked** and windows up in slow traffic. Keep phones and bags out of sight.",
            "Don’t stop for strangers waving you down on lonely roads. Drive on to a safe place and call for help.",
            "If someone tries to rob you, **don’t resist**. Hand it over, get safe, then report it."
          ],
          "careful": "Goods, cash and vehicles are insured or replaceable. You are not.",
          "picture": {
            "on": "paper",
            "alt": "Protecting yourself: doors locked, valuables hidden, not stopping on lonely roads, and never resisting a robbery",
            "body": [
              {
                "is": "head",
                "title": "Protect yourself"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Doors locked, windows up in slow traffic",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Phone and bags out of sight",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Don’t stop on lonely roads",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Never resist a robbery",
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
        "Offer or pay a bribe.",
        "Resist a robbery to protect goods or cash."
      ],
      "trouble": [
        [
          "You’re asked for money at a checkpoint",
          "Stay polite, don’t pay, and call your manager."
        ],
        [
          "You think you’re being followed",
          "Don’t go home or to the customer. Drive to a police station or busy filling station, and call for help."
        ]
      ],
      "rules": [
        "Long trips start and end between {hours|Allowed driving hours|6 AM and 6 PM}. Drivers send their route to {who|Who to tell|the logistics supervisor} before leaving."
      ],
      "remember": {
        "rule": "Plan it, share it, stay calm.",
        "turn": "Before your next long trip, send your route and arrival time to your manager."
      },
      "questions": [
        {
          "ask": "At a checkpoint, you’re asked for “something for the boys”. What do you do?",
          "options": [
            "Stay polite, don’t pay, and call your manager",
            "Pay a small amount to move on",
            "Argue loudly"
          ],
          "why": "Never pay a bribe. Stay calm and polite, show your papers, and get your manager involved.",
          "hint": "What does company policy, and the law, say about bribes?"
        },
        {
          "ask": "You think a car is following you. Where do you go?",
          "options": [
            "A police station or busy filling station",
            "Home, quickly",
            "The customer’s address"
          ],
          "why": "Go somewhere public and safe, then call for help. Don’t lead them to your home.",
          "hint": "Where is it busy and safe?"
        }
      ]
    }
  ]
}$course$::jsonb, 21, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'road-safety'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'road-safety';

COMMIT;
