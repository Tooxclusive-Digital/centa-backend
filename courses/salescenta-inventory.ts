import {
  web,
  paper,
  stock,
  settings,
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
  checks,
  file,
  stats,
  note,
  card,
  split,
  dialog,
  panel,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/** From the SalesCenta Inventory SOP, version 1.0, December 2026, with
 * SalesCenta's screens as they were on 21 December. */
export const salescentaInventory: CourseSource = {
  slug: 'salescenta-inventory',
  title: 'SalesCenta: Inventory',
  category: 'Inventory',
  summary:
    'How inventory managers keep stock right: sending paid orders, moving stock between locations, receiving deliveries, and correcting and counting stock.',
  audience: 'Inventory Manager',
  suggestedRoles: ['inventory', 'warehouse', 'stock', 'store keeper'],
  colour: 'green',
  addedOn: '2026-12-21',
  sample: 'I-03',
  lessons: [
    {
      code: 'I-01',
      title: 'Your day: dispatches, transfers, low stock',
      when: 'Start and end of every shift',
      aim: 'Stock only moves in SalesCenta the way it moves in real life. The same checks each shift show what must leave, move, arrive or be reordered.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Dispatches, Transfers, Inventory'],
        ['Takes', '10 minutes each end'],
        ['Alerts', 'Email for each dispatch request'],
      ],
      slides: [
        {
          title: 'Opening',
          points: [
            '**Dispatches › Pending**: today’s packing list, oldest first (I-02).',
            '**Transfers › Requests**: shops asking for stock. Accept or decline each (I-03).',
            '**Transfers › Incoming**: what is arriving at your locations today (I-04).',
            'Low stock: the Status column on **Inventory** (I-10). Tell purchasing what to reorder.',
          ],
          picture: web(
            '/inventory/dispatches',
            'Dispatches on the Pending tab, with three orders waiting',
            [
              head('Dispatches'),
              tabs('Pending', ['All', 'Pending', 'Dispatched', 'Cancelled'], 1),
              table(
                ['Order', 'Origin', 'Requested', 'Status'],
                [
                  [
                    'ORD-000203',
                    'Lekki Store',
                    'Yesterday',
                    tagCell('Awaiting dispatch', 'blue'),
                  ],
                  [
                    'ORD-000207',
                    'Warehouse',
                    'Yesterday',
                    tagCell('Awaiting dispatch', 'blue'),
                  ],
                  [
                    'ORD-000214',
                    'Warehouse',
                    'Today 10:12',
                    tagCell('Awaiting dispatch', 'blue'),
                  ],
                ],
                [1, 0.9, 1, 1.4],
              ),
              card('Then', [
                lines(
                  ['Transfers › Requests', '2', { mark: 2 }],
                  ['Transfers › Incoming', '1', { mark: 3 }],
                  ['Inventory, low stock', '4', { mark: 4 }],
                ),
              ]),
            ],
            stock('Dispatches'),
          ),
        },
        {
          title: 'During the day',
          points: [
            'Confirm each dispatch **as it leaves**, not at the end of the day.',
            'Record deliveries and receipts **as they arrive** (I-04, I-05).',
          ],
          picture: web(
            '/inventory/movements',
            'The day’s stock movements, each recorded when it happened',
            [
              head('Stock Movements'),
              table(
                ['Time', 'Type', 'Item', 'Change'],
                [
                  [
                    cell('15:20', { mark: 1 }),
                    'Fulfil',
                    'Hotel Pillow – Standard',
                    '−4',
                  ],
                  [
                    cell('13:05', { mark: 2 }),
                    'Transfer in',
                    'Hand Towel – Grey',
                    '+30',
                  ],
                  ['11:02', 'Transfer out', 'Hotel Pillow – Standard', '−24'],
                  ['09:40', 'Fulfil', 'Bath Towel – White', '−12'],
                ],
                [0.8, 1.1, 1.8, 0.7],
              ),
            ],
            stock('Stock Movements'),
          ),
        },
        {
          title: 'Closing',
          points: [
            'Nothing that is packed and gone is still **Pending**.',
            'Every transfer sent today is dispatched, and every one received is recorded.',
            'Tell the Sales Lead about anything that couldn’t go out.',
          ],
          picture: paper(
            'A closing checklist for the warehouse with one order left to report',
            [
              head('Warehouse · before you close'),
              checks(
                ['Pending matches what’s on the shelf', true, 1],
                ['Transfers out dispatched', true, 2],
                ['Transfers in recorded', true, 2],
                ['Sales Lead told what didn’t go', false, 3],
              ),
              note(
                'ORD-000207 didn’t go: courier full. First out tomorrow.',
                'amber',
              ),
            ],
          ),
        },
      ],
      rules: [
        'Dispatch requests received before {cut_off|Cut-off time|2:00 pm} leave the same day. Couriers collect at {collect_at|Courier collection time|4:00 pm}.',
      ],
      questions: [
        {
          ask: 'On hand is 10 and committed is 8. How many can still be sold?',
          options: ['2', '10', '18'],
          why: 'In stock is on hand minus committed.',
          hint: 'The committed ones are already promised to someone.',
        },
        {
          ask: 'When do you confirm a dispatch?',
          options: [
            'As it leaves',
            'All together at the end of the day',
            'When the order comes in',
          ],
          why: 'The stock count is only right if it changes when the goods do.',
          hint: 'Stock moves in SalesCenta the way it moves in real life.',
        },
      ],
    },
    {
      code: 'I-02',
      title: 'Confirm a dispatch',
      when: 'An order is sent to the warehouse',
      aim: 'The warehouse packs each paid order and confirms it as it leaves, which takes the stock off and fulfils the order.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Dispatches'],
        ['Order becomes', 'Fulfilled'],
        ['Stock', 'Leaves the origin location'],
      ],
      flow: {
        stages: ['Paid', 'Awaiting dispatch', 'Fulfilled'],
        to: 'Fulfilled',
      },
      slides: [
        {
          title: 'Pick and pack',
          points: [
            'Open the dispatch from **Pending**. Check **From** is your location, and read the note and the shipping address.',
            'Pick every line. Check product, size, colour and quantity against the list.',
            'Pack it and hand it to the rider or courier.',
          ],
          tip: 'Not every order comes through here. Where a store allows it, sales staff fulfil paid orders from the order page.',
          picture: web(
            '/inventory/dispatches',
            'A dispatch with where it leaves from, where it goes, a note and the items to pick',
            [
              head('Dispatch · ORD-000214', {
                back: 'Back to dispatches',
                tag: tag('Awaiting dispatch', 'blue'),
              }),
              card(undefined, [
                factsAcross(
                  ['From', 'Warehouse', 1],
                  ['To', 'Harbour View Suites, Lagos', 1],
                  ['Note', 'Deliver before noon', 1],
                ),
              ]),
              card('Pick list', [
                checks(
                  ['Hotel Pillow – Standard × 4', true, 2],
                  ['Bath Towel – White × 12', true, 2],
                ),
              ]),
              note('Rider: Femi, van KJA-221-XY', 'grey', 3),
            ],
            stock('Dispatches'),
          ),
        },
        {
          title: 'Confirm it has left',
          points: [
            'Check the details once more.',
            'Click **Confirm dispatch**.',
            'Confirm in the panel. Stock comes off the location and the order turns **Fulfilled**.',
          ],
          careful:
            'If the panel lists **Insufficient stock**, you can’t confirm. Check the shelf: if the stock is there, correct the count (I-06). If not, tell the Sales Lead.',
          picture: web(
            '/inventory/dispatches',
            'The Confirm dispatch panel open over the dispatch',
            [
              head('Dispatch · ORD-000214', {
                tag: tag('Awaiting dispatch', 'blue'),
                buttons: [button('Open order'), main('Confirm dispatch', 2)],
              }),
              card(undefined, [
                facts(
                  ['From', 'Warehouse', 1],
                  ['To', 'Harbour View Suites', 1],
                ),
              ]),
              card(undefined, [
                lines(['Hotel Pillow', '× 4'], ['Bath Towel', '× 12']),
              ]),
            ],
            {
              over: [
                panel(
                  'Confirm dispatch',
                  'Confirm this order has been packed and is leaving the warehouse. Stock will be deducted from the origin location.',
                  [note('This action cannot be undone.', 'amber')],
                  button('Cancel'),
                  main('Confirm dispatch', 3),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Confirm before the goods have actually left.',
        'Swap an item for a “close enough” one without the Sales Lead.',
        'Confirm a dispatch from a location you didn’t pack it at.',
      ],
      trouble: [
        [
          'An item is missing or damaged',
          'Don’t confirm. Tell the Sales Lead; they can cancel the request and change the order.',
        ],
        [
          'The request has the wrong location',
          'Ask the Sales Lead to cancel it and change Fulfils from.',
        ],
      ],
      rules: [
        'Every package is checked by {checked_by|Who checks packages|a second person} before it leaves. Rider or courier details go in {details_in|Where courier details go|the dispatch book}.',
      ],
      questions: [
        {
          ask: 'The order asks for grey towels and you only have white. What do you do?',
          options: [
            'Don’t confirm, and tell the Sales Lead',
            'Send white, they’re the same price',
            'Confirm it and send grey later',
          ],
          why: 'The Sales Lead can ask the customer and change the order.',
          hint: 'Who knows what the customer would accept?',
        },
        {
          ask: 'Can you undo a confirmed dispatch?',
          options: [
            'No, so check everything first',
            'Yes, within an hour',
            'Yes, from the order page',
          ],
          why: 'Confirming takes the stock off and fulfils the order for good.',
          hint: 'The confirm window warns you about this.',
        },
      ],
    },
    {
      code: 'I-03',
      title: 'Handle a stock request and send a transfer',
      when: 'A shop asks for stock, or stock must move',
      aim: 'Stock travels between locations only as transfers. Each one is dispatched with what is really on the vehicle, and the other side receives it.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Transfers'],
        ['Stock', 'Leaves on Dispatch, arrives on receipt'],
        ['Then', 'The other side receives it (I-04)'],
      ],
      flow: {
        stages: ['Requested', 'Pending', 'In transit', 'Completed'],
        to: 'In transit',
      },
      slides: [
        {
          title: 'Answer the request',
          points: [
            'Open it from **Transfers › Requests** and click **Review request**.',
            '**Accept request** if you can send it. No stock moves yet.',
            '**Decline request** if you can’t, with the reason. Whoever asked sees it.',
          ],
          picture: web(
            '/inventory/transfers',
            'A stock request from Lekki Store with Accept request and Decline request',
            [
              head('Transfer TRF-0061', {
                back: 'Back to transfers',
                tag: tag('Requested', 'amber', 1),
                buttons: [
                  button('Decline request', 3),
                  main('Accept request', 2),
                ],
              }),
              card(undefined, [
                factsAcross(
                  ['From', 'Warehouse'],
                  ['To', 'Lekki Store'],
                  ['Asked by', 'Tolu'],
                ),
              ]),
              table(
                ['Item', 'Asked', 'You have'],
                [
                  ['Hotel Pillow – Standard', '24', '36'],
                  ['Bath Towel – White', '60', cell('40', { red: true })],
                ],
                [1.8, 0.7, 0.8],
              ),
              note('For Saturday’s hotel order, ORD-000214'),
            ],
            stock('Transfers'),
          ),
        },
        {
          title: 'Send it',
          points: [
            'When it is packed, click **Dispatch**. Enter what you are **actually sending** on each line.',
            'Note the driver, vehicle and waybill.',
            'Click **Dispatch**. It is now **In transit**, and the stock has left your location.',
          ],
          tip: 'Sending less than asked? Enter the real number and say why in the note.',
          picture: web(
            '/inventory/transfers',
            'The Dispatch transfer page: 24 pillows asked and sent, 60 towels asked and 40 sent',
            [
              head('Dispatch transfer', {
                back: 'Back to transfer',
                tag: tag('Pending', 'amber'),
              }),
              card(undefined, [
                factsAcross(['From', 'Warehouse'], ['To', 'Lekki Store']),
                table(
                  ['Item', 'Asked', 'Sending'],
                  [
                    ['Hotel Pillow – Standard', '24', cell('24', { mark: 1 })],
                    ['Bath Towel – White', '60', cell('40', { mark: 1 })],
                  ],
                  [1.8, 0.7, 0.8],
                ),
                fields(1, ['Note', 'Femi, van KJA-221-XY, waybill 4471', 2]),
                buttons(main('Dispatch', 3)),
              ]),
            ],
            stock('Transfers'),
          ),
        },
        {
          title: 'Moving stock yourself',
          points: [
            'No request needed: click **Create transfer** and choose **From** and **To**.',
            'Add a **Reference** and the items.',
            'Click **Create transfer**, then dispatch it like any other.',
          ],
          picture: web(
            '/inventory/transfers/new',
            'The New transfer form from the warehouse to Abuja Store',
            [
              head('New transfer', { back: 'Back to transfers' }),
              card(undefined, [
                fields(2, ['From', 'Warehouse', 1], ['To', 'Abuja Store', 1]),
                fields(1, ['Reference', 'TRF-2026-0062', 2]),
                table(
                  ['Variant', 'Qty'],
                  [
                    ['Hand Towel – Grey', cell('30', { mark: 2 })],
                    ['Scented Candle', '12'],
                  ],
                  [2, 0.7],
                ),
                buttons(button('Cancel'), main('Create transfer', 3)),
              ]),
            ],
            stock('Transfers'),
          ),
        },
        {
          title: 'Stopping it',
          points: [
            'Dispatched, but it hasn’t really left? Click **Recall**.',
            'Confirm. The stock goes back to your location and the transfer is cancelled.',
          ],
          picture: web(
            '/inventory/transfers',
            'The window that confirms recalling a transfer',
            [
              head('Transfer TRF-0061', {
                tag: tag('In transit', 'blue'),
                buttons: [button('Recall', 1)],
              }),
              card(undefined, [
                factsAcross(['From', 'Warehouse'], ['To', 'Lekki Store']),
              ]),
            ],
            {
              over: [
                dialog(
                  'Recall this transfer?',
                  'Everything dispatched goes back into stock at the origin, and the transfer is cancelled.',
                  [fields(1, ['Reason (optional)', 'Van broke down'])],
                  button('Cancel'),
                  main('Recall', 2),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Load goods before the transfer is dispatched in SalesCenta.',
        'Send more than the transfer says.',
      ],
      trouble: [
        [
          'The vehicle can’t go today',
          'Leave it Pending and tell the shop the new date.',
        ],
        [
          'The wrong item was sent',
          'Tell the receiving shop not to record it. Settle it on receipt.',
        ],
      ],
      questions: [
        {
          ask: 'The shop asked for 60 towels and you can send 40. What do you enter?',
          options: [
            '40, with a note saying why',
            '60, they’ll sort it out',
            'Nothing, decline it all',
          ],
          why: 'What’s on the vehicle is what goes in SalesCenta.',
          hint: 'What is really on the vehicle?',
        },
        {
          ask: 'When does the stock leave your location?',
          options: [
            'When you click Dispatch',
            'When you accept the request',
            'When the shop receives it',
          ],
          why: 'After that it’s In transit until the shop records what arrived.',
          hint: 'Which step matches the vehicle leaving?',
        },
      ],
    },
    {
      code: 'I-04',
      title: 'Receive a transfer and settle shortfalls',
      when: 'Stock arrives, or arrived short',
      aim: 'A transfer is finished only when the receiving side has recorded what arrived and every missing or damaged item is settled.',
      facts: [
        ['Who', 'Inventory Manager, or Sales Lead at shops'],
        ['Where', 'Transfers › Incoming'],
        ['Transfer ends as', 'Completed'],
        ['Settled by', 'Inventory Manager'],
      ],
      flow: {
        stages: ['Requested', 'Pending', 'In transit', 'Completed'],
        to: 'Completed',
      },
      slides: [
        {
          title: 'Receive it',
          points: [
            'Count the delivery against the transfer, item by item.',
            'Open it under **Incoming**, click **Receive**, and enter **Received** and **Damaged** for each line.',
            'Add a note for anything short or damaged.',
            'Click **Record receipt**.',
          ],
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
                      cell('24', { mark: 1 }),
                      cell('23', { mark: 2 }),
                      cell('1', { mark: 2 }),
                    ],
                    ['Bath Towel – White', '40', '40', '0'],
                  ],
                  [1.8, 0.7, 0.9, 0.9],
                ),
                fields(1, [
                  'Note',
                  'One pillow torn in transit, photo sent',
                  3,
                ]),
                buttons(main('Record receipt', 4)),
              ]),
            ],
            stock('Transfers'),
          ),
        },
        {
          title: 'Settle what didn’t arrive',
          points: [
            'Open **Settle shortfall**. For each short or damaged item: **Write off**, or send it **Back to** the origin.',
            'Say why in the note: torn, lost or never loaded.',
            'Click **Settle**. The transfer is completed and both counts are right.',
          ],
          picture: web(
            '/inventory/transfers',
            'The Settle shortfall page, writing off one torn pillow',
            [
              head('Settle shortfall', { back: 'Back to transfer' }),
              card(undefined, [
                table(
                  ['Item', 'Short', 'Write off', 'Back to Warehouse'],
                  [
                    [
                      'Hotel Pillow – Standard',
                      '1',
                      cell('1', { mark: 1 }),
                      cell('0', { mark: 1 }),
                    ],
                  ],
                  [1.6, 0.6, 0.8, 1.3],
                ),
                fields(1, ['Note', 'Torn in transit. Photo on file.', 2]),
                buttons(main('Settle', 3)),
              ]),
            ],
            stock('Transfers'),
          ),
        },
      ],
      never: [
        'Write off stock that might still turn up. Find out first.',
        'Leave a transfer unsettled. Its stock is in limbo until you do.',
      ],
      trouble: [
        [
          'The driver says it was loaded',
          'Check the dispatch note and the sending location’s shelf before writing off.',
        ],
        ['The loss is large', 'Tell your manager before settling.'],
      ],
      rules: [
        'Write-offs above {units|Write-off limit in units|5} units or ₦{value|Write-off limit in naira|50,000} need approval from {approver|Who approves write-offs|Operations Manager}.',
      ],
      questions: [
        {
          ask: 'Two pillows are missing from a transfer. What do you do before writing them off?',
          options: [
            'Check the dispatch note and the sending shelf',
            'Write them off straight away',
            'Leave it and close the page',
          ],
          why: 'They may never have been loaded, and a write-off can’t find them.',
          hint: 'Could they still be where they started?',
        },
        {
          ask: 'When is a transfer finished?',
          options: [
            'When it’s received and every shortfall is settled',
            'When the van arrives',
            'When it’s dispatched',
          ],
          why: 'Until then, the missing stock belongs to neither location.',
          hint: 'What about the items that didn’t arrive?',
        },
      ],
    },
    {
      code: 'I-05',
      title: 'Receive a supplier delivery',
      when: 'New stock arrives from a supplier',
      aim: 'New stock is counted in, then added to the location it arrived at, with a note naming the supplier and their invoice.',
      before: [
        'The delivery is checked against the supplier’s delivery note: items, quantities and condition.',
        'New products are already added.',
      ],
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Inventory › the product › Adjust'],
        ['Movement type', 'Adjustment'],
        ['Keep', 'Supplier invoice or delivery note'],
      ],
      beforeNote: {
        title: 'It goes in as an adjustment',
        text: 'SalesCenta has no purchase orders yet, so a delivery is added as a positive adjustment. The note is what makes it traceable.',
      },
      slides: [
        {
          title: 'Find the item',
          points: [
            'Go to **Inventory** and pick the location the delivery came to.',
            'Find the product, open it, and click **Adjust** on the right variant.',
          ],
          picture: web(
            '/inventory',
            'Inventory at the warehouse with Adjust beside a product',
            [
              head('Inventory', { buttons: [button('Stock count')] }),
              chips(
                'Warehouse',
                ['Warehouse', 'Lekki Store', 'Abuja Store'],
                1,
              ),
              table(
                ['Product', 'In Stock', 'Committed', 'On hand', ''],
                [
                  [
                    'Hotel Pillow – Standard',
                    '36',
                    '4',
                    '40',
                    cell('Adjust', { mark: 2 }),
                  ],
                  ['Bath Towel – White', '108', '12', '120', 'Adjust'],
                  ['Hand Towel – Grey', '64', '0', '64', 'Adjust'],
                ],
                [1.8, 0.8, 1, 0.8, 0.8],
              ),
            ],
            stock('Inventory'),
          ),
        },
        {
          title: 'Add what you received',
          points: [
            '**Change**: the quantity received, as a positive number.',
            '**Reason**: Received from supplier.',
            '**Notes**: the supplier and their invoice number.',
            'Click **Apply**. Repeat for each line on the delivery note.',
          ],
          picture: web(
            '/inventory',
            'The Adjust inventory window adding 200 pillows from a supplier',
            [
              head('Hotel Pillow – Standard'),
              card(undefined, [
                facts(['Location', 'Warehouse'], ['On hand', '40']),
              ]),
            ],
            {
              over: [
                dialog(
                  'Adjust inventory',
                  'Hotel Pillow – Standard · HP-STD',
                  [
                    note('Current on hand: 40'),
                    fields(
                      2,
                      ['Change', '200', 1],
                      ['Reason', 'Received from supplier', 2],
                    ),
                    fields(1, [
                      'Notes (optional)',
                      'Acme Linens, invoice 8812',
                      3,
                    ]),
                  ],
                  button('Cancel'),
                  main('Apply', 4),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Add stock before it is counted in.',
        'Leave the note empty.',
        'Add damaged goods. Return them to the supplier instead.',
      ],
      trouble: [
        [
          'The supplier sent the wrong item',
          'Don’t add it. Keep it aside and tell purchasing.',
        ],
        [
          'The price changed',
          'Tell whoever sets cost prices, so the product’s Cost price is updated.',
        ],
      ],
      rules: [
        'Deliveries are counted in by {counted_by|Who counts deliveries|Warehouse Assistant} and checked by {checked_by|Who checks the count|Inventory Manager}. Delivery notes are filed in {filed_in|Where delivery notes are filed|the warehouse office}.',
      ],
      questions: [
        {
          ask: 'The delivery note says 200 and you count 196. What do you type in Change?',
          options: ['196', '200', '−4'],
          why: 'Add what you received. Take the missing four up with the supplier.',
          hint: 'How many are on your shelf?',
        },
        {
          ask: 'Why does the note matter so much here?',
          options: [
            'It’s the only record of which delivery it was',
            'The supplier reads it',
            'It sets the price',
          ],
          why: 'Without it, +200 is just a number nobody can explain.',
          hint: 'There’s no purchase order to look back at.',
        },
      ],
    },
    {
      code: 'I-06',
      title: 'Correct stock',
      when: 'The count in SalesCenta is wrong',
      aim: 'When SalesCenta says one number and the shelf says another, find out why before changing anything. Then adjust only the true difference.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Stock Movements, then Inventory › Adjust'],
        ['Movement type', 'Adjustment, with a reason'],
        ['Checked by', 'Your manager, monthly'],
      ],
      slides: [
        {
          title: 'Find out why first',
          points: [
            'Open **Stock Movements** and search the product. Every sale, hold, transfer and adjustment is listed, with who and when.',
            'Look for the cause: an order never dispatched, a transfer never received, or a sale rung at the wrong shop.',
          ],
          tip: 'Fix the cause if there is one: confirm the dispatch, receive the transfer, or ask the Sales Lead. Adjust only what is really lost, found or damaged.',
          picture: web(
            '/inventory/movements',
            'Stock movements for one product, with a transfer out that explains 24 missing',
            [
              head('Stock Movements'),
              chips('All', [
                'All',
                'Deductions',
                'Reservations',
                'Transfers',
                'Adjustments',
              ]),
              search('Hotel Pillow', 1),
              table(
                ['Time', 'Type', 'Item', 'Change'],
                [
                  ['9 Dec 15:20', 'Fulfil', 'Hotel Pillow – Standard', '−4'],
                  [
                    '9 Dec 11:02',
                    cell('Transfer out', { mark: 2 }),
                    'Hotel Pillow – Standard',
                    '−24',
                  ],
                  [
                    '8 Dec 17:40',
                    'Adjustment',
                    'Hotel Pillow – Standard',
                    '−2',
                  ],
                ],
                [1, 1.1, 1.7, 0.7],
              ),
            ],
            stock('Stock Movements'),
          ),
        },
        {
          title: 'Adjust what is left',
          points: [
            'On **Inventory**, pick the location, find the variant and click **Adjust**.',
            '**Change**: the difference, for example **−2** for two missing.',
            '**Reason**: Damaged, Lost or stolen, Own use, Count correction or Other.',
            '**Notes**: what happened, with a date. Then click **Apply**.',
          ],
          picture: web(
            '/inventory',
            'The Adjust inventory window taking off two damaged pillows',
            [
              head('Hotel Pillow – Standard', {
                buttons: [button('Adjust', 1)],
              }),
              card(undefined, [
                facts(['Location', 'Warehouse'], ['On hand', '40']),
              ]),
            ],
            {
              over: [
                dialog(
                  'Adjust inventory',
                  'Hotel Pillow – Standard · HP-STD',
                  [
                    note('Current on hand: 40'),
                    fields(2, ['Change', '−2', 2], ['Reason', 'Damaged', 3]),
                    fields(1, [
                      'Notes (optional)',
                      'Water damage on shelf B, 9 December',
                      4,
                    ]),
                  ],
                  button('Cancel'),
                  main('Apply', 4),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Adjust stock to make a sale or a dispatch go through.',
        'Adjust without a note.',
        'Adjust stock that is on a transfer that hasn’t been settled.',
      ],
      trouble: [
        [
          'The difference is big',
          'Count again before adjusting, and tell your manager.',
        ],
        [
          'You adjusted the wrong item',
          'Apply the opposite change with a note, then the right one.',
        ],
      ],
      rules: [
        'Adjustments above {units|Adjustment limit in units|10} units or ₦{value|Adjustment limit in naira|100,000} need approval from {approver|Who approves adjustments|Operations Manager} before they are applied.',
      ],
      questions: [
        {
          ask: 'The shelf has 24 fewer pillows than SalesCenta. What do you do first?',
          options: [
            'Look in Stock Movements for a transfer or order',
            'Adjust by −24',
            'Order 24 more',
          ],
          why: 'They may be on a transfer nobody received. Adjusting would make it wrong twice.',
          hint: '24 is a lot to lose. Where else could they be?',
        },
        {
          ask: 'What goes in Change when two are missing?',
          options: ['−2', 'The number on the shelf', '2'],
          why: 'It’s how much to add or take off, not the new total.',
          hint: 'It asks for the difference.',
        },
      ],
    },
    {
      code: 'I-07',
      title: 'Stock count',
      when: 'On the schedule your company sets',
      aim: 'A planned count, location by location, catches what daily work misses. Count the shelf, recount the differences, then apply the count.',
      before: [
        'Sales and transfers at the location are paused, or every sale during the count is noted.',
        'There are two people: one counts, one types.',
      ],
      facts: [
        ['Who', 'Inventory Manager, with shop staff'],
        ['Where', 'Inventory › Stock count'],
        ['When', 'On your company’s schedule'],
        ['Ends as', 'Applied'],
      ],
      beforeNote: {
        title: 'Count what you see',
        text: 'The sheet shows what SalesCenta has. Don’t look at it until you have counted the shelf, or you will agree with it.',
      },
      slides: [
        {
          title: 'Start the count',
          points: [
            'On **Inventory**, click **Stock count**, then **New count**.',
            'Pick the **Location** you are counting.',
            'Click **Start count**.',
          ],
          picture: web(
            '/inventory/counts',
            'The New stock count window for Lekki Store',
            [
              head('Stock Counts', {
                back: 'Back to inventory',
                buttons: [main('New count', 1)],
              }),
              table(
                ['Count', 'Location', 'Items', 'Status'],
                [
                  ['CNT-0009', 'Warehouse', '212', tagCell('Applied', 'green')],
                  [
                    'CNT-0008',
                    'Abuja Store',
                    '96',
                    tagCell('Applied', 'green'),
                  ],
                ],
                [1, 1, 0.7, 1],
              ),
            ],
            {
              over: [
                dialog(
                  'New stock count',
                  undefined,
                  [
                    fields(
                      1,
                      ['Location', 'Lekki Store', 2],
                      ['Note (optional)', 'Month-end count'],
                    ),
                  ],
                  button('Cancel'),
                  main('Start count', 3),
                ),
              ],
            },
          ),
        },
        {
          title: 'Count',
          points: [
            'Count shelf by shelf: one person counts, one types. Find an item by name, SKU or barcode.',
            'Type the number for every line, **including zeros**. It saves as you go, so you can stop and pick it up again.',
            'A line left blank is not touched. Check **Not counted** before you finish.',
          ],
          picture: web(
            '/inventory/counts',
            'A count sheet with what SalesCenta has, a box for each count and the difference',
            [
              head('CNT-0010 · Lekki Store', {
                tag: tag('In progress', 'amber'),
              }),
              search('Find by name, SKU or barcode…', 1),
              chips(
                'All',
                ['All', 'Counted 2', 'Not counted 1', 'Different 1'],
                3,
              ),
              table(
                ['Item', 'System has', 'Counted', 'Difference'],
                [
                  [
                    'Hotel Pillow – Standard',
                    '24',
                    cell('22', { mark: 2 }),
                    cell('−2', { red: true }),
                  ],
                  ['Bath Towel – White', '60', cell('60', { mark: 2 }), '0'],
                  ['Hand Towel – Grey', '30', '', ''],
                ],
                [1.8, 1, 0.9, 1],
              ),
            ],
            stock('Inventory'),
          ),
        },
        {
          title: 'Recount, then apply',
          points: [
            'Open **Different** and count those lines again, above all the big ones.',
            'Click **Apply count**.',
            'Read the summary, then confirm. Stock becomes your count, and every difference is recorded.',
            'Send your manager the units found and missing.',
          ],
          picture: web(
            '/inventory/counts',
            'The window that applies the count, saying one item differs with 2 units missing',
            [
              head('CNT-0010 · Lekki Store', {
                tag: tag('In progress', 'amber'),
                buttons: [button('Cancel count'), main('Apply count', 2)],
              }),
              chips(
                'Different 1',
                ['All', 'Counted 3', 'Not counted 0', 'Different 1'],
                1,
              ),
            ],
            {
              over: [
                dialog(
                  'Apply CNT-0010?',
                  '3 items counted.',
                  [note('1 differs: 0 units found, 2 missing.', 'amber', 4)],
                  button('Keep counting'),
                  main('Apply count', 3),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Apply a big difference you have only counted once.',
        'Count while sales carry on unrecorded.',
      ],
      trouble: [
        [
          'You found stock that isn’t in SalesCenta',
          'Check it isn’t another location’s. Add the product if needed.',
        ],
        [
          'One product has many differences',
          'Check its variants. Sizes and colours are often swapped.',
        ],
      ],
      rules: [
        'Full counts every {full_count|How often everything is counted|quarter}; top sellers every {top_count|How often top sellers are counted|month}. Recount any line off by more than {recount|Difference that needs a recount|3} units.',
      ],
      questions: [
        {
          ask: 'You leave a line blank and apply the count. What happens to its stock?',
          options: [
            'Nothing, it isn’t touched',
            'It becomes zero',
            'It is counted next time',
          ],
          why: 'Only counted lines change. If a shelf is empty, type 0.',
          hint: 'Is blank the same as zero?',
        },
        {
          ask: 'A line is off by 30. What next?',
          options: ['Count it again', 'Apply it', 'Leave it blank'],
          why: 'A big difference is often a counting mistake or a swapped size.',
          hint: 'How sure are you of one count?',
        },
      ],
    },
    {
      code: 'I-08',
      title: 'Held and committed stock',
      when: 'Weekly, or when stock looks missing',
      aim: 'Stock held for orders that aren’t moving looks sold but isn’t. A weekly look finds stale holds so the stock goes back on sale.',
      facts: [
        ['Who', 'Inventory Manager, with the Sales Lead'],
        ['Where', 'Inventory, Stock Movements › Reservations'],
        ['When', 'Weekly, or when stock looks missing'],
        ['Released by', 'Sales Lead or the order’s owner'],
      ],
      slides: [
        {
          title: 'See what is committed',
          points: [
            'On **Inventory**, **Committed** is stock held for orders that haven’t left yet. It can’t be sold to anyone else.',
            'High committed against low in stock? Look at what is holding it.',
          ],
          picture: web(
            '/inventory',
            'Inventory with a duvet that has 8 of its 10 committed',
            [
              head('Inventory'),
              chips('Warehouse', ['Warehouse', 'Lekki Store', 'Abuja Store']),
              table(
                ['Product', 'In Stock', 'Committed', 'On hand'],
                [
                  [
                    'Duvet – King',
                    cell('2', { red: true, mark: 2 }),
                    cell('8', { mark: 1 }),
                    '10',
                  ],
                  ['Hotel Pillow – Standard', '36', '4', '40'],
                  ['Bath Towel – White', '108', '12', '120'],
                ],
                [1.8, 0.8, 1, 0.8],
              ),
            ],
            stock('Inventory'),
          ),
        },
        {
          title: 'Find the orders',
          points: [
            'Open **Stock Movements › Reservations** and search the product.',
            'Each line names the **order**. Open each one.',
          ],
          tip: 'Payment First orders with **Stock is held** were held by hand. Others were reserved when the order was made.',
          picture: web(
            '/inventory/movements',
            'Reservations for one product, each naming its order',
            [
              head('Stock Movements'),
              chips(
                'Reservations',
                ['All', 'Deductions', 'Reservations', 'Releases', 'Transfers'],
                1,
              ),
              search('Duvet'),
              table(
                ['Time', 'Item', 'Order', 'Held'],
                [
                  [
                    '14 Nov',
                    'Duvet – King',
                    cell('ORD-000142', { mark: 2 }),
                    '6',
                  ],
                  [
                    '8 Dec',
                    'Duvet – King',
                    cell('ORD-000209', { mark: 2 }),
                    '2',
                  ],
                ],
                [0.8, 1.4, 1.2, 0.6],
              ),
            ],
            stock('Stock Movements'),
          ),
        },
        {
          title: 'Clear the stale ones',
          points: [
            'Send the Sales Lead a list of holds **older than your company limit**, with order numbers.',
            'They release the stock or cancel the order (Sales S-08, Sales Lead L-06).',
          ],
          careful:
            'Holds never run out on their own. A forgotten hold hides stock from everyone.',
          picture: paper(
            'A list of old holds for the Sales Lead, with what to do about each',
            [
              head('Holds for Tolu to check'),
              table(
                ['Order', 'Item', 'Held since', 'Do this'],
                [
                  [
                    cell('ORD-000142', { mark: 1 }),
                    'Duvet – King × 6',
                    cell('14 Nov', { red: true }),
                    cell('Release', { mark: 2 }),
                  ],
                  [
                    'ORD-000171',
                    'Bath Towel × 20',
                    cell('22 Nov', { red: true }),
                    'Customer pays Friday',
                  ],
                ],
                [1, 1.3, 0.9, 1.2],
              ),
            ],
          ),
        },
      ],
      never: [
        'Adjust stock down to “free” held units. Release the hold instead.',
        'Release someone else’s hold without telling them.',
      ],
      trouble: [
        [
          'Committed, but no order is found',
          'Tell your manager, with the product and location.',
        ],
        [
          'The customer still wants it',
          'Leave the hold and agree a payment date.',
        ],
      ],
      rules: [
        'Holds older than {hold_days|Days before a hold is listed|5} days are listed for the Sales Lead every {list_day|Day the list is sent|Monday}.',
      ],
      questions: [
        {
          ask: 'You find an old hold on eight duvets. Who releases it?',
          options: [
            'The Sales Lead or the order’s owner',
            'You, by adjusting the stock',
            'Nobody, it runs out',
          ],
          why: 'They know if the customer still wants it. You send them the list.',
          hint: 'Who knows whether the customer still wants it?',
        },
        {
          ask: 'What does Committed mean?',
          options: [
            'Held for orders that haven’t left yet',
            'Already delivered',
            'Damaged',
          ],
          why: 'It’s still on the shelf, but it’s promised.',
          hint: 'It’s still on the shelf.',
        },
      ],
    },
    {
      code: 'I-09',
      title: 'Add a product',
      when: 'A new product is stocked',
      aim: 'Every product is set up once with its variants, prices, cost, SKU and barcode, so it can be stocked, scanned at the till and sold online.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Products › Add product'],
        ['Then', 'Stock in with I-05'],
        ['Checked by', 'Whoever runs the online store'],
      ],
      slides: [
        {
          title: 'Create it',
          points: [
            '**Name** and **Description**, as customers should read them.',
            '**One price and stock** for a single item. **Has options** for sizes or colours, each with its own stock.',
            '**Regular price** and **Cost price**. Cost price feeds profit reports.',
            '**SKU** and **Barcode** for each variant, so the till can scan it.',
            'Add photos, choose **Online store** and **POS**, then **Save**.',
          ],
          picture: web(
            '/products/new',
            'The Add product page with the name, type, prices, SKU, barcode and sales channels',
            [
              head('Add product', {
                back: 'Back to products',
                buttons: [main('Save', 5)],
              }),
              split(
                [
                  card('Basic information', [
                    fields(1, ['Name', 'Hotel Pillow – Standard', 1]),
                    pick(
                      'Has options',
                      ['One price and stock', 'Has options'],
                      { label: 'Product type', mark: 2 },
                    ),
                    fields(
                      2,
                      ['Regular price', '₦39,000', 3],
                      ['Cost price', '₦21,500', 3],
                      ['SKU', 'HP-STD', 4],
                      ['Barcode', '6151234567890', 4],
                    ),
                  ]),
                ],
                [
                  card('Photos', [file('pillow-front.jpg', 'Add more photos')]),
                  card('Sales channels', [
                    checks(['Online store', true], ['POS', true]),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Before it goes on sale',
          points: [
            'Set **Low stock at** for each variant (I-10), plus the weight and size if it ships.',
            'Add it to its collections, so customers can find it online.',
            'Bring the stock in at the right location (I-05). Locations that never held it show **Not stocked**.',
          ],
          picture: web(
            '/products',
            'A new product with its low stock level, weight, collection and stock by location',
            [
              head('Hotel Pillow – Standard', { back: 'Back to products' }),
              card(undefined, [
                fields(2, ['Low stock at', '12', 1], ['Weight', '1.1 kg', 1]),
                fields(1, ['Collections', 'Bedding, Hotel essentials', 2]),
              ]),
              table(
                ['Location', 'On hand', 'Status'],
                [
                  [
                    'Warehouse',
                    cell('200', { mark: 3 }),
                    tagCell('OK', 'green'),
                  ],
                  ['Abuja Store', '—', tagCell('Not stocked', 'grey')],
                ],
                [1.4, 1, 1],
              ),
            ],
            stock('Products'),
          ),
        },
      ],
      never: [
        'Make a second product for a new size or colour. Add a variant.',
        'Reuse another product’s barcode or SKU.',
        'Leave the cost price empty.',
      ],
      trouble: [
        [
          'The product already exists',
          'Search by name and SKU first. Edit it instead.',
        ],
        [
          'The barcode won’t scan',
          'Check the number on the product form matches the label exactly.',
        ],
      ],
      rules: [
        'New products are approved by {approved_by|Who approves products|Operations Manager}. Photos and descriptions are done by {photos_by|Who does photos|Marketing}.',
      ],
      questions: [
        {
          ask: 'A pillow you already sell now comes in king size. What do you do?',
          options: [
            'Add a variant to the pillow',
            'Add a new product',
            'Change the name of the pillow',
          ],
          why: 'One product with sizes keeps its sales and stock together.',
          hint: 'Is it a new product, or a new size of one?',
        },
        {
          ask: 'What goes wrong if the cost price is empty?',
          options: [
            'Profit reports are wrong',
            'The till can’t scan it',
            'Customers see it as free',
          ],
          why: 'Profit is the selling price minus the cost.',
          hint: 'Which report needs to know what you paid?',
        },
      ],
    },
    {
      code: 'I-10',
      title: 'Low-stock alerts',
      when: 'Setting up products, and weekly',
      aim: 'Each variant has a level at which it needs reordering. SalesCenta flags anything at or below it, so you reorder before shelves are empty.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Products › the product, and Inventory'],
        ['When', 'At setup, then weekly'],
        ['Feeds', 'The Low Stock report'],
      ],
      slides: [
        {
          title: 'Set the alert level',
          points: [
            'Open the product. For each variant, set **Low stock at**: the quantity at which you need to reorder.',
            'Base it on how many sell **in the time a reorder takes to arrive**, plus a margin.',
          ],
          picture: web(
            '/products',
            'A product’s Low stock at field, with the sum that gives 12',
            [
              head('Hotel Pillow – Standard', {
                back: 'Back to products',
                buttons: [main('Save')],
              }),
              card(undefined, [
                fields(
                  2,
                  ['In stock', '36'],
                  ['Low stock at', '12', 1, 'Time to reorder'],
                ),
              ]),
              card(
                'How to work it out',
                [
                  lines(
                    ['Sold in a week', '4'],
                    ['A reorder takes', '2 weeks'],
                    ['Margin', '4'],
                    ['Low stock at', '12', { strong: true }],
                  ),
                ],
                2,
              ),
            ],
            stock('Products'),
          ),
        },
        {
          title: 'Check it weekly',
          points: [
            'On **Inventory**, the **Status** column shows **Low stock**, **Not stocked** or **OK** for each location.',
            'Or download the **Low Stock** report from **Reports**, to send to purchasing.',
            'Decide for each item: reorder, move stock between locations (I-03), or let it run out.',
          ],
          picture: web(
            '/inventory',
            'Inventory’s Status column, with one product low',
            [
              head('Inventory'),
              table(
                ['Product', 'In Stock', 'Committed', 'Status'],
                [
                  ['Duvet – King', '2', '8', tagCell('Low stock', 'amber', 1)],
                  [
                    'Hand Towel – Grey',
                    '—',
                    '—',
                    tagCell('Not stocked', 'grey'),
                  ],
                  ['Bath Towel – White', '108', '12', tagCell('OK', 'green')],
                ],
                [1.7, 0.8, 1, 1],
              ),
              card('Then', [
                lines(
                  ['Low Stock report', 'Send to purchasing', { mark: 2 }],
                  ['Duvet – King', 'Reorder 20', { mark: 3 }],
                ),
              ]),
            ],
            stock('Inventory'),
          ),
        },
      ],
      never: [
        'Set every alert to the same number.',
        'Ignore alerts on products that sell fast.',
      ],
      trouble: [
        ['There are too many alerts', 'Lower the levels on slow sellers.'],
        [
          'It ran out without an alert',
          'Raise its level, and check it was set on every variant.',
        ],
      ],
      rules: [
        'The low-stock list goes to {goes_to|Who gets the list|Purchasing} every {every|How often|Friday}. Reorders are approved by {approver|Who approves reorders|Operations Manager}.',
      ],
      questions: [
        {
          ask: 'You sell 5 a week and a reorder takes 2 weeks. What’s a sensible level?',
          options: ['About 12', '5', '50'],
          why: 'Ten will sell while you wait, plus a small margin.',
          hint: 'How many will sell before the new ones arrive?',
        },
        {
          ask: 'Something is low in Lekki, but Abuja has plenty. What could you do?',
          options: [
            'Move some with a transfer',
            'Always reorder from the supplier',
            'Lower the alert so it goes away',
          ],
          why: 'Low stock at one location isn’t always low stock everywhere.',
          hint: 'Do you need to buy more?',
        },
      ],
    },
    {
      code: 'I-11',
      title: 'Returned goods',
      when: 'A customer’s goods come back',
      aim: 'Goods that come back are inspected before anything goes on the shelf. Only what is fit to sell is restocked.',
      facts: [
        ['Who', 'Inventory Manager, with Sales'],
        ['Where', 'Orders › Process return, and Stock Movements'],
        ['Recorded by', 'Sales, when they process the return'],
        ['Checked by', 'Inventory Manager'],
      ],
      slides: [
        {
          title: 'Inspect what comes back',
          points: [
            'Check each returned item against the return: product, variant and quantity.',
            'Decide its condition: fit to sell, damaged or missing.',
            'Tell whoever processes the return (Sales S-11), so they choose **Restock**, **Discard** or **Missing** for each line.',
          ],
          picture: paper(
            'An inspection note for a return: one pillow fit to sell, one torn',
            [
              head('Return check · ORD-000198'),
              table(
                ['Item', 'Back', 'Condition', 'Tell Sales'],
                [
                  [
                    cell('Down Pillow – King', { mark: 1 }),
                    '1',
                    cell('Fit to sell', { mark: 2 }),
                    cell('Restock', { mark: 3 }),
                  ],
                  [
                    'Down Pillow – King',
                    '1',
                    cell('Torn seam', { red: true }),
                    'Discard',
                  ],
                  [
                    'Bath Towel – White',
                    '0',
                    cell('Not in the box', { red: true }),
                    'Missing',
                  ],
                ],
                [1.5, 0.5, 1.1, 0.9],
              ),
            ],
          ),
        },
        {
          title: 'Check it was recorded',
          points: [
            'Restocked items show in **Stock Movements** as a return restock, at the location chosen.',
            'Exchanges send the replacement from the location chosen on the return. Check it went out.',
            'Discarded items never come back into stock. Keep them aside for the supplier or disposal.',
          ],
          picture: web(
            '/inventory/movements',
            'Stock movements showing a return restocked and its replacement sent',
            [
              head('Stock Movements'),
              table(
                ['Time', 'Type', 'Item', 'Change'],
                [
                  [
                    'Today 14:10',
                    cell('Return restock', { mark: 1 }),
                    'Down Pillow – King',
                    '+1',
                  ],
                  [
                    'Today 14:10',
                    cell('Exchange out', { mark: 2 }),
                    'Hotel Pillow – Standard',
                    '−2',
                  ],
                ],
                [1, 1.2, 1.7, 0.7],
              ),
              note(
                'Down Pillow – King × 1, torn: kept aside for the supplier.',
                'amber',
                3,
              ),
            ],
            stock('Stock Movements'),
          ),
        },
      ],
      never: [
        'Put returned goods on the shelf before the return is processed.',
        'Restock damaged items, or items out of their packaging when your rules say not to.',
      ],
      trouble: [
        [
          'The item isn’t what was sold',
          'Stop. Tell the Sales Lead before anything is processed.',
        ],
        ['It was restocked at the wrong location', 'Move it with a transfer.'],
      ],
      rules: [
        'Returned goods are inspected by {inspected_by|Who inspects returns|Inventory Manager} within {inspect_days|Days to inspect|2} days. Damaged returns go to {damaged_to|Where damaged returns go|the supplier}.',
      ],
      questions: [
        {
          ask: 'A returned towel looks fine. When can it go back on the shelf?',
          options: [
            'After the return is processed as Restock',
            'Straight away',
            'After a week',
          ],
          why: 'Until then, the shelf has one more than SalesCenta does.',
          hint: 'When does the count go up?',
        },
        {
          ask: 'The return says pillow, but the box has a towel. What do you do?',
          options: [
            'Stop and tell the Sales Lead',
            'Restock the towel',
            'Process it as a pillow',
          ],
          why: 'Nothing is processed until someone knows what happened.',
          hint: 'Is this the item you sold them?',
        },
      ],
    },
    {
      code: 'I-12',
      title: 'Locations and online orders',
      when: 'A shop or warehouse opens, moves or closes',
      aim: 'Each warehouse and shop is a location with its own stock. Which ones send online orders decides what the website can sell.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Settings › Locations'],
        ['When', 'A location opens, moves or closes'],
        ['Tell', 'Sales Leads and staff at that location'],
      ],
      slides: [
        {
          title: 'Add or edit a location',
          points: [
            '**Name**, **Code**, and **Type**: Warehouse or Retail. Then the address.',
            '**Fulfill online orders from this location**: tick it only where online orders can really be packed and sent.',
            'Save. Then give staff at that location access to it: ask whoever manages users.',
          ],
          tip: 'Online stock is the stock at locations that fulfil online orders. Online orders choose among them by the customer’s state.',
          picture: web(
            '/settings/locations',
            'Locations in Settings, with only the warehouse sending online orders',
            [
              head('Locations', { buttons: [main('Add location')] }),
              table(
                ['Name', 'Type', 'Online orders', 'Status'],
                [
                  ['Warehouse', 'Warehouse', 'Ships', 'Active'],
                  ['Lekki Store', 'Retail', '—', 'Active'],
                ],
                [1.2, 1, 1.1, 0.8],
              ),
              card('Edit location', [
                fields(2, ['Name', 'Warehouse', 1], ['Type', 'Warehouse', 1]),
                checks(['Fulfill online orders from this location', true, 2]),
                buttons(main('Save', 3)),
              ]),
            ],
            settings('Locations'),
          ),
        },
        {
          title: 'Closing a location',
          points: [
            'Move all its stock out with transfers first (I-03), and settle them.',
            'Make sure no orders still fulfil from it and no transfers are on the way.',
            'Then set it **inactive**. Never delete a location that has history.',
          ],
          picture: web(
            '/settings/locations',
            'A shop with no stock, orders or transfers left, set to inactive',
            [
              head('Abuja Store', { back: 'Locations' }),
              stats(
                ['Stock left', '0', undefined, 1],
                ['Open orders', '0', undefined, 2],
                ['Transfers', '0', undefined, 2],
              ),
              card(undefined, [
                pick('Inactive', ['Active', 'Inactive'], {
                  label: 'Status',
                  mark: 3,
                }),
                buttons(main('Save')),
              ]),
            ],
            settings('Locations'),
          ),
        },
      ],
      never: [
        'Tick online orders for a shop that can’t pack and send.',
        'Close a location with stock still on it.',
        'Delete a location that has history.',
      ],
      trouble: [
        [
          'Online orders go to the wrong place',
          'Check which locations have online orders ticked, and their stock.',
        ],
        [
          'Staff can’t see their location',
          'Ask whoever manages users to give them access to it.',
        ],
      ],
      questions: [
        {
          ask: 'A shop is closing. What comes first?',
          options: [
            'Move all its stock out with transfers',
            'Set it inactive',
            'Delete it',
          ],
          why: 'Stock at a closed location can’t be sold or found.',
          hint: 'What is still sitting on its shelves?',
        },
        {
          ask: 'Lekki Store can’t pack parcels. Should online orders be ticked for it?',
          options: [
            'No, orders would go there and wait',
            'Yes, so its stock shows online',
            'Yes, on quiet days',
          ],
          why: 'Online orders pick a location from the ones that are ticked.',
          hint: 'What happens to an order that lands there?',
        },
      ],
    },
    {
      code: 'I-13',
      title: 'Stock reports',
      when: 'Monthly, or when asked',
      aim: 'Stock reports turn the day’s records into lists for counting, reordering and month-end.',
      facts: [
        ['Who', 'Inventory Manager'],
        ['Where', 'Reports'],
        ['Formats', 'Excel, CSV or PDF'],
        ['Rhythm', 'Monthly, or when asked'],
      ],
      slides: [
        {
          title: 'Download the report',
          points: [
            'Go to **Reports** and open the report you need.',
            'Pick the location, or all of them, and the period.',
            'Choose the format, then download it.',
          ],
          picture: web(
            '/reports',
            'The Stock on Hand report with its location, date and format chosen',
            [
              head('Stock on Hand', { back: 'Reports' }),
              card(undefined, [
                fields(
                  2,
                  ['Location', 'All locations', 2],
                  ['As of', '31 December 2026', 2],
                ),
                pick('Excel', ['Excel', 'CSV', 'PDF'], {
                  label: 'Format',
                  mark: 3,
                }),
                buttons(main('Download', 3)),
              ]),
              table(
                ['Item', 'Location', 'On hand'],
                [
                  ['Hotel Pillow – Standard', 'Warehouse', '40'],
                  ['Bath Towel – White', 'Warehouse', '120'],
                ],
                [1.7, 1, 0.8],
              ),
            ],
            stock('Reports', 1),
          ),
        },
        {
          title: 'Which report for what',
          points: [
            '**Counting and buying**: Stock on Hand for month-end, Low Stock for the reorder list.',
            '**Finance**: Stock Valuation is the value at cost. Dead Stock is what isn’t selling: move it, discount it or stop buying it.',
            '**Finding a difference**: Stock Movements traces it (I-06). Transfer Summary shows what moved, and what was lost on the way.',
          ],
          picture: web(
            '/reports',
            'Six stock reports and what each is for',
            [
              head('Reports'),
              table(
                ['Report', 'Use it for'],
                [
                  [cell('Stock on Hand', { mark: 1 }), 'Month-end stock'],
                  ['Low Stock', 'What to reorder'],
                  [
                    cell('Stock Valuation', { mark: 2 }),
                    'What stock is worth, at cost',
                  ],
                  ['Dead Stock', 'What isn’t selling'],
                  [cell('Stock Movements', { mark: 3 }), 'Why a count is off'],
                  ['Transfer Summary', 'What moved, and losses in transit'],
                ],
                [1, 1.6],
              ),
            ],
            stock('Reports'),
          ),
        },
      ],
      rules: [
        'Month-end stock and valuation go to {goes_to|Who gets month-end stock|Finance} by {send_by|Sent by|the 3rd of the month}.',
        'Dead stock is reviewed every {review_every|How often dead stock is reviewed|quarter} with {review_with|Who reviews it with you|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'Finance asks what your stock is worth. Which report?',
          options: ['Stock Valuation', 'Stock on Hand', 'Dead Stock'],
          why: 'It shows the value of stock at cost.',
          hint: 'Which one is about money, not quantity?',
        },
        {
          ask: 'You need to find out why a count is wrong. Which report?',
          options: ['Stock Movements', 'Low Stock', 'Stock Valuation'],
          why: 'It lists every sale, transfer and adjustment.',
          hint: 'Which one shows what happened, line by line?',
        },
      ],
    },
  ],
};
