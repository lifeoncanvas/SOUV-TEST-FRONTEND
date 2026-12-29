import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldOff, UserPlus, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api, qs } from '../../lib/api';
import { date } from '../../lib/format';
import { Notice, Spinner } from '../../components/ui';
import { AdminTitle, Pager, Panel, Table } from './Admin';

export default function Admins() {
  const { user, notify } = useApp();
  const [admins, setAdmins] = useState(null);
  const [email, setEmail] = useState('');
  const [granting, setGranting] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [users, setUsers] = useState(null);

  const loadAdmins = useCallback(() => {
    setError('');
    api('/api/admin/admins')
      .then(setAdmins)
      .catch((e) => setError(e.message));
  }, []);

  const loadUsers = useCallback(() => {
    api(`/api/admin/customers${qs({ q, page, size: 10 })}`)
      .then(setUsers)
      .catch(() => {});
  }, [q, page]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const grantByEmail = async (e) => {
    e.preventDefault();
    const target = email.trim();
    if (!target) return;
    setGranting(true);
    setError('');
    try {
      const updated = await api('/api/admin/admins', { method: 'POST', body: { email: target } });
      setEmail('');
      loadAdmins();
      loadUsers();
      notify(`${updated.email} is now an administrator.`);
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setGranting(false);
    }
  };

  const setAdminRole = async (account, makeAdmin) => {
    if (!makeAdmin) {
      if (!window.confirm(`Remove administrator access from ${account.email}? Their active sessions will be signed out.`)) {
        return;
      }
    }
    setBusyId(account.id);
    setError('');
    try {
      await api(`/api/admin/customers/${account.id}/admin`, {
        method: 'PATCH',
        body: { admin: makeAdmin },
      });
      loadAdmins();
      loadUsers();
      notify(makeAdmin ? `${account.email} is now an administrator.` : `Administrator access removed from ${account.email}.`);
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <AdminTitle title="Admin Access">
        <button
          type="button"
          onClick={() => { loadAdmins(); loadUsers(); }}
          className="btn-outline !min-h-[38px] !px-3"
          title="Refresh"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </AdminTitle>

      <div className="mb-6">
        <Notice tone="info">
          Only administrators signed in to this portal can grant or revoke admin access. New administrators must
          first register a normal account on the storefront using their email address.
        </Notice>
      </div>

      {error && <div className="mb-6"><Notice tone="error">{error}</Notice></div>}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="mb-3 text-[11px] font-medium uppercase tracking-wide2 text-espresso-muted">
            Current administrators {admins ? `(${admins.length})` : ''}
          </h2>
          {!admins ? (
            <Spinner />
          ) : (
            <Table
              head={['Name', 'Email', 'Status', 'Joined', 'Actions']}
              empty={admins.length === 0 && 'No administrators found.'}
            >
              {admins.map((a) => {
                const isSelf = user?.id === a.id;
                const isOnly = admins.length <= 1;
                const busy = busyId === a.id;
                return (
                  <tr key={a.id} className="hover:bg-champagne/30">
                    <td className="px-4 py-3">
                      <Link to={`/admin/customers/${a.id}`} className="font-medium hover:underline">
                        {a.firstName} {a.lastName}
                      </Link>
                      {isSelf && (
                        <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide2 text-espresso">
                          You
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{a.email}</td>
                    <td className="px-4 py-3">
                      {a.enabled ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-800">
                          <ShieldCheck size={13} /> Active admin
                        </span>
                      ) : (
                        <span className="text-xs text-red-800">Disabled</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-espresso-muted">{date(a.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={isSelf || isOnly || busy}
                        onClick={() => setAdminRole(a, false)}
                        title={
                          isSelf
                            ? 'You cannot remove your own admin access.'
                            : isOnly
                              ? 'At least one administrator must remain.'
                              : 'Remove administrator access'
                        }
                        className="inline-flex items-center gap-1.5 border border-red-800/25 px-2.5 py-1 text-xs text-red-900 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ShieldOff size={12} /> {busy ? 'Saving…' : 'Remove admin'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </Table>
          )}
        </div>

        <Panel title="Make a user admin">
          <form onSubmit={grantByEmail} className="space-y-4 p-5">
            <p className="text-sm text-espresso-muted">
              Enter the email address of an existing registered customer account to grant full admin portal access.
            </p>
            <div>
              <label htmlFor="admin-email" className="label">Account email</label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="field-box mt-1.5"
              />
            </div>
            <button type="submit" disabled={granting || !email.trim()} className="btn-dark w-full !min-h-[42px]">
              <UserPlus size={15} /> {granting ? 'Granting access…' : 'Make admin'}
            </button>
          </form>
        </Panel>
      </div>

      <div className="mt-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[11px] font-medium uppercase tracking-wide2 text-espresso-muted">
            Manage registered users
          </h2>
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(0); }}
            placeholder="Search by name or email…"
            className="field-box !w-64 !py-2 text-sm"
          />
        </div>
        {!users ? (
          <Spinner />
        ) : (
          <>
            <Table
              head={['Name', 'Email', 'Role', 'Status', 'Actions']}
              empty={users.content.length === 0 && 'No matching accounts.'}
            >
              {users.content.map((c) => {
                const isSelf = user?.id === c.id;
                const busy = busyId === c.id;
                return (
                  <tr key={c.id} className="hover:bg-champagne/30">
                    <td className="px-4 py-3">
                      <Link to={`/admin/customers/${c.id}`} className="font-medium hover:underline">
                        {c.firstName} {c.lastName}
                      </Link>
                      {isSelf && (
                        <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide2 text-espresso">
                          You
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{c.email}</td>
                    <td className="px-4 py-3">
                      {c.admin ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-900">
                          <ShieldCheck size={12} /> Admin
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-700">
                          Customer
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {c.enabled ? 'Active' : <span className="text-red-800">Disabled</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.admin ? (
                        <button
                          type="button"
                          disabled={isSelf || busy || (admins && admins.length <= 1)}
                          onClick={() => setAdminRole(c, false)}
                          className="inline-flex items-center gap-1.5 border border-red-800/25 px-2.5 py-1 text-xs text-red-900 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ShieldOff size={12} /> {busy ? 'Saving…' : 'Remove admin'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!c.enabled || busy}
                          onClick={() => setAdminRole(c, true)}
                          className="inline-flex items-center gap-1.5 border border-espresso/25 bg-ivory px-2.5 py-1 text-xs text-espresso transition hover:bg-espresso hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ShieldCheck size={12} /> {busy ? 'Saving…' : 'Make admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </Table>
            <Pager page={users.page} totalPages={users.totalPages} onPage={setPage} />
          </>
        )}
      </div>
    </>
  );
}
