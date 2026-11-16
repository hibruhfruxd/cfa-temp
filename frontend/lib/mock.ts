export type LeadStatus = "Qualified" | "Disqualified" | "Review";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: LeadStatus;
  form: string;
  campaign: string;
  budget: string;
  submitted: string;
  submittedAt: string;
}

export interface FormSummary {
  id: string;
  name: string;
  slug: string;
  status: "published" | "draft" | "archived";
  leads: number;
  qualifiedPct: number;
  booked: number;
}

export interface Question {
  id: string;
  label: string;
  type: string;
  options?: string[];
  placeholder?: string;
}

export type RuleOutcome = "qualified" | "review" | "disqualified";
interface RuleConditionBase { id: string }
export interface RuleCondition extends RuleConditionBase {
  join: "AND" | "OR";
  questionId: string;
  operator: string;
  value: string;
}
export interface Rule {
  id: string;
  name: string;
  priority: number;
  outcome: RuleOutcome;
  action: string;
  conditions: RuleCondition[];
}

export interface FormDetail extends FormSummary {
  questions: Question[];
  rules: Rule[];
  defaultOutcome: RuleOutcome;
  defaultAction: string;
  autosaveLabel: string;
}

export interface EventType {
  id: string;
  name: string;
  slug: string;
  durationMin: number;
  location: string;
  formName: string;
  active: boolean;
}

export interface AvailabilityRow {
  day: string;
  enabled: boolean;
  hours: string;
}

export interface DateOverride {
  id: string;
  date: string;
  label: string;
  kind: "unavailable" | "custom";
}

export interface Booking {
  id: string;
  when: string;
  whenSub: string;
  leadName: string;
  leadEmail: string;
  qualification: LeadStatus;
  status: "Confirmed" | "Pending" | "Cancelled";
  meeting: string;
  location: string;
  ist: string;
}

export interface ConversionEvent {
  id: string;
  eventId: string;
  booking: string;
  bookingPerson: string;
  capi: "Sent" | "Failed";
  capiNote?: string;
  pixel: "Fired" | "Not fired";
  status: "Verified" | "Warning" | "Error";
}

export interface Integration {
  id: string;
  name: string;
  status: "Connected" | "Verified" | "Coming soon" | "Not connected";
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
  lastActive: string;
  status: "Active" | "Invited";
}

export interface ClientWorkspace {
  id: string;
  name: string;
  slug: string;
  meta: boolean;
  calendar: boolean;
  leads: number;
  qualifiedPct: number;
  spend: string;
}

export interface Invoice {
  id: string;
  date: string;
  amount: string;
  status: "Paid";
}

export const user = {
  name: "Atharva Bhargava",
  firstName: "Atharva",
  initials: "AB",
  workspace: "Nexara Works",
  plan: "Growth plan",
  leadsUsed: 847,
  leadsLimit: 2500,
};

export const overviewStats = [
  { label: "Leads", value: "847", sub: "+12% vs last 30d", good: true },
  { label: "Qualified", value: "238", sub: "28% qualification rate", good: false },
  { label: "Qualified bookings", value: "186", sub: "22% booking rate", good: false },
  { label: "Cost / qualified booking", value: "Rs 618", sub: "-31% vs last 30d", good: true },
];

export const weeklyQualifiedBookings = [
  { week: "W1", value: 6, highlight: false },
  { week: "W2", value: 10, highlight: true },
  { week: "W3", value: 7, highlight: true },
  { week: "W4", value: 13, highlight: false },
  { week: "W5", value: 11, highlight: true },
  { week: "W6", value: 15, highlight: true },
  { week: "W7", value: 14, highlight: false },
  { week: "W8", value: 18, highlight: true },
  { week: "W9", value: 16, highlight: true },
  { week: "W10", value: 22, highlight: false },
  { week: "W11", value: 19, highlight: true },
  { week: "W12", value: 24, highlight: true },
];

export const setupChecklist = [
  { label: "Connect Google Calendar", done: true },
  { label: "Create event type", done: true },
  { label: "Create qualification form", done: true },
  { label: "Add rules", done: true },
  { label: "Publish form", done: true },
  { label: "Connect Meta Pixel + CAPI", done: false, current: true },
  { label: "Send a test lead", done: false },
];

export const recentLeads: Lead[] = [
  { id: "riya-sharma", name: "Riya Sharma", email: "riya@brandlane.in", status: "Qualified", form: "Agency discovery", campaign: "Meta Retargeting", budget: "Rs 30,000+", submitted: "4 min ago", submittedAt: "2026-11-16T14:07:00+05:30" },
  { id: "karan-mehta", name: "Karan Mehta", email: "karan@gmail.com", status: "Disqualified", form: "Agency discovery", campaign: "Meta Broad", budget: "Under Rs 10,000", submitted: "22 min ago", submittedAt: "2026-11-16T13:49:00+05:30" },
  { id: "neha-verma", name: "Neha Verma", email: "neha@vermafit.in", status: "Qualified", form: "Coaching call", campaign: "Meta Broad", budget: "Rs 30,000+", submitted: "1 hr ago", submittedAt: "2026-11-16T13:10:00+05:30" },
];

export const leads: Lead[] = [
  ...recentLeads,
  { id: "rohit-jain", name: "Rohit Jain", email: "rohit@jainco.in", status: "Review", form: "Agency discovery", campaign: "Meta Retargeting", budget: "Rs 10,000 - 29,999", submitted: "2 hr ago", submittedAt: "2026-11-16T12:10:00+05:30" },
  { id: "priya-nair", name: "Priya Nair", email: "priya@nairstudio.com", status: "Qualified", form: "Agency discovery", campaign: "Meta Retargeting", budget: "Rs 30,000+", submitted: "3 hr ago", submittedAt: "2026-11-16T11:15:00+05:30" },
  { id: "sahil-arora", name: "Sahil Arora", email: "sahil@yahoo.com", status: "Disqualified", form: "Coaching call", campaign: "Meta Broad", budget: "Under Rs 10,000", submitted: "5 hr ago", submittedAt: "2026-11-16T09:20:00+05:30" },
  { id: "anjali-das", name: "Anjali Das", email: "anjali@dasbrand.in", status: "Qualified", form: "Agency discovery", campaign: "Meta Broad", budget: "Rs 30,000+", submitted: "6 hr ago", submittedAt: "2026-11-16T08:05:00+05:30" },
];

export const leadDetail = {
  id: "riya-sharma",
  name: "Riya Sharma",
  email: "riya@brandlane.in",
  phone: "+91 98xxxxxx21",
  status: "Qualified" as LeadStatus,
  matchedRule: "Matched Rule 1: budget at least 30,000 AND timeline within 30 days AND needs service.",
  answers: [
    { question: "Monthly budget", answer: "Rs 30,000+" },
    { question: "Timeline to start", answer: "Within 30 days" },
    { question: "Need this service?", answer: "Yes" },
  ],
  timeline: [
    { label: "Form started", time: "2:11 PM" },
    { label: "Form submitted", time: "2:12 PM" },
    { label: "Passed rules: Qualified", time: "2:12 PM" },
    { label: "Booked Today 4:30 PM", time: "2:14 PM" },
    { label: "QualifiedBooking sent to Meta", time: "2:14 PM", delivered: true },
  ],
  source: [
    { key: "utm_source", value: "facebook" },
    { key: "utm_campaign", value: "retargeting_nov" },
    { key: "fbclid", value: "IwAR3x...k9" },
    { key: "Landing page", value: "/f/agency-discovery" },
  ],
  booking: {
    title: "Discovery call, 30 min",
    when: "Today, 4:30 PM IST",
    status: "Confirmed",
    meetLinkSent: true,
  },
};

export const forms: FormSummary[] = [
  { id: "agency-discovery", name: "Agency discovery", slug: "agency-discovery", status: "published", leads: 612, qualifiedPct: 28, booked: 122 },
  { id: "coaching-consultation", name: "Coaching consultation", slug: "coaching-call", status: "published", leads: 184, qualifiedPct: 41, booked: 36 },
  { id: "real-estate-enquiry", name: "Real estate enquiry", slug: "property-enquiry", status: "published", leads: 51, qualifiedPct: 19, booked: 10 },
  { id: "clinic-welcome", name: "Clinic welcome", slug: "clinic-welcome", status: "draft", leads: 0, qualifiedPct: 0, booked: 0 },
];

export const formDetail: FormDetail = {
  id: "agency-discovery",
  name: "Agency discovery",
  slug: "agency-discovery",
  status: "published",
  leads: 612,
  qualifiedPct: 28,
  booked: 122,
  autosaveLabel: "Draft saved 2 seconds ago",
  questions: [
    { id: "q_budget", label: "Monthly budget", type: "Dropdown", options: ["Under Rs 10,000", "Rs 10,000 - 29,999", "Rs 30,000+"] },
    { id: "q_timeline", label: "Timeline to start", type: "Single choice", options: ["Within 30 days", "In 1 to 3 months", "Just exploring"] },
    { id: "q_need", label: "Need this service?", type: "Yes / No", options: ["Yes", "No"] },
  ],
  rules: [
    {
      id: "rule-1",
      name: "Rule 1: Qualified",
      priority: 1,
      outcome: "qualified",
      action: "Qualified: show calendar",
      conditions: [
        { id: "c1", join: "AND", questionId: "q_budget", operator: "is at least", value: "30,000" },
        { id: "c2", join: "AND", questionId: "q_timeline", operator: "is within", value: "30 days" },
        { id: "c3", join: "AND", questionId: "q_need", operator: "equals", value: "Yes" },
      ],
    },
    {
      id: "rule-2",
      name: "Rule 2: Review",
      priority: 2,
      outcome: "review",
      action: "Review: show message",
      conditions: [
        { id: "c4", join: "AND", questionId: "q_budget", operator: "is between", value: "10,000 - 29,999" },
      ],
    },
  ],
  defaultOutcome: "disqualified",
  defaultAction: "Disqualified: not a fit page",
};

export const eventTypes: EventType[] = [
  { id: "discovery", name: "Discovery call", slug: "discovery", durationMin: 30, location: "Google Meet", formName: "Agency discovery", active: true },
  { id: "strategy", name: "Strategy session", slug: "strategy", durationMin: 60, location: "Google Meet", formName: "Agency discovery", active: true },
  { id: "intro", name: "Quick intro", slug: "intro", durationMin: 15, location: "Google Meet", formName: "Agency discovery", active: false },
];

export const availability: AvailabilityRow[] = [
  { day: "Mon", enabled: true, hours: "09:00 - 13:00, 14:00 - 18:00" },
  { day: "Tue", enabled: true, hours: "09:00 - 18:00" },
  { day: "Wed", enabled: true, hours: "09:00 - 18:00" },
  { day: "Thu", enabled: true, hours: "09:00 - 18:00" },
  { day: "Fri", enabled: true, hours: "10:00 - 16:00" },
  { day: "Sat", enabled: false, hours: "Unavailable" },
  { day: "Sun", enabled: false, hours: "Unavailable" },
];

export const dateOverrides: DateOverride[] = [
  { id: "o1", date: "Nov 26, 2026", label: "Unavailable", kind: "unavailable" },
  { id: "o2", date: "Dec 24, 2026", label: "10:00 - 13:00", kind: "custom" },
];

export const bookingRules = {
  minimumNotice: "4 hours",
  bufferBefore: "10 min",
  bufferAfter: "10 min",
  checkConflicts: true,
  timezone: "Asia/Kolkata",
};

export const bookings: Booking[] = [
  { id: "b1", when: "Today, 4:30 PM", whenSub: "Discovery call, 30 min", leadName: "Riya Sharma", leadEmail: "riya@brandlane.in", qualification: "Qualified", status: "Confirmed", meeting: "Discovery call", location: "Google Meet", ist: "Today, 4:30 PM IST" },
  { id: "b2", when: "Tomorrow, 11:00 AM", whenSub: "Discovery call, 30 min", leadName: "Aman Gupta", leadEmail: "aman@fitco.in", qualification: "Qualified", status: "Confirmed", meeting: "Discovery call", location: "Google Meet", ist: "Tomorrow, 11:00 AM IST" },
  { id: "b3", when: "Wed, 2:30 PM", whenSub: "Discovery call, 30 min", leadName: "Sneha Kapoor", leadEmail: "sneha@kapoor.co", qualification: "Qualified", status: "Confirmed", meeting: "Discovery call", location: "Google Meet", ist: "Wed, 2:30 PM IST" },
  { id: "b4", when: "Thu, 10:00 AM", whenSub: "Discovery call, 30 min", leadName: "Dev Malhotra", leadEmail: "dev@mlt.in", qualification: "Qualified", status: "Pending", meeting: "Discovery call", location: "Google Meet", ist: "Thu, 10:00 AM IST" },
  { id: "b5", when: "Fri, 12:30 PM", whenSub: "Discovery call, 30 min", leadName: "Isha Rao", leadEmail: "isha@raostudio.in", qualification: "Qualified", status: "Confirmed", meeting: "Discovery call", location: "Google Meet", ist: "Fri, 12:30 PM IST" },
];

export const analytics = {
  kpis: [
    { label: "Completion", value: "61%" },
    { label: "Qualification", value: "28%" },
    { label: "Qualified booking", value: "22%" },
    { label: "Disqualified", value: "72%" },
    { label: "Cost / qualified", value: "Rs 618" },
    { label: "Delivery rate", value: "99.2%" },
  ],
  funnel: [
    { stage: "Visitors", value: 4100, max: 4100, qualified: false },
    { stage: "Form started", value: 3050, max: 4100, qualified: false },
    { stage: "Submitted", value: 2500, max: 4100, qualified: false },
    { stage: "Qualified", value: 700, max: 4100, qualified: true },
    { stage: "Booking initiated", value: 290, max: 4100, qualified: true },
    { stage: "Booking confirmed", value: 186, max: 4100, qualified: true },
  ],
  campaigns: [
    { name: "Meta - Retargeting", visitors: 1240, qualified: 312, booked: 84, spend: "Rs 34,600", costPer: "Rs 412" },
    { name: "Meta - Broad", visitors: 2860, qualified: 401, booked: 76, spend: "Rs 69,700", costPer: "Rs 918" },
  ],
  summary: "This campaign produced 186 qualified bookings at Rs 618 per qualified booking.",
};

export const conversionEvents: ConversionEvent[] = [
  { id: "e1", eventId: "cfa_8f2c91", booking: "b1", bookingPerson: "Riya Sharma", capi: "Sent", pixel: "Fired", status: "Verified" },
  { id: "e2", eventId: "cfa_41ab07", booking: "b2", bookingPerson: "Aman Gupta", capi: "Sent", pixel: "Fired", status: "Verified" },
  { id: "e3", eventId: "cfa_77de2c", booking: "b3", bookingPerson: "Sneha Kapoor", capi: "Sent", pixel: "Not fired", status: "Warning" },
  { id: "e4", eventId: "cfa_c90a15", booking: "b4", bookingPerson: "Dev Malhotra", capi: "Failed", capiNote: "Failed, retry 3/6", pixel: "Fired", status: "Error" },
  { id: "e5", eventId: "cfa_2b6f48", booking: "b5", bookingPerson: "Isha Rao", capi: "Sent", pixel: "Fired", status: "Verified" },
];

export const trackingStats = [
  { label: "Events (30d)", value: "186", tone: "default" as const },
  { label: "Verified", value: "181", tone: "green" as const },
  { label: "Warnings", value: "3", tone: "amber" as const },
  { label: "Errors", value: "2", tone: "red" as const },
];

export const integrations: Integration[] = [
  { id: "meta", name: "Meta Pixel + Conversions API", status: "Verified" },
  { id: "google-calendar", name: "Google Calendar", status: "Connected" },
  { id: "webhooks", name: "Webhooks", status: "Coming soon" },
  { id: "slack", name: "Slack alerts", status: "Coming soon" },
];

export const metaIntegration = {
  pixelId: "1234567890123456",
  accessTokenMasked: "EAAB•••••••••••••••••",
  testEventCode: "TEST48201",
  eventName: "QualifiedBooking",
  connection: [
    "Token valid",
    "Dataset reachable",
    "Last test event received 2 min ago",
    "Deduplication enabled (same event_id)",
  ],
};

export const team: TeamMember[] = [
  { id: "t1", name: "Atharva Bhargava", email: "atharva@nexxaraworks.co", role: "Owner", lastActive: "Active now", status: "Active" },
  { id: "t2", name: "Sneha Iyer", email: "sneha@nexxaraworks.co", role: "Admin", lastActive: "1 hr ago", status: "Active" },
  { id: "t3", name: "Devon Kapoor", email: "devon@nexxaraworks.co", role: "Member", lastActive: "Yesterday", status: "Active" },
  { id: "t4", name: "Meghna Rao", email: "meghna@nexxaraworks.co", role: "Member", lastActive: "Invite sent 2 days ago", status: "Invited" },
];

export const billing = {
  plan: "Growth",
  price: "Rs 1,999",
  cycle: "/month",
  leadsUsed: 847,
  leadsLimit: 2500,
  nextInvoice: "Dec 1, 2026",
  paymentMethod: "Visa ending in 4242",
  invoices: [
    { id: "in_2026_11", date: "Nov 1, 2026", amount: "Rs 1,999", status: "Paid" },
    { id: "in_2026_10", date: "Oct 1, 2026", amount: "Rs 1,999", status: "Paid" },
    { id: "in_2026_09", date: "Sep 1, 2026", amount: "Rs 1,999", status: "Paid" },
  ] as Invoice[],
};

export const clientWorkspaces: ClientWorkspace[] = [
  { id: "c1", name: "Brandlane Agency", slug: "brandlane", meta: true, calendar: true, leads: 612, qualifiedPct: 28, spend: "Rs 34,600" },
  { id: "c2", name: "FitCo", slug: "fitco", meta: true, calendar: false, leads: 231, qualifiedPct: 35, spend: "Rs 22,400" },
  { id: "c3", name: "Kapoor & Co", slug: "kapoor-and-co", meta: false, calendar: true, leads: 158, qualifiedPct: 19, spend: "Rs 18,900" },
];

export const funnelForm = {
  brand: "Brandlane Agency",
  slug: "agency-discovery",
  questions: [
    {
      id: "q_budget",
      label: "What is your monthly budget?",
      sub: "This helps us see if we are a good fit.",
      options: ["Under Rs 10,000", "Rs 10,000 - 29,999", "Rs 30,000+"],
    },
    {
      id: "q_timeline",
      label: "How soon do you want to start?",
      sub: "This helps us see if we are a good fit.",
      options: ["Within 30 days", "In 1 to 3 months", "Just exploring"],
    },
    {
      id: "q_need",
      label: "Do you need this service?",
      sub: "This helps us see if we are a good fit.",
      options: ["Yes", "No"],
    },
  ],
};

export const bookingSlots = ["09:30", "11:00", "12:30", "14:00", "15:30", "17:00"];
export const blockedDates = ["2026-11-26"];
