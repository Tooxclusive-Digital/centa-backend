import {
  web,
  paper,
  sales,
  button,
  main,
  tag,
  head,
  tabs,
  chips,
  search,
  cell,
  tagCell,
  table,
  fields,
  facts,
  factsAcross,
  lines,
  buttons,
  pick,
  choices,
  checks,
  file,
  chat,
  note,
  card,
  split,
  dialog,
  panel,
  menu,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/** From the SalesCenta Sales SOP, version 1.0, December 2026, with
 * SalesCenta's screens as they were on 21 December. */
export const salescentaSales: CourseSource = {
  slug: 'salescenta-sales',
  title: 'SalesCenta: Sales',
  category: 'Sales',
  summary:
    'How sales staff take orders, quotes and payments in SalesCenta, so every sale is recorded once, paid for and sent out correctly.',
  audience: 'Sales and Sales Lead',
  suggestedRoles: ['sales', 'cashier', 'shop assistant'],
  colour: 'teal',
  addedOn: '2026-12-21',
  sample: 'S-06',
  lessons: [
    {
      code: 'S-01',
      title: 'Your day: opening and closing',
      when: 'Start and end of every shift',
      aim: 'The same checks at the start and end of every shift, so no unpaid order, payment or shopper is forgotten overnight.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Chats, Orders, Sales CRM, Point of Sale'],
        ['Takes', '10 minutes each end'],
        ['Checked by', 'Sales Lead'],
      ],
      slides: [
        {
          title: 'Opening',
          points: [
            'Check the store switcher shows **your store**, then go to **Orders**. Each store has its own orders and chats.',
            'Open the **Draft** tab. These customers have not paid yet, so follow up with anyone waiting.',
            '**Chats**: answer anything under **Needs you** (S-12).',
            '**Sales CRM › Follow-ups › My follow-ups**: do everything under **Due** (S-13).',
            '**Quotes**: send any quote still marked **New** (S-04).',
          ],
          picture: web(
            '/sales/orders',
            'The Orders list on its Draft tab, with three unpaid orders',
            [
              head('Orders', { buttons: [main('Create Manual Order')] }),
              tabs(
                'Draft',
                ['All', 'Draft', 'On hold', 'Paid', 'Lay-buy', 'Fulfilled'],
                2,
              ),
              table(
                ['Order', 'Customer', 'Status', 'Total'],
                [
                  [
                    'ORD-000214',
                    'Harbour View Suites',
                    tagCell('Draft', 'grey'),
                    '₦245,000',
                  ],
                  [
                    'ORD-000211',
                    'Amara Eze',
                    tagCell('Draft', 'grey'),
                    '₦68,500',
                  ],
                  [
                    'ORD-000209',
                    'Kelechi Obi',
                    tagCell('Draft', 'grey'),
                    '₦132,000',
                  ],
                ],
              ),
            ],
            sales('Orders', 1),
          ),
        },
        {
          title: 'During the day',
          points: [
            'Put every sale into SalesCenta **when it is agreed**. A sale that only lives in WhatsApp is lost stock and lost money.',
            'Check stock before you promise anything. The New order page shows stock at the location you pick.',
            'Record every confirmed payment straight away (S-06). The warehouse can’t send an order until it is **Paid**.',
          ],
          picture: web(
            '/sales/orders/new',
            'A new order with the sales channel, the stock left at the warehouse and its Paid status',
            [
              head('New order', { back: 'Back to orders' }),
              split(
                [
                  card('Items (2)', [
                    lines(
                      [
                        'Hotel Pillow – Standard',
                        '4 × ₦39,000',
                        { small: 'Stock at Warehouse: 40', mark: 2 },
                      ],
                      [
                        'Bath Towel – White',
                        '12 × ₦7,000',
                        { small: 'Stock at Warehouse: 120' },
                      ],
                    ),
                  ]),
                ],
                [
                  card('Order details', [
                    fields(
                      1,
                      ['Sales channel', 'WhatsApp', 1],
                      ['Fulfilment location', 'Warehouse'],
                    ),
                  ]),
                  card('Then', [
                    facts(['Payment', 'Recorded'], ['Order', 'Paid', 3]),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Closing',
          points: [
            'Every payment you confirmed today is recorded, with its reference.',
            'Every order you made has a customer, the right items, a delivery method and a shipping fee.',
            'No sales are left parked at the till (Till T-07).',
            'Chats you took over are answered, handed back to Temi or closed.',
            'Tell your Sales Lead about anything still open: unpaid orders promised for today, returns and complaints.',
          ],
          picture: paper(
            'A closing checklist with four lines ticked and one left to do',
            [
              head('Before you go home'),
              checks(
                ['Payments recorded', true, 1],
                ['Orders complete', true, 2],
                ['Nothing parked at the till', true, 3],
                ['Chats answered or handed back', true, 4],
                ['Sales Lead told what’s open', false, 5],
              ),
              note('Open: ORD-000214, balance promised for tomorrow morning.'),
            ],
          ),
        },
      ],
      rules: [
        'Shift starts at {shift_start|Shift start time|8:00 am} and the opening check is done by {opening_by|Who does the opening check|Sales Lead}.',
        'Unpaid Draft orders older than {draft_days|Days before a Draft is cancelled|7} days are cancelled by {draft_by|Who cancels old Drafts|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'A customer agrees a sale on WhatsApp. When do you put it into SalesCenta?',
          options: [
            'As soon as it is agreed',
            'When the money arrives',
            'At the end of the day',
          ],
          why: 'A sale that only lives in WhatsApp is lost stock and lost money.',
          hint: 'Think about what happens to the stock while the sale is only in your phone.',
        },
        {
          ask: 'What does the Draft tab in Orders show you?',
          options: [
            'Orders the customer has not paid for yet',
            'Orders the warehouse is packing',
            'Orders that were cancelled',
          ],
          why: 'Orders entered by staff start as Draft and turn Paid when the invoice is paid in full.',
          hint: 'Look again at where an order sits before the money comes in.',
        },
      ],
    },
    {
      code: 'S-02',
      title: 'Find or add a customer',
      when: 'Before any order or quote',
      aim: 'One record per customer, with a phone number and email, so their orders, invoices, store credit and chats all sit in one place.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Customers'],
        ['Takes', '1 to 2 minutes'],
        ['Checked by', 'Sales Lead, weekly'],
      ],
      slides: [
        {
          title: 'Search first',
          points: [
            'Go to **Customers** and search by phone number, then by name.',
            'Found them? Use that record. Check the phone, email and address are still right.',
          ],
          careful:
            'Two records for one customer split their history, store credit and loyalty. Always search before adding.',
          picture: web(
            '/customers',
            'The Customers page, searched by phone number, with one match',
            [
              head('Customers', {
                buttons: [button('Import'), main('Add Customer')],
              }),
              search('0803 000 0000', 1),
              table(
                ['Customer', 'Phone', 'Orders', 'Total spend'],
                [
                  [
                    cell('Harbour View Suites', {
                      small: 'ada@harbour.example',
                      mark: 2,
                    }),
                    '+234 803 000 0000',
                    '6',
                    '₦1,420,000',
                  ],
                ],
                [1.75, 1.35, 0.5, 1.05],
              ),
            ],
            sales('Customers'),
          ),
        },
        {
          title: 'Add a new customer',
          points: [
            '**Display name**: the name you will search for. For a business, its trading name.',
            '**Contact person**: who you deal with.',
            '**Email** and **Phone**: type the phone with its country code, for example +234.',
            '**Tax ID**: for a business that needs it on its invoice.',
            'Click **Save**. Add their delivery address before their first delivery order.',
          ],
          tip: 'Taking an order? You can add a customer from the order itself: type in **Find or add a customer** on the New order page.',
          picture: web(
            '/customers/new',
            'The New customer form, filled in',
            [
              head('New customer', { back: 'Back to Customers' }),
              card('Customer details', [
                fields(1, ['Display name', 'Harbour View Suites', 1]),
                fields(
                  2,
                  ['Company', 'Harbour View Suites Ltd'],
                  ['Contact person', 'Ngozi Adeyemi', 2],
                  ['Email', 'ada@harbour.example', 3],
                  ['Phone', '+234 803 000 0000', 3],
                ),
                fields(1, ['Tax ID', '', 4, 'TIN or VAT number']),
                buttons(main('Save', 5)),
              ]),
            ],
            sales('Customers'),
          ),
        },
      ],
      never: [
        'Add a customer without searching first.',
        'Put two people in one record, or one person in two records.',
        'Type a customer’s card or bank details into notes.',
      ],
      trouble: [
        [
          'You found a duplicate',
          'Don’t delete either. Tell your Sales Lead which two records match.',
        ],
        [
          'The customer’s details changed',
          'Change them on their record. Old invoices keep the details they were issued with.',
        ],
      ],
      questions: [
        {
          ask: 'You find two records for the same customer. What do you do?',
          options: [
            'Leave both and tell your Sales Lead which two match',
            'Delete the older one',
            'Add a third with the right details',
          ],
          why: 'Deleting one could lose their orders or store credit. Your Sales Lead sorts it out.',
          hint: 'Each record may hold orders or store credit. What would be lost?',
        },
        {
          ask: 'What do you search by first?',
          options: ['Phone number', 'Address', 'Order number'],
          why: 'A phone number is the same however the name is spelled. Try the name next.',
          hint: 'Names get spelled in different ways. What doesn’t?',
        },
      ],
    },
    {
      code: 'S-03',
      title: 'Take a WhatsApp or phone order',
      when: 'A customer orders by message or call',
      aim: 'Every order agreed by message or phone goes into SalesCenta at once, with the right customer, channel and location.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Orders › Create Manual Order'],
        ['Order starts as', 'Draft'],
        ['Next', 'S-05 Issue the invoice'],
      ],
      flow: {
        stages: ['Draft', 'Invoice issued', 'Paid', 'Fulfilled'],
        to: 'Draft',
      },
      slides: [
        {
          title: 'Start the order',
          points: [
            '**Customer**: search in **Find or add a customer**.',
            '**Sales channel**: where the order came from, such as WhatsApp, Instagram or Walk-in.',
            '**Fulfilment location** and **Order type**: where it ships from, and Payment First or Stock First.',
            '**Add products**. The stock shown is at the location you picked. Change a price only if your company rules allow it.',
            'Click **Create order**.',
          ],
          tip: '**Payment First**: the customer pays first, and stock is checked at dispatch. **Stock First**: stock is reserved now and must be there before payment.',
          picture: web(
            '/sales/orders/new',
            'The New order page with a customer, the order details and two products',
            [
              head('New order', { back: 'Back to orders' }),
              split(
                [
                  card('Items (2)', [
                    buttons(
                      button('Add custom item'),
                      button('Add products', 4),
                    ),
                    lines(
                      [
                        'Hotel Pillow – Standard',
                        '4 × ₦39,000',
                        { small: 'Stock at Warehouse: 40' },
                      ],
                      [
                        'Bath Towel – White',
                        '12 × ₦7,000',
                        { small: 'Stock at Warehouse: 120' },
                      ],
                      ['Total', '₦240,000', { strong: true }],
                    ),
                  ]),
                ],
                [
                  card('Customer', [
                    fields(1, [
                      'Find or add a customer',
                      'Harbour View Suites',
                      1,
                    ]),
                  ]),
                  card('Order details', [
                    fields(
                      1,
                      ['Sales channel', 'WhatsApp', 2],
                      ['Fulfilment location', 'Warehouse', 3],
                      ['Order type', 'Payment First', 3],
                    ),
                  ]),
                ],
              ),
              buttons(button('Cancel'), main('Create order', 5)),
            ],
          ),
        },
        {
          title: 'Finish it on the order page',
          points: [
            'Click the pencil beside **Delivery** and choose **Delivery**, **Pickup** or **In store**.',
            'For a delivery, add the fee: **Edit order › Shipping**.',
            'Check the total with the customer, then issue the invoice (S-05).',
          ],
          picture: web(
            '/sales/orders',
            'The new order, with a pencil beside Delivery and Shipping in the Edit order menu',
            [
              head('Order ORD-000214', {
                tag: tag('Draft'),
                buttons: [button('Edit order ▾', 2), button('More actions ▾')],
              }),
              card(undefined, [
                facts(
                  ['Channel', 'WhatsApp', undefined, 'edit'],
                  ['Delivery', 'Delivery · Lagos', 1, 'edit'],
                  ['Fulfils from', 'Warehouse', undefined, 'edit'],
                ),
              ]),
              card(undefined, [
                lines(
                  ['Items', '₦240,000'],
                  ['Shipping', '₦5,000'],
                  ['Total', '₦245,000', { strong: true, mark: 3 }],
                ),
              ]),
            ],
            sales('Orders'),
          ),
        },
      ],
      never: [
        'Promise stock you haven’t checked at the location the order ships from.',
        'Change a price without your company’s approval.',
      ],
      trouble: [
        [
          'The item is not in the list',
          'Ask your Sales Lead before using Add custom item. Custom items don’t move stock.',
        ],
        [
          'There isn’t enough stock',
          'Pick another location, or tell the customer. Ask your Sales Lead about a transfer.',
        ],
      ],
      questions: [
        {
          ask: 'Which stock number does the New order page show?',
          options: [
            'Stock at the location you picked',
            'Stock in every shop added together',
            'Stock on the website only',
          ],
          why: 'So pick the location first. Change it, and the numbers change too.',
          hint: 'Two shops can hold different amounts of the same item.',
        },
        {
          ask: 'The customer wants something that isn’t in the product list. What do you do?',
          options: [
            'Ask your Sales Lead before adding a custom item',
            'Add a custom item straight away',
            'Use a different product with the same price',
          ],
          why: 'Custom items don’t move stock, so the count goes wrong without anyone noticing.',
          hint: 'What happens to the stock count when you sell it?',
        },
      ],
    },
    {
      code: 'S-04',
      title: 'Make a quote and turn it into an order',
      when: 'A customer wants a price first',
      aim: 'When a customer accepts a quote, the quote becomes the order. Nothing is typed twice, and the price they agreed is the price they pay.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Quotes › New Quote'],
        ['Order starts as', 'Draft'],
        ['Next', 'S-05 Issue the invoice'],
      ],
      slides: [
        {
          title: 'Make the quote',
          points: [
            'Go to **Quotes** and click **New Quote**.',
            'Enter the customer’s **Name** and **Email**, and add the products.',
            '**Payment terms**: for example “50% deposit, balance before delivery”.',
            'Click **Create quote**. Add discount, shipping and tax on the quote page.',
          ],
          picture: web(
            '/sales/rfqs/new',
            'The New quote page with the customer, two products and the payment terms',
            [
              head('New quote', { back: 'Back to quotes' }),
              card('Bill to', [
                fields(
                  2,
                  ['Name', 'Ngozi Adeyemi', 2],
                  ['Email (optional)', 'ada@harbour.example', 2],
                ),
              ]),
              table(
                ['Item', 'Quantity', 'Rate', 'Amount'],
                [
                  ['Hotel Pillow – Standard', '40', '₦36,000', '₦1,440,000'],
                  ['Bath Towel – White', '60', '₦6,500', '₦390,000'],
                ],
                [1.8, 0.7, 0.9, 1],
              ),
              fields(1, [
                'Payment terms',
                '50% deposit, balance before delivery',
                3,
              ]),
              buttons(button('Cancel'), main('Create quote', 4)),
            ],
            sales('Quotes', 1),
          ),
        },
        {
          title: 'Send it, then turn it into an order',
          points: [
            '**Send to customer** emails the PDF and a link. Or use **Download PDF** and send it on WhatsApp.',
            'When the customer accepts, click **Create Order**.',
            'Check the customer, delivery and channel.',
            'Choose the **Fulfillment Model** and the location it ships from.',
            'Click **Create Order**. The order opens as Draft, with every quote line on it.',
          ],
          picture: web(
            '/sales/rfqs',
            'A quote with the Create Order from Quote window open',
            [
              head('Quote QT-000087', {
                tag: tag('In progress', 'blue'),
                buttons: [
                  button('Send to customer', 1),
                  main('Create Order', 2),
                ],
              }),
              card(undefined, [
                lines(
                  ['Hotel Pillow – Standard', '40 × ₦36,000'],
                  ['Bath Towel – White', '60 × ₦6,500'],
                ),
              ]),
            ],
            {
              over: [
                dialog(
                  'Create Order from Quote',
                  'Creates a draft order and adds all quote items.',
                  [
                    fields(1, [
                      'Customer (optional)',
                      'Harbour View Suites',
                      3,
                    ]),
                    fields(
                      2,
                      ['Delivery', 'Delivery', 3],
                      ['Sales Channel', 'WhatsApp', 3],
                      ['Fulfillment Model', 'Payment First', 4],
                      ['Origin Inventory Location', 'Warehouse', 4],
                    ),
                  ],
                  button('Cancel'),
                  main('Create Order', 5),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Change a sent quote without telling the customer. Use Send again after any change.',
        'Make a second order by hand for a quote. Always use Create Order.',
      ],
      trouble: [
        [
          'The customer wants changes',
          'Edit the quote and send it again, before you create the order.',
        ],
        [
          'The quote has expired',
          'Check prices and stock again, then update the quote.',
        ],
      ],
      rules: [
        'Quotes are valid for {valid_days|Days a quote is valid|14} days.',
        'Discounts above {discount|Discount limit in percent|10}% need approval from {discount_by|Who approves discounts|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'The customer accepts your quote. What do you do?',
          options: [
            'Click Create Order on the quote',
            'Make a new order by hand with the same items',
            'Send the quote again',
          ],
          why: 'The order then has every line and price they agreed, and the quote shows as Converted.',
          hint: 'You don’t need to type anything twice.',
        },
        {
          ask: 'You change a quote the customer already has. What next?',
          options: [
            'Send it again so they have the new one',
            'Nothing, they can see it changed',
            'Create the order before they notice',
          ],
          why: 'They should always be agreeing to the price they can see.',
          hint: 'Which version does the customer have in front of them?',
        },
      ],
    },
    {
      code: 'S-05',
      title: 'Issue the invoice',
      when: 'The order is agreed and needs paying',
      aim: 'Every order is paid against an issued invoice. Issuing fixes its number and the bank account the customer pays into.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Invoices › the invoice'],
        ['Order stays', 'Draft until paid'],
        ['Next', 'S-06 Record a payment'],
      ],
      flow: {
        stages: ['Draft', 'Invoice issued', 'Paid', 'Fulfilled'],
        to: 'Invoice issued',
      },
      slides: [
        {
          title: 'Open the order’s invoice',
          points: [
            'Go to **Invoices** and open the **Draft** tab.',
            'Open the invoice whose **Order#** is your order number.',
            'Check the lines, prices, shipping and customer.',
          ],
          picture: web(
            '/sales/invoices',
            'The Invoices list on its Draft tab, with the order’s invoice ringed',
            [
              head('Invoices'),
              tabs('Draft', ['All', 'Draft', 'Issued', 'Partial', 'Paid'], 1),
              table(
                ['Customer', 'Order#', 'Status', 'Amount'],
                [
                  [
                    'Harbour View Suites',
                    cell('ORD-000214', { mark: 2 }),
                    tagCell('Draft', 'grey'),
                    cell('₦245,000', { mark: 3 }),
                  ],
                  [
                    'Amara Eze',
                    'ORD-000211',
                    tagCell('Draft', 'grey'),
                    '₦68,500',
                  ],
                  [
                    'Kelechi Obi',
                    'ORD-000209',
                    tagCell('Draft', 'grey'),
                    '₦132,000',
                  ],
                ],
                [1.5, 1.2, 0.8, 1],
              ),
            ],
            sales('Invoices'),
          ),
        },
        {
          title: 'Issue it',
          points: [
            'Wrong due date? Change it and click **Save**.',
            'Click **Issue invoice**.',
            'Pick the bank account the customer should pay into. It prints on the invoice and **can’t be changed after**.',
            'Click **Issue invoice**, then **Download PDF** and send it to the customer.',
          ],
          careful:
            'Invoices are not emailed by SalesCenta. You send the PDF yourself, on WhatsApp or by email.',
          picture: web(
            '/sales/invoices',
            'A draft invoice with the Issue invoice panel open and the main account picked',
            [
              head('Invoice INV-000188', {
                tag: tag('Draft'),
                buttons: [button('Save'), main('Issue invoice', 2)],
              }),
              card(undefined, [
                factsAcross(['Order', 'ORD-000214'], ['Due', '16 Dec 2026', 1]),
              ]),
              card(undefined, [
                lines(
                  ['Hotel Pillow – Standard', '₦156,000'],
                  ['Bath Towel – White', '₦84,000'],
                  ['Shipping', '₦5,000'],
                ),
              ]),
            ],
            {
              over: [
                panel(
                  'Issue invoice',
                  'Select the bank account to include on this invoice. This cannot be changed after issuing.',
                  [
                    choices(
                      {
                        title: 'Main account',
                        text: 'Sample Bank · Ivory Lane Ltd · 0012340417',
                        on: true,
                        mark: 3,
                      },
                      {
                        title: 'Projects account',
                        text: 'Sample Bank · Ivory Lane Ltd · 0012349920',
                      },
                    ),
                  ],
                  button('Cancel'),
                  main('Issue invoice', 4),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Issue an invoice before the order is final. Fix the order first.',
        'Pick an account the business doesn’t use for this store.',
      ],
      trouble: [
        [
          'The invoice shows the wrong lines',
          'Don’t issue it. Fix the order. The draft invoice follows the order.',
        ],
        [
          'It was issued with a mistake',
          'Tell your Sales Lead. Don’t take payment on a wrong invoice.',
        ],
      ],
      questions: [
        {
          ask: 'You issue an invoice. Who sends it to the customer?',
          options: [
            'You do, by sending them the PDF',
            'SalesCenta emails it for you',
            'The warehouse sends it with the goods',
          ],
          why: 'Download the PDF and send it on WhatsApp or by email.',
          hint: 'Issuing gives you something. What do you do with it?',
        },
        {
          ask: 'The draft invoice has the wrong items on it. What do you do?',
          options: [
            'Fix the order, and the draft invoice follows',
            'Issue it and explain to the customer',
            'Delete the order and start again',
          ],
          why: 'The draft invoice always copies the order, so fix it there.',
          hint: 'Where do the lines on a draft invoice come from?',
        },
      ],
    },
    {
      code: 'S-06',
      title: 'Record a bank transfer payment',
      when: 'Money has reached the business account',
      aim: 'Every transfer is recorded once, on the right invoice, with proof. The order then turns Paid and the warehouse can send it.',
      before: [
        'You have seen the money arrive in the business account.',
        'You have the bank’s transaction reference.',
        'The invoice is issued.',
      ],
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Invoices › the invoice'],
        ['Order becomes', 'Paid'],
        ['Checked by', 'Sales Lead, end of day'],
      ],
      flow: {
        stages: ['Draft', 'Invoice issued', 'Paid', 'Fulfilled'],
        to: 'Paid',
      },
      beforeNote: {
        title: 'A customer’s screenshot is not proof',
        text: 'Screenshots can be edited. Record a transfer only once it is seen in the business account.',
      },
      slides: [
        {
          title: 'Open the invoice',
          points: [
            'Go to **Invoices** and open the order’s invoice. Check the **Balance** is what you expect.',
            'Click **Record payment**.',
          ],
          picture: web(
            '/sales/invoices',
            'An issued invoice with a balance of ₦245,000 and the Record payment button',
            [
              head('Invoice INV-000188', {
                back: 'Back to invoices',
                tag: tag('Issued', 'blue'),
                buttons: [main('Record payment', 2), button('Download PDF')],
              }),
              card(undefined, [
                factsAcross(
                  ['Order', 'ORD-000214'],
                  ['Customer', 'Harbour View Suites'],
                  ['Balance', '₦245,000', 1],
                ),
              ]),
              card(undefined, [
                lines(
                  ['Hotel Pillow – Standard', '₦156,000'],
                  ['Bath Towel – White', '₦84,000'],
                  ['Shipping', '₦5,000'],
                  ['Total', '₦245,000', { strong: true }],
                ),
              ]),
            ],
            sales('Invoices'),
          ),
        },
        {
          title: 'Fill in the payment',
          points: [
            '**Method**: Bank transfer.',
            '**Received into**: the account the money landed in.',
            '**Amount**: what **actually arrived**, not what is owed.',
            '**Reference**: the bank’s transaction reference.',
            '**Evidence**: a screenshot of the credit from the business account.',
            'Click **Record**.',
          ],
          tip: 'Paid more than is owed? A tick box offers to keep the extra as store credit. Tick it only if the customer agrees.',
          picture: web(
            '/sales/invoices',
            'The Record payment panel with every field filled in',
            [
              head('Invoice INV-000188', { tag: tag('Issued', 'blue') }),
              card(undefined, [
                lines(['Total', '₦245,000'], ['Balance', '₦245,000']),
              ]),
            ],
            {
              over: [
                panel(
                  'Record payment',
                  'Record a payment against this invoice. Partial payments are supported.',
                  [
                    fields(
                      1,
                      ['Method', 'Bank transfer', 1],
                      [
                        'Received into',
                        'Main account',
                        2,
                        'Sample Bank ••••0417',
                      ],
                    ),
                    fields(
                      2,
                      ['Amount', '245000', 3],
                      ['Reference', 'TRF2612090088412', 4],
                    ),
                    file(
                      'bank-credit-ORD-000214.png',
                      'Receipt screenshot or bank slip PDF',
                      5,
                    ),
                  ],
                  button('Back'),
                  main('Record', 6),
                ),
              ],
            },
          ),
        },
        {
          title: 'Check it worked',
          points: [
            'Open the order. The status now says **Paid**.',
            'Payments shows the transfer and its reference, and **Outstanding** is ₦0.',
            '**Request Dispatch** appears, and **Fulfill Order** if your store allows it. Next: S-09.',
          ],
          tip: 'Part payment? The invoice shows **Partial** with the balance left, and the order stays Draft (S-07).',
          picture: web(
            '/sales/orders',
            'The order, now Paid, with the transfer listed and nothing outstanding',
            [
              head('Order ORD-000214', {
                tag: tag('Paid', 'green', 1),
                buttons: [
                  main('Request Dispatch', 3),
                  button('More actions ▾'),
                ],
              }),
              card(
                'Payments',
                [
                  lines(
                    [
                      'Bank Transfer · 9 Dec',
                      '₦245,000',
                      { small: 'Ref TRF2612090088412' },
                    ],
                    ['Paid', '₦245,000'],
                    ['Outstanding', '₦0', { strong: true }],
                  ),
                ],
                2,
              ),
            ],
            sales('Orders'),
          ),
        },
      ],
      never: [
        'Record a payment you have not seen in the business account.',
        'Type the amount owed when a different amount arrived.',
        'Record the same transfer twice. Check the invoice’s payments first.',
        'Record a second payment to fix a wrong one.',
      ],
      trouble: [
        [
          'The money isn’t in yet',
          'Don’t record it. Tell the customer it is pending and check again later.',
        ],
        [
          'Wrong amount or wrong invoice',
          'Stop. Send your Sales Lead the order number and reference the same day.',
        ],
        [
          'There’s no Record payment button',
          'The invoice may be a draft or kept in Zoho, or your role can’t record payments. Ask your Sales Lead.',
        ],
      ],
      rules: [
        'Transfers above ₦{limit|Transfers that need a check|500,000} are checked by {checker|Who checks large transfers|Sales Lead} before they are recorded.',
        'Payments are matched to the bank statement every day by {matcher|Who matches payments to the bank|Finance}.',
      ],
      questions: [
        {
          ask: 'A customer sends you a screenshot of their transfer. What do you do?',
          options: [
            'Check the money is in the business account first',
            'Record the payment and attach the screenshot',
            'Send the order to the warehouse',
          ],
          why: 'Screenshots can be edited. Only record money you have seen in the account.',
          hint: 'Screenshots can be edited, so they are not proof.',
        },
        {
          ask: 'The invoice is ₦245,000 but ₦200,000 arrived. What amount do you type?',
          options: [
            '₦200,000, what arrived',
            '₦245,000, what is owed',
            'Nothing until the rest arrives',
          ],
          why: 'The invoice then shows Partial, with the balance left to pay.',
          hint: 'Record each payment when it lands, for the amount that landed.',
        },
      ],
    },
    {
      code: 'S-07',
      title: 'Part payments and lay-buy',
      when: 'The customer pays in parts, or takes goods before paying',
      aim: 'Each part payment is recorded as it lands. Lay-buy, where goods go out before full payment, needs approval because it is credit.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Invoices, and Orders › More actions'],
        ['Lay-buy needs', 'Approval'],
        ['Checked by', 'Sales Lead, weekly'],
      ],
      slides: [
        {
          title: 'Part payments',
          points: [
            'Record each payment on the invoice when it arrives, for **the amount that arrived** (S-06).',
            'The invoice shows **Partial** and the balance. The order stays Draft and is not sent.',
            'When the last payment is recorded, the order turns **Paid**. Then send it (S-09).',
          ],
          picture: web(
            '/sales/invoices',
            'A part-paid invoice: ₦150,000 received and ₦95,000 still owed',
            [
              head('Invoice INV-000188', {
                back: 'Back to invoices',
                tag: tag('Partial', 'amber', 2),
                buttons: [main('Record payment')],
              }),
              card('Payments', [
                lines(
                  [
                    'Bank Transfer · 9 Dec',
                    '₦100,000',
                    { small: 'Ref TRF2612090088412', mark: 1 },
                  ],
                  [
                    'Bank Transfer · 11 Dec',
                    '₦50,000',
                    { small: 'Ref TRF2612110045190' },
                  ],
                ),
              ]),
              card(undefined, [
                lines(
                  ['Total', '₦245,000'],
                  ['Paid so far', '₦150,000'],
                  ['Balance', '₦95,000', { strong: true, mark: 3 }],
                ),
              ]),
            ],
            sales('Invoices'),
          ),
        },
        {
          title: 'Lay-buy: goods now, pay later',
          points: [
            'Get approval first. Then, on the order, open **More actions**.',
            'Choose **Convert to Lay-buy**.',
            'Click **Yes, convert to lay-buy**. The order says Lay-buy, and **Request Dispatch** becomes available (S-09).',
            'Record each later payment on the invoice. Chase the balance on the date agreed.',
          ],
          careful:
            'The goods leave before the money is in, so it is credit to the customer. Never use it to get an unpaid order out faster.',
          picture: web(
            '/sales/orders',
            'The More actions menu with Convert to Lay-buy, and its confirmation',
            [
              head('Order ORD-000214', {
                tag: tag('Draft'),
                buttons: [button('Edit order ▾'), button('More actions ▾', 1)],
              }),
              card(undefined, [
                lines(
                  ['Hotel Pillow – Standard', '4 × ₦39,000'],
                  ['Bath Towel – White', '12 × ₦7,000'],
                  ['Total', '₦245,000'],
                ),
              ]),
            ],
            {
              over: [
                menu(
                  { text: 'Hold stock' },
                  { text: 'Convert to Lay-buy', on: true, mark: 2 },
                  { text: 'Delete Order', red: true },
                ),
                dialog(
                  'Convert to lay-buy?',
                  'The customer will receive their items now and pay later. This is useful when a customer needs the goods before payment is complete.',
                  [],
                  button('Cancel'),
                  main('Yes, convert to lay-buy', 3),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Convert to lay-buy without approval.',
        'Send a part-paid order that isn’t lay-buy.',
        'Record the full amount when only part arrived.',
      ],
      trouble: [
        [
          'The customer stops paying',
          'Tell your Sales Lead at once, with the order number and balance.',
        ],
        [
          'The balance is paid in cash at a shop',
          'Record it on the invoice as Cash, with the receipt as evidence.',
        ],
      ],
      rules: [
        'Lay-buy is allowed for {allowed_for|Who lay-buy is for|Business customers} and approved by {approved_by|Who approves lay-buy|Sales Lead}.',
        'The balance is due within {due_days|Days to pay the balance|30} days.',
      ],
      questions: [
        {
          ask: 'Can you send a part-paid order that isn’t lay-buy?',
          options: [
            'No, not until it is paid in full',
            'Yes, once half is paid',
            'Yes, if the customer is a regular',
          ],
          why: 'Goods that leave before full payment are credit, and that is what lay-buy approval is for.',
          hint: 'What does the order status say while money is still owed?',
        },
        {
          ask: 'What must you have before converting an order to lay-buy?',
          options: [
            'Approval, as your company rules say',
            'The customer’s ID card',
            'A signed delivery note',
          ],
          why: 'Lay-buy is credit to the customer, so someone has to agree to it.',
          hint: 'The goods will leave before the money is in. Who should agree to that?',
        },
      ],
    },
    {
      code: 'S-08',
      title: 'Hold stock for a customer',
      when: 'Items must be kept before payment',
      aim: 'When a customer has committed but not paid in full, the items can be held so they’re not sold to someone else. Every hold is released when the sale is off.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Orders › More actions'],
        ['For', 'Payment First orders'],
        ['Checked by', 'Sales Lead, weekly'],
      ],
      slides: [
        {
          title: 'Hold the stock',
          points: [
            'Open the order. Check **Fulfils from** is where the stock should come from.',
            'Click **More actions**, then **Hold stock**.',
            'The order shows **Stock is held at** the location. A warning means some items are short there: tell the customer, or ask your Sales Lead about a transfer.',
          ],
          tip: 'Payment First orders hold nothing until dispatch. Holding keeps the items off sale, so they can’t be sold to someone else first.',
          picture: web(
            '/sales/orders',
            'The More actions menu with Hold stock, and the line that says stock is held',
            [
              head('Order ORD-000214', {
                tag: tag('Draft'),
                buttons: [button('Edit order ▾'), button('More actions ▾', 2)],
              }),
              card(undefined, [
                facts(
                  ['Order type', 'Payment First'],
                  ['Fulfils from', 'Warehouse', 1],
                ),
              ]),
              note('Stock is held at Warehouse.', 'green', 3),
            ],
            {
              ...sales('Orders'),
              over: [
                menu(
                  { text: 'Hold stock', on: true, mark: 2 },
                  { text: 'Convert to Lay-buy' },
                  { text: 'Delete Order', red: true },
                ),
              ],
            },
          ),
        },
        {
          title: 'Release it when the sale is off',
          points: [
            'Click **More actions**, then **Release stock**.',
            'Click **Yes, release stock**. The items go back on sale.',
          ],
          careful:
            'Holds never run out on their own. A forgotten hold hides stock from everyone else.',
          picture: web(
            '/sales/orders',
            'The window that asks you to confirm releasing held stock',
            [
              head('Order ORD-000214', {
                tag: tag('Draft'),
                buttons: [button('Edit order ▾'), button('More actions ▾', 1)],
              }),
              card(undefined, [
                facts(
                  ['Order type', 'Payment First'],
                  ['Fulfils from', 'Warehouse'],
                ),
              ]),
            ],
            {
              over: [
                menu(
                  { text: 'Release stock', on: true, mark: 1 },
                  { text: 'Convert to Lay-buy' },
                  { text: 'Delete Order', red: true },
                ),
                dialog(
                  'Release held stock?',
                  'The stock held for this order goes back on sale and can be sold to other orders.',
                  [],
                  button('Cancel'),
                  main('Yes, release stock', 2),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Hold stock for a customer who hasn’t committed.',
        'Leave a hold on an order the customer has dropped.',
      ],
      trouble: [
        [
          'Items are short at the location',
          'Change Fulfils from to where the stock is, or ask for a transfer.',
        ],
        [
          'There’s no Hold stock option',
          'Only Payment First orders with a Fulfils-from location can hold stock.',
        ],
      ],
      rules: [
        'Hold stock only after a deposit of {deposit|Deposit needed, in percent|30}%.',
        'Holds older than {hold_days|Days before a hold is reviewed|5} days are reviewed by {reviewed_by|Who reviews old holds|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'The customer changes their mind. What happens to the held stock?',
          options: [
            'It stays held until you release it',
            'It goes back on sale after a day',
            'It goes back on sale at closing time',
          ],
          why: 'Holds never run out on their own, so release the stock as soon as the sale is off.',
          hint: 'Does anything release a hold for you?',
        },
        {
          ask: 'Which orders can you hold stock on by hand?',
          options: [
            'Payment First orders',
            'Orders already fulfilled',
            'Any quote',
          ],
          why: 'Payment First orders hold nothing until dispatch, so you hold it when it’s needed.',
          hint: 'Which kind of order doesn’t reserve stock when you make it?',
        },
      ],
    },
    {
      code: 'S-09',
      title: 'Fulfil or send a paid order',
      when: 'The order is paid and ready to go',
      aim: 'A paid order leaves one of two ways: fulfilled straight from the order, or sent to the warehouse to pack and confirm.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Orders › the order'],
        ['Order becomes', 'Fulfilled, or Awaiting dispatch'],
        ['For', 'Paid or approved lay-buy orders'],
      ],
      flow: {
        stages: ['Draft', 'Invoice issued', 'Paid', 'Fulfilled'],
        to: 'Fulfilled',
      },
      slides: [
        {
          title: 'Fulfil it from the order',
          points: [
            'Check the delivery details, and that the stock is at **Fulfils from**.',
            'Hand over or pack the goods, then click **Fulfill Order**. Not there? Send it to the warehouse instead: that’s the next slide.',
            'Click **Yes, fulfill order**. Stock comes off and the order is **Fulfilled**.',
          ],
          picture: web(
            '/sales/orders',
            'A paid order with Fulfill Order pressed and its confirmation open',
            [
              head('Order ORD-000214', {
                tag: tag('Paid', 'green'),
                buttons: [button('Request Dispatch'), main('Fulfill Order', 2)],
              }),
              card(undefined, [
                facts(
                  ['Delivery', 'In store', 1],
                  ['Fulfils from', 'Lekki Store', 1],
                ),
              ]),
            ],
            {
              over: [
                dialog(
                  'Fulfill this order?',
                  'Stock will be deducted from inventory and the order will be marked as fulfilled.',
                  [],
                  button('Cancel'),
                  main('Yes, fulfill order', 3),
                ),
              ],
            },
          ),
        },
        {
          title: 'Or send it to the warehouse',
          points: [
            'Click **Request Dispatch**.',
            'Click **Yes, send to warehouse**. The order is **Awaiting dispatch** and the warehouse is emailed.',
            'It turns **Fulfilled** when they confirm it has left.',
          ],
          tip: 'Something changed? Before the warehouse confirms, use **Cancel Dispatch Request**, make the change (S-10) and send it again.',
          picture: web(
            '/sales/orders',
            'A paid order with Request Dispatch pressed and the Send to warehouse window open',
            [
              head('Order ORD-000214', {
                tag: tag('Paid', 'green'),
                buttons: [
                  main('Request Dispatch', 1),
                  button('More actions ▾'),
                ],
              }),
              card(undefined, [
                facts(
                  ['Delivery', 'Delivery · Lagos'],
                  ['Fulfils from', 'Warehouse'],
                ),
              ]),
            ],
            {
              over: [
                dialog(
                  'Send to warehouse?',
                  'The warehouse team will be notified to pack and dispatch this order. You can cancel the request if needed before they confirm it.',
                  [],
                  button('Cancel'),
                  main('Yes, send to warehouse', 2),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Fulfil before the goods have actually left your hands.',
        'Request dispatch for an order that isn’t paid or approved lay-buy.',
      ],
      trouble: [
        [
          'The warehouse says it is short',
          'They tell you or your Sales Lead. Agree a new date with the customer.',
        ],
        [
          'You fulfilled it by mistake',
          'Tell your Sales Lead at once. Goods still here go back through a return.',
        ],
      ],
      questions: [
        {
          ask: 'When do you click “Yes, fulfill order”?',
          options: [
            'After the goods are handed over or packed to go',
            'As soon as the customer pays',
            'Before you check the stock',
          ],
          why: 'Clicking it takes the stock off, so it must match what really left.',
          hint: 'What does that button do to the stock count?',
        },
        {
          ask: 'The Fulfill Order button isn’t there. What do you do?',
          options: [
            'Click Request Dispatch to send it to the warehouse',
            'Cancel the order and make a new one',
            'Hand over the goods and leave the order as it is',
          ],
          why: 'Your store may send everything through the warehouse, or the stock is somewhere else.',
          hint: 'There’s a second way for a paid order to leave.',
        },
      ],
    },
    {
      code: 'S-10',
      title: 'Change an order',
      when: 'Items, price, discount, shipping or delivery change',
      aim: 'Orders can change freely until they are paid. After that, any change in the total has to be settled with the customer.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Orders › the order'],
        ['Freely editable', 'Draft and Lay-buy'],
        ['Checked by', 'Sales Lead'],
      ],
      slides: [
        {
          title: 'Before it is paid',
          points: [
            'Click **Edit order** for the changes you can make.',
            'Choose **Add Item**, **Discount** or **Shipping**.',
            'Pencils change the channel, the delivery method and where it ships from.',
            'Change a line’s quantity or price on the line itself. Change prices only within your company rules.',
          ],
          tip: 'A draft invoice follows the order. If the invoice was already **issued**, ask your Sales Lead before you change anything.',
          picture: web(
            '/sales/orders',
            'The Edit order menu, the pencils beside the order details and a line’s price',
            [
              head('Order ORD-000214', {
                tag: tag('Draft'),
                buttons: [button('Edit order ▾', 1), button('More actions ▾')],
              }),
              card(undefined, [
                facts(
                  ['Channel', 'WhatsApp', undefined, 'edit'],
                  ['Delivery', 'Delivery · Lagos', 3, 'edit'],
                  ['Fulfils from', 'Warehouse', undefined, 'edit'],
                ),
              ]),
              card(undefined, [
                lines(
                  ['Hotel Pillow – Standard', '4 × ₦39,000', { mark: 4 }],
                  ['Bath Towel – White', '12 × ₦7,000'],
                ),
              ]),
            ],
            {
              over: [
                menu(
                  { text: 'Add Item', on: true, mark: 2 },
                  { text: 'Discount' },
                  { text: 'Shipping' },
                ),
              ],
            },
          ),
        },
        {
          title: 'After it is paid',
          points: [
            '**Paid**: a new item, a discount or a shipping change makes a difference to what they paid. SalesCenta asks what to do with it.',
            'If they now owe more, the order is left owing it. If they paid too much, it is kept as **store credit**.',
            '**Awaiting dispatch**: cancel the dispatch request first (S-09).',
            '**Fulfilled**: only the customer can be changed. Goods coming back follow S-11.',
          ],
          picture: web(
            '/sales/orders',
            'What can change at each stage of an order',
            [
              head('What you can change'),
              table(
                ['The order is', 'You can change', 'Then'],
                [
                  [
                    tagCell('Paid', 'green', 1),
                    'Items, discount, shipping',
                    cell('Owed, or store credit', { mark: 2 }),
                  ],
                  [
                    tagCell('Awaiting dispatch', 'blue', 3),
                    'Nothing yet',
                    'Cancel the request first',
                  ],
                  [
                    tagCell('Fulfilled', 'grey', 4),
                    'The customer only',
                    'Returns: S-11',
                  ],
                ],
                [1.2, 1.3, 1.3],
              ),
            ],
            sales('Orders'),
          ),
        },
      ],
      never: [
        'Change a price or discount above your limit.',
        'Change an order in a way the customer hasn’t agreed to.',
        'Delete a Draft order that a customer is still waiting on.',
      ],
      trouble: [
        [
          'They want something swapped after paying',
          'Use a return with an exchange.',
        ],
        [
          'The total no longer matches what they paid',
          'Stop and tell your Sales Lead before recording anything.',
        ],
      ],
      rules: [
        'Price changes above {price|Price change limit in percent|5}% and discounts above {discount|Discount limit in percent|10}% need approval from {approver|Who approves them|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'An order is Paid and the customer wants one more item. What can you do?',
          options: [
            'Add the item, and they pay the difference',
            'Nothing, paid orders can’t change',
            'Lower the shipping fee to cover it',
          ],
          why: 'The order is left owing the difference until they pay it.',
          hint: 'A paid order can still change. What happens to the difference?',
        },
        {
          ask: 'The invoice is already issued and the customer wants a change. What first?',
          options: [
            'Ask your Sales Lead',
            'Change the order and say nothing',
            'Issue a second invoice',
          ],
          why: 'An issued invoice has a fixed number and may already be with the customer.',
          hint: 'The customer may already have that invoice.',
        },
      ],
    },
    {
      code: 'S-11',
      title: 'Returns, exchanges and refunds',
      when: 'Goods come back or money goes back',
      aim: 'Goods coming back are recorded line by line: what happens to each item and what the customer gets.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Orders › the order › Return'],
        ['For', 'Fulfilled orders'],
        ['Needs', 'Approval'],
      ],
      slides: [
        {
          title: 'Start the return',
          points: [
            'Open the fulfilled order and click **Return**.',
            'Tick the lines coming back, with the quantity and the reason.',
            'Click **Start return**.',
          ],
          picture: web(
            '/sales/orders',
            'The Start a return panel with one line ticked and a reason',
            [
              head('Order ORD-000198', {
                tag: tag('Fulfilled', 'grey'),
                buttons: [button('Return', 1), button('Refund')],
              }),
              card(undefined, [
                lines(
                  ['Down Pillow – King', '2 × ₦52,000'],
                  ['Bath Towel – White', '4 × ₦7,000'],
                ),
              ]),
            ],
            {
              over: [
                panel(
                  'Start a return',
                  undefined,
                  [
                    checks(
                      ['Down Pillow – King', true, 2],
                      ['Bath Towel – White', false],
                    ),
                    fields(
                      1,
                      ['Quantity', '1 of 2', 2],
                      ['Reason', 'Wrong size', 2],
                    ),
                  ],
                  button('Cancel'),
                  main('Start return', 3),
                ),
              ],
            },
          ),
        },
        {
          title: 'Return, or the Refund button?',
          points: [
            'Anything partial, or a swap, uses **Return**.',
            '**Refund** is for a whole order coming back, with no line detail.',
            'Refund **does not move money**. Pay the customer back outside SalesCenta, then note the reference.',
          ],
          picture: web(
            '/sales/orders',
            'The Return and Refund buttons, with the window that refunds a whole order',
            [
              head('Order ORD-000198', {
                tag: tag('Fulfilled', 'grey'),
                buttons: [button('Return', 1), button('Refund', 2)],
              }),
              card(undefined, [
                lines(
                  ['Down Pillow – King', '2 × ₦52,000'],
                  ['Bath Towel – White', '4 × ₦7,000'],
                ),
              ]),
            ],
            {
              over: [
                dialog(
                  'Refund the whole order?',
                  'Pay the customer back yourself. SalesCenta only marks the order as refunded.',
                  [note('Bank refund ref: TRF2612140071', 'amber', 3)],
                  button('Cancel'),
                  main('Yes, refund the whole order'),
                ),
              ],
            },
          ),
        },
        {
          title: 'Process it when the goods are back',
          points: [
            'For each item, choose what happens to it: **Restock** if it can be sold again.',
            '**Give it as**: Refund, Store credit, Exchange or No payout.',
            'Exchange: pick the replacement and where it comes from.',
            'Click **Confirm & process**.',
          ],
          tip: 'If the order was invoiced, a credit note is issued for you. Store credit stays on the customer’s record for their next order.',
          picture: web(
            '/sales/orders',
            'The Process return page, restocking a pillow and exchanging it',
            [
              head('Process return', {
                back: 'Back to order',
                tag: tag('Requested', 'amber'),
              }),
              card(undefined, [
                lines([
                  'Down Pillow – King',
                  '1 of 2',
                  { small: 'Reason: wrong size', strong: true },
                ]),
                pick('Restock', ['Restock', 'Missing', 'Discard', 'Other'], {
                  label: 'The item',
                  mark: 1,
                }),
                pick(
                  'Exchange',
                  ['Refund', 'Store credit', 'Exchange', 'No payout'],
                  { label: 'Give it as', mark: 2 },
                ),
                fields(
                  2,
                  ['Replacement', 'Pillow – Standard × 2', 3],
                  ['Replacement from', 'Lekki Store', 3],
                ),
              ]),
              buttons(button('Cancel'), main('Confirm & process', 4)),
            ],
            sales('Orders'),
          ),
        },
      ],
      never: [
        'Process a return before the goods are back and checked.',
        'Restock damaged items.',
        'Promise a refund before approval.',
      ],
      trouble: [
        [
          'The price differs on an exchange',
          'Ask your Sales Lead how to settle the difference.',
        ],
        [
          'A return was started by mistake',
          'Tell your Sales Lead. Don’t process it.',
        ],
      ],
      rules: [
        'Returns are accepted within {return_days|Days to return goods|7} days.',
        'Refunds are approved by {refund_by|Who approves refunds|Sales Lead}; exchanges by {exchange_by|Who approves exchanges|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'You click Refund on an order. Has the customer got their money?',
          options: [
            'No, you still have to pay them outside SalesCenta',
            'Yes, it goes back to their bank',
            'Yes, as store credit',
          ],
          why: 'SalesCenta records the refund. The money is a separate bank payment.',
          hint: 'Recording something and paying someone are two different steps.',
        },
        {
          ask: 'A pillow comes back torn. What do you choose for it?',
          options: ['Discard', 'Restock', 'No payout'],
          why: 'Restock puts it back on sale, so it’s only for items fit to sell.',
          hint: 'Would you sell it to the next customer?',
        },
      ],
    },
    {
      code: 'S-12',
      title: 'Answer chats and take handovers',
      when: 'A shopper is waiting in Chats',
      aim: 'Shoppers on the website chat with Temi first. When Temi hands over, a person replies quickly, in the same chat.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Chats'],
        ['Alerts', 'Bell at once, email after 5 minutes'],
        ['Checked by', 'Sales Lead'],
      ],
      slides: [
        {
          title: 'Pick up a handover',
          points: [
            'Open **Chats › Needs you**. Read why Temi passed it on.',
            'Click **Take over** if Temi is still answering.',
            'Reply. The customer’s phone, email and latest orders are beside the chat.',
          ],
          tip: 'Temi is the website’s shopping assistant. It answers product and order questions, and hands over what needs a person: trade prices, complaints and special orders.',
          picture: web(
            '/chats',
            'A chat Temi handed over, asking for a trade price on 40 pillows',
            [
              head('Website visitor', {
                tag: tag('Guest'),
                buttons: [button('Take over', 2), button('Close')],
              }),
              tabs('Needs you', ['Needs you', 'Temi', 'Team', 'All'], 1),
              chat(
                [
                  'note',
                  'Temi passed this to you: asking for a trade price on 40 pillows.',
                ],
                [
                  'them',
                  'Hi, do you do discounts for hotels? We need 40 standard pillows.',
                ],
                [
                  'temi',
                  'I’ll pass you to the team for a trade price. Someone will reply here shortly.',
                ],
                [
                  'us',
                  'Hello, yes we do. Can I take your name and email? I’ll send a quote today.',
                ],
              ),
              search('Type a reply…', 3),
            ],
            sales('Chats'),
          ),
        },
        {
          title: 'Finish it',
          points: [
            'Turn a buying chat into a **quote** (S-04) or an **order** (S-03) while the customer is there.',
            '**Hand back to Temi** if the customer only needs general help.',
            '**Close** it when it is done, if your role shows Close.',
          ],
          picture: web(
            '/chats',
            'A chat that ended in a quote, with Hand back to Temi and Close',
            [
              head('Ngozi Adeyemi', {
                buttons: [button('Hand back to Temi', 2), button('Close', 3)],
              }),
              chat(
                [
                  'them',
                  'It’s Ngozi at Harbour View Suites. Can you do 40 pillows for Friday?',
                ],
                [
                  'us',
                  'Yes. I’ve just emailed you quote QT-000087 with the trade price.',
                ],
                ['them', 'Got it, thank you!'],
              ),
              card('Made from this chat', [
                lines(['Quote QT-000087', '₦1,440,000', { mark: 1 }]),
              ]),
            ],
            sales('Chats'),
          ),
        },
      ],
      never: [
        'Promise stock or a price you haven’t checked.',
        'Leave a chat you took over without a reply.',
        'Ask for card details in a chat.',
      ],
      trouble: [
        [
          'You can’t reply',
          'Your role can read chats only. Ask your Sales Lead.',
        ],
        [
          'The customer is angry',
          'Stay factual, take their order number, and pass it to your Sales Lead.',
        ],
      ],
      rules: [
        'Handovers are answered within {minutes|Minutes to answer a handover|10} minutes during opening hours ({hours|Opening hours|9 am to 6 pm, Monday to Saturday}).',
      ],
      questions: [
        {
          ask: 'A shopper offers to send their card number in the chat. What do you do?',
          options: [
            'Tell them not to, and send an invoice to pay instead',
            'Take it and type it into their notes',
            'Ask for the expiry date too',
          ],
          why: 'Card details never belong in a chat or in notes.',
          hint: 'Who else can read that chat?',
        },
        {
          ask: 'You took over a chat, and now they only want opening hours. What can you do?',
          options: [
            'Hand back to Temi',
            'Leave it without a reply',
            'Make a quote',
          ],
          why: 'Temi can answer general questions, and you’re free for the next handover.',
          hint: 'Who answers general questions on the website?',
        },
      ],
    },
    {
      code: 'S-13',
      title: 'Follow-ups',
      when: 'A lead needs chasing',
      aim: 'Every lead lives in Sales CRM with a next step and a date, so nobody waits on a promised call.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Sales CRM › Follow-ups and Pipeline'],
        ['Rhythm', 'Every morning'],
        ['Checked by', 'Sales Lead, weekly'],
      ],
      slides: [
        {
          title: 'Work your list',
          points: [
            'Go to **Sales CRM › Follow-ups** and choose **My follow-ups**.',
            'Work through **Due**: call, message or send what you promised.',
            'Mark it **Done**, or **Snooze** it to a real new date.',
          ],
          picture: web(
            '/crm',
            'My follow-ups on the Due tab, with two calls to make today',
            [
              head('Follow-ups', { buttons: [button('New deal')] }),
              chips(
                'My follow-ups',
                ['My follow-ups', 'Everyone’s follow-ups'],
                1,
              ),
              tabs('Due', ['Due', 'Upcoming', 'Done'], 2),
              table(
                ['Deal', 'Next step', 'Due', ''],
                [
                  [
                    'Harbour View – 40 pillows',
                    'Call about quote',
                    'Today',
                    cell('Done', { mark: 3 }),
                  ],
                  ['Lekki Spa – towels', 'Send samples', 'Today', 'Snooze'],
                  ['Ikoyi Clinic – linens', 'Visit', 'Today', 'Snooze'],
                ],
                [1.6, 1.2, 0.7, 0.8],
              ),
            ],
            sales('Sales CRM'),
          ),
        },
        {
          title: 'Keep each deal honest',
          points: [
            'Open the deal and log what happened in **What to log**: a call, WhatsApp, visit or note.',
            'Set the next follow-up date before you leave the deal.',
            'Move it to the right stage. **Mark won** when the order is in, or **Mark lost** with the reason.',
            'New lead? **Sales CRM › New deal**, with the customer and what they want.',
          ],
          picture: web(
            '/crm',
            'A deal with a call being logged and the next follow-up set',
            [
              head('Harbour View – 40 pillows', {
                back: 'Pipeline',
                buttons: [button('Mark lost'), main('Mark won', 3)],
              }),
              card(undefined, [
                pick('Call', ['Note', 'Call', 'WhatsApp', 'Visit', 'Email'], {
                  label: 'What to log',
                  mark: 1,
                }),
                note(
                  'Spoke to Ngozi. They’ll confirm on Friday once the manager signs off.',
                ),
                fields(
                  2,
                  ['Next step', 'Call about sign-off', 2],
                  ['When', 'Friday 12 Dec', 2],
                ),
                buttons(main('Save')),
              ]),
            ],
            sales('Sales CRM'),
          ),
        },
      ],
      never: [
        'Leave an open deal with no next follow-up date.',
        'Snooze without a reason, again and again.',
        'Keep a lead only in your phone.',
      ],
      trouble: [
        [
          'The customer has gone quiet',
          'Log it, set one more follow-up, then mark it lost with the reason.',
        ],
        [
          'The deal belongs to someone else',
          'Add yourself to it, or ask your Sales Lead to move it.',
        ],
      ],
      rules: [
        'Every open deal is followed up at least every {every_days|Days between follow-ups|7} days.',
        'Deals over ₦{deal_size|Deals that get a review|1,000,000} are reviewed by {reviewed_by|Who reviews large deals|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'You’ve just called a lead. What do you do before leaving the deal?',
          options: [
            'Log the call and set the next follow-up date',
            'Close the page, you’ll remember',
            'Mark it won',
          ],
          why: 'If you’re away tomorrow, anyone can see what happened and what’s next.',
          hint: 'How will anyone else know what was said?',
        },
        {
          ask: 'When do you mark a deal won?',
          options: [
            'When the order is in',
            'When the customer sounds keen',
            'When you send the quote',
          ],
          why: 'Won means there’s an order, so the numbers can be trusted.',
          hint: 'What can’t they change their mind about?',
        },
      ],
    },
  ],
};
