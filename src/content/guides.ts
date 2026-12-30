import type { QA } from "@/content/faq";

export type Block =
  | { h: string; p: string[] }
  | { h: string; p?: string[]; list: string[]; ordered?: boolean }
  | { h: string; p?: string[]; table: { head: string[]; rows: string[][] } };
export type Guide = { slug: string; title: string; metaTitle: string; metaDescription: string; answer: string; published: string; modified: string; minutes: number; body: Block[]; related: string[]; sources?: { label: string; href: string }[]; faq: QA[] };

const DAY = "2026-12-30";
export const GUIDES: Guide[] = [
  {
    slug: "what-decides-software-cost", title: "What decides the cost of custom software?",
    metaTitle: "What Decides the Cost of Custom Software?",
    metaDescription: "Six things that move the price of custom software in India, how to compare quotes fairly, and where to cut cost without cutting quality.",
    answer: "The cost of custom software is decided mostly by the number of workflows, types of user, connections to other systems, the state of your existing data, the design effort and what happens after launch. The number of screens matters less than people expect. Two quotes only compare fairly when both answer the same written scope.",
    published: DAY, modified: DAY, minutes: 5, related: ["web-application-development", "mobile-app-development", "saas-development"],
    body: [
      { h: "Which six things move the price?", table: { head: ["Factor", "Why it matters", "Question to ask yourself"], rows: [
        ["Workflows", "Each one brings rules, exceptions and testing", "What happens when this goes wrong?"],
        ["Types of user", "Every role sees and does something different", "Who signs in, and what must they never see?"],
        ["Connections", "Other systems have limits, faults and changes", "Which tools must this talk to on day one?"],
        ["Existing data", "Old files need cleaning before they can be imported", "Do we need history, or only open records?"],
        ["Design", "Customer-facing screens need more care than internal ones", "Who will judge us by this screen?"],
        ["After launch", "Hosting, fixes and changes continue for years", "Who looks after it in month thirteen?"]] } },
      { h: "Why do quotes for the same project differ so much?", p: ["Usually because they are not for the same project. One quote may include testing, data import and three months of fixes. Another may stop at the last screen. Neither is dishonest, but they cannot be compared by the total.", "Send every company the same written scope and ask each one what is excluded. The list of exclusions tells you more than the price."] },
      { h: "How should you compare two quotes?", ordered: true, list: ["Check that both cover the same workflows and user types.", "Ask who writes the content, moves the data and sets up hosting.", "Ask what happens to a bug found two months after launch.", "Confirm in writing that you own the code and the accounts.", "Ask to see working software at each stage, not only at the end."] },
      { h: "Where can you cut cost safely?", list: ["Build the most painful workflow first and leave the rest for a second phase.", "Use proven services for payments, email and maps instead of writing your own.", "Start with a web application if a mobile app is not essential.", "Import open records only, and keep the old files as an archive.", "Give one person the authority to decide. Waiting is expensive."] },
      { h: "Where does cutting cost backfire?", p: ["Testing, backups and handover are easy to remove from a quote because nobody sees them. They are also the things you need on the worst day. Remove a feature before you remove these."] },
      { h: "How does SHRY price a project?", p: ["After a first conversation we put the scope and a single total cost in writing before any work starts. If something is unclear, we say so and suggest a short planning step rather than guess."] },
    ],
    faq: [
      { q: "Is a fixed price better than hourly billing?", a: "A fixed price suits a clear scope. Hourly or monthly billing suits work that will change as you learn. The risky case is a fixed price on a vague scope, because every change becomes an argument." },
      { q: "Is there a running cost after launch?", a: "Yes. Expect hosting, a domain, any paid services you use and some maintenance. Ask for these yearly costs before you agree to the build." },
    ],
  },
  {
    slug: "custom-software-or-ready-made", title: "Custom software or a ready-made tool?",
    metaTitle: "Custom Software or a Ready-Made Tool? How to Decide",
    metaDescription: "A plain way to choose between buying software and building your own, with a comparison table, a five-question test and a middle option.",
    answer: "Choose a ready-made tool when your process is common and the tool covers most of it without workarounds. Choose custom software when the process is what sets your business apart, when you pay for several tools that do not talk to each other, or when staff keep a spreadsheet beside the software to make it work.",
    published: DAY, modified: DAY, minutes: 4, related: ["web-application-development", "integrations-automation"],
    body: [
      { h: "How do they compare?", table: { head: ["", "Ready-made tool", "Custom software"], rows: [
        ["Start", "Same day", "Weeks"], ["First cost", "Low", "Higher"], ["Cost over time", "Grows with users and plans", "Hosting and maintenance"],
        ["Fit", "You adapt to it", "It adapts to you"], ["Changes", "When the vendor decides", "When you decide"], ["Your data", "In the vendor's system", "In your own database"], ["Risk", "Price rises or the product closes", "Needs someone to maintain it"]] } },
      { h: "Which should you pick? A five-question test", p: ["Answer yes or no."], ordered: true, list: ["Do staff keep a separate spreadsheet because the tool cannot do something?", "Is the same information typed into two or more systems?", "Do you pay for features nobody uses, to get one that you need?", "Would a competitor find it hard to copy the way you do this work?", "Will this process still matter to you in three years?"] },
      { h: "What do the answers mean?", p: ["With none or one yes, stay with a ready-made tool. With two or three, connect the tools you already have before building anything. With four or five, a custom system is worth scoping."] },
      { h: "Is there a middle option?", p: ["Yes, and it is often the best first step. Keep the tools that work and build only the missing piece: a connection that moves data between them, or one small screen for the step that nobody sells. It costs less and shows you what a full system would need."] },
      { h: "When is custom software the wrong choice?", p: ["For accounting, payroll and email, use established products. They follow rules that change often, and many people test them every day. Build the part that is yours and connect it to those."] },
    ],
    faq: [
      { q: "Can we start with a ready-made tool and move later?", a: "Yes. Check that you can export your data in a usable format before you sign up. That one check keeps every later option open." },
      { q: "Is low-code a good compromise?", a: "It works well for simple internal tools. It becomes awkward with complex permissions, large amounts of data or a customer-facing product." },
    ],
  },
  {
    slug: "whatsapp-business-app-or-api", title: "WhatsApp Business app or API: which one do you need?",
    metaTitle: "WhatsApp Business App or API: Which Do You Need?",
    metaDescription: "The free app suits one person answering chats. The API suits teams, CRMs and automatic messages. A clear comparison for Indian businesses.",
    answer: "Use the free WhatsApp Business app if one or two people answer customers by hand. Use the WhatsApp Business Platform, usually called the API, when several staff share a number, when messages must be sent automatically by your software, or when every chat should be saved in a CRM. The API has no app of its own and needs software on top.",
    published: DAY, modified: DAY, minutes: 4, related: ["integrations-automation"],
    sources: [{ label: "WhatsApp Business Platform documentation (Meta)", href: "https://developers.facebook.com/docs/whatsapp/" }, { label: "WhatsApp Business Platform pricing (Meta)", href: "https://developers.facebook.com/docs/whatsapp/pricing/" }],
    body: [
      { h: "What is the difference?", table: { head: ["", "WhatsApp Business app", "WhatsApp Business Platform (API)"], rows: [
        ["Best for", "Owner or a very small team", "Teams and automatic messages"], ["Where you use it", "Phone and WhatsApp Web", "Inside a CRM, help desk or your own software"], ["Cost", "Free", "Charged by Meta, plus the software you use"],
        ["Automatic replies", "Greeting, away and quick replies", "Any rule your software can follow"], ["Order and payment updates", "Sent by hand", "Sent by the system"], ["Starting a chat first", "By hand, to people who know you", "With message templates approved by Meta"]] } },
      { h: "When is the free app enough?", p: ["If you can read every message yourself and still have time to work, stay with the app. Set a greeting, an away message and a few quick replies, use labels to sort customers, and keep the catalogue up to date."] },
      { h: "When is it time to move to the API?", list: ["Customers wait because only one phone receives the messages.", "Staff copy details from chats into a sheet or CRM.", "You send the same confirmations or reminders every day.", "Nobody can tell which enquiries were never answered.", "You need a record of conversations when staff leave."] },
      { h: "What should you automate first?", p: ["Start with messages that carry a fact: order received, payment received, visit confirmed, delivery on the way. Customers want these and they need no judgement.", "Next, let software sort new enquiries and prepare a draft answer. Keep a person on anything about price, complaints or advice."] },
      { h: "What do you need before starting?", ordered: true, list: ["A Meta business account in your company's name, with verification documents ready.", "A phone number for the API. Check the current rules before using a number that is already active in the app.", "Clear permission from customers to receive messages, and an easy way to stop.", "A decision about where chats are saved and who answers.", "Meta's current price list, because the rates and rules change."] },
    ],
    faq: [
      { q: "Does the WhatsApp API have its own app?", a: "No. It is a connection for software. You need a CRM, a shared inbox or a custom system to read and send messages." },
      { q: "Can I send promotions to any number I have?", a: "No. WhatsApp requires people to have agreed to hear from you, and marketing messages need an approved template. Ignoring this can get the number restricted." },
    ],
  },
  {
    slug: "prepare-for-software-project", title: "What to prepare before you talk to a software company",
    metaTitle: "What to Prepare Before Hiring a Software Company",
    metaDescription: "A one-page brief that gets you a clearer quote: seven things to write down, what to leave out, and questions to ask before you sign.",
    answer: "Before you talk to a software company, write one page covering the problem, who has it, how the work is done today, which tools are involved, what must be ready first, any fixed date and who makes decisions. You do not need a technical specification. Examples of real work, such as a filled-in form or spreadsheet, help more.",
    published: DAY, modified: DAY, minutes: 4, related: ["website-development", "mobile-app-development", "web-application-development"],
    body: [
      { h: "What should go in the brief?", ordered: true, list: ["The problem, in the words your staff would use.", "Who has it, and how often.", "How the work is done today, step by step.", "Every tool, sheet or notebook involved.", "The one thing that must work in the first version.", "Any date that cannot move, and why.", "Who approves the design, the cost and the launch."] },
      { h: "Which examples are worth bringing?", p: ["Bring real material with private details removed: a completed order form, last month's sheet, three typical customer messages and one that went wrong. The unusual cases show where the software needs rules."] },
      { h: "What can you leave out?", list: ["Technology choices, unless something is already fixed.", "A full list of screens. That is the company's job.", "Features you might want in year three. Mention them in one line.", "A long document. One honest page beats twenty vague ones."] },
      { h: "Which questions should you ask them?", list: ["Who will do the work, and can we speak to them directly?", "What is not included in this price?", "How often will we see working software?", "Who owns the code, the domain, the hosting and the store accounts?", "What happens if we stop halfway?", "Can we use something you have built?"] },
      { h: "What are the warning signs?", p: ["Be careful if a company gives a firm price without asking questions, cannot show live work, keeps accounts in its own name, or promises a Google position. Good answers are specific, and sometimes the answer is no."] },
      { h: "What is a quick way to start?", p: ["Our planner turns one sentence into a first list of modules, phases and weeks. It is a rough draft, not a quote, but it is a useful page to argue with."] },
    ],
    faq: [
      { q: "Should I share my budget?", a: "Yes, at least a range. It lets a company tell you honestly what fits, and saves both sides from planning the wrong thing." },
      { q: "Do I need an NDA before the first call?", a: "Not usually. You can describe the problem without sensitive details. If the project depends on confidential data, ask for an NDA before sharing it." },
    ],
  },
];
