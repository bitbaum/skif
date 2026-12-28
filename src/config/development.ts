import type { DevelopmentProfile } from "bip-kit";

/**
 * Skif's public roadmap and changelog, written for the people Skif is for.
 *
 * Why this is curated here and not read from the fleet map: the Loki profile
 * only carries run summaries written for the operator (PR numbers, internal
 * file names). A person looking for safety needs to know what they can now do,
 * in plain words — so the words live in the repo, reviewed like any change.
 *
 * Rules (checked by development.test.ts): no PR numbers, no file names, only
 * what is live. The roadmap is 3–5 honest next steps from docs/DOCTRINE.md;
 * planned work is a direction, not a promise, and carries no dates.
 */
export const PUBLIC_DEVELOPMENT: DevelopmentProfile = {
  slug: "skif",
  name: "Skif",
  what: "Holistic safety for people and the places they live, Zürich first — without trading away privacy or freedom.",
  roadmap: [
    {
      title: "Book the specialists your Safety Plan suggests",
      status: "Next",
      progress: null,
      targetDate: null,
      milestones: [
        "Your plan already says what kind of help fits: a locksmith, a privacy clean-up, an account-security check.",
        "Next: named, vetted people you can book inside Skif, each shown with what they fix and what they cost you in privacy.",
      ],
    },
    {
      title: "Pay for a booking inside Skif",
      status: "Planned",
      progress: null,
      targetDate: null,
      milestones: ["Today Operations settle each booking with you directly."],
    },
    {
      title: "The Skif Academy for Protectors",
      status: "Planned",
      progress: null,
      targetDate: null,
      milestones: [
        "Training and certification in judgment, de-escalation, first aid and trauma-aware care — the things that make someone good to have beside you.",
      ],
    },
    {
      title: "The first pilots with organisations",
      status: "Next",
      progress: null,
      targetDate: null,
      milestones: [
        "A few clubs and bars close to each other first: together they learn soonest whether something helps.",
        "Then events, shared accommodation and a hospital emergency department.",
        "Every result is published on the page for organisations, the bad ones too.",
      ],
    },
    {
      title: "Buildings and neighbourhoods",
      status: "Later",
      progress: null,
      targetDate: null,
      milestones: [
        "People who live together can already share one plan.",
        "Later: the same for a building, a workplace or a neighbourhood association, with the same limits on data.",
      ],
    },
  ],
  changelog: [
    {
      date: "2026-12-28",
      done: "The Protectors page now says what stands behind a Protector: an application Operations reviewed and approved, and each capability a job requires checked against its evidence. It also says that what you send is a request, confirmed only when a Protector accepts. The page for joining no longer calls Skif a company.",
    },
    {
      date: "2026-12-28",
      done: "Zürich in numbers, a new page: where people get hurt, which places they avoid at night, and what the numbers leave out. It uses the city's and the canton's own data. Nearly half the residents avoid certain streets or places at night, more than in 2019. Two of the twelve districts have four in ten cases of violence, and most of the places open after midnight.",
    },
    {
      date: "2026-12-28",
      done: "The front page now begins with a different question: what would you do if it were safe? Pick it there, from walking home at midnight to letting your child go alone, and start with the smallest step that helps. The page on the method now also explains how a place is measured.",
    },
    {
      date: "2026-12-28",
      done: "A new page for organisations: hospital emergency departments, clubs, events, shops, care homes, housing. Tick what you do today and what you would try, and see what research says it does to six numbers, from people hurt to freedom taken. Cameras, for example, have not been shown to reduce violence. You can ask for a free pilot from the same page: we write down what each step should change before it starts, and compare afterwards.",
    },
    {
      date: "2026-12-28",
      done: "Open a link while signed out, and signing in now brings you back to that page: an invitation, a booking, your plan. Before, everyone landed on the same start page. The emails about your account have a proper design too.",
    },
    {
      date: "2026-12-28",
      done: "A household can now take someone out of its shared plan, for example after they have moved out. Everyone else has to agree. Whoever is taken out is told, and keeps their answers as a plan of their own.",
    },
    {
      date: "2026-12-28",
      done: "Anyone a Protector's work touched can now complain: a guest, a neighbour, someone passing by. You need no booking and no account, and nobody asks your name. You get a page of your own where the decision and the answer appear. The Protector never sees what you wrote.",
    },
    {
      date: "2026-12-28",
      done: "A shared household plan now learns. Say \"we did this\" or \"not for us\" under a step, and whether it helped. The plan changes at once and suggests something else where a step did not help. Anyone in the household can answer, and the plan never says who did.",
    },
    {
      date: "2026-12-26",
      done: "One safety plan for a household. Invite the people you live with; everyone adds what worries them and keeps their own limits, and you get one plan that breaks none of them. The others see the plan, never who said what, and nothing from anyone's own plans. Face recognition is ruled out in every shared plan, whatever the group wants. Whoever leaves takes their part along, and it is gone from the plan at once.",
    },
    {
      date: "2026-12-23",
      done: "On Emergency you can send a one-tap alert to people you chose, keep a check-in timer on the phone, and print a wallet card. After a theft, a kit on the same phone holds your device card and your notes for the report; nothing is filed with the police for you. A friend who gets an alert has a page that says what to do. Recording a conversation starts only after everyone agreed, and stays on the device.",
    },
    {
      date: "2026-12-02",
      done: "Corrected the privacy page: it said the microphone is never requested. It is asked for only if you choose to speak your answer on the Protector application; the audio is turned into text and not kept.",
    },
    {
      date: "2026-10-23",
      done: "Booking a Protector now asks what they should call you the first time, because starting out no longer makes you give a name; they see it once they accept, and you are not asked again. And Operations reads a Protector's hours as \"Every day 10:00–23:30\" instead of seven identical lines.",
    },
    {
      date: "2026-10-23",
      done: "The signed-in part of Skif is quicker to start and easier to come back to. A new person no longer has to fill in a long preference profile before their first plan: one button starts on sensible defaults (nothing ruled out, balanced trade-offs) and takes them straight to what they came for; their name is optional until they book. Coming back, the Safety plan page opens with \"Next for you\": your next booking, the next step of your plan you have not acted on, and any step still waiting for \"Did it help?\". And a mistake on any form now names the field as it is on screen (\"Start time: must be in the future\"), not its code name.",
    },
    {
      date: "2026-10-23",
      done: "Applying to be a Protector is clearer: if you leave something out, the form names it in its own words (\"Styles you work in: choose at least one\") instead of a code name; after you send it, it says so and tells you how you will hear back, since Skif keeps no email address for you; and Operations is now alerted the moment an application arrives instead of finding it by chance.",
    },
    {
      date: "2026-10-22",
      done: "“Did it help?” under every step of your Safety Plan: say you did it, or that it is not for you, and then whether it helped. Your next plan learns from it: a step that helped counts as something you already have, and one that did not is set aside, with the next option in its place and a line saying why.",
    },
    {
      date: "2026-10-22",
      done: "Cards look the same everywhere now: your bookings, preferences and training are drawn exactly like the cards on the public pages, from one definition, and a test refuses a second look.",
    },
    {
      date: "2026-10-22",
      done: "The rest of the site now speaks German, French and Italian too: how Skif decides, Protectors, places and businesses, joining, privacy, both research articles and every Academy course. Only the blog, the roadmap and the changelog stay in English, and they say so.",
    },
    {
      date: "2026-10-22",
      done: "All 16 guides are now in German, French and Italian too, from situational awareness to parkour, with every source kept and cited the same way. The guides list, the sources and their dates follow your language as well.",
    },
    {
      date: "2026-10-22",
      done: "Signing in and out now speaks your language too: the account menu and the page you see if a sign-in does not finish are in German, French and Italian as well as English.",
    },
    {
      date: "2026-10-22",
      done: "Parkour has its own guide: why getting away is the most useful physical skill, how to start without getting hurt (with what the injury research actually says), and where to train in Zürich, including a free public parkour park. And every Academy course now has \"Tell me when it starts\": Skif counts who is waiting and schedules the most-wanted courses first. Your list is under Training in My Skif.",
    },
    {
      date: "2026-10-22",
      done: "Fixed: for most of a day every English page answered with an error while the German, French and Italian ones worked. The way English addresses were routed failed behind the server's front door, and nothing in testing stood in front of it. English is now routed inside the app, and a test refuses the old way.",
    },
    {
      date: "2026-10-22",
      done: "Applying to be a Protector: you can now say your background out loud instead of typing it, and the form fills in from what you said. The recording becomes text and is thrown away; you check every field before you send it.",
    },
    {
      date: "2026-10-22",
      done: "Skif has a blog: notes on what we build and why, starting with how every safety step is priced in privacy and freedom as well as money. It sits in the footer of every page.",
    },
    {
      date: "2026-10-22",
      done: "The home page, Act, every checklist, the Quick check and the safety fields are now in German, French and Italian too, down to each step's cost and what it answers. Only the long guides and research are still in English, and those pages say so.",
    },
    {
      date: "2026-10-22",
      done: "Skif now speaks German, French and Italian as well as English: pick a language at the top or the bottom of any page, and Skif keeps it, signed in or not. The menus, the footer, the Emergency page and sign-in are fully translated; the home, Act, Library and Academy pages have their headings translated, and the longer guides say plainly that they are still in English while their translation is done.",
    },
    {
      date: "2026-10-22",
      done: "The languages you can ask to be spoken to in are now the ones Skif will actually meet: Switzerland's languages, English, Spanish and Portuguese, with Arabic, Chinese, Japanese, Korean and Russian one tap further.",
    },
    {
      date: "2026-10-21",
      done: "A new Emergency page, one tap from the red button on every page: the right numbers for where you are (44 countries, each from an official source, guessed from your phone's time zone and easy to change), a message with your location on a map to send by WhatsApp, Signal or SMS, and a plan to leave with someone before a date, a hike or a night out. Nothing on it is sent to Skif.",
    },
    {
      date: "2026-10-21",
      done: "Signed in, Skif now looks and moves exactly as it does signed out: the same header and footer, your account menu in the corner, and one row of your own sections (Safety plan, Bookings, Preferences, Protector) that fits a phone. Buttons are one shape everywhere. You can now ask to be spoken to in 19 languages, from Albanian to Ukrainian, and Protectors can offer them.",
    },
    {
      date: "2026-10-21",
      done: "A shared Skif link now shows a picture: the page's photograph, its title and the stag, in Messenger, WhatsApp, Signal and everywhere else that previews links.",
    },
    {
      date: "2026-10-21",
      done: "Six new guides, each number tied to its source: situational awareness, alcohol and drugs (Zürich's free drug checking, the signs of alcohol poisoning, what to do and not do), driving (what causes serious crashes in Switzerland, the alcohol limits), lakes and rivers (the twelve SLRG rules), travel, and reading crime numbers for where you live. Three new checklists: a party or festival, a long drive, a swim. Guides can be filtered by field, and a page for businesses and venues says what Skif does for a place. The Protectors page now says plainly what a Protector is not.",
    },
    {
      date: "2026-10-21",
      done: "You can create a Skif account straight from Skif, with your email, Google or GitHub, and land back where you were going. The menu now opens into panels listing every page with a line on each, and on a phone it is one full-screen map. A new page, What Skif keeps, lists every record Skif stores about you and what it never collects.",
    },
    {
      date: "2026-10-21",
      done: "The site has two halves now. Act: checklists for one situation each (lock down your phone, a night out, a protest past your shop, travel, a family plan, a possible scam, right after an incident) that you tick off as you go, plus booking and the full Safety Plan. Library: the ten fields with every step that helps shown as a card with its cost to your privacy and freedom, the guides, and two research articles with every number tied to its source. The Academy shows one area at a time, the Protectors page explains how a booking works, and sign-in says how you can sign in or create an account.",
    },
    {
      date: "2026-10-21",
      done: "Nine practical guides: the self-defence ladder (escape first, the parkour way of seeing a street), weapons and what Swiss law allows, combat sports judged on the street, women's and children's safety, locking down your devices and disks, scams and Bitcoin keys, nature, travel and sport, and what professionals teach the public. The Academy now covers weapons, escape and movement, striking and grappling arts. Skif has a mark: a Scythian stag.",
    },
    {
      date: "2026-10-21",
      done: "A new public site. Each of the ten fields of safety has its own page: what can go wrong, every step that helps and what each one costs you in money, privacy and freedom. A quick check on the home page shows your free first steps without signing in. The Method page explains how Skif decides, the Academy lists what Protectors learn, and Join is for Protectors, schools and specialists.",
    },
    {
      date: "2026-10-20",
      done: "If you run a shop or work near a protest that may turn into unrest, your Safety Plan now covers it: follow the police route, close early, clear the window, agree with your neighbours who calls 117, check your insurance, protect the glass — and, if you want people with you while you close, book Protectors who keep you safe and never confront a crowd.",
    },
    {
      date: "2026-09-25",
      done: "The home page now opens three doors: book a calm person to be with you, start an assessment of your whole life, or get help for a venue or event.",
    },
    {
      date: "2026-09-25",
      done: "An assessment now covers the whole of a life, not only the front door: accounts and devices, privacy, your good name, family, money, health emergencies, and what to do when things go wrong. You choose which parts matter to you.",
    },
    {
      date: "2026-09-24",
      done: "Your Safety Plan shows what each step costs you — in money, privacy, freedom and convenience — next to what it achieves. When what you have is enough, it says you don't need to buy anything.",
    },
    {
      date: "2026-09-24",
      done: "If something went wrong with a booking, you can raise a complaint in confidence. The Protector can answer, you can appeal, and a person decides — never a formula.",
    },
    {
      date: "2026-09-24",
      done: "After a booking you rate how respected you felt, how discreet it was and how safe you felt, each on its own — not stars.",
    },
    {
      date: "2026-09-24",
      done: "Protectors are matched on what they can actually do — de-escalation, first aid, languages — with certificates that are checked and expire. Every match comes with its reasons.",
    },
    {
      date: "2026-09-24",
      done: "We corrected the home page: your data is stored on a server we run ourselves in Germany, not in Switzerland as it first said.",
    },
    {
      date: "2026-09-24",
      done: "Skif opens in Zürich. Sign in with OrangeCat, set the limits you won't trade — no facial recognition, no cameras inside, no cloud video, no automatic police sharing — and book a Protector for a night out or the way home.",
    },
  ],
};

/** Where the roadmap comes from, for readers who want the reasoning. */
export const DEVELOPMENT_PRINCIPLES_URL = "https://github.com/bitbaum/skif/blob/main/docs/DOCTRINE.md";

/** Page copy passed to bip-kit's renderer. */
export const DEVELOPMENT_LABELS = {
  home: "Back to Skif",
  profile: "The principles behind it",
  source: "Written by the people building Skif. Planned work is a direction, not a delivery promise.",
} as const;
