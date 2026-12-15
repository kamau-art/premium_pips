"use client";

import { useCallback, useState } from "react";

type Order = {
  ref: string;
  status: string;
  coin: string;
  network: string;
  amountText: string;
  priceGbp: number;
  paymentReference: string;
  txid: string | null;
  delivery: string | null;
  contact: string | null;
  platform: string | null;
  accountNumber: string | null;
  server: string | null;
  broker: string | null;
};

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [issuedKey, setIssuedKey] = useState("");
  const [working, setWorking] = useState(false);

  const headers = useCallback(() => ({ authorization: `Bearer ${token}`, "content-type": "application/json" }), [token]);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setError("");
    try {
      const response = await fetch("/api/admin/orders", { headers: headers(), cache: "no-store" });
      if (!response.ok) throw new Error();
      const payload = (await response.json()) as { orders: Order[] };
      setOrders(payload.orders);
    } catch { setError("Unable to load orders"); }
  }, [headers, token]);

  async function orderAction(ref: string, action: string) {
    setWorking(true); setError("");
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(ref)}`, { method: "POST", headers: headers(), body: JSON.stringify({ action }) });
      if (!response.ok) throw new Error();
      await loadOrders();
    } catch { setError("Order action failed"); } finally { setWorking(false); }
  }

  async function keyAction(orderRef: string, action: "issue" | "reissue") {
    setWorking(true); setError(""); setIssuedKey("");
    try {
      const response = await fetch("/api/admin/keys", { method: "POST", headers: headers(), body: JSON.stringify({ action, orderRef }) });
      const payload = (await response.json()) as { key?: string };
      if (!response.ok || !payload.key) throw new Error();
      setIssuedKey(payload.key);
      await loadOrders();
    } catch { setError("Key action failed"); } finally { setWorking(false); }
  }

  async function revokeOrder(orderRef: string) {
    setWorking(true); setError("");
    try {
      const response = await fetch("/api/admin/keys", { method: "POST", headers: headers(), body: JSON.stringify({ action: "revoke_order", orderRef }) });
      if (!response.ok) throw new Error();
      await loadOrders();
    } catch { setError("Revoke failed"); } finally { setWorking(false); }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <span className="section-kicker">Protected admin</span>
      <h1 className="mt-3 font-serif text-4xl">Payment verification + key operations</h1>
      <label htmlFor="admin-token" className="mt-8 block text-sm font-bold">Admin token</label>
      <input id="admin-token" type="password" value={token} onChange={(event) => setToken(event.target.value)} className="mt-2 w-full max-w-xl rounded-xl border border-[var(--border-strong)] bg-[var(--surface-base)] px-4 py-3" />
      <button type="button" onClick={loadOrders} className="btn-accent mt-4 rounded-xl px-5 py-3">Load orders</button>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      {issuedKey && <div className="panel mt-6 p-5"><p className="text-sm font-bold">Key generated. Copy it now; it will not be shown again.</p><p className="mt-3 break-all font-mono">{issuedKey}</p></div>}

      <div className="mt-10 space-y-4">
        {orders.map((order) => (
          <article key={order.ref} className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="font-mono text-sm font-bold">{order.ref}</h2><p className="mt-2 text-sm">{order.coin} · {order.network} · {order.amountText}</p><p className="mt-1 text-xs text-[var(--text-muted)]">{order.paymentReference}</p></div><span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs">{order.status}</span></div>
            <p className="mt-4 break-all text-xs text-[var(--text-muted)]">TXID: {order.txid ?? "—"}</p>
            <p className="mt-2 text-xs text-[var(--text-muted)]">{order.contact ?? "No contact"} · {order.delivery ?? "No delivery"} · {order.platform ?? "No platform"} · {order.accountNumber ?? "No account"} · {order.server ?? "No server"}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button disabled={working || order.status !== "submitted_for_review"} onClick={() => orderAction(order.ref, "verify_payment")} className="btn-accent rounded-lg px-3 py-2 text-xs">Verify payment</button>
              <button disabled={working || order.status === "rejected"} onClick={() => orderAction(order.ref, "reject")} className="btn-ghost rounded-lg px-3 py-2 text-xs">Reject</button>
              <button disabled={working || order.status !== "payment_verified"} onClick={() => keyAction(order.ref, "issue")} className="btn-accent rounded-lg px-3 py-2 text-xs">Generate key</button>
              <button disabled={working || !["key_issued", "key_sent"].includes(order.status)} onClick={() => keyAction(order.ref, "reissue")} className="btn-ghost rounded-lg px-3 py-2 text-xs">Reissue</button>
              <button disabled={working} onClick={() => revokeOrder(order.ref)} className="btn-ghost rounded-lg px-3 py-2 text-xs">Revoke key</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
