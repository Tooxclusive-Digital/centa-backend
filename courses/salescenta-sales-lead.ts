import {
  web,
  paper,
  lead,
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
  checks,
  stats,
  bars,
  note,
  card,
  split,
  dialog,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/** From the SalesCenta Sales Lead SOP, version 1.0, December 2026, with
 * SalesCenta's screens as they were on 21 December. */
export const salescentaSalesLead: CourseSource = {
  slug: 'salescenta-sales-lead',
  title: 'SalesCenta: Sales Lead',
  category: 'Sales',
  summary:
    'How sales leads run a shop or sales team: checking the day’s money, keeping stock where it sells, approving exceptions and keeping follow-ups moving.',
  audience: 'Sales Lead. Take the Sales course first',
  suggestedRoles: ['sales lead', 'sales supervisor', 'shop manager'],
  colour: 'blue',
  addedOn: '2026-12-21',
  sample: 'L-02',
  lessons: [
    {
      code: 'L-01',
      title: 'Morning review',
      when: 'Start of every day',
      aim: 'Fifteen minutes at the start of the day to see what is waiting, who owes money and what stock is needed, then give each item an owner.',
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Home, Orders, Invoices, Sales CRM'],
        ['Takes', '15 minutes'],
        ['Then', 'Brief the team'],
      ],
      slides: [
        {
          title: 'Read Needs you on Home',
          points: [
            'Open **Home**. **Needs you** shows what is waiting: orders on hold, orders to fulfil, dispatch requests, follow-ups due and new quotes.',
            'Click each one and give it **an owner for today**.',
          ],
          picture: web(
            '',
            'Home with the Needs you figures: orders on hold, to fulfil, dispatch requests and follow-ups',
            [
              head('Home'),
              card(
                'Needs you',
                [
                  stats(
                    ['Orders on hold', '4'],
                    ['Orders to fulfil', '2'],
                    ['Dispatch requests', '3'],
                  ),
                  stats(
                    ['Follow-ups due', '7', 'Ada 4, Femi 3', 2],
                    ['New quotes', '2', 'Tolu', 2],
                  ),
                ],
                1,
              ),
              card('Sales today', [
                stats(['Taken so far', '₦1,284,500'], ['Orders', '11']),
              ]),
            ],
            lead('Home'),
          ),
        },
        {
          title: 'Money owed',
          points: [
            '**Invoices › Issued** and **Partial**: who still owes, and since when.',
            '**Orders › Lay-buy**: balances due this week. Chase them, or ask the owner to.',
            '**Orders › Draft**: anything older than your company limit is chased or cancelled (L-06).',
          ],
          picture: web(
            '/sales/invoices',
            'Part-paid invoices with their balances, and the orders to chase',
            [
              head('Invoices'),
              tabs('Partial', ['All', 'Draft', 'Issued', 'Partial', 'Paid'], 1),
              table(
                ['Customer', 'Issued', 'Amount', 'Balance Due'],
                [
                  [
                    'Harbour View Suites',
                    '2 Dec',
                    '₦245,000',
                    cell('₦95,000', { red: true }),
                  ],
                  [
                    'Ikoyi Clinic',
                    '5 Dec',
                    '₦410,000',
                    cell('₦205,000', { red: true }),
                  ],
                ],
                [1.5, 0.7, 1, 1],
              ),
              card('In Orders', [
                lines(
                  ['Lay-buy, due this week', '3', { mark: 2 }],
                  ['Draft, older than 7 days', '2', { mark: 3 }],
                ),
              ]),
            ],
            lead('Invoices'),
          ),
        },
        {
          title: 'Stock and sends',
          points: [
            'Orders **awaiting dispatch** for more than a day: ask the warehouse why.',
            'Anything your shop is short of for today’s orders: request it now (L-03).',
            'Transfers coming to your shop today: make sure someone can receive them (L-04).',
          ],
          picture: web(
            '/sales/orders',
            'Orders awaiting dispatch, with one from two days ago, and a transfer arriving today',
            [
              head('Orders'),
              tabs('Awaiting dispatch', [
                'All',
                'Paid',
                'Awaiting dispatch',
                'Fulfilled',
              ]),
              table(
                ['Order', 'Requested', 'From', 'Status'],
                [
                  [
                    'ORD-000203',
                    cell('2 days ago', { red: true, mark: 1 }),
                    'Warehouse',
                    tagCell('Awaiting dispatch', 'blue'),
                  ],
                  [
                    'ORD-000214',
                    'Today 10:12',
                    'Warehouse',
                    tagCell('Awaiting dispatch', 'blue'),
                  ],
                ],
                [1.1, 1, 0.9, 1.3],
              ),
              card('Your shop today', [
                lines(
                  [
                    'Hotel Pillow: 3 left, 8 ordered',
                    'Request stock',
                    { mark: 2 },
                  ],
                  ['Transfer from Warehouse', 'Arriving today', { mark: 3 }],
                ),
              ]),
            ],
            lead('Orders'),
          ),
        },
      ],
      rules: [
        'The morning review is done by {done_by|Who does it|Sales Lead} before {done_before|Finished before|9:00 am}. The team brief is at {brief_at|Team brief time|9:15 am}.',
      ],
      questions: [
        {
          ask: 'You find four orders on hold. What’s the point of the review?',
          options: [
            'To give each one an owner for today',
            'To fix all four yourself',
            'To count them for the weekly report',
          ],
          why: 'The review takes fifteen minutes because the team does the work after it.',
          hint: 'It only takes fifteen minutes. What can you finish in that time?',
        },
        {
          ask: 'An order has been awaiting dispatch since the day before yesterday. What do you do?',
          options: [
            'Ask the warehouse why',
            'Cancel the order',
            'Wait, it will go out soon',
          ],
          why: 'More than a day usually means something is short or missing.',
          hint: 'Who knows why it hasn’t left?',
        },
      ],
    },
    {
      code: 'L-02',
      title: 'End-of-day payment check',
      when: 'Before the shop closes',
      aim: 'Every payment recorded today is matched to money actually received. It’s the one check that catches a mistaken or false payment before goods leave.',
      before: [
        'You have the bank statement or bank app open.',
        'Each till has been closed.',
      ],
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Payments'],
        ['Takes', '10 to 20 minutes'],
        ['Needs', 'The bank statement or bank app'],
      ],
      slides: [
        {
          title: 'Match every transfer',
          points: [
            'Go to **Payments › All Payments** and pick your shop in the location filter.',
            'With the bank statement open, find each of today’s bank transfers on it: same amount, same account (shown under the method), same reference.',
            'Anything you can’t match: **View** it, check the evidence, and ask who recorded it.',
          ],
          picture: web(
            '/sales/payments-received',
            'Today’s payments at one shop, with a bank transfer to match to the statement',
            [
              head('Payments', { buttons: [button('Lekki Store ▾', 1)] }),
              chips('All Payments', ['All Payments', 'Pending Bank Transfers']),
              table(
                ['Date', 'Method', 'Amount', ''],
                [
                  [
                    '9 Dec',
                    cell('Bank transfer', { small: 'Main account', mark: 2 }),
                    '₦245,000',
                    cell('View', { mark: 3 }),
                  ],
                  [
                    '9 Dec',
                    cell('Card (POS machine)', { small: 'Shop POS account' }),
                    '₦32,500',
                    'View',
                  ],
                  ['9 Dec', cell('Cash'), '₦18,000', 'View'],
                ],
                [0.7, 1.7, 1, 0.6],
              ),
            ],
            lead('Payments'),
          ),
        },
        {
          title: 'Check the till close',
          points: [
            'Each till was closed the right way (Till T-08): cash matches the cash payments, and card matches the POS machine report.',
            '**Sign** the close sheet.',
            'Chase any difference **today**, not next week.',
          ],
          picture: paper(
            'A close sheet that matches on card and is ₦500 short on cash, waiting for the lead to sign',
            [
              head('Close sheet · Lekki Store'),
              table(
                ['Method', 'SalesCenta', 'Counted', 'Difference'],
                [
                  [
                    cell('Cash, after the float', { mark: 1 }),
                    '₦18,000',
                    '₦17,500',
                    cell('−₦500', { red: true, mark: 3 }),
                  ],
                  ['Card, POS report', '₦32,500', '₦32,500', '0'],
                ],
                [1.6, 1, 1, 0.9],
              ),
              fields(2, ['Cashier', 'Ada O.'], ['Sales Lead', 'Tolu B.', 2]),
            ],
          ),
        },
        {
          title: 'Online transfers',
          points: [
            'Open **Pending Bank Transfers**: customers who paid by transfer at the online checkout and sent proof.',
            'Check each one on the bank statement.',
            'Then click **Review on order**.',
          ],
          picture: web(
            '/sales/payments-received',
            'Pending bank transfers from the online store, each with a Review on order link',
            [
              head('Payments'),
              chips(
                'Pending Bank Transfers',
                ['All Payments', 'Pending Bank Transfers'],
                1,
              ),
              table(
                ['Order', 'Amount', 'Reference', 'Action'],
                [
                  [
                    'ORD-000226',
                    '₦54,000',
                    cell('TRF26120901', { mark: 2 }),
                    cell('Review on order', { mark: 3 }),
                  ],
                  ['ORD-000228', '₦19,500', 'TRF26120917', 'Review on order'],
                ],
                [1, 0.8, 1.2, 1.2],
              ),
            ],
            lead('Payments'),
          ),
        },
      ],
      never: [
        'Sign off a day with a payment you couldn’t match.',
        'Fix a wrong payment by recording another one.',
      ],
      trouble: [
        [
          'A payment is recorded but the money isn’t in',
          'Tell the recorder and your manager the same day. Hold dispatch of that order.',
        ],
        [
          'Money is in but no payment is recorded',
          'Find the order by amount or reference and record it.',
        ],
      ],
      rules: [
        'Unmatched payments go to {goes_to|Who unmatched payments go to|Finance} the same day. The day is signed off by {signed_by|Who signs off the day|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'A ₦245,000 transfer is recorded but isn’t on the statement. What do you do first?',
          options: [
            'Hold the order’s dispatch and ask who recorded it',
            'Sign off the day and check tomorrow',
            'Record a second payment of ₦0',
          ],
          why: 'If the money never came, the goods must not leave.',
          hint: 'What could leave the building before you find out?',
        },
        {
          ask: 'What must match for each transfer?',
          options: [
            'Amount, account and reference',
            'The amount only',
            'The customer’s name only',
          ],
          why: 'Two customers can pay the same amount on the same day.',
          hint: 'Could two transfers today be for the same amount?',
        },
      ],
    },
    {
      code: 'L-03',
      title: 'Request stock for your shop',
      when: 'Your shop is running low',
      aim: 'A shop that is running low asks for stock through SalesCenta, so the warehouse sees it, sends it, and both counts stay right.',
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Transfers › Request stock'],
        ['Transfer starts as', 'Requested'],
        ['Then', 'Inventory Manager accepts and sends'],
      ],
      flow: {
        stages: ['Requested', 'Accepted', 'In transit', 'Received'],
        to: 'Requested',
      },
      slides: [
        {
          title: 'Ask for the stock',
          points: [
            '**From**: the location that has it. **To** is your shop.',
            '**Notes**: why and by when, with the order number if it is for one.',
            '**Add item** for each product, and the quantity you need.',
            'Click **Send request**.',
          ],
          picture: web(
            '/inventory/transfers/request',
            'The Request stock page, asking the warehouse for pillows and towels',
            [
              head('Request stock', { back: 'Back to transfers' }),
              card(undefined, [
                fields(2, ['From', 'Warehouse', 1], ['To', 'Lekki Store', 1]),
                fields(1, [
                  'Notes',
                  'For Saturday’s hotel order, ORD-000214',
                  2,
                ]),
                table(
                  ['Item', 'Quantity'],
                  [
                    ['Hotel Pillow – Standard', cell('24', { mark: 3 })],
                    ['Bath Towel – White', '60'],
                  ],
                  [2, 0.7],
                ),
                buttons(button('Cancel'), main('Send request', 4)),
              ]),
            ],
            lead('Transfers'),
          ),
        },
        {
          title: 'Follow it',
          points: [
            'It shows under **Transfers › Requests** until the other side accepts it.',
            'It says **In transit** once it is sent. When it arrives, receive it the same day (L-04).',
            '**Declined?** The note says why. Agree what to do with the Inventory Manager.',
          ],
          picture: web(
            '/inventory/transfers',
            'The Transfers list with a request waiting, one in transit and one declined',
            [
              head('Transfers', {
                buttons: [button('Request stock'), main('Create transfer')],
              }),
              tabs(
                'Requests',
                ['All', 'Requests', 'Incoming', 'Outgoing', 'In transit'],
                1,
              ),
              table(
                ['Transfer', 'From', 'To', 'Status'],
                [
                  [
                    'TRF-0061',
                    'Warehouse',
                    'Lekki Store',
                    tagCell('Requested', 'amber'),
                  ],
                  [
                    'TRF-0058',
                    'Warehouse',
                    'Lekki Store',
                    tagCell('In transit', 'blue', 2),
                  ],
                  [
                    'TRF-0055',
                    'Abuja Store',
                    'Lekki Store',
                    tagCell('Declined', 'red', 3),
                  ],
                ],
                [1, 1, 1, 1],
              ),
              note('Declined: needed for Abuja’s own orders this week.', 'red'),
            ],
            lead('Transfers'),
          ),
        },
      ],
      never: [
        'Ask for more than the shop can sell or store.',
        'Move stock by hand without a transfer. The counts at both places go wrong.',
      ],
      trouble: [
        [
          'It’s urgent',
          'Send the request, then call the Inventory Manager. The request is still the record.',
        ],
        [
          'You asked for the wrong item or quantity',
          'Ask the Inventory Manager to decline it, then send a new one.',
        ],
      ],
      rules: [
        'Requests sent before {cut_off|Cut-off time|12 noon} go out the same day. Minimum stock for this shop is set by {set_by|Who sets minimum stock|Inventory Manager}.',
      ],
      questions: [
        {
          ask: 'You need ten pillows this afternoon. What do you do?',
          options: [
            'Send the request, then call the Inventory Manager',
            'Only call, it’s faster',
            'Drive over and take them',
          ],
          why: 'The call makes it fast. The request keeps both counts right.',
          hint: 'What keeps the stock count right at both places?',
        },
        {
          ask: 'Your request was declined. Where do you find out why?',
          options: [
            'In the note on the request',
            'On the close sheet',
            'In Analytics',
          ],
          why: 'Then agree what to do with the Inventory Manager.',
          hint: 'The other side writes something when they decline.',
        },
      ],
    },
    {
      code: 'L-04',
      title: 'Receive a transfer at your shop',
      when: 'Stock arrives from another location',
      aim: 'Stock sent to your shop only counts as yours once it is received. Count it, and record exactly what arrived and what was damaged.',
      before: [
        'The delivery is in your shop.',
        'You have counted it against the transfer, item by item.',
      ],
      facts: [
        ['Who', 'Sales Lead, Inventory Manager'],
        ['Where', 'Transfers › Incoming'],
        ['Transfer ends as', 'Completed'],
        ['Takes', 'As long as the count'],
      ],
      flow: {
        stages: ['Requested', 'Accepted', 'In transit', 'Received'],
        to: 'Received',
      },
      beforeNote: {
        title: 'Count it, don’t copy it',
        text: 'Record what is in front of you, not what the transfer says. That’s how missing stock is found.',
      },
      slides: [
        {
          title: 'Open the transfer',
          points: [
            'Go to **Transfers** and open the **Incoming** tab.',
            'Open the transfer that has arrived.',
            'Click **Receive**.',
          ],
          picture: web(
            '/inventory/transfers',
            'The Incoming tab with one transfer in transit and its Receive button',
            [
              head('Transfers', { buttons: [button('Request stock')] }),
              tabs(
                'Incoming',
                ['All', 'Requests', 'Incoming', 'Outgoing', 'In transit'],
                1,
              ),
              table(
                ['Transfer', 'From', 'To', 'Status'],
                [
                  [
                    cell('TRF-0058', { mark: 2 }),
                    'Warehouse',
                    'Lekki Store',
                    tagCell('In transit', 'blue'),
                  ],
                ],
                [1, 1, 1, 1],
              ),
              card('TRF-0058', [
                lines(
                  ['Hotel Pillow – Standard', '24 sent'],
                  ['Bath Towel – White', '60 sent'],
                ),
                buttons(main('Receive', 3)),
              ]),
            ],
            lead('Transfers'),
          ),
        },
        {
          title: 'Record what arrived',
          points: [
            'Enter what arrived **in good condition**.',
            'Enter anything **damaged** separately.',
            'Add a note for anything short or damaged.',
            'Click **Record receipt**. Good stock is added to your shop at once.',
          ],
          tip: 'Short or damaged? The Inventory Manager settles the difference: written off, or sent back. You don’t have to.',
          picture: web(
            '/inventory/transfers',
            'The Receive transfer page: 24 sent, 23 received and 1 damaged',
            [
              head('Receive transfer', {
                back: 'Back to transfer',
                tag: tag('In transit', 'blue'),
              }),
              card(undefined, [
                factsAcross(['From', 'Warehouse'], ['To', 'Lekki Store']),
                table(
                  ['Item', 'Sent', 'Received', 'Damaged'],
                  [
                    [
                      'Hotel Pillow – Standard',
                      '24',
                      cell('23', { mark: 1 }),
                      cell('1', { mark: 2 }),
                    ],
                    ['Bath Towel – White', '60', '60', '0'],
                  ],
                  [1.8, 0.6, 0.9, 0.9],
                ),
                fields(1, [
                  'Note',
                  'One pillow torn in transit, photo sent',
                  3,
                ]),
                buttons(main('Record receipt', 4)),
              ]),
            ],
            lead('Transfers'),
          ),
        },
      ],
      never: [
        'Record what the transfer says instead of what you counted.',
        'Sell the stock before you have recorded the receipt.',
        'Count damaged items as received.',
      ],
      trouble: [
        [
          'More arrived than was sent',
          'Record what was sent and tell the Inventory Manager.',
        ],
        [
          'An item isn’t on the transfer',
          'Don’t sell it. Tell the Inventory Manager; it needs its own transfer.',
        ],
      ],
      questions: [
        {
          ask: 'The transfer says 24 pillows. You count 23, plus one torn. What do you enter?',
          options: [
            '23 received, 1 damaged',
            '24 received',
            '24 received, with a note',
          ],
          why: 'Your count is the record, and damaged items never go on sale.',
          hint: 'How many can you actually sell?',
        },
        {
          ask: 'Who settles a shortfall?',
          options: ['The Inventory Manager', 'You do', 'The driver'],
          why: 'They write it off or send it back. You record what arrived.',
          hint: 'Your part ends when you record the receipt.',
        },
      ],
    },
    {
      code: 'L-05',
      title: 'Choose where an order ships from',
      when: 'The stock is at another location',
      aim: 'Each order ships from one location. Pick the one that has everything, before the order is sent.',
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Orders › the order › Fulfils from'],
        ['Before', 'Request Dispatch'],
        ['Checked by', 'Inventory Manager'],
      ],
      slides: [
        {
          title: 'Check where the stock is',
          points: [
            'Go to **Inventory** and search the product.',
            'Look at the stock at **each location**.',
            'Pick the location that has all of it, nearest to the customer.',
          ],
          picture: web(
            '/inventory',
            'One product’s stock at three locations, with enough only at the warehouse',
            [
              head('Inventory'),
              search('Hotel Pillow', 1),
              table(
                ['Location', 'In Stock', 'Committed', 'On hand'],
                [
                  ['Lekki Store', cell('3', { red: true, mark: 2 }), '0', '3'],
                  ['Abuja Store', '6', '2', '8'],
                  ['Warehouse', cell('36', { mark: 3 }), '4', '40'],
                ],
                [1.4, 1, 1, 1],
              ),
              note(
                'The order needs 8. Only the warehouse has them all.',
                'blue',
              ),
            ],
            lead('Inventory'),
          ),
        },
        {
          title: 'Change it on the order',
          points: [
            'On the order, click the pencil beside **Fulfils from**.',
            'Choose the **New location**.',
            'Click **Save**. Holds and stock checks now use that location.',
          ],
          tip: 'Online orders pick their location for you, from the customer’s state. Change it only when that location is short.',
          picture: web(
            '/sales/orders',
            'An order with the Edit Fulfillment Location window open',
            [
              head('Order ORD-000214', {
                tag: tag('Draft'),
                buttons: [button('Edit order ▾')],
              }),
              card(undefined, [
                facts(
                  ['Delivery', 'Delivery · Lagos', undefined, 'edit'],
                  ['Fulfils from', 'Lekki Store', 1, 'edit'],
                ),
              ]),
            ],
            {
              over: [
                dialog(
                  'Edit Fulfillment Location',
                  undefined,
                  [fields(1, ['New location', 'Warehouse', 2])],
                  button('Cancel'),
                  main('Save', 3),
                ),
              ],
            },
          ),
        },
        {
          title: 'When no single place has it all',
          points: [
            'Request the missing items to **one location** first (L-03).',
            'Send the order once they have arrived.',
          ],
          picture: web(
            '/inventory/transfers/request',
            'A stock request that brings two missing pillows to the warehouse',
            [
              head('Request stock', { back: 'Back to transfers' }),
              card(undefined, [
                fields(2, ['From', 'Abuja Store'], ['To', 'Warehouse', 1]),
                fields(1, ['Notes', 'To complete ORD-000214 at the warehouse']),
                table(
                  ['Item', 'Quantity'],
                  [['Hotel Pillow – Standard', '6']],
                  [2, 0.7],
                ),
                buttons(main('Send request')),
              ]),
              card(undefined, [
                lines(['ORD-000214', 'Send when they arrive', { mark: 2 }]),
              ]),
            ],
            lead('Transfers'),
          ),
        },
        {
          title: 'Once it has been sent',
          points: [
            'An **Awaiting dispatch** order can’t change location.',
            'Cancel the dispatch request first (L-06), change **Fulfils from**, then send it again.',
          ],
          picture: web(
            '/sales/orders',
            'An order awaiting dispatch, with Cancel Dispatch Request',
            [
              head('Order ORD-000214', {
                tag: tag('Awaiting dispatch', 'blue', 1),
                buttons: [button('Cancel Dispatch Request', 2)],
              }),
              card(undefined, [
                facts(
                  ['Delivery', 'Delivery · Lagos'],
                  ['Fulfils from', 'Lekki Store'],
                ),
              ]),
              note('The warehouse has been told to pack this order.', 'blue'),
            ],
            lead('Orders'),
          ),
        },
      ],
      never: [
        'Send an order from a location you haven’t checked.',
        'Change the location after the warehouse has started packing.',
      ],
      trouble: [
        [
          'Stock shows but can’t be found',
          'Tell the Inventory Manager. The count may need correcting.',
        ],
        [
          'No location has enough',
          'Tell the customer a date, and request or order the stock.',
        ],
      ],
      questions: [
        {
          ask: 'The warehouse has 6 of 10 pillows and your shop has 4. What do you do?',
          options: [
            'Move them to one location first, then send the order',
            'Send the order from both',
            'Send 6 and close the order',
          ],
          why: 'Each order ships from one location.',
          hint: 'How many locations can one order ship from?',
        },
        {
          ask: 'The order is awaiting dispatch and needs a new location. What first?',
          options: [
            'Cancel the dispatch request',
            'Change Fulfils from',
            'Make a second order',
          ],
          why: 'The warehouse may already be packing. Cancelling tells them to stop.',
          hint: 'Someone may already be packing it.',
        },
      ],
    },
    {
      code: 'L-06',
      title: 'Cancel an order or a dispatch request',
      when: 'A sale is off, or must change after sending',
      aim: 'Cancelling stops an order and frees its stock. On a paid order it marks the order refunded, and the money still has to be sent back by bank.',
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Orders › the order'],
        ['Order ends as', 'Cancelled or Refunded'],
        ['Needs', 'A reason, written down'],
      ],
      slides: [
        {
          title: 'Cancel a dispatch request',
          points: [
            'For an order **Awaiting dispatch** that must change, click **Cancel Dispatch Request**.',
            'Click **Yes, cancel dispatch**. It goes back to Paid or Lay-buy.',
            '**Tell the warehouse**, so they stop packing.',
          ],
          picture: web(
            '/sales/orders',
            'The window that confirms cancelling a dispatch request',
            [
              head('Order ORD-000214', {
                tag: tag('Awaiting dispatch', 'blue'),
                buttons: [button('Cancel Dispatch Request', 1)],
              }),
              card(undefined, [
                lines(
                  ['Hotel Pillow – Standard', '4 × ₦39,000'],
                  ['Bath Towel – White', '12 × ₦7,000'],
                ),
              ]),
            ],
            {
              over: [
                dialog(
                  'Cancel dispatch request?',
                  'The order goes back to how it was before it was sent.',
                  [
                    note(
                      'Then call the warehouse: “Stop packing ORD-000214.”',
                      'amber',
                      3,
                    ),
                  ],
                  button('Back'),
                  main('Yes, cancel dispatch', 2),
                ),
              ],
            },
          ),
        },
        {
          title: 'Cancel the order',
          points: [
            'Click **More actions**, then **Cancel Order**, or **Cancel & Refund** if it is paid.',
            'Confirm. A paid order is marked refunded. Pay the customer back **outside SalesCenta**, and keep the bank reference.',
          ],
          careful:
            'Cancelling releases held stock and stops the order. It does not send money back. That is always a separate bank payment.',
          picture: web(
            '/sales/orders',
            'The confirmation for cancelling and refunding a paid order',
            [
              head('Order ORD-000214', {
                tag: tag('Paid', 'green'),
                buttons: [
                  button('Request Dispatch'),
                  button('More actions ▾', 1),
                ],
              }),
              card(undefined, [
                lines(['Total', '₦245,000'], ['Paid', '₦245,000']),
              ]),
            ],
            {
              over: [
                dialog(
                  'Cancel & process refund?',
                  'This order has already been paid. Cancelling it will mark it as refunded — you’ll need to return the money to the customer manually outside the system.',
                  [],
                  button('Back'),
                  main('Yes, cancel & mark as refunded', 2),
                ),
              ],
            },
          ),
        },
        {
          title: 'Unpaid Drafts',
          points: [
            'Drafts the customer has dropped: **Cancel Order**. Cancelled orders stay in the history.',
            '**Delete Order** only if nothing was ever agreed. Delete only true mistakes.',
          ],
          picture: web(
            '/sales/orders',
            'Two old drafts: one to cancel and one to delete',
            [
              head('Orders'),
              tabs('Draft', ['All', 'Draft', 'Paid', 'Fulfilled', 'Cancelled']),
              table(
                ['Order', 'Why it’s open', 'Do this'],
                [
                  [
                    'ORD-000187',
                    'Customer changed their mind',
                    cell('Cancel Order', { mark: 1 }),
                  ],
                  [
                    'ORD-000190',
                    'Made twice by mistake',
                    cell('Delete Order', { red: true, mark: 2 }),
                  ],
                ],
                [1, 1.6, 1],
              ),
            ],
            lead('Orders'),
          ),
        },
        {
          title: 'Write down why',
          points: [
            'Note the reason in the team’s record or the customer’s notes.',
            'Refunds: record the **bank reference** where your company keeps them.',
          ],
          picture: paper(
            'A cancellation record with the reason and the bank reference of the refund',
            [
              head('Cancelled orders · December'),
              facts(
                ['Order', 'ORD-000214'],
                ['Customer', 'Harbour View Suites'],
                ['Why', 'Event moved to March', 1],
                ['Refunded', '₦245,000 on 10 Dec'],
                ['Bank reference', 'TRF2612100007', 2],
              ),
            ],
          ),
        },
      ],
      rules: [
        'Cancelling a paid order needs approval from {approver|Who approves it|Shop manager}.',
        'Refunds are paid by {paid_by|Who pays refunds|Finance} within {pay_days|Days to pay a refund|3} days.',
      ],
      questions: [
        {
          ask: 'You cancel and refund a paid order. What’s left to do?',
          options: [
            'Pay the customer by bank and keep the reference',
            'Nothing, the money goes back by itself',
            'Delete the order',
          ],
          why: 'SalesCenta marks it refunded. The payment is always separate.',
          hint: 'Has any money moved yet?',
        },
        {
          ask: 'A customer changed their mind about an unpaid Draft. Cancel or delete?',
          options: [
            'Cancel, so it stays in the history',
            'Delete, it was never paid',
            'Leave it in Draft',
          ],
          why: 'Delete is only for true mistakes. A lost sale is worth keeping a record of.',
          hint: 'Which one leaves a record?',
        },
      ],
    },
    {
      code: 'L-07',
      title: 'Approve exceptions',
      when: 'Staff ask for a price, discount, lay-buy, refund or return',
      aim: 'Exceptions follow limits your company sets. The lead approves within them, and the order shows who did it.',
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Orders › the order'],
        ['Applies to', 'Prices, discounts, lay-buy, refunds, returns'],
        ['Record', 'The order’s Audit card'],
      ],
      slides: [
        {
          title: 'Do it yourself',
          points: [
            'When staff ask for an exception, check it against your company’s limits.',
            'If you approve, **make the change yourself** on the order: the discount, the price, Convert to Lay-buy, the return or the refund.',
            'The order’s **Audit** card then shows your name beside it. That is the approval record.',
          ],
          tip: 'SalesCenta doesn’t stop Sales from making these changes. Doing approved exceptions yourself is what makes them visible.',
          picture: web(
            '/sales/orders',
            'An order’s Audit card, showing the lead’s name beside the discount and the lay-buy',
            [
              head('Order ORD-000214', {
                tag: tag('Lay-buy', 'amber'),
                buttons: [button('Edit order ▾', 2)],
              }),
              card('Audit', [
                lines(
                  [
                    'Converted to lay-buy',
                    '9 Dec, 14:02',
                    { small: 'by Tolu (Sales Lead)', mark: 3 },
                  ],
                  [
                    'Discount applied: 10%',
                    '9 Dec, 13:58',
                    { small: 'by Tolu (Sales Lead)', mark: 3 },
                  ],
                  [
                    'Item added: Hotel Pillow × 4',
                    '9 Dec, 13:40',
                    { small: 'by Ada (Sales)' },
                  ],
                  [
                    'Order created',
                    '9 Dec, 13:38',
                    { small: 'by Ada (Sales)' },
                  ],
                ),
              ]),
            ],
            lead('Orders'),
          ),
        },
        {
          title: 'Check the week',
          points: [
            'Once a week, look at orders with discounts, lay-buy, refunds and cancellations.',
            'Open the **Audit** card on any you didn’t approve.',
            'Talk to the person that week. Tell your manager if it was over a limit.',
          ],
          careful:
            'Never approve by message and let someone else make the change, or approve your own sale above your limit.',
          picture: paper('A weekly list of exceptions with who made each one', [
            head('Exceptions this week'),
            table(
              ['Order', 'What changed', 'Made by', 'OK?'],
              [
                ['ORD-000214', cell('10% discount', { mark: 1 }), 'Tolu', '✓'],
                ['ORD-000219', 'Lay-buy, ₦180,000', 'Tolu', '✓'],
                [
                  'ORD-000223',
                  '20% discount',
                  cell('Femi', { mark: 2 }),
                  cell('Talk to Femi', { red: true, mark: 3 }),
                ],
              ],
              [1, 1.3, 0.8, 1],
            ),
          ]),
        },
      ],
      never: [
        'Approve by message and let someone else make the change.',
        'Approve your own sale above your limit.',
      ],
      rules: [
        'Discounts: Sales up to {discount_sales|Discount: Sales up to|5%}, lead up to {discount_lead|Discount: lead up to|15%}, above that {discount_above|Discount: above that|Shop manager}.',
        'Price changes: Sales up to {price_sales|Price change: Sales up to|5%}, lead up to {price_lead|Price change: lead up to|10%}, above that {price_above|Price change: above that|Shop manager}.',
        'Lay-buy balance: Sales up to {laybuy_sales|Lay-buy: Sales up to|None}, lead up to {laybuy_lead|Lay-buy: lead up to|₦200,000}, above that {laybuy_above|Lay-buy: above that|Shop manager}.',
        'Refunds: Sales up to {refund_sales|Refund: Sales up to|None}, lead up to {refund_lead|Refund: lead up to|₦100,000}, above that {refund_above|Refund: above that|Finance}.',
        'Returns after {return_days|Late return: after how many days|7} days: Sales {return_sales|Late return: Sales|No}, lead up to {return_lead|Late return: lead up to|14 days}, above that {return_above|Late return: above that|Shop manager}.',
      ],
      questions: [
        {
          ask: 'You approve a 10% discount for Ada’s customer. Who makes the change?',
          options: [
            'You do, on the order',
            'Ada does, after your message',
            'Either, it makes no difference',
          ],
          why: 'The Audit card shows who made the change. Your name there is the approval.',
          hint: 'Whose name should the Audit card show?',
        },
        {
          ask: 'Does SalesCenta stop Sales from giving a large discount?',
          options: [
            'No, so you check the Audit card every week',
            'Yes, it asks for your password',
            'Yes, above 10%',
          ],
          why: 'The limits are your company’s rule, and the weekly check is how it holds.',
          hint: 'Why is there a weekly check?',
        },
      ],
    },
    {
      code: 'L-08',
      title: 'Run the team’s follow-ups',
      when: 'Daily glance, weekly review',
      aim: 'The lead sees every deal in the team. A daily look at what is late and a weekly walk through the pipeline keep every lead moving.',
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Sales CRM › Follow-ups and Pipeline'],
        ['Rhythm', 'Daily glance, weekly review'],
        ['Goal', 'No deal without a next step'],
      ],
      slides: [
        {
          title: 'Daily glance',
          points: [
            'Open **Sales CRM › Follow-ups** and choose **Everyone’s follow-ups**.',
            '**Due**: what the team must do today.',
            'Anything late: ask the owner today, or take it over.',
          ],
          picture: web(
            '/crm',
            'Everyone’s follow-ups on the Due tab, with one five days late',
            [
              head('Follow-ups', { buttons: [button('New deal')] }),
              chips(
                'Everyone’s follow-ups',
                ['My follow-ups', 'Everyone’s follow-ups'],
                1,
              ),
              tabs('Due', ['Due', 'Upcoming', 'Done'], 2),
              table(
                ['Deal', 'Owner', 'Due'],
                [
                  ['Harbour View – 40 pillows', 'Ada', 'Today'],
                  [
                    'Ikoyi Clinic – linens',
                    'Femi',
                    cell('5 days late', { red: true, mark: 3 }),
                  ],
                  ['Lekki Spa – towels', 'Tolu', 'Today'],
                ],
                [1.8, 0.8, 1],
              ),
            ],
            lead('Sales CRM'),
          ),
        },
        {
          title: 'Weekly review',
          points: [
            'Open **Pipeline**. Walk each stage with the team, biggest deals first.',
            'Every open deal has a **next follow-up date** and a realistic stage.',
            'No activity for weeks? Mark it lost with the reason, or set a real next step.',
            'Check won deals have their order in, and lost deals say why.',
          ],
          picture: web(
            '/crm',
            'The pipeline by stage, with one deal that has no next step',
            [
              head('Pipeline', { buttons: [button('New deal')] }),
              split(
                [
                  card('New · 2', [
                    lines(
                      ['Lekki Spa', '₦310,000', { small: 'Next: Friday' }],
                      [
                        'VI Hotel',
                        '₦2,100,000',
                        { small: 'Next: today', mark: 1 },
                      ],
                    ),
                  ]),
                  card('Won · 1', [
                    lines([
                      'Harbour View',
                      '₦1,440,000',
                      { small: 'Order ORD-000214', mark: 4 },
                    ]),
                  ]),
                ],
                [
                  card('Quoted · 2', [
                    lines(
                      [
                        'Ikoyi Clinic',
                        '₦410,000',
                        { small: 'Next: 12 Dec', mark: 2 },
                      ],
                      [
                        'Palm Court',
                        '₦95,000',
                        { small: 'No next step · 3 weeks', mark: 3 },
                      ],
                    ),
                  ]),
                  card('Lost · 1', [
                    lines(['Eko Rooms', '₦220,000', { small: 'Price' }]),
                  ]),
                ],
              ),
            ],
            lead('Sales CRM'),
          ),
        },
      ],
      never: [
        'Let a deal sit with no next step.',
        'Keep big leads in your own head or phone.',
      ],
      trouble: [
        [
          'The owner has left or is away',
          'Take the deal over or give it to someone, and tell the customer who to contact.',
        ],
        [
          'The same customer is in two deals',
          'Keep one, and archive the other with a note.',
        ],
      ],
      rules: [
        'Pipeline review is every {review_day|Day of the review|Monday} at {review_time|Time of the review|10:00 am}.',
        'Deals above ₦{deal_size|Deals that get a review|1,000,000} are reviewed by {reviewed_by|Who reviews large deals|Shop manager}.',
      ],
      questions: [
        {
          ask: 'A deal is 35 days late and its owner is on leave. What do you do?',
          options: [
            'Take it over, or give it to someone else today',
            'Wait until they’re back',
            'Mark it won so it leaves the list',
          ],
          why: 'And tell the customer who to contact now.',
          hint: 'How long has the customer waited already?',
        },
        {
          ask: 'What does every open deal need after the weekly review?',
          options: [
            'A next follow-up date and a realistic stage',
            'A discount',
            'A new owner',
          ],
          why: 'A deal with no next step is one nobody is working on.',
          hint: 'What tells you someone is working on it?',
        },
      ],
    },
    {
      code: 'L-09',
      title: 'Weekly numbers',
      when: 'Once a week',
      aim: 'Once a week the lead reads the shop’s numbers and turns them into a few actions: stock to move, channels to push, customers to chase.',
      facts: [
        ['Who', 'Sales Lead'],
        ['Where', 'Analytics'],
        ['Rhythm', 'Weekly'],
        ['Shared with', 'Your manager'],
      ],
      slides: [
        {
          title: 'Read the week',
          points: [
            '**Analytics › Sales** for this week: gross sales, orders and average order, each against last week.',
            '**Orders by channel**: which channels grew or fell.',
            '**Products**: what sold, and what isn’t selling. **Customers**: new against returning.',
          ],
          picture: web(
            '/analytics',
            'Analytics for the week: sales, orders and average order, and orders by channel',
            [
              head('Analytics', { buttons: [button('This week ▾')] }),
              tabs('Sales', ['Sales', 'Website', 'Products', 'Customers'], 1),
              stats(
                ['Gross sales', '₦8.42M', '+12% on last week'],
                ['Orders', '63', '+5'],
                ['Average order', '₦133,600', '+7%'],
              ),
              bars(
                'Orders by channel',
                [
                  ['Walk-in', 100, '27'],
                  ['WhatsApp', 74, '20'],
                  ['Quotes', 44, '12'],
                  ['Website', 15, '4'],
                ],
                2,
              ),
            ],
            lead('Analytics'),
          ),
        },
        {
          title: 'Turn it into actions',
          points: [
            'Write three lines for your manager: what went up, what went down, and what you will do.',
            'Best sellers low in your shop? **Request stock** (L-03). Products not selling? Ask about moving them to a shop where they sell.',
            'Compare with L-02: payments recorded should match what the bank received.',
          ],
          picture: paper('A three-line weekly note to the manager', [
            head('Lekki Store · week of 7 December'),
            facts(
              ['Up', 'WhatsApp orders, 20 from 14', 1],
              ['Down', 'Website, 4 from 9'],
              ['Next', 'Ask for 24 pillows, move 6 diffusers', 2],
            ),
            checks(['Payments match the bank', true, 3]),
          ]),
        },
      ],
      never: [
        'Report figures you haven’t checked against the payment records.',
        'Change prices to chase a number without your manager.',
      ],
      trouble: [
        [
          'A figure looks wrong',
          'Check the date range and store first. Then ask your manager.',
        ],
        [
          'A channel drops sharply',
          'Check the orders are being entered with the right channel.',
        ],
      ],
      rules: [
        'The weekly note goes to {goes_to|Who gets the weekly note|Shop manager} by {send_by|Sent by|Monday noon}. Targets this quarter: {targets|Targets this quarter|₦30M gross sales}.',
      ],
      questions: [
        {
          ask: 'WhatsApp orders halved this week. What do you check first?',
          options: [
            'That orders are entered with the right channel',
            'Whether to close the channel',
            'Whether to cut prices',
          ],
          why: 'WhatsApp orders entered as Walk-in look like a drop that never happened.',
          hint: 'Who chooses the channel on each order?',
        },
        {
          ask: 'What does your manager need from the weekly note?',
          options: [
            'What went up, what went down and what you’ll do',
            'Every order from the week',
            'Only the good numbers',
          ],
          why: 'Three lines are enough to act on.',
          hint: 'It’s three lines long.',
        },
      ],
    },
  ],
};
