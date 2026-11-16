"use client";

import { useState } from "react";
import { useTeam } from "@/lib/hooks";
import { api } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

export default function TeamPage() {
  const { data, isLoading, isError, refetch } = useTeam();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Member");
  const [invited, setInvited] = useState(false);
  const [error, setError] = useState("");

  async function invite() {
    setError("");
    try {
      await api.inviteTeamMember(email, role);
      setEmail("");
      setInvited(true);
      window.setTimeout(() => setInvited(false), 2000);
    } catch {
      setError("Enter a valid email address.");
    }
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Team"
        subtitle="Who can access this workspace and what they can do."
        actions={<span className="badge badge-gray">{data?.length ?? 4} members</span>}
      />

      {/* Invite */}
      <div className="card flex flex-wrap items-end gap-3 p-5">
        <div className="min-w-[220px] flex-1">
          <label className="field-label" htmlFor="invite-email">Invite by email</label>
          <input id="invite-email" type="email" className="input" placeholder="teammate@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="invite-role">Role</label>
          <select id="invite-role" className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            <option>Admin</option>
            <option>Member</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={invite}>{invited ? "Invite sent!" : "Send invite"}</button>
        {error && <p className="w-full text-[12px] font-medium text-redtx" role="alert">{error}</p>}
      </div>

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load team members.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      {/* Members table */}
      <div className="card">
        <div className="tbl-wrap">
          <table className="tbl min-w-[760px]">
            <thead>
              <tr><th>Member</th><th>Role</th><th>Last active</th><th>Status</th></tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => <tr key={i}><td colSpan={4}><div className="skeleton h-8" /></td></tr>)
                : data?.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <p className="flex items-center gap-3 font-semibold">
                          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white" aria-hidden="true">
                            {member.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                          </span>
                          <span>{member.name}<span className="block text-[11px] font-medium text-mut3">{member.email}</span></span>
                        </p>
                      </td>
                      <td className="text-mut1">{member.role}</td>
                      <td className="text-mut2">{member.lastActive}</td>
                      <td><StatusBadge status={member.status} /></td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
