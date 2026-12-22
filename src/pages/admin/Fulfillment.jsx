import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw, Send, CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api, qs } from '../../lib/api';
import { date, money, titleCase } from '../../lib/format';
import { Notice, Spinner } from '../../components/ui';
import { AdminTitle, Pager, Panel, StatusPill, Table } from './Admin';

const PAYMENT_STATUSES = ['UNPAID', 'PENDING', 'PAID', 'REFUNDED', 'FAILED'];
const DELIVERY_FILTERS = [
  ['', 'All'],
  ['PENDING', 'Pending'],
  ['CONFIRMED', 'Confirmed'],
  ['IN_PRODUCTION', 'In Production'],
  ['SHIPPED', 'Shipped'],
  ['DELIVERED', 'Delivered'],
];

function FilterPills({ options, value, onChange }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {options.map(([v, label]) => (
        <button
          key={v || 'all'}
          type="button"
          onClick={() => onChange(v)}
          className={`border px-3.5 py-1.5 text-xs uppercase tracking-wide2 transition ${
            value === v
              ? 'border-espresso bg-espresso text-ivory'
              : 'border-espresso/15 bg-ivory text-espresso-muted hover:border-espresso/40 hover:text-espresso'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Payments management (/admin/payments) ---------------- */

export function Payments() {
  const { notify } = useApp();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const paymentStatus = params.get('paymentStatus') || '';
  const page = Number(params.get('page') || 0);

  const setParam = (k, v) => {
    const n = new URLSearchParams(params);
    v ? n.set(k, v) : n.delete(k);
    if (k !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/orders${qs({ q, paymentStatus, page, size: 20 })}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [q, paymentStatus, page]);

  const loadSummary = useCallback(() => {
    api('/api/admin/orders?page=0&size=100')
      .then((res) => setSummary(res.content || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const stats = useMemo(() => {
    const rows = summary || [];
    const sum = (pred) => rows.filter(pred).reduce((acc, o) => acc + Number(o.total || 0), 0);
    return {
      paid: sum((o) => o.paymentStatus === 'PAID'),
      paidCount: rows.filter((o) => o.paymentStatus === 'PAID').length,
      pending: sum((o) => o.paymentStatus === 'PENDING' || o.paymentStatus === 'UNPAID'),
      pendingCount: rows.filter((o) => o.paymentStatus === 'PENDING' || o.paymentStatus === 'UNPAID').length,
      failed: sum((o) => o.paymentStatus === 'FAILED'),
      failedCount: rows.filter((o) => o.paymentStatus === 'FAILED').length,
      refunded: sum((o) => o.paymentStatus === 'REFUNDED'),
      refundedCount: rows.filter((o) => o.paymentStatus === 'REFUNDED').length,
    };
  }, [summary]);

  const updatePayment = async (order, nextStatus) => {
    if (nextStatus === order.paymentStatus) return;
    setBusyId(order.id);
    try {
      const updated = await api(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        body: { paymentStatus: nextStatus },
      });
      setData((prev) => prev && {
        ...prev,
        content: prev.content.map((o) => (o.id === order.id ? updated : o)),
      });
      loadSummary();
      notify(`Payment marked ${titleCase(nextStatus)}. Customer & notification inbox emailed.`);
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const refund = async (order) => {
    if (!window.confirm(`Refund ${money(order.total)} for ${order.orderNumber} via PayPal? This cannot be undone.`)) return;
    setBusyId(order.id);
    try {
      const updated = await api(`/api/admin/orders/${order.id}/refund`, { method: 'POST' });
      setData((prev) => prev && {
        ...prev,
        content: prev.content.map((o) => (o.id === order.id ? updated : o)),
      });
      loadSummary();
      notify(`Refund issued for ${order.orderNumber}.`);
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <AdminTitle title="Payments">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Order no., name, email…"
          className="field-box !w-56 !py-2 text-sm"
        />
        <button type="button" onClick={() => { load(); loadSummary(); }} className="btn-outline !min-h-[38px] !px-3" title="Refresh">
          <RefreshCw size={14} /> Refresh
        </button>
      </AdminTitle>

      {summary && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ['Collected (Paid)', money(stats.paid), `${stats.paidCount} orders`, 'PAID'],
            ['Awaiting Payment', money(stats.pending), `${stats.pendingCount} orders`, 'UNPAID'],
            ['Failed', money(stats.failed), `${stats.failedCount} orders`, 'FAILED'],
            ['Refunded', money(stats.refunded), `${stats.refundedCount} orders`, 'REFUNDED'],
          ].map(([label, value, sub, filter]) => (
            <button
              key={label}
              type="button"
              onClick={() => setParam('paymentStatus', paymentStatus === filter ? '' : filter)}
              className={`border bg-ivory p-5 text-left transition hover:border-gold ${
                paymentStatus === filter ? 'border-espresso' : 'border-espresso/10'
              }`}
            >
              <p className="text-[10.5px] uppercase tracking-wide2 text-espresso-muted">{label}</p>
              <p className="mt-2 font-display text-3xl tabular-nums">{value}</p>
              <p className="mt-1 text-xs text-espresso-muted">{sub}</p>
            </button>
          ))}
        </div>
      )}

      <FilterPills
        value={paymentStatus}
        onChange={(v) => setParam('paymentStatus', v)}
        options={[
          ['', 'All'],
          ['PAID', 'Paid'],
          ['PENDING', 'Pending'],
          ['UNPAID', 'Unpaid'],
          ['FAILED', 'Failed'],
          ['REFUNDED', 'Refunded'],
        ]}
      />

      {error && <div className="mb-5"><Notice tone="error">{error}</Notice></div>}

      {!data && !error ? (
        <Spinner />
      ) : data && (
        <>
          <Table
            head={['Order', 'Date', 'Customer', 'Method & Ref', 'Amount', 'Payment status', 'Actions']}
            empty={data.content.length === 0 && 'No payments match this filter.'}
          >
            {data.content.map((o) => {
              const p = o.payments?.[o.payments.length - 1];
              const paypalCapture = o.payments?.find((x) => x.provider === 'paypal' && x.captureReference);
              const isBusy = busyId === o.id;
              return (
                <tr key={o.id} className="hover:bg-champagne/30">
                  <td className="px-4 py-3">
                    <Link to={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.orderNumber}</Link>
                    <p className="mt-0.5 text-[11px] text-espresso-muted">Order: {titleCase(o.status)}</p>
                  </td>
                  <td className="px-4 py-3 text-espresso-muted">{date(o.createdAt)}</td>
                  <td className="px-4 py-3">
                    {o.customerName}
                    <p className="text-xs text-espresso-muted">{o.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-medium">{titleCase(o.paymentMethod || p?.method || '—')}</span>
                    {p?.provider && <span className="block text-espresso-muted">Provider: {p.provider}</span>}
                    {p?.captureReference && <span className="block font-mono text-[11px] text-espresso-muted">Capture: {p.captureReference}</span>}
                    {!p?.captureReference && p?.reference && <span className="block font-mono text-[11px] text-espresso-muted">Ref: {p.reference}</span>}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">{money(o.total)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <select
                        value={o.paymentStatus}
                        disabled={isBusy}
                        onChange={(e) => updatePayment(o, e.target.value)}
                        className="field-box !w-auto !py-1.5 pr-8 text-xs"
                        aria-label={`Payment status for ${o.orderNumber}`}
                      >
                        {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
                      </select>
                      {isBusy && <Spinner />}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs">
                    <div className="flex items-center gap-2">
                      {o.paymentStatus !== 'PAID' && o.paymentStatus !== 'REFUNDED' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => updatePayment(o, 'PAID')}
                          className="inline-flex items-center gap-1 border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-emerald-900 hover:bg-emerald-100"
                        >
                          <CheckCircle2 size={12} /> Mark paid
                        </button>
                      )}
                      {paypalCapture && o.paymentStatus === 'PAID' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => refund(o)}
                          className="inline-flex items-center gap-1 border border-red-900/30 bg-red-50 px-2.5 py-1 text-red-900 hover:bg-red-100"
                        >
                          <RotateCcw size={12} /> Refund
                        </button>
                      )}
                      <Link to={`/admin/orders/${o.id}`} className="underline">Details</Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
          <Pager page={data.page} totalPages={data.totalPages} onPage={(p) => setParam('page', p || '')} />
        </>
      )}
      <p className="mt-4 text-xs text-espresso-muted">
        Changing a payment status sends an update email to both the customer and the configured notification inbox.
        To return funds for PayPal orders, use the Refund button.
      </p>
    </>
  );
}

/* ---------------- Delivery & fulfilment (/admin/delivery) ---------------- */

export function Delivery() {
  const { notify } = useApp();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const status = params.get('status') || '';
  const page = Number(params.get('page') || 0);

  const setParam = (k, v) => {
    const n = new URLSearchParams(params);
    v ? n.set(k, v) : n.delete(k);
    if (k !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/orders${qs({ q, status, page, size: 20 })}`)
      .then((res) => {
        setData(res);
        const init = {};
        (res.content || []).forEach((o) => {
          init[o.id] = { carrier: o.carrier || '', trackingNumber: o.trackingNumber || '' };
        });
        setDrafts(init);
      })
      .catch((e) => setError(e.message));
  }, [q, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const setDraft = (id, key, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || { carrier: '', trackingNumber: '' }), [key]: value },
    }));
  };

  const patchOrder = async (order, patch, message) => {
    setBusyId(order.id);
    try {
      const updated = await api(`/api/admin/orders/${order.id}`, { method: 'PATCH', body: patch });
      setData((prev) => prev && {
        ...prev,
        content: prev.content.map((o) => (o.id === order.id ? updated : o)),
      });
      setDrafts((prev) => ({
        ...prev,
        [order.id]: { carrier: updated.carrier || '', trackingNumber: updated.trackingNumber || '' },
      }));
      notify(message || `Updated ${order.orderNumber}.`);
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const saveTracking = (o, nextStatus) => {
    const d = drafts[o.id] || { carrier: '', trackingNumber: '' };
    const patch = {
      carrier: d.carrier,
      trackingNumber: d.trackingNumber,
      ...(nextStatus ? { status: nextStatus } : {}),
    };
    const msg = nextStatus
      ? `${o.orderNumber} marked ${titleCase(nextStatus)}. Customer & notification inbox emailed.`
      : `Tracking saved for ${o.orderNumber}.`;
    patchOrder(o, patch, msg);
  };

  return (
    <>
      <AdminTitle title="Delivery & fulfilment">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Order no., name, email…"
          className="field-box !w-56 !py-2 text-sm"
        />
        <button type="button" onClick={load} className="btn-outline !min-h-[38px] !px-3" title="Refresh">
          <RefreshCw size={14} /> Refresh
        </button>
      </AdminTitle>

      <FilterPills value={status} onChange={(v) => setParam('status', v)} options={DELIVERY_FILTERS} />

      {error && <div className="mb-5"><Notice tone="error">{error}</Notice></div>}

      {!data && !error ? (
        <Spinner />
      ) : data && (
        <>
          <Panel title={`Fulfilment queue (${data.totalElements})`}>
            <Table
              head={['Order', 'Destination', 'Status & Payment', 'Carrier', 'Tracking number', 'Actions']}
              empty={data.content.length === 0 && 'No orders in this delivery stage.'}
            >
              {data.content.map((o) => {
                const a = o.shippingAddress || {};
                const d = drafts[o.id] || { carrier: '', trackingNumber: '' };
                const isBusy = busyId === o.id;
                const dirty = d.carrier !== (o.carrier || '') || d.trackingNumber !== (o.trackingNumber || '');
                return (
                  <tr key={o.id} className="hover:bg-champagne/30">
                    <td className="px-4 py-3">
                      <Link to={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.orderNumber}</Link>
                      <p className="text-xs text-espresso-muted">{o.customerName} · {date(o.createdAt)}</p>
                      <p className="text-[11px] uppercase tracking-wide text-gold-deep">{titleCase(o.shippingMethod)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed">
                      {a.fullName && <span className="block font-medium">{a.fullName}</span>}
                      <span>{[a.city, a.postalCode].filter(Boolean).join(' ')}</span>
                      {a.country && <span className="block text-espresso-muted">{a.country}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <StatusPill value={o.status} />
                        <StatusPill value={o.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        value={d.carrier}
                        disabled={isBusy || o.status === 'CANCELLED'}
                        onChange={(e) => setDraft(o.id, 'carrier', e.target.value)}
                        placeholder="e.g. Royal Mail"
                        className="field-box !w-36 !py-1.5 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        value={d.trackingNumber}
                        disabled={isBusy || o.status === 'CANCELLED'}
                        onChange={(e) => setDraft(o.id, 'trackingNumber', e.target.value)}
                        placeholder="Tracking ref"
                        className="field-box !w-40 !py-1.5 font-mono text-xs"
                      />
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {dirty && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => saveTracking(o)}
                            className="border border-espresso/20 bg-ivory px-2.5 py-1 hover:border-espresso"
                          >
                            Save
                          </button>
                        )}
                        {o.status !== 'SHIPPED' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => saveTracking(o, 'SHIPPED')}
                            className="inline-flex items-center gap-1 border border-indigo-700/30 bg-indigo-50 px-2.5 py-1 text-indigo-900 hover:bg-indigo-100"
                          >
                            <Send size={12} /> Ship
                          </button>
                        )}
                        {o.status === 'SHIPPED' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => saveTracking(o, 'DELIVERED')}
                            className="inline-flex items-center gap-1 border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-emerald-900 hover:bg-emerald-100"
                          >
                            <CheckCircle2 size={12} /> Delivered
                          </button>
                        )}
                        {isBusy && <Spinner />}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </Table>
          </Panel>
          <Pager page={data.page} totalPages={data.totalPages} onPage={(p) => setParam('page', p || '')} />
        </>
      )}
    </>
  );
}

/* ---------------- Email logs & resend (/admin/emails) ---------------- */

const EMAIL_FILTERS = [
  ['', 'All'],
  ['SENT', 'Sent'],
  ['FAILED', 'Failed'],
  ['LOGGED_DEV', 'Logged (No SMTP)'],
];

export function EmailLogs() {
  const { notify } = useApp();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const status = params.get('status') || '';
  const page = Number(params.get('page') || 0);

  const setParam = (k, v) => {
    const n = new URLSearchParams(params);
    v ? n.set(k, v) : n.delete(k);
    if (k !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };

  const load = useCallback(() => {
    setError('');
    api(`/api/admin/emails${qs({ q, status, page, size: 20 })}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [q, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const resend = async (entry) => {
    setBusyId(entry.id);
    try {
      const updated = await api(`/api/admin/emails/${entry.id}/resend`, { method: 'POST' });
      setData((prev) => prev && {
        ...prev,
        content: prev.content.map((e) => (e.id === entry.id ? updated : e)),
      });
      notify(updated.status === 'SENT'
        ? `Email resent to ${updated.recipient}.`
        : `Retry logged as ${updated.status}${updated.errorMessage ? `: ${updated.errorMessage}` : ''}`);
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <AdminTitle title="Email logs">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Recipient or subject…"
          className="field-box !w-56 !py-2 text-sm"
        />
        <button type="button" onClick={load} className="btn-outline !min-h-[38px] !px-3" title="Refresh">
          <RefreshCw size={14} /> Refresh
        </button>
      </AdminTitle>

      <FilterPills value={status} onChange={(v) => setParam('status', v)} options={EMAIL_FILTERS} />

      {error && <div className="mb-5"><Notice tone="error">{error}</Notice></div>}

      {!data && !error ? (
        <Spinner />
      ) : data && (
        <>
          <Panel title={`Notification history (${data.totalElements})`}>
            <Table
              head={['Time', 'Recipient', 'Subject', 'Status', 'Attempts', 'Actions']}
              empty={data.content.length === 0 && 'No email records match.'}
            >
              {data.content.map((e) => (
                <tr key={e.id} className="hover:bg-champagne/30">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-espresso-muted">{date(e.createdAt)}</td>
                  <td className="px-4 py-3 text-xs font-medium">{e.recipient}</td>
                  <td className="px-4 py-3 text-xs">
                    <button type="button" onClick={() => setExpanded(expanded === e.id ? null : e.id)} className="text-left hover:underline">
                      {e.subject}
                    </button>
                    {e.errorMessage && <p className="mt-1 text-[11px] text-red-900">{e.errorMessage}</p>}
                    {expanded === e.id && (
                      <pre className="mt-2 whitespace-pre-wrap border border-espresso/10 bg-linen/60 p-3 font-mono text-[11px] text-espresso">{e.body || '—'}</pre>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill value={e.status === 'LOGGED_DEV' ? 'PENDING' : e.status} />
                    {e.status === 'LOGGED_DEV' && <span className="mt-1 block text-[10px] text-espresso-muted">Logged (no SMTP)</span>}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums">{e.attempts}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs">
                    {!e.redacted ? (
                      <button
                        type="button"
                        disabled={busyId === e.id}
                        onClick={() => resend(e)}
                        className="border border-espresso/20 bg-ivory px-2.5 py-1 hover:border-espresso"
                      >
                        {busyId === e.id ? 'Sending…' : 'Resend'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-espresso-muted">Protected link</span>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          </Panel>
          <Pager page={data.page} totalPages={data.totalPages} onPage={(p) => setParam('page', p || '')} />
        </>
      )}
      <p className="mt-4 text-xs text-espresso-muted">
        Security emails containing password-reset or verification tokens are redacted and cannot be replayed from the log.
        Retrying order or payment emails never creates duplicate orders or charges.
      </p>
    </>
  );
}

