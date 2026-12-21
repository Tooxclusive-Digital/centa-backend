/**
 * The pictures on a slide: screens drawn from parts, so they stay sharp at
 * any size and read well on a phone. A `mark` puts a number beside a part and
 * a ring round it; it's the number of the point on the slide that's about it.
 */

export type Tone = 'grey' | 'blue' | 'green' | 'amber' | 'red';

export type Tag = { text: string; tone: Tone; mark?: number };
export type ButtonPart = { text: string; main?: boolean; mark?: number };
export type Cell =
  | string
  | { text?: string; small?: string; tag?: Tag; mark?: number; red?: boolean };

export type Draw =
  | {
      is: 'head';
      title: string;
      back?: string;
      tag?: Tag;
      buttons?: ButtonPart[];
    }
  | { is: 'tabs' | 'chips'; items: string[]; on: string; mark?: number }
  | { is: 'search'; text: string; mark?: number }
  | { is: 'table'; cols: string[]; rows: Cell[][]; widths?: number[] }
  | {
      is: 'fields';
      across: number;
      items: { label: string; value: string; hint?: string; mark?: number }[];
    }
  | {
      is: 'facts';
      across?: number;
      items: {
        label: string;
        value: string;
        /** A pencil beside it: it can be changed. */
        edit?: boolean;
        mark?: number;
      }[];
    }
  | {
      is: 'lines';
      items: {
        text: string;
        value?: string;
        small?: string;
        strong?: boolean;
        mark?: number;
      }[];
    }
  | { is: 'buttons'; items: ButtonPart[] }
  | {
      is: 'pick';
      label?: string;
      items: string[];
      on: string;
      mark?: number;
    }
  | {
      is: 'choices';
      items: { title: string; text: string; on?: boolean; mark?: number }[];
    }
  | { is: 'checks'; items: { text: string; on?: boolean; mark?: number }[] }
  | { is: 'file'; name: string; text: string; mark?: number }
  | {
      is: 'stats';
      items: { label: string; value: string; small?: string; mark?: number }[];
    }
  | {
      is: 'bars';
      title: string;
      items: { label: string; share: number; value: string }[];
      mark?: number;
    }
  | {
      is: 'chat';
      items: {
        from: 'them' | 'temi' | 'us' | 'note';
        text: string;
        /** Who's speaking, for people face to face or on the phone. */
        who?: string;
        mark?: number;
      }[];
    }
  | { is: 'note'; text: string; tone?: Tone; mark?: number }
  | {
      is: 'tiles';
      items: { name: string; price: string; stock: number }[];
      mark?: number;
    }
  | {
      is: 'card';
      title?: string;
      body: Draw[];
      mark?: number;
      /** Two ways to do something: the one that goes wrong, and the one that works. */
      way?: 'wrong' | 'right';
    }
  | { is: 'split'; left: Draw[]; right: Draw[] };

/** Something open over a screen. */
export type Over =
  | {
      as: 'dialog' | 'panel';
      title: string;
      text?: string;
      body: Draw[];
      buttons: ButtonPart[];
    }
  | {
      as: 'menu';
      items: { text: string; on?: boolean; red?: boolean; mark?: number }[];
    };

export type SideMenu = { items: string[]; on: string; mark?: number };

export type Picture = {
  /** A screen in the browser, a sheet of paper, a phone, or people talking. */
  on: 'web' | 'paper' | 'phone' | 'scene';
  /** What it shows, in words, for people who can't see it. */
  alt: string;
  /** The address bar, after app.salescenta.com. */
  path?: string;
  menu?: SideMenu;
  body: Draw[];
  over?: Over[];
};

// --- Whole pictures ---------------------------------------------------------

export const web = (
  path: string,
  alt: string,
  body: Draw[],
  more: { menu?: SideMenu; over?: Over[] } = {},
): Picture => ({ on: 'web', alt, path, body, ...more });

export const paper = (alt: string, body: Draw[]): Picture => ({
  on: 'paper',
  alt,
  body,
});

export const phone = (alt: string, body: Draw[]): Picture => ({
  on: 'phone',
  alt,
  body,
});

/** People talking: at a counter, on the phone, across a desk. */
export const scene = (alt: string, body: Draw[]): Picture => ({
  on: 'scene',
  alt,
  body,
});

const SALES = [
  'Home',
  'Chats',
  'Point of Sale',
  'Orders',
  'Quotes',
  'Invoices',
  'Payments',
  'Products',
  'Inventory',
  'Customers',
  'Sales CRM',
];
const LEAD = [
  'Home',
  'Orders',
  'Quotes',
  'Invoices',
  'Payments',
  'Inventory',
  'Transfers',
  'Customers',
  'Analytics',
  'Sales CRM',
];
const STOCK = [
  'Home',
  'Orders',
  'Products',
  'Inventory',
  'Stock Movements',
  'Transfers',
  'Dispatches',
  'Reports',
  'Settings',
];
const SETTINGS = [
  'Business details',
  'Stores',
  'Payments',
  'Shipping',
  'Locations',
  'Users & access',
];

const menuOf = (items: string[]) => (on: string, mark?: number) => {
  if (!items.includes(on)) throw new Error(`${on} isn't in this side menu`);
  return { menu: { items, on, mark } };
};

/** The side menu each role sees, with where they are in it. */
export const sales = menuOf(SALES);
export const lead = menuOf(LEAD);
export const stock = menuOf(STOCK);
export const settings = menuOf(SETTINGS);

// --- Parts ------------------------------------------------------------------

export const button = (text: string, mark?: number): ButtonPart => ({
  text,
  mark,
});
/** The button that does the thing. */
export const main = (text: string, mark?: number): ButtonPart => ({
  text,
  main: true,
  mark,
});
export const tag = (text: string, tone: Tone = 'grey', mark?: number): Tag => ({
  text,
  tone,
  mark,
});

export const head = (
  title: string,
  more: { back?: string; tag?: Tag; buttons?: ButtonPart[] } = {},
): Draw => ({ is: 'head', title, ...more });

export const tabs = (on: string, items: string[], mark?: number): Draw => ({
  is: 'tabs',
  items,
  on,
  mark,
});
export const chips = (on: string, items: string[], mark?: number): Draw => ({
  is: 'chips',
  items,
  on,
  mark,
});
export const search = (text: string, mark?: number): Draw => ({
  is: 'search',
  text,
  mark,
});

/** In a table: a value with a mark, a tag, or a smaller line under it. */
export const cell = (
  text: string,
  more: { small?: string; mark?: number; red?: boolean } = {},
): Cell => ({ text, ...more });
export const tagCell = (text: string, tone: Tone, mark?: number): Cell => ({
  tag: tag(text, tone, mark),
});
export const table = (
  cols: string[],
  rows: Cell[][],
  widths?: number[],
): Draw => ({ is: 'table', cols, rows, widths });

type FieldPart = [label: string, value: string, mark?: number, hint?: string];
export const fields = (across: number, ...items: FieldPart[]): Draw => ({
  is: 'fields',
  across,
  items: items.map(([label, value, mark, hint]) => ({
    label,
    value,
    mark,
    hint,
  })),
});

type FactPart = [label: string, value: string, mark?: number, edit?: 'edit'];
const factItems = (items: FactPart[]) =>
  items.map(([label, value, mark, edit]) => ({
    label,
    value,
    mark,
    edit: edit ? true : undefined,
  }));
/** One under the other, label left and value right. */
export const facts = (...items: FactPart[]): Draw => ({
  is: 'facts',
  items: factItems(items),
});
/** Side by side, label above value. */
export const factsAcross = (...items: FactPart[]): Draw => ({
  is: 'facts',
  across: items.length,
  items: factItems(items),
});

type LinePart = [
  text: string,
  value?: string,
  more?: { small?: string; strong?: boolean; mark?: number },
];
export const lines = (...items: LinePart[]): Draw => ({
  is: 'lines',
  items: items.map(([text, value, more]) => ({ text, value, ...more })),
});

export const buttons = (...items: ButtonPart[]): Draw => ({
  is: 'buttons',
  items,
});
/** One of a few, side by side, such as Cash, Card or Transfer. */
export const pick = (
  on: string,
  items: string[],
  more: { label?: string; mark?: number } = {},
): Draw => ({ is: 'pick', items, on, ...more });
export const choices = (
  ...items: { title: string; text: string; on?: boolean; mark?: number }[]
): Draw => ({ is: 'choices', items });
export const checks = (
  ...items: [text: string, on?: boolean, mark?: number][]
): Draw => ({
  is: 'checks',
  items: items.map(([text, on, mark]) => ({ text, on, mark })),
});
export const file = (name: string, text: string, mark?: number): Draw => ({
  is: 'file',
  name,
  text,
  mark,
});
export const stats = (
  ...items: [label: string, value: string, small?: string, mark?: number][]
): Draw => ({
  is: 'stats',
  items: items.map(([label, value, small, mark]) => ({
    label,
    value,
    small,
    mark,
  })),
});
export const bars = (
  title: string,
  items: [label: string, share: number, value: string][],
  mark?: number,
): Draw => ({
  is: 'bars',
  title,
  items: items.map(([label, share, value]) => ({ label, share, value })),
  mark,
});
export const chat = (
  ...items: [from: 'them' | 'temi' | 'us' | 'note', text: string][]
): Draw => ({
  is: 'chat',
  items: items.map(([from, text]) => ({ from, text })),
});

type Said = Extract<Draw, { is: 'chat' }>['items'][number];
/** A conversation, with who says what. */
export const talk = (...items: Said[]): Draw => ({ is: 'chat', items });
export const them = (who: string, text: string, mark?: number): Said => ({
  from: 'them',
  who,
  text,
  mark,
});
export const us = (who: string, text: string, mark?: number): Said => ({
  from: 'us',
  who,
  text,
  mark,
});
/** What happens, between the words. */
export const then = (text: string, mark?: number): Said => ({
  from: 'note',
  text,
  mark,
});

export const note = (text: string, tone?: Tone, mark?: number): Draw => ({
  is: 'note',
  text,
  tone,
  mark,
});
export const tiles = (
  mark: number | undefined,
  ...items: [name: string, price: string, stock: number][]
): Draw => ({
  is: 'tiles',
  items: items.map(([name, price, left]) => ({ name, price, stock: left })),
  mark,
});
export const card = (
  title: string | undefined,
  body: Draw[],
  mark?: number,
): Draw => ({ is: 'card', title, body, mark });
/** The same moment handled badly, then well. */
export const wrong = (title: string, body: Draw[], mark?: number): Draw => ({
  is: 'card',
  title,
  body,
  mark,
  way: 'wrong',
});
export const right = (title: string, body: Draw[], mark?: number): Draw => ({
  is: 'card',
  title,
  body,
  mark,
  way: 'right',
});
export const split = (left: Draw[], right: Draw[]): Draw => ({
  is: 'split',
  left,
  right,
});

// --- Over a screen ----------------------------------------------------------

export const dialog = (
  title: string,
  text: string | undefined,
  body: Draw[],
  ...actions: ButtonPart[]
): Over => ({ as: 'dialog', title, text, body, buttons: actions });
/** Slides in from the right. */
export const panel = (
  title: string,
  text: string | undefined,
  body: Draw[],
  ...actions: ButtonPart[]
): Over => ({ as: 'panel', title, text, body, buttons: actions });
export const menu = (
  ...items: { text: string; on?: boolean; red?: boolean; mark?: number }[]
): Over => ({ as: 'menu', items });
