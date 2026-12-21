-- Publishes SalesCenta: Sales (salescenta-sales), 13 lessons, as
-- number 1 in the library. Written by `npm run course:sql` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/salescenta-sales.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

INSERT INTO learning_courses (slug, content, position, status)
VALUES ('salescenta-sales', $course${
  "slug": "salescenta-sales",
  "title": "SalesCenta: Sales",
  "category": "Sales",
  "summary": "How sales staff take orders, quotes and payments in SalesCenta, so every sale is recorded once, paid for and sent out correctly.",
  "audience": "Sales and Sales Lead",
  "suggestedRoles": [
    "sales",
    "cashier",
    "shop assistant"
  ],
  "colour": "teal",
  "addedOn": "2026-12-21",
  "sample": "S-06",
  "lessons": [
    {
      "code": "S-01",
      "title": "Your day: opening and closing",
      "when": "Start and end of every shift",
      "aim": "The same checks at the start and end of every shift, so no unpaid order, payment or shopper is forgotten overnight.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Chats, Orders, Sales CRM, Point of Sale"
        ],
        [
          "Takes",
          "10 minutes each end"
        ],
        [
          "Checked by",
          "Sales Lead"
        ]
      ],
      "slides": [
        {
          "title": "Opening",
          "points": [
            "Check the store switcher shows **your store**, then go to **Orders**. Each store has its own orders and chats.",
            "Open the **Draft** tab. These customers have not paid yet, so follow up with anyone waiting.",
            "**Chats**: answer anything under **Needs you** (S-12).",
            "**Sales CRM › Follow-ups › My follow-ups**: do everything under **Due** (S-13).",
            "**Quotes**: send any quote still marked **New** (S-04)."
          ],
          "picture": {
            "on": "web",
            "alt": "The Orders list on its Draft tab, with three unpaid orders",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Orders",
                "buttons": [
                  {
                    "text": "Create Manual Order",
                    "main": true
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "All",
                  "Draft",
                  "On hold",
                  "Paid",
                  "Lay-buy",
                  "Fulfilled"
                ],
                "on": "Draft",
                "mark": 2
              },
              {
                "is": "table",
                "cols": [
                  "Order",
                  "Customer",
                  "Status",
                  "Total"
                ],
                "rows": [
                  [
                    "ORD-000214",
                    "Harbour View Suites",
                    {
                      "tag": {
                        "text": "Draft",
                        "tone": "grey"
                      }
                    },
                    "₦245,000"
                  ],
                  [
                    "ORD-000211",
                    "Amara Eze",
                    {
                      "tag": {
                        "text": "Draft",
                        "tone": "grey"
                      }
                    },
                    "₦68,500"
                  ],
                  [
                    "ORD-000209",
                    "Kelechi Obi",
                    {
                      "tag": {
                        "text": "Draft",
                        "tone": "grey"
                      }
                    },
                    "₦132,000"
                  ]
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Orders",
              "mark": 1
            }
          }
        },
        {
          "title": "During the day",
          "points": [
            "Put every sale into SalesCenta **when it is agreed**. A sale that only lives in WhatsApp is lost stock and lost money.",
            "Check stock before you promise anything. The New order page shows stock at the location you pick.",
            "Record every confirmed payment straight away (S-06). The warehouse can’t send an order until it is **Paid**."
          ],
          "picture": {
            "on": "web",
            "alt": "A new order with the sales channel, the stock left at the warehouse and its Paid status",
            "path": "/sales/orders/new",
            "body": [
              {
                "is": "head",
                "title": "New order",
                "back": "Back to orders"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Items (2)",
                    "body": [
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Hotel Pillow – Standard",
                            "value": "4 × ₦39,000",
                            "small": "Stock at Warehouse: 40",
                            "mark": 2
                          },
                          {
                            "text": "Bath Towel – White",
                            "value": "12 × ₦7,000",
                            "small": "Stock at Warehouse: 120"
                          }
                        ]
                      }
                    ]
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Order details",
                    "body": [
                      {
                        "is": "fields",
                        "across": 1,
                        "items": [
                          {
                            "label": "Sales channel",
                            "value": "WhatsApp",
                            "mark": 1
                          },
                          {
                            "label": "Fulfilment location",
                            "value": "Warehouse"
                          }
                        ]
                      }
                    ]
                  },
                  {
                    "is": "card",
                    "title": "Then",
                    "body": [
                      {
                        "is": "facts",
                        "items": [
                          {
                            "label": "Payment",
                            "value": "Recorded"
                          },
                          {
                            "label": "Order",
                            "value": "Paid",
                            "mark": 3
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Closing",
          "points": [
            "Every payment you confirmed today is recorded, with its reference.",
            "Every order you made has a customer, the right items, a delivery method and a shipping fee.",
            "No sales are left parked at the till (Till T-07).",
            "Chats you took over are answered, handed back to Temi or closed.",
            "Tell your Sales Lead about anything still open: unpaid orders promised for today, returns and complaints."
          ],
          "picture": {
            "on": "paper",
            "alt": "A closing checklist with four lines ticked and one left to do",
            "body": [
              {
                "is": "head",
                "title": "Before you go home"
              },
              {
                "is": "checks",
                "items": [
                  {
                    "text": "Payments recorded",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Orders complete",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Nothing parked at the till",
                    "on": true,
                    "mark": 3
                  },
                  {
                    "text": "Chats answered or handed back",
                    "on": true,
                    "mark": 4
                  },
                  {
                    "text": "Sales Lead told what’s open",
                    "on": false,
                    "mark": 5
                  }
                ]
              },
              {
                "is": "note",
                "text": "Open: ORD-000214, balance promised for tomorrow morning."
              }
            ]
          }
        }
      ],
      "rules": [
        "Shift starts at {shift_start|Shift start time|8:00 am} and the opening check is done by {opening_by|Who does the opening check|Sales Lead}.",
        "Unpaid Draft orders older than {draft_days|Days before a Draft is cancelled|7} days are cancelled by {draft_by|Who cancels old Drafts|Sales Lead}."
      ],
      "questions": [
        {
          "ask": "A customer agrees a sale on WhatsApp. When do you put it into SalesCenta?",
          "options": [
            "As soon as it is agreed",
            "When the money arrives",
            "At the end of the day"
          ],
          "why": "A sale that only lives in WhatsApp is lost stock and lost money.",
          "hint": "Think about what happens to the stock while the sale is only in your phone."
        },
        {
          "ask": "What does the Draft tab in Orders show you?",
          "options": [
            "Orders the customer has not paid for yet",
            "Orders the warehouse is packing",
            "Orders that were cancelled"
          ],
          "why": "Orders entered by staff start as Draft and turn Paid when the invoice is paid in full.",
          "hint": "Look again at where an order sits before the money comes in."
        }
      ]
    },
    {
      "code": "S-02",
      "title": "Find or add a customer",
      "when": "Before any order or quote",
      "aim": "One record per customer, with a phone number and email, so their orders, invoices, store credit and chats all sit in one place.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Customers"
        ],
        [
          "Takes",
          "1 to 2 minutes"
        ],
        [
          "Checked by",
          "Sales Lead, weekly"
        ]
      ],
      "slides": [
        {
          "title": "Search first",
          "points": [
            "Go to **Customers** and search by phone number, then by name.",
            "Found them? Use that record. Check the phone, email and address are still right."
          ],
          "careful": "Two records for one customer split their history, store credit and loyalty. Always search before adding.",
          "picture": {
            "on": "web",
            "alt": "The Customers page, searched by phone number, with one match",
            "path": "/customers",
            "body": [
              {
                "is": "head",
                "title": "Customers",
                "buttons": [
                  {
                    "text": "Import"
                  },
                  {
                    "text": "Add Customer",
                    "main": true
                  }
                ]
              },
              {
                "is": "search",
                "text": "0803 000 0000",
                "mark": 1
              },
              {
                "is": "table",
                "cols": [
                  "Customer",
                  "Phone",
                  "Orders",
                  "Total spend"
                ],
                "rows": [
                  [
                    {
                      "text": "Harbour View Suites",
                      "small": "ada@harbour.example",
                      "mark": 2
                    },
                    "+234 803 000 0000",
                    "6",
                    "₦1,420,000"
                  ]
                ],
                "widths": [
                  1.75,
                  1.35,
                  0.5,
                  1.05
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Customers"
            }
          }
        },
        {
          "title": "Add a new customer",
          "points": [
            "**Display name**: the name you will search for. For a business, its trading name.",
            "**Contact person**: who you deal with.",
            "**Email** and **Phone**: type the phone with its country code, for example +234.",
            "**Tax ID**: for a business that needs it on its invoice.",
            "Click **Save**. Add their delivery address before their first delivery order."
          ],
          "tip": "Taking an order? You can add a customer from the order itself: type in **Find or add a customer** on the New order page.",
          "picture": {
            "on": "web",
            "alt": "The New customer form, filled in",
            "path": "/customers/new",
            "body": [
              {
                "is": "head",
                "title": "New customer",
                "back": "Back to Customers"
              },
              {
                "is": "card",
                "title": "Customer details",
                "body": [
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Display name",
                        "value": "Harbour View Suites",
                        "mark": 1
                      }
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "Company",
                        "value": "Harbour View Suites Ltd"
                      },
                      {
                        "label": "Contact person",
                        "value": "Ngozi Adeyemi",
                        "mark": 2
                      },
                      {
                        "label": "Email",
                        "value": "ada@harbour.example",
                        "mark": 3
                      },
                      {
                        "label": "Phone",
                        "value": "+234 803 000 0000",
                        "mark": 3
                      }
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Tax ID",
                        "value": "",
                        "mark": 4,
                        "hint": "TIN or VAT number"
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Save",
                        "main": true,
                        "mark": 5
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Customers"
            }
          }
        }
      ],
      "never": [
        "Add a customer without searching first.",
        "Put two people in one record, or one person in two records.",
        "Type a customer’s card or bank details into notes."
      ],
      "trouble": [
        [
          "You found a duplicate",
          "Don’t delete either. Tell your Sales Lead which two records match."
        ],
        [
          "The customer’s details changed",
          "Change them on their record. Old invoices keep the details they were issued with."
        ]
      ],
      "questions": [
        {
          "ask": "You find two records for the same customer. What do you do?",
          "options": [
            "Leave both and tell your Sales Lead which two match",
            "Delete the older one",
            "Add a third with the right details"
          ],
          "why": "Deleting one could lose their orders or store credit. Your Sales Lead sorts it out.",
          "hint": "Each record may hold orders or store credit. What would be lost?"
        },
        {
          "ask": "What do you search by first?",
          "options": [
            "Phone number",
            "Address",
            "Order number"
          ],
          "why": "A phone number is the same however the name is spelled. Try the name next.",
          "hint": "Names get spelled in different ways. What doesn’t?"
        }
      ]
    },
    {
      "code": "S-03",
      "title": "Take a WhatsApp or phone order",
      "when": "A customer orders by message or call",
      "aim": "Every order agreed by message or phone goes into SalesCenta at once, with the right customer, channel and location.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Orders › Create Manual Order"
        ],
        [
          "Order starts as",
          "Draft"
        ],
        [
          "Next",
          "S-05 Issue the invoice"
        ]
      ],
      "flow": {
        "stages": [
          "Draft",
          "Invoice issued",
          "Paid",
          "Fulfilled"
        ],
        "to": "Draft"
      },
      "slides": [
        {
          "title": "Start the order",
          "points": [
            "**Customer**: search in **Find or add a customer**.",
            "**Sales channel**: where the order came from, such as WhatsApp, Instagram or Walk-in.",
            "**Fulfilment location** and **Order type**: where it ships from, and Payment First or Stock First.",
            "**Add products**. The stock shown is at the location you picked. Change a price only if your company rules allow it.",
            "Click **Create order**."
          ],
          "tip": "**Payment First**: the customer pays first, and stock is checked at dispatch. **Stock First**: stock is reserved now and must be there before payment.",
          "picture": {
            "on": "web",
            "alt": "The New order page with a customer, the order details and two products",
            "path": "/sales/orders/new",
            "body": [
              {
                "is": "head",
                "title": "New order",
                "back": "Back to orders"
              },
              {
                "is": "split",
                "left": [
                  {
                    "is": "card",
                    "title": "Items (2)",
                    "body": [
                      {
                        "is": "buttons",
                        "items": [
                          {
                            "text": "Add custom item"
                          },
                          {
                            "text": "Add products",
                            "mark": 4
                          }
                        ]
                      },
                      {
                        "is": "lines",
                        "items": [
                          {
                            "text": "Hotel Pillow – Standard",
                            "value": "4 × ₦39,000",
                            "small": "Stock at Warehouse: 40"
                          },
                          {
                            "text": "Bath Towel – White",
                            "value": "12 × ₦7,000",
                            "small": "Stock at Warehouse: 120"
                          },
                          {
                            "text": "Total",
                            "value": "₦240,000",
                            "strong": true
                          }
                        ]
                      }
                    ]
                  }
                ],
                "right": [
                  {
                    "is": "card",
                    "title": "Customer",
                    "body": [
                      {
                        "is": "fields",
                        "across": 1,
                        "items": [
                          {
                            "label": "Find or add a customer",
                            "value": "Harbour View Suites",
                            "mark": 1
                          }
                        ]
                      }
                    ]
                  },
                  {
                    "is": "card",
                    "title": "Order details",
                    "body": [
                      {
                        "is": "fields",
                        "across": 1,
                        "items": [
                          {
                            "label": "Sales channel",
                            "value": "WhatsApp",
                            "mark": 2
                          },
                          {
                            "label": "Fulfilment location",
                            "value": "Warehouse",
                            "mark": 3
                          },
                          {
                            "label": "Order type",
                            "value": "Payment First",
                            "mark": 3
                          }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Create order",
                    "main": true,
                    "mark": 5
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Finish it on the order page",
          "points": [
            "Click the pencil beside **Delivery** and choose **Delivery**, **Pickup** or **In store**.",
            "For a delivery, add the fee: **Edit order › Shipping**.",
            "Check the total with the customer, then issue the invoice (S-05)."
          ],
          "picture": {
            "on": "web",
            "alt": "The new order, with a pencil beside Delivery and Shipping in the Edit order menu",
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
                    "text": "Edit order ▾",
                    "mark": 2
                  },
                  {
                    "text": "More actions ▾"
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
                        "label": "Channel",
                        "value": "WhatsApp",
                        "edit": true
                      },
                      {
                        "label": "Delivery",
                        "value": "Delivery · Lagos",
                        "mark": 1,
                        "edit": true
                      },
                      {
                        "label": "Fulfils from",
                        "value": "Warehouse",
                        "edit": true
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
                        "text": "Items",
                        "value": "₦240,000"
                      },
                      {
                        "text": "Shipping",
                        "value": "₦5,000"
                      },
                      {
                        "text": "Total",
                        "value": "₦245,000",
                        "strong": true,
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
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        }
      ],
      "never": [
        "Promise stock you haven’t checked at the location the order ships from.",
        "Change a price without your company’s approval."
      ],
      "trouble": [
        [
          "The item is not in the list",
          "Ask your Sales Lead before using Add custom item. Custom items don’t move stock."
        ],
        [
          "There isn’t enough stock",
          "Pick another location, or tell the customer. Ask your Sales Lead about a transfer."
        ]
      ],
      "questions": [
        {
          "ask": "Which stock number does the New order page show?",
          "options": [
            "Stock at the location you picked",
            "Stock in every shop added together",
            "Stock on the website only"
          ],
          "why": "So pick the location first. Change it, and the numbers change too.",
          "hint": "Two shops can hold different amounts of the same item."
        },
        {
          "ask": "The customer wants something that isn’t in the product list. What do you do?",
          "options": [
            "Ask your Sales Lead before adding a custom item",
            "Add a custom item straight away",
            "Use a different product with the same price"
          ],
          "why": "Custom items don’t move stock, so the count goes wrong without anyone noticing.",
          "hint": "What happens to the stock count when you sell it?"
        }
      ]
    },
    {
      "code": "S-04",
      "title": "Make a quote and turn it into an order",
      "when": "A customer wants a price first",
      "aim": "When a customer accepts a quote, the quote becomes the order. Nothing is typed twice, and the price they agreed is the price they pay.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Quotes › New Quote"
        ],
        [
          "Order starts as",
          "Draft"
        ],
        [
          "Next",
          "S-05 Issue the invoice"
        ]
      ],
      "slides": [
        {
          "title": "Make the quote",
          "points": [
            "Go to **Quotes** and click **New Quote**.",
            "Enter the customer’s **Name** and **Email**, and add the products.",
            "**Payment terms**: for example “50% deposit, balance before delivery”.",
            "Click **Create quote**. Add discount, shipping and tax on the quote page."
          ],
          "picture": {
            "on": "web",
            "alt": "The New quote page with the customer, two products and the payment terms",
            "path": "/sales/rfqs/new",
            "body": [
              {
                "is": "head",
                "title": "New quote",
                "back": "Back to quotes"
              },
              {
                "is": "card",
                "title": "Bill to",
                "body": [
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "Name",
                        "value": "Ngozi Adeyemi",
                        "mark": 2
                      },
                      {
                        "label": "Email (optional)",
                        "value": "ada@harbour.example",
                        "mark": 2
                      }
                    ]
                  }
                ]
              },
              {
                "is": "table",
                "cols": [
                  "Item",
                  "Quantity",
                  "Rate",
                  "Amount"
                ],
                "rows": [
                  [
                    "Hotel Pillow – Standard",
                    "40",
                    "₦36,000",
                    "₦1,440,000"
                  ],
                  [
                    "Bath Towel – White",
                    "60",
                    "₦6,500",
                    "₦390,000"
                  ]
                ],
                "widths": [
                  1.8,
                  0.7,
                  0.9,
                  1
                ]
              },
              {
                "is": "fields",
                "across": 1,
                "items": [
                  {
                    "label": "Payment terms",
                    "value": "50% deposit, balance before delivery",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Create quote",
                    "main": true,
                    "mark": 4
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Quotes",
              "mark": 1
            }
          }
        },
        {
          "title": "Send it, then turn it into an order",
          "points": [
            "**Send to customer** emails the PDF and a link. Or use **Download PDF** and send it on WhatsApp.",
            "When the customer accepts, click **Create Order**.",
            "Check the customer, delivery and channel.",
            "Choose the **Fulfillment Model** and the location it ships from.",
            "Click **Create Order**. The order opens as Draft, with every quote line on it."
          ],
          "picture": {
            "on": "web",
            "alt": "A quote with the Create Order from Quote window open",
            "path": "/sales/rfqs",
            "body": [
              {
                "is": "head",
                "title": "Quote QT-000087",
                "tag": {
                  "text": "In progress",
                  "tone": "blue"
                },
                "buttons": [
                  {
                    "text": "Send to customer",
                    "mark": 1
                  },
                  {
                    "text": "Create Order",
                    "main": true,
                    "mark": 2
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
                        "value": "40 × ₦36,000"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "60 × ₦6,500"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "dialog",
                "title": "Create Order from Quote",
                "text": "Creates a draft order and adds all quote items.",
                "body": [
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Customer (optional)",
                        "value": "Harbour View Suites",
                        "mark": 3
                      }
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "Delivery",
                        "value": "Delivery",
                        "mark": 3
                      },
                      {
                        "label": "Sales Channel",
                        "value": "WhatsApp",
                        "mark": 3
                      },
                      {
                        "label": "Fulfillment Model",
                        "value": "Payment First",
                        "mark": 4
                      },
                      {
                        "label": "Origin Inventory Location",
                        "value": "Warehouse",
                        "mark": 4
                      }
                    ]
                  }
                ],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Create Order",
                    "main": true,
                    "mark": 5
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Change a sent quote without telling the customer. Use Send again after any change.",
        "Make a second order by hand for a quote. Always use Create Order."
      ],
      "trouble": [
        [
          "The customer wants changes",
          "Edit the quote and send it again, before you create the order."
        ],
        [
          "The quote has expired",
          "Check prices and stock again, then update the quote."
        ]
      ],
      "rules": [
        "Quotes are valid for {valid_days|Days a quote is valid|14} days.",
        "Discounts above {discount|Discount limit in percent|10}% need approval from {discount_by|Who approves discounts|Sales Lead}."
      ],
      "questions": [
        {
          "ask": "The customer accepts your quote. What do you do?",
          "options": [
            "Click Create Order on the quote",
            "Make a new order by hand with the same items",
            "Send the quote again"
          ],
          "why": "The order then has every line and price they agreed, and the quote shows as Converted.",
          "hint": "You don’t need to type anything twice."
        },
        {
          "ask": "You change a quote the customer already has. What next?",
          "options": [
            "Send it again so they have the new one",
            "Nothing, they can see it changed",
            "Create the order before they notice"
          ],
          "why": "They should always be agreeing to the price they can see.",
          "hint": "Which version does the customer have in front of them?"
        }
      ]
    },
    {
      "code": "S-05",
      "title": "Issue the invoice",
      "when": "The order is agreed and needs paying",
      "aim": "Every order is paid against an issued invoice. Issuing fixes its number and the bank account the customer pays into.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Invoices › the invoice"
        ],
        [
          "Order stays",
          "Draft until paid"
        ],
        [
          "Next",
          "S-06 Record a payment"
        ]
      ],
      "flow": {
        "stages": [
          "Draft",
          "Invoice issued",
          "Paid",
          "Fulfilled"
        ],
        "to": "Invoice issued"
      },
      "slides": [
        {
          "title": "Open the order’s invoice",
          "points": [
            "Go to **Invoices** and open the **Draft** tab.",
            "Open the invoice whose **Order#** is your order number.",
            "Check the lines, prices, shipping and customer."
          ],
          "picture": {
            "on": "web",
            "alt": "The Invoices list on its Draft tab, with the order’s invoice ringed",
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
                "on": "Draft",
                "mark": 1
              },
              {
                "is": "table",
                "cols": [
                  "Customer",
                  "Order#",
                  "Status",
                  "Amount"
                ],
                "rows": [
                  [
                    "Harbour View Suites",
                    {
                      "text": "ORD-000214",
                      "mark": 2
                    },
                    {
                      "tag": {
                        "text": "Draft",
                        "tone": "grey"
                      }
                    },
                    {
                      "text": "₦245,000",
                      "mark": 3
                    }
                  ],
                  [
                    "Amara Eze",
                    "ORD-000211",
                    {
                      "tag": {
                        "text": "Draft",
                        "tone": "grey"
                      }
                    },
                    "₦68,500"
                  ],
                  [
                    "Kelechi Obi",
                    "ORD-000209",
                    {
                      "tag": {
                        "text": "Draft",
                        "tone": "grey"
                      }
                    },
                    "₦132,000"
                  ]
                ],
                "widths": [
                  1.5,
                  1.2,
                  0.8,
                  1
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Invoices"
            }
          }
        },
        {
          "title": "Issue it",
          "points": [
            "Wrong due date? Change it and click **Save**.",
            "Click **Issue invoice**.",
            "Pick the bank account the customer should pay into. It prints on the invoice and **can’t be changed after**.",
            "Click **Issue invoice**, then **Download PDF** and send it to the customer."
          ],
          "careful": "Invoices are not emailed by SalesCenta. You send the PDF yourself, on WhatsApp or by email.",
          "picture": {
            "on": "web",
            "alt": "A draft invoice with the Issue invoice panel open and the main account picked",
            "path": "/sales/invoices",
            "body": [
              {
                "is": "head",
                "title": "Invoice INV-000188",
                "tag": {
                  "text": "Draft",
                  "tone": "grey"
                },
                "buttons": [
                  {
                    "text": "Save"
                  },
                  {
                    "text": "Issue invoice",
                    "main": true,
                    "mark": 2
                  }
                ]
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "facts",
                    "across": 2,
                    "items": [
                      {
                        "label": "Order",
                        "value": "ORD-000214"
                      },
                      {
                        "label": "Due",
                        "value": "16 Dec 2026",
                        "mark": 1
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
                        "text": "Hotel Pillow – Standard",
                        "value": "₦156,000"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "₦84,000"
                      },
                      {
                        "text": "Shipping",
                        "value": "₦5,000"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "panel",
                "title": "Issue invoice",
                "text": "Select the bank account to include on this invoice. This cannot be changed after issuing.",
                "body": [
                  {
                    "is": "choices",
                    "items": [
                      {
                        "title": "Main account",
                        "text": "Sample Bank · Ivory Lane Ltd · 0012340417",
                        "on": true,
                        "mark": 3
                      },
                      {
                        "title": "Projects account",
                        "text": "Sample Bank · Ivory Lane Ltd · 0012349920"
                      }
                    ]
                  }
                ],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Issue invoice",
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
        "Issue an invoice before the order is final. Fix the order first.",
        "Pick an account the business doesn’t use for this store."
      ],
      "trouble": [
        [
          "The invoice shows the wrong lines",
          "Don’t issue it. Fix the order. The draft invoice follows the order."
        ],
        [
          "It was issued with a mistake",
          "Tell your Sales Lead. Don’t take payment on a wrong invoice."
        ]
      ],
      "questions": [
        {
          "ask": "You issue an invoice. Who sends it to the customer?",
          "options": [
            "You do, by sending them the PDF",
            "SalesCenta emails it for you",
            "The warehouse sends it with the goods"
          ],
          "why": "Download the PDF and send it on WhatsApp or by email.",
          "hint": "Issuing gives you something. What do you do with it?"
        },
        {
          "ask": "The draft invoice has the wrong items on it. What do you do?",
          "options": [
            "Fix the order, and the draft invoice follows",
            "Issue it and explain to the customer",
            "Delete the order and start again"
          ],
          "why": "The draft invoice always copies the order, so fix it there.",
          "hint": "Where do the lines on a draft invoice come from?"
        }
      ]
    },
    {
      "code": "S-06",
      "title": "Record a bank transfer payment",
      "when": "Money has reached the business account",
      "aim": "Every transfer is recorded once, on the right invoice, with proof. The order then turns Paid and the warehouse can send it.",
      "before": [
        "You have seen the money arrive in the business account.",
        "You have the bank’s transaction reference.",
        "The invoice is issued."
      ],
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Invoices › the invoice"
        ],
        [
          "Order becomes",
          "Paid"
        ],
        [
          "Checked by",
          "Sales Lead, end of day"
        ]
      ],
      "flow": {
        "stages": [
          "Draft",
          "Invoice issued",
          "Paid",
          "Fulfilled"
        ],
        "to": "Paid"
      },
      "beforeNote": {
        "title": "A customer’s screenshot is not proof",
        "text": "Screenshots can be edited. Record a transfer only once it is seen in the business account."
      },
      "slides": [
        {
          "title": "Open the invoice",
          "points": [
            "Go to **Invoices** and open the order’s invoice. Check the **Balance** is what you expect.",
            "Click **Record payment**."
          ],
          "picture": {
            "on": "web",
            "alt": "An issued invoice with a balance of ₦245,000 and the Record payment button",
            "path": "/sales/invoices",
            "body": [
              {
                "is": "head",
                "title": "Invoice INV-000188",
                "back": "Back to invoices",
                "tag": {
                  "text": "Issued",
                  "tone": "blue"
                },
                "buttons": [
                  {
                    "text": "Record payment",
                    "main": true,
                    "mark": 2
                  },
                  {
                    "text": "Download PDF"
                  }
                ]
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "facts",
                    "across": 3,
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
                        "label": "Balance",
                        "value": "₦245,000",
                        "mark": 1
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
                        "text": "Hotel Pillow – Standard",
                        "value": "₦156,000"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "₦84,000"
                      },
                      {
                        "text": "Shipping",
                        "value": "₦5,000"
                      },
                      {
                        "text": "Total",
                        "value": "₦245,000",
                        "strong": true
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Invoices"
            }
          }
        },
        {
          "title": "Fill in the payment",
          "points": [
            "**Method**: Bank transfer.",
            "**Received into**: the account the money landed in.",
            "**Amount**: what **actually arrived**, not what is owed.",
            "**Reference**: the bank’s transaction reference.",
            "**Evidence**: a screenshot of the credit from the business account.",
            "Click **Record**."
          ],
          "tip": "Paid more than is owed? A tick box offers to keep the extra as store credit. Tick it only if the customer agrees.",
          "picture": {
            "on": "web",
            "alt": "The Record payment panel with every field filled in",
            "path": "/sales/invoices",
            "body": [
              {
                "is": "head",
                "title": "Invoice INV-000188",
                "tag": {
                  "text": "Issued",
                  "tone": "blue"
                }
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
                        "text": "Balance",
                        "value": "₦245,000"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "panel",
                "title": "Record payment",
                "text": "Record a payment against this invoice. Partial payments are supported.",
                "body": [
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Method",
                        "value": "Bank transfer",
                        "mark": 1
                      },
                      {
                        "label": "Received into",
                        "value": "Main account",
                        "mark": 2,
                        "hint": "Sample Bank ••••0417"
                      }
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "Amount",
                        "value": "245000",
                        "mark": 3
                      },
                      {
                        "label": "Reference",
                        "value": "TRF2612090088412",
                        "mark": 4
                      }
                    ]
                  },
                  {
                    "is": "file",
                    "name": "bank-credit-ORD-000214.png",
                    "text": "Receipt screenshot or bank slip PDF",
                    "mark": 5
                  }
                ],
                "buttons": [
                  {
                    "text": "Back"
                  },
                  {
                    "text": "Record",
                    "main": true,
                    "mark": 6
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Check it worked",
          "points": [
            "Open the order. The status now says **Paid**.",
            "Payments shows the transfer and its reference, and **Outstanding** is ₦0.",
            "**Request Dispatch** appears, and **Fulfill Order** if your store allows it. Next: S-09."
          ],
          "tip": "Part payment? The invoice shows **Partial** with the balance left, and the order stays Draft (S-07).",
          "picture": {
            "on": "web",
            "alt": "The order, now Paid, with the transfer listed and nothing outstanding",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000214",
                "tag": {
                  "text": "Paid",
                  "tone": "green",
                  "mark": 1
                },
                "buttons": [
                  {
                    "text": "Request Dispatch",
                    "main": true,
                    "mark": 3
                  },
                  {
                    "text": "More actions ▾"
                  }
                ]
              },
              {
                "is": "card",
                "title": "Payments",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Bank Transfer · 9 Dec",
                        "value": "₦245,000",
                        "small": "Ref TRF2612090088412"
                      },
                      {
                        "text": "Paid",
                        "value": "₦245,000"
                      },
                      {
                        "text": "Outstanding",
                        "value": "₦0",
                        "strong": true
                      }
                    ]
                  }
                ],
                "mark": 2
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        }
      ],
      "never": [
        "Record a payment you have not seen in the business account.",
        "Type the amount owed when a different amount arrived.",
        "Record the same transfer twice. Check the invoice’s payments first.",
        "Record a second payment to fix a wrong one."
      ],
      "trouble": [
        [
          "The money isn’t in yet",
          "Don’t record it. Tell the customer it is pending and check again later."
        ],
        [
          "Wrong amount or wrong invoice",
          "Stop. Send your Sales Lead the order number and reference the same day."
        ],
        [
          "There’s no Record payment button",
          "The invoice may be a draft or kept in Zoho, or your role can’t record payments. Ask your Sales Lead."
        ]
      ],
      "rules": [
        "Transfers above ₦{limit|Transfers that need a check|500,000} are checked by {checker|Who checks large transfers|Sales Lead} before they are recorded.",
        "Payments are matched to the bank statement every day by {matcher|Who matches payments to the bank|Finance}."
      ],
      "questions": [
        {
          "ask": "A customer sends you a screenshot of their transfer. What do you do?",
          "options": [
            "Check the money is in the business account first",
            "Record the payment and attach the screenshot",
            "Send the order to the warehouse"
          ],
          "why": "Screenshots can be edited. Only record money you have seen in the account.",
          "hint": "Screenshots can be edited, so they are not proof."
        },
        {
          "ask": "The invoice is ₦245,000 but ₦200,000 arrived. What amount do you type?",
          "options": [
            "₦200,000, what arrived",
            "₦245,000, what is owed",
            "Nothing until the rest arrives"
          ],
          "why": "The invoice then shows Partial, with the balance left to pay.",
          "hint": "Record each payment when it lands, for the amount that landed."
        }
      ]
    },
    {
      "code": "S-07",
      "title": "Part payments and lay-buy",
      "when": "The customer pays in parts, or takes goods before paying",
      "aim": "Each part payment is recorded as it lands. Lay-buy, where goods go out before full payment, needs approval because it is credit.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Invoices, and Orders › More actions"
        ],
        [
          "Lay-buy needs",
          "Approval"
        ],
        [
          "Checked by",
          "Sales Lead, weekly"
        ]
      ],
      "slides": [
        {
          "title": "Part payments",
          "points": [
            "Record each payment on the invoice when it arrives, for **the amount that arrived** (S-06).",
            "The invoice shows **Partial** and the balance. The order stays Draft and is not sent.",
            "When the last payment is recorded, the order turns **Paid**. Then send it (S-09)."
          ],
          "picture": {
            "on": "web",
            "alt": "A part-paid invoice: ₦150,000 received and ₦95,000 still owed",
            "path": "/sales/invoices",
            "body": [
              {
                "is": "head",
                "title": "Invoice INV-000188",
                "back": "Back to invoices",
                "tag": {
                  "text": "Partial",
                  "tone": "amber",
                  "mark": 2
                },
                "buttons": [
                  {
                    "text": "Record payment",
                    "main": true
                  }
                ]
              },
              {
                "is": "card",
                "title": "Payments",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Bank Transfer · 9 Dec",
                        "value": "₦100,000",
                        "small": "Ref TRF2612090088412",
                        "mark": 1
                      },
                      {
                        "text": "Bank Transfer · 11 Dec",
                        "value": "₦50,000",
                        "small": "Ref TRF2612110045190"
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
                        "text": "Total",
                        "value": "₦245,000"
                      },
                      {
                        "text": "Paid so far",
                        "value": "₦150,000"
                      },
                      {
                        "text": "Balance",
                        "value": "₦95,000",
                        "strong": true,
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
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Invoices"
            }
          }
        },
        {
          "title": "Lay-buy: goods now, pay later",
          "points": [
            "Get approval first. Then, on the order, open **More actions**.",
            "Choose **Convert to Lay-buy**.",
            "Click **Yes, convert to lay-buy**. The order says Lay-buy, and **Request Dispatch** becomes available (S-09).",
            "Record each later payment on the invoice. Chase the balance on the date agreed."
          ],
          "careful": "The goods leave before the money is in, so it is credit to the customer. Never use it to get an unpaid order out faster.",
          "picture": {
            "on": "web",
            "alt": "The More actions menu with Convert to Lay-buy, and its confirmation",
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
                        "text": "Hotel Pillow – Standard",
                        "value": "4 × ₦39,000"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "12 × ₦7,000"
                      },
                      {
                        "text": "Total",
                        "value": "₦245,000"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "menu",
                "items": [
                  {
                    "text": "Hold stock"
                  },
                  {
                    "text": "Convert to Lay-buy",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Delete Order",
                    "red": true
                  }
                ]
              },
              {
                "as": "dialog",
                "title": "Convert to lay-buy?",
                "text": "The customer will receive their items now and pay later. This is useful when a customer needs the goods before payment is complete.",
                "body": [],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Yes, convert to lay-buy",
                    "main": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Convert to lay-buy without approval.",
        "Send a part-paid order that isn’t lay-buy.",
        "Record the full amount when only part arrived."
      ],
      "trouble": [
        [
          "The customer stops paying",
          "Tell your Sales Lead at once, with the order number and balance."
        ],
        [
          "The balance is paid in cash at a shop",
          "Record it on the invoice as Cash, with the receipt as evidence."
        ]
      ],
      "rules": [
        "Lay-buy is allowed for {allowed_for|Who lay-buy is for|Business customers} and approved by {approved_by|Who approves lay-buy|Sales Lead}.",
        "The balance is due within {due_days|Days to pay the balance|30} days."
      ],
      "questions": [
        {
          "ask": "Can you send a part-paid order that isn’t lay-buy?",
          "options": [
            "No, not until it is paid in full",
            "Yes, once half is paid",
            "Yes, if the customer is a regular"
          ],
          "why": "Goods that leave before full payment are credit, and that is what lay-buy approval is for.",
          "hint": "What does the order status say while money is still owed?"
        },
        {
          "ask": "What must you have before converting an order to lay-buy?",
          "options": [
            "Approval, as your company rules say",
            "The customer’s ID card",
            "A signed delivery note"
          ],
          "why": "Lay-buy is credit to the customer, so someone has to agree to it.",
          "hint": "The goods will leave before the money is in. Who should agree to that?"
        }
      ]
    },
    {
      "code": "S-08",
      "title": "Hold stock for a customer",
      "when": "Items must be kept before payment",
      "aim": "When a customer has committed but not paid in full, the items can be held so they’re not sold to someone else. Every hold is released when the sale is off.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Orders › More actions"
        ],
        [
          "For",
          "Payment First orders"
        ],
        [
          "Checked by",
          "Sales Lead, weekly"
        ]
      ],
      "slides": [
        {
          "title": "Hold the stock",
          "points": [
            "Open the order. Check **Fulfils from** is where the stock should come from.",
            "Click **More actions**, then **Hold stock**.",
            "The order shows **Stock is held at** the location. A warning means some items are short there: tell the customer, or ask your Sales Lead about a transfer."
          ],
          "tip": "Payment First orders hold nothing until dispatch. Holding keeps the items off sale, so they can’t be sold to someone else first.",
          "picture": {
            "on": "web",
            "alt": "The More actions menu with Hold stock, and the line that says stock is held",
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
                  },
                  {
                    "text": "More actions ▾",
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
                        "label": "Order type",
                        "value": "Payment First"
                      },
                      {
                        "label": "Fulfils from",
                        "value": "Warehouse",
                        "mark": 1
                      }
                    ]
                  }
                ]
              },
              {
                "is": "note",
                "text": "Stock is held at Warehouse.",
                "tone": "green",
                "mark": 3
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Orders"
            },
            "over": [
              {
                "as": "menu",
                "items": [
                  {
                    "text": "Hold stock",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Convert to Lay-buy"
                  },
                  {
                    "text": "Delete Order",
                    "red": true
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Release it when the sale is off",
          "points": [
            "Click **More actions**, then **Release stock**.",
            "Click **Yes, release stock**. The items go back on sale."
          ],
          "careful": "Holds never run out on their own. A forgotten hold hides stock from everyone else.",
          "picture": {
            "on": "web",
            "alt": "The window that asks you to confirm releasing held stock",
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
                    "is": "facts",
                    "items": [
                      {
                        "label": "Order type",
                        "value": "Payment First"
                      },
                      {
                        "label": "Fulfils from",
                        "value": "Warehouse"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "menu",
                "items": [
                  {
                    "text": "Release stock",
                    "on": true,
                    "mark": 1
                  },
                  {
                    "text": "Convert to Lay-buy"
                  },
                  {
                    "text": "Delete Order",
                    "red": true
                  }
                ]
              },
              {
                "as": "dialog",
                "title": "Release held stock?",
                "text": "The stock held for this order goes back on sale and can be sold to other orders.",
                "body": [],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Yes, release stock",
                    "main": true,
                    "mark": 2
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Hold stock for a customer who hasn’t committed.",
        "Leave a hold on an order the customer has dropped."
      ],
      "trouble": [
        [
          "Items are short at the location",
          "Change Fulfils from to where the stock is, or ask for a transfer."
        ],
        [
          "There’s no Hold stock option",
          "Only Payment First orders with a Fulfils-from location can hold stock."
        ]
      ],
      "rules": [
        "Hold stock only after a deposit of {deposit|Deposit needed, in percent|30}%.",
        "Holds older than {hold_days|Days before a hold is reviewed|5} days are reviewed by {reviewed_by|Who reviews old holds|Sales Lead}."
      ],
      "questions": [
        {
          "ask": "The customer changes their mind. What happens to the held stock?",
          "options": [
            "It stays held until you release it",
            "It goes back on sale after a day",
            "It goes back on sale at closing time"
          ],
          "why": "Holds never run out on their own, so release the stock as soon as the sale is off.",
          "hint": "Does anything release a hold for you?"
        },
        {
          "ask": "Which orders can you hold stock on by hand?",
          "options": [
            "Payment First orders",
            "Orders already fulfilled",
            "Any quote"
          ],
          "why": "Payment First orders hold nothing until dispatch, so you hold it when it’s needed.",
          "hint": "Which kind of order doesn’t reserve stock when you make it?"
        }
      ]
    },
    {
      "code": "S-09",
      "title": "Fulfil or send a paid order",
      "when": "The order is paid and ready to go",
      "aim": "A paid order leaves one of two ways: fulfilled straight from the order, or sent to the warehouse to pack and confirm.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Orders › the order"
        ],
        [
          "Order becomes",
          "Fulfilled, or Awaiting dispatch"
        ],
        [
          "For",
          "Paid or approved lay-buy orders"
        ]
      ],
      "flow": {
        "stages": [
          "Draft",
          "Invoice issued",
          "Paid",
          "Fulfilled"
        ],
        "to": "Fulfilled"
      },
      "slides": [
        {
          "title": "Fulfil it from the order",
          "points": [
            "Check the delivery details, and that the stock is at **Fulfils from**.",
            "Hand over or pack the goods, then click **Fulfill Order**. Not there? Send it to the warehouse instead: that’s the next slide.",
            "Click **Yes, fulfill order**. Stock comes off and the order is **Fulfilled**."
          ],
          "picture": {
            "on": "web",
            "alt": "A paid order with Fulfill Order pressed and its confirmation open",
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
                    "text": "Fulfill Order",
                    "main": true,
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
                        "value": "In store",
                        "mark": 1
                      },
                      {
                        "label": "Fulfils from",
                        "value": "Lekki Store",
                        "mark": 1
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "dialog",
                "title": "Fulfill this order?",
                "text": "Stock will be deducted from inventory and the order will be marked as fulfilled.",
                "body": [],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Yes, fulfill order",
                    "main": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Or send it to the warehouse",
          "points": [
            "Click **Request Dispatch**.",
            "Click **Yes, send to warehouse**. The order is **Awaiting dispatch** and the warehouse is emailed.",
            "It turns **Fulfilled** when they confirm it has left."
          ],
          "tip": "Something changed? Before the warehouse confirms, use **Cancel Dispatch Request**, make the change (S-10) and send it again.",
          "picture": {
            "on": "web",
            "alt": "A paid order with Request Dispatch pressed and the Send to warehouse window open",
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
                    "text": "Request Dispatch",
                    "main": true,
                    "mark": 1
                  },
                  {
                    "text": "More actions ▾"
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
                        "value": "Warehouse"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "dialog",
                "title": "Send to warehouse?",
                "text": "The warehouse team will be notified to pack and dispatch this order. You can cancel the request if needed before they confirm it.",
                "body": [],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Yes, send to warehouse",
                    "main": true,
                    "mark": 2
                  }
                ]
              }
            ]
          }
        }
      ],
      "never": [
        "Fulfil before the goods have actually left your hands.",
        "Request dispatch for an order that isn’t paid or approved lay-buy."
      ],
      "trouble": [
        [
          "The warehouse says it is short",
          "They tell you or your Sales Lead. Agree a new date with the customer."
        ],
        [
          "You fulfilled it by mistake",
          "Tell your Sales Lead at once. Goods still here go back through a return."
        ]
      ],
      "questions": [
        {
          "ask": "When do you click “Yes, fulfill order”?",
          "options": [
            "After the goods are handed over or packed to go",
            "As soon as the customer pays",
            "Before you check the stock"
          ],
          "why": "Clicking it takes the stock off, so it must match what really left.",
          "hint": "What does that button do to the stock count?"
        },
        {
          "ask": "The Fulfill Order button isn’t there. What do you do?",
          "options": [
            "Click Request Dispatch to send it to the warehouse",
            "Cancel the order and make a new one",
            "Hand over the goods and leave the order as it is"
          ],
          "why": "Your store may send everything through the warehouse, or the stock is somewhere else.",
          "hint": "There’s a second way for a paid order to leave."
        }
      ]
    },
    {
      "code": "S-10",
      "title": "Change an order",
      "when": "Items, price, discount, shipping or delivery change",
      "aim": "Orders can change freely until they are paid. After that, any change in the total has to be settled with the customer.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Orders › the order"
        ],
        [
          "Freely editable",
          "Draft and Lay-buy"
        ],
        [
          "Checked by",
          "Sales Lead"
        ]
      ],
      "slides": [
        {
          "title": "Before it is paid",
          "points": [
            "Click **Edit order** for the changes you can make.",
            "Choose **Add Item**, **Discount** or **Shipping**.",
            "Pencils change the channel, the delivery method and where it ships from.",
            "Change a line’s quantity or price on the line itself. Change prices only within your company rules."
          ],
          "tip": "A draft invoice follows the order. If the invoice was already **issued**, ask your Sales Lead before you change anything.",
          "picture": {
            "on": "web",
            "alt": "The Edit order menu, the pencils beside the order details and a line’s price",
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
                    "text": "Edit order ▾",
                    "mark": 1
                  },
                  {
                    "text": "More actions ▾"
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
                        "label": "Channel",
                        "value": "WhatsApp",
                        "edit": true
                      },
                      {
                        "label": "Delivery",
                        "value": "Delivery · Lagos",
                        "mark": 3,
                        "edit": true
                      },
                      {
                        "label": "Fulfils from",
                        "value": "Warehouse",
                        "edit": true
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
                        "text": "Hotel Pillow – Standard",
                        "value": "4 × ₦39,000",
                        "mark": 4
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
                "as": "menu",
                "items": [
                  {
                    "text": "Add Item",
                    "on": true,
                    "mark": 2
                  },
                  {
                    "text": "Discount"
                  },
                  {
                    "text": "Shipping"
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "After it is paid",
          "points": [
            "**Paid**: a new item, a discount or a shipping change makes a difference to what they paid. SalesCenta asks what to do with it.",
            "If they now owe more, the order is left owing it. If they paid too much, it is kept as **store credit**.",
            "**Awaiting dispatch**: cancel the dispatch request first (S-09).",
            "**Fulfilled**: only the customer can be changed. Goods coming back follow S-11."
          ],
          "picture": {
            "on": "web",
            "alt": "What can change at each stage of an order",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "What you can change"
              },
              {
                "is": "table",
                "cols": [
                  "The order is",
                  "You can change",
                  "Then"
                ],
                "rows": [
                  [
                    {
                      "tag": {
                        "text": "Paid",
                        "tone": "green",
                        "mark": 1
                      }
                    },
                    "Items, discount, shipping",
                    {
                      "text": "Owed, or store credit",
                      "mark": 2
                    }
                  ],
                  [
                    {
                      "tag": {
                        "text": "Awaiting dispatch",
                        "tone": "blue",
                        "mark": 3
                      }
                    },
                    "Nothing yet",
                    "Cancel the request first"
                  ],
                  [
                    {
                      "tag": {
                        "text": "Fulfilled",
                        "tone": "grey",
                        "mark": 4
                      }
                    },
                    "The customer only",
                    "Returns: S-11"
                  ]
                ],
                "widths": [
                  1.2,
                  1.3,
                  1.3
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        }
      ],
      "never": [
        "Change a price or discount above your limit.",
        "Change an order in a way the customer hasn’t agreed to.",
        "Delete a Draft order that a customer is still waiting on."
      ],
      "trouble": [
        [
          "They want something swapped after paying",
          "Use a return with an exchange."
        ],
        [
          "The total no longer matches what they paid",
          "Stop and tell your Sales Lead before recording anything."
        ]
      ],
      "rules": [
        "Price changes above {price|Price change limit in percent|5}% and discounts above {discount|Discount limit in percent|10}% need approval from {approver|Who approves them|Sales Lead}."
      ],
      "questions": [
        {
          "ask": "An order is Paid and the customer wants one more item. What can you do?",
          "options": [
            "Add the item, and they pay the difference",
            "Nothing, paid orders can’t change",
            "Lower the shipping fee to cover it"
          ],
          "why": "The order is left owing the difference until they pay it.",
          "hint": "A paid order can still change. What happens to the difference?"
        },
        {
          "ask": "The invoice is already issued and the customer wants a change. What first?",
          "options": [
            "Ask your Sales Lead",
            "Change the order and say nothing",
            "Issue a second invoice"
          ],
          "why": "An issued invoice has a fixed number and may already be with the customer.",
          "hint": "The customer may already have that invoice."
        }
      ]
    },
    {
      "code": "S-11",
      "title": "Returns, exchanges and refunds",
      "when": "Goods come back or money goes back",
      "aim": "Goods coming back are recorded line by line: what happens to each item and what the customer gets.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Orders › the order › Return"
        ],
        [
          "For",
          "Fulfilled orders"
        ],
        [
          "Needs",
          "Approval"
        ]
      ],
      "slides": [
        {
          "title": "Start the return",
          "points": [
            "Open the fulfilled order and click **Return**.",
            "Tick the lines coming back, with the quantity and the reason.",
            "Click **Start return**."
          ],
          "picture": {
            "on": "web",
            "alt": "The Start a return panel with one line ticked and a reason",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000198",
                "tag": {
                  "text": "Fulfilled",
                  "tone": "grey"
                },
                "buttons": [
                  {
                    "text": "Return",
                    "mark": 1
                  },
                  {
                    "text": "Refund"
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
                        "text": "Down Pillow – King",
                        "value": "2 × ₦52,000"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "4 × ₦7,000"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "panel",
                "title": "Start a return",
                "body": [
                  {
                    "is": "checks",
                    "items": [
                      {
                        "text": "Down Pillow – King",
                        "on": true,
                        "mark": 2
                      },
                      {
                        "text": "Bath Towel – White",
                        "on": false
                      }
                    ]
                  },
                  {
                    "is": "fields",
                    "across": 1,
                    "items": [
                      {
                        "label": "Quantity",
                        "value": "1 of 2",
                        "mark": 2
                      },
                      {
                        "label": "Reason",
                        "value": "Wrong size",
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
                    "text": "Start return",
                    "main": true,
                    "mark": 3
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Return, or the Refund button?",
          "points": [
            "Anything partial, or a swap, uses **Return**.",
            "**Refund** is for a whole order coming back, with no line detail.",
            "Refund **does not move money**. Pay the customer back outside SalesCenta, then note the reference."
          ],
          "picture": {
            "on": "web",
            "alt": "The Return and Refund buttons, with the window that refunds a whole order",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Order ORD-000198",
                "tag": {
                  "text": "Fulfilled",
                  "tone": "grey"
                },
                "buttons": [
                  {
                    "text": "Return",
                    "mark": 1
                  },
                  {
                    "text": "Refund",
                    "mark": 2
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
                        "text": "Down Pillow – King",
                        "value": "2 × ₦52,000"
                      },
                      {
                        "text": "Bath Towel – White",
                        "value": "4 × ₦7,000"
                      }
                    ]
                  }
                ]
              }
            ],
            "over": [
              {
                "as": "dialog",
                "title": "Refund the whole order?",
                "text": "Pay the customer back yourself. SalesCenta only marks the order as refunded.",
                "body": [
                  {
                    "is": "note",
                    "text": "Bank refund ref: TRF2612140071",
                    "tone": "amber",
                    "mark": 3
                  }
                ],
                "buttons": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Yes, refund the whole order",
                    "main": true
                  }
                ]
              }
            ]
          }
        },
        {
          "title": "Process it when the goods are back",
          "points": [
            "For each item, choose what happens to it: **Restock** if it can be sold again.",
            "**Give it as**: Refund, Store credit, Exchange or No payout.",
            "Exchange: pick the replacement and where it comes from.",
            "Click **Confirm & process**."
          ],
          "tip": "If the order was invoiced, a credit note is issued for you. Store credit stays on the customer’s record for their next order.",
          "picture": {
            "on": "web",
            "alt": "The Process return page, restocking a pillow and exchanging it",
            "path": "/sales/orders",
            "body": [
              {
                "is": "head",
                "title": "Process return",
                "back": "Back to order",
                "tag": {
                  "text": "Requested",
                  "tone": "amber"
                }
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Down Pillow – King",
                        "value": "1 of 2",
                        "small": "Reason: wrong size",
                        "strong": true
                      }
                    ]
                  },
                  {
                    "is": "pick",
                    "items": [
                      "Restock",
                      "Missing",
                      "Discard",
                      "Other"
                    ],
                    "on": "Restock",
                    "label": "The item",
                    "mark": 1
                  },
                  {
                    "is": "pick",
                    "items": [
                      "Refund",
                      "Store credit",
                      "Exchange",
                      "No payout"
                    ],
                    "on": "Exchange",
                    "label": "Give it as",
                    "mark": 2
                  },
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "Replacement",
                        "value": "Pillow – Standard × 2",
                        "mark": 3
                      },
                      {
                        "label": "Replacement from",
                        "value": "Lekki Store",
                        "mark": 3
                      }
                    ]
                  }
                ]
              },
              {
                "is": "buttons",
                "items": [
                  {
                    "text": "Cancel"
                  },
                  {
                    "text": "Confirm & process",
                    "main": true,
                    "mark": 4
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Orders"
            }
          }
        }
      ],
      "never": [
        "Process a return before the goods are back and checked.",
        "Restock damaged items.",
        "Promise a refund before approval."
      ],
      "trouble": [
        [
          "The price differs on an exchange",
          "Ask your Sales Lead how to settle the difference."
        ],
        [
          "A return was started by mistake",
          "Tell your Sales Lead. Don’t process it."
        ]
      ],
      "rules": [
        "Returns are accepted within {return_days|Days to return goods|7} days.",
        "Refunds are approved by {refund_by|Who approves refunds|Sales Lead}; exchanges by {exchange_by|Who approves exchanges|Sales Lead}."
      ],
      "questions": [
        {
          "ask": "You click Refund on an order. Has the customer got their money?",
          "options": [
            "No, you still have to pay them outside SalesCenta",
            "Yes, it goes back to their bank",
            "Yes, as store credit"
          ],
          "why": "SalesCenta records the refund. The money is a separate bank payment.",
          "hint": "Recording something and paying someone are two different steps."
        },
        {
          "ask": "A pillow comes back torn. What do you choose for it?",
          "options": [
            "Discard",
            "Restock",
            "No payout"
          ],
          "why": "Restock puts it back on sale, so it’s only for items fit to sell.",
          "hint": "Would you sell it to the next customer?"
        }
      ]
    },
    {
      "code": "S-12",
      "title": "Answer chats and take handovers",
      "when": "A shopper is waiting in Chats",
      "aim": "Shoppers on the website chat with Temi first. When Temi hands over, a person replies quickly, in the same chat.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Chats"
        ],
        [
          "Alerts",
          "Bell at once, email after 5 minutes"
        ],
        [
          "Checked by",
          "Sales Lead"
        ]
      ],
      "slides": [
        {
          "title": "Pick up a handover",
          "points": [
            "Open **Chats › Needs you**. Read why Temi passed it on.",
            "Click **Take over** if Temi is still answering.",
            "Reply. The customer’s phone, email and latest orders are beside the chat."
          ],
          "tip": "Temi is the website’s shopping assistant. It answers product and order questions, and hands over what needs a person: trade prices, complaints and special orders.",
          "picture": {
            "on": "web",
            "alt": "A chat Temi handed over, asking for a trade price on 40 pillows",
            "path": "/chats",
            "body": [
              {
                "is": "head",
                "title": "Website visitor",
                "tag": {
                  "text": "Guest",
                  "tone": "grey"
                },
                "buttons": [
                  {
                    "text": "Take over",
                    "mark": 2
                  },
                  {
                    "text": "Close"
                  }
                ]
              },
              {
                "is": "tabs",
                "items": [
                  "Needs you",
                  "Temi",
                  "Team",
                  "All"
                ],
                "on": "Needs you",
                "mark": 1
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "note",
                    "text": "Temi passed this to you: asking for a trade price on 40 pillows."
                  },
                  {
                    "from": "them",
                    "text": "Hi, do you do discounts for hotels? We need 40 standard pillows."
                  },
                  {
                    "from": "temi",
                    "text": "I’ll pass you to the team for a trade price. Someone will reply here shortly."
                  },
                  {
                    "from": "us",
                    "text": "Hello, yes we do. Can I take your name and email? I’ll send a quote today."
                  }
                ]
              },
              {
                "is": "search",
                "text": "Type a reply…",
                "mark": 3
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Chats"
            }
          }
        },
        {
          "title": "Finish it",
          "points": [
            "Turn a buying chat into a **quote** (S-04) or an **order** (S-03) while the customer is there.",
            "**Hand back to Temi** if the customer only needs general help.",
            "**Close** it when it is done, if your role shows Close."
          ],
          "picture": {
            "on": "web",
            "alt": "A chat that ended in a quote, with Hand back to Temi and Close",
            "path": "/chats",
            "body": [
              {
                "is": "head",
                "title": "Ngozi Adeyemi",
                "buttons": [
                  {
                    "text": "Hand back to Temi",
                    "mark": 2
                  },
                  {
                    "text": "Close",
                    "mark": 3
                  }
                ]
              },
              {
                "is": "chat",
                "items": [
                  {
                    "from": "them",
                    "text": "It’s Ngozi at Harbour View Suites. Can you do 40 pillows for Friday?"
                  },
                  {
                    "from": "us",
                    "text": "Yes. I’ve just emailed you quote QT-000087 with the trade price."
                  },
                  {
                    "from": "them",
                    "text": "Got it, thank you!"
                  }
                ]
              },
              {
                "is": "card",
                "title": "Made from this chat",
                "body": [
                  {
                    "is": "lines",
                    "items": [
                      {
                        "text": "Quote QT-000087",
                        "value": "₦1,440,000",
                        "mark": 1
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Chats"
            }
          }
        }
      ],
      "never": [
        "Promise stock or a price you haven’t checked.",
        "Leave a chat you took over without a reply.",
        "Ask for card details in a chat."
      ],
      "trouble": [
        [
          "You can’t reply",
          "Your role can read chats only. Ask your Sales Lead."
        ],
        [
          "The customer is angry",
          "Stay factual, take their order number, and pass it to your Sales Lead."
        ]
      ],
      "rules": [
        "Handovers are answered within {minutes|Minutes to answer a handover|10} minutes during opening hours ({hours|Opening hours|9 am to 6 pm, Monday to Saturday})."
      ],
      "questions": [
        {
          "ask": "A shopper offers to send their card number in the chat. What do you do?",
          "options": [
            "Tell them not to, and send an invoice to pay instead",
            "Take it and type it into their notes",
            "Ask for the expiry date too"
          ],
          "why": "Card details never belong in a chat or in notes.",
          "hint": "Who else can read that chat?"
        },
        {
          "ask": "You took over a chat, and now they only want opening hours. What can you do?",
          "options": [
            "Hand back to Temi",
            "Leave it without a reply",
            "Make a quote"
          ],
          "why": "Temi can answer general questions, and you’re free for the next handover.",
          "hint": "Who answers general questions on the website?"
        }
      ]
    },
    {
      "code": "S-13",
      "title": "Follow-ups",
      "when": "A lead needs chasing",
      "aim": "Every lead lives in Sales CRM with a next step and a date, so nobody waits on a promised call.",
      "facts": [
        [
          "Who",
          "Sales, Sales Lead"
        ],
        [
          "Where",
          "Sales CRM › Follow-ups and Pipeline"
        ],
        [
          "Rhythm",
          "Every morning"
        ],
        [
          "Checked by",
          "Sales Lead, weekly"
        ]
      ],
      "slides": [
        {
          "title": "Work your list",
          "points": [
            "Go to **Sales CRM › Follow-ups** and choose **My follow-ups**.",
            "Work through **Due**: call, message or send what you promised.",
            "Mark it **Done**, or **Snooze** it to a real new date."
          ],
          "picture": {
            "on": "web",
            "alt": "My follow-ups on the Due tab, with two calls to make today",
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
                "on": "My follow-ups",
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
                  "Next step",
                  "Due",
                  ""
                ],
                "rows": [
                  [
                    "Harbour View – 40 pillows",
                    "Call about quote",
                    "Today",
                    {
                      "text": "Done",
                      "mark": 3
                    }
                  ],
                  [
                    "Lekki Spa – towels",
                    "Send samples",
                    "Today",
                    "Snooze"
                  ],
                  [
                    "Ikoyi Clinic – linens",
                    "Visit",
                    "Today",
                    "Snooze"
                  ]
                ],
                "widths": [
                  1.6,
                  1.2,
                  0.7,
                  0.8
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Sales CRM"
            }
          }
        },
        {
          "title": "Keep each deal honest",
          "points": [
            "Open the deal and log what happened in **What to log**: a call, WhatsApp, visit or note.",
            "Set the next follow-up date before you leave the deal.",
            "Move it to the right stage. **Mark won** when the order is in, or **Mark lost** with the reason.",
            "New lead? **Sales CRM › New deal**, with the customer and what they want."
          ],
          "picture": {
            "on": "web",
            "alt": "A deal with a call being logged and the next follow-up set",
            "path": "/crm",
            "body": [
              {
                "is": "head",
                "title": "Harbour View – 40 pillows",
                "back": "Pipeline",
                "buttons": [
                  {
                    "text": "Mark lost"
                  },
                  {
                    "text": "Mark won",
                    "main": true,
                    "mark": 3
                  }
                ]
              },
              {
                "is": "card",
                "body": [
                  {
                    "is": "pick",
                    "items": [
                      "Note",
                      "Call",
                      "WhatsApp",
                      "Visit",
                      "Email"
                    ],
                    "on": "Call",
                    "label": "What to log",
                    "mark": 1
                  },
                  {
                    "is": "note",
                    "text": "Spoke to Ngozi. They’ll confirm on Friday once the manager signs off."
                  },
                  {
                    "is": "fields",
                    "across": 2,
                    "items": [
                      {
                        "label": "Next step",
                        "value": "Call about sign-off",
                        "mark": 2
                      },
                      {
                        "label": "When",
                        "value": "Friday 12 Dec",
                        "mark": 2
                      }
                    ]
                  },
                  {
                    "is": "buttons",
                    "items": [
                      {
                        "text": "Save",
                        "main": true
                      }
                    ]
                  }
                ]
              }
            ],
            "menu": {
              "items": [
                "Home",
                "Chats",
                "Point of Sale",
                "Orders",
                "Quotes",
                "Invoices",
                "Payments",
                "Products",
                "Inventory",
                "Customers",
                "Sales CRM"
              ],
              "on": "Sales CRM"
            }
          }
        }
      ],
      "never": [
        "Leave an open deal with no next follow-up date.",
        "Snooze without a reason, again and again.",
        "Keep a lead only in your phone."
      ],
      "trouble": [
        [
          "The customer has gone quiet",
          "Log it, set one more follow-up, then mark it lost with the reason."
        ],
        [
          "The deal belongs to someone else",
          "Add yourself to it, or ask your Sales Lead to move it."
        ]
      ],
      "rules": [
        "Every open deal is followed up at least every {every_days|Days between follow-ups|7} days.",
        "Deals over ₦{deal_size|Deals that get a review|1,000,000} are reviewed by {reviewed_by|Who reviews large deals|Sales Lead}."
      ],
      "questions": [
        {
          "ask": "You’ve just called a lead. What do you do before leaving the deal?",
          "options": [
            "Log the call and set the next follow-up date",
            "Close the page, you’ll remember",
            "Mark it won"
          ],
          "why": "If you’re away tomorrow, anyone can see what happened and what’s next.",
          "hint": "How will anyone else know what was said?"
        },
        {
          "ask": "When do you mark a deal won?",
          "options": [
            "When the order is in",
            "When the customer sounds keen",
            "When you send the quote"
          ],
          "why": "Won means there’s an order, so the numbers can be trusted.",
          "hint": "What can’t they change their mind about?"
        }
      ]
    }
  ]
}$course$::jsonb, 1, 'published')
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
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = 'salescenta-sales'
ON CONFLICT (slug, revision) DO NOTHING;

SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = 'salescenta-sales';

COMMIT;
