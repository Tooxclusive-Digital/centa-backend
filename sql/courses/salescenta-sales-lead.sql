-- Publishes SalesCenta: Sales Lead (salescenta-sales-lead), 9 lessons, as
-- number 3 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/salescenta-sales-lead.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('salescenta-sales-lead', $course${
  "slug": "salescenta-sales-lead",
  "title": "SalesCenta: Sales Lead",
  "category": "Sales",
  "summary": "How sales leads run a shop or sales team: checking the day’s money, keeping stock where it sells, approving exceptions and keeping follow-ups moving.",
  "audience": "Sales Lead. Take the Sales course first",
  "suggestedRoles": [
    "sales lead",
    "sales supervisor",
    "shop manager"
  ],
  "colour": "blue",
  "addedOn": "2026-12-21",
  "sample": "L-02",
  "lessons": [
    {
      "code": "L-01",
      "title": "Morning review",
      "when": "Start of every day",
      "aim": "Fifteen minutes at the start of the day to see what is waiting, who owes money and what stock is needed, then give each item an owner.",
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Home, Orders, Invoices, Sales CRM"
        ],
        [
          "Takes",
          "15 minutes"
        ],
        [
          "Then",
          "Brief the team"
        ]
      ],
      "slides": [
        {
          "title": "Read Needs you on Home",
          "points": [
            "Open **Home**. **Needs you** shows what is waiting: orders on hold, orders to fulfil, dispatch requests, follow-ups due and new quotes.",
            "Click each one and give it **an owner for today**."
          ],
          "picture": {
            "on": "web",
            "alt": "Home with the Needs you figures: orders on hold, to fulfil, dispatch requests and follow-ups",
            "path": "",
            "body": [
              {
                "is": "head",
                "title": "Home"
              },
              {
                "is": "card",
                "title": "Needs you",
                "body": [
                  {
                    "is": "stats",
                    "items": [
                      {
                        "label": "Orders on hold",
                        "value": "4"
                      },
                      {
                        "label": "Orders to fulfil",
                        "value": "2"
                      },
                      {
                        "label": "Dispatch requests",
                        "value": "3"
                      }
                    ]
                  },
                  {
                    "is": "stats",
                    "items": [
                      {
                        "label": "Follow-ups due",
                        "value": "7",
                        "small": "Ada 4, Femi 3",
                        "mark": 2
                      },
                      {
                        "label": "New quotes",
                        "value": "2",
                        "small": "Tolu",
                        "mark": 2
                      }
                    ]
                  }
                ],
                "mark": 1
              },
              {
                "is": "card",
                "title": "Sales today",
                "body": [
                  {
                    "is": "stats",
                    "items": [
                      {
                        "label": "Taken so far",
                        "value": "₦1,284,500"
                      },
                      {
                        "label": "Orders",
                        "value": "11"
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Home"
            }
          }
        },
        {
          "title": "Money owed",
          "points": [
            "**Invoices › Issued** and **Partial**: who still owes, and since when.",
            "**Orders › Lay-buy**: balances due this week. Chase them, or ask the owner to.",
            "**Orders › Draft**: anything older than your company limit is chased or cancelled (L-06)."
          ],
          "picture": {
            "on": "web",
            "alt": "Part-paid invoices with their balances, and the orders to chase",
            "path": "/sales/invoices",
            "body": [
              {
                "is": "head",
                "title": "Invoices"
              },
              {
                "is": "tabs",
                "items": [
                  "All",
                  "Draft",
                  "Issued",
                  "Partial",
                  "Paid"
                ],
                "on": "Partial",
                "mark": 1
              },
              {
                "is": "table",
                "cols": [
                  "Customer",
                  "Issued",
                  "Amount",
                  "Balance Due"
                ],
                "rows": [
                  [
                    "Harbour View Suites",
                    "2 Dec",
                    "₦245,000",
                    {
                      "text": "₦95,000",
                      "red": true
                    }
                  ],
                  [
                    "Ikoyi Clinic",
                    "5 Dec",
                    "₦410,000",
                    {
                      "text": "₦205,000",
                      "red": true
                    }
                  ]
                ],
                "widths": [
                  1.5,
                  0.7,
                  1,
                  1
                ]
              },
              {
                "is": "card",
                "title": "In Orders",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Lay-buy, due this week",
                        "value": "3",
                        "mark": 2
                      },
                      {
                        "text": "Draft, older than 7 days",
                        "value": "2",
                        "mark": 3
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Invoices"
            }
          }
        },
        {
          "title": "Stock and sends",
          "points": [
            "Orders **awaiting dispatch** for more than a day: ask the warehouse why.",
            "Anything your shop is short of for today’s orders: request it now (L-03).",
            "Transfers coming to your shop today: make sure someone can receive them (L-04)."
          ],
          "picture": {
            "on": "web",
            "alt": "Orders awaiting dispatch, with one from two days ago, and a transfer arriving today",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Orders"
              },
              {
                "is": "tabs",
                "items": [
                  "All",
                  "Paid",
                  "Awaiting dispatch",
                  "Fulfilled"
                ],
                "on": "Awaiting dispatch"
              },
              {
                "is": "table",
                "cols": [
                  "Order",
                  "Requested",
                  "From",
                  "Status"
                ],
                "rows": [
                  [
                    "ORD-000203",
                    {
                      "text": "2 days ago",
                      "red": true,
                      "mark": 1
                    },
                    "Warehouse",
                    {
                      "tag": {
                        "text": "Awaiting dispatch",
                        "tone": "blue"
                      }
                    }
                  ],
                  [
                    "ORD-000214",
                    "Today 10:12",
                    "Warehouse",
                    {
                      "tag": {
                        "text": "Awaiting dispatch",
                        "tone": "blue"
                      }
                    }
                  ]
                ],
                "widths": [
                  1.1,
                  1,
                  0.9,
                  1.3
                ]
              },
              {
                "is": "card",
                "title": "Your shop today",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Hotel Pillow: 3 left, 8 ordered",
                        "value": "Request stock",
                        "mark": 2
                      },
                      {
                        "text": "Transfer from Warehouse",
                        "value": "Arriving today",
                        "mark": 3
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        }
      ],
      "rules": [
        "The morning review is done by {done_by|Who does it|Sales Lead} before {done_before|Finished before|9:00 am}. The team brief is at {brief_at|Team brief time|9:15 am}."
      ],
      "questions": [
        {
          "ask": "You find four orders on hold. What’s the point of the review?",
          "options": [
            "To give each one an owner for today",
            "To fix all four yourself",
            "To count them for the weekly report"
          ],
          "why": "The review takes fifteen minutes because the team does the work after it.",
          "hint": "It only takes fifteen minutes. What can you finish in that time?"
        },
        {
          "ask": "An order has been awaiting dispatch since the day before yesterday. What do you do?",
          "options": [
            "Ask the warehouse why",
            "Cancel the order",
            "Wait, it will go out soon"
          ],
          "why": "More than a day usually means something is short or missing.",
          "hint": "Who knows why it hasn’t left?"
        }
      ]
    },
    {
      "code": "L-02",
      "title": "End-of-day payment check",
      "when": "Before the shop closes",
      "aim": "Every payment recorded today is matched to money actually received. It’s the one check that catches a mistaken or false payment before goods leave.",
      "before": [
        "You have the bank statement or bank app open.",
        "Each till has been closed."
      ],
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Payments"
        ],
        [
          "Takes",
          "10 to 20 minutes"
        ],
        [
          "Needs",
          "The bank statement or bank app"
        ]
      ],
      "slides": [
        {
          "title": "Match every transfer",
          "points": [
            "Go to **Payments › All Payments** and pick your shop in the location filter.",
            "With the bank statement open, find each of today’s bank transfers on it: same amount, same account (shown under the method), same reference.",
            "Anything you can’t match: **View** it, check the evidence, and ask who recorded it."
          ],
          "picture": {
            "on": "web",
            "alt": "Today’s payments at one shop, with a bank transfer to match to the statement",
            "path": "/sales/payments-received",
            "body": [
              {
                "is": "head",
                "title": "Payments",
                "buttons": [
                  {
                    "text": "Lekki Store ▾",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "chips",
                "items": [
                  "All Payments",
                  "Pending Bank Transfers"
                ],
                "on": "All Payments"
              },
              {
                "is": "table",
                "cols": [
                  "Date",
                  "Method",
                  "Amount",
                  ""
                ],
                "rows": [
                  [
                    "9 Dec",
                    {
                      "text": "Bank transfer",
                      "small": "Main account",
                      "mark": 2
                    },
                    "₦245,000",
                    {
                      "text": "View",
                      "mark": 3
                    }
                  ],
                  [
                    "9 Dec",
                    {
                      "text": "Card (POS machine)",
                      "small": "Shop POS account"
                    },
                    "₦32,500",
                    "View"
                  ],
                  [
                    "9 Dec",
                    {
                      "text": "Cash"
                    },
                    "₦18,000",
                    "View"
                  ]
                ],
                "widths": [
                  0.7,
                  1.7,
                  1,
                  0.6
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Payments"
            }
          }
        },
        {
          "title": "Check the till close",
          "points": [
            "Each till was closed the right way (Till T-08): cash matches the cash payments, and card matches the POS machine report.",
            "**Sign** the close sheet.",
            "Chase any difference **today**, not next week."
          ],
          "picture": {
            "on": "paper",
            "alt": "A close sheet that matches on card and is ₦500 short on cash, waiting for the lead to sign",
            "body": [
              {
                "is": "head",
                "title": "Close sheet · Lekki Store"
              },
              {
                "is": "table",
                "cols": [
                  "Method",
                  "SalesCenta",
                  "Counted",
                  "Difference"
                ],
                "rows": [
                  [
                    {
                      "text": "Cash, after the float",
                      "mark": 1
                    },
                    "₦18,000",
                    "₦17,500",
                    {
                      "text": "−₦500",
                      "red": true,
                      "mark": 3
                    }
                  ],
                  [
                    "Card, POS report",
                    "₦32,500",
                    "₦32,500",
                    "0"
                  ]
                ],
                "widths": [
                  1.6,
                  1,
                  1,
                  0.9
                ]
              },
              {
                "is": "fields",
                "across": 2,
                "items": [
                  {
                    "label": "Cashier",
                    "value": "Ada O."
                  },
                  {
                    "label": "Sales Lead",
                    "value": "Tolu B.",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Online transfers",
          "points": [
            "Open **Pending Bank Transfers**: customers who paid by transfer at the online checkout and sent proof.",
            "Check each one on the bank statement.",
            "Then click **Review on order**."
          ],
          "picture": {
            "on": "web",
            "alt": "Pending bank transfers from the online store, each with a Review on order link",
            "path": "/sales/payments-received",
            "body": [
              {
                "is": "head",
                "title": "Payments"
              },
              {
                "is": "chips",
                "items": [
                  "All Payments",
                  "Pending Bank Transfers"
                ],
                "on": "Pending Bank Transfers",
                "mark": 1
              },
              {
                "is": "table",
                "cols": [
                  "Order",
                  "Amount",
                  "Reference",
                  "Action"
                ],
                "rows": [
                  [
                    "ORD-000226",
                    "₦54,000",
                    {
                      "text": "TRF26120901",
                      "mark": 2
                    },
                    {
                      "text": "Review on order",
                      "mark": 3
                    }
                  ],
                  [
                    "ORD-000228",
                    "₦19,500",
                    "TRF26120917",
                    "Review on order"
                  ]
                ],
                "widths": [
                  1,
                  0.8,
                  1.2,
                  1.2
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Payments"
            }
          }
        }
      ],
      "never": [
        "Sign off a day with a payment you couldn’t match.",
        "Fix a wrong payment by recording another one."
      ],
      "trouble": [
        [
          "A payment is recorded but the money isn’t in",
          "Tell the recorder and your manager the same day. Hold dispatch of that order."
        ],
        [
          "Money is in but no payment is recorded",
          "Find the order by amount or reference and record it."
        ]
      ],
      "rules": [
        "Unmatched payments go to {goes_to|Who unmatched payments go to|Finance} the same day. The day is signed off by {signed_by|Who signs off the day|Sales Lead}."
      ],
      "questions": [
        {
          "ask": "A ₦245,000 transfer is recorded but isn’t on the statement. What do you do first?",
          "options": [
            "Hold the order’s dispatch and ask who recorded it",
            "Sign off the day and check tomorrow",
            "Record a second payment of ₦0"
          ],
          "why": "If the money never came, the goods must not leave.",
          "hint": "What could leave the building before you find out?"
        },
        {
          "ask": "What must match for each transfer?",
          "options": [
            "Amount, account and reference",
            "The amount only",
            "The customer’s name only"
          ],
          "why": "Two customers can pay the same amount on the same day.",
          "hint": "Could two transfers today be for the same amount?"
        }
      ]
    },
    {
      "code": "L-03",
      "title": "Request stock for your shop",
      "when": "Your shop is running low",
      "aim": "A shop that is running low asks for stock through SalesCenta, so the warehouse sees it, sends it, and both counts stay right.",
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Transfers › Request stock"
        ],
        [
          "Transfer starts as",
          "Requested"
        ],
        [
          "Then",
          "Inventory Manager accepts and sends"
        ]
      ],
      "flow": {
        "stages": [
          "Requested",
          "Accepted",
          "In transit",
          "Received"
        ],
        "to": "Requested"
      },
      "slides": [
        {
          "title": "Ask for the stock",
          "points": [
            "**From**: the location that has it. **To** is your shop.",
            "**Notes**: why and by when, with the order number if it is for one.",
            "**Add item** for each product, and the quantity you need.",
            "Click **Send request**."
          ],
          "picture": {
            "on": "web",
            "alt": "The Request stock page, asking the warehouse for pillows and towels",
            "path": "/inventory/transfers/request",
            "body": [
              {
                "is": "head",
                "title": "Request stock",
                "back": "Back to transfers"
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "From",
                        "value": "Warehouse",
                        "mark": 1
                      },
                      {
                        "label": "To",
                        "value": "Lekki Store",
                        "mark": 1
                      }
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Notes",
                        "value": "For Saturday’s hotel order, ORD-000214",
                        "mark": 2
                      }
                    ]
                  },
                  {
                    "is": "table",
                    "cols": [
                      "Item",
                      "Quantity"
                    ],
                    "rows": [
                      [
                        "Hotel Pillow – Standard",
                        {
                          "text": "24",
                          "mark": 3
                        }
                      ],
                      [
                        "Bath Towel – White",
                        "60"
                      ]
                    ],
                    "widths": [
                      2,
                      0.7
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Cancel"
                      },
                      {
                        "text": "Send request",
                        "main": true,
                        "mark": 4
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Transfers"
            }
          }
        },
        {
          "title": "Follow it",
          "points": [
            "It shows under **Transfers › Requests** until the other side accepts it.",
            "It says **In transit** once it is sent. When it arrives, receive it the same day (L-04).",
            "**Declined?** The note says why. Agree what to do with the Inventory Manager."
          ],
          "picture": {
            "on": "web",
            "alt": "The Transfers list with a request waiting, one in transit and one declined",
            "path": "/inventory/transfers",
            "body": [
              {
                "is": "head",
                "title": "Transfers",
                "buttons": [
                  {
                    "text": "Request stock"
                  },
                  {
                    "text": "Create transfer",
                    "main": true
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "All",
                  "Requests",
                  "Incoming",
                  "Outgoing",
                  "In transit"
                ],
                "on": "Requests",
                "mark": 1
              },
              {
                "is": "table",
                "cols": [
                  "Transfer",
                  "From",
                  "To",
                  "Status"
                ],
                "rows": [
                  [
                    "TRF-0061",
                    "Warehouse",
                    "Lekki Store",
                    {
                      "tag": {
                        "text": "Requested",
                        "tone": "amber"
                      }
                    }
                  ],
                  [
                    "TRF-0058",
                    "Warehouse",
                    "Lekki Store",
                    {
                      "tag": {
                        "text": "In transit",
                        "tone": "blue",
                        "mark": 2
                      }
                    }
                  ],
                  [
                    "TRF-0055",
                    "Abuja Store",
                    "Lekki Store",
                    {
                      "tag": {
                        "text": "Declined",
                        "tone": "red",
                        "mark": 3
                      }
                    }
                  ]
                ],
                "widths": [
                  1,
                  1,
                  1,
                  1
                ]
              },
              {
                "is": "note",
                "text": "Declined: needed for Abuja’s own orders this week.",
                "tone": "red"
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Transfers"
            }
          }
        }
      ],
      "never": [
        "Ask for more than the shop can sell or store.",
        "Move stock by hand without a transfer. The counts at both places go wrong."
      ],
      "trouble": [
        [
          "It’s urgent",
          "Send the request, then call the Inventory Manager. The request is still the record."
        ],
        [
          "You asked for the wrong item or quantity",
          "Ask the Inventory Manager to decline it, then send a new one."
        ]
      ],
      "rules": [
        "Requests sent before {cut_off|Cut-off time|12 noon} go out the same day. Minimum stock for this shop is set by {set_by|Who sets minimum stock|Inventory Manager}."
      ],
      "questions": [
        {
          "ask": "You need ten pillows this afternoon. What do you do?",
          "options": [
            "Send the request, then call the Inventory Manager",
            "Only call, it’s faster",
            "Drive over and take them"
          ],
          "why": "The call makes it fast. The request keeps both counts right.",
          "hint": "What keeps the stock count right at both places?"
        },
        {
          "ask": "Your request was declined. Where do you find out why?",
          "options": [
            "In the note on the request",
            "On the close sheet",
            "In Analytics"
          ],
          "why": "Then agree what to do with the Inventory Manager.",
          "hint": "The other side writes something when they decline."
        }
      ]
    },
    {
      "code": "L-04",
      "title": "Receive a transfer at your shop",
      "when": "Stock arrives from another location",
      "aim": "Stock sent to your shop only counts as yours once it is received. Count it, and record exactly what arrived and what was damaged.",
      "before": [
        "The delivery is in your shop.",
        "You have counted it against the transfer, item by item."
      ],
      "facts": [
        [
          "Who",
          "Sales Lead, Inventory Manager"
        ],
        [
          "Where",
          "Transfers › Incoming"
        ],
        [
          "Transfer ends as",
          "Completed"
        ],
        [
          "Takes",
          "As long as the count"
        ]
      ],
      "flow": {
        "stages": [
          "Requested",
          "Accepted",
          "In transit",
          "Received"
        ],
        "to": "Received"
      },
      "beforeNote": {
        "title": "Count it, don’t copy it",
        "text": "Record what is in front of you, not what the transfer says. That’s how missing stock is found."
      },
      "slides": [
        {
          "title": "Open the transfer",
          "points": [
            "Go to **Transfers** and open the **Incoming** tab.",
            "Open the transfer that has arrived.",
            "Click **Receive**."
          ],
          "picture": {
            "on": "web",
            "alt": "The Incoming tab with one transfer in transit and its Receive button",
            "path": "/inventory/transfers",
            "body": [
              {
                "is": "head",
                "title": "Transfers",
                "buttons": [
                  {
                    "text": "Request stock"
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "All",
                  "Requests",
                  "Incoming",
                  "Outgoing",
                  "In transit"
                ],
                "on": "Incoming",
                "mark": 1
              },
              {
                "is": "table",
                "cols": [
                  "Transfer",
                  "From",
                  "To",
                  "Status"
                ],
                "rows": [
                  [
                    {
                      "text": "TRF-0058",
                      "mark": 2
                    },
                    "Warehouse",
                    "Lekki Store",
                    {
                      "tag": {
                        "text": "In transit",
                        "tone": "blue"
                      }
                    }
                  ]
                ],
                "widths": [
                  1,
                  1,
                  1,
                  1
                ]
              },
              {
                "is": "card",
                "title": "TRF-0058",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Hotel Pillow – Standard",
                        "value": "24 sent"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "60 sent"
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Receive",
                        "main": true,
                        "mark": 3
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Transfers"
            }
          }
        },
        {
          "title": "Record what arrived",
          "points": [
            "Enter what arrived **in good condition**.",
            "Enter anything **damaged** separately.",
            "Add a note for anything short or damaged.",
            "Click **Record receipt**. Good stock is added to your shop at once."
          ],
          "tip": "Short or damaged? The Inventory Manager settles the difference: written off, or sent back. You don’t have to.",
          "picture": {
            "on": "web",
            "alt": "The Receive transfer page: 24 sent, 23 received and 1 damaged",
            "path": "/inventory/transfers",
            "body": [
              {
                "is": "head",
                "title": "Receive transfer",
                "back": "Back to transfer",
                "tag": {
                  "text": "In transit",
                  "tone": "blue"
                }
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "facts",
                    "across": 2,
                    "items": [
                      {
                        "label": "From",
                        "value": "Warehouse"
                      },
                      {
                        "label": "To",
                        "value": "Lekki Store"
                      }
                    ]
                  },
                  {
                    "is": "table",
                    "cols": [
                      "Item",
                      "Sent",
                      "Received",
                      "Damaged"
                    ],
                    "rows": [
                      [
                        "Hotel Pillow – Standard",
                        "24",
                        {
                          "text": "23",
                          "mark": 1
                        },
                        {
                          "text": "1",
                          "mark": 2
                        }
                      ],
                      [
                        "Bath Towel – White",
                        "60",
                        "60",
                        "0"
                      ]
                    ],
                    "widths": [
                      1.8,
                      0.6,
                      0.9,
                      0.9
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Note",
                        "value": "One pillow torn in transit, photo sent",
                        "mark": 3
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Record receipt",
                        "main": true,
                        "mark": 4
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Transfers"
            }
          }
        }
      ],
      "never": [
        "Record what the transfer says instead of what you counted.",
        "Sell the stock before you have recorded the receipt.",
        "Count damaged items as received."
      ],
      "trouble": [
        [
          "More arrived than was sent",
          "Record what was sent and tell the Inventory Manager."
        ],
        [
          "An item isn’t on the transfer",
          "Don’t sell it. Tell the Inventory Manager; it needs its own transfer."
        ]
      ],
      "questions": [
        {
          "ask": "The transfer says 24 pillows. You count 23, plus one torn. What do you enter?",
          "options": [
            "23 received, 1 damaged",
            "24 received",
            "24 received, with a note"
          ],
          "why": "Your count is the record, and damaged items never go on sale.",
          "hint": "How many can you actually sell?"
        },
        {
          "ask": "Who settles a shortfall?",
          "options": [
            "The Inventory Manager",
            "You do",
            "The driver"
          ],
          "why": "They write it off or send it back. You record what arrived.",
          "hint": "Your part ends when you record the receipt."
        }
      ]
    },
    {
      "code": "L-05",
      "title": "Choose where an order ships from",
      "when": "The stock is at another location",
      "aim": "Each order ships from one location. Pick the one that has everything, before the order is sent.",
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Orders › the order › Fulfils from"
        ],
        [
          "Before",
          "Request Dispatch"
        ],
        [
          "Checked by",
          "Inventory Manager"
        ]
      ],
      "slides": [
        {
          "title": "Check where the stock is",
          "points": [
            "Go to **Inventory** and search the product.",
            "Look at the stock at **each location**.",
            "Pick the location that has all of it, nearest to the customer."
          ],
          "picture": {
            "on": "web",
            "alt": "One product’s stock at three locations, with enough only at the warehouse",
            "path": "/inventory",
            "body": [
              {
                "is": "head",
                "title": "Inventory"
              },
              {
                "is": "search",
                "text": "Hotel Pillow",
                "mark": 1
              },
              {
                "is": "table",
                "cols": [
                  "Location",
                  "In Stock",
                  "Committed",
                  "On hand"
                ],
                "rows": [
                  [
                    "Lekki Store",
                    {
                      "text": "3",
                      "red": true,
                      "mark": 2
                    },
                    "0",
                    "3"
                  ],
                  [
                    "Abuja Store",
                    "6",
                    "2",
                    "8"
                  ],
                  [
                    "Warehouse",
                    {
                      "text": "36",
                      "mark": 3
                    },
                    "4",
                    "40"
                  ]
                ],
                "widths": [
                  1.4,
                  1,
                  1,
                  1
                ]
              },
              {
                "is": "note",
                "text": "The order needs 8. Only the warehouse has them all.",
                "tone": "blue"
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Inventory"
            }
          }
        },
        {
          "title": "Change it on the order",
          "points": [
            "On the order, click the pencil beside **Fulfils from**.",
            "Choose the **New location**.",
            "Click **Save**. Holds and stock checks now use that location."
          ],
          "tip": "Online orders pick their location for you, from the customer’s state. Change it only when that location is short.",
          "picture": {
            "on": "web",
            "alt": "An order with the Edit Fulfillment Location window open",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000214",
                "tag": {
                  "text": "Draft",
                  "tone": "grey"
                },
                "buttons": [
                  {
                    "text": "Edit order ▾"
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
                        "label": "Delivery",
                        "value": "Delivery · Lagos",
                        "edit": true
                      },
                      {
                        "label": "Fulfils from",
                        "value": "Lekki Store",
                        "mark": 1,
                        "edit": true
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "dialog",
                "title": "Edit Fulfillment Location",
                "body": [
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "New location",
                        "value": "Warehouse",
                        "mark": 2
                      }
                    ]
                  }
                ],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Save",
                    "main": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "When no single place has it all",
          "points": [
            "Request the missing items to **one location** first (L-03).",
            "Send the order once they have arrived."
          ],
          "picture": {
            "on": "web",
            "alt": "A stock request that brings two missing pillows to the warehouse",
            "path": "/inventory/transfers/request",
            "body": [
              {
                "is": "head",
                "title": "Request stock",
                "back": "Back to transfers"
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "From",
                        "value": "Abuja Store"
                      },
                      {
                        "label": "To",
                        "value": "Warehouse",
                        "mark": 1
                      }
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Notes",
                        "value": "To complete ORD-000214 at the warehouse"
                      }
                    ]
                  },
                  {
                    "is": "table",
                    "cols": [
                      "Item",
                      "Quantity"
                    ],
                    "rows": [
                      [
                        "Hotel Pillow – Standard",
                        "6"
                      ]
                    ],
                    "widths": [
                      2,
                      0.7
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Send request",
                        "main": true
                      }
                    ]
                  }
                ]
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "ORD-000214",
                        "value": "Send when they arrive",
                        "mark": 2
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Transfers"
            }
          }
        },
        {
          "title": "Once it has been sent",
          "points": [
            "An **Awaiting dispatch** order can’t change location.",
            "Cancel the dispatch request first (L-06), change **Fulfils from**, then send it again."
          ],
          "picture": {
            "on": "web",
            "alt": "An order awaiting dispatch, with Cancel Dispatch Request",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000214",
                "tag": {
                  "text": "Awaiting dispatch",
                  "tone": "blue",
                  "mark": 1
                },
                "buttons": [
                  {
                    "text": "Cancel Dispatch Request",
                    "mark": 2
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
                        "label": "Delivery",
                        "value": "Delivery · Lagos"
                      },
                      {
                        "label": "Fulfils from",
                        "value": "Lekki Store"
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "The warehouse has been told to pack this order.",
                "tone": "blue"
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        }
      ],
      "never": [
        "Send an order from a location you haven’t checked.",
        "Change the location after the warehouse has started packing."
      ],
      "trouble": [
        [
          "Stock shows but can’t be found",
          "Tell the Inventory Manager. The count may need correcting."
        ],
        [
          "No location has enough",
          "Tell the customer a date, and request or order the stock."
        ]
      ],
      "questions": [
        {
          "ask": "The warehouse has 6 of 10 pillows and your shop has 4. What do you do?",
          "options": [
            "Move them to one location first, then send the order",
            "Send the order from both",
            "Send 6 and close the order"
          ],
          "why": "Each order ships from one location.",
          "hint": "How many locations can one order ship from?"
        },
        {
          "ask": "The order is awaiting dispatch and needs a new location. What first?",
          "options": [
            "Cancel the dispatch request",
            "Change Fulfils from",
            "Make a second order"
          ],
          "why": "The warehouse may already be packing. Cancelling tells them to stop.",
          "hint": "Someone may already be packing it."
        }
      ]
    },
    {
      "code": "L-06",
      "title": "Cancel an order or a dispatch request",
      "when": "A sale is off, or must change after sending",
      "aim": "Cancelling stops an order and frees its stock. On a paid order it marks the order refunded, and the money still has to be sent back by bank.",
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Orders › the order"
        ],
        [
          "Order ends as",
          "Cancelled or Refunded"
        ],
        [
          "Needs",
          "A reason, written down"
        ]
      ],
      "slides": [
        {
          "title": "Cancel a dispatch request",
          "points": [
            "For an order **Awaiting dispatch** that must change, click **Cancel Dispatch Request**.",
            "Click **Yes, cancel dispatch**. It goes back to Paid or Lay-buy.",
            "**Tell the warehouse**, so they stop packing."
          ],
          "picture": {
            "on": "web",
            "alt": "The window that confirms cancelling a dispatch request",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000214",
                "tag": {
                  "text": "Awaiting dispatch",
                  "tone": "blue"
                },
                "buttons": [
                  {
                    "text": "Cancel Dispatch Request",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Hotel Pillow – Standard",
                        "value": "4 × ₦39,000"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "12 × ₦7,000"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "dialog",
                "title": "Cancel dispatch request?",
                "text": "The order goes back to how it was before it was sent.",
                "body": [
                  {
                    "is": "note",
                    "text": "Then call the warehouse: “Stop packing ORD-000214.”",
                    "tone": "amber",
                    "mark": 3
                  }
                ],
                "buttons": [
                  {
                    "text": "Back"
                  },
                  {
                    "text": "Yes, cancel dispatch",
                    "main": true,
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Cancel the order",
          "points": [
            "Click **More actions**, then **Cancel Order**, or **Cancel & Refund** if it is paid.",
            "Confirm. A paid order is marked refunded. Pay the customer back **outside SalesCenta**, and keep the bank reference."
          ],
          "careful": "Cancelling releases held stock and stops the order. It does not send money back. That is always a separate bank payment.",
          "picture": {
            "on": "web",
            "alt": "The confirmation for cancelling and refunding a paid order",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000214",
                "tag": {
                  "text": "Paid",
                  "tone": "green"
                },
                "buttons": [
                  {
                    "text": "Request Dispatch"
                  },
                  {
                    "text": "More actions ▾",
                    "mark": 1
                  }
                ]
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Total",
                        "value": "₦245,000"
                      },
                      {
                        "text": "Paid",
                        "value": "₦245,000"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "dialog",
                "title": "Cancel & process refund?",
                "text": "This order has already been paid. Cancelling it will mark it as refunded — you’ll need to return the money to the customer manually outside the system.",
                "body": [],
                "buttons": [
                  {
                    "text": "Back"
                  },
                  {
                    "text": "Yes, cancel & mark as refunded",
                    "main": true,
                    "mark": 2
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Unpaid Drafts",
          "points": [
            "Drafts the customer has dropped: **Cancel Order**. Cancelled orders stay in the history.",
            "**Delete Order** only if nothing was ever agreed. Delete only true mistakes."
          ],
          "picture": {
            "on": "web",
            "alt": "Two old drafts: one to cancel and one to delete",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Orders"
              },
              {
                "is": "tabs",
                "items": [
                  "All",
                  "Draft",
                  "Paid",
                  "Fulfilled",
                  "Cancelled"
                ],
                "on": "Draft"
              },
              {
                "is": "table",
                "cols": [
                  "Order",
                  "Why it’s open",
                  "Do this"
                ],
                "rows": [
                  [
                    "ORD-000187",
                    "Customer changed their mind",
                    {
                      "text": "Cancel Order",
                      "mark": 1
                    }
                  ],
                  [
                    "ORD-000190",
                    "Made twice by mistake",
                    {
                      "text": "Delete Order",
                      "red": true,
                      "mark": 2
                    }
                  ]
                ],
                "widths": [
                  1,
                  1.6,
                  1
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        },
        {
          "title": "Write down why",
          "points": [
            "Note the reason in the team’s record or the customer’s notes.",
            "Refunds: record the **bank reference** where your company keeps them."
          ],
          "picture": {
            "on": "paper",
            "alt": "A cancellation record with the reason and the bank reference of the refund",
            "body": [
              {
                "is": "head",
                "title": "Cancelled orders · December"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Order",
                    "value": "ORD-000214"
                  },
                  {
                    "label": "Customer",
                    "value": "Harbour View Suites"
                  },
                  {
                    "label": "Why",
                    "value": "Event moved to March",
                    "mark": 1
                  },
                  {
                    "label": "Refunded",
                    "value": "₦245,000 on 10 Dec"
                  },
                  {
                    "label": "Bank reference",
                    "value": "TRF2612100007",
                    "mark": 2
                  }
                ]
              }
            ]
          }
        }
      ],
      "rules": [
        "Cancelling a paid order needs approval from {approver|Who approves it|Shop manager}.",
        "Refunds are paid by {paid_by|Who pays refunds|Finance} within {pay_days|Days to pay a refund|3} days."
      ],
      "questions": [
        {
          "ask": "You cancel and refund a paid order. What’s left to do?",
          "options": [
            "Pay the customer by bank and keep the reference",
            "Nothing, the money goes back by itself",
            "Delete the order"
          ],
          "why": "SalesCenta marks it refunded. The payment is always separate.",
          "hint": "Has any money moved yet?"
        },
        {
          "ask": "A customer changed their mind about an unpaid Draft. Cancel or delete?",
          "options": [
            "Cancel, so it stays in the history",
            "Delete, it was never paid",
            "Leave it in Draft"
          ],
          "why": "Delete is only for true mistakes. A lost sale is worth keeping a record of.",
          "hint": "Which one leaves a record?"
        }
      ]
    },
    {
      "code": "L-07",
      "title": "Approve exceptions",
      "when": "Staff ask for a price, discount, lay-buy, refund or return",
      "aim": "Exceptions follow limits your company sets. The lead approves within them, and the order shows who did it.",
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Orders › the order"
        ],
        [
          "Applies to",
          "Prices, discounts, lay-buy, refunds, returns"
        ],
        [
          "Record",
          "The order’s Audit card"
        ]
      ],
      "slides": [
        {
          "title": "Do it yourself",
          "points": [
            "When staff ask for an exception, check it against your company’s limits.",
            "If you approve, **make the change yourself** on the order: the discount, the price, Convert to Lay-buy, the return or the refund.",
            "The order’s **Audit** card then shows your name beside it. That is the approval record."
          ],
          "tip": "SalesCenta doesn’t stop Sales from making these changes. Doing approved exceptions yourself is what makes them visible.",
          "picture": {
            "on": "web",
            "alt": "An order’s Audit card, showing the lead’s name beside the discount and the lay-buy",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000214",
                "tag": {
                  "text": "Lay-buy",
                  "tone": "amber"
                },
                "buttons": [
                  {
                    "text": "Edit order ▾",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "card",
                "title": "Audit",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Converted to lay-buy",
                        "value": "9 Dec, 14:02",
                        "small": "by Tolu (Sales Lead)",
                        "mark": 3
                      },
                      {
                        "text": "Discount applied: 10%",
                        "value": "9 Dec, 13:58",
                        "small": "by Tolu (Sales Lead)",
                        "mark": 3
                      },
                      {
                        "text": "Item added: Hotel Pillow × 4",
                        "value": "9 Dec, 13:40",
                        "small": "by Ada (Sales)"
                      },
                      {
                        "text": "Order created",
                        "value": "9 Dec, 13:38",
                        "small": "by Ada (Sales)"
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        },
        {
          "title": "Check the week",
          "points": [
            "Once a week, look at orders with discounts, lay-buy, refunds and cancellations.",
            "Open the **Audit** card on any you didn’t approve.",
            "Talk to the person that week. Tell your manager if it was over a limit."
          ],
          "careful": "Never approve by message and let someone else make the change, or approve your own sale above your limit.",
          "picture": {
            "on": "paper",
            "alt": "A weekly list of exceptions with who made each one",
            "body": [
              {
                "is": "head",
                "title": "Exceptions this week"
              },
              {
                "is": "table",
                "cols": [
                  "Order",
                  "What changed",
                  "Made by",
                  "OK?"
                ],
                "rows": [
                  [
                    "ORD-000214",
                    {
                      "text": "10% discount",
                      "mark": 1
                    },
                    "Tolu",
                    "✓"
                  ],
                  [
                    "ORD-000219",
                    "Lay-buy, ₦180,000",
                    "Tolu",
                    "✓"
                  ],
                  [
                    "ORD-000223",
                    "20% discount",
                    {
                      "text": "Femi",
                      "mark": 2
                    },
                    {
                      "text": "Talk to Femi",
                      "red": true,
                      "mark": 3
                    }
                  ]
                ],
                "widths": [
                  1,
                  1.3,
                  0.8,
                  1
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Approve by message and let someone else make the change.",
        "Approve your own sale above your limit."
      ],
      "rules": [
        "Discounts: Sales up to {discount_sales|Discount: Sales up to|5%}, lead up to {discount_lead|Discount: lead up to|15%}, above that {discount_above|Discount: above that|Shop manager}.",
        "Price changes: Sales up to {price_sales|Price change: Sales up to|5%}, lead up to {price_lead|Price change: lead up to|10%}, above that {price_above|Price change: above that|Shop manager}.",
        "Lay-buy balance: Sales up to {laybuy_sales|Lay-buy: Sales up to|None}, lead up to {laybuy_lead|Lay-buy: lead up to|₦200,000}, above that {laybuy_above|Lay-buy: above that|Shop manager}.",
        "Refunds: Sales up to {refund_sales|Refund: Sales up to|None}, lead up to {refund_lead|Refund: lead up to|₦100,000}, above that {refund_above|Refund: above that|Finance}.",
        "Returns after {return_days|Late return: after how many days|7} days: Sales {return_sales|Late return: Sales|No}, lead up to {return_lead|Late return: lead up to|14 days}, above that {return_above|Late return: above that|Shop manager}."
      ],
      "questions": [
        {
          "ask": "You approve a 10% discount for Ada’s customer. Who makes the change?",
          "options": [
            "You do, on the order",
            "Ada does, after your message",
            "Either, it makes no difference"
          ],
          "why": "The Audit card shows who made the change. Your name there is the approval.",
          "hint": "Whose name should the Audit card show?"
        },
        {
          "ask": "Does SalesCenta stop Sales from giving a large discount?",
          "options": [
            "No, so you check the Audit card every week",
            "Yes, it asks for your password",
            "Yes, above 10%"
          ],
          "why": "The limits are your company’s rule, and the weekly check is how it holds.",
          "hint": "Why is there a weekly check?"
        }
      ]
    },
    {
      "code": "L-08",
      "title": "Run the team’s follow-ups",
      "when": "Daily glance, weekly review",
      "aim": "The lead sees every deal in the team. A daily look at what is late and a weekly walk through the pipeline keep every lead moving.",
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Sales CRM › Follow-ups and Pipeline"
        ],
        [
          "Rhythm",
          "Daily glance, weekly review"
        ],
        [
          "Goal",
          "No deal without a next step"
        ]
      ],
      "slides": [
        {
          "title": "Daily glance",
          "points": [
            "Open **Sales CRM › Follow-ups** and choose **Everyone’s follow-ups**.",
            "**Due**: what the team must do today.",
            "Anything late: ask the owner today, or take it over."
          ],
          "picture": {
            "on": "web",
            "alt": "Everyone’s follow-ups on the Due tab, with one five days late",
            "path": "/crm",
            "body": [
              {
                "is": "head",
                "title": "Follow-ups",
                "buttons": [
                  {
                    "text": "New deal"
                  }
                ]
              },
              {
                "is": "chips",
                "items": [
                  "My follow-ups",
                  "Everyone’s follow-ups"
                ],
                "on": "Everyone’s follow-ups",
                "mark": 1
              },
              {
                "is": "tabs",
                "items": [
                  "Due",
                  "Upcoming",
                  "Done"
                ],
                "on": "Due",
                "mark": 2
              },
              {
                "is": "table",
                "cols": [
                  "Deal",
                  "Owner",
                  "Due"
                ],
                "rows": [
                  [
                    "Harbour View – 40 pillows",
                    "Ada",
                    "Today"
                  ],
                  [
                    "Ikoyi Clinic – linens",
                    "Femi",
                    {
                      "text": "5 days late",
                      "red": true,
                      "mark": 3
                    }
                  ],
                  [
                    "Lekki Spa – towels",
                    "Tolu",
                    "Today"
                  ]
                ],
                "widths": [
                  1.8,
                  0.8,
                  1
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Sales CRM"
            }
          }
        },
        {
          "title": "Weekly review",
          "points": [
            "Open **Pipeline**. Walk each stage with the team, biggest deals first.",
            "Every open deal has a **next follow-up date** and a realistic stage.",
            "No activity for weeks? Mark it lost with the reason, or set a real next step.",
            "Check won deals have their order in, and lost deals say why."
          ],
          "picture": {
            "on": "web",
            "alt": "The pipeline by stage, with one deal that has no next step",
            "path": "/crm",
            "body": [
              {
                "is": "head",
                "title": "Pipeline",
                "buttons": [
                  {
                    "text": "New deal"
                  }
                ]
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "New · 2",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Lekki Spa",
                            "value": "₦310,000",
                            "small": "Next: Friday"
                          },
                          {
                            "text": "VI Hotel",
                            "value": "₦2,100,000",
                            "small": "Next: today",
                            "mark": 1
                          }
                        ]
                      }
                    ]
                  },
                  {
                    "is": "card",
                    "title": "Won · 1",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Harbour View",
                            "value": "₦1,440,000",
                            "small": "Order ORD-000214",
                            "mark": 4
                          }
                        ]
                      }
                    ]
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Quoted · 2",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Ikoyi Clinic",
                            "value": "₦410,000",
                            "small": "Next: 12 Dec",
                            "mark": 2
                          },
                          {
                            "text": "Palm Court",
                            "value": "₦95,000",
                            "small": "No next step · 3 weeks",
                            "mark": 3
                          }
                        ]
                      }
                    ]
                  },
                  {
                    "is": "card",
                    "title": "Lost · 1",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Eko Rooms",
                            "value": "₦220,000",
                            "small": "Price"
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Sales CRM"
            }
          }
        }
      ],
      "never": [
        "Let a deal sit with no next step.",
        "Keep big leads in your own head or phone."
      ],
      "trouble": [
        [
          "The owner has left or is away",
          "Take the deal over or give it to someone, and tell the customer who to contact."
        ],
        [
          "The same customer is in two deals",
          "Keep one, and archive the other with a note."
        ]
      ],
      "rules": [
        "Pipeline review is every {review_day|Day of the review|Monday} at {review_time|Time of the review|10:00 am}.",
        "Deals above ₦{deal_size|Deals that get a review|1,000,000} are reviewed by {reviewed_by|Who reviews large deals|Shop manager}."
      ],
      "questions": [
        {
          "ask": "A deal is 35 days late and its owner is on leave. What do you do?",
          "options": [
            "Take it over, or give it to someone else today",
            "Wait until they’re back",
            "Mark it won so it leaves the list"
          ],
          "why": "And tell the customer who to contact now.",
          "hint": "How long has the customer waited already?"
        },
        {
          "ask": "What does every open deal need after the weekly review?",
          "options": [
            "A next follow-up date and a realistic stage",
            "A discount",
            "A new owner"
          ],
          "why": "A deal with no next step is one nobody is working on.",
          "hint": "What tells you someone is working on it?"
        }
      ]
    },
    {
      "code": "L-09",
      "title": "Weekly numbers",
      "when": "Once a week",
      "aim": "Once a week the lead reads the shop’s numbers and turns them into a few actions: stock to move, channels to push, customers to chase.",
      "facts": [
        [
          "Who",
          "Sales Lead"
        ],
        [
          "Where",
          "Analytics"
        ],
        [
          "Rhythm",
          "Weekly"
        ],
        [
          "Shared with",
          "Your manager"
        ]
      ],
      "slides": [
        {
          "title": "Read the week",
          "points": [
            "**Analytics › Sales** for this week: gross sales, orders and average order, each against last week.",
            "**Orders by channel**: which channels grew or fell.",
            "**Products**: what sold, and what isn’t selling. **Customers**: new against returning."
          ],
          "picture": {
            "on": "web",
            "alt": "Analytics for the week: sales, orders and average order, and orders by channel",
            "path": "/analytics",
            "body": [
              {
                "is": "head",
                "title": "Analytics",
                "buttons": [
                  {
                    "text": "This week ▾"
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Sales",
                  "Website",
                  "Products",
                  "Customers"
                ],
                "on": "Sales",
                "mark": 1
              },
              {
                "is": "stats",
                "items": [
                  {
                    "label": "Gross sales",
                    "value": "₦8.42M",
                    "small": "+12% on last week"
                  },
                  {
                    "label": "Orders",
                    "value": "63",
                    "small": "+5"
                  },
                  {
                    "label": "Average order",
                    "value": "₦133,600",
                    "small": "+7%"
                  }
                ]
              },
              {
                "is": "bars",
                "title": "Orders by channel",
                "items": [
                  {
                    "label": "Walk-in",
                    "share": 100,
                    "value": "27"
                  },
                  {
                    "label": "WhatsApp",
                    "share": 74,
                    "value": "20"
                  },
                  {
                    "label": "Quotes",
                    "share": 44,
                    "value": "12"
                  },
                  {
                    "label": "Website",
                    "share": 15,
                    "value": "4"
                  }
                ],
                "mark": 2
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Inventory",
                "Transfers",
                "Customers",
                "Analytics",
                "Sales CRM"
              ],
              "on": "Analytics"
            }
          }
        },
        {
          "title": "Turn it into actions",
          "points": [
            "Write three lines for your manager: what went up, what went down, and what you will do.",
            "Best sellers low in your shop? **Request stock** (L-03). Products not selling? Ask about moving them to a shop where they sell.",
            "Compare with L-02: payments recorded should match what the bank received."
          ],
          "picture": {
            "on": "paper",
            "alt": "A three-line weekly note to the manager",
            "body": [
              {
                "is": "head",
                "title": "Lekki Store · week of 7 December"
              },
              {
                "is": "facts",
                "items": [
                  {
                    "label": "Up",
                    "value": "WhatsApp orders, 20 from 14",
                    "mark": 1
                  },
                  {
                    "label": "Down",
                    "value": "Website, 4 from 9"
                  },
                  {
                    "label": "Next",
                    "value": "Ask for 24 pillows, move 6 diffusers",
                    "mark": 2
                  }
                ]
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Payments match the bank",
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
        "Report figures you haven’t checked against the payment records.",
        "Change prices to chase a number without your manager."
      ],
      "trouble": [
        [
          "A figure looks wrong",
          "Check the date range and store first. Then ask your manager."
        ],
        [
          "A channel drops sharply",
          "Check the orders are being entered with the right channel."
        ]
      ],
      "rules": [
        "The weekly note goes to {goes_to|Who gets the weekly note|Shop manager} by {send_by|Sent by|Monday noon}. Targets this quarter: {targets|Targets this quarter|₦30M gross sales}."
      ],
      "questions": [
        {
          "ask": "WhatsApp orders halved this week. What do you check first?",
          "options": [
            "That orders are entered with the right channel",
            "Whether to close the channel",
            "Whether to cut prices"
          ],
          "why": "WhatsApp orders entered as Walk-in look like a drop that never happened.",
          "hint": "Who chooses the channel on each order?"
        },
        {
          "ask": "What does your manager need from the weekly note?",
          "options": [
            "What went up, what went down and what you’ll do",
            "Every order from the week",
            "Only the good numbers"
          ],
          "why": "Three lines are enough to act on.",
          "hint": "It’s three lines long."
        }
      ]
    }
  ]
}$course$::jsonb, 3, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'salescenta-sales-lead'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'salescenta-sales-lead';

COMMIT;
