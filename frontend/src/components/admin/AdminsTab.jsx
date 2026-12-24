import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  KeyRound,
  Loader2,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { apiFetch } from '../../utils/api';
import { formatISTDateTime } from '../../utils/whatsapp';
import { useToast } from '../../context/ToastContext';

export default function AdminsTab({ currentAdmin, onUnauthorized }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/admin/users');
      setAdmins(data.admins || []);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to load admin accounts', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast, onUnauthorized]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (newUsername.trim().length < 3) {
      setCreateError('Username must be at least 3 characters.');
      return;
    }
    if (newPassword.length < 8) {
      setCreateError('Password must be at least 8 characters.');
      return;
    }

    setCreating(true);
    try {
      const data = await apiFetch('/api/admin/users', {
        method: 'POST',
        body: { username: newUsername.trim().toLowerCase(), password: newPassword },
      });
      setAdmins((prev) => [...prev, data.admin]);
      setNewUsername('');
      setNewPassword('');
      addToast(`Created admin account "${data.admin.username}"`);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      setCreateError(err.message || 'Could not create admin account.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (account) => {
    if (account.id === currentAdmin.id) return;
    setBusyId(account.id);
    try {
      const data = await apiFetch(`/api/admin/users/${account.id}/status`, {
        method: 'PATCH',
        body: { is_active: !account.is_active },
      });
      setAdmins((prev) =>
        prev.map((a) => (a.id === account.id ? data.admin : a))
      );
      addToast(
        `${account.username} ${data.admin.is_active ? 'enabled' : 'disabled'}`,
        'info'
      );
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to update status', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget || resetPassword.length < 8) {
      addToast('New password must be at least 8 characters.', 'error');
      return;
    }
    setResetting(true);
    try {
      await apiFetch(`/api/admin/users/${resetTarget.id}/password`, {
        method: 'PATCH',
        body: { password: resetPassword },
      });
      addToast(`Password updated for "${resetTarget.username}"`);
      setResetTarget(null);
      setResetPassword('');
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to reset password', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!deleteTarget || deleteTarget.id === currentAdmin.id) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/users/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      setAdmins((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      addToast(`Removed admin "${deleteTarget.username}"`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to delete admin', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Create Admin Form */}
      <div className="border border-steel/25 bg-charcoal p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <UserPlus size={17} className="text-bone" />
          <h2 className="font-heading text-xl uppercase tracking-wider text-bone">
            Add Standard Admin
          </h2>
        </div>

        <form onSubmit={handleCreateAdmin} className="space-y-4">
          {createError && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-red-400/50 bg-[#9B0000]/20 p-3 text-xs text-red-200"
            >
              <AlertCircle size={14} className="mt-0.5 shrink-0 text-red-400" />
              <span>{createError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="new-admin-username"
                className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
              >
                Username *
              </label>
              <input
                id="new-admin-username"
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="e.g. store_manager"
                className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone placeholder:text-steel/40 focus:border-bone focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-admin-password"
                className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
              >
                Temporary Password (min 8 chars) *
              </label>
              <input
                id="new-admin-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Strong password"
                className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone placeholder:text-steel/40 focus:border-bone focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <Button
                type="submit"
                variant="chrome"
                disabled={creating}
                className="w-full"
              >
                {creating ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Creating...
                  </>
                ) : (
                  'Create Admin'
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Admin Accounts List */}
      {loading ? (
        <div className="flex items-center justify-center border border-steel/20 bg-charcoal py-14">
          <Loader2 size={22} className="animate-spin text-steel" />
        </div>
      ) : (
        <div className="overflow-x-auto border border-steel/20 bg-charcoal">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-steel/25 bg-ink text-[11px] uppercase tracking-widest text-steel">
                <th className="p-3.5">Username</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Created</th>
                <th className="p-3.5 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel/15">
              {admins.map((account) => {
                const isSelf = account.id === currentAdmin.id;
                return (
                  <tr key={account.id} className="hover:bg-ink/60">
                    <td className="p-3.5 font-semibold text-bone">
                      {account.username}
                      {isSelf && (
                        <span className="ml-2 border border-steel/40 bg-ink px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-steel">
                          You
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${
                          account.role === 'super_admin'
                            ? 'border-bone/60 bg-chrome text-ink'
                            : 'border-steel/35 bg-ink text-steel'
                        }`}
                      >
                        {account.role === 'super_admin' && <ShieldCheck size={11} />}
                        {account.role}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        disabled={isSelf || busyId === account.id}
                        onClick={() => handleToggleStatus(account)}
                        title={isSelf ? 'You cannot disable your own account' : 'Toggle active status'}
                        className={`inline-flex min-h-[36px] items-center gap-2 border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                          account.is_active
                            ? 'border-bone/50 bg-ink text-bone'
                            : 'border-red-400/40 bg-[#9B0000]/20 text-red-300'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            account.is_active ? 'bg-bone' : 'bg-red-400'
                          }`}
                        />
                        {account.is_active ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="p-3.5 text-steel/80 whitespace-nowrap">
                      {formatISTDateTime(account.created_at)}
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(account);
                            setResetPassword('');
                          }}
                          className="inline-flex h-10 items-center gap-1.5 border border-steel/35 bg-ink px-3 text-[11px] uppercase tracking-wider text-bone hover:border-bone"
                        >
                          <KeyRound size={13} /> Reset Password
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          title={isSelf ? 'You cannot delete your own account' : 'Remove admin'}
                          onClick={() => setDeleteTarget(account)}
                          className="inline-flex h-10 w-10 items-center justify-center border border-red-400/40 bg-ink text-red-400 hover:bg-[#9B0000] hover:text-bone disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Reset Password Modal */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={`Reset Password — ${resetTarget?.username || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label
              htmlFor="reset-admin-pw"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              New Password (min 8 chars)
            </label>
            <input
              id="reset-admin-pw"
              type="password"
              required
              minLength={8}
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setResetTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="chrome" disabled={resetting}>
              {resetting ? 'Updating...' : 'Save New Password'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Admin Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Admin Account"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-steel">
              Permanently remove admin account{' '}
              <strong className="text-bone">{deleteTarget.username}</strong>? They will
              immediately lose all dashboard access.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={deleting}
                onClick={handleDeleteAdmin}
              >
                {deleting ? 'Removing...' : 'Remove Account'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
