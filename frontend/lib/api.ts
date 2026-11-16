import {
  analytics, availability as mockAvailability, bookingRules, bookings, billing,
  clientWorkspaces, conversionEvents, dateOverrides, eventTypes, formDetail,
  forms, leads, leadDetail, metaIntegration, overviewStats, recentLeads,
  setupChecklist, team, user, weeklyQualifiedBookings, funnelForm, bookingSlots, blockedDates,
  type Lead, type FormSummary, type EventType, type AvailabilityRow, type Booking,
  type ConversionEvent, type ClientWorkspace, type TeamMember, type Invoice,
} from "./mock";

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function parseBudget(raw: string): number {
  const s = raw.toLowerCase();
  const nums = (s.match(/[\d,]+/g) ?? []).map((n) => Number(n.replace(/,/g, "")));
  if (s.includes("under") || s.includes("below")) return (nums[0] ?? 0) - 1;
  if (nums.length >= 2) return Math.round((nums[0] + nums[1]) / 2);
  return nums[0] ?? 0;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export const api = {
  // ---- Auth (mocked) ----
  async login(email: string, password: string) {
    await delay(650);
    if (!email.trim() || password.length < 6) {
      throw new ApiError("Enter a valid email and a password of at least 6 characters.", 400);
    }
    return { ok: true as const, user: { ...user, email } };
  },

  async register(input: { fullName: string; workspace: string; email: string; password: string }) {
    await delay(650);
    if (!input.fullName.trim() || !input.workspace.trim()) {
      throw new ApiError("Full name and workspace are required.", 400);
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)) {
      throw new ApiError("Enter a valid work email.", 400);
    }
    if (input.password.length < 8) {
      throw new ApiError("Password must be at least 8 characters.", 400);
    }
    return { ok: true as const };
  },

  async requestPasswordReset(email: string) {
    await delay(600);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new ApiError("Enter a valid email.", 400);
    }
    return { ok: true as const };
  },

  // ---- Dashboard ----
  async getOverview() {
    await delay(400);
    return {
      user,
      stats: overviewStats,
      weekly: weeklyQualifiedBookings,
      checklist: setupChecklist,
      recentLeads,
    };
  },

  // ---- Forms ----
  async listForms() {
    await delay(400);
    return forms as FormSummary[];
  },

  async getForm(_id: string) {
    await delay(400);
    return { ...formDetail };
  },

  async saveForm(_id: string, patch: Record<string, unknown>) {
    await delay(250);
    return { ok: true as const, savedAt: new Date().toISOString(), ...patch };
  },

  async testRules(
    _id: string,
    sample: { budget: string; timeline: string; need: string },
  ) {
    await delay(500);
    // Mocked server-side rule evaluation. The browser never decides this.
    const budget = parseBudget(sample.budget);
    const timeline = sample.timeline.toLowerCase();
    const need = sample.need.trim().toLowerCase();
    const within30 = timeline.includes("within") || timeline.includes("30");
    const yes = need === "yes";

    if (budget >= 30000 && within30 && yes) {
      return { outcome: "qualified" as const, message: "Matched Rule 1 (priority 1)" };
    }
    if (budget >= 10000 && budget <= 29999) {
      return { outcome: "review" as const, message: "Matched Rule 2 (priority 2)" };
    }
    return { outcome: "disqualified" as const, message: "No rule matched. Default outcome applied." };
  },

  async duplicateForm(id: string) {
    await delay(300);
    return { ok: true as const, id };
  },

  // ---- Event types ----
  async listEventTypes() {
    await delay(400);
    return eventTypes as EventType[];
  },

  async getEventType(id: string) {
    await delay(400);
    return { ...eventTypes.find((e) => e.id === id) ?? eventTypes[0] };
  },

  async saveEventType(id: string, patch: Record<string, unknown>) {
    await delay(300);
    return { ok: true as const, id, ...patch };
  },

  // ---- Availability ----
  async getAvailability() {
    await delay(400);
    return { rows: mockAvailability as AvailabilityRow[], rules: bookingRules, overrides: dateOverrides };
  },

  async saveAvailability(patch: Record<string, unknown>) {
    await delay(400);
    return { ok: true as const, ...patch };
  },

  // ---- Bookings ----
  async listBookings() {
    await delay(400);
    return bookings as Booking[];
  },

  // ---- Leads ----
  async listLeads(filter?: { query?: string; status?: string; form?: string; campaign?: string }) {
    await delay(400);
    let out = [...leads];
    const q = filter?.query?.trim().toLowerCase();
    if (q) out = out.filter((l) => l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q));
    if (filter?.status && filter.status !== "All") out = out.filter((l) => l.status === filter.status);
    if (filter?.form && filter.form !== "All") out = out.filter((l) => l.form === filter.form);
    if (filter?.campaign && filter.campaign !== "All") out = out.filter((l) => l.campaign === filter.campaign);
    return out;
  },

  async getLead(_id: string) {
    await delay(400);
    return { ...leadDetail };
  },

  // ---- Analytics ----
  async getAnalytics() {
    await delay(400);
    return { ...analytics };
  },

  // ---- Tracking / conversion events ----
  async listConversionEvents() {
    await delay(400);
    return conversionEvents as ConversionEvent[];
  },

  async resendConversionEvent(id: string) {
    await delay(500);
    return { ok: true as const, id };
  },

  // ---- Integrations ----
  async getIntegrations() {
    await delay(350);
    return integrationsStatus();
  },

  async getMetaIntegration() {
    await delay(350);
    return { ...metaIntegration };
  },

  async saveMetaIntegration(patch: Record<string, unknown>) {
    await delay(450);
    return { ok: true as const, ...patch };
  },

  async sendMetaTestEvent() {
    await delay(700);
    return { ok: true as const, received: true };
  },

  // ---- Team ----
  async listTeam() {
    await delay(400);
    return team as TeamMember[];
  },

  async inviteTeamMember(email: string, role: string) {
    await delay(450);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new ApiError("Enter a valid email.", 400);
    return { ok: true as const, email, role };
  },

  // ---- Billing ----
  async getBilling() {
    await delay(400);
    return { ...billing, invoices: billing.invoices as Invoice[] };
  },

  // ---- Agency ----
  async listClients() {
    await delay(400);
    return clientWorkspaces as ClientWorkspace[];
  },

  // ---- Public funnel ----
  async getPublicForm(_slug: string) {
    await delay(300);
    return { ...funnelForm };
  },

  async submitForm(
    _slug: string,
    answers: Record<string, string>,
    tracking: Record<string, string>,
  ) {
    await delay(700);
    // Server-side decision. The browser only renders next_step.
    const budget = parseBudget(answers.q_budget ?? "");
    const timeline = (answers.q_timeline ?? "").toLowerCase();
    const need = (answers.q_need ?? "").toLowerCase();
    const within30 = timeline.includes("within");
    let next_step: "show_calendar" | "show_not_a_fit" | "show_review_message" = "show_not_a_fit";
    if (budget >= 30000 && within30 && need === "yes") next_step = "show_calendar";
    else if (budget >= 10000 && budget <= 29999) next_step = "show_review_message";
    return {
      ok: true as const,
      next_step,
      lead_id: "lead_mock_8f2c91",
      tracking_received: Object.keys(tracking).length,
    };
  },

  async getBookingPage(_slug: string) {
    await delay(300);
    return {
      brand: funnelForm.brand,
      meeting: "Discovery call",
      durationMin: 30,
      location: "Google Meet",
      with: "Atharva, Brandlane Agency",
      timezone: "India Standard Time",
      month: "November 2026",
      slots: bookingSlots,
      blockedDates,
    };
  },

  async createBooking(_slug: string, input: { date: string; time: string; email: string }) {
    await delay(600);
    if (!input.date || !input.time) throw new ApiError("Pick a date and time.", 400);
    return {
      ok: true as const,
      id: "8f2c91" as string,
      event_id: "cfa_8f2c91",
      confirmed: true,
      qualified: true,
      pixel_status: "pending" as "pending" | "fired",
      email: input.email,
      meeting: "Discovery call, 30 min",
      when: "Wed 18 Nov, 12:30 PM IST",
      location: "Google Meet",
    };
  },

  async getPublicBooking(_id: string) {
    await delay(300);
    return {
      id: "8f2c91",
      status: "confirmed" as const,
      qualified: true,
      pixel_status: (typeof sessionStorage !== "undefined" && sessionStorage.getItem("cfa_pixel_fired_8f2c91") === "1") ? "fired" as const : "pending" as const,
      event_id: "cfa_8f2c91",
      email: "riya@brandlane.in",
      meeting: "Discovery call, 30 min",
      when: "Wed 18 Nov, 12:30 PM IST",
      location: "Google Meet",
      lead_name: "Riya Sharma",
    };
  },

  async markPixelFired(id: string, _eventId: string) {
    await delay(150);
    if (typeof sessionStorage !== "undefined") sessionStorage.setItem(`cfa_pixel_fired_${id}`, "1");
    return { ok: true as const };
  },

  async cancelPublicBooking(id: string) {
    await delay(400);
    return { ok: true as const, id, status: "cancelled" as const };
  },
};

function integrationsStatus() {
  return [
    { id: "meta", name: "Meta Pixel + Conversions API", status: "Verified" as const },
    { id: "google-calendar", name: "Google Calendar", status: "Connected" as const },
    { id: "webhooks", name: "Webhooks", status: "Coming soon" as const },
    { id: "slack", name: "Slack alerts", status: "Coming soon" as const },
  ];
}

export type LeadFilter = { query?: string; status?: string; form?: string; campaign?: string };

// Standalone export so list pages can call the same filter logic in tests/SSR
export async function listLeadsFiltered(filter: LeadFilter | undefined, data: Lead[]): Promise<Lead[]> {
  let out = [...data];
  const q = filter?.query?.trim().toLowerCase();
  if (q) out = out.filter((l) => l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q));
  if (filter?.status && filter.status !== "All") out = out.filter((l) => l.status === filter.status);
  if (filter?.form && filter.form !== "All") out = out.filter((l) => l.form === filter.form);
  if (filter?.campaign && filter.campaign !== "All") out = out.filter((l) => l.campaign === filter.campaign);
  return out;
}
