-- Publishes Using Centa HR (using-centa-hr), 9 lessons, as
-- number 14 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/using-centa-hr.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('using-centa-hr', $course${
  "slug": "using-centa-hr",
  "title": "Using Centa HR",
  "category": "Getting started",
  "summary": "Everything staff do in the Centa HR app: getting in safely, finding your way around, clocking in and out, requesting leave, reading your payslip, keeping your bank and tax details right, claims and advances, staying in the loop, and, for managers, approvals.",
  "audience": "Everyone who uses the Centa HR app, from their first day",
  "suggestedRoles": [
    "all staff",
    "new starter",
    "cashier",
    "sales associate",
    "storekeeper",
    "supervisor",
    "manager"
  ],
  "colour": "blue",
  "addedOn": "2026-12-21",
  "sample": "HR-03",
  "lessons": [
    {
      "code": "HR-01",
      "title": "Get into the app",
      "when": "Your first day, or whenever you can’t log in",
      "aim": "Activate your account, install the app, log in, and get back in safely if you forget your password.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Your phone and your work email"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Your account, working"
        ]
      ],
      "flow": {
        "stages": [
          "Invitation",
          "Activate",
          "Install",
          "Log in"
        ],
        "to": "Log in"
      },
      "before": [
        "HR has added you, with your work email",
        "A phone with the App Store or Google Play"
      ],
      "beforeNote": {
        "title": "Use the email HR has",
        "text": "You log in with the email on your staff record. Another address won’t work, even if it’s yours."
      },
      "slides": [
        {
          "title": "Activate your account",
          "points": [
            "When HR adds you, **CentaHR** emails you an invitation to join your company.",
            "Tap **Activate account** and set your password. The link is only for you: never forward it.",
            "No email after a day? Check spam, then ask HR to check the **work email** on your record."
          ],
          "tip": "Pick a password you use nowhere else. A long phrase is easier to remember and harder to guess.",
          "picture": {
            "on": "paper",
            "alt": "The invitation email: Activate your account, what the account gives you, and the Activate account button",
            "body": [
              {
                "is": "head",
                "title": "Activate your account",
                "tag": {
                  "text": "Ireti Stores Ltd",
                  "tone": "blue"
                }
              },
              {
                "is": "note",
                "text": "Hi Amaka, you’ve been added to Ireti Stores Ltd on CentaHR.",
                "tone": "grey",
                "mark": 1
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Your payslips, to view and download",
                    "on": true
                  },
                  {
                    "text": "Your personal and employment details",
                    "on": true
                  },
                  {
                    "text": "Your bank and tax details",
                    "on": true
                  },
                  {
                    "text": "Leave, expenses and your company’s other tools",
                    "on": true
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Activate account",
                    "main": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Questions? Ask your HR team or company administrator.",
                "tone": "grey",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Install the app and log in",
          "points": [
            "Search for **Centa HR** in the App Store or Google Play, and install it.",
            "Open it and tap **Log in**. You’ll see **Welcome back**.",
            "Enter your **Work email** and **Password**, then tap **Log in**.",
            "Wrong details? It says “That email or password isn’t right.” Check both and try again."
          ],
          "picture": {
            "on": "phone",
            "alt": "The login screen: Work email, Password, Forgot password? and Log in, with the message for wrong details",
            "body": [
              {
                "is": "head",
                "title": "Welcome back",
                "tag": {
                  "text": "Centa HR",
                  "tone": "blue",
                  "mark": 1
                }
              },
              {
                "is": "note",
                "text": "Log in with your work email to get started.",
                "tone": "grey",
                "mark": 2
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Work email",
                    "value": "amaka@company.com",
                    "mark": 3
                  },
                  {
                    "label": "Password",
                    "value": "••••••••••",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Forgot password?"
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Log in",
                    "main": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "note",
                "text": "That email or password isn’t right. Check them and try again.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "The code we email you",
          "points": [
            "If your company uses sign-in codes and you haven’t logged in for **3 days**, you’re emailed a **6-digit code**.",
            "Enter it on **Check your email** and tap **Verify**. It works for **10 minutes**; after that, log in again for a new one.",
            "**Never share the code** with anyone: not a colleague, not HR, not someone who says they’re from Centa."
          ],
          "careful": "A call or message asking for your code is a scam, even if they know your name and your employer. Hang up and tell HR.",
          "picture": {
            "on": "phone",
            "alt": "Check your email: enter the 6-digit code sent to your work email, then Verify",
            "body": [
              {
                "is": "head",
                "title": "Check your email",
                "back": "Log in"
              },
              {
                "is": "note",
                "text": "Enter the 6-digit code we sent to amaka@company.com.",
                "tone": "grey",
                "mark": 1
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Verification code",
                    "value": "4 8 1 0 2 7",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Verify",
                    "main": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "Never share this code with anyone, including CentaHR staff.",
                "tone": "amber",
                "mark": 3
              }
            ]
          }
        },
        {
          "title": "Forgot your password?",
          "points": [
            "On the login screen, tap **Forgot password?**",
            "On **Reset your password**, enter your **Work email** and tap **Send instructions**.",
            "Open the email, follow the link and set a new password. Then log in on the app.",
            "If it says it couldn’t find an account, that isn’t the email on your record. Ask HR."
          ],
          "picture": {
            "on": "phone",
            "alt": "Reset your password: enter your work email, Send instructions, and the two messages you might see",
            "body": [
              {
                "is": "head",
                "title": "Reset your password",
                "back": "Log in"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "From the login screen",
                    "value": "Forgot password?",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Work email",
                    "value": "amaka@company.com",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Send instructions",
                    "main": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "note",
                "text": "We’ve sent password reset instructions to amaka@company.com.",
                "tone": "green",
                "mark": 3
              },
              {
                "is": "note",
                "text": "We couldn’t find an account with that email.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Share your password or sign-in code with anyone, for any reason.",
        "Log in for a colleague, or let them use your account.",
        "Forward your invitation link."
      ],
      "trouble": [
        [
          "The activation link doesn’t work any more",
          "Ask HR to send you a new invitation."
        ],
        [
          "You’ve got a new phone",
          "Install the app and log in again. Your records are on your account, not on the phone."
        ],
        [
          "You gave your code to someone",
          "Change your password straight away, and tell HR."
        ]
      ],
      "rules": [
        "For help logging in, contact {helper|Who helps with logging in|Mrs Bello in HR} on {contact|How to reach them|0803 000 0000}."
      ],
      "remember": {
        "rule": "Your password and code are yours alone.",
        "turn": "Log in now, open your profile, and check your name, job role and department are right."
      },
      "questions": [
        {
          "ask": "A caller says they’re from Centa support and asks for the 6-digit code you’ve just been emailed. What do you do?",
          "options": [
            "Don’t give it, end the call and tell HR",
            "Read it out, since they’re from Centa",
            "Give it only if they know your employee ID"
          ],
          "why": "Nobody genuine ever needs your code. Anyone asking for it is trying to get into your account.",
          "hint": "Who is the code meant for?"
        },
        {
          "ask": "Resetting your password, the app says it couldn’t find an account with your email. What’s most likely?",
          "options": [
            "It isn’t the email HR has on your record",
            "Your phone is too old for the app",
            "Your account was closed for not logging in"
          ],
          "why": "You log in with the work email on your staff record. HR can check it and fix a typing mistake.",
          "hint": "Which email does the app expect?"
        }
      ]
    },
    {
      "code": "HR-02",
      "title": "Find your way around",
      "when": "Your first week",
      "aim": "Know what’s on Home, what each tab is for, and how to find any screen in seconds.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Home, the tabs and More"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Where everything is"
        ]
      ],
      "slides": [
        {
          "title": "Home: your day at a glance",
          "points": [
            "At the top: the date, a greeting, and the **bell** for your notifications.",
            "**Today** is your clock. Tap **Clock in** when you start work.",
            "A row of shortcuts: **Request leave**, **Claim reimbursement**, **Salary advance** and more. Swipe for the rest.",
            "Below: your **Leave balance**, what’s **Coming up**, **Announcements** and **Birthdays**."
          ],
          "picture": {
            "on": "phone",
            "alt": "The Home screen: greeting and bell, the Today clock, shortcuts, and leave balance, coming up and announcements",
            "body": [
              {
                "is": "head",
                "title": "Good morning",
                "tag": {
                  "text": "Bell · 2 unread",
                  "tone": "blue",
                  "mark": 1
                }
              },
              {
                "is": "card",
                "title": "Today",
                "body": [
                  {
                    "is": "facts",
                    "across": 2,
                    "items": [
                      {
                        "label": "Clocked in",
                        "value": "–"
                      },
                      {
                        "label": "Clocked out",
                        "value": "–"
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Clock in",
                        "main": true
                      }
                    ]
                  }
                ],
                "mark": 2
              },
              {
                "is": "chips",
                "items": [
                  "Request leave",
                  "Claim reimbursement",
                  "Salary advance",
                  "Request asset"
                ],
                "on": "Request leave",
                "mark": 3
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Leave balance",
                    "value": "14 days",
                    "mark": 4
                  },
                  {
                    "text": "Coming up",
                    "value": "Christmas Day, Friday",
                    "mark": 4
                  },
                  {
                    "text": "Announcements",
                    "value": "View all",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Timesheet",
                  "Leave",
                  "Pay",
                  "More"
                ],
                "on": "Home"
              }
            ]
          }
        },
        {
          "title": "Five tabs along the bottom",
          "points": [
            "**Home**: your clock, shortcuts and news.",
            "**Timesheet**: the days you’ve worked this month, and your hours.",
            "**Leave**: your balances, your requests, and **Request leave**.",
            "**Pay**: your latest take-home, your payslips, and your bank details.",
            "**More**: everything else, in groups, with a search box."
          ],
          "tip": "Managers see different tabs: Home, Approvals, People, My HR and More. Their own leave, timesheet and pay are in My HR.",
          "picture": {
            "on": "phone",
            "alt": "The tab bar: Home, Timesheet, Leave, Pay and More",
            "body": [
              {
                "is": "head",
                "title": "Your tabs"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Home",
                    "value": "Clock, shortcuts, news",
                    "mark": 1
                  },
                  {
                    "text": "Timesheet",
                    "value": "Days and hours",
                    "mark": 2
                  },
                  {
                    "text": "Leave",
                    "value": "Balances and requests",
                    "mark": 3
                  },
                  {
                    "text": "Pay",
                    "value": "Payslips and bank details",
                    "mark": 4
                  },
                  {
                    "text": "More",
                    "value": "Everything else",
                    "mark": 5
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Timesheet",
                  "Leave",
                  "Pay",
                  "More"
                ],
                "on": "Home"
              }
            ]
          }
        },
        {
          "title": "More, and Find a screen",
          "points": [
            "Tap your name at the top of **More** for your **Profile and notifications**.",
            "Type in **Find a screen**, such as “payslip” or “holiday”, to go straight there.",
            "**Growth**: Tasks, Feedback, Appraisals. **Pay and perks**: Salary advance, Reimbursements, Benefits, Assets.",
            "**Company**: Announcements and Public holidays. **Help**: the Help centre.",
            "**Log out** is at the bottom. Use it on any phone that isn’t only yours."
          ],
          "picture": {
            "on": "phone",
            "alt": "The More tab: your name, Find a screen, the Growth, Pay and perks, Company and Help groups, and Log out",
            "body": [
              {
                "is": "head",
                "title": "More"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Amaka Obi",
                    "value": "Profile and notifications",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "search",
                "text": "Find a screen",
                "mark": 2
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Growth",
                    "value": "Tasks · Feedback · Appraisals",
                    "mark": 3
                  },
                  {
                    "text": "Pay and perks",
                    "value": "Advance · Reimbursements · Benefits · Assets",
                    "mark": 3
                  },
                  {
                    "text": "Company",
                    "value": "Announcements · Public holidays",
                    "mark": 4
                  },
                  {
                    "text": "Help",
                    "value": "Help centre",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Log out",
                    "mark": 5
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Timesheet",
                  "Leave",
                  "Pay",
                  "More"
                ],
                "on": "More"
              }
            ]
          }
        }
      ],
      "never": [
        "Stay logged in on a phone other people use.",
        "Screenshot your payslip or bank details into a group chat."
      ],
      "trouble": [
        [
          "A tab you expect isn’t there",
          "Tabs depend on your role. Look under More, or use Find a screen."
        ],
        [
          "A screen says it didn’t load",
          "Check your connection, then tap to try again."
        ]
      ],
      "remember": {
        "rule": "Lost? Search in More.",
        "turn": "Open More, type “holiday” in Find a screen, and see when the next public holiday is."
      },
      "questions": [
        {
          "ask": "Where do you go to see your latest payslip?",
          "options": [
            "The Pay tab",
            "The Timesheet tab",
            "Announcements on Home"
          ],
          "why": "Pay shows your latest take-home, your earlier payslips, and your salary and bank details.",
          "hint": "Which tab is about money?"
        },
        {
          "ask": "You can’t find the Benefits screen. What’s quickest?",
          "options": [
            "Type “benefits” in Find a screen, on More",
            "Ask HR to send you a link",
            "Delete the app and install it again"
          ],
          "why": "Find a screen searches every screen in More, so you don’t need to remember which group it’s in.",
          "hint": "More has a search box."
        }
      ]
    },
    {
      "code": "HR-03",
      "title": "Clock in and out",
      "when": "Every working day",
      "aim": "Clock in and out at work, know what can stop it and what to do, and read your timesheet.",
      "facts": [
        [
          "Who",
          "Staff who clock in"
        ],
        [
          "Where",
          "Home and Timesheet"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "A timesheet you can trust"
        ]
      ],
      "before": [
        "Location allowed for Centa HR on your phone",
        "You’re at your workplace"
      ],
      "beforeNote": {
        "title": "It checks where you are",
        "text": "Clocking in records your location, so it only works at a company location. That’s the point: it shows you were really there."
      },
      "slides": [
        {
          "title": "Clock in when you start",
          "points": [
            "On **Home**, the **Today** card shows the time and **Not clocked in**.",
            "At work, tap **Clock in**. Your location is checked when you do.",
            "The first time, your phone asks to use your location. Allow it while using the app, or it can’t clock you in.",
            "Once you’re in, the card says **Clocked in** and counts the time you’ve worked so far."
          ],
          "picture": {
            "on": "phone",
            "alt": "The Today card before and after clocking in: Not clocked in and the Clock in button, then Clocked in with the time so far",
            "body": [
              {
                "is": "head",
                "title": "Good morning"
              },
              {
                "is": "card",
                "title": "Today",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Not clocked in",
                        "value": "8:52 AM",
                        "mark": 1
                      }
                    ]
                  },
                  {
                    "is": "note",
                    "text": "Your location is checked when you clock in.",
                    "tone": "grey",
                    "mark": 3
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Clock in",
                        "main": true,
                        "mark": 2
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "title": "Today",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Clocked in",
                        "value": "0:07:41",
                        "strong": true,
                        "mark": 4
                      }
                    ]
                  },
                  {
                    "is": "note",
                    "text": "Worked so far today",
                    "tone": "grey"
                  },
                  {
                    "is": "facts",
                    "across": 2,
                    "items": [
                      {
                        "label": "Clocked in",
                        "value": "8:53 AM"
                      },
                      {
                        "label": "Clocked out",
                        "value": "–"
                      }
                    ]
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Timesheet",
                  "Leave",
                  "Pay",
                  "More"
                ],
                "on": "Home"
              }
            ]
          }
        },
        {
          "title": "If it won’t clock you in",
          "points": [
            "“**You are not at a valid company location.**” You’re too far from your workplace. Go inside and try again.",
            "“**You are clocking in too early.**” Your start time hasn’t come yet. Wait, then try again.",
            "“**Allow location access in Settings to clock in.**” Open your phone’s Settings, find Centa HR, and allow location.",
            "“**No assigned office location**” or “**no active shift**”: your record needs fixing. Tell HR or your manager."
          ],
          "tip": "“We couldn’t reach the server” means no connection, not a problem with you. Step near a door or window and try again.",
          "picture": {
            "on": "phone",
            "alt": "Four messages that can appear on the Today card when clocking in fails",
            "body": [
              {
                "is": "head",
                "title": "Today",
                "tag": {
                  "text": "Not clocked in",
                  "tone": "grey"
                }
              },
              {
                "is": "note",
                "text": "You are not at a valid company location.",
                "tone": "red",
                "mark": 1
              },
              {
                "is": "note",
                "text": "You are clocking in too early.",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Allow location access in Settings to clock in.",
                "tone": "amber",
                "mark": 3
              },
              {
                "is": "note",
                "text": "No assigned office location for this employee. Please contact HR/admin.",
                "tone": "red",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Clock out once, at the end",
          "points": [
            "When you finish for the day, tap **Clock out** on the Today card.",
            "It asks **Clock out now?** You can only clock in **once a day**, so don’t clock out for lunch.",
            "Tap **Yes, clock out**. The card shows **Finished for today** and your hours."
          ],
          "careful": "Clocked out by mistake? You can’t clock back in that day. Tell your manager or HR the same day, so the record can be corrected.",
          "picture": {
            "on": "phone",
            "alt": "Clock out now? This ends your work session for today, and you can only clock in once a day. Then Finished for today",
            "body": [
              {
                "is": "head",
                "title": "Today",
                "tag": {
                  "text": "Clocked in",
                  "tone": "green"
                }
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Clock out",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "card",
                "title": "Clock out now?",
                "body": [
                  {
                    "is": "note",
                    "text": "This ends your work session for today, and you can only clock in once a day.",
                    "tone": "amber",
                    "mark": 2
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Cancel"
                      },
                      {
                        "text": "Yes, clock out",
                        "main": true,
                        "mark": 3
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "title": "Today",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Finished for today",
                        "value": "8h 12m",
                        "strong": true
                      }
                    ]
                  },
                  {
                    "is": "facts",
                    "across": 2,
                    "items": [
                      {
                        "label": "Clocked in",
                        "value": "8:53 AM"
                      },
                      {
                        "label": "Clocked out",
                        "value": "5:05 PM",
                        "mark": 3
                      }
                    ]
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Read your timesheet",
          "points": [
            "Open **Timesheet** for your **hours worked** this month, and how many days were **Present**, **Late** and **Absent**.",
            "Each day shows your clock-in and clock-out times, and a status: Present, Late, Absent, Holiday, On leave or Day off.",
            "Use the arrows to change month, and the pills to show only the late or absent days.",
            "Something wrong, like Absent on a day you worked? Tell your manager or HR **that week**, while it’s fresh."
          ],
          "picture": {
            "on": "phone",
            "alt": "The Timesheet: hours worked in December, the Present, Late and Absent counts, and each day with its times and status",
            "body": [
              {
                "is": "head",
                "title": "Timesheet",
                "tag": {
                  "text": "Dec 2026",
                  "tone": "grey",
                  "mark": 3
                }
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Hours worked",
                    "value": "118h",
                    "small": "in December",
                    "mark": 1
                  },
                  {
                    "label": "Present",
                    "value": "13"
                  },
                  {
                    "label": "Late",
                    "value": "2"
                  },
                  {
                    "label": "Absent",
                    "value": "1"
                  }
                ]
              },
              {
                "is": "chips",
                "items": [
                  "All",
                  "Present",
                  "Late",
                  "Absent"
                ],
                "on": "All",
                "mark": 3
              },
              {
                "is": "table",
                "cols": [
                  "Day",
                  "Times",
                  "Status"
                ],
                "rows": [
                  [
                    {
                      "text": "Mon 21"
                    },
                    {
                      "text": "8:53 AM – now"
                    },
                    {
                      "tag": {
                        "text": "Today",
                        "tone": "grey"
                      }
                    }
                  ],
                  [
                    {
                      "text": "Fri 18"
                    },
                    {
                      "text": "9:14 AM – 5:02 PM",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Late",
                        "tone": "amber",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    {
                      "text": "Thu 17"
                    },
                    {
                      "text": "No clock-in",
                      "red": true
                    },
                    {
                      "tag": {
                        "text": "Absent",
                        "tone": "red",
                        "mark": 4
                      }
                    }
                  ],
                  [
                    {
                      "text": "Wed 16"
                    },
                    {
                      "text": "8:47 AM – 5:10 PM"
                    },
                    {
                      "tag": {
                        "text": "Present",
                        "tone": "green"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Timesheet",
                  "Leave",
                  "Pay",
                  "More"
                ],
                "on": "Timesheet"
              }
            ]
          }
        }
      ],
      "never": [
        "Clock in or out for someone else, or ask anyone to do it for you.",
        "Clock in before you’re ready to start work.",
        "Use an app that fakes your location. That’s falsifying your record."
      ],
      "trouble": [
        [
          "You forgot to clock in",
          "Tell your manager the same day, with the time you started."
        ],
        [
          "You forgot to clock out",
          "Tell your manager the next morning, with the time you finished."
        ],
        [
          "Your phone died at work",
          "Tell your manager when you started and finished, so it can be put right."
        ]
      ],
      "rules": [
        "Our working day starts at {start|Start time|8:30 AM}. You’re counted late after {grace|The grace period|10 minutes}.",
        "If your timesheet is wrong, tell {who|Who to tell|your supervisor} by {when|By when|the end of the week}."
      ],
      "remember": {
        "rule": "In when you start. Out once, when you finish.",
        "turn": "Open Timesheet and check last week. If a day is wrong, tell your manager today."
      },
      "questions": [
        {
          "ask": "You tap Clock in in the car park and see “You are not at a valid company location.” What do you do?",
          "options": [
            "Go inside your workplace and try again",
            "Ask a colleague inside to clock in for you",
            "Clock in later from home"
          ],
          "why": "It checks you’re at a company location. Once you’re inside, it will work.",
          "hint": "What does the app check when you clock in?"
        },
        {
          "ask": "It’s lunchtime. Should you clock out?",
          "options": [
            "No: you can only clock in once a day",
            "Yes, then clock in again after lunch",
            "Yes, but only if lunch is over an hour"
          ],
          "why": "Clocking out ends your working day. You can’t clock in again until tomorrow.",
          "hint": "What does Clock out now? warn you about?"
        },
        {
          "ask": "Your timesheet shows Absent on a day you worked. What’s best?",
          "options": [
            "Tell your manager or HR that week, with your times",
            "Leave it: it will sort itself out",
            "Wait until payday to see if it matters"
          ],
          "why": "A record is easiest to correct while everyone still remembers the day.",
          "hint": "When is it easiest to fix?"
        }
      ]
    },
    {
      "code": "HR-04",
      "title": "Request leave",
      "when": "Whenever you need time off",
      "aim": "Check what you have left, request leave the right way, and follow it until it’s decided.",
      "facts": [
        [
          "Who",
          "Everyone with leave"
        ],
        [
          "Where",
          "The Leave tab"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Leave booked properly"
        ]
      ],
      "flow": {
        "stages": [
          "Request",
          "Pending",
          "Approved"
        ],
        "to": "Approved"
      },
      "slides": [
        {
          "title": "See what you have left",
          "points": [
            "Open **Leave**. The big number is what’s left of your main leave, such as **14 days, left of 20**.",
            "Under it: how many days you’ve used.",
            "Other kinds of leave, such as sick or compassionate leave, have their own tiles.",
            "**Your requests** lists each request, with **Pending**, **Approved** or **Rejected**."
          ],
          "picture": {
            "on": "phone",
            "alt": "The Leave tab: 14 days of annual leave left of 20, 6 used, other leave types, and your requests with their status",
            "body": [
              {
                "is": "head",
                "title": "Leave"
              },
              {
                "is": "card",
                "title": "Annual Leave",
                "body": [
                  {
                    "is": "stats",
                    "items": [
                      {
                        "label": "Left",
                        "value": "14 days",
                        "small": "left of 20",
                        "mark": 1
                      }
                    ]
                  },
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Annual Leave used",
                        "value": "6 days",
                        "mark": 2
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Request leave",
                        "main": true
                      }
                    ]
                  }
                ]
              },
              {
                "is": "facts",
                "across": 2,
                "items": [
                  {
                    "label": "Sick Leave",
                    "value": "10 days",
                    "mark": 3
                  },
                  {
                    "label": "Compassionate",
                    "value": "3 days",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "chips",
                "items": [
                  "All",
                  "Pending",
                  "Approved",
                  "Rejected"
                ],
                "on": "All",
                "mark": 4
              },
              {
                "is": "table",
                "cols": [
                  "Your requests",
                  "Status"
                ],
                "rows": [
                  [
                    {
                      "text": "Annual Leave",
                      "small": "12 Jan – 14 Jan · 3 days"
                    },
                    {
                      "tag": {
                        "text": "Pending",
                        "tone": "amber",
                        "mark": 4
                      }
                    }
                  ],
                  [
                    {
                      "text": "Sick Leave",
                      "small": "3 Nov · 1 day"
                    },
                    {
                      "tag": {
                        "text": "Approved",
                        "tone": "green"
                      }
                    }
                  ]
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Timesheet",
                  "Leave",
                  "Pay",
                  "More"
                ],
                "on": "Leave"
              }
            ]
          }
        },
        {
          "title": "Make the request",
          "points": [
            "Tap **Request leave**, and pick the **Leave type**.",
            "Choose the **Start date** and **End date**. Weekends aren’t counted.",
            "Add a **Reason**. A few words is enough: “Family wedding in Enugu.”",
            "Check **Working days requested** and **Balance left**, then tap **Submit request**."
          ],
          "picture": {
            "on": "phone",
            "alt": "Request leave: leave type, start and end dates, reason, working days requested, balance left, and Submit request",
            "body": [
              {
                "is": "head",
                "title": "Request leave",
                "back": "Leave"
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Leave type",
                    "value": "Annual Leave",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "fields",
                "across": 2,
                "items": [
                  {
                    "label": "Start date",
                    "value": "12 Jan 2027",
                    "mark": 2
                  },
                  {
                    "label": "End date",
                    "value": "14 Jan 2027",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Reason",
                    "value": "Family wedding in Enugu",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Working days requested",
                    "value": "3 days",
                    "mark": 4
                  },
                  {
                    "text": "Balance left",
                    "value": "11 days",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Submit request",
                    "main": true,
                    "mark": 4
                  },
                  {
                    "text": "Cancel"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "If it won’t let you submit",
          "points": [
            "“**You have no leave entitlement for this leave type.**” Pick another type, or ask HR if you think that’s wrong.",
            "“**These dates are all weekends.**” Pick at least one working day.",
            "“**You have 3 days of Annual Leave left.**” Shorten your dates, or pick another leave type.",
            "Once it’s sent, you’ll see **Leave request sent**. It stays **Pending** until your manager decides."
          ],
          "picture": {
            "on": "phone",
            "alt": "The messages on Request leave: no entitlement, only weekends, not enough left, and Leave request sent",
            "body": [
              {
                "is": "head",
                "title": "Request leave",
                "back": "Leave"
              },
              {
                "is": "note",
                "text": "You have no leave entitlement for this leave type.",
                "tone": "red",
                "mark": 1
              },
              {
                "is": "note",
                "text": "These dates are all weekends. Pick at least one working day.",
                "tone": "amber",
                "mark": 2
              },
              {
                "is": "note",
                "text": "You have 3 days of Annual Leave left. Shorten your dates or pick another leave type.",
                "tone": "amber",
                "mark": 3
              },
              {
                "is": "note",
                "text": "Leave request sent",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Know the minimums",
          "points": [
            "Under the **Labour Act**, after 12 months’ continuous service, a worker gets at least **6 working days’** paid holiday a year (s.18).",
            "Up to **12 working days’** paid sick leave a year, with a certificate from a registered doctor (s.16).",
            "**12 weeks’** maternity leave (s.54). Your contract or handbook usually gives more.",
            "Your balances in the app come from your company’s leave policy. If one looks wrong, ask HR before you plan anything."
          ],
          "tip": "The Labour Act covers many staff, but not everyone. Your contract and your company’s policy say exactly what you get.",
          "picture": {
            "on": "paper",
            "alt": "The legal minimums: 6 working days’ paid holiday, 12 working days’ paid sick leave, 12 weeks’ maternity leave; your company’s policy may give more",
            "body": [
              {
                "is": "head",
                "title": "Labour Act minimums"
              },
              {
                "is": "table",
                "cols": [
                  "Leave",
                  "At least",
                  "Section"
                ],
                "rows": [
                  [
                    {
                      "text": "Paid holiday",
                      "mark": 1
                    },
                    {
                      "text": "6 working days a year"
                    },
                    {
                      "text": "s.18"
                    }
                  ],
                  [
                    {
                      "text": "Sick leave",
                      "mark": 2
                    },
                    {
                      "text": "12 working days a year, paid"
                    },
                    {
                      "text": "s.16"
                    }
                  ],
                  [
                    {
                      "text": "Maternity",
                      "mark": 3
                    },
                    {
                      "text": "12 weeks"
                    },
                    {
                      "text": "s.54"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "Your company’s policy sets your balances.",
                "tone": "blue",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Book travel before your leave says Approved.",
        "Take leave that hasn’t been approved, or ask a colleague to “cover” without telling anyone."
      ],
      "trouble": [
        [
          "It’s still Pending close to the date",
          "Remind your manager politely, a few days before."
        ],
        [
          "It was Rejected",
          "Read the reason, talk to your manager, and agree other dates."
        ],
        [
          "You’re suddenly ill",
          "Tell your manager that morning, then request Sick Leave in the app."
        ]
      ],
      "rules": [
        "Ask for annual leave at least {notice|How much notice|two weeks} ahead. Sick leave over {days|Days before a doctor’s note|2 days} needs a doctor’s note."
      ],
      "remember": {
        "rule": "Approved first. Then book.",
        "turn": "Open Leave, see what you have left, and talk to your manager about your next break."
      },
      "questions": [
        {
          "ask": "Your friend’s wedding is in six weeks, and your leave request is Pending. When should you book your flight?",
          "options": [
            "Once your leave says Approved",
            "Now, while flights are cheap",
            "Now, since you’ve already asked"
          ],
          "why": "Pending isn’t approved. Book once it says Approved, so you don’t lose money.",
          "hint": "What does Pending mean?"
        },
        {
          "ask": "The app says “These dates are all weekends.” What happened?",
          "options": [
            "You picked only a Saturday and Sunday",
            "Your leave balance has run out",
            "Your manager has rejected it"
          ],
          "why": "Weekends aren’t counted as leave days, so there was nothing to request. Pick at least one working day.",
          "hint": "Which days does leave count?"
        }
      ]
    },
    {
      "code": "HR-05",
      "title": "Your pay and payslips",
      "when": "Every payday",
      "aim": "Find your payslip, understand every line on it, and know what to do if something’s wrong.",
      "facts": [
        [
          "Who",
          "Everyone paid through Centa"
        ],
        [
          "Where",
          "The Pay tab"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Every line of your payslip, explained"
        ]
      ],
      "slides": [
        {
          "title": "Your latest payslip",
          "points": [
            "Open **Pay**. At the top: last month’s **take-home**, and **Paid** with the date, or **Payment pending**.",
            "Tap **View payslip** for the details.",
            "**Earlier payslips** are listed underneath, month by month.",
            "Below them: **Salary details**, **Bank and tax details** and **Bonuses**."
          ],
          "picture": {
            "on": "phone",
            "alt": "The Pay tab: November take-home, View payslip, earlier payslips, and links to salary, bank and tax details and bonuses",
            "body": [
              {
                "is": "head",
                "title": "Pay"
              },
              {
                "is": "card",
                "title": "November 2026 take-home",
                "body": [
                  {
                    "is": "stats",
                    "items": [
                      {
                        "label": "Take-home",
                        "value": "₦317,784",
                        "small": "Paid 27 November",
                        "mark": 1
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "View payslip",
                        "main": true,
                        "mark": 2
                      }
                    ]
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Earlier payslips",
                  "Take-home"
                ],
                "rows": [
                  [
                    {
                      "text": "October 2026",
                      "small": "Paid 28 October",
                      "mark": 3
                    },
                    {
                      "text": "₦317,784"
                    }
                  ],
                  [
                    {
                      "text": "September 2026",
                      "small": "Paid 26 September"
                    },
                    {
                      "text": "₦317,784"
                    }
                  ]
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Salary details",
                    "mark": 4
                  },
                  {
                    "text": "Bank and tax details",
                    "mark": 4
                  },
                  {
                    "text": "Bonuses",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Timesheet",
                  "Leave",
                  "Pay",
                  "More"
                ],
                "on": "Pay"
              }
            ]
          }
        },
        {
          "title": "Every line, explained",
          "points": [
            "**Earnings**: Basic, Housing, Transport and Other allowances. Together they’re your **Monthly gross**.",
            "**Pension**: at least **8%** of your basic, housing and transport. Your employer adds at least **10%** (Pension Reform Act 2014, s.4).",
            "**PAYE**: your income tax, taken by your employer and paid to the tax authority for you.",
            "**NHF**: the National Housing Fund, **2.5%** of basic, where it applies to you.",
            "**Take-home pay** is gross minus **Total deductions**. Tap **Download PDF** to keep a copy."
          ],
          "picture": {
            "on": "phone",
            "alt": "A payslip: take-home pay, earnings adding up to the monthly gross, and deductions for pension, PAYE and NHF",
            "body": [
              {
                "is": "head",
                "title": "November 2026 payslip",
                "back": "Pay"
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Take-home pay",
                    "value": "₦317,784",
                    "small": "Paid 27 Nov",
                    "mark": 5
                  }
                ]
              },
              {
                "is": "card",
                "title": "Earnings",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Basic",
                        "value": "₦200,000"
                      },
                      {
                        "text": "Housing",
                        "value": "₦100,000"
                      },
                      {
                        "text": "Transport",
                        "value": "₦60,000"
                      },
                      {
                        "text": "Other allowances",
                        "value": "₦40,000"
                      },
                      {
                        "text": "Monthly gross",
                        "value": "₦400,000",
                        "strong": true,
                        "mark": 1
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "title": "Deductions",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Pension",
                        "value": "₦28,800",
                        "mark": 2
                      },
                      {
                        "text": "PAYE",
                        "value": "₦48,416",
                        "mark": 3
                      },
                      {
                        "text": "NHF",
                        "value": "₦5,000",
                        "mark": 4
                      },
                      {
                        "text": "Total deductions",
                        "value": "₦82,216",
                        "strong": true
                      }
                    ]
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Download PDF",
                    "main": true,
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Tax and pension, in plain words",
          "points": [
            "Since **1 January 2026**, under the **Nigeria Tax Act 2025**, the first **₦800,000** of your taxable income each year is taxed at 0%.",
            "Pension and NHF come off **before** your tax is worked out, so they lower your PAYE.",
            "Your pension goes to your **Retirement Savings Account** with your Pension Fund Administrator (PFA), within **7 working days** of salaries being paid (s.11).",
            "Check now and then that it’s arriving: your PFA’s app or statement shows each month."
          ],
          "tip": "Your Pension PIN stays the same for life. When you change jobs, give your new employer the same one.",
          "picture": {
            "on": "paper",
            "alt": "Tax and pension in short: the first ₦800,000 a year is taxed at 0%, pension and NHF come off first, and pension reaches your PFA within 7 working days",
            "body": [
              {
                "is": "head",
                "title": "Tax and pension"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "First ₦800,000 a year",
                    "value": "0% tax",
                    "mark": 1
                  },
                  {
                    "text": "Pension and NHF",
                    "value": "Taken off before tax",
                    "mark": 2
                  },
                  {
                    "text": "Pension paid in",
                    "value": "Within 7 working days",
                    "mark": 3
                  },
                  {
                    "text": "Check your RSA",
                    "value": "PFA app or statement",
                    "mark": 4
                  }
                ]
              },
              {
                "is": "note",
                "text": "Nigeria Tax Act 2025 · Pension Reform Act 2014",
                "tone": "grey"
              }
            ]
          }
        },
        {
          "title": "If something looks wrong",
          "points": [
            "Check your payslip **every month**, the day it arrives. Mistakes are easiest to fix the same month.",
            "Note the **month** and the **line**: “November: Transport shows ₦40,000, but my contract says ₦60,000.”",
            "Tell HR or payroll **in writing**, and keep their reply.",
            "Your payslip is private. **Don’t post it** in group chats, or share it with anyone who doesn’t need it."
          ],
          "picture": {
            "on": "paper",
            "alt": "A short email to payroll naming the month and the line that looks wrong",
            "body": [
              {
                "is": "head",
                "title": "To: payroll",
                "tag": {
                  "text": "Email",
                  "tone": "blue",
                  "mark": 3
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Subject",
                    "value": "November payslip: transport allowance",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "note",
                "text": "Hi Mrs Bello, my November payslip shows Transport as ₦40,000, but my contract says ₦60,000. Could you check, please? Thank you, Amaka",
                "tone": "grey",
                "mark": 2
              },
              {
                "is": "note",
                "text": "Payslips stay out of group chats.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Share your payslip, or a photo of it, in a group chat.",
        "Ignore a payslip that looks wrong because “it’s only small”."
      ],
      "trouble": [
        [
          "It still says Payment pending after payday",
          "Give the bank a day, then ask HR."
        ],
        [
          "Download PDF fails",
          "Check your connection and try again. HR can also send you a copy."
        ],
        [
          "A deduction you don’t recognise",
          "Ask HR what it is before you assume it’s a mistake."
        ]
      ],
      "rules": [
        "Salaries are paid on {payday|Payday|the last working day of the month}. Payslip questions go to {payroll|Who handles payroll|Mrs Bello in HR}."
      ],
      "remember": {
        "rule": "Check every payslip, every month.",
        "turn": "Open your latest payslip and check your basic, housing and transport match your contract."
      },
      "questions": [
        {
          "ask": "Your basic, housing and transport add up to ₦360,000. Your payslip shows Pension of ₦28,800. Is that right?",
          "options": [
            "Yes: it’s 8% of ₦360,000",
            "No: it should be 10% of your gross",
            "No: pension is paid by your employer, not you"
          ],
          "why": "Your share is at least 8% of basic, housing and transport. Your employer adds at least 10% on top.",
          "hint": "What’s 8% of ₦360,000?"
        },
        {
          "ask": "Your transport allowance is lower than your contract says. What do you do first?",
          "options": [
            "Email HR, naming the month and the line",
            "Post your payslip in the staff group to see if others have it too",
            "Wait to see if next month puts it right"
          ],
          "why": "A clear note in writing, naming the month and the line, is the quickest thing to check and fix.",
          "hint": "Who fixes payroll, and what do they need?"
        },
        {
          "ask": "Why does your pension contribution lower your PAYE?",
          "options": [
            "It comes off before your tax is worked out",
            "Pension and PAYE are the same deduction",
            "Your PFA pays your tax for you"
          ],
          "why": "Under the Nigeria Tax Act 2025, pension and NHF contributions are deducted before tax is calculated.",
          "hint": "Which comes first: pension or tax?"
        }
      ]
    },
    {
      "code": "HR-06",
      "title": "Keep your details right",
      "when": "When you start, and whenever something changes",
      "aim": "Keep your profile, bank, tax and pension details correct, and protect them from fraud.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Profile, and Bank and tax details"
        ],
        [
          "Takes",
          "7 minutes"
        ],
        [
          "You’ll leave with",
          "Details that get you paid"
        ]
      ],
      "slides": [
        {
          "title": "Your profile",
          "points": [
            "Tap your photo on **Home**, or your name at the top of **More**, to open **Profile**.",
            "**Employment** shows your Job role, Department, Employee ID, Start date and Work email.",
            "Tap **Edit profile** to change your photo or your name. Only HR can change your work email.",
            "If your job role, department or start date is wrong, tell HR. They keep those up to date."
          ],
          "picture": {
            "on": "phone",
            "alt": "Profile: your name and role, your employment details, and Edit profile",
            "body": [
              {
                "is": "head",
                "title": "Profile",
                "back": "More",
                "buttons": [
                  {
                    "text": "Edit profile",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Amaka Obi",
                    "value": "Sales associate",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "card",
                "title": "Employment",
                "body": [
                  {
                    "is": "facts",
                    "items": [
                      {
                        "label": "Job role",
                        "value": "Sales associate",
                        "mark": 2
                      },
                      {
                        "label": "Department",
                        "value": "Shop floor",
                        "mark": 2
                      },
                      {
                        "label": "Employee ID",
                        "value": "IRT-0142",
                        "mark": 2
                      },
                      {
                        "label": "Start date",
                        "value": "3 March 2025",
                        "mark": 4
                      },
                      {
                        "label": "Work email",
                        "value": "amaka@company.com"
                      }
                    ]
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Notifications"
                  },
                  {
                    "text": "Salary details"
                  },
                  {
                    "text": "Bank and tax details"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Bank and tax details",
          "points": [
            "Open **Pay**, then **Bank and tax details**.",
            "Pick your **Bank name** and type your 10-digit **Account number**.",
            "The **Account name** fills in from your bank. Check it’s **your** name before you save.",
            "Under **Tax**: your **Tax identification number**, **Pension PIN** and **NHF number**.",
            "Tap **Save changes**. You’ll see **Details saved**."
          ],
          "picture": {
            "on": "phone",
            "alt": "Bank and tax details: bank name, account number, the account name filled in from the bank, TIN, Pension PIN, NHF number, and Save changes",
            "body": [
              {
                "is": "head",
                "title": "Bank and tax details",
                "back": "Pay",
                "tag": {
                  "text": "From Pay",
                  "tone": "grey",
                  "mark": 1
                }
              },
              {
                "is": "card",
                "title": "Bank",
                "body": [
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Bank name",
                        "value": "Your bank",
                        "mark": 2
                      },
                      {
                        "label": "Account number",
                        "value": "0123456789",
                        "mark": 2
                      },
                      {
                        "label": "Account name",
                        "value": "AMAKA CHIOMA OBI",
                        "mark": 3,
                        "hint": "Filled in from your bank"
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "title": "Tax",
                "body": [
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Tax identification number",
                        "value": "12345678-0001",
                        "mark": 4
                      },
                      {
                        "label": "Pension PIN",
                        "value": "PEN100123456789",
                        "mark": 4
                      },
                      {
                        "label": "NHF number",
                        "value": "0098765432",
                        "mark": 4
                      }
                    ]
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Save changes",
                    "main": true,
                    "mark": 5
                  },
                  {
                    "text": "Cancel"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Where your numbers come from",
          "points": [
            "**Pension PIN**: from your Pension Fund Administrator, when your Retirement Savings Account is opened. It’s yours for life.",
            "**NHF number**: from the Federal Mortgage Bank of Nigeria, usually through your employer.",
            "**TIN**: your tax identification number. If you don’t have one, ask HR how to get it.",
            "A wrong number can mean your pension or tax goes to the wrong record, or isn’t counted as yours."
          ],
          "picture": {
            "on": "paper",
            "alt": "Where each number comes from: Pension PIN from your PFA, NHF number from the Federal Mortgage Bank of Nigeria, TIN from the tax authority",
            "body": [
              {
                "is": "head",
                "title": "Your numbers"
              },
              {
                "is": "table",
                "cols": [
                  "Number",
                  "Where it comes from"
                ],
                "rows": [
                  [
                    {
                      "text": "Pension PIN",
                      "mark": 1
                    },
                    {
                      "text": "Your PFA, for life"
                    }
                  ],
                  [
                    {
                      "text": "NHF number",
                      "mark": 2
                    },
                    {
                      "text": "Federal Mortgage Bank of Nigeria"
                    }
                  ],
                  [
                    {
                      "text": "TIN",
                      "mark": 3
                    },
                    {
                      "text": "The tax authority; HR can help"
                    }
                  ]
                ]
              },
              {
                "is": "note",
                "text": "A wrong number can send money to the wrong record.",
                "tone": "amber",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Protect your bank details",
          "points": [
            "Only **you** change your bank details: in the app, yourself.",
            "Nobody from HR or Centa will message you a link to “update” or “confirm” your account.",
            "If a message asks for your password, code or account details, **don’t reply**. Tell HR.",
            "If your salary doesn’t arrive, or your details changed and you didn’t change them, tell HR **the same day**."
          ],
          "careful": "Fraudsters pretend to be staff and ask HR to change bank details, so a salary goes to them. A good HR team checks with you first.",
          "picture": {
            "on": "phone",
            "alt": "A fake text from “HR” asking you to confirm your bank details, and what to do instead",
            "body": [
              {
                "is": "head",
                "title": "Messages"
              },
              {
                "is": "card",
                "title": "A scam",
                "body": [
                  {
                    "is": "chat",
                    "items": [
                      {
                        "from": "them",
                        "text": "HR NOTICE: your salary account will be suspended. Confirm your details today: tap here."
                      }
                    ]
                  }
                ],
                "mark": 2,
                "way": "wrong"
              },
              {
                "is": "card",
                "title": "What to do",
                "body": [
                  {
                    "is": "checks",
                    "items": [
                      {
                        "text": "Don’t tap the link",
                        "on": true,
                        "mark": 3
                      },
                      {
                        "text": "Tell HR",
                        "on": true,
                        "mark": 3
                      },
                      {
                        "text": "Change details only in the app",
                        "on": true,
                        "mark": 1
                      }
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
        "Enter your bank details through a link sent by text or email.",
        "Have your salary paid into someone else’s account.",
        "Let a colleague “help” by logging in as you."
      ],
      "trouble": [
        [
          "The account name doesn’t fill in",
          "Check the account number and the bank, and try again."
        ],
        [
          "The account name isn’t yours",
          "Don’t save. A digit is probably wrong: check the number."
        ],
        [
          "You’ve married or changed your name",
          "Tell HR, so your record and documents match."
        ]
      ],
      "rules": [
        "Bank changes saved after {cutoff|The payroll cut-off|the 20th} are paid into the new account the following month."
      ],
      "remember": {
        "rule": "Your details, changed only by you.",
        "turn": "Open Bank and tax details now, and check every number against your own records."
      },
      "questions": [
        {
          "ask": "You type your account number and the Account name shows someone else’s name. What do you do?",
          "options": [
            "Don’t save; check the number again",
            "Save it: the bank will sort it out",
            "Save it, and tell HR later"
          ],
          "why": "Your salary goes to that account. If the name isn’t yours, a digit is probably wrong.",
          "hint": "Whose account would your salary go to?"
        },
        {
          "ask": "A text from “HR” says your salary account will be suspended unless you confirm your details through a link. What is it?",
          "options": [
            "A scam: don’t tap it, and tell HR",
            "A real notice: confirm today",
            "A real notice, but reply by text instead"
          ],
          "why": "HR doesn’t ask you to confirm bank details through links. Change them only in the app, yourself.",
          "hint": "Where do you change your bank details?"
        }
      ]
    },
    {
      "code": "HR-07",
      "title": "Claims, advances and requests",
      "when": "When you’ve paid for something for work, or need something",
      "aim": "Claim back work expenses, ask for a salary advance or equipment, and do each honestly and in full.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Home shortcuts and More"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Claims that get approved"
        ]
      ],
      "slides": [
        {
          "title": "Claim back what you spent",
          "points": [
            "On **Home**, tap **Claim reimbursement**.",
            "Fill in **Date spent**, **Category** and **What was it for?**, such as “Client visit transport, Ikeja”.",
            "Enter the **Amount (₦)** and the **Payment method** you used.",
            "Add the **Receipt**: a clear photo of the whole thing.",
            "Tap **Submit claim**. You’ll see **Reimbursement submitted**."
          ],
          "picture": {
            "on": "phone",
            "alt": "Claim reimbursement: date spent, category, what it was for, amount, payment method, receipt and Submit claim",
            "body": [
              {
                "is": "head",
                "title": "Claim reimbursement",
                "back": "Home",
                "tag": {
                  "text": "Shortcut on Home",
                  "tone": "grey",
                  "mark": 1
                }
              },
              {
                "is": "fields",
                "across": 2,
                "items": [
                  {
                    "label": "Date spent",
                    "value": "18 Dec 2026",
                    "mark": 2
                  },
                  {
                    "label": "Category",
                    "value": "Transport",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "What was it for?",
                    "value": "Client visit transport, Ikeja",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "fields",
                "across": 2,
                "items": [
                  {
                    "label": "Amount (₦)",
                    "value": "6,500",
                    "mark": 3
                  },
                  {
                    "label": "Payment method",
                    "value": "Cash",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "file",
                "name": "Receipt",
                "text": "receipt-18-dec.jpg",
                "mark": 4
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Submit claim",
                    "main": true,
                    "mark": 5
                  },
                  {
                    "text": "Cancel"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Claims that get approved",
          "points": [
            "**One claim for each expense**, with its own receipt.",
            "Say **what it was for**, so a manager who wasn’t there understands it.",
            "Claim the **exact amount** on the receipt. Never round it up.",
            "Claim **soon**, while you still have the receipt and remember the details.",
            "No receipt, such as a keke or bus fare? Say so in the description, and follow your company’s rule."
          ],
          "careful": "A false or inflated claim is fraud, however small, and is usually treated as gross misconduct.",
          "picture": {
            "on": "paper",
            "alt": "A vague claim with no receipt beside a clear one with the reason, exact amount, date and receipt",
            "body": [
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Hard to approve",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "What was it for?",
                            "value": "Transport"
                          },
                          {
                            "text": "Amount",
                            "value": "₦10,000"
                          },
                          {
                            "text": "Receipt",
                            "value": "None"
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
                    "title": "Easy to approve",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "What was it for?",
                            "value": "Client visit, Ikeja",
                            "mark": 2
                          },
                          {
                            "text": "Amount",
                            "value": "₦6,500",
                            "mark": 3
                          },
                          {
                            "text": "Date spent",
                            "value": "18 Dec",
                            "mark": 4
                          },
                          {
                            "text": "Receipt",
                            "value": "Attached",
                            "mark": 1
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
          "title": "Ask for a salary advance",
          "points": [
            "Tap **Salary advance** on Home, or find it under **More**.",
            "Give it a **Name**, such as “School fees”, then the **Amount (₦)** and **Repay over (months)**.",
            "Check the **Monthly repayment**. It comes off each payslip as **Salary advance**.",
            "Tap **Submit request**. It’s a request: it’s paid only once it’s approved."
          ],
          "tip": "Borrow only what you need. The repayment comes out of your take-home for every month you choose.",
          "picture": {
            "on": "phone",
            "alt": "Request advance: name, amount, months to repay, and the monthly repayment",
            "body": [
              {
                "is": "head",
                "title": "Request advance",
                "back": "Home",
                "tag": {
                  "text": "Salary advance",
                  "tone": "grey",
                  "mark": 1
                }
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Name",
                    "value": "School fees",
                    "mark": 2
                  },
                  {
                    "label": "Amount (₦)",
                    "value": "150,000",
                    "mark": 2
                  },
                  {
                    "label": "Repay over (months)",
                    "value": "3",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Monthly repayment",
                    "value": "₦50,000",
                    "strong": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Submit request",
                    "main": true,
                    "mark": 4
                  },
                  {
                    "text": "Cancel"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Ask for equipment",
          "points": [
            "Need a laptop, phone, monitor or chair for your work? Tap **Request asset**.",
            "Pick the **Asset type**, and say why under **Purpose**.",
            "Set the **Urgency**: Normal, High or Critical. Keep Critical for when you truly can’t work without it.",
            "Look after what you’re given. It belongs to the company, and you return it when you leave."
          ],
          "picture": {
            "on": "phone",
            "alt": "Request asset: request date, asset type, purpose, urgency, notes and Submit request",
            "body": [
              {
                "is": "head",
                "title": "Request asset",
                "back": "Home"
              },
              {
                "is": "fields",
                "across": 2,
                "items": [
                  {
                    "label": "Request date",
                    "value": "21 Dec 2026",
                    "mark": 1
                  },
                  {
                    "label": "Asset type",
                    "value": "Laptop",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Purpose",
                    "value": "My laptop screen is cracked, and I do the stock reports",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "pick",
                "items": [
                  "Normal",
                  "High",
                  "Critical"
                ],
                "on": "Normal",
                "label": "Urgency",
                "mark": 3
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Notes (optional)",
                    "value": "Anything else we should know"
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Submit request",
                    "main": true
                  },
                  {
                    "text": "Cancel"
                  }
                ]
              },
              {
                "is": "note",
                "text": "Assets are returned when you leave.",
                "tone": "grey",
                "mark": 4
              }
            ]
          }
        }
      ],
      "never": [
        "Claim something you didn’t pay for, or claim it twice.",
        "Change the amount or the date on a receipt.",
        "Split one expense into several claims to stay under a limit."
      ],
      "trouble": [
        [
          "You’ve lost the receipt",
          "Tell your manager before you claim, and follow your company’s rule."
        ],
        [
          "Your claim was rejected",
          "Read the reason. If it’s right to claim, fix what was missing and claim again."
        ],
        [
          "The monthly repayment is too much",
          "Choose more months, or a smaller amount, before you submit."
        ]
      ],
      "rules": [
        "Claims must be made within {window|How long you have to claim|30 days} of spending. Anything over {limit|Amount that needs a receipt|₦2,000} needs a receipt."
      ],
      "remember": {
        "rule": "Exact amount, clear reason, receipt.",
        "turn": "Is there a work receipt in your bag or wallet? Claim it today, while you remember what it was for."
      },
      "questions": [
        {
          "ask": "Your receipt says ₦6,500. A colleague says round it up to ₦7,000 “for your trouble”. What do you claim?",
          "options": [
            "₦6,500, the exact amount",
            "₦7,000, since it’s small",
            "₦7,000, if your manager won’t check"
          ],
          "why": "Claim exactly what you spent. Rounding up is a false claim, however small.",
          "hint": "What does the receipt say?"
        },
        {
          "ask": "You ask for a ₦150,000 advance, repaid over 3 months. What happens to your pay?",
          "options": [
            "₦50,000 comes off your payslip for 3 months",
            "The whole ₦150,000 comes off next month",
            "Nothing: an advance isn’t repaid"
          ],
          "why": "The app shows the monthly repayment. It’s taken from your payslip as Salary advance.",
          "hint": "What does Monthly repayment show?"
        }
      ]
    },
    {
      "code": "HR-08",
      "title": "Stay in the loop",
      "when": "Every week",
      "aim": "Keep up with notifications, announcements, your tasks and reviews, and know where to get help.",
      "facts": [
        [
          "Who",
          "Everyone"
        ],
        [
          "Where",
          "Home, the bell and More"
        ],
        [
          "Takes",
          "6 minutes"
        ],
        [
          "You’ll leave with",
          "Nothing missed"
        ]
      ],
      "slides": [
        {
          "title": "Notifications",
          "points": [
            "The **bell** on Home shows how many notifications you haven’t read.",
            "You’re told when a request is approved or rejected, and when something needs you.",
            "Tap one to open it. Unread ones stand out until you do.",
            "When you’ve read everything, you’ll see **You’re all caught up**."
          ],
          "tip": "Allow notifications when your phone asks, so you see these as they happen.",
          "picture": {
            "on": "phone",
            "alt": "Notifications: unread ones such as leave approved and a review reminder, and You’re all caught up",
            "body": [
              {
                "is": "head",
                "title": "Notifications",
                "back": "Home",
                "tag": {
                  "text": "2 unread",
                  "tone": "blue",
                  "mark": 1
                }
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Leave request approved",
                    "value": "Annual Leave, 12–14 Jan",
                    "strong": true,
                    "mark": 2
                  },
                  {
                    "text": "Reminder: self-review due",
                    "value": "Due Friday",
                    "strong": true,
                    "mark": 3
                  },
                  {
                    "text": "Holiday trading hours",
                    "value": "Yesterday"
                  }
                ]
              },
              {
                "is": "note",
                "text": "You’re all caught up",
                "tone": "green",
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Announcements and what’s coming up",
          "points": [
            "**Announcements** on Home shows the latest. Tap **View all** for the rest.",
            "Open one to read it in full, and react to show you’ve seen it.",
            "**Coming up** shows public holidays and your approved leave.",
            "**Birthdays** shows whose is coming up. A quick message goes a long way."
          ],
          "picture": {
            "on": "phone",
            "alt": "Home: announcements with View all, coming up with Christmas Day and approved leave, and birthdays",
            "body": [
              {
                "is": "head",
                "title": "Good afternoon"
              },
              {
                "is": "card",
                "title": "Announcements",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Holiday trading hours",
                        "value": "Today",
                        "mark": 1
                      },
                      {
                        "text": "New uniforms from January",
                        "value": "Yesterday",
                        "mark": 2
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "View all",
                        "mark": 1
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "title": "Coming up",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Christmas Day",
                        "value": "Friday",
                        "mark": 3
                      },
                      {
                        "text": "Annual Leave",
                        "value": "Approved leave · 12–14 Jan",
                        "mark": 3
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "title": "Birthdays",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Tunde Ade",
                        "value": "Wednesday, 23 December",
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
          "title": "Your tasks, feedback and reviews",
          "points": [
            "Under **More**, **Growth** holds your **Tasks**, **Feedback** and **Appraisals**.",
            "**Tasks** are the goals you and your manager have agreed. Update your progress as you go.",
            "**Appraisals** is where you do your self-review when a review opens.",
            "New here? **To do** on Home lists your onboarding tasks, and when each is due."
          ],
          "picture": {
            "on": "phone",
            "alt": "The Growth group with Tasks, Feedback and Appraisals, and an onboarding To do list from Home",
            "body": [
              {
                "is": "head",
                "title": "Growth"
              },
              {
                "is": "lines",
                "items": [
                  {
                    "text": "Feedback",
                    "mark": 1
                  },
                  {
                    "text": "Tasks",
                    "value": "3 in progress",
                    "mark": 2
                  },
                  {
                    "text": "Appraisals",
                    "value": "Self-review open",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "To do",
                "body": [
                  {
                    "is": "note",
                    "text": "Finish these to complete your onboarding",
                    "tone": "grey"
                  },
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Upload your ID",
                        "value": "Due 8 Jan 2027"
                      },
                      {
                        "text": "Read the staff handbook",
                        "value": "Due 15 Jan 2027"
                      }
                    ]
                  }
                ],
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "Getting help",
          "points": [
            "The **Help centre**, under **More**, has step-by-step guides to every screen.",
            "A question about your pay, leave or record? Ask **HR**: they can see it and fix it.",
            "The app won’t load or keeps failing? Check your connection, update the app, then tell HR.",
            "Never send your password, code or bank details to anyone, however they ask."
          ],
          "picture": {
            "on": "paper",
            "alt": "Who to ask: the Help centre for how-to, HR for your records, update the app if it fails, and nobody for passwords or codes",
            "body": [
              {
                "is": "head",
                "title": "Who to ask"
              },
              {
                "is": "table",
                "cols": [
                  "Question",
                  "Ask"
                ],
                "rows": [
                  [
                    {
                      "text": "How do I…?",
                      "mark": 1
                    },
                    {
                      "text": "Help centre, under More"
                    }
                  ],
                  [
                    {
                      "text": "My pay, leave or record",
                      "mark": 2
                    },
                    {
                      "text": "HR"
                    }
                  ],
                  [
                    {
                      "text": "The app keeps failing",
                      "mark": 3
                    },
                    {
                      "text": "Update it, then tell HR"
                    }
                  ],
                  [
                    {
                      "text": "Someone wants my code",
                      "mark": 4,
                      "red": true
                    },
                    {
                      "tag": {
                        "text": "Nobody, ever",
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
        "Ignore a notification for something that needs you, like a review.",
        "Assume a request was approved without checking."
      ],
      "trouble": [
        [
          "You don’t get notifications",
          "Allow notifications for Centa HR in your phone’s Settings."
        ],
        [
          "An announcement isn’t clear",
          "Ask whoever posted it, or your manager."
        ]
      ],
      "remember": {
        "rule": "Bell cleared, tasks up to date.",
        "turn": "Open the bell now and clear what’s waiting. Then check Home for a To do list."
      },
      "questions": [
        {
          "ask": "Where do you see the next public holiday?",
          "options": [
            "Coming up on Home, or Public holidays under More",
            "Your timesheet",
            "Your latest payslip"
          ],
          "why": "Coming up shows the next holidays and your approved leave. Public holidays lists them all.",
          "hint": "Which card on Home looks ahead?"
        },
        {
          "ask": "Your phone never shows Centa HR notifications. What’s the likely fix?",
          "options": [
            "Allow notifications for Centa HR in your phone’s Settings",
            "Log out and stop using the app",
            "Ask HR to email you each one instead"
          ],
          "why": "If notifications were turned off when the app first asked, your phone blocks them until you allow them.",
          "hint": "Who decides which apps can notify you?"
        }
      ]
    },
    {
      "code": "HR-09",
      "title": "For managers: approvals and your team",
      "when": "If people report to you",
      "aim": "Decide what’s waiting for you quickly and fairly, see who’s in today, and hand over when you’re away.",
      "facts": [
        [
          "Who",
          "Managers and supervisors"
        ],
        [
          "Where",
          "Approvals, People and More"
        ],
        [
          "Takes",
          "8 minutes"
        ],
        [
          "You’ll leave with",
          "Nobody left waiting"
        ]
      ],
      "before": [
        "People report to you in Centa HR"
      ],
      "beforeNote": {
        "title": "Your tabs are different",
        "text": "Managers see Home, Approvals, People, My HR and More. Your own leave, timesheet and pay are in My HR."
      },
      "slides": [
        {
          "title": "Your Approvals inbox",
          "points": [
            "**Approvals** shows everything waiting for you: leave, reimbursements, assets, tasks, timesheets and probation.",
            "Use the pills to see one kind at a time.",
            "Each request shows who asked, the details, and how long it’s been **Waiting**.",
            "Tap **Approve**, or **Reject** and give a reason. **They’ll see your reason.**"
          ],
          "picture": {
            "on": "phone",
            "alt": "Approvals: filters by kind, a leave request waiting 2 days with Approve and Reject, and a reimbursement with its receipt",
            "body": [
              {
                "is": "head",
                "title": "Approvals",
                "tag": {
                  "text": "5 waiting",
                  "tone": "amber",
                  "mark": 1
                }
              },
              {
                "is": "chips",
                "items": [
                  "All",
                  "Leave",
                  "Reimbursements",
                  "Assets",
                  "Timesheets"
                ],
                "on": "All",
                "mark": 2
              },
              {
                "is": "card",
                "title": "Amaka Obi · Annual Leave",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "12 Jan – 14 Jan",
                        "value": "3 days"
                      },
                      {
                        "text": "Waiting",
                        "value": "2 days",
                        "mark": 3
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Approve",
                        "main": true,
                        "mark": 4
                      },
                      {
                        "text": "Reject",
                        "mark": 4
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "title": "Kunle Ade · Reimbursement",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Client visit transport",
                        "value": "₦6,500"
                      },
                      {
                        "text": "View receipt"
                      },
                      {
                        "text": "Waiting",
                        "value": "Today"
                      }
                    ]
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Home",
                  "Approvals",
                  "People",
                  "My HR",
                  "More"
                ],
                "on": "Approvals"
              }
            ]
          }
        },
        {
          "title": "Decide well",
          "points": [
            "**Decide quickly.** A request left waiting is a decision too, and usually a worse one.",
            "Before approving leave, check who else is off. The **Leave calendar** under More shows it.",
            "For a claim, open **View receipt**. Does the amount match? Is it a real work cost?",
            "Rejecting? Say why, and what would work: “Not that week, it’s stock count. The week after is fine.”"
          ],
          "picture": {
            "on": "paper",
            "alt": "Before you decide: decided quickly, checked the leave calendar, opened the receipt, and a rejection that gives a reason and another option",
            "body": [
              {
                "is": "head",
                "title": "Before you decide"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Decided within 2 working days",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Checked the Leave calendar",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Opened the receipt",
                    "on": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "title": "Reject: reason",
                "body": [
                  {
                    "is": "note",
                    "text": "Not that week: it’s stock count. The week after is fine.",
                    "tone": "grey"
                  }
                ],
                "mark": 4
              }
            ]
          }
        },
        {
          "title": "See your team today",
          "points": [
            "**People** lists your team, and where each person is today: **In**, **Late**, **Not clocked in** or **On leave**.",
            "Switch between **My team** and **Everyone under me**, or search by name.",
            "Tap someone to see their details.",
            "Someone not clocked in by mid-morning? Check on them kindly before you assume anything."
          ],
          "picture": {
            "on": "phone",
            "alt": "People: My team, with each person’s role and where they are today",
            "body": [
              {
                "is": "head",
                "title": "People"
              },
              {
                "is": "chips",
                "items": [
                  "My team",
                  "Everyone under me"
                ],
                "on": "My team",
                "mark": 2
              },
              {
                "is": "search",
                "text": "Search by name",
                "mark": 2
              },
              {
                "is": "table",
                "cols": [
                  "Name",
                  "Today"
                ],
                "rows": [
                  [
                    {
                      "text": "Amaka Obi",
                      "small": "Sales associate · Shop floor",
                      "mark": 3
                    },
                    {
                      "tag": {
                        "text": "In",
                        "tone": "green",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    {
                      "text": "Kunle Ade",
                      "small": "Storekeeper · Store"
                    },
                    {
                      "tag": {
                        "text": "Late",
                        "tone": "amber",
                        "mark": 1
                      }
                    }
                  ],
                  [
                    {
                      "text": "Bisi Okon",
                      "small": "Cashier · Tills"
                    },
                    {
                      "tag": {
                        "text": "Not clocked in",
                        "tone": "red",
                        "mark": 4
                      }
                    }
                  ],
                  [
                    {
                      "text": "Tolu Bello",
                      "small": "Cashier · Tills"
                    },
                    {
                      "tag": {
                        "text": "On leave",
                        "tone": "blue"
                      }
                    }
                  ]
                ]
              }
            ]
          }
        },
        {
          "title": "Away? Hand over",
          "points": [
            "Going on leave? Under **More**, open **Hand over approvals**.",
            "Choose a **Stand-in**, the dates **From** and **To**, and add a **Note** if they need one.",
            "Tap **Set stand-in**. While you’re away, they can decide what’s waiting for you. You still can too.",
            "Your own leave, timesheet and payslips are under **My HR**."
          ],
          "picture": {
            "on": "phone",
            "alt": "Hand over approvals: stand-in, from and to dates, a note, and Set stand-in",
            "body": [
              {
                "is": "head",
                "title": "Hand over approvals",
                "back": "More",
                "tag": {
                  "text": "From More",
                  "tone": "grey",
                  "mark": 1
                }
              },
              {
                "is": "note",
                "text": "While you’re away, your stand-in can decide what’s waiting for you. You still can too.",
                "tone": "blue",
                "mark": 3
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Stand-in",
                    "value": "Tunde Ade",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "fields",
                "across": 2,
                "items": [
                  {
                    "label": "From",
                    "value": "4 Jan 2027",
                    "mark": 2
                  },
                  {
                    "label": "To",
                    "value": "15 Jan 2027",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Note (optional)",
                    "value": "Stock count is on the 11th: no leave that week.",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Set stand-in",
                    "main": true,
                    "mark": 3
                  },
                  {
                    "text": "Cancel"
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Approve a request without reading it, however busy you are.",
        "Leave a request waiting because the answer is awkward.",
        "Give a reason for rejecting that you wouldn’t say to their face."
      ],
      "trouble": [
        [
          "You approved something by mistake",
          "Tell HR straight away, so it can be put right."
        ],
        [
          "Two people want the same week",
          "Follow your company’s rule, such as first to ask, and explain it to both."
        ],
        [
          "A claim doesn’t add up",
          "Ask the person first. If it still doesn’t, talk to HR."
        ]
      ],
      "rules": [
        "Managers decide requests within {days|How quickly|2 working days}. No more than {max|How many can be off at once|two people} in a team can be on leave at the same time."
      ],
      "remember": {
        "rule": "Decide fast, decide fair, say why.",
        "turn": "Open Approvals now, and decide anything that’s been waiting more than two days."
      },
      "questions": [
        {
          "ask": "A leave request falls in stock-count week. What’s the best reply?",
          "options": [
            "Reject it, say why, and suggest the week after",
            "Leave it pending until they ask again",
            "Reject it with no reason, to keep it short"
          ],
          "why": "They’ll see your reason. A reason and another option keeps it fair, and keeps things moving.",
          "hint": "What will they see when you reject it?"
        },
        {
          "ask": "You’re going on leave for two weeks. What do you do in the app?",
          "options": [
            "Set a stand-in in Hand over approvals",
            "Approve everything before you go",
            "Nothing: requests can wait until you’re back"
          ],
          "why": "Your stand-in can decide what’s waiting while you’re away, so nobody is left waiting.",
          "hint": "Who decides while you’re away?"
        }
      ]
    }
  ]
}$course$::jsonb, 14, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'using-centa-hr'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'using-centa-hr';

COMMIT;
