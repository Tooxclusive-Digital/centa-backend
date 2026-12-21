import {
  cell,
  checks,
  head,
  lines,
  note,
  paper,
  phone,
  right,
  scene,
  split,
  table,
  tagCell,
  talk,
  them,
  us,
  wrong,
} from '../src/modules/learning/content/draw';
import type { CourseSource } from '../src/modules/learning/content/types';

/**
 * Written by Centa for staff who drive or ride for work. The law: the
 * Federal Road Safety Commission (Establishment) Act 2007 and the National
 * Road Traffic Regulations 2012 (speed limits in Schedule 8 under reg. 152:
 * 100 km/h for cars, 90 for taxis and buses, 60 for articulated vehicles,
 * lower where signs say; seat belts; crash helmets; no phone use while
 * driving; a fire extinguisher and warning triangles in the vehicle;
 * overloading and drink-driving are offences). Third-party motor insurance
 * is compulsory. Fines and penalty points are left out: they are being
 * raised in 2026. 112 is the national emergency number and 122 the FRSC’s.
 * Several states, Lagos among them, restrict motorcycles on major roads
 * and in some areas. The Employee’s Compensation Act 2010 covers injuries
 * while working, including on the road.
 */
export const roadSafety: CourseSource = {
  slug: 'road-safety',
  title: 'Road Safety: Drivers and Riders',
  category: 'Compliance',
  summary:
    'For anyone who drives or rides for work: papers and checks before you set off, speed and space, phones, motorcycles and helmets, tiredness and alcohol, loads and cash on delivery, what to do after a crash, and staying safe on the road.',
  audience: 'Drivers, dispatch riders and anyone who drives for work',
  suggestedRoles: [
    'driver',
    'dispatch rider',
    'delivery',
    'sales rep',
    'logistics',
    'manager',
  ],
  colour: 'clay',
  addedOn: '2026-12-21',
  sample: 'RS-01',
  lessons: [
    // ----------------------------------------------------------------- RS-01
    {
      code: 'RS-01',
      title: 'Before you set off',
      when: 'Before every trip',
      aim: 'Carry the right papers, and check the vehicle is safe, before you move.',
      facts: [
        ['Who', 'Drivers and riders'],
        ['Where', 'Before you start the engine'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'A five-minute daily check'],
      ],
      slides: [
        {
          title: 'The papers you carry',
          points: [
            'Your valid **driver’s licence**, for the right class of vehicle.',
            'The **vehicle licence** and **proof of ownership**.',
            'A current **roadworthiness certificate**.',
            '**Insurance**: third-party cover is compulsory. Keep the certificate in the vehicle.',
          ],
          picture: paper(
            'The papers to carry: driver’s licence, vehicle licence and ownership, roadworthiness and insurance',
            [
              head('Papers in the van'),
              checks(
                ['Driver’s licence, right class', true, 1],
                ['Vehicle licence, proof of ownership', true, 2],
                ['Roadworthiness certificate', true, 3],
                ['Insurance certificate', true, 4],
              ),
            ],
          ),
        },
        {
          title: 'The daily check',
          points: [
            '**Tyres**: enough tread, no bulges, the right pressure, and a good spare.',
            '**Lights and indicators**: front, back, brake lights.',
            '**Brakes**, **horn**, **mirrors** and **wipers**.',
            '**Fuel**, oil and water for the trip.',
          ],
          picture: paper(
            'A daily vehicle check: tyres and spare, lights, brakes, horn, mirrors, wipers, fuel and fluids',
            [
              head('Daily check: van 3'),
              table(
                ['Check', 'Okay?'],
                [
                  [
                    cell('Tyres and spare', { mark: 1 }),
                    tagCell('Yes', 'green'),
                  ],
                  [
                    cell('Lights and indicators', { mark: 2 }),
                    tagCell('Brake light out', 'red'),
                  ],
                  [
                    cell('Brakes, horn, mirrors, wipers', { mark: 3 }),
                    tagCell('Yes', 'green'),
                  ],
                  [
                    cell('Fuel, oil, water', { mark: 4 }),
                    tagCell('Yes', 'green'),
                  ],
                ],
              ),
            ],
          ),
        },
        {
          title: 'Safety kit on board',
          points: [
            'A working **fire extinguisher**, within reach.',
            '**Warning triangles**, to put out behind you if you break down.',
            'A **first aid kit**, and a charged phone.',
            'Something wrong? **Report it and don’t drive** until it’s fixed.',
          ],
          careful:
            'If a manager tells you to drive a vehicle that isn’t safe, say no and explain why. You can stop work that could seriously hurt you.',
          picture: paper(
            'Safety kit: fire extinguisher, warning triangles, first aid kit and phone; and a fault reported before driving',
            [
              head('Safety kit'),
              checks(
                ['Fire extinguisher', true, 1],
                ['Warning triangles', true, 2],
                ['First aid kit and phone', true, 3],
              ),
              note(
                'Brake light out: reported, not driven until fixed.',
                'amber',
                4,
              ),
            ],
          ),
        },
      ],
      never: [
        'Drive without a valid licence, insurance or roadworthiness certificate.',
        'Drive a vehicle you know has a safety fault.',
      ],
      trouble: [
        [
          'A paper has expired',
          'Tell your manager before you set off, and don’t drive until it’s renewed.',
        ],
        [
          'You find a fault mid-trip',
          'Stop somewhere safe, put out your triangles, and call your manager.',
        ],
      ],
      rules: [
        'Faults are reported to {who|Who to report faults to|the logistics supervisor} on {how|How to report|the vehicle check sheet} before the vehicle moves.',
      ],
      remember: {
        rule: 'Papers, check, kit. Then drive.',
        turn: 'Do the five-minute check on your vehicle before your next trip, and write down anything wrong.',
      },
      questions: [
        {
          ask: 'One brake light isn’t working. What do you do?',
          options: [
            'Report it and don’t drive until it’s fixed',
            'Drive carefully and fix it at the weekend',
            'Drive, but only in daylight',
          ],
          why: 'Drivers behind you can’t see you’re stopping. Report it, and wait until it’s fixed.',
          hint: 'Who can’t see you stop?',
        },
        {
          ask: 'Which kind of motor insurance is compulsory?',
          options: [
            'Third-party insurance',
            'Comprehensive insurance',
            'None is compulsory',
          ],
          why: 'Third-party cover is compulsory. It pays for harm you cause to others.',
          hint: 'It protects other people.',
        },
      ],
    },
    // ----------------------------------------------------------------- RS-02
    {
      code: 'RS-02',
      title: 'Speed and space',
      when: 'Every journey',
      aim: 'Keep to the limits, leave enough space, and slow down when the road or weather is bad.',
      facts: [
        ['Who', 'Drivers and riders'],
        ['Where', 'Every road'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Speeds and gaps that keep you safe'],
      ],
      slides: [
        {
          title: 'The limits',
          points: [
            'Keep to the **posted limit**. In towns and near schools and markets it’s much lower.',
            'On highways: **100 km/h** for cars, **90** for taxis and buses, **60** for articulated trucks (National Road Traffic Regulations 2012).',
            'A limit is the most you may do, not a target. Many roads aren’t safe at the limit.',
          ],
          picture: paper(
            'Highway limits: 100 km/h for cars, 90 for taxis and buses, 60 for articulated trucks; lower in towns',
            [
              head('Speed limits'),
              table(
                ['Vehicle', 'Highway'],
                [
                  [cell('Cars', { mark: 2 }), cell('100 km/h')],
                  [cell('Taxis and buses', { mark: 2 }), cell('90 km/h')],
                  [cell('Articulated trucks', { mark: 2 }), cell('60 km/h')],
                ],
              ),
              note('Towns, schools, markets: follow the signs.', 'amber', 1),
              note('A limit, not a target.', 'grey', 3),
            ],
          ),
        },
        {
          title: 'Leave a gap',
          points: [
            'Keep at least **two seconds** behind the vehicle in front. Double it in rain or on bad roads.',
            'Count it: when they pass a pole, say “one thousand and one, one thousand and two”. You shouldn’t reach it before you finish.',
            'Watch for **sudden stops**: buses, keke and okada pull over without warning.',
          ],
          picture: paper(
            'The two-second gap, doubled in rain, and vehicles that stop suddenly',
            [
              head('Your gap'),
              lines(
                ['Dry road', '2 seconds', { mark: 1 }],
                ['Rain or bad road', '4 seconds', { mark: 1 }],
                [
                  'Count it',
                  '“One thousand and one, one thousand and two”',
                  { mark: 2 },
                ],
              ),
              note('Buses, keke and okada stop without warning.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'Slow down for the conditions',
          points: [
            '**Rain**: slow down early. Roads are slippery and potholes hide under water.',
            '**Night**: you see less. Slow down, and watch for unlit vehicles and people.',
            '**Potholes and bad roads**: lower speed means less damage and more time to steer.',
          ],
          picture: paper(
            'Slow down in rain, at night and on bad roads, and why',
            [
              head('Slow down for'),
              table(
                ['When', 'Why'],
                [
                  [
                    cell('Rain', { mark: 1 }),
                    cell('Slippery; potholes hidden'),
                  ],
                  [
                    cell('Night', { mark: 2 }),
                    cell('Unlit vehicles and people'),
                  ],
                  [cell('Bad roads', { mark: 3 }), cell('More time to steer')],
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Speed to make up for a late start.',
        'Tailgate to push someone out of the way.',
      ],
      trouble: [
        [
          'A customer is pushing you to hurry',
          'Tell them your new arrival time. Don’t speed.',
        ],
        [
          'Someone is tailgating you',
          'Let them pass when it’s safe. Don’t brake to punish them.',
        ],
      ],
      rules: [
        'Company vehicles must not go above {limit|Our top speed|80 km/h}, even where the limit is higher.',
      ],
      remember: {
        rule: 'Under the limit. Two seconds back.',
        turn: 'On your next trip, count your gap to the vehicle in front at least three times.',
      },
      questions: [
        {
          ask: 'What’s the highway speed limit for a car under the National Road Traffic Regulations?',
          options: ['100 km/h', '120 km/h', '140 km/h'],
          why: 'The regulations set 100 km/h for private cars on highways, lower where signs say.',
          hint: 'It’s lower than many people drive.',
        },
        {
          ask: 'It’s raining heavily. What gap should you leave?',
          options: [
            'At least double the usual two seconds',
            'The usual two seconds',
            'One second, to keep up with traffic',
          ],
          why: 'Wet roads take longer to stop on. Double the gap in rain.',
          hint: 'How long does it take to stop on a wet road?',
        },
      ],
    },
    // ----------------------------------------------------------------- RS-03
    {
      code: 'RS-03',
      title: 'Phones and distractions',
      when: 'Every time you’re behind the wheel',
      aim: 'Keep your eyes, hands and mind on the road, and deal with calls and messages safely.',
      facts: [
        ['Who', 'Drivers and riders'],
        ['Where', 'Every journey'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'A phone rule you can keep'],
      ],
      slides: [
        {
          title: 'No phone in your hand',
          points: [
            'Using a phone while driving is an **offence** under the National Road Traffic Regulations, with a fine and penalty points.',
            'A text takes your eyes off the road for **seconds**. At 60 km/h, that’s the length of a football pitch.',
            'Put the phone **away** or in a holder before you move.',
          ],
          picture: paper(
            'Phone use while driving: an offence, eyes off the road for seconds, and the phone away before moving',
            [
              split(
                [
                  wrong('While driving', [
                    lines(
                      ['Texting', undefined, { mark: 1 }],
                      ['Holding a call', undefined, { mark: 1 }],
                    ),
                  ]),
                ],
                [
                  right('Before moving', [
                    lines([
                      'Phone in the holder or away',
                      undefined,
                      { mark: 3 },
                    ]),
                  ]),
                ],
              ),
              note('A few seconds = a football pitch at 60 km/h.', 'red', 2),
            ],
          ),
        },
        {
          title: 'Calls and directions',
          points: [
            'Set your **route before** you leave.',
            'Calls and messages can wait. If it’s urgent, **pull over somewhere safe** and stop first.',
            'Tell customers and your manager: “I don’t answer while driving. I’ll call back when I stop.”',
          ],
          picture: phone(
            'An auto-reply telling callers the driver will call back when stopped, and the route set before leaving',
            [
              head('Driving mode'),
              note('Route set: Ikeja to Lekki, before leaving.', 'green', 1),
              note(
                'Auto-reply: “I’m driving. I’ll call back when I stop.”',
                'blue',
                3,
              ),
              lines(['Missed call', 'Mrs Okafor, 11:42', { mark: 2 }]),
            ],
          ),
        },
        {
          title: 'Other distractions',
          points: [
            '**Eating**, adjusting the radio or reaching for something: do it before you move, or stop.',
            '**Passengers**: ask them to keep calm and quiet in busy traffic.',
            '**Roadside events**: don’t slow down to look at a crash. That causes more.',
          ],
          picture: paper(
            'Other distractions to avoid: eating, reaching, noisy passengers and looking at crashes',
            [
              head('Also distracting'),
              checks(
                ['Eating while driving', false, 1],
                ['Reaching into the back', false, 1],
                ['Loud passengers in traffic', false, 2],
                ['Slowing to look at a crash', false, 3],
              ),
            ],
          ),
        },
      ],
      never: [
        'Text, browse or hold a call while driving or riding.',
        'Expect a colleague to answer your calls while they drive.',
      ],
      trouble: [
        [
          'Your manager keeps calling while you drive',
          'Let it ring. Call back when you’ve stopped, and agree a better way with them.',
        ],
        ['You’re lost', 'Pull over somewhere safe before you check the map.'],
      ],
      rules: [
        'Managers must not call drivers while they’re driving. Updates go by {how|How updates are sent|text, read at stops}.',
      ],
      remember: {
        rule: 'Phone away. Pull over to use it.',
        turn: 'Set up a “driving” auto-reply on your phone today.',
      },
      questions: [
        {
          ask: 'A customer calls while you’re driving. What do you do?',
          options: [
            'Let it ring, and call back when you’ve stopped safely',
            'Answer quickly and keep it short',
            'Text back at the next red light',
          ],
          why: 'Using a phone while driving is an offence and a leading cause of crashes. Stop first.',
          hint: 'Is a red light “stopped safely”?',
        },
        {
          ask: 'When should you set your route?',
          options: [
            'Before you leave',
            'While driving, at slow speeds',
            'At traffic lights',
          ],
          why: 'Setting it before you leave keeps your eyes and hands on the road.',
          hint: 'When is the car not moving?',
        },
      ],
    },
    // ----------------------------------------------------------------- RS-04
    {
      code: 'RS-04',
      title: 'Riders: helmets and the rules',
      when: 'Every ride',
      aim: 'Ride safely and legally: the right helmet, the right kit, and only where motorcycles are allowed.',
      facts: [
        ['Who', 'Dispatch and delivery riders'],
        ['Where', 'Every ride'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Kit, rules and safe habits'],
      ],
      slides: [
        {
          title: 'Helmet, every time',
          points: [
            'A **crash helmet** is required by law, for the rider and any passenger.',
            'It must **fit snugly** and the strap must be **fastened**. A loose helmet comes off in a crash.',
            'Replace it after any crash, even if it looks fine.',
          ],
          picture: paper(
            'A helmet that fits, strap fastened, for rider and passenger, replaced after a crash',
            [
              head('Helmet'),
              checks(
                ['Rider and passenger', true, 1],
                ['Fits snugly', true, 2],
                ['Strap fastened', true, 2],
                ['Replaced after any crash', true, 3],
              ),
            ],
          ),
        },
        {
          title: 'Be seen, be protected',
          points: [
            'Wear a **reflective vest**, especially at night and in rain.',
            '**Closed shoes**, long trousers and gloves. Slippers aren’t riding shoes.',
            'Keep your **headlight** on, day and night.',
          ],
          picture: paper(
            'Rider kit: reflective vest, closed shoes, long trousers, gloves and headlight on',
            [
              head('Rider kit'),
              lines(
                ['Reflective vest', 'Night and rain', { mark: 1 }],
                ['Closed shoes, trousers, gloves', 'Not slippers', { mark: 2 }],
                ['Headlight', 'Always on', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Where you can ride',
          points: [
            'Several states, **Lagos** among them, ban or restrict motorcycles on **highways, bridges** and in some areas.',
            'Know the **routes you’re allowed** on before you set off. Your manager should plan deliveries around them.',
            'Breaking the rules can mean your bike is **seized**, and the delivery is lost.',
          ],
          picture: paper(
            'Planning a route that avoids restricted roads, and what happens if a bike is seized',
            [
              head('Route: Ikeja to Yaba'),
              table(
                ['Road', 'Bikes?'],
                [
                  [
                    cell('Third Mainland Bridge', { mark: 1 }),
                    tagCell('Not allowed', 'red'),
                  ],
                  [
                    cell('Ikorodu Road highway', { mark: 1 }),
                    tagCell('Check the rules', 'amber'),
                  ],
                  [
                    cell('Inner roads via Jibowu', { mark: 2 }),
                    tagCell('Planned route', 'green'),
                  ],
                ],
              ),
              note('Breaking it: bike seized, delivery lost.', 'red', 3),
            ],
          ),
        },
        {
          title: 'Ride safe',
          points: [
            'Carry **one passenger at most**, and only if your job allows it.',
            'Don’t **weave** between lanes or ride against traffic, even when it’s quicker.',
            'Watch for doors opening, potholes, and vehicles turning without signalling.',
          ],
          picture: paper(
            'Safe riding: one passenger at most, no weaving or riding against traffic, and hazards to watch for',
            [
              split(
                [
                  wrong('Don’t', [
                    lines(
                      ['Two passengers', undefined, { mark: 1 }],
                      [
                        'Weaving, riding against traffic',
                        undefined,
                        { mark: 2 },
                      ],
                    ),
                  ]),
                ],
                [
                  right('Watch for', [
                    lines(
                      ['Opening doors', undefined, { mark: 3 }],
                      ['Potholes'],
                      ['Turns with no signal'],
                    ),
                  ]),
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Ride without a fastened helmet, or carry a passenger without one.',
        'Ride on roads where motorcycles aren’t allowed.',
      ],
      trouble: [
        [
          'Your helmet is cracked or lost',
          'Tell your manager. Don’t ride until you have a new one.',
        ],
        [
          'The quickest route is a banned road',
          'Take the allowed route, and tell the customer the new time.',
        ],
      ],
      rules: [
        'Riders are given {kit|What the company provides|a helmet and reflective vest}, replaced by {who|Who replaces kit|the logistics supervisor} when damaged.',
      ],
      remember: {
        rule: 'Helmet fastened. Allowed roads only.',
        turn: 'Check your helmet strap and fit now. Then check today’s route avoids restricted roads.',
      },
      questions: [
        {
          ask: 'Who must wear a crash helmet on a motorcycle?',
          options: [
            'The rider and any passenger',
            'Only the rider',
            'Only on highways',
          ],
          why: 'The law requires helmets for both rider and passenger, every ride.',
          hint: 'Who could hit the road?',
        },
        {
          ask: 'The quickest route to a customer is a bridge where bikes aren’t allowed. What do you do?',
          options: [
            'Take an allowed route, and update the customer',
            'Use the bridge quickly',
            'Use it only if traffic is light',
          ],
          why: 'Breaking the restriction risks your safety, a fine and the bike being seized.',
          hint: 'What happens if you’re caught?',
        },
      ],
    },
    // ----------------------------------------------------------------- RS-05
    {
      code: 'RS-05',
      title: 'Tiredness, alcohol and medicines',
      when: 'Before and during every trip',
      aim: 'Only drive or ride when you’re fit to: rested, sober and not affected by medicines.',
      facts: [
        ['Who', 'Drivers and riders'],
        ['Where', 'Every journey'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Fit to drive, every time'],
      ],
      slides: [
        {
          title: 'Tiredness kills',
          points: [
            'Tired drivers react slowly and can fall asleep for **seconds** without knowing.',
            'Warning signs: **yawning**, heavy eyes, drifting, missing a turning, not remembering the last few kilometres.',
            'On long trips, take a **break at least every two hours**.',
          ],
          picture: paper(
            'Signs of tiredness and a break every two hours on long trips',
            [
              head('Tired?'),
              checks(
                ['Yawning, heavy eyes', true, 2],
                ['Drifting in the lane', true, 2],
                ['Can’t remember the last few km', true, 2],
              ),
              note('Microsleeps last seconds, without warning.', 'red', 1),
              note('Long trip: a break every 2 hours.', 'blue', 3),
            ],
          ),
        },
        {
          title: 'If you’re tired, stop',
          points: [
            'Pull over somewhere **safe**, and rest for 15 to 20 minutes.',
            'Coffee and loud music only help for a short time. **Sleep** is the only real cure.',
            'Tell your manager if a route or schedule doesn’t leave time for rest.',
          ],
          picture: phone(
            'A driver tells the manager he is stopping to rest, and the manager agrees',
            [
              head('Tunde (Manager)'),
              talk(
                us(
                  'Kunle',
                  'I’m tired. Stopping at the filling station at Ogere for 20 minutes.',
                  1,
                ),
                them('Tunde', 'Good. Text me when you move.'),
              ),
              note('Coffee helps briefly. Sleep fixes it.', 'grey', 2),
              note('No time to rest? Tell your manager.', 'amber', 3),
            ],
          ),
        },
        {
          title: 'Alcohol and medicines',
          points: [
            'Never drive or ride after **drinking alcohol**. It’s an offence, and it slows your reactions.',
            'Some **medicines** cause drowsiness: cold and allergy tablets, some painkillers. Read the label, or ask the pharmacist.',
            'Never drive after using **drugs**, including “just weed”.',
          ],
          careful:
            'If you’ve had a drink at lunch or a party, you’re not fit to drive. Tell your manager. It’s better than a crash.',
          picture: paper(
            'Not fit to drive: after alcohol, drowsy medicines or drugs',
            [
              head('Not fit to drive'),
              table(
                ['After', 'Drive?'],
                [
                  [cell('Any alcohol', { mark: 1 }), tagCell('No', 'red')],
                  [
                    cell('Drowsy medicine', { mark: 2 }),
                    tagCell('Check the label', 'amber'),
                  ],
                  [
                    cell('Drugs, including weed', { mark: 3 }),
                    tagCell('No', 'red'),
                  ],
                ],
              ),
            ],
          ),
        },
      ],
      never: [
        'Drive or ride after drinking alcohol or using drugs.',
        'Push on when you’re falling asleep.',
      ],
      trouble: [
        [
          'You slept badly before an early trip',
          'Tell your manager before you set off. Plan extra breaks or swap drivers.',
        ],
        [
          'A colleague is about to drive after drinking',
          'Stop them, take the keys if you can, and tell your manager.',
        ],
      ],
      rules: [
        'Drivers on trips over {length|Long trip length|3 hours} must take a break every {break|How often|2 hours}.',
      ],
      remember: {
        rule: 'Tired? Stop. Drunk? Don’t start.',
        turn: 'Check any medicine you take for a “may cause drowsiness” warning.',
      },
      questions: [
        {
          ask: 'You keep yawning and drifting in your lane. What’s the right thing to do?',
          options: [
            'Pull over safely and rest',
            'Turn the music up and keep going',
            'Open the window and drive faster to arrive sooner',
          ],
          why: 'These are signs you could fall asleep. Only rest fixes it.',
          hint: 'What really cures tiredness?',
        },
        {
          ask: 'You took a cold tablet that says “may cause drowsiness”. Can you drive?',
          options: [
            'No: wait until it wears off, or ask the pharmacist',
            'Yes, it’s only a cold tablet',
            'Yes, if you drive slowly',
          ],
          why: 'Drowsy medicines slow your reactions as much as tiredness or alcohol.',
          hint: 'What does the label warn?',
        },
      ],
    },
    // ----------------------------------------------------------------- RS-06
    {
      code: 'RS-06',
      title: 'Loads and deliveries',
      when: 'Every delivery',
      aim: 'Load safely, never overload, and deliver goods and handle payment safely at the door.',
      facts: [
        ['Who', 'Drivers, riders and loaders'],
        ['Where', 'Loading and at the customer'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'Safe loads and safe handovers'],
      ],
      slides: [
        {
          title: 'Load it right',
          points: [
            '**Never overload.** It’s an offence, and an overloaded vehicle brakes and steers badly.',
            '**Heavy at the bottom**, light on top. Tie or strap everything down.',
            'On a bike, keep loads **balanced** and within what you can control. Nothing sticking out wide.',
          ],
          picture: paper(
            'Loading: within the limit, heavy at the bottom, tied down; on a bike, balanced and not wide',
            [
              head('Loading'),
              checks(
                ['Within the vehicle’s limit', true, 1],
                ['Heavy at the bottom', true, 2],
                ['Strapped down', true, 2],
                ['Bike: balanced, not wide', true, 3],
              ),
            ],
          ),
        },
        {
          title: 'At the customer',
          points: [
            'Park **safely and legally**. Don’t block the road or stop on a bend.',
            'Check it’s the **right customer**: name, order number, phone.',
            'Hand over the goods and get a **signature or confirmation**.',
          ],
          picture: phone(
            'A delivery checklist: right customer confirmed, goods handed over and signed for',
            [
              head('Delivery: order 4812'),
              lines(
                ['Customer', 'Mrs Okafor, 0803 •••• 214', { mark: 2 }],
                ['Parked', 'Off the road, hazards on', { mark: 1 }],
              ),
              note('Signed for: 2:15 PM', 'green', 3),
            ],
          ),
        },
        {
          title: 'Cash and transfers on delivery',
          points: [
            'For **transfers**, wait until the office or the bank app **confirms the money arrived**. A screenshot isn’t proof.',
            'For **cash**, count it in front of the customer, and keep it out of sight.',
            'Hand cash in as soon as your route allows. Carry as little as possible.',
          ],
          careful:
            'If you’re threatened for cash or goods, hand them over. Nothing you carry is worth your life.',
          picture: phone(
            'The office confirms a transfer has arrived before the driver hands over the goods',
            [
              head('Office'),
              talk(
                us(
                  'Kunle',
                  'Order 4812, Mrs Okafor says she’s sent ₦52,000.',
                  1,
                ),
                them(
                  'Office',
                  'Confirmed in the account, 2:13 PM. You can hand over.',
                  1,
                ),
              ),
              note(
                'Cash: counted in front of her, kept out of sight.',
                'grey',
                2,
              ),
              note('Cash handed in at the next stop.', 'blue', 3),
            ],
          ),
        },
      ],
      never: [
        'Overload the vehicle or bike, even “just this once”.',
        'Hand over goods on a transfer screenshot.',
      ],
      trouble: [
        [
          'The customer isn’t home',
          'Call them, wait a short time, then follow your company’s rule. Don’t leave goods unattended.',
        ],
        [
          'The customer insists they’ve paid',
          'Stay polite, wait for the office to confirm, and call your manager if needed.',
        ],
      ],
      rules: [
        'Drivers carry no more than {limit|Most cash carried|₦200,000} in cash, and hand it in at {where|Where cash is handed in|the nearest branch}.',
      ],
      remember: {
        rule: 'Within the limit. Money confirmed first.',
        turn: 'Check your vehicle’s load limit, and where you hand in cash on your usual route.',
      },
      questions: [
        {
          ask: 'A customer shows you a transfer screenshot at the door. What do you do?',
          options: [
            'Wait for the office or bank app to confirm the money arrived',
            'Hand over the goods: the screenshot is proof',
            'Take a photo of the screenshot and leave',
          ],
          why: 'Screenshots can be faked. Only money confirmed in the account counts.',
          hint: 'Where is the money really?',
        },
        {
          ask: 'You’re threatened by someone demanding the cash you’re carrying. What do you do?',
          options: [
            'Hand it over, then get safe and report it',
            'Refuse and protect the cash',
            'Drive off at speed',
          ],
          why: 'Your safety comes first. Money and goods can be replaced; you can’t.',
          hint: 'What can’t be replaced?',
        },
      ],
    },
    // ----------------------------------------------------------------- RS-07
    {
      code: 'RS-07',
      title: 'If there’s a crash',
      when: 'If you’re in or come across a crash',
      aim: 'Know what to do in the first minutes after a crash, and how to report it.',
      facts: [
        ['Who', 'Drivers and riders'],
        ['Where', 'At the scene'],
        ['Takes', '7 minutes'],
        ['You’ll leave with', 'The steps after a crash'],
      ],
      flow: {
        stages: [
          'Make safe',
          'Call for help',
          'Help the injured',
          'Record',
          'Report',
        ],
        to: 'Report',
      },
      slides: [
        {
          title: 'Make it safe',
          points: [
            '**Stop.** Never drive away from a crash you’re involved in.',
            'Switch on your **hazard lights**, turn off the engine, and put out your **warning triangles**.',
            'Get everyone who can walk **off the road**, to a safe place.',
          ],
          picture: paper(
            'Making a crash scene safe: stop, hazard lights, engine off, triangles out, people off the road',
            [
              head('Make it safe'),
              checks(
                ['Stopped', true, 1],
                ['Hazards on, engine off', true, 2],
                ['Triangles out behind', true, 2],
                ['Everyone off the road', true, 3],
              ),
            ],
          ),
        },
        {
          title: 'Call for help',
          points: [
            'Call **112** for emergencies, or the FRSC on **122**.',
            'Say **where you are**, how many are hurt, and how badly.',
            'If there’s fire, leaking fuel or someone trapped, say so straight away.',
          ],
          picture: phone(
            'Calling 112: location, how many are hurt, and any fire or fuel leak',
            [
              head('Calling 112'),
              talk(
                us(
                  'Kunle',
                  'There’s been a crash on Ikorodu Road, by Ketu bus stop.',
                  2,
                ),
                us(
                  'Kunle',
                  'Two people hurt. One is bleeding badly. There’s fuel on the road.',
                  3,
                ),
                them('112', 'Help is coming. Keep people away from the fuel.'),
              ),
              note('Emergency: 112 · FRSC: 122', 'red', 1),
            ],
          ),
        },
        {
          title: 'Help the injured, safely',
          points: [
            'Don’t move an injured person unless they’re in **danger**, such as fire or traffic.',
            'Press firmly on **bleeding** with a clean cloth. Keep them warm and talk to them.',
            'Don’t give food or water. Wait for help.',
          ],
          picture: paper(
            'First aid at a crash: don’t move them unless in danger, press on bleeding, keep warm, nothing to eat or drink',
            [
              head('Helping the injured'),
              lines(
                ['Moving them', 'Only if in danger', { mark: 1 }],
                ['Bleeding', 'Press firmly, clean cloth', { mark: 2 }],
                ['Keep them', 'Warm, talking', { mark: 2 }],
                ['Food or water', 'None', { mark: 3 }],
              ),
            ],
          ),
        },
        {
          title: 'Record and report',
          points: [
            '**Photos**: the scene, the vehicles, number plates and damage.',
            '**Details** of the other driver: name, phone, plate, insurance. And any witnesses.',
            '**Tell your manager** straight away. If you’re hurt, the Employee’s Compensation Act 2010 covers injuries while you work, and it must be reported quickly.',
          ],
          picture: paper(
            'What to record after a crash, and reporting it to your manager straight away',
            [
              head('Crash record'),
              checks(
                ['Photos of scene, plates, damage', true, 1],
                ['Other driver’s name, phone, plate, insurance', true, 2],
                ['Two witnesses’ numbers', true, 2],
              ),
              note('Reported to Tunde at 3:05 PM.', 'green', 3),
            ],
          ),
        },
      ],
      never: [
        'Drive away from a crash you’re involved in.',
        'Argue or fight at the scene. Stay calm and let the police and FRSC deal with it.',
      ],
      trouble: [
        [
          'A crowd gathers and gets angry',
          'If you feel unsafe, move to a safe place nearby, such as a police station, and call for help from there.',
        ],
        [
          'The other driver won’t give details',
          'Photograph their plate and vehicle, and tell the police.',
        ],
      ],
      rules: [
        'Every crash is reported to {who|Who crashes are reported to|the logistics supervisor} within {when|How quickly|1 hour}, even if nobody is hurt.',
      ],
      remember: {
        rule: 'Safe, call, help, record, report.',
        turn: 'Save 112 and 122 in your phone now, and check your triangles are in the vehicle.',
      },
      questions: [
        {
          ask: 'You’re in a minor crash. What do you do first?',
          options: [
            'Stop, put hazards and triangles out, and get people off the road',
            'Drive on and report it later',
            'Start arguing about whose fault it was',
          ],
          why: 'Make the scene safe first, so nobody else is hurt.',
          hint: 'What stops it getting worse?',
        },
        {
          ask: 'An injured person is lying on the road with no fire or traffic near. Should you move them?',
          options: [
            'No: only move them if they’re in danger',
            'Yes, sit them up straight away',
            'Yes, carry them to your car',
          ],
          why: 'Moving an injured person can make injuries worse. Only move them if they’re in danger.',
          hint: 'Are they in danger where they are?',
        },
      ],
    },
    // ----------------------------------------------------------------- RS-08
    {
      code: 'RS-08',
      title: 'Staying safe on the road',
      when: 'Every journey',
      aim: 'Plan safe routes, deal calmly with checkpoints, and protect yourself from crime on the road.',
      facts: [
        ['Who', 'Drivers and riders'],
        ['Where', 'Every route'],
        ['Takes', '6 minutes'],
        ['You’ll leave with', 'Safer habits on every trip'],
      ],
      slides: [
        {
          title: 'Plan and share your route',
          points: [
            'Plan your route **before** you go, and avoid known trouble spots.',
            'Tell your manager your **route and arrival time**, and update them if it changes.',
            'Avoid long trips at **night** where you can.',
          ],
          picture: phone(
            'A trip message to the manager with the route and arrival time, and an update when delayed',
            [
              head('Tunde (Manager)'),
              talk(
                us(
                  'Kunle',
                  'Leaving Ikeja for Ibadan now, via the expressway. Arriving about 2 PM.',
                  2,
                ),
                us('Kunle', 'Traffic at Berger. New time 2:45.', 2),
                them('Tunde', 'Thanks. Safe trip.'),
              ),
              note('Route planned, avoiding night travel.', 'blue', 1),
            ],
          ),
        },
        {
          title: 'Checkpoints',
          points: [
            'Slow down, stay **calm and polite**, and keep your hands visible.',
            'Show your **papers** when asked. That’s why you carry them.',
            '**Never offer or pay a bribe.** If there’s a problem, stay calm and call your manager.',
          ],
          picture: scene(
            'At a checkpoint, Kunle is calm, shows his papers, and calls his manager rather than paying',
            [
              talk(
                them('Officer', 'Papers.'),
                us(
                  'Kunle',
                  'Good afternoon. Here’s my licence, the vehicle licence and insurance.',
                  2,
                ),
                them('Officer', 'Something for the boys?'),
                us('Kunle', 'I’m sorry, I can’t. Let me call my manager.', 3),
              ),
              note('Calm, polite, hands visible.', 'grey', 1),
            ],
          ),
        },
        {
          title: 'Protect yourself',
          points: [
            'Keep **doors locked** and windows up in slow traffic. Keep phones and bags out of sight.',
            'Don’t stop for strangers waving you down on lonely roads. Drive on to a safe place and call for help.',
            'If someone tries to rob you, **don’t resist**. Hand it over, get safe, then report it.',
          ],
          careful:
            'Goods, cash and vehicles are insured or replaceable. You are not.',
          picture: paper(
            'Protecting yourself: doors locked, valuables hidden, not stopping on lonely roads, and never resisting a robbery',
            [
              head('Protect yourself'),
              checks(
                ['Doors locked, windows up in slow traffic', true, 1],
                ['Phone and bags out of sight', true, 1],
                ['Don’t stop on lonely roads', true, 2],
                ['Never resist a robbery', true, 3],
              ),
            ],
          ),
        },
      ],
      never: [
        'Offer or pay a bribe.',
        'Resist a robbery to protect goods or cash.',
      ],
      trouble: [
        [
          'You’re asked for money at a checkpoint',
          'Stay polite, don’t pay, and call your manager.',
        ],
        [
          'You think you’re being followed',
          'Don’t go home or to the customer. Drive to a police station or busy filling station, and call for help.',
        ],
      ],
      rules: [
        'Long trips start and end between {hours|Allowed driving hours|6 AM and 6 PM}. Drivers send their route to {who|Who to tell|the logistics supervisor} before leaving.',
      ],
      remember: {
        rule: 'Plan it, share it, stay calm.',
        turn: 'Before your next long trip, send your route and arrival time to your manager.',
      },
      questions: [
        {
          ask: 'At a checkpoint, you’re asked for “something for the boys”. What do you do?',
          options: [
            'Stay polite, don’t pay, and call your manager',
            'Pay a small amount to move on',
            'Argue loudly',
          ],
          why: 'Never pay a bribe. Stay calm and polite, show your papers, and get your manager involved.',
          hint: 'What does company policy, and the law, say about bribes?',
        },
        {
          ask: 'You think a car is following you. Where do you go?',
          options: [
            'A police station or busy filling station',
            'Home, quickly',
            'The customer’s address',
          ],
          why: 'Go somewhere public and safe, then call for help. Don’t lead them to your home.',
          hint: 'Where is it busy and safe?',
        },
      ],
    },
  ],
};
