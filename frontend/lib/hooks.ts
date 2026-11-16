"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type LeadFilter } from "./api";

export function useOverview() {
  return useQuery({ queryKey: ["overview"], queryFn: () => api.getOverview() });
}

export function useForms() {
  return useQuery({ queryKey: ["forms"], queryFn: () => api.listForms() });
}

export function useForm(id: string) {
  return useQuery({ queryKey: ["form", id], queryFn: () => api.getForm(id) });
}

export function useTestRules(id: string) {
  return useMutation({
    mutationFn: (sample: { budget: string; timeline: string; need: string }) =>
      api.testRules(id, sample),
  });
}

export function useSaveForm(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Record<string, unknown>) => api.saveForm(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["form", id] }),
  });
}

export function useEventTypes() {
  return useQuery({ queryKey: ["event-types"], queryFn: () => api.listEventTypes() });
}

export function useAvailability() {
  return useQuery({ queryKey: ["availability"], queryFn: () => api.getAvailability() });
}

export function useBookings() {
  return useQuery({ queryKey: ["bookings"], queryFn: () => api.listBookings() });
}

export function useLeads(filter?: LeadFilter) {
  return useQuery({
    queryKey: ["leads", filter?.query ?? "", filter?.status ?? "All", filter?.form ?? "All", filter?.campaign ?? "All"],
    queryFn: () => api.listLeads(filter),
  });
}

export function useLead(id: string) {
  return useQuery({ queryKey: ["lead", id], queryFn: () => api.getLead(id) });
}

export function useAnalytics() {
  return useQuery({ queryKey: ["analytics"], queryFn: () => api.getAnalytics() });
}

export function useConversionEvents() {
  return useQuery({ queryKey: ["conversion-events"], queryFn: () => api.listConversionEvents() });
}

export function useResendConversionEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.resendConversionEvent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["conversion-events"] }),
  });
}

export function useIntegrations() {
  return useQuery({ queryKey: ["integrations"], queryFn: () => api.getIntegrations() });
}

export function useMetaIntegration() {
  return useQuery({ queryKey: ["meta-integration"], queryFn: () => api.getMetaIntegration() });
}

export function useTeam() {
  return useQuery({ queryKey: ["team"], queryFn: () => api.listTeam() });
}

export function useBilling() {
  return useQuery({ queryKey: ["billing"], queryFn: () => api.getBilling() });
}

export function useClients() {
  return useQuery({ queryKey: ["clients"], queryFn: () => api.listClients() });
}
