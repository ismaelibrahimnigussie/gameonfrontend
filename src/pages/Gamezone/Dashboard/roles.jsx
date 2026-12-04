import { useCallback, useEffect, useState } from "react";
import { KeyRound, LoaderCircle, Plus, Shield, UserRound, UserRoundX } from "lucide-react";
import GameZoneAPI from "../../../api/modules/gamezones.api";
import { getApiErrorMessage } from "../../../lib/http";

const emptyForm = { name: "", phone: "", password: "", role: "staff" };
const canManageManagers = (role) => ["owner", "game_zone", "manager"].includes(String(role || "").toLowerCase());

export default function RolesPage({ role, refreshVersion = 0 }) {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingAccountId, setUpdatingAccountId] = useState(null);
  const [editingAccountId, setEditingAccountId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await GameZoneAPI.getRoleAccounts();
      setAccounts(response?.data || []);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to load staff accounts."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    GameZoneAPI.getRoleAccounts()
      .then((response) => {
        if (mounted) setAccounts(response?.data || []);
      })
      .catch((requestError) => {
        if (mounted) setError(getApiErrorMessage(requestError, "Unable to load role accounts."));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [refreshVersion]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await GameZoneAPI.createStaffAccount({
        ...form,
        role: form.role !== "staff" && !canManageManagers(role) ? "staff" : form.role,
      });
      setForm(emptyForm);
      setNotice("Role account created.");
      await loadAccounts();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to create staff account."));
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (account) => {
    setEditingAccountId(account.account_id);
    setForm({ name: account.name || "", phone: account.phone || "", password: "", role: account.role });
    setError("");
    setNotice("");
  };

  const cancelEdit = () => {
    setEditingAccountId(null);
    setForm(emptyForm);
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await GameZoneAPI.updateRoleAccount(editingAccountId, {
        name: form.name,
        phone: form.phone,
        role: form.role,
        ...(form.password ? { password: form.password } : {}),
      });
      cancelEdit();
      setNotice("Role account updated.");
      await loadAccounts();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to update role account."));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (account) => {
    const isActive = Number(account.is_active) !== 1;
    setUpdatingAccountId(account.account_id);
    setError("");
    setNotice("");
    try {
      await GameZoneAPI.setStaffAccountActive(account.account_id, isActive);
      setAccounts((current) => current.map((item) => (
        String(item.account_id) === String(account.account_id)
          ? { ...item, is_active: isActive ? 1 : 0 }
          : item
      )));
      setNotice(isActive ? "Staff account activated." : "Staff account deactivated.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to update staff account."));
    } finally {
      setUpdatingAccountId(null);
    }
  };

  return (
    <section className="animate-fadeIn space-y-6">
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#00F0FF] font-mono">
          Team access
        </p>
        <h2 className="text-xl font-bold text-white mt-1">Gamezone roles</h2>
        <p className="text-xs text-slate-400 mt-2 max-w-2xl">
          Manage named logins for this gamezone and control the role and sign-in access for each account.
          You are signed in as {role}.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {notice}
        </div>
      )}

      <form onSubmit={editingAccountId ? handleUpdate : handleCreate} className="rounded-2xl border border-white/10 bg-[#050510] p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/20 flex items-center justify-center">
            <Plus size={17} className="text-[#00F0FF]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{editingAccountId ? "Edit role account" : "Add role account"}</h3>
            <p className="text-[11px] text-slate-500">Accounts created here belong to this gamezone.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[11px] text-slate-400">
            Name
            <input
              required
              maxLength={20}
              autoComplete="name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-[#00F0FF]/50"
              placeholder="Account holder's name"
            />
          </label>
          <label className="text-[11px] text-slate-400">
            Phone number
            <input
              required
              inputMode="numeric"
              autoComplete="tel"
              minLength={10}
              maxLength={15}
              pattern="[0-9]{10,15}"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-[#00F0FF]/50"
              placeholder="Staff phone"
            />
          </label>
          <label className="text-[11px] text-slate-400">
            Role
            <select
              required
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
              disabled={editingAccountId && !canManageManagers(role)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0b0b16] px-3 py-2.5 text-sm text-white outline-none focus:border-[#00F0FF]/50 disabled:opacity-60"
            >
              <option value="staff">Staff</option>
              {canManageManagers(role) && (
                <>
                  <option value="manager">Manager</option>
                  <option value="gamer">Gamer</option>
                </>
              )}
            </select>
          </label>
          <label className="text-[11px] text-slate-400">
            {editingAccountId ? "New password (optional)" : "Temporary password"}
            <input
              required={!editingAccountId}
              type="password"
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-[#00F0FF]/50"
              placeholder={editingAccountId ? "Leave blank to keep current" : "At least 6 characters"}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#00F0FF]/15 px-4 py-2.5 text-xs font-bold text-[#00F0FF] border border-[#00F0FF]/25 hover:bg-[#00F0FF]/20 disabled:opacity-50"
        >
          {saving ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />}
          {editingAccountId ? "Save changes" : "Create account"}
        </button>
        {editingAccountId && (
          <button
            type="button"
            onClick={cancelEdit}
            className="ml-2 mt-4 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>
        )}
      </form>

      <div className="rounded-2xl border border-white/10 bg-[#050510] overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-white/5">
          <div>
            <h3 className="text-sm font-semibold text-white">Zone accounts</h3>
            <p className="text-[11px] text-slate-500 mt-1">Only accounts belonging to this zone are shown.</p>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center text-slate-500">
            <LoaderCircle size={20} className="animate-spin" />
          </div>
        ) : accounts.length === 0 ? (
          <div className="py-12 text-center">
            <UserRound size={25} className="mx-auto text-slate-600 mb-2" />
            <p className="text-xs text-slate-400">No role accounts to display.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {accounts.map((account) => {
              const active = Number(account.is_active) === 1;
              const updating = String(updatingAccountId) === String(account.account_id);
              const isProtectedOwner = ["owner", "game_zone"].includes(String(account.role).toLowerCase());
              return (
                <div key={account.account_id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <UserRound size={16} className="text-slate-300" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{account.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{account.phone}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-slate-500">
                        <Shield size={11} /> {account.role}
                        <span className="text-slate-700">•</span>
                        {active ? "Can sign in" : "Access disabled"}
                      </p>
                    </div>
                  </div>
                  {isProtectedOwner ? (
                    <span className="text-[10px] text-slate-500">Primary owner · protected</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => beginEdit(account)}
                        disabled={updating || Boolean(editingAccountId)}
                        className="rounded-lg border border-white/10 px-3 py-2 text-[11px] font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(account)}
                        disabled={updating || Boolean(editingAccountId)}
                        className={`inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-lg border px-3 py-2 text-[11px] font-semibold disabled:opacity-50 ${
                          active
                            ? "border-rose-500/20 bg-rose-500/5 text-rose-300 hover:bg-rose-500/10"
                            : "border-emerald-500/20 bg-emerald-500/5 text-emerald-300 hover:bg-emerald-500/10"
                        }`}
                      >
                        {updating ? <LoaderCircle size={13} className="animate-spin" /> : active ? <UserRoundX size={13} /> : <KeyRound size={13} />}
                        {active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
