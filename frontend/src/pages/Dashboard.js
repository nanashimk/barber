import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Scissors, LogOut, Package, GraduationCap, Truck, Play, Lock, ArrowRight, MapPin, ExternalLink } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";

const STATUS_LABEL = {
  prepared: "Préparée",
  shipped: "Expédiée",
  in_transit: "En transit",
  out_for_delivery: "En livraison",
  delivered: "Livrée",
};
const STATUS_ORDER = ["prepared", "shipped", "in_transit", "out_for_delivery", "delivered"];

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [videos, setVideos] = useState([]);
  const [hasAccess, setHasAccess] = useState(false);
  const [tab, setTab] = useState("formation");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deliveryUpdates, setDeliveryUpdates] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const me = await api.get("/user/me");
        setProfile(me.data.profile);
        const o = await api.get("/user/orders");
        setOrders(o.data.orders || []);
        const paid = (o.data.orders || []).find((x) => x.payment_status === "paid");
        if (paid) setSelectedOrder(paid);
        const v = await api.get("/videos");
        setHasAccess(v.data.has_access);
        setVideos(v.data.videos || []);
      } catch (e) { console.error(e); }
    })();
  }, []);

  useEffect(() => {
    if (!selectedOrder) return;
    api.get(`/user/delivery/${selectedOrder.id}`).then(({ data }) => setDeliveryUpdates(data.updates || []));
  }, [selectedOrder]);

  const logout = async () => {
    await signOut();
    navigate("/");
  };

  const grouped = videos.reduce((acc, v) => {
    acc[v.module_num] = acc[v.module_num] || { num: v.module_num, title: v.module_title, items: [] };
    acc[v.module_num].items.push(v);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-canvas">
      {/* Top bar */}
      <header className="bg-surface border-b border-beigeDeep sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-ink text-canvas flex items-center justify-center"><Scissors size={18} /></div>
            <div>
              <div className="font-display text-lg">BarberPro</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-ash -mt-0.5">Espace client</div>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold">{profile?.full_name || user?.email}</div>
              <div className="text-xs text-ash">{user?.email}</div>
            </div>
            <button onClick={logout} className="btn-ghost text-sm" data-testid="dashboard-logout">
              <LogOut size={16} /> Déconnexion
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5 lg:px-8 py-10">
        <div className="mb-8">
          <div className="eyebrow mb-2">Bonjour {profile?.full_name?.split(" ")[0] || ""}</div>
          <h1 className="font-display text-4xl tracking-tight">Bienvenue dans ton espace</h1>
          <p className="text-ash mt-2">Suivi de commande, vidéos de formation et accès à tout ton matériel pédagogique.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-beigeDeep">
          <TabBtn active={tab === "formation"} onClick={() => setTab("formation")} icon={GraduationCap} label="Formation" testid="tab-formation" />
          <TabBtn active={tab === "delivery"} onClick={() => setTab("delivery")} icon={Truck} label="Livraison" testid="tab-delivery" />
          <TabBtn active={tab === "orders"} onClick={() => setTab("orders")} icon={Package} label="Mes commandes" testid="tab-orders" />
        </div>

        {/* Formation */}
        {tab === "formation" && (
          <div data-testid="dashboard-formation">
            {!hasAccess ? (
              <div className="card p-8 text-center">
                <Lock size={28} className="mx-auto text-ash" />
                <h3 className="font-display text-2xl mt-4">Formation verrouillée</h3>
                <p className="text-ash mt-2 max-w-md mx-auto">
                  L'accès à la formation est débloqué dès qu'un paiement est validé. Choisis un pack pour commencer.
                </p>
                <Link to="/#packs" className="btn-primary mt-6 inline-flex" data-testid="locked-cta-packs">Voir les packs <ArrowRight size={16} /></Link>
              </div>
            ) : Object.keys(grouped).length === 0 ? (
              <div className="card p-8 text-center">
                <Play size={28} className="mx-auto text-ash" />
                <h3 className="font-display text-2xl mt-4">Vidéos bientôt disponibles</h3>
                <p className="text-ash mt-2">Notre équipe ajoute les modules. Reviens d'ici peu.</p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 gap-6">
                {Object.values(grouped).map((m) => (
                  <div key={m.num} className="card p-6" data-testid={`formation-module-${m.num}`}>
                    <div className="flex items-center gap-3">
                      <div className="font-display text-3xl text-leather">0{m.num}</div>
                      <div>
                        <div className="eyebrow">Module {m.num}</div>
                        <div className="font-display text-xl">{m.title}</div>
                      </div>
                    </div>
                    <div className="mt-5 space-y-2">
                      {m.items.map((v) => (
                        <a key={v.id} href={v.youtube_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 p-3 rounded-xl bg-beige/50 hover:bg-beige transition group">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-sky/20 text-sky flex items-center justify-center"><Play size={14} /></div>
                            <div>
                              <div className="text-sm font-semibold">{v.title}</div>
                              {v.description && <div className="text-xs text-ash">{v.description}</div>}
                            </div>
                          </div>
                          <ExternalLink size={14} className="text-ash group-hover:text-ink" />
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Delivery */}
        {tab === "delivery" && (
          <div data-testid="dashboard-delivery">
            {orders.length === 0 ? (
              <div className="card p-8 text-center">
                <Truck size={28} className="mx-auto text-ash" />
                <h3 className="font-display text-2xl mt-4">Pas encore de commande</h3>
                <p className="text-ash mt-2">Choisis ton pack pour démarrer.</p>
                <Link to="/#packs" className="btn-primary mt-6 inline-flex">Voir les packs</Link>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-3">
                  {orders.map((o) => (
                    <button key={o.id} onClick={() => setSelectedOrder(o)} className={`w-full text-left card p-4 hover:shadow-md transition ${selectedOrder?.id === o.id ? "border-sky" : ""}`} data-testid={`delivery-order-${o.id}`}>
                      <div className="eyebrow">{o.pack}</div>
                      <div className="font-display text-lg mt-1">{o.amount}€</div>
                      <div className="text-xs text-ash mt-1">{new Date(o.created_at).toLocaleDateString("fr-FR")}</div>
                      <div className={`text-xs mt-2 inline-block px-2 py-0.5 rounded-full ${o.payment_status === "paid" ? "bg-success/20 text-success" : "bg-warn/20 text-leather"}`}>{o.payment_status === "paid" ? "Payée" : "En attente"}</div>
                    </button>
                  ))}
                </div>
                <div className="lg:col-span-2">
                  {selectedOrder ? <DeliveryTimeline order={selectedOrder} updates={deliveryUpdates} /> : <div className="card p-8 text-center text-ash">Sélectionne une commande.</div>}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders */}
        {tab === "orders" && (
          <div data-testid="dashboard-orders">
            {orders.length === 0 ? (
              <div className="card p-8 text-center">
                <Package size={28} className="mx-auto text-ash" />
                <h3 className="font-display text-2xl mt-4">Aucune commande</h3>
                <Link to="/#packs" className="btn-primary mt-6 inline-flex">Voir les packs</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="eyebrow">{new Date(o.created_at).toLocaleDateString("fr-FR")}</div>
                      <div className="font-display text-xl mt-0.5">Pack {o.pack} · {o.amount}€</div>
                      {o.shipping_address && <div className="text-xs text-ash mt-1 flex items-center gap-1"><MapPin size={11} /> {o.shipping_address}, {o.shipping_postal_code} {o.shipping_city}</div>}
                    </div>
                    <div className={`text-xs px-3 py-1 rounded-full ${o.payment_status === "paid" ? "bg-success/20 text-success" : "bg-warn/20 text-leather"}`}>{o.payment_status === "paid" ? "Payée" : o.payment_status}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, icon: Icon, label, testid }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition ${active ? "border-ink text-ink" : "border-transparent text-ash hover:text-ink"}`} data-testid={testid}>
      <Icon size={16} /> {label}
    </button>
  );
}

function DeliveryTimeline({ order, updates }) {
  const latestStatus = updates[0]?.status || (order.payment_status === "paid" ? "prepared" : null);
  const idx = STATUS_ORDER.indexOf(latestStatus || "");
  return (
    <div className="card p-6" data-testid="delivery-timeline">
      <div className="eyebrow">Pack {order.pack}</div>
      <div className="font-display text-2xl mt-1">Suivi de livraison</div>

      {order.payment_status !== "paid" ? (
        <p className="text-sm text-ash mt-4">La commande est en attente de paiement.</p>
      ) : (
        <>
          {/* Stepper */}
          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-2">
            {STATUS_ORDER.map((s, i) => (
              <div key={s} className="flex items-center gap-2 shrink-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${i <= idx ? "bg-sky text-white" : "bg-beigeDeep text-ash"}`}>{i + 1}</div>
                <div className={`text-xs ${i <= idx ? "text-ink" : "text-ash"}`}>{STATUS_LABEL[s]}</div>
                {i < STATUS_ORDER.length - 1 && <div className={`w-8 h-px ${i < idx ? "bg-sky" : "bg-beigeDeep"}`} />}
              </div>
            ))}
          </div>

          {/* Updates list */}
          <div className="mt-6 space-y-3 border-t border-beigeDeep pt-5">
            {updates.length === 0 ? (
              <div className="text-sm text-ash">Pas encore de mise à jour.</div>
            ) : updates.map((u) => (
              <div key={u.id} className="flex gap-3" data-testid={`update-${u.id}`}>
                <div className="w-2 h-2 rounded-full bg-sky mt-2 shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-semibold">{STATUS_LABEL[u.status] || u.status}</div>
                  {u.message && <div className="text-sm text-ash mt-0.5">{u.message}</div>}
                  {u.tracking_number && <div className="text-xs text-ash mt-1">Suivi : {u.carrier || "Transporteur"} · <span className="font-mono">{u.tracking_number}</span></div>}
                  <div className="text-xs text-ash mt-1">{new Date(u.created_at).toLocaleString("fr-FR")}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
