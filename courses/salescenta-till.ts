import {
  web,
  paper,
  sales,
  button,
  main,
  tag,
  head,
  search,
  cell,
  tagCell,
  table,
  fields,
  facts,
  lines,
  buttons,
  pick,
  choices,
  checks,
  stats,
  note,
  tiles,
  card,
  split,
  dialog,
  menu,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/** From the SalesCenta Till SOP, version 1.0, December 2026, with
 * SalesCenta's screens as they were on 21 December. */
export const salescentaTill: CourseSource = {
  slug: 'salescenta-till',
  title: 'SalesCenta: Till',
  category: 'Sales',
  summary:
    'How staff serve walk-in customers at the till: ringing up, taking payment, handing over and closing, so the money and the stock both add up.',
  audience: 'Sales and Sales Lead',
  suggestedRoles: ['sales', 'cashier', 'shop assistant'],
  colour: 'plum',
  addedOn: '2026-12-21',
  sample: 'T-04',
  lessons: [
    {
      code: 'T-01',
      title: 'Open the till',
      when: 'Start of every shift',
      aim: 'Before the first sale, the till is set to your shop, the right tax and order type, and the cash float is counted.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Point of Sale › Till settings'],
        ['Takes', '5 minutes'],
        ['Checked by', 'Sales Lead'],
      ],
      slides: [
        {
          title: 'Set up the till',
          points: [
            'Open **Point of Sale** and click **Till settings**.',
            '**Location**: your shop. Every sale takes stock from here.',
            '**Tax**: as your company rules say, or No tax.',
            '**Order type**: as your company rules say.',
            'Click **Done**.',
          ],
          tip: 'Check the store switcher too. A company with several stores keeps a separate till for each.',
          picture: web(
            '/pos',
            'The till with its settings open: location, tax and order type',
            [
              head('Point of Sale', { buttons: [button('Till settings', 1)] }),
              tiles(
                undefined,
                ['Hotel Pillow', '₦39,000', 40],
                ['Bath Towel', '₦7,000', 108],
                ['Reed Diffuser', '₦18,500', 9],
              ),
            ],
            {
              over: [
                dialog(
                  'Till settings',
                  undefined,
                  [
                    fields(
                      1,
                      ['Location', 'Lekki Store', 2],
                      ['Tax', 'VAT (7.5%)', 3],
                      ['Order type', 'Stock First', 4],
                    ),
                  ],
                  main('Done', 5),
                ),
              ],
            },
          ),
        },
        {
          title: 'Before the first customer',
          points: [
            'Count the opening cash float and write it on the close sheet (T-08).',
            'Check the POS card machine is on, charged and has paper.',
            'Check for sales left parked from yesterday (T-07). Resume or discard them with your Sales Lead.',
          ],
          picture: paper(
            'The top of a close sheet with the opening float counted and two checks',
            [
              head('Close sheet · Lekki Store'),
              facts(
                ['Date', '9 December'],
                ['Opening float', '₦20,000', 1],
                ['Counted by', 'Ada'],
              ),
              checks(
                ['Card machine on, charged, has paper', true, 2],
                ['Parked sales cleared', false, 3],
              ),
            ],
          ),
        },
      ],
      never: [
        'Sell with the till on another shop’s location.',
        'Change the order type or tax during the day without your Sales Lead.',
      ],
      trouble: [
        [
          'Your shop isn’t in Location',
          'Ask your Sales Lead. You need access to that location.',
        ],
        [
          'The card machine isn’t working',
          'Tell customers before ringing up. Take cash or transfer only.',
        ],
      ],
      rules: [
        'Opening float is ₦{float|Opening cash float|20,000}, counted by {float_by|Who counts the float|Cashier}.',
        'Till order type: {order_type|Stock First or Payment First|Stock First}. Tax: {tax|Tax on till sales|VAT 7.5%}.',
      ],
      questions: [
        {
          ask: 'Why must the till’s location be your shop?',
          options: [
            'Every sale takes stock from that location',
            'It changes the language on receipts',
            'It sets the price of each item',
          ],
          why: 'On the wrong location, another shop’s stock goes down and yours stays wrong.',
          hint: 'What changes in the background when you sell something?',
        },
        {
          ask: 'The card machine isn’t working this morning. When do you tell customers?',
          options: [
            'Before you ring up their items',
            'After they try their card',
            'Only if they ask',
          ],
          why: 'They can choose cash or a transfer before you start.',
          hint: 'When is it easiest for them to choose another way to pay?',
        },
      ],
    },
    {
      code: 'T-02',
      title: 'Ring up a sale',
      when: 'A customer is ready to buy',
      aim: 'Scan or search each item into the cart, check the quantities, and add the customer when they want a named receipt, credit or delivery.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Point of Sale'],
        ['Takes', 'Under a minute'],
        ['Next', 'T-04 Take payment'],
      ],
      flow: {
        stages: ['Ring up', 'Take payment', 'Receipt', 'Hand over'],
        to: 'Ring up',
      },
      slides: [
        {
          title: 'Add the items',
          points: [
            'Scan each item’s barcode. The box clears for the next scan.',
            'No barcode? Search by name or SKU and tap the product. Tiles show how many are in stock here.',
            'Change quantities with **+** and **−** on the cart line. Remove a wrong line with **×**.',
          ],
          picture: web(
            '/pos',
            'The till: the scan box, product tiles and a cart with three items',
            [
              head('Point of Sale', { buttons: [button('Till settings')] }),
              split(
                [
                  search('Scan a barcode, or search products and SKU', 1),
                  tiles(
                    2,
                    ['Hotel Pillow', '₦39,000', 40],
                    ['Bath Towel', '₦7,000', 108],
                    ['Reed Diffuser', '₦18,500', 9],
                    ['Duvet – King', '₦96,000', 0],
                    ['Hand Towel', '₦4,500', 64],
                    ['Scented Candle', '₦12,000', 22],
                  ),
                ],
                [
                  card('Cart — 3 items', [
                    lines(
                      [
                        'Bath Towel',
                        '−  2  +  ×',
                        { small: '₦7,000', mark: 3 },
                      ],
                      ['Reed Diffuser', '−  1  +  ×', { small: '₦18,500' }],
                      ['Total', '₦32,500', { strong: true }],
                    ),
                    buttons(main('Complete Order')),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Add the customer',
          points: [
            'Click **Add Customer** and type their name or phone. You can add a new customer from the same box.',
            'Always add them for **store credit, loyalty, a pay-later balance or a delivery**. A receipt with no customer is a walk-in sale.',
          ],
          tip: 'Item not on the till? Ask your Sales Lead before using **Add Custom Item**. Custom items don’t move stock.',
          picture: web(
            '/pos',
            'The cart with a customer being searched for by phone',
            [
              head('Point of Sale', {
                buttons: [button('Hold'), button('Till settings')],
              }),
              split(
                [
                  tiles(
                    undefined,
                    ['Hotel Pillow', '₦39,000', 40],
                    ['Bath Towel', '₦7,000', 108],
                    ['Reed Diffuser', '₦18,500', 9],
                    ['Hand Towel', '₦4,500', 64],
                  ),
                ],
                [
                  card('Customer', [
                    search('0802 555 0143', 1),
                    choices({
                      title: 'Amara Eze',
                      text: '+234 802 555 0143 · ₦5,000 store credit',
                      on: true,
                      mark: 2,
                    }),
                  ]),
                  card('Cart — 3 items', [
                    lines(['Total', '₦32,500', { strong: true }]),
                    buttons(main('Complete Order')),
                  ]),
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Ring up an item as a different product with the same price.',
        'Sell an item showing Out of stock on Payment First without checking the shelf.',
      ],
      trouble: [
        [
          'The till says “No product has the code”',
          'Search by name instead, and tell the Inventory Manager.',
        ],
        [
          'Out of stock, but it’s on the shelf',
          'Sell it from search if the till allows it, and tell the Inventory Manager the count is wrong.',
        ],
        [
          'The item isn’t on the till',
          'Ask your Sales Lead before using Add Custom Item. Custom items don’t move stock.',
        ],
      ],
      questions: [
        {
          ask: 'A towel won’t scan, but another towel is the same price. What do you do?',
          options: [
            'Search for the right towel by name',
            'Ring up the other towel',
            'Give it to the customer free',
          ],
          why: 'Ringing up the wrong product makes two stock counts wrong.',
          hint: 'Which item’s stock should go down?',
        },
        {
          ask: 'When must you add the customer to the sale?',
          options: [
            'For store credit, loyalty, pay later or delivery',
            'For every cash sale',
            'Never, the till does it',
          ],
          why: 'Those all need a name to go against. A simple cash sale can stay a walk-in.',
          hint: 'Which sales need a person to belong to?',
        },
      ],
    },
    {
      code: 'T-03',
      title: 'Prices, discounts and delivery',
      when: 'A price changes, a discount applies, or it is delivered',
      aim: 'Price changes, discounts and delivery fees go in the cart before payment, within your company’s limits, so receipts and reports show what really happened.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Point of Sale › the cart'],
        ['Needs', 'Approval above your limits'],
        ['Checked by', 'Sales Lead, weekly'],
      ],
      slides: [
        {
          title: 'Change the cart',
          points: [
            '**Price**: the pencil on a line changes its price for this sale only. Stay within your limit.',
            '**Discount** takes an amount off the whole sale.',
            '**Shipping** adds a delivery fee when the goods are being delivered.',
            'Tax is added on what is left after discounts, as set in Till settings.',
          ],
          tip: 'A discount for the whole sale goes on **Discount**, not on each line’s price. Reports then show it as a discount.',
          picture: web(
            '/pos',
            'A cart with a price pencil, a discount, shipping and tax',
            [
              head('Point of Sale', {
                buttons: [button('Hold'), button('Till settings')],
              }),
              card('Cart — 3 items', [
                lines(
                  ['Bath Towel', '−  2  +  ×', { small: '₦7,000 ✎', mark: 1 }],
                  ['Reed Diffuser', '−  1  +  ×', { small: '₦18,500 ✎' }],
                ),
                buttons(button('Discount', 2), button('Shipping', 3)),
                lines(
                  ['Subtotal', '₦32,500'],
                  ['Discount', '−₦2,000'],
                  ['VAT (7.5%)', '₦2,288', { mark: 4 }],
                  ['Total', '₦32,788', { strong: true }],
                ),
                buttons(main('Complete Order')),
              ]),
            ],
          ),
        },
        {
          title: 'Delivery from the till',
          points: [
            'Add the customer **with their address**.',
            'Add the delivery fee with **Shipping**.',
            'After payment, the order is sent or fulfilled from the order page (T-06).',
          ],
          picture: web(
            '/pos',
            'A till sale for delivery, with the customer’s address and a shipping fee',
            [
              head('Point of Sale', { buttons: [button('Till settings')] }),
              split(
                [
                  card('Customer', [
                    choices({
                      title: 'Amara Eze',
                      text: '14 Admiralty Way, Lekki Phase 1, Lagos',
                      on: true,
                      mark: 1,
                    }),
                  ]),
                ],
                [
                  card('Cart — 3 items', [
                    lines(
                      ['Items', '₦32,500'],
                      ['Shipping', '₦3,500', { mark: 2 }],
                      ['Total', '₦36,000', { strong: true }],
                    ),
                    buttons(main('Complete Order')),
                  ]),
                ],
              ),
              card('After payment', [
                lines(['Order ORD-000231', 'Request Dispatch', { mark: 3 }]),
              ]),
            ],
          ),
        },
      ],
      never: [
        'Discount or change a price above your limit without approval.',
        'Lower a price to match a customer’s offer without asking.',
      ],
      trouble: [
        [
          'The customer has a discount code',
          'Codes work at the online checkout. At the till, use Discount for the amount, if approved.',
        ],
        [
          'The price on the shelf differs',
          'Sell at the till price and tell your Sales Lead which is right.',
        ],
      ],
      rules: [
        'At the till, staff may discount up to ₦{amount|Discount limit in naira|5,000} or {percent|Discount limit in percent|5}%. Above that, {approver|Who approves more|Sales Lead} approves.',
      ],
      questions: [
        {
          ask: 'You’re giving ₦2,000 off the whole sale. Where does it go?',
          options: [
            'In Discount',
            'Spread across each line’s price',
            'In Shipping, as a minus',
          ],
          why: 'Reports then show it as a discount, not as cheaper products.',
          hint: 'What should the report call it?',
        },
        {
          ask: 'The shelf says ₦6,500 but the till says ₦7,000. What do you charge?',
          options: [
            '₦7,000, and tell your Sales Lead',
            '₦6,500, by changing the price',
            'Something in the middle',
          ],
          why: 'Your Sales Lead decides which one is right and fixes the other.',
          hint: 'Is it your decision which price is right?',
        },
      ],
    },
    {
      code: 'T-04',
      title: 'Take payment',
      when: 'Cash, card, transfer or store credit',
      aim: 'Payment is taken in the method the customer really used, and only once the money is in hand: counted, approved or seen in the account.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Point of Sale › Complete Order'],
        ['Order becomes', 'Paid, or Fulfilled on Stock First'],
        ['Next', 'T-06 Receipt'],
      ],
      flow: {
        stages: ['Ring up', 'Take payment', 'Receipt', 'Hand over'],
        to: 'Take payment',
      },
      slides: [
        {
          title: 'Take the money',
          points: [
            'Click **Complete Order** (**Confirm Order** on Payment First), then **Take payment**. Has store credit? Tick **Use store credit**, and take the rest another way.',
            'Choose **Cash**, **Card** or **Transfer**.',
            '**Amount paid now**: what you actually received.',
            'Click **Confirm Payment**.',
          ],
          picture: web(
            '/pos',
            'The Complete Order window with store credit, the payment method and the amount',
            [
              head('Point of Sale', { buttons: [button('Till settings')] }),
              tiles(
                undefined,
                ['Hotel Pillow', '₦39,000', 40],
                ['Bath Towel', '₦7,000', 108],
                ['Reed Diffuser', '₦18,500', 9],
              ),
            ],
            {
              over: [
                dialog(
                  'Complete Order',
                  'Amount to pay ₦32,500',
                  [
                    pick('Take payment', ['Take payment', 'Pay later']),
                    checks(['Use store credit · ₦5,000 available', false, 1]),
                    pick('Card', ['Cash', 'Card', 'Transfer'], {
                      label: 'Payment method',
                      mark: 2,
                    }),
                    fields(1, ['Amount paid now', '32500', 3]),
                  ],
                  main('Confirm Payment of ₦32,500', 4),
                ),
              ],
            },
          ),
        },
        {
          title: 'Before you confirm',
          points: [
            '**Cash**: it is counted and in the drawer. Give change from the drawer, never from your pocket.',
            '**Card**: the POS machine slip says **approved**. Keep the merchant copy.',
            '**Transfer**: you, or someone with bank access, has seen it arrive in the business account.',
          ],
          careful:
            'A customer’s screenshot is not proof. Screenshots can be edited.',
          picture: paper(
            'What to check for cash, card and transfer before confirming',
            [
              head('Is the money really in?'),
              table(
                ['Method', 'Confirm only when'],
                [
                  [cell('Cash', { mark: 1 }), 'Counted and in the drawer'],
                  [cell('Card', { mark: 2 }), 'The slip says APPROVED'],
                  [
                    cell('Transfer', { mark: 3 }),
                    'Seen in the business account',
                  ],
                ],
                [1, 2],
              ),
              card('POS slip · merchant copy', [
                facts(['Amount', '₦32,500'], ['Card', '•••• 4471']),
                note('APPROVED', 'green'),
              ]),
            ],
          ),
        },
      ],
      never: [
        'Confirm a transfer you haven’t seen arrive.',
        'Choose Card for a transfer, or the other way round. The till close won’t match.',
      ],
      trouble: [
        [
          'The card is declined',
          'Don’t confirm. Ask for another card or method.',
        ],
        [
          'They want to pay two ways',
          'Take one now and the rest as a second payment on the invoice.',
        ],
      ],
      questions: [
        {
          ask: 'The customer shows you a transfer on their phone. When do you confirm it?',
          options: [
            'When it’s seen in the business account',
            'Straight away, you can see it’s sent',
            'When they’ve left the shop',
          ],
          why: 'A screen on their phone is not proof. The money in the account is.',
          hint: 'Whose account needs to show the money?',
        },
        {
          ask: 'They paid by transfer but you chose Card. What goes wrong?',
          options: [
            'The till close won’t match',
            'The customer is charged twice',
            'Nothing, it’s the same money',
          ],
          why: 'At close, card payments are checked against the card machine’s report.',
          hint: 'Think about what is checked at the end of the shift.',
        },
      ],
    },
    {
      code: 'T-05',
      title: 'Pay later and part payments',
      when: 'The customer can’t pay it all now',
      aim: 'When a customer can’t pay in full, the sale still goes in, with what was paid and the balance on their invoice. It needs approval because it is credit.',
      facts: [
        ['Who', 'Sales Lead, or Sales with approval'],
        ['Where', 'Point of Sale › Complete Order'],
        ['Order stays', 'Unpaid until the balance is in'],
        ['Needs', 'Approval'],
      ],
      slides: [
        {
          title: 'The customer pays nothing now',
          points: [
            'Get approval first. Then choose **Pay later**.',
            'Click **Confirm order**. The order goes to its invoice unpaid, under the customer’s name.',
          ],
          picture: web(
            '/pos',
            'The Complete Order window with Pay later chosen',
            [
              head('Point of Sale', { buttons: [button('Till settings')] }),
              tiles(
                undefined,
                ['Duvet – King', '₦96,000', 4],
                ['Bath Towel', '₦7,000', 108],
                ['Reed Diffuser', '₦18,500', 9],
              ),
            ],
            {
              over: [
                dialog(
                  'Complete Order',
                  'Amount to pay ₦96,000',
                  [
                    pick('Pay later', ['Take payment', 'Pay later'], {
                      mark: 1,
                    }),
                    note('The order goes to its invoice unpaid.'),
                  ],
                  main('Confirm order', 2),
                ),
              ],
            },
          ),
        },
        {
          title: 'The customer pays part now',
          points: [
            'Enter what they paid in **Amount paid now**. The balance left on the invoice shows under it.',
            'Click **Take ₦50,000 and confirm**.',
          ],
          tip: 'Collect the rest later on the invoice (Sales S-06). Goods going home before full payment is lay-buy, and needs approval (Sales S-07).',
          picture: web(
            '/pos',
            'The Complete Order window with a part payment and the balance under it',
            [
              head('Point of Sale', { buttons: [button('Till settings')] }),
              tiles(
                undefined,
                ['Duvet – King', '₦96,000', 4],
                ['Bath Towel', '₦7,000', 108],
                ['Reed Diffuser', '₦18,500', 9],
              ),
            ],
            {
              over: [
                dialog(
                  'Complete Order',
                  'Amount to pay ₦96,000',
                  [
                    pick('Take payment', ['Take payment', 'Pay later']),
                    fields(1, ['Amount paid now', '50000', 1]),
                    note('Balance left on the invoice: ₦46,000', 'amber'),
                  ],
                  main('Take ₦50,000 and confirm', 2),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Use pay later for a customer with no name and phone on the sale.',
        'Let goods leave unpaid without approval.',
      ],
      trouble: [
        [
          'The customer doesn’t come back to pay',
          'Tell your Sales Lead, with the order number and balance.',
        ],
        [
          'They pay later at another shop',
          'Record it on the invoice, not as a new till sale.',
        ],
      ],
      rules: [
        'Pay later and part payment are allowed for {allowed_for|Who can pay later|Regular customers}, approved by {approver|Who approves it|Sales Lead}.',
        'Balances are due within {due_days|Days to pay the balance|14} days.',
      ],
      questions: [
        {
          ask: 'A customer comes back to pay their balance in cash. Where does it go?',
          options: [
            'On the invoice, as a payment',
            'On the till, as a new sale',
            'On the close sheet only',
          ],
          why: 'A new sale would take stock off again and leave the invoice unpaid.',
          hint: 'Where is the balance written down?',
        },
        {
          ask: 'What must be on a pay-later sale?',
          options: [
            'The customer’s name and phone',
            'The customer’s card number',
            'Nothing extra',
          ],
          why: 'Without them, nobody can follow up the money.',
          hint: 'How will you reach them if they don’t come back?',
        },
      ],
    },
    {
      code: 'T-06',
      title: 'Receipt and handing over',
      when: 'Payment is done',
      aim: 'Every paid sale ends with a receipt and the goods handed over, so stock comes off when the goods leave.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Sale Complete, then the order'],
        ['Order ends as', 'Fulfilled'],
        ['Keep', 'Card slips with the close sheet'],
      ],
      flow: {
        stages: ['Ring up', 'Take payment', 'Receipt', 'Hand over'],
        to: 'Hand over',
      },
      slides: [
        {
          title: 'Give the receipt',
          points: [
            'Read the **order number** to the customer if they ask for it.',
            'Check **Balance due** says Paid in full, unless a pay later was approved.',
            'Click **Print receipt** and hand it over with the goods.',
          ],
          tip: 'On Payment First the window says **Order Confirmed** and shows whether stock is held. The goods are handed over on the next slide.',
          picture: web(
            '/pos',
            'The Sale Complete window with the order number, receipt number and balance',
            [
              head('Point of Sale', { buttons: [button('Till settings')] }),
              tiles(
                undefined,
                ['Hotel Pillow', '₦39,000', 40],
                ['Bath Towel', '₦7,000', 106],
                ['Reed Diffuser', '₦18,500', 8],
              ),
            ],
            {
              over: [
                dialog(
                  'Sale Complete',
                  undefined,
                  [
                    stats(['Amount paid', '₦32,500']),
                    facts(
                      ['Order number', 'ORD-000231', 1],
                      ['Receipt number', 'RCP-000188'],
                      ['Balance due', 'Paid in full', 2],
                    ),
                  ],
                  main('Print receipt', 3),
                ),
              ],
            },
          ),
        },
        {
          title: 'Payment First: hand over from the order',
          points: [
            '**Stock First** sales are fulfilled the moment they are paid. There is nothing more to do.',
            '**Payment First**: open the order. If the customer takes the goods now, click **Fulfill Order** and confirm.',
            'Being delivered, or the shop is short? Use **Request Dispatch** instead (Sales S-09).',
          ],
          picture: web(
            '/sales/orders',
            'A paid till order with Fulfill Order and Request Dispatch',
            [
              head('Order ORD-000231', {
                tag: tag('Paid', 'green'),
                buttons: [
                  button('Request Dispatch', 3),
                  main('Fulfill Order', 2),
                ],
              }),
              card(undefined, [
                facts(
                  ['Channel', 'Walk-in'],
                  ['Order type', 'Payment First', 1],
                  ['Delivery', 'In store'],
                  ['Fulfils from', 'Lekki Store'],
                ),
              ]),
              card(undefined, [
                lines(
                  ['Bath Towel', '2 × ₦7,000'],
                  ['Reed Diffuser', '₦18,500'],
                  ['Total', '₦32,500', { strong: true }],
                ),
              ]),
            ],
            sales('Orders'),
          ),
        },
      ],
      never: [
        'Hand over goods from a Payment First sale without fulfilling the order.',
        'Leave a paid till order unfulfilled at the end of the day.',
      ],
      trouble: [
        [
          'The receipt didn’t print',
          'Open the order later and print it again from Payments.',
        ],
        [
          'There’s no Fulfill Order button',
          'Your store sends orders through the warehouse, or the stock isn’t at your shop. Use Request Dispatch.',
        ],
      ],
      questions: [
        {
          ask: 'Your till is on Payment First and the customer is taking the goods. What’s left to do?',
          options: [
            'Fulfil the order from the order page',
            'Nothing, it’s paid',
            'Ring the sale up again',
          ],
          why: 'Until you do, the stock count still has goods that have gone.',
          hint: 'Has the stock come off yet?',
        },
        {
          ask: 'What should Balance due say before you hand over the goods?',
          options: [
            'Paid in full, unless pay later was approved',
            'Any amount is fine',
            'The same as the order number',
          ],
          why: 'It’s your last check that the money is in.',
          hint: 'It’s your last check on the money.',
        },
      ],
    },
    {
      code: 'T-07',
      title: 'Hold and resume a sale',
      when: 'The customer steps away',
      aim: 'When a customer steps away mid-sale, the cart is held so the next person can be served. Held sales are cleared by the end of the day.',
      facts: [
        ['Who', 'Sales, Sales Lead'],
        ['Where', 'Point of Sale › Hold, Parked Sales'],
        ['Kept', 'On this till, at this location'],
        ['Cleared', 'By close of day'],
      ],
      slides: [
        {
          title: 'Hold the sale, then resume it',
          points: [
            'In the cart, click **Hold**. The sale is held and the cart empties for the next customer.',
            'When they come back, open **Parked Sales**. The button only shows while a sale is held.',
            'Pick their sale. If another sale is in the cart, the till asks before replacing it.',
          ],
          tip: 'A held sale is not an order yet. Nothing is reserved, so the items can still sell to someone else.',
          picture: web(
            '/pos',
            'The Hold button in the cart and the Parked Sales list with two sales',
            [
              head('Point of Sale', {
                buttons: [
                  button('Parked Sales (2)', 2),
                  button('Till settings'),
                ],
              }),
              split(
                [
                  tiles(
                    undefined,
                    ['Hotel Pillow', '₦39,000', 40],
                    ['Bath Towel', '₦7,000', 108],
                    ['Reed Diffuser', '₦18,500', 9],
                    ['Hand Towel', '₦4,500', 64],
                  ),
                ],
                [
                  card('Parked Sales', [
                    lines(
                      ['Amara Eze', '₦25,500', { small: '2 items', mark: 3 }],
                      ['Walk-in', '₦18,500', { small: '1 item' }],
                    ),
                  ]),
                  card('Cart — 1 item', [
                    buttons(button('Hold', 1), button('Clear')),
                    lines(['Total', '₦12,000', { strong: true }]),
                  ]),
                ],
              ),
            ],
          ),
        },
        {
          title: 'Clear held sales',
          points: [
            'Customer not coming back? Open **Parked Sales** and discard theirs.',
            'Click **Discard** when it asks **Discard this parked sale?**',
            'At close, no sale stays parked (T-08).',
          ],
          picture: web(
            '/pos',
            'The window that asks you to confirm discarding a parked sale',
            [
              head('Point of Sale', {
                buttons: [
                  button('Parked Sales (1)', 1),
                  button('Till settings'),
                ],
              }),
              tiles(
                undefined,
                ['Hotel Pillow', '₦39,000', 40],
                ['Bath Towel', '₦7,000', 108],
                ['Reed Diffuser', '₦18,500', 9],
              ),
            ],
            {
              over: [
                menu({
                  text: 'Walk-in · 1 item · ₦18,500   ×',
                  on: true,
                  mark: 1,
                }),
                dialog(
                  'Discard this parked sale?',
                  'Walk-in · 1 item · ₦18,500',
                  [],
                  button('Cancel'),
                  main('Discard', 2),
                ),
              ],
            },
          ),
        },
      ],
      never: [
        'Hold a sale to keep stock for a customer. That’s a hold on an order.',
        'Leave sales parked overnight.',
      ],
      trouble: [
        [
          'A parked sale is missing',
          'It belongs to the till and location it was held on. Check Till settings.',
        ],
        [
          'Prices changed since it was held',
          'Check the cart before taking payment.',
        ],
      ],
      questions: [
        {
          ask: 'You hold a sale with the last two towels in it. Can someone else buy them?',
          options: [
            'Yes, a held sale reserves nothing',
            'No, they’re kept for an hour',
            'No, not until you discard it',
          ],
          why: 'To keep stock for someone, hold it on an order instead.',
          hint: 'Is a held sale an order yet?',
        },
        {
          ask: 'It’s closing time and one sale is still parked. What do you do?',
          options: [
            'Discard it, the customer isn’t coming back today',
            'Leave it for tomorrow',
            'Take the money from the drawer to pay it',
          ],
          why: 'No sale stays parked overnight, so the next day starts clean.',
          hint: 'How many parked sales should there be at close?',
        },
      ],
    },
    {
      code: 'T-08',
      title: 'Close the till',
      when: 'End of every shift',
      aim: 'At close, the drawer, the card machine and the bank must match what the till recorded. Any difference is written down the same day, never covered.',
      before: [
        'Parked sales are cleared.',
        'Every paid Payment First sale is fulfilled.',
      ],
      facts: [
        ['Who', 'Sales, then Sales Lead'],
        ['Where', 'Payments, the drawer, the POS machine'],
        ['Takes', '15 minutes'],
        ['Signed by', 'Cashier and Sales Lead'],
      ],
      slides: [
        {
          title: 'Add up what the till says',
          points: [
            'Go to **Payments** and pick your shop.',
            'Add up today’s payments by method: **Cash**, **Card (POS machine)** and **Bank transfer**.',
          ],
          tip: 'Clear parked sales first (T-07), and fulfil any paid Payment First sale still waiting (T-06).',
          picture: web(
            '/sales/payments-received',
            'Today’s payments at one shop, with the method of each',
            [
              head('Payments', { buttons: [button('Lekki Store ▾', 1)] }),
              search('Search by customer, order #, invoice #, reference…'),
              table(
                ['Date', 'Method', 'Amount'],
                [
                  ['Today 17:42', cell('Cash', { mark: 2 }), '₦18,000'],
                  [
                    'Today 16:05',
                    cell('Card (POS machine)', { mark: 2 }),
                    '₦32,500',
                  ],
                  [
                    'Today 12:30',
                    cell('Bank transfer', { mark: 2 }),
                    '₦96,000',
                  ],
                ],
                [1, 1.4, 0.9],
              ),
            ],
            sales('Payments'),
          ),
        },
        {
          title: 'Count, compare, write it down',
          points: [
            'Count the cash, take out the float, and compare it with SalesCenta.',
            'Run the POS machine’s end-of-day report and compare it with Card.',
            'Write any difference on the sheet, with what you think happened.',
          ],
          careful: 'Never top up or take out cash to make it match.',
          picture: paper(
            'A close sheet comparing SalesCenta with what was counted, ₦500 short on cash',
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
                  [
                    cell('Card, POS report', { mark: 2 }),
                    '₦32,500',
                    '₦32,500',
                    '0',
                  ],
                  ['Transfers, on statement', '₦96,000', 'Sales Lead', ''],
                ],
                [1.6, 1, 1, 0.9],
              ),
              note('₦500 short: wrong change given at about 3 pm.'),
            ],
          ),
        },
        {
          title: 'Hand over',
          points: [
            'Sign the sheet.',
            'Hand the cash, the card slips and the signed sheet to your Sales Lead.',
            'They check the transfers against the bank statement (Sales Lead L-02).',
          ],
          picture: paper(
            'The bottom of the close sheet, signed by the cashier and ready for the Sales Lead',
            [
              head('Close sheet · Lekki Store'),
              checks(
                ['Cash, less the float', true, 2],
                ['Card slips', true, 2],
                ['Transfers checked on the statement', false, 3],
              ),
              fields(
                2,
                ['Cashier', 'Ada O.', 1],
                ['Sales Lead', '', undefined, 'Signature'],
                ['Date', '9 December'],
              ),
            ],
          ),
        },
      ],
      never: [
        'Top up the drawer, or take cash out, to make it match.',
        'Leave a difference for tomorrow.',
      ],
      rules: [
        'Cash is banked by {banked_by|Who banks the cash|Sales Lead} each {bank_day|How often|day}.',
        'Differences over ₦{difference|Difference that is reported|1,000} go to {reported_to|Who it is reported to|Finance} the same day.',
      ],
      questions: [
        {
          ask: 'The drawer is ₦500 short. What do you do?',
          options: [
            'Write the difference on the sheet, with what you think happened',
            'Put in ₦500 of your own',
            'Leave it and hope it matches tomorrow',
          ],
          why: 'A difference that’s written down can be found and fixed. A covered one can’t.',
          hint: 'If you cover it, will anyone ever find out why?',
        },
        {
          ask: 'What do you take out before comparing the cash?',
          options: [
            'The opening float',
            'The card slips',
            'The change you gave',
          ],
          why: 'The float was in the drawer before the first sale.',
          hint: 'What was already in the drawer this morning?',
        },
      ],
    },
    {
      code: 'T-09',
      title: 'Returns and exchanges for till sales',
      when: 'A customer brings something back',
      aim: 'Goods bought at the till come back through the order’s return, never through the till itself.',
      facts: [
        ['Who', 'Sales, with Sales Lead approval'],
        ['Where', 'Orders › the order › Return'],
        ['For', 'Fulfilled till sales'],
        ['Full steps', 'Sales S-11'],
      ],
      slides: [
        {
          title: 'Find the sale',
          points: [
            'Ask for the receipt. Search **Orders** for the order number on it, or for the customer.',
            'No receipt? Search **Payments** by customer or amount to find the order.',
            'Check the items and the date against your company’s return rules.',
          ],
          picture: web(
            '/sales/orders',
            'Orders searched by the number on the receipt, with one match',
            [
              head('Orders'),
              search('ORD-000231', 1),
              table(
                ['Order', 'Customer', 'Date', 'Status', 'Total'],
                [
                  [
                    'ORD-000231',
                    'Walk-in',
                    cell('9 Dec', { mark: 3 }),
                    tagCell('Fulfilled', 'grey'),
                    '₦32,500',
                  ],
                ],
                [1.2, 1, 0.7, 1, 0.9],
              ),
              card('On the receipt', [
                lines(
                  ['Bath Towel', '× 2'],
                  ['Reed Diffuser', '× 1'],
                  ['Receipt number', 'RCP-000188'],
                ),
              ]),
            ],
            sales('Orders'),
          ),
        },
        {
          title: 'Return it from the order, not the till',
          points: [
            'Open the order and click **Return**. Start the return, then process it (Sales S-11).',
            'An exchange sends the replacement from the location you choose: **your shop**.',
            'Refund in cash only from the drawer, with your Sales Lead’s approval, and note it on the close sheet.',
          ],
          picture: web(
            '/sales/orders',
            'Processing a till return as an exchange from Lekki Store',
            [
              head('Order ORD-000231', {
                back: 'Back to orders',
                tag: tag('Fulfilled', 'grey'),
                buttons: [button('Return', 1)],
              }),
              card('Process return', [
                lines([
                  'Reed Diffuser',
                  '1 of 1',
                  { small: 'Reason: changed their mind', strong: true },
                ]),
                pick(
                  'Exchange',
                  ['Refund', 'Store credit', 'Exchange', 'No payout'],
                  { label: 'Give it as' },
                ),
                fields(
                  2,
                  ['Replacement', 'Scented Candle × 1'],
                  ['Replacement from', 'Lekki Store', 2],
                ),
              ]),
              note(
                'Cash back? Get approval, take it from the drawer, write it on the close sheet.',
                'amber',
                3,
              ),
            ],
            sales('Orders'),
          ),
        },
      ],
      never: [
        'Ring up a “negative” sale on the till to give money back.',
        'Swap an item off the shelf without a return on the order.',
        'Restock damaged goods.',
      ],
      trouble: [
        [
          'It was bought at another shop',
          'You can still return it from the order. Restock it at your shop.',
        ],
        [
          'They want a different price on the exchange',
          'Ask your Sales Lead how to settle the difference.',
        ],
      ],
      rules: [
        'Till returns are accepted within {return_days|Days to return goods|7} days with a receipt.',
        'Cash refunds above ₦{cash_limit|Cash refund limit|10,000} need {approver|Who approves them|Sales Lead}.',
      ],
      questions: [
        {
          ask: 'A customer wants to swap a towel for another colour. What do you do?',
          options: [
            'Start a return on the order and choose Exchange',
            'Swap it off the shelf, it’s the same price',
            'Ring up the new one and ignore the old one',
          ],
          why: 'Two colours are two stock counts, and both need to change.',
          hint: 'How many stock counts does a swap change?',
        },
        {
          ask: 'They’ve lost the receipt. How do you find the sale?',
          options: [
            'Search Payments by customer or amount',
            'Refund it anyway',
            'Send them away',
          ],
          why: 'Every till sale has a payment behind it, and that leads to the order.',
          hint: 'What else was recorded when they paid?',
        },
      ],
    },
  ],
};
