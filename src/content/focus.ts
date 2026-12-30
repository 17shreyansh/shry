import type { QA } from "@/content/faq";
import type { Exhibit } from "@/components/PageHero";

/** Service pages for one specific thing people look for. Each belongs to the wider "build" service. */
export type Focus = {
  slug: string; name: string; metaTitle: string; metaDescription: string; exhibit: Exhibit; headline: string[]; lead: string;
  question: string; answer: string;
  gets: { title: string; text: string }[];
  cost: { factor: string; less: string; more: string }[];
  time: string;
  skip: { title: string; points: string[] };
  projects: string[]; guides: string[]; faq: QA[];
};

export const FOCUS: Focus[] = [
  {
    slug: "website-development", name: "Website development", exhibit: "window",
    metaTitle: "Website Development Company in India",
    metaDescription: "Fast, search-friendly business websites designed and built by a senior team in India. Clear scope, written cost, and you own the code.",
    headline: ["Website development", "for businesses that", "need enquiries"],
    lead: "We design and build business websites that load quickly, explain what you do, and make it easy for a customer to get in touch.",
    question: "What does a website development company do?",
    answer: "A website development company plans, designs, builds and launches your website, then keeps it running. At SHRY that covers page structure and copy, design, development, contact forms, basic search optimisation, hosting set-up and handover, so one team is accountable from the first conversation to the live site.",
    gets: [
      { title: "Pages planned around your customers", text: "We start with the questions buyers ask before they call you, and build the pages that answer them." },
      { title: "Design made for your business", text: "No bought theme. Layout, type and images follow your brand, on phones first because that is where most visitors are." },
      { title: "Speed as a requirement", text: "Compressed images, little code and good hosting. Slow pages lose people before they read a word." },
      { title: "Search basics done properly", text: "Clear titles, one topic per page, structured data, a sitemap and redirects from old addresses, so a redesign does not throw away existing rankings." },
      { title: "Enquiries that reach you", text: "Forms, WhatsApp and call buttons that work, with every message going to an inbox someone reads." },
      { title: "A site you can change", text: "You get the code, the accounts and a walk-through. If you want to edit pages yourself, we add a simple editor." },
    ],
    cost: [
      { factor: "Number of page designs", less: "One layout reused across pages", more: "Every page designed on its own" },
      { factor: "Content", less: "You supply final text and photos", more: "We write, shoot or restructure it" },
      { factor: "Editing", less: "We make changes for you", more: "Your team edits in its own admin" },
      { factor: "Connections", less: "One contact form", more: "Payments, bookings, CRM or stock" },
    ],
    time: "A business website usually takes around five weeks: one to plan and design, two to build, one to test and one to launch. Late content is the most common reason it takes longer.",
    skip: { title: "You may not need a custom website if", points: ["You only need a page with your address and hours. A free business profile on Google does that.", "You are still testing whether anyone wants the product. A simple page builder is cheaper to throw away.", "You sell a handful of standard products. A hosted shop such as Shopify is a sensible start."] },
    projects: ["nirmanveda", "mycloudpg"], guides: ["custom-software-or-ready-made", "prepare-for-software-project"],
    faq: [
      { q: "Can you redesign our existing website without losing search rankings?", a: "Yes, if it is planned. We list the pages that already get visits, keep or improve their content, and redirect every old address to its new one before launch." },
      { q: "Will the website work on phones?", a: "Yes. We design for phones first and check it on real screen sizes before launch." },
      { q: "Can you guarantee first position on Google?", a: "No, and nobody can. We build a site that is fast, clear and easy for search engines to read. Rankings also depend on competition, content and time." },
      { q: "What do you build websites with?", a: "Mostly Next.js, React and TypeScript, because the result is fast and easy to extend. If another tool suits you better, we will say so." },
      { q: "Do you host and maintain the website too?", a: "Yes. We can set up hosting in your name and look after updates, backups and changes under a support arrangement." },
    ],
  },
  {
    slug: "mobile-app-development", name: "Mobile app development", exhibit: "phone",
    metaTitle: "Mobile App Development Company in India",
    metaDescription: "Android and iOS apps designed, built and published by one team in India, including the admin side and store launch. See a live app we built.",
    headline: ["Mobile app", "development for", "Android and iOS"],
    lead: "We design, build and publish mobile apps for customers or staff, along with the admin panel and server that make them useful.",
    question: "What is included in mobile app development?",
    answer: "Mobile app development covers design, the Android and iOS app itself, the server and database behind it, an admin panel for your team, testing on real devices, and publishing to Google Play and the App Store. The app is only the visible part. Most of the work sits behind it.",
    gets: [
      { title: "Android and iOS together", text: "One shared codebase where it makes sense, so you pay once for features that should behave the same on both." },
      { title: "The admin side", text: "Someone has to update prices, approve orders and answer users. We build that panel as part of the app, not as an afterthought." },
      { title: "Store launch handled", text: "Developer accounts in your name, store listings, privacy details, account deletion and the review process." },
      { title: "Notifications people keep on", text: "Messages triggered by real events such as an order leaving, not daily marketing." },
      { title: "Works on weak networks", text: "Sensible loading, saved drafts and clear errors for users on slow or patchy connections." },
      { title: "Updates after launch", text: "Phone systems change every year. We can keep the app current under a support arrangement." },
    ],
    cost: [
      { factor: "Types of user", less: "Customers only", more: "Customers, sellers, drivers and admins" },
      { factor: "Payments", less: "None, or cash on delivery", more: "Online payments, refunds and payouts" },
      { factor: "Live features", less: "Pull to refresh", more: "Live tracking, chat or calls" },
      { factor: "Existing systems", less: "Starts from nothing", more: "Must match your ERP or accounting" },
    ],
    time: "A first version of a mobile app usually takes around eleven weeks: two for design, six to build, two to connect and test, and one to launch. Store review time is outside anyone's control, so leave a margin before a fixed date.",
    skip: { title: "You may not need a mobile app if", points: ["People will use it once or twice a year. A good mobile website is easier to reach.", "You do not need the camera, notifications, location or offline use.", "Your process is still changing every week. A web app is quicker to change."] },
    projects: ["nirmanveda"], guides: ["prepare-for-software-project", "what-decides-software-cost"],
    faq: [
      { q: "Have you published apps on Google Play and the App Store?", a: "Yes. Nirmanveda, a construction-materials marketplace we designed and built for RSD Bharti Ltd., is live on both stores." },
      { q: "Should we build for Android or iOS first?", a: "In India most users are on Android, so it often comes first. With a shared codebase both can usually launch close together." },
      { q: "Who owns the app and the store accounts?", a: "You do. We set up the developer accounts in your company's name and hand over the source code." },
      { q: "Can the app work with our existing website?", a: "Usually, yes. If the website has a database or an API we can share the same data. If not, we build that layer once and use it for both." },
      { q: "What happens after the app is launched?", a: "We fix problems found in real use, then agree how updates are handled. Apps need regular maintenance to stay compatible with new phones." },
    ],
  },
  {
    slug: "web-application-development", name: "Web application development", exhibit: "inside",
    metaTitle: "Web Application Development Company in India",
    metaDescription: "Dashboards, portals and internal tools that replace spreadsheets and chat threads. Designed around how your business works, built in India.",
    headline: ["Web applications that", "replace the", "spreadsheet"],
    lead: "Portals, dashboards and internal tools for businesses that have outgrown spreadsheets, notebooks and chat threads.",
    question: "What is a web application?",
    answer: "A web application is software you use in a browser, with no installation. Unlike a website, which mainly shows information, a web application lets people sign in and do work: record payments, manage stock, approve requests or track customers. Everyone sees the same current data from any device.",
    gets: [
      { title: "One place for the data", text: "No more versions of the same file. One record of each customer, order, room or payment." },
      { title: "Roles and permissions", text: "Owners, managers, staff and customers each see what they need and nothing else." },
      { title: "Your process, not a template's", text: "Steps, approvals and exceptions follow how your team really works." },
      { title: "Reports without copying", text: "The numbers you ask for every week, live, with exports for your accountant." },
      { title: "Data moved across", text: "We clean and import what you already have, so nobody starts from an empty screen." },
      { title: "Room to grow", text: "New modules, branches or users can be added without a rebuild." },
    ],
    cost: [
      { factor: "Workflows", less: "One process done well", more: "Several departments at once" },
      { factor: "Permissions", less: "Staff and admin", more: "Branches, approvals and audit history" },
      { factor: "Old data", less: "Start fresh", more: "Years of files to clean and import" },
      { factor: "Connections", less: "Works on its own", more: "Payments, messaging and accounting" },
    ],
    time: "A focused web application usually takes around seven weeks: one to plan, four to build, one to connect and test, and one to launch. We start with the workflow that causes the most trouble and add the rest once it is in use.",
    skip: { title: "You may not need a custom web application if", points: ["An existing product fits your process at a fair price. Use it.", "Only one person touches the data. A tidy spreadsheet is fine.", "The process itself is unclear. Fix it on paper first."] },
    projects: ["mycloudpg", "leadora"], guides: ["custom-software-or-ready-made", "what-decides-software-cost"],
    faq: [
      { q: "Can you turn our Excel sheets into software?", a: "Yes. A working spreadsheet is a good starting point because it already shows the data and the rules. We keep what works and fix what breaks when several people use it." },
      { q: "Is our data safe?", a: "We use encrypted connections, hashed passwords, role-based access and regular backups. We also agree where the data is hosted and who can reach it." },
      { q: "Can we use it on phones?", a: "Yes. It runs in the phone's browser. If your team later needs notifications or offline use, a mobile app can share the same data." },
      { q: "Can you build PG or hostel management software?", a: "Yes. We built MyCloudPG, which manages rooms, residents and payments for paying-guest and student accommodation. You can use it, or we can build something specific to you." },
      { q: "What if we need changes later?", a: "That is expected. We document the system, hand over the code and can keep improving it with you." },
    ],
  },
  {
    slug: "saas-development", name: "SaaS development", exhibit: 2,
    metaTitle: "SaaS Development Company in India",
    metaDescription: "From idea to paying users: accounts, roles, billing, dashboards and onboarding for new SaaS products. Built by the engineer behind Leadora.",
    headline: ["SaaS development, from first version to paying users"],
    lead: "We help founders and businesses turn an idea or an internal tool into a subscription product that other companies can sign up for and use.",
    question: "What does SaaS development involve?",
    answer: "SaaS development means building software that many customers use through a subscription. Beyond the main feature it needs sign-up, separate data for each customer, roles, billing and plan limits, onboarding, email, an admin console and monitoring. Planning these early avoids an expensive rebuild when the first real customers arrive.",
    gets: [
      { title: "A small first version", text: "We cut the idea down to the part someone would pay for, and leave the rest for later." },
      { title: "Customers kept apart", text: "Each company's data is separated from the start, which is hard to add afterwards." },
      { title: "Plans and billing", text: "Free trials, monthly and yearly plans, limits, upgrades and invoices." },
      { title: "Onboarding", text: "New users reach something useful in their first few minutes, without a call." },
      { title: "Your own console", text: "See customers, usage and problems, and help a user without touching the database." },
      { title: "Monitoring", text: "You hear about failures from an alert, not from a customer." },
    ],
    cost: [
      { factor: "Core feature", less: "Forms, lists and reports", more: "Real-time, AI or heavy processing" },
      { factor: "Billing", less: "One plan, invoiced by hand", more: "Several plans, trials and usage limits" },
      { factor: "Customer size", less: "Small teams", more: "Enterprises with sign-on and audits" },
      { factor: "Integrations", less: "None at launch", more: "Public API, webhooks and plugins" },
    ],
    time: "A first SaaS version usually takes around eleven weeks: two to plan and design, six to build, two to connect and test, and one to launch. We would rather launch a small product to real users than a large one to nobody.",
    skip: { title: "You may not be ready for SaaS development if", points: ["You have not spoken to people who would pay for it. Do that first, it is free.", "You need one tool for your own company. That is a web application, and simpler.", "The idea can be tested by hand for a few customers. Test it that way."] },
    projects: ["leadora", "mycloudpg"], guides: ["what-decides-software-cost", "prepare-for-software-project"],
    faq: [
      { q: "Have you built a SaaS product before?", a: "Yes. Leadora, a product of Affobe Digitals, was designed and engineered by Shreyansh, SHRY's founder. It has a chatbot builder, forms, analytics, monitoring and subscription plans." },
      { q: "Can you build an MVP first?", a: "Yes, and we recommend it. We agree the smallest version that proves someone will pay, and build that properly so it can grow." },
      { q: "Do we own the source code?", a: "Yes. Ownership is written into the scope before work starts, and you get the repository at handover." },
      { q: "Which technology do you use for SaaS products?", a: "Usually Next.js, TypeScript, Node.js and PostgreSQL. They are well known, so you can hire other developers later." },
      { q: "Can you take over a SaaS product that is half built?", a: "Often, yes, after a review. We will tell you plainly whether it is better to continue or to rebuild part of it." },
    ],
  },
];
