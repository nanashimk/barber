import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Scissors, LogOut, ShieldCheck, Truck, Play, Plus, Trash2, ArrowLeft, Lock, Send } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../lib/api";

export default function Admin() {
  const navigate = useNavigate();
  const [code, setCode] = useState(sessionStorage.getItem("admin_code") || "");
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState("orders");

  useEffect(() => {
    if (!code) return;
    adminApi(code).post("/admin/verify", { code }).then(() => setAuthed(true)).catch(() => {
      setAuthed(false);
      sessionStorage.removeItem("admin_code");
    });
  }, [code]);

  if (!authed) {
    return <AdminGate onSuccess={(c) => { sessionStorage.setItem("admin_code", c); setCode(c); }} />;
  }

  const logout = () => {
    sessionStorage.removeItem("admin_code");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="bg-ink text-canvas">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-canvas/70 hover:text-canvas flex items-center gap-1.5 text-sm"><ArrowLeft size={14} /> Retour</Link>
            <div className="text-canvas/30">|</div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-canvas text-ink flex items-center justify-center"><Scissors size={16} /></div>
              <div>
                <div className="font-display text-base">BarberPro</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-canvas/60 -mt-0.5">Panel admin</div>
              </div>
            </div>
          </div>
          <button onClick={logout} className="text-sm text-canvas/70 hover:text-canvas flex items-center gap-1.5" data-testid="admin-logout">
            <LogOut size={14} /> Verrouiller
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5 lg:px-8 py-10">
        <div className="flex gap-2 mb-6 border-b border-beigeDeep">
          <button onClick={() => setTab("orders")} className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 ${tab === "orders" ? "border-ink text-ink" : "border-transparent text-ash"}`} data-testid="admin-tab-orders"><Truck size={15} /> Commandes & Livraisons</button>
          <button onClick={() => setTab("videos")} className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 ${tab === "videos" ? "border-ink text-ink" : "border-transparent text-ash"}`} data-testid="admin-tab-videos"><Play size={15} /> Vidéos formation</button>
        </div>

        {tab === "orders" ? <OrdersPanel code={code} /> : <VideosPanel code={code} />}
      </div>
    </div>
  );
}

function AdminGate({ onSuccess }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await adminApi(code).post("/admin/verify", { code });
      onSuccess(code);
    } catch {
      setErr(true);
      toast.error("Code invalide");
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-5">
      <form onSubmit={submit} className="card p-8 max-w-md w-full text-center" data-testid="admin-gate">
        <div className="w-12 h-12 rounded-2xl bg-ink text-canvas flex items-center justify-center mx-auto"><Lock size={20} /></div>
        <h1 className="font-display text-2xl mt-5">Panel administrateur</h1>
        <p className="text-sm text-ash mt-2">Entre ton code d'accès.</p>
        <input
          type="password" inputMode="numeric" autoFocus
          value={code}
          onChange={(e) => { setCode(e.target.value); setErr(false); }}
          className={`input mt-6 text-center text-2xl tracking-[0.5em] font-display ${err ? "border-error" : ""}`}
          placeholder="••••"
          maxLength={6}
          data-testid="admin-gate-input"
        />
        <button type="submit" className="btn-primary w-full mt-4" data-testid="admin-gate-submit"><ShieldCheck size={16} /> Vérifier</button>
        <Link to="/" className="text-xs text-ash mt-4 inline-block hover:text-ink">← Retour à l'accueil</Link>
      </form>
    </div>
  );
}

function OrdersPanel({ code }) {
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [form, setForm] = useState({ status: "shipped", message: "", tracking_number: "", carrier: "" });
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const { data } = await adminApi(code).get("/admin/orders");
    setOrders(data.orders || []);
  };
  useEffect(() => { load(); }, []);

  const open = async (o) => {
    setSelected(o);
    const { data } = await adminApi(code).get(`/admin/orders/${o.id}`);
    setUpdates(data.updates || []);
  };

  const sendUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    try {
      await adminApi(code).post("/admin/delivery-update", { order_id: selected.id, ...form });
      toast.success("Mise à jour envoyée");
      setForm({ status: "shipped", message: "", tracking_number: "", carrier: "" });
      const { data } = await adminApi(code).get(`/admin/orders/${selected.id}`);
      setUpdates(data.updates || []);
    } catch { toast.error("Échec de l'envoi"); }
    finally { setLoading(false); }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-3">
        <div className="text-sm text-ash">{orders.length} commande(s)</div>
        {orders.length === 0 && <div className="card p-5 text-sm text-ash">Aucune commande pour le moment.</div>}
        {orders.map((o) => (
          <button key={o.id} onClick={() => open(o)} className={`w-full text-left card p-4 ${selected?.id === o.id ? "border-sky" : ""}`} data-testid={`admin-order-${o.id}`}>
            <div className="flex items-center justify-between">
              <div className="eyebrow">{o.pack}</div>
              <div className={`text-xs px-2 py-0.5 rounded-full ${o.payment_status === "paid" ? "bg-success/20 text-success" : "bg-warn/30 text-leather"}`}>{o.payment_status}</div>
            </div>
            <div className="font-display text-lg mt-1">{o.amount}€ — {o.user_email}</div>
            <div className="text-xs text-ash mt-1">{new Date(o.created_at).toLocaleString("fr-FR")}</div>
            {o.shipping_full_name && <div className="text-xs text-ash mt-1">{o.shipping_full_name} · {o.shipping_postal_code} {o.shipping_city}</div>}
          </button>
        ))}
      </div>
      <div className="lg:col-span-2">
        {selected ? (
          <div className="space-y-5">
            <div className="card p-6">
              <div className="eyebrow">Détail commande</div>
              <div className="font-display text-2xl mt-1">Pack {selected.pack} · {selected.amount}€</div>
              <div className="grid sm:grid-cols-2 gap-3 mt-4 text-sm">
                <div><div className="text-xs text-ash">Client</div><div>{selected.shipping_full_name || selected.user_email}</div></div>
                <div><div className="text-xs text-ash">Email</div><div>{selected.user_email}</div></div>
                <div><div className="text-xs text-ash">Téléphone</div><div>{selected.shipping_phone || "—"}</div></div>
                <div><div className="text-xs text-ash">Date</div><div>{new Date(selected.created_at).toLocaleString("fr-FR")}</div></div>
                <div className="sm:col-span-2"><div className="text-xs text-ash">Adresse</div><div>{selected.shipping_address}, {selected.shipping_postal_code} {selected.shipping_city}, {selected.shipping_country}</div></div>
              </div>
            </div>

            <div className="card p-6">
              <div className="eyebrow">Envoyer une mise à jour de livraison</div>
              <form onSubmit={sendUpdate} className="grid sm:grid-cols-2 gap-3 mt-3" data-testid="admin-delivery-form">
                <label className="block">
                  <span className="label">Statut</span>
                  <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} data-testid="admin-status">
                    <option value="prepared">Préparée</option>
                    <option value="shipped">Expédiée</option>
                    <option value="in_transit">En transit</option>
                    <option value="out_for_delivery">En livraison</option>
                    <option value="delivered">Livrée</option>
                  </select>
                </label>
                <label className="block">
                  <span className="label">Transporteur</span>
                  <input className="input" value={form.carrier} onChange={(e) => setForm({ ...form, carrier: e.target.value })} placeholder="La Poste, Colissimo…" data-testid="admin-carrier" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="label">N° de suivi</span>
                  <input className="input" value={form.tracking_number} onChange={(e) => setForm({ ...form, tracking_number: e.target.value })} placeholder="ex: 6A123456789FR" data-testid="admin-tracking" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="label">Message au client</span>
                  <textarea className="input min-h-[80px]" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Votre colis a été remis au transporteur…" data-testid="admin-message" />
                </label>
                <button type="submit" disabled={loading} className="btn-primary sm:col-span-2 disabled:opacity-60" data-testid="admin-send-update">
                  <Send size={16} /> {loading ? "Envoi…" : "Envoyer la mise à jour"}
                </button>
              </form>
            </div>

            <div className="card p-6">
              <div className="eyebrow">Historique ({updates.length})</div>
              <div className="space-y-3 mt-4">
                {updates.length === 0 ? <div className="text-sm text-ash">Aucune mise à jour.</div> : updates.map((u) => (
                  <div key={u.id} className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-sky mt-2 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold">{u.status}</div>
                      {u.message && <div className="text-sm text-ash">{u.message}</div>}
                      {u.tracking_number && <div className="text-xs text-ash">{u.carrier || ""} · {u.tracking_number}</div>}
                      <div className="text-xs text-ash">{new Date(u.created_at).toLocaleString("fr-FR")}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="card p-8 text-center text-ash">Sélectionne une commande à gauche.</div>
        )}
      </div>
    </div>
  );
}

function VideosPanel({ code }) {
  const [videos, setVideos] = useState([]);
  const [form, setForm] = useState({ module_num: 1, module_title: "Les bases du matériel", title: "", description: "", youtube_url: "", position: 0 });

  const load = async () => {
    const { data } = await adminApi(code).get("/admin/videos");
    setVideos(data.videos || []);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.youtube_url.includes("youtu")) { toast.error("Lien YouTube invalide"); return; }
    await adminApi(code).post("/admin/videos", form);
    toast.success("Vidéo ajoutée");
    setForm({ ...form, title: "", description: "", youtube_url: "", position: form.position + 1 });
    load();
  };

  const del = async (id) => {
    if (!window.confirm("Supprimer cette vidéo ?")) return;
    await adminApi(code).delete(`/admin/videos/${id}`);
    load();
  };

  const grouped = videos.reduce((acc, v) => { (acc[v.module_num] = acc[v.module_num] || []).push(v); return acc; }, {});

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card p-6">
        <div className="eyebrow">Ajouter une vidéo</div>
        <form onSubmit={submit} className="space-y-3 mt-4" data-testid="admin-video-form">
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="label">Module n°</span>
              <select className="input" value={form.module_num} onChange={(e) => setForm({ ...form, module_num: Number(e.target.value) })} data-testid="admin-video-module">
                {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>Module {n}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label">Position</span>
              <input type="number" className="input" value={form.position} onChange={(e) => setForm({ ...form, position: Number(e.target.value) })} data-testid="admin-video-position" />
            </label>
          </div>
          <label className="block">
            <span className="label">Titre du module</span>
            <input className="input" value={form.module_title} onChange={(e) => setForm({ ...form, module_title: e.target.value })} data-testid="admin-module-title" />
          </label>
          <label className="block">
            <span className="label">Titre de la vidéo</span>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required data-testid="admin-video-title" />
          </label>
          <label className="block">
            <span className="label">Description (facultatif)</span>
            <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="admin-video-desc" />
          </label>
          <label className="block">
            <span className="label">Lien YouTube *</span>
            <input className="input" type="url" placeholder="https://youtu.be/..." value={form.youtube_url} onChange={(e) => setForm({ ...form, youtube_url: e.target.value })} required data-testid="admin-video-url" />
          </label>
          <button type="submit" className="btn-primary w-full" data-testid="admin-video-submit"><Plus size={16} /> Ajouter</button>
        </form>
      </div>

      <div className="space-y-4">
        {Object.keys(grouped).length === 0 && <div className="card p-6 text-sm text-ash">Aucune vidéo. Ajoute la première !</div>}
        {Object.entries(grouped).sort((a,b) => a[0]-b[0]).map(([num, list]) => (
          <div key={num} className="card p-5">
            <div className="font-display text-lg">Module {num} · <span className="text-ash">{list[0]?.module_title}</span></div>
            <div className="mt-3 space-y-2">
              {list.map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-beige/50">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{v.title}</div>
                    <a href={v.youtube_url} target="_blank" rel="noopener noreferrer" className="text-xs text-ash truncate block">{v.youtube_url}</a>
                  </div>
                  <button onClick={() => del(v.id)} className="text-error hover:bg-error/10 rounded-full p-2" data-testid={`admin-video-del-${v.id}`}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
