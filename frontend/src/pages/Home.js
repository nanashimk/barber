import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Scissors, Check, Star, ArrowRight, Play, ShieldCheck,
  Truck, GraduationCap, Sparkles, Lock,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OrderModal from "../components/OrderModal";
import { useAuth } from "../contexts/AuthContext";

const HERO_IMG =
  "https://static.prod-images.emergentagent.com/jobs/20c44f2e-3249-4739-b843-765c1305db22/images/736fc58d83ec9a7a9b6ed5421fee1fa69fce0071810ecb7f570b5b103772f814.png";
const FEATURE_IMG_1 =
  "https://images.unsplash.com/photo-1647140655214-e4a2d914971f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzZ8MHwxfHNlYXJjaHwzfHxwcm9mZXNzaW9uYWwlMjBiYXJiZXIlMjBoYWlyY3V0fGVufDB8fHx8MTc3OTUyNDIyNXww&ixlib=rb-4.1.0&q=85";
const FEATURE_IMG_2 =
  "https://images.pexels.com/photos/7697712/pexels-photo-7697712.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const TESTI_IMG =
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzZ8MHwxfHNlYXJjaHwyfHxwcm9mZXNzaW9uYWwlMjBiYXJiZXIlMjBoYWlyY3V0fGVufDB8fHx8MTc3OTUyNDIyNXww&ixlib=rb-4.1.0&q=85";

const PACKS = [
  {
    key: "STARTER", name: "Pack Starter", price: 149, tier: "Niveau 1",
    tag: "Idéal pour démarrer proprement.",
    items: [
      "Miroir 360° triple vision",
      "Tondeuse Kemei Pro",
      "Tondeuse de finition T9",
      "Peigne de finition",
      "Vaporisateur 300 ml",
      "Cape de coupe",
      "Trousse de rangement",
    ],
    featured: false,
  },
  {
    key: "PLUS", name: "Pack Plus", price: 249, tier: "Niveau 2",
    tag: "Tout le Starter + les outils avancés.",
    items: [
      "Ciseau désépaississant",
      "Rasoir de barbier + lames",
      "Kit 10 peignes complet",
      "Support de table pour tête",
      "Tête d'entraînement synthétique",
    ],
    extra: "Inclut tous les outils du Starter",
    featured: true,
  },
  {
    key: "ELITE", name: "Pack Elite", price: 399, tier: "Niveau 3",
    tag: "Le setup complet du barbier pro.",
    items: [
      "Shaver pro double grille",
      "Miroir LED 3 faces USB",
      "Mallette alu renforcée",
    ],
    extra: "Inclut tous les outils du Pack Plus",
    featured: false,
  },
];

const MODULES = [
  { num: "01", title: "Les bases du matériel", desc: "Utilisation et entretien de chaque outil." },
  { num: "02", title: "Coupes fondamentales", desc: "Dégradés, contours, effaçage — l'essentiel." },
  { num: "03", title: "Barbier & finitions", desc: "Rasoir, contour de barbe, shaving précis." },
  { num: "04", title: "Business & tarification", desc: "Fixer ses prix, trouver des clients, se lancer." },
];

const TESTIMONIALS = [
  { name: "Karim B.", role: "Coiffeur à domicile · Lyon", text: "Le Pack Plus m'a permis de démarrer mon activité dès le premier mois. Matériel de qualité, formation très claire." },
  { name: "Issa T.", role: "Débutant · Paris", text: "J'avais zéro base. Avec le Starter + la formation, je coupe les cheveux de mes frères parfaitement en 2 semaines." },
  { name: "Mehdi R.", role: "Barbier freelance · Marseille", text: "Pack Elite = setup de pro. La mallette alu c'est une tuerie, je me déplace partout avec." },
];

const FAQS = [
  { q: "La formation est-elle vraiment incluse ?", a: "Oui, dans chaque pack. Tu reçois l'accès dès la validation de ta commande, avant même la réception du matériel." },
  { q: "Combien de temps pour la livraison ?", a: "Entre 7 et 14 jours en moyenne. Tu peux suivre l'avancée de ta livraison en direct depuis ton espace client." },
  { q: "Puis-je revoir les vidéos plus tard ?", a: "Oui — accès illimité à vie. Les vidéos restent accessibles dans ton espace client." },
  { q: "Le paiement est-il sécurisé ?", a: "100% via Stripe (CB, Apple Pay, Google Pay). Aucune donnée bancaire ne transite par notre serveur." },
  { q: "Puis-je avoir une facture ?", a: "Oui, automatiquement après le paiement. Stripe t'envoie le reçu par email." },
];

export default function Home() {
  const { user } = useAuth();
  const [modalPack, setModalPack] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }, []);

  return (
    <div className="bg-canvas text-ink min-h-screen">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden grain" data-testid="hero-section">
        <div className="absolute -top-32 -right-32 w-[42rem] h-[42rem] rounded-full bg-sky/30 blur-3xl pointer-events-none" />
        <div className="absolute top-40 -left-32 w-96 h-96 rounded-full bg-leather/20 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-5 lg:px-8 pt-16 pb-24 lg:pt-24 lg:pb-32 grid lg:grid-cols-12 gap-10 items-center relative">
          <div className="lg:col-span-7">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 bg-surface border border-beigeDeep rounded-full px-3 py-1 text-xs font-semibold">
                <Sparkles size={12} className="text-leather" />
                Pack matériel + Formation vidéo
              </div>
              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl tracking-tight leading-[1.02] mt-6">
                Tout pour <span className="italic text-leather">couper</span><br />
                comme un pro.
              </h1>
              <p className="text-lg text-ash mt-6 max-w-xl leading-relaxed">
                Choisis ton pack, reçois ton matériel chez toi, et débloque la formation complète en ligne. Trois niveaux, un seul objectif&nbsp;: te lancer.
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                <a href="#packs" className="btn-primary" data-testid="hero-cta-packs">
                  Voir les packs <ArrowRight size={16} />
                </a>
                <a href="#formation" className="btn-secondary" data-testid="hero-cta-formation">
                  <Play size={16} /> Découvrir la formation
                </a>
              </div>

              <div className="flex flex-wrap gap-8 mt-12">
                <Stat num="3" label="Packs disponibles" />
                <Stat num="20+" label="Vidéos formation" />
                <Stat num="∞" label="Accès à vie" />
                <Stat num="7-14j" label="Livraison" />
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2rem] bg-sky/20 blur-2xl" />
              <div className="relative rounded-[2rem] overflow-hidden border border-beigeDeep bg-beige aspect-[4/5] float-y">
                <img src={HERO_IMG} alt="Outils de barbier premium" className="w-full h-full object-cover" />
              </div>
              {/* Floating mini card */}
              <div className="absolute -bottom-5 -left-5 bg-surface border border-beigeDeep rounded-2xl p-4 shadow-lg max-w-[220px]">
                <div className="flex items-center gap-2 text-xs eyebrow"><ShieldCheck size={12} className="text-success" /> Paiement sécurisé</div>
                <div className="font-display text-sm mt-1">Stripe · CB / Apple Pay</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* trust strip */}
        <div className="border-y border-beigeDeep bg-beige/40 overflow-hidden">
          <div className="marquee-track py-4 whitespace-nowrap text-ash uppercase tracking-[0.25em] text-xs">
            {[...Array(2)].map((_, k) => (
              <div key={k} className="flex gap-12 items-center pr-12">
                <span>Matériel testé pro</span><span>·</span>
                <span>Formation 4 modules</span><span>·</span>
                <span>Accès à vie</span><span>·</span>
                <span>Suivi de livraison</span><span>·</span>
                <span>Paiement sécurisé Stripe</span><span>·</span>
                <span>Support 7/7</span><span>·</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PACKS */}
      <section id="packs" className="py-20 lg:py-28" data-testid="packs-section">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <div className="eyebrow mb-3">Nos offres</div>
            <h2 className="font-display text-4xl md:text-5xl tracking-tight">Choisis ton niveau</h2>
            <p className="text-ash mt-3 max-w-xl mx-auto">Du débutant au barbier confirmé. Chaque pack inclut la formation complète, en accès à vie.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PACKS.map((p) => (
              <motion.div
                key={p.key}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5 }}
                className={`relative card overflow-hidden flex flex-col ${
                  p.featured ? "border-sky shadow-[0_12px_40px_rgba(155,184,205,0.35)]" : ""
                }`}
                data-testid={`pack-${p.key.toLowerCase()}`}
              >
                {p.featured && (
                  <div className="absolute top-4 right-4 bg-ink text-canvas text-[10px] font-bold tracking-[0.15em] px-2.5 py-1 rounded-full uppercase">
                    ★ Populaire
                  </div>
                )}

                <div className="p-7 border-b border-beigeDeep/70 bg-beige/30">
                  <div className="eyebrow">{p.tier}</div>
                  <h3 className="font-display text-2xl mt-1.5">{p.name}</h3>
                  <p className="text-sm text-ash mt-2">{p.tag}</p>
                </div>

                <div className="p-7 flex-1">
                  <div className="flex items-baseline gap-2">
                    <div className="font-display text-4xl">{p.price}€</div>
                    <div className="text-xs text-ash">TTC · Formation incluse</div>
                  </div>

                  <div className="mt-6">
                    <div className="eyebrow mb-3">{p.extra ? "Tout le pack précédent +" : "Ce que tu reçois"}</div>
                    <ul className="space-y-2.5">
                      {p.items.map((it) => (
                        <li key={it} className="flex items-start gap-2.5 text-sm">
                          <span className="w-5 h-5 mt-0.5 shrink-0 rounded-full bg-sky/20 flex items-center justify-center">
                            <Check size={12} className="text-sky" strokeWidth={3} />
                          </span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                    {p.extra && <div className="text-xs text-leather font-semibold mt-4">↳ {p.extra}</div>}
                  </div>
                </div>

                <div className="p-7 pt-0">
                  <button
                    onClick={() => setModalPack(p)}
                    className={p.featured ? "btn-primary w-full" : "btn-secondary w-full"}
                    data-testid={`pack-${p.key.toLowerCase()}-cta`}
                  >
                    Commander {p.name} <ArrowRight size={16} />
                  </button>
                  <div className="text-[11px] text-ash text-center mt-3 flex items-center justify-center gap-1.5">
                    <ShieldCheck size={11} /> Paiement sécurisé Stripe
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FORMATION */}
      <section id="formation" className="py-20 lg:py-28 bg-beige/40" data-testid="formation-section">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <div className="eyebrow mb-3">Formation incluse</div>
            <h2 className="font-display text-4xl md:text-5xl tracking-tight">Apprends à couper, en ligne, à ton rythme.</h2>
            <p className="text-ash mt-4 max-w-xl leading-relaxed">
              4 modules, 20+ vidéos, accès illimité. Tu démarres dès la validation de ta commande — avant même de recevoir ton matériel.
            </p>

            <div className="mt-8 space-y-3">
              {MODULES.map((m) => (
                <div key={m.num} className="card p-5 flex gap-4 items-start hover:shadow-md transition" data-testid={`module-${m.num}`}>
                  <div className="font-display text-3xl text-leather/80 leading-none w-12 shrink-0">{m.num}</div>
                  <div>
                    <div className="font-display text-lg">{m.title}</div>
                    <div className="text-sm text-ash mt-0.5">{m.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden aspect-[3/4]">
                <img src={FEATURE_IMG_1} alt="Barbier en action" className="w-full h-full object-cover" />
              </div>
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden aspect-square">
                  <img src={FEATURE_IMG_2} alt="Outils barbier" className="w-full h-full object-cover" />
                </div>
                <div className="card p-5">
                  <div className="flex items-center gap-2">
                    <GraduationCap size={18} className="text-sky" />
                    <div className="eyebrow">Certificat</div>
                  </div>
                  <div className="font-display text-lg mt-1">Diplôme BarberPro</div>
                  <p className="text-sm text-ash mt-1">Remis à la fin du module 4.</p>
                </div>
              </div>
            </div>

            <div className="card p-5 mt-4">
              <div className="flex items-center gap-2 mb-3">
                <Truck size={16} className="text-leather" />
                <div className="eyebrow">Espace client</div>
              </div>
              <div className="font-display text-lg">Suivi livraison en direct</div>
              <div className="mt-4 flex items-center gap-2">
                {["Préparée", "Expédiée", "En route", "Livrée"].map((s, i) => (
                  <div key={s} className="flex-1 flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${i <= 1 ? "bg-sky text-white" : "bg-beigeDeep text-ash"}`}>{i + 1}</div>
                    <div className={`text-xs ${i <= 1 ? "text-ink" : "text-ash"}`}>{s}</div>
                    {i < 3 && <div className={`flex-1 h-px ${i < 1 ? "bg-sky" : "bg-beigeDeep"}`} />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="avis" className="py-20 lg:py-28" data-testid="testimonials-section">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <div className="eyebrow mb-3">Témoignages</div>
            <h2 className="font-display text-4xl md:text-5xl tracking-tight">Ils l'ont fait avant toi.</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card p-7 flex flex-col" data-testid={`testimonial-${t.name}`}>
                <div className="flex text-leather mb-3">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-sm leading-relaxed flex-1">"{t.text}"</p>
                <div className="mt-5 pt-5 border-t border-beigeDeep/70 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-sky/20 flex items-center justify-center font-display text-sky">{t.name.charAt(0)}</div>
                  <div>
                    <div className="font-semibold text-sm">{t.name}</div>
                    <div className="text-xs text-ash">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 lg:py-28 bg-beige/40" data-testid="faq-section">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-12">
            <div className="eyebrow mb-3">FAQ</div>
            <h2 className="font-display text-4xl md:text-5xl tracking-tight">Tout ce qu'il faut savoir.</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((f, i) => (
              <div key={i} className="card p-0 overflow-hidden">
                <button
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  data-testid={`faq-q-${i}`}
                >
                  <span className="font-display text-lg">{f.q}</span>
                  <span className={`w-7 h-7 rounded-full bg-beige flex items-center justify-center transition-transform ${openFaq === i ? "rotate-45" : ""}`}>+</span>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-sm text-ash leading-relaxed" data-testid={`faq-a-${i}`}>{f.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28" data-testid="cta-section">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <div className="rounded-3xl bg-ink text-canvas p-10 md:p-14 text-center relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-sky/20 blur-3xl" />
            <div className="relative">
              <div className="eyebrow text-canvas/60 mb-3">Prêt ?</div>
              <h2 className="font-display text-4xl md:text-5xl tracking-tight">Lance-toi ce mois-ci.</h2>
              <p className="text-canvas/70 mt-4 max-w-xl mx-auto">Matériel pro + formation complète. Tout ce qu'il faut pour commencer à couper.</p>
              <div className="flex flex-wrap gap-3 justify-center mt-8">
                <a href="#packs" className="btn-primary" data-testid="cta-bottom-packs">Voir les packs <ArrowRight size={16} /></a>
                {!user && (
                  <Link to="/signup" className="bg-white/10 hover:bg-white/20 rounded-full px-7 py-3.5 font-semibold inline-flex items-center gap-2" data-testid="cta-bottom-signup">
                    <Lock size={14} /> Créer un compte
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {modalPack && <OrderModal pack={modalPack} onClose={() => setModalPack(null)} />}
    </div>
  );
}

function Stat({ num, label }) {
  return (
    <div>
      <div className="font-display text-2xl">{num}</div>
      <div className="text-xs text-ash uppercase tracking-[0.18em] mt-0.5">{label}</div>
    </div>
  );
}
