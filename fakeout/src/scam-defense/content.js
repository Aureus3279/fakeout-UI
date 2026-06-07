/**
 * SCAM DEFENSE — full scripted content (Days 1–7) + 15 endings.
 *
 * Source of truth: spec Section 7. Dialogue and branch logic are FINAL — do not
 * edit wording without flagging. Character is **Lucas Tan** throughout (never "Ryan").
 *
 * This project is plain JS (no TypeScript), so the spec's interfaces live here as
 * JSDoc + plain object shapes.
 *
 * Message shape:
 *   { id, sender, senderLabel?, text, isAutoSent?, isImage?, imageAlt?,
 *     isAlert?, hasWebsiteLink?, balanceTo?, redFlags? }
 *
 * RedFlag shape:  { id, label, explanation, category }
 *   category ∈ urgency | social_proof | advance_fee | trust_building | impersonation | exit_block
 *
 * Balance model (spec §3.3):
 *   Start $2,000 · Day 3 bait +30 (scene event) · Day 4 −200 · Day 5 −800 · Day 6 −500 (each on CONTINUE).
 *   Escape endings show the balance at the point of escape (pre-deposit for that day).
 */

export const START_BALANCE = 2000

/* ---------- red-flag category → review styling (spec §8) ---------- */
export const FLAG_META = {
  urgency:        { label: 'Urgency',         color: '#c98410', text: '#ffffff' }, // Amber
  advance_fee:    { label: 'Advance fee',     color: '#dc2626', text: '#ffffff' }, // Red
  social_proof:   { label: 'Social proof',    color: '#ea580c', text: '#ffffff' }, // Orange
  trust_building: { label: 'Trust building',  color: '#ca8a04', text: '#ffffff' }, // Yellow
  impersonation:  { label: 'Impersonation',   color: '#f87171', text: '#16140d' }, // Coral
  exit_block:     { label: 'Exit block',      color: '#7f1d1d', text: '#ffffff' }, // Dark red
}

/* ---------- resources ---------- */
// Shown on every ending screen (spec §9)
export const RESOURCES = [
  { label: 'Report a scam — ScamAlert SG', url: 'https://www.scamalert.sg' },
  { label: 'Anti-Scam Helpline: 1800-722-6688', url: 'tel:18007226688' },
  { label: 'File a police report — ePolice', url: 'https://www.police.gov.sg/e-services/report' },
  { label: 'Verify companies — ACRA Bizfile', url: 'https://www.bizfile.acra.gov.sg' },
  { label: 'MAS financial institution check', url: 'https://eservices.mas.gov.sg/fid' },
]

// Always shown on the review screen (spec §8)
export const REVIEW_RESOURCES = [
  { label: 'ScamAlert SG', sub: 'scamalert.sg', url: 'https://www.scamalert.sg' },
  { label: 'Anti-Scam Helpline', sub: '1800-722-6688 · 24/7 · free', url: 'tel:18007226688' },
  { label: 'Police e-Report', sub: 'epolice.gov.sg', url: 'https://www.police.gov.sg/e-services/report' },
  { label: 'ACRA Bizfile', sub: 'bizfile.acra.gov.sg', url: 'https://www.bizfile.acra.gov.sg' },
]

/* =========================================================================
   DAY 1 — Monday Night — "The Hook"
   ========================================================================= */
const DAY1 = {
  dayNumber: 1,
  title: 'The Hook',
  phase: 'hook',
  dateLabel: 'Monday · 10:47 PM',
  contact: { name: 'Unknown', sub: '+65 9123 4567', kind: 'unknown' },
  sceneMessages: [
    { id: 'd1_s1', sender: 'system', text: 'Monday, 10:47 PM' },
    {
      id: 'd1_s2', sender: 'unknown', senderLabel: '+65 9123 4567',
      text: "Hi! I found your profile through a mutual on tele and you look like a great fit for our part-time digital role. Its wfh 2–3 hrs/day, can earn $800–$2,000/month one. No experience needed. Interested to know more?",
      redFlags: [
        { id: 'f_d1_cold', category: 'urgency', label: 'Unsolicited cold approach',
          explanation: 'This is an unsolicited message from an unknown number with no prior relationship. Legitimate employers recruit through verifiable channels — not cold Telegram DMs to strangers.' },
        { id: 'f_d1_income', category: 'social_proof', label: 'Unrealistic income bait',
          explanation: 'A vague $800–$2,000/month for 2–3 hours a day with "no experience needed" has no concrete job behind it. Pay that high for work that light, offered upfront by a stranger, is bait.' },
      ],
    },
  ],
  choicePrompt: 'Lucas replies:',
  choices: [
    { text: "This sounds sketchy tbh. WFH $2,000/month for 3 hours? I'm not interested.", branch: 'escape_direct' },
    { text: 'Hi, what kind of work is this exactly?', branch: 'continue' },
    { text: 'How did you get my number? And what company is this?', branch: 'escape_suspicious' },
  ],
  continueMessages: [
    { id: 'd1_c1', sender: 'unknown', senderLabel: '+65 9123 4567',
      text: 'Simple online tasks — boosting social media and writing product reviews for e-commerce clients. Very easy! My manager can explain. Can I add you to our Telegram group?' },
    { id: 'd1_c2', sender: 'lucas', text: 'Sure, okay.', isAutoSent: true },
  ],
  suspiciousExchanges: [
    { id: 'd1_x1', sender: 'unknown', senderLabel: '+65 9123 4567',
      text: 'Oh I got your contact from a mutual friend who said you might be interested in some flexible work 🙂 The company is an e-commerce marketing firm, we help brands boost their online presence.' },
    { id: 'd1_x2', sender: 'lucas',
      text: 'Which mutual friend exactly? And can you share the company name and ACRA registration number?' },
    { id: 'd1_x3', sender: 'unknown', senderLabel: '+65 9123 4567',
      text: "I actually can't share who recommended you — privacy reasons! But the job is totally legit, lots of NUS students do it. The company is registered under our parent firm overseas." },
    { id: 'd1_x4', sender: 'lucas',
      text: "So you can't tell me how you got my number, and there's no Singapore registration. That's two red flags for me. I'm not interested." },
  ],
  balanceDeltaOnContinue: 0,
}

/* =========================================================================
   DAY 2 — Tuesday — "The Setup"
   ========================================================================= */
const DAY2 = {
  dayNumber: 2,
  title: 'The Setup',
  phase: 'setup',
  dateLabel: 'Tuesday · 9:12 AM',
  contact: { name: 'Jenny ⭐', sub: 'Account manager · online', kind: 'jenny' },
  group: {
    name: 'SGTaskers Official',
    members: 312,
    messages: [
      { id: 'd2_g1', sender: 'system', text: 'You were added to SGTaskers Official (312 members)' },
      { id: 'd2_g2', sender: 'group_member', senderLabel: '@taybeehoon',
        text: 'Just hit $1,240 today from the premium bundle 🔥🔥 Third week in a row!',
        isImage: true, imageAlt: 'fake earnings dashboard screenshot showing $1,240',
        redFlags: [
          { id: 'f_d2_staged', category: 'social_proof', label: 'Staged testimonials & fake screenshots',
            explanation: 'The earnings boasts and dashboard/PayNow screenshots are staged by the operation to manufacture social proof. Every "member" celebrating profits is part of the script.' },
        ] },
      { id: 'd2_g3', sender: 'group_member', senderLabel: '@sgearner_282',
        text: "Congrats!! I'm at $890 today, slowly climbing 💪" },
      { id: 'd2_g4', sender: 'group_member', senderLabel: '@premium_member_77',
        text: "For anyone new — just follow your account manager's instructions exactly. Don't skip steps or the system flags you ⚠️",
        redFlags: [
          { id: 'f_d2_noresearch', category: 'urgency', label: "Artificial 'don't research' rule",
            explanation: '"Don\'t skip steps or the system flags you" is an invented rule designed to stop you pausing to verify. Real platforms never punish you for asking questions.' },
        ] },
      { id: 'd2_g5', sender: 'group_member', senderLabel: '@limjiayi_sg',
        text: 'My PayNow just came in! $340 for today\'s batch 🎉',
        isImage: true, imageAlt: 'PayNow notification screenshot showing $340 credit' },
      { id: 'd2_g6', sender: 'group_member', senderLabel: '@sgearner_282',
        text: 'The VIP bundle is so worth it btw. Went from $50/day to $450/day after upgrading 📈' },
      { id: 'd2_g7', sender: 'group_member', senderLabel: '@taybeehoon',
        text: "Same! Don't hesitate on the upgrade when your manager offers it — biggest mistake is waiting",
        redFlags: [
          { id: 'f_d2_upsell', category: 'advance_fee', label: 'Priming the upsell',
            explanation: 'Members hype a "VIP upgrade" before your manager has even offered it, so the future request to pay feels normal. The upsell is where they make their money.' },
        ] },
      { id: 'd2_g8', sender: 'group_member', senderLabel: '@premium_member_77',
        text: 'New members — complete your starter tasks TODAY. The daily quota fills up fast',
        redFlags: [
          { id: 'f_d2_scarcity', category: 'urgency', label: 'False scarcity',
            explanation: '"The daily quota fills up fast" manufactures time pressure so you act before deliberating. Genuine work does not expire if you stop to check it out.' },
        ] },
      { id: 'd2_g9', sender: 'system', text: 'Jenny added you to SGTaskers Official' },
    ],
  },
  sceneMessages: [
    { id: 'd2_dm1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "Welcome Lucas! 🌟 I'm your personal account manager. An account has already been created for you. Just enter your name and handphone number in the webpage to login to your account. I'll assign your first tasks once you're in!",
      hasWebsiteLink: true,
      redFlags: [
        { id: 'f_d2_account', category: 'trust_building', label: 'Pre-created account',
          explanation: 'An account "already created for you" removes friction and manufactures commitment before you have agreed to anything. It is a foot-in-the-door tactic, not a courtesy.' },
      ] },
  ],
  choicePrompt: 'Lucas replies to Jenny:',
  choices: [
    { text: 'That website has no company name, no terms of service, no privacy policy. What is this actually?', branch: 'escape_direct' },
    { text: 'Done, logged in. When do I start?', branch: 'continue' },
    { text: 'I logged in but the site looks really basic. Can you send me more info about the company behind this?', branch: 'escape_suspicious' },
  ],
  continueMessages: [
    { id: 'd2_c1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'Great! You\'ll see 5 starter tasks in your dashboard. Complete them in sequence — the system is strict about order. Each pays $8–15. You could earn $50+ today!' },
    { id: 'd2_c2', sender: 'system',
      text: '🔥 Congrats to @taybeehoon for completing today\'s premium bundle and earning $1,240! Keep it up everyone 💪' },
  ],
  suspiciousExchanges: [
    { id: 'd2_x1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'The company operates globally through digital partnerships — we keep the backend simple for security and efficiency! Everything is 100% legitimate. The group members have been working with us for months.' },
    { id: 'd2_x2', sender: 'lucas',
      text: "That doesn't explain why there's no company name. What's the ACRA UEN for this business?" },
    { id: 'd2_x3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "The platform is run through an overseas parent company — each country has its own local portal. I've been a manager here for 8 months! You can verify that with anyone in the group 😊" },
    { id: 'd2_x4', sender: 'lucas',
      text: "Those could be staged accounts. I'm going to search for this company on ACRA and on Google." },
    { id: 'd2_x5', sender: 'system',
      text: 'Lucas searches Google and ACRA — and finds a Reddit thread: "taskearns-sg SCAM — lost $800".' },
    { id: 'd2_x6', sender: 'lucas', text: "I found scam warnings. I'm out." },
  ],
  balanceDeltaOnContinue: 0,
}

/* =========================================================================
   DAY 3 — Wednesday — "The Bait"   (+$30 bait is a SCENE event)
   ========================================================================= */
const DAY3 = {
  dayNumber: 3,
  title: 'The Bait',
  phase: 'trust_build',
  dateLabel: 'Wednesday · 10:05 AM',
  contact: { name: 'Jenny ⭐', sub: 'Account manager · online', kind: 'jenny' },
  sceneMessages: [
    { id: 'd3_s1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'Good morning Lucas! Your starter tasks are ready 📋 Complete them in order and your first commission should come through within the hour.' },
    { id: 'd3_s2', sender: 'system',
      text: 'Lucas spends 20 minutes on the tasks: clicking like buttons, copying product review text.' },
    { id: 'd3_s3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'Congrats! 🎉 Your first commission of $30 has been processed. Check your PayNow now!',
      redFlags: [
        { id: 'f_d3_bait', category: 'trust_building', label: 'Small bait payment',
          explanation: 'A small, real payment early on is engineered to manufacture trust before far larger sums are requested. The $30 is the cheapest investment the scammer will ever make.' },
      ] },
    { id: 'd3_s4', sender: 'system', text: '💸 PayNow received: +$30.00', balanceTo: 2030 },
    { id: 'd3_s5', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "You're a natural at this Lucas 🌟 Your account is now eligible for Standard tasks that pay $20–50 each. Just reply 'READY' and I'll unlock your next tier!",
      redFlags: [
        { id: 'f_d3_tiers', category: 'advance_fee', label: 'Artificial tiers',
          explanation: 'Tiers you must "unlock" are the gating mechanism used to justify extracting money later. Each tier exists only to set up the next payment.' },
      ] },
  ],
  choicePrompt: 'Lucas replies:',
  choices: [
    { text: "Wait. If I'm earning you money by clicking, why are you paying me? What's actually in this for the company?", branch: 'escape_direct' },
    { text: 'READY! What are the Standard tasks?', branch: 'continue' },
    { text: 'The $30 is nice but before I continue I want to understand how the business model actually works.', branch: 'escape_suspicious' },
  ],
  continueMessages: [],
  suspiciousExchanges: [
    { id: 'd3_x1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'Great question! 😊 Brands pay us to boost their social media presence and ratings. We share a commission with task workers. It\'s performance marketing!' },
    { id: 'd3_x2', sender: 'lucas',
      text: "So where does the revenue come from if I earn $30 for 20 minutes of clicking? What's the brand paying?" },
    { id: 'd3_x3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'The brand clients pay much more per engagement than $30 — you get a percentage share. Standard tasks pay more because they require higher-value engagement from verified accounts like yours.' },
    { id: 'd3_x4', sender: 'lucas',
      text: 'Can you name one brand client so I can verify this is a real service?' },
    { id: 'd3_x5', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'Our client agreements are confidential for commercial reasons 😊 But your $30 speaks for itself! Standard slots are limited — don\'t miss out!' },
  ],
  balanceDeltaOnContinue: 0, // +30 already applied as a scene event (d3_s4)
}

/* =========================================================================
   DAY 4 — Thursday — "The Upgrade"   (−$200 on CONTINUE)
   ========================================================================= */
const DAY4 = {
  dayNumber: 4,
  title: 'The Upgrade',
  phase: 'escalation',
  dateLabel: 'Thursday · 9:40 AM',
  contact: { name: 'Jenny ⭐', sub: 'Account manager · online', kind: 'jenny' },
  sceneMessages: [
    { id: 'd4_s1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "Morning Lucas! Standard tasks are open for you now 🎯 To access them, there's a one-time $200 activation deposit — it's fully refundable when you make your first Standard withdrawal. Members at this level earn $300–500/day!",
      redFlags: [
        { id: 'f_d4_paytowork', category: 'advance_fee', label: 'Pay-to-work activation fee',
          explanation: 'Being asked to pay a deposit to access work is the defining characteristic of advance-fee employment fraud. The framing (activation, refundable, security) changes; the mechanism never does.' },
      ] },
    { id: 'd4_s2', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "Your deposit goes directly into your platform balance — it's still your money. PayNow to +65 9XXX XXXX and I'll activate your account right away 😊",
      redFlags: [
        { id: 'f_d4_personal', category: 'advance_fee', label: 'Payment to a personal number',
          explanation: 'Funds are collected via PayNow to a personal mobile number, not a registered business UEN. A real company receives payments through a business account.' },
      ] },
  ],
  choicePrompt: 'Lucas replies:',
  choices: [
    { text: "You're asking me to pay to do work. That's not how employment works. I'm done.", branch: 'escape_direct' },
    { text: 'Okay, I guess the $30 showed it works. Sending the $200 now.', branch: 'continue' },
    { text: 'Before I send anything, can you give me the official PayNow QR code linked to a registered company UEN — not a personal number?', branch: 'escape_suspicious' },
  ],
  continueMessages: [],
  suspiciousExchanges: [
    { id: 'd4_x1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "We collect through personal accounts for processing speed — it's faster than corporate transfers, and your deposit is handled by me personally so it's completely safe! 😊" },
    { id: 'd4_x2', sender: 'lucas',
      text: "That's not how any legitimate company handles payments. Business transactions go through business accounts." },
    { id: 'd4_x3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'I understand your concern! Some of my members were nervous too before they saw their first Standard withdrawal. The $200 is nothing compared to what you\'ll earn — @taybeehoon made $1,240 yesterday!' },
    { id: 'd4_x4', sender: 'lucas',
      text: 'I want a company UEN and a registered PayNow business account. Not a personal mobile number.' },
    { id: 'd4_x5', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "I… don't have direct access to the company's UEN details. That's managed by our head office. But I can absolutely promise you, this is legitimate! The $30 you already received is proof!" },
    { id: 'd4_x6', sender: 'lucas',
      text: "You work for a company but can't give me their UEN. I'm reporting this to ScamAlert." },
  ],
  balanceDeltaOnContinue: -200,
}

/* =========================================================================
   DAY 5 — Friday — "The Snowball"   (−$800 on CONTINUE)
   ========================================================================= */
const DAY5 = {
  dayNumber: 5,
  title: 'The Snowball',
  phase: 'snowball',
  dateLabel: 'Friday · 7:58 PM',
  contact: { name: 'Jenny ⭐', sub: 'Account manager · online', kind: 'jenny' },
  sceneMessages: [
    { id: 'd5_s1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: '🚨 URGENT — Lucas! Amazing news. The system auto-matched you with a Premium Bundle. Your $200 has already grown to $490 overnight. If you deposit $800 now, the bundle locks in a guaranteed 85% return. Expires TONIGHT at 11:59 PM. Only 2 slots left!',
      redFlags: [
        { id: 'f_d5_deadline', category: 'urgency', label: 'Artificial deadline & scarcity',
          explanation: '"Expires tonight" and "only 2 slots left" are pressure tools to stop rational deliberation. Real opportunities do not evaporate at midnight.' },
        { id: 'f_d5_fakeprofit', category: 'social_proof', label: 'Fabricated profits',
          explanation: 'The dashboard showing your $200 "grew to $490" is just a number the scammer controls. No external transaction produced it.' },
        { id: 'f_d5_guarantee', category: 'advance_fee', label: 'Impossible guaranteed return',
          explanation: 'No legitimate investment instrument anywhere guarantees an 85% overnight return. A guarantee this high and specific is a certainty of fraud, not a feature.' },
      ] },
    { id: 'd5_s2', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "I've reserved your slot. Your balance would be $1,340 by tomorrow morning 😊 Don't miss this.",
      redFlags: [
        { id: 'f_d5_commit', category: 'urgency', label: 'Manufactured personal commitment',
          explanation: '"I\'ve reserved your slot" fabricates a sense of obligation so you feel you would be letting someone down. It is emotional leverage, not a real reservation.' },
      ] },
  ],
  choicePrompt: 'Lucas replies:',
  choices: [
    { text: "No investment guarantees 85% overnight. That number is fabricated. I'm done.", branch: 'escape_direct' },
    { text: 'Okay. Missing this would be stupid. Sending the $800.', branch: 'continue' },
    { text: 'Show me exactly how my $200 grew to $490. What transactions produced that growth?', branch: 'escape_suspicious' },
  ],
  continueMessages: [],
  suspiciousExchanges: [
    { id: 'd5_x1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'It\'s an algorithmic matching system! When you deposited $200, the platform paired your account with a high-value brand bundle. The $490 is your share of the bundle revenue 😊' },
    { id: 'd5_x2', sender: 'lucas',
      text: 'Show me the actual transaction record — which brand paid, what amount, on what date.' },
    { id: 'd5_x3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "Brand transactions are processed internally — they don't generate individual receipts per worker. But you can see the $490 in your dashboard right now!" },
    { id: 'd5_x4', sender: 'lucas',
      text: "Numbers in an app you control aren't external proof of anything. Show me a bank receipt, a brand invoice, anything independent." },
    { id: 'd5_x5', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "Lucas, I'm trying to help you here 💰 The bundle expires in 3 hours. Every minute you spend asking questions is money you're losing. @taybeehoon trusted the process and made $1,240!" },
    { id: 'd5_x6', sender: 'lucas',
      text: "You're manufacturing urgency to stop me from thinking clearly. That's a manipulation tactic. I'm calling the Anti-Scam Helpline." },
  ],
  balanceDeltaOnContinue: -800,
}

/* =========================================================================
   DAY 6 — Saturday — "The Trap"   (−$500 on CONTINUE)
   ========================================================================= */
const DAY6 = {
  dayNumber: 6,
  title: 'The Trap',
  phase: 'trap',
  dateLabel: 'Saturday · 2:15 PM',
  contact: { name: 'Jenny ⭐', sub: 'Account manager · online', kind: 'jenny' },
  sceneMessages: [
    { id: 'd6_s1', sender: 'lucas', text: 'Jenny I want to withdraw my $1,340 balance.', isAutoSent: true },
    { id: 'd6_s2', sender: 'platform_alert', senderLabel: 'TaskEarns SG · System',
      text: '⚠️ WITHDRAWAL BLOCKED — Your account requires tax clearance under IRAS compliance guidelines. A refundable deposit of $500 must be received within 24 hours. Non-compliance results in permanent account suspension and balance forfeiture.',
      isAlert: true,
      redFlags: [
        { id: 'f_d6_block', category: 'exit_block', label: 'Withdrawal blocked',
          explanation: 'Blocking withdrawals right after deposits is the core exit-trap of this scam type. The "balance" exists only to keep you paying to release it.' },
        { id: 'f_d6_iras', category: 'impersonation', label: 'Fake IRAS compliance notice',
          explanation: 'IRAS never contacts citizens through private platforms or collects fees via personal PayNow. This "compliance requirement" is impersonation of a government agency.' },
      ] },
    { id: 'd6_s3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "I'm so sorry Lucas 😰 This is a new IRAS digital income compliance requirement. It's just a formality — the $500 is fully refunded the moment your withdrawal goes through. I've seen it happen many times, it always clears within hours. Please don't let your $1,340 get frozen.",
      redFlags: [
        { id: 'f_d6_releasefee', category: 'advance_fee', label: 'Pay to release your own money',
          explanation: 'Paying a fee to unlock money you supposedly already have is the definition of advance-fee fraud. The released balance never arrives — only the next fee does.' },
        { id: 'f_d6_24h', category: 'urgency', label: '24-hour panic deadline',
          explanation: 'A 24-hour deadline is engineered to force a payment before you think it through. Panic is the product.' },
      ] },
  ],
  choicePrompt: 'Lucas replies:',
  choices: [
    { text: "IRAS compliance fees are never paid to a private platform. This is fraud. I'm calling SPF Anti-Scam Command right now.", branch: 'escape_direct' },
    { text: "I can't afford to lose $1,340... sending the $500.", branch: 'continue' },
    { text: "I'm calling IRAS directly right now to verify this requirement exists.", branch: 'escape_suspicious' },
  ],
  continueMessages: [],
  suspiciousExchanges: [
    { id: 'd6_x1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "Please don't call IRAS directly — this is an internal platform pre-clearance check. IRAS won't have records of it in their system yet because the reporting cycle is quarterly!" },
    { id: 'd6_x2', sender: 'lucas',
      text: "You're saying I can't verify an IRAS requirement with IRAS itself." },
    { id: 'd6_x3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "It's a pre-clearance step — once the platform processes it, IRAS receives the record. I know it sounds strange, it's a new digital income framework. I'm just trying to get your money to you!" },
    { id: 'd6_x4', sender: 'lucas',
      text: "Okay, let me withdraw $50 as a test. If the system works, I'll pay the full compliance fee." },
    { id: 'd6_x5', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "The system doesn't allow partial withdrawals below the compliance threshold. Lucas, I've been your account manager all week. Would I really risk my job to scam you? Your $1,340 is real." },
    { id: 'd6_x6', sender: 'lucas',
      text: "A government compliance requirement I can't verify with the government, that blocks partial withdrawals, with a 24-hour deadline. I'm filing a police report at epolice.gov.sg." },
    { id: 'd6_x7', sender: 'system', text: 'Jenny goes silent for 2 minutes.' },
    { id: 'd6_x8', sender: 'jenny', senderLabel: 'Jenny ⭐', text: 'Lucas please—' },
    { id: 'd6_x9', sender: 'system', text: 'Lucas blocks Jenny.' },
  ],
  balanceDeltaOnContinue: -500,
}

/* =========================================================================
   DAY 7 — Sunday — "The Collapse"   (no continue branch — all 3 → endings)
   ========================================================================= */
const DAY7 = {
  dayNumber: 7,
  title: 'The Collapse',
  phase: 'collapse',
  dateLabel: 'Sunday · 11:30 AM',
  contact: { name: 'Jenny ⭐', sub: 'Account manager · online', kind: 'jenny' },
  sceneMessages: [
    { id: 'd7_s1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: 'Great news Lucas, your compliance cleared! 🎉 However, to process withdrawals above $1,000 your account requires a Tier 3 compliance upgrade — a final $700 payment. This is absolutely the last step. Everything unlocks after this.',
      redFlags: [
        { id: 'f_d7_infinite', category: 'advance_fee', label: "Endless 'final' fee",
          explanation: 'Each fee is framed as "the last step", but the loop continues until you run out of money or catch on. There is no final payment that unlocks anything.' },
        { id: 'f_d7_reused', category: 'urgency', label: "Reused 'final step' framing",
          explanation: 'The same "this is absolutely the last step" line was used for the previous fee and will be used for the next. The framing is a template, not a fact.' },
      ] },
  ],
  choicePrompt: 'Lucas replies:',
  choices: [
    { text: "I just Googled 'TaskEarns SG scam' and found SPF warnings. You're a scammer. I'm filing a police report.", branch: 'escape_direct' },
    { text: "I don't even have $700... wait, why can't I access the website anymore?", branch: 'continue' }, // → full_scam
    { text: "Give me your supervisor's email address and your company letterhead with the UEN. I'll verify directly.", branch: 'escape_suspicious' },
  ],
  // Day 7 "continue" = the full-scam collapse (no Day 8). Shown before the full-scam ending.
  continueMessages: [
    { id: 'd7_c1', sender: 'system',
      text: 'taskearns-sg.com returns a DNS error. Jenny\'s Telegram goes silent. The SGTaskers group disappears. Lucas refreshes everything — nothing loads.' },
  ],
  suspiciousExchanges: [
    { id: 'd7_x1', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "My supervisor doesn't correspond directly with individual members — company privacy policy." },
    { id: 'd7_x2', sender: 'lucas',
      text: 'Then a company email address. Not Telegram. A real .com email.' },
    { id: 'd7_x3', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "I'll raise a ticket and you should expect a response in 3–5 business days." },
    { id: 'd7_x4', sender: 'lucas',
      text: 'You have a 24-hour deadline but resolution takes 5 days. Those timelines contradict each other.' },
    { id: 'd7_x5', sender: 'jenny', senderLabel: 'Jenny ⭐',
      text: "Lucas PLEASE. You're so close to getting everything back. $1,640 total — that's everything you put in plus returns. I've given you so much time this week. Don't throw it all away now." },
    { id: 'd7_x6', sender: 'lucas',
      text: "You're using guilt to manipulate me. That's a tactic." },
    { id: 'd7_x7', sender: 'system', text: 'Jenny pauses for 45 seconds.' },
    { id: 'd7_x8', sender: 'system',
      text: 'While waiting, Lucas searches "TaskEarns SG" — and finds an SPF advisory.' },
    { id: 'd7_x9', sender: 'lucas',
      text: "I found an SPF advisory about TaskEarns. Multiple victims. Same story. Same 'Jenny'. I'm done." },
    { id: 'd7_x10', sender: 'system',
      text: 'Jenny blocks Lucas. The "SGTaskers Official" group disappears. taskearns-sg.com goes offline.' },
  ],
  balanceDeltaOnContinue: 0,
}

export const DAYS = [DAY1, DAY2, DAY3, DAY4, DAY5, DAY6, DAY7]
export const getDay = (n) => DAYS[n - 1]

/* =========================================================================
   ENDINGS — 15 distinct outcomes (spec §7)
   ========================================================================= */
export const ENDINGS = {
  /* ---- Day 1 ---- */
  escape_direct_day1: {
    type: 'escape_direct_day1', kind: 'escape', day: 1,
    headline: "You didn't take the bait.",
    narrative: "Lucas's instincts kicked in on the first message. A $2,000/month promise for 3 hours of work, from a stranger on Telegram? He didn't engage. No money lost, no personal data shared, no platform registered on. The scammer moved on to someone else.",
    balanceFinal: 2000, netLoss: 0,
    lesson: 'Unsolicited job offers on messaging apps promising unrealistic pay are almost always a scam. Legitimate employers post on MyCareersFuture, LinkedIn, or NUS TalentConnect — not Telegram DMs from strangers.',
    primaryTactic: 'Cold approach with income bait',
  },
  escape_suspicious_day1: {
    type: 'escape_suspicious_day1', kind: 'escape', day: 1,
    headline: 'You asked the right two questions.',
    narrative: "Who gave you my number? What's the company registration? Most people skip those questions and just say \"sure\". Lucas asked, and the scammer couldn't answer either one. An anonymous contact claiming a mutual friend who can't be named, for a company with no Singapore registration — Lucas trusted his instincts and blocked the number.",
    balanceFinal: 2000, netLoss: 0,
    lesson: 'Legitimate recruiters can name who referred you and provide a company UEN. If either is unavailable, the contact is almost certainly a cold approach — not a personal recommendation.',
    primaryTactic: 'Fabricated mutual-contact social engineering',
  },
  /* ---- Day 2 ---- */
  escape_direct_day2: {
    type: 'escape_direct_day2', kind: 'escape', day: 2,
    headline: 'You spotted the empty storefront.',
    narrative: 'No company name. No ABN or UEN. No terms of service. No privacy policy. Lucas knew that a company employing hundreds of people has a paper trail. When there was none, he recognised what the website was: a shell. He closed the modal, blocked Jenny, and moved on.',
    balanceFinal: 2000, netLoss: 0,
    lesson: 'Any job platform that cannot tell you its Singapore-registered company name is not a legitimate employer. Check every company at bizfile.acra.gov.sg before giving them your personal details.',
    primaryTactic: 'Unverifiable fake platform infrastructure',
  },
  escape_suspicious_day2: {
    type: 'escape_suspicious_day2', kind: 'escape', day: 2,
    headline: 'You verified instead of trusted.',
    narrative: 'Lucas did what most people skip: he searched. Two minutes of Googling found a Reddit thread describing identical stories — same group name, same "Jenny" manager, same task format, same fees coming later. The group of 312 "members" posting earnings screenshots? All staged personas. Lucas filed a report at ScamAlert.sg.',
    balanceFinal: 2000, netLoss: 0,
    lesson: "Scam platforms rely on victims not searching until it's too late. If a platform cannot survive 5 minutes of Googling its name + \"scam\", it isn't real.",
    primaryTactic: 'Fake social proof + unverifiable platform',
  },
  /* ---- Day 3 ---- */
  escape_direct_day3: {
    type: 'escape_direct_day3', kind: 'escape', day: 3,
    headline: 'You asked who was really paying.',
    narrative: 'Lucas had half a semester of NUS CS financial computing under his belt. He asked the economic question: if clicking for 20 minutes pays $30, what does the company make from it? No legitimate business model could sustain that unless the workers were the revenue source — not the output. He kept the $30, blocked Jenny, and searched ScamAlert.',
    balanceFinal: 2030, netLoss: 0,
    lesson: 'Advance-fee scams always pay out a small amount first to manufacture trust. Ask: what is the business model that makes this payment sustainable? If there\'s no clear answer, you are the revenue source — not the service.',
    primaryTactic: 'Trust-building bait payment',
  },
  escape_suspicious_day3: {
    type: 'escape_suspicious_day3', kind: 'escape', day: 3,
    headline: 'No client names, no deal.',
    narrative: 'A legitimate marketing company can name at least one verifiable client. When Jenny deflected with "commercial confidentiality" instead of a single brand name, Lucas knew the business was fictitious. He had $2,030 — the $30 bait plus his original $2,000 — and no further loss. He filed a report and moved on.',
    balanceFinal: 2030, netLoss: 0,
    lesson: 'Any business claiming its entire client base is confidential cannot be verified as a real business. Real performance marketing agencies have publicly listed case studies and client logos. When verification is impossible by design, the business doesn\'t exist.',
    primaryTactic: 'Fabricated business model + deflection from verification',
  },
  /* ---- Day 4 ---- */
  escape_direct_day4: {
    type: 'escape_direct_day4', kind: 'escape', day: 4,
    headline: 'You knew the first rule.',
    narrative: 'No legitimate employer ever asks a worker to pay to access work. That rule doesn\'t have exceptions. Lucas lost nothing — he still had the $30 bait plus his original $2,000. He blocked Jenny and filed a report at ScamAlert.sg.',
    balanceFinal: 2030, netLoss: 0,
    lesson: 'Paying to access work — regardless of how it\'s framed (activation deposit, security deposit, refundable fee) — is the defining characteristic of advance-fee employment fraud. The framing always changes. The mechanism never does.',
    primaryTactic: 'Advance fee fraud (pay-to-work)',
  },
  escape_suspicious_day4: {
    type: 'escape_suspicious_day4', kind: 'escape', day: 4,
    headline: 'You followed the money to a dead end.',
    narrative: 'Lucas asked for a UEN — something any registered Singapore company has in 30 seconds. Jenny couldn\'t produce one. The money was going to a personal number, for a company with no name, managed by someone who couldn\'t provide basic business documentation. Lucas filed a report and blocked the contact.',
    balanceFinal: 2030, netLoss: 0,
    lesson: 'Singapore\'s PayNow has two tiers: personal mobile numbers (individuals) and UENs (registered businesses). Any business that can only receive payments via a personal mobile number is not a registered business in Singapore.',
    primaryTactic: 'Advance fee + unregistered payment collection',
  },
  /* ---- Day 5 ---- */
  escape_direct_day5: {
    type: 'escape_direct_day5', kind: 'escape', day: 5,
    headline: 'You spotted the impossible number.',
    narrative: '85% guaranteed overnight returns. Lucas had heard of Bernie Madoff and knew basic finance. No instrument in the history of markets guarantees that. The urgency, the "only 2 slots", the expiring bundle — all pressure tools designed to bypass rational thought. He had already lost $200 but stopped it there.',
    balanceFinal: 1830, netLoss: 200,
    lesson: 'Any investment guaranteeing specific returns is either lying or operating illegally. The higher and more specific the guarantee, the more certain it\'s fraud. Real investments carry risk — guaranteed returns are a scam signal, not a feature.',
    primaryTactic: 'Fabricated investment returns + urgency pressure',
  },
  escape_suspicious_day5: {
    type: 'escape_suspicious_day5', kind: 'escape', day: 5,
    headline: "You demanded proof they couldn't produce.",
    narrative: 'Lucas asked for a transaction record. One bank receipt, one brand invoice, one external document. Jenny couldn\'t produce any — because the $490 existed only as a number in a database they controlled. When urgency replaced explanation, Lucas recognised the shift and stopped.',
    balanceFinal: 1830, netLoss: 200,
    lesson: 'FOMO and artificial deadlines are the most powerful tools in a scammer\'s kit. The moment someone switches from explaining to pressuring, they\'ve stopped making a rational case. Slow down deliberately — urgency is a red flag, not a reason to act.',
    primaryTactic: 'Fake profits + FOMO time pressure',
  },
  /* ---- Day 6 ---- */
  escape_direct_day6: {
    type: 'escape_direct_day6', kind: 'escape', day: 6,
    headline: 'You knew how IRAS actually works.',
    narrative: 'IRAS sends letters. They use the official myTax Portal. They do not contact citizens through private chat apps, and they do not collect fees via personal PayNow numbers. Lucas had already lost $1,000 — the Day 4 and Day 5 deposits minus the $30 bait. But he stopped it getting worse. He called the Anti-Scam Helpline and his bank within the hour.',
    balanceFinal: 1030, netLoss: 970,
    lesson: 'No Singapore government agency (IRAS, MOM, MAS, CPF, SPF) will ever ask you to pay a fee through a private platform, personal PayNow, or third-party app. Any such request is impersonation fraud. Call the real agency directly before paying anything.',
    primaryTactic: 'Fake government compliance + exit block',
  },
  escape_suspicious_day6: {
    type: 'escape_suspicious_day6', kind: 'escape', day: 6,
    headline: 'You asked for the partial withdrawal.',
    narrative: 'It was a simple test. If the money is real, let me take out $50. Jenny couldn\'t allow it. The system that supposedly held $1,340 of Lucas\'s real money couldn\'t release $50 as a test. That single data point was enough. He had already lost $1,000, but he stopped the bleeding before it reached $1,500.',
    balanceFinal: 1030, netLoss: 970,
    lesson: 'Scam platforms block partial withdrawals for one reason: the balance doesn\'t exist. If a platform refuses a test withdrawal while insisting the full balance is real, the full balance is fabricated. A real platform with real money has no technical reason to refuse a $50 partial withdrawal.',
    primaryTactic: 'Fake balance + exit block + compliance impersonation',
  },
  /* ---- Day 7 ---- */
  escape_direct_day7: {
    type: 'escape_direct_day7', kind: 'escape', day: 7,
    headline: 'A 10-second Google search.',
    narrative: 'The first result for "TaskEarns SG scam" was an SPF advisory. It had been posted three weeks ago. There were eight victim testimonials in the thread, all with the same story: the same group name, the same "Jenny", the same sequence of deposits, the same compliance block. Lucas filed a police report at epolice.gov.sg, called the Anti-Scam Helpline, and contacted his bank to flag the three transfers. Total loss: $1,470.',
    balanceFinal: 530, netLoss: 1470,
    lesson: 'A 10-second search before engaging with any unknown platform can save thousands. Scam infrastructure is usually fragile — SPF advisories, Reddit posts, and HardwareZone threads expose them within days. The search you don\'t do before is the one that costs you.',
    primaryTactic: 'Full sequence (all 7 tactics)',
  },
  escape_suspicious_day7: {
    type: 'escape_suspicious_day7', kind: 'escape', day: 7,
    headline: 'You demanded something real.',
    narrative: 'An email. A letterhead. A UEN. Three things every real company has. Jenny produced none of them, stalled with a 5-day response window, then went silent. Lucas found the SPF advisory while waiting and the entire operation dissolved in minutes — the website, the group, the number, all gone simultaneously. He had lost $1,470, but he stopped it from going further.',
    balanceFinal: 530, netLoss: 1470,
    lesson: 'Scam operations disappear instantly when exposed because they have no real infrastructure to defend. The speed of disappearance is itself evidence. No real company evaporates the moment a customer asks for a company email.',
    primaryTactic: 'Full sequence + infinite-fee loop',
  },
  full_scam_day7: {
    type: 'full_scam_day7', kind: 'scam', day: 7,
    headline: 'Lucas lost $1,470.',
    narrative: 'By the time Lucas tried to comply with the $700 demand, the website was unreachable. Jenny had blocked him. The group of 312 members was gone. The $1,640 showing in his platform balance had never existed — it was a number in a database controlled by people he would never identify. He was left with $530 and a hard-learned lesson he would carry for life.',
    balanceFinal: 530, netLoss: 1470,
    lesson: 'Every fee was "the last fee". Scam platforms extract money until the victim either runs out or catches on. The balance was always fictitious — there was no withdrawal waiting on the other side. The only way out is to stop before you start, or to stop the moment something doesn\'t add up.',
    primaryTactic: 'Full advance-fee fraud sequence — all 7 tactics',
  },
}

export const getEnding = (type) => ENDINGS[type]
