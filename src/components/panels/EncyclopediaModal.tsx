import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Coins,
  Compass,
  Crown,
  Flame,
  Landmark,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Swords,
  X,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { FAITH_CATALOG, getFaithDef, getFaithHostility } from '../../data/faiths';
import { TRAITS } from '../../data/traits';
import { BUILDINGS, MEN_AT_ARMS_CATALOG } from '../../data/buildings';
import { CK2_EVENT_TEMPLATES, getCk2EventFamilySummaries, type Ck2EventContext } from '../../data/ck2Events';
import { AGOT_EVENT_TEMPLATES, getAgotEventFamilySummaries } from '../../data/agotEvents';
import {
  BUILDING_STRATEGY_NOTES,
  ENCYCLOPEDIA_ERAS,
  ENCYCLOPEDIA_GUIDES,
  ENCYCLOPEDIA_LAWS,
  MAA_ROLE_NOTES,
  RANK_EQUIVALENTS,
  type EncyclopediaLinkTarget,
} from '../../data/encyclopedia';
import type { BuildingType, MenAtArmsType, TraitId } from '../../types/game';
import { gameAudio } from '../../utils/audio';

type EncyclopediaTab = 'guides' | 'events' | 'faiths' | 'traits' | 'world';
type EventSourceFilter = 'all' | 'ck2' | 'agot';

interface EncyclopediaModalProps {
  onClose: () => void;
  initialTab?: EncyclopediaTab;
}

interface UnifiedEventEntry {
  source: 'ck2' | 'agot';
  sourceLabel: string;
  family: string;
  title: string;
  category: string;
  isRare?: boolean;
  flavorQuote?: string;
  requiresFaith?: boolean;
  requiresSpouse?: boolean;
  requiresChild?: boolean;
  bodyText: string;
  options: { id: string; label: string; effectSummary: string }[];
}

const SAMPLE_EVENT_CTX: Ck2EventContext = {
  state: { noFaithSystem: false } as Ck2EventContext['state'],
  player: { id: 'p_sample', firstName: 'Aurelian', titlePrefix: 'Lord', traits: [] } as unknown as Ck2EventContext['player'],
  vassal: { id: 'v_sample', firstName: 'Lord Aldric', titlePrefix: 'Duke', traits: [] } as unknown as Ck2EventContext['vassal'],
  otherVassal: { id: 'ov_sample', firstName: 'Lady Rowan', titlePrefix: 'Countess', traits: [] } as unknown as Ck2EventContext['otherVassal'],
  county: { id: 'c_sample', name: 'the capital shire' } as unknown as Ck2EventContext['county'],
  spouse: { id: 'sp_sample', firstName: 'Lady Serra' } as unknown as Ck2EventContext['spouse'],
  child: { id: 'ch_sample', firstName: 'Young Jon' } as unknown as Ck2EventContext['child'],
  uid: (p) => `${p}_sample`,
};

function buildUnifiedEvents(): UnifiedEventEntry[] {
  const ck2: UnifiedEventEntry[] = CK2_EVENT_TEMPLATES.map((ev) => ({
    source: 'ck2',
    sourceLabel: 'CK2 Base',
    family: ev.family,
    title: ev.title,
    category: ev.category,
    isRare: ev.isRare,
    flavorQuote: ev.flavorQuote,
    requiresFaith: ev.requiresFaith,
    requiresSpouse: ev.requiresSpouse,
    requiresChild: ev.requiresChild,
    bodyText: ev.body(SAMPLE_EVENT_CTX),
    options: ev.options(SAMPLE_EVENT_CTX).map((o) => ({
      id: o.id,
      label: o.label,
      effectSummary: o.effectSummary,
    })),
  }));

  const agot: UnifiedEventEntry[] = AGOT_EVENT_TEMPLATES.map((ev) => ({
    source: 'agot',
    sourceLabel: 'AGOT Westeros',
    family: ev.family,
    title: ev.title,
    category: ev.category,
    isRare: ev.isRare,
    flavorQuote: ev.flavorQuote,
    requiresSpouse: ev.requiresSpouse,
    requiresChild: ev.requiresChild,
    bodyText: ev.body(SAMPLE_EVENT_CTX),
    options: ev.options(SAMPLE_EVENT_CTX).map((o) => ({
      id: o.id,
      label: o.label,
      effectSummary: o.effectSummary,
    })),
  }));

  return [...agot, ...ck2];
}

const HOSTILITY_COLORS: Record<string, string> = {
  Righteous: 'text-[#8AD39A] border-[#3B6D47] bg-[#1A2B1F]',
  Astray: 'text-[#E6C98B] border-[#7D6333] bg-[#2D2415]',
  Hostile: 'text-[#F0ABA1] border-[#823C32] bg-[#2E1815]',
  Evil: 'text-[#FF8A80] border-[#962F2F] bg-[#331414]',
};

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({
  onClose,
  initialTab = 'guides',
}) => {
  const [activeTab, setActiveTab] = useState<EncyclopediaTab>(initialTab);
  const [query, setQuery] = useState<string>('');
  const [traitCategory, setTraitCategory] = useState<string>('all');
  const [eventSource, setEventSource] = useState<EventSourceFilter>('all');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [history, setHistory] = useState<EncyclopediaLinkTarget[]>([]);

  const activeEntry = history.length > 0 ? history[history.length - 1] : null;
  const q = query.trim().toLowerCase();

  const allEvents = useMemo(() => buildUnifiedEvents(), []);
  const ck2Families = useMemo(() => getCk2EventFamilySummaries(), []);
  const agotFamilies = useMemo(() => getAgotEventFamilySummaries(), []);

  const openEntry = (target: EncyclopediaLinkTarget) => {
    gameAudio.playParchmentTap();
    setHistory((prev) => [...prev, target]);
  };

  const goBack = () => {
    gameAudio.playParchmentTap();
    setHistory((prev) => prev.slice(0, -1));
  };

  const switchTab = (tab: EncyclopediaTab) => {
    setActiveTab(tab);
    setHistory([]);
    if (tab !== 'events') {
      setSelectedFamily('all');
    }
  };

  const filteredGuides = useMemo(() => {
    if (!q) return ENCYCLOPEDIA_GUIDES;
    return ENCYCLOPEDIA_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.sections.some(
          (s) => s.heading.toLowerCase().includes(q) || s.body.some((b) => b.toLowerCase().includes(q))
        )
    );
  }, [q]);

  const visibleFamilies = useMemo(() => {
    if (eventSource === 'ck2') return ck2Families;
    if (eventSource === 'agot') return agotFamilies;
    return [...agotFamilies, ...ck2Families];
  }, [eventSource, ck2Families, agotFamilies]);

  const filteredEvents = useMemo(() => {
    return allEvents.filter((ev) => {
      if (eventSource !== 'all' && ev.source !== eventSource) return false;
      if (selectedFamily !== 'all' && ev.family !== selectedFamily) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.family.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.bodyText.toLowerCase().includes(q)
      );
    });
  }, [allEvents, eventSource, selectedFamily, q]);

  const filteredFaiths = useMemo(() => {
    if (!q) return FAITH_CATALOG;
    return FAITH_CATALOG.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.family.toLowerCase().includes(q) ||
        (f.parentFaith || '').toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.tenets.some((t) => t.toLowerCase().includes(q))
    );
  }, [q]);

  const traitList = useMemo(() => {
    return Object.values(TRAITS).filter((t) => {
      if (traitCategory !== 'all' && t.category !== traitCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [q, traitCategory]);

  const filteredLaws = useMemo(() => {
    if (!q) return ENCYCLOPEDIA_LAWS;
    return ENCYCLOPEDIA_LAWS.filter(
      (l) => l.title.toLowerCase().includes(q) || l.group.toLowerCase().includes(q) || l.summary.toLowerCase().includes(q)
    );
  }, [q]);

  const buildingList = useMemo(() => {
    const all = Object.values(BUILDINGS);
    if (!q) return all;
    return all.filter((b) => b.name.toLowerCase().includes(q) || b.description.toLowerCase().includes(q));
  }, [q]);

  const maaList = useMemo(() => {
    const all = Object.values(MEN_AT_ARMS_CATALOG);
    if (!q) return all;
    return all.filter((m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q));
  }, [q]);

  const tabs: { id: EncyclopediaTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'guides', label: `Guides (${ENCYCLOPEDIA_GUIDES.length})`, icon: Compass },
    { id: 'events', label: `Events (${allEvents.length})`, icon: ScrollText },
    { id: 'faiths', label: 'Faiths', icon: Flame },
    { id: 'traits', label: 'Traits & Laws', icon: Shield },
    { id: 'world', label: 'Eras & Realm', icon: Landmark },
  ];

  const renderRelatedChips = (related: { label: string; target: EncyclopediaLinkTarget }[]) => {
    if (!related.length) return null;
    return (
      <div className="pt-3 border-t border-[#4B3420] space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#DFBE6F]">
          Related Entries
        </div>
        <div className="flex flex-wrap gap-1.5">
          {related.map((rel, i) => (
            <button
              key={`${rel.label}_${i}`}
              type="button"
              data-ui-sfx="tab"
              onClick={() => openEntry(rel.target)}
              className="px-2.5 py-1.5 rounded-lg border border-[#7A5930] bg-[#2D1F14] hover:bg-[#3D2B1B] text-[11px] font-semibold text-[#FBF4E2] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>{rel.label}</span>
              <ChevronRight className="w-3 h-3 text-[#DFBE6F]" />
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderDetailView = (entry: EncyclopediaLinkTarget) => {
    if (entry.kind === 'guide') {
      const g = ENCYCLOPEDIA_GUIDES.find((item) => item.id === entry.id);
      if (!g) return <p className="text-xs text-[#CBB794]">Guide entry not found.</p>;
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#DFBE6F]">
                {g.category} · {g.readTime}
              </span>
            </div>
            <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{g.title}</h3>
            <p className="text-xs text-[#E5C98B]">{g.subtitle}</p>
            <p className="text-xs text-[#DECBA9] leading-relaxed pt-1">{g.summary}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {g.keyStats.map((st) => (
              <div key={st.label} className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
                <div className="text-[10px] text-[#B9A484]">{st.label}</div>
                <div className="text-xs font-bold text-[#FBF4E2] mt-0.5">{st.value}</div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {g.sections.map((sec) => (
              <section key={sec.heading} className="rounded-xl border border-[#5D4126] bg-[#261A12] p-3.5 space-y-2">
                <h4 className="text-sm font-bold text-[#DFBE6F]">{sec.heading}</h4>
                {sec.body.map((p, idx) => (
                  <p key={idx} className="text-xs text-[#DECBA9] leading-relaxed">{p}</p>
                ))}
                {sec.bullets && (
                  <ul className="space-y-1 pl-4 list-disc text-xs text-[#F2E3C4] leading-relaxed">
                    {sec.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#843B32] bg-[#2A1714] p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#F0ABA1]">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Common Mistakes</span>
              </div>
              <ul className="space-y-1 pl-4 list-disc text-xs text-[#E8C5BF] leading-relaxed">
                {g.mistakes.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[#476E4A] bg-[#18251A] p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#8AD39A]">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Strategy Tips</span>
              </div>
              <ul className="space-y-1 pl-4 list-disc text-xs text-[#C6E3CC] leading-relaxed">
                {g.tips.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
            </div>
          </div>

          {renderRelatedChips(g.related)}
        </article>
      );
    }

    if (entry.kind === 'event') {
      const ev = allEvents.find((item) => item.source === entry.source && item.title === entry.title);
      if (!ev) return <p className="text-xs text-[#CBB794]">Event not found.</p>;
      const sameFamily = allEvents
        .filter((x) => x.source === ev.source && x.family === ev.family && x.title !== ev.title)
        .slice(0, 6);
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
              <span className={ev.source === 'agot' ? 'text-[#F0ABA1]' : 'text-[#DFBE6F]'}>
                {ev.sourceLabel}
              </span>
              <span className="text-[#8F775A]">·</span>
              <span className="text-[#CBB794]">{ev.family}</span>
              {ev.isRare && <span className="text-[#FFE082]">★ Rare Event</span>}
            </div>
            <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{ev.title}</h3>
            {ev.flavorQuote && (
              <p className="text-xs italic text-[#E6C98B] border-l-2 border-[#C89B3C] pl-2.5">
                “{ev.flavorQuote}”
              </p>
            )}
            <p className="text-xs sm:text-sm text-[#DECBA9] leading-relaxed pt-1">{ev.bodyText}</p>
            {(ev.requiresFaith || ev.requiresSpouse || ev.requiresChild) && (
              <div className="pt-2 text-[11px] text-[#CBB794]">
                Requirements:{' '}
                <strong className="text-[#FBF4E2]">
                  {[
                    ev.requiresFaith ? 'Historical Era with Faith System' : '',
                    ev.requiresSpouse ? 'Living Spouse' : '',
                    ev.requiresChild ? 'Living Child' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </strong>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
              Decision Choices &amp; Outcomes ({ev.options.length})
            </h4>
            <div className="space-y-2">
              {ev.options.map((opt, idx) => (
                <div key={opt.id} className="rounded-xl border border-[#5D4126] bg-[#241810] p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-xs font-bold text-[#FBF4E2]">
                    {idx + 1}. {opt.label}
                  </div>
                  <div className="text-[11px] font-mono-num text-[#8AD39A] sm:text-right">
                    {opt.effectSummary}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {renderRelatedChips(
            sameFamily.map((sf) => ({
              label: sf.title,
              target: { kind: 'event', source: sf.source, title: sf.title },
            }))
          )}
        </article>
      );
    }

    if (entry.kind === 'faith') {
      const f = getFaithDef(entry.id);
      const niceneSiblings = FAITH_CATALOG.filter(
        (other) => other.id !== f.id && (other.parentFaith === f.parentFaith && Boolean(f.parentFaith))
      );
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded-full border border-white/40 shrink-0" style={{ backgroundColor: f.color }} />
              <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{f.name}</h3>
            </div>
            <div className="text-[11px] text-[#DFBE6F]">
              {f.family} Family{f.parentFaith ? ` · Heritage: ${f.parentFaith}` : ''}
            </div>
            {f.splitNote && <p className="text-[11px] text-[#E6C98B] italic">{f.splitNote}</p>}
            <p className="text-xs text-[#DECBA9] leading-relaxed pt-1">{f.description}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Head of Faith</div>
              <div className="font-bold text-[#FBF4E2] mt-0.5">{f.headOfFaith}</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Stance</div>
              <div className="font-bold text-[#FBF4E2] mt-0.5">{f.pluralism}</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Marriage</div>
              <div className="font-bold text-[#FBF4E2] mt-0.5">{f.marriageDoctrine}</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Clerical Marriage</div>
              <div className="font-bold text-[#FBF4E2] mt-0.5">{f.clericalMarriage}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#5D4126] bg-[#261A12] p-3.5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">Tenets &amp; Bonuses</h4>
              <ul className="space-y-1 pl-4 list-disc text-xs text-[#F2E3C4]">
                {f.tenets.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className="text-xs font-semibold text-[#8AD39A] pt-1">{f.bonusesSummary}</div>
            </div>
            <div className="rounded-xl border border-[#5D4126] bg-[#261A12] p-3.5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">Holy Sites</h4>
              <div className="flex flex-wrap gap-1.5">
                {f.holySites.map((hs) => (
                  <span key={hs} className="px-2 py-1 rounded border border-[#6B4D2B] bg-[#1D130D] text-[11px] capitalize text-[#F2E3C4]">
                    {hs.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
              Hostility Matrix vs. Other Faiths
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {FAITH_CATALOG.filter((o) => o.id !== f.id).map((other) => {
                const h = getFaithHostility(f.id, other.id);
                return (
                  <button
                    key={other.id}
                    type="button"
                    data-ui-sfx="tab"
                    onClick={() => openEntry({ kind: 'faith', id: other.id })}
                    className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 text-left cursor-pointer hover:brightness-110 ${HOSTILITY_COLORS[h]}`}
                  >
                    <span className="text-[11px] font-semibold truncate">{other.name}</span>
                    <span className="text-[10px] font-bold shrink-0">{h}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {renderRelatedChips([
            ...niceneSiblings.map((s) => ({ label: s.name, target: { kind: 'faith' as const, id: s.id } })),
            { label: 'Faiths & Schisms Guide', target: { kind: 'guide', id: 'faith-schisms' } },
          ])}
        </article>
      );
    }

    if (entry.kind === 'trait') {
      const t = TRAITS[entry.id as TraitId];
      if (!t) return <p className="text-xs text-[#CBB794]">Trait not found.</p>;
      const opp = t.oppositeId ? TRAITS[t.oppositeId] : null;
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: t.accentColor }} />
              <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{t.name}</h3>
            </div>
            <div className="text-[11px] capitalize text-[#DFBE6F]">{t.category} Trait</div>
            <p className="text-xs text-[#DECBA9] leading-relaxed">{t.description}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(t.modifiers).map(([k, v]) => (
              <div key={k} className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
                <div className="text-[10px] uppercase text-[#B9A484]">{k}</div>
                <div className={`text-sm font-mono-num font-bold ${(v as number) >= 0 ? 'text-[#8AD39A]' : 'text-[#F0ABA1]'}`}>
                  {(v as number) >= 0 ? '+' : ''}{v}
                </div>
              </div>
            ))}
            {typeof t.vassalOpinion === 'number' && (
              <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
                <div className="text-[10px] uppercase text-[#B9A484]">Vassal Opinion</div>
                <div className={`text-sm font-mono-num font-bold ${t.vassalOpinion >= 0 ? 'text-[#8AD39A]' : 'text-[#F0ABA1]'}`}>
                  {t.vassalOpinion >= 0 ? '+' : ''}{t.vassalOpinion}
                </div>
              </div>
            )}
            {typeof t.monthlyPiety === 'number' && (
              <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
                <div className="text-[10px] uppercase text-[#B9A484]">Monthly Piety</div>
                <div className={`text-sm font-mono-num font-bold ${t.monthlyPiety >= 0 ? 'text-[#8AD39A]' : 'text-[#F0ABA1]'}`}>
                  {t.monthlyPiety >= 0 ? '+' : ''}{t.monthlyPiety}
                </div>
              </div>
            )}
            {typeof t.dreadGain === 'number' && (
              <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
                <div className="text-[10px] uppercase text-[#B9A484]">Dread Bonus</div>
                <div className="text-sm font-mono-num font-bold text-[#DFBE6F]">+{t.dreadGain}</div>
              </div>
            )}
          </div>

          {renderRelatedChips([
            ...(opp ? [{ label: `Opposite: ${opp.name}`, target: { kind: 'trait' as const, id: opp.id } }] : []),
            { label: 'Marriage & Succession', target: { kind: 'guide', id: 'marriage-succession' } },
            { label: 'Council & Stress', target: { kind: 'guide', id: 'council-intrigue' } },
          ])}
        </article>
      );
    }

    if (entry.kind === 'building') {
      const b = BUILDINGS[entry.id as BuildingType];
      if (!b) return <p className="text-xs text-[#CBB794]">Building not found.</p>;
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{b.name}</h3>
            <p className="text-xs text-[#DECBA9]">{b.description}</p>
            <div className="text-xs font-mono-num text-[#DFBE6F]">
              Base Cost: {b.baseCost} Gold · Build Time: {b.buildMonths} Months
            </div>
          </div>

          <div className="rounded-xl border border-[#5D4126] bg-[#241810] p-3.5 overflow-x-auto">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F] mb-2">
              Level 1–4 Scaling Preview
            </h4>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-[#B9A484] border-b border-[#4B3420]">
                  <th className="py-1 pr-3">Level</th>
                  <th className="py-1 pr-3">Tax</th>
                  <th className="py-1 pr-3">Levies</th>
                  <th className="py-1 pr-3">Fort</th>
                  <th className="py-1 pr-3">Dev Growth</th>
                  <th className="py-1">Piety</th>
                </tr>
              </thead>
              <tbody className="font-mono-num text-[#FBF4E2]">
                {[1, 2, 3, 4].map((lvl) => (
                  <tr key={lvl} className="border-b border-[#3A281B]/60 last:border-0">
                    <td className="py-1.5 pr-3 font-bold text-[#DFBE6F]">Lvl {lvl}</td>
                    <td className="py-1.5 pr-3">+{(b.taxBonusPerLevel * lvl).toFixed(2)}</td>
                    <td className="py-1.5 pr-3">+{b.leviesBonusPerLevel * lvl}</td>
                    <td className="py-1.5 pr-3">+{b.fortBonusPerLevel * lvl}</td>
                    <td className="py-1.5 pr-3">+{(b.devGrowthPerLevel * lvl).toFixed(2)}</td>
                    <td className="py-1.5">+{(b.pietyPerLevel * lvl).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-[#476E4A] bg-[#18251A] p-3.5 text-xs text-[#C6E3CC]">
            <strong className="text-[#8AD39A]">Strategy:</strong> {BUILDING_STRATEGY_NOTES[b.type] || 'Upgrade in high-control capital provinces first.'}
          </div>

          {renderRelatedChips([
            { label: 'Economy & Trade Guide', target: { kind: 'guide', id: 'economy-trade' } },
          ])}
        </article>
      );
    }

    if (entry.kind === 'maa') {
      const m = MEN_AT_ARMS_CATALOG[entry.id as MenAtArmsType];
      if (!m) return <p className="text-xs text-[#CBB794]">Regiment not found.</p>;
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{m.name}</h3>
            <p className="text-xs text-[#DECBA9]">{m.description}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono-num">
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Recruit Cost</div>
              <div className="text-sm font-bold text-[#DFBE6F]">{m.recruitCost} Gold</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Monthly Upkeep</div>
              <div className="text-sm font-bold text-[#F0ABA1]">{m.monthlyUpkeep} Gold/m</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Men per Rank</div>
              <div className="text-sm font-bold text-[#FBF4E2]">{m.menPerRank}</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Damage</div>
              <div className="text-sm font-bold text-[#8AD39A]">{m.damage}</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Toughness</div>
              <div className="text-sm font-bold text-[#FBF4E2]">{m.toughness}</div>
            </div>
            <div className="rounded-lg border border-[#5D4126] bg-[#1F140E] p-2.5">
              <div className="text-[10px] text-[#B9A484]">Siege Power</div>
              <div className="text-sm font-bold text-[#DFBE6F]">{m.siegePower}</div>
            </div>
          </div>
          <div className="rounded-xl border border-[#476E4A] bg-[#18251A] p-3.5 text-xs text-[#C6E3CC]">
            <strong className="text-[#8AD39A]">Combat Role:</strong> {MAA_ROLE_NOTES[m.type] || m.description}
          </div>
          {renderRelatedChips([{ label: 'Warfare & Sieges Guide', target: { kind: 'guide', id: 'warfare-sieges' } }])}
        </article>
      );
    }

    if (entry.kind === 'law') {
      const l = ENCYCLOPEDIA_LAWS.find((item) => item.id === entry.id);
      if (!l) return <p className="text-xs text-[#CBB794]">Law not found.</p>;
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#DFBE6F]">{l.group}</div>
            <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{l.title}</h3>
            <p className="text-xs text-[#E6C98B]">{l.subtitle}</p>
            <p className="text-xs text-[#DECBA9] leading-relaxed">{l.summary}</p>
          </div>
          <div className="rounded-xl border border-[#5D4126] bg-[#261A12] p-3.5 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">Effects</h4>
            <ul className="space-y-1 pl-4 list-disc text-xs text-[#F2E3C4]">
              {l.effects.map((ef) => (
                <li key={ef}>{ef}</li>
              ))}
            </ul>
            <div className="text-xs text-[#CBB794] pt-1">
              <strong className="text-[#FBF4E2]">Requirements:</strong> {l.requirements}
            </div>
          </div>
          <div className="rounded-xl border border-[#476E4A] bg-[#18251A] p-3.5 text-xs text-[#C6E3CC]">
            <strong className="text-[#8AD39A]">Strategy:</strong> {l.strategy}
          </div>
          {renderRelatedChips(l.related)}
        </article>
      );
    }

    if (entry.kind === 'era') {
      const er = ENCYCLOPEDIA_ERAS.find((item) => item.id === entry.id);
      if (!er) return <p className="text-xs text-[#CBB794]">Era not found.</p>;
      return (
        <article className="space-y-4">
          <div className="rounded-xl border border-[#C89B3C] bg-[#2C1E14] p-4 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#DFBE6F]">{er.yearLabel} · {er.subtitle}</div>
            <h3 className="font-display text-lg font-bold text-[#FBF4E2]">{er.title}</h3>
            <p className="text-xs text-[#DECBA9] leading-relaxed">{er.summary}</p>
          </div>

          <div className="rounded-xl border border-[#5D4126] bg-[#261A12] p-3.5 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">Key Features</h4>
            <ul className="space-y-1 pl-4 list-disc text-xs text-[#F2E3C4]">
              {er.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">Major Powers</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {er.majorPowers.map((mp) => (
                <div key={mp.name} className="rounded-xl border border-[#5D4126] bg-[#241810] p-3 space-y-1">
                  <div className="text-xs font-bold text-[#FBF4E2]">{mp.name}</div>
                  <div className="text-[10px] text-[#DFBE6F]">{mp.region}</div>
                  <p className="text-[11px] text-[#CBB794]">{mp.note}</p>
                </div>
              ))}
            </div>
          </div>

          {er.regions && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                Seven Kingdoms &amp; Frontier Regions ({er.regions.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {er.regions.map((rg) => (
                  <div key={rg.name} className="rounded-xl border border-[#5D4126] bg-[#1F140E] p-2.5 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FBF4E2]">{rg.name}</span>
                      <span className="text-[10px] text-[#DFBE6F]">{rg.seat}</span>
                    </div>
                    <div className="text-[10px] text-[#E6C98B]">{rg.house}</div>
                    <p className="text-[11px] text-[#CBB794]">{rg.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#5D4126] bg-[#241810] p-3.5 text-xs text-[#DECBA9]">
            <strong className="text-[#DFBE6F]">Faith Landscape:</strong> {er.faithContext}
          </div>

          <div className="rounded-xl border border-[#476E4A] bg-[#18251A] p-3.5 space-y-1.5">
            <div className="text-xs font-bold text-[#8AD39A]">Starting Strategy Tips</div>
            <ul className="space-y-1 pl-4 list-disc text-xs text-[#C6E3CC]">
              {er.startingTips.map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ul>
          </div>

          {renderRelatedChips(er.related)}
        </article>
      );
    }

    return null;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-4xl max-h-[90dvh] rounded-2xl border-2 border-[#C89B3C] bg-[#21160F] text-[#FBF4E2] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#4B3420] bg-[#2B1D14] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {activeEntry ? (
              <button
                type="button"
                data-ui-sfx="tab"
                onClick={goBack}
                className="w-8 h-8 rounded-lg bg-[#3F2A1A] border border-[#C89B3C] flex items-center justify-center shrink-0 hover:bg-[#523722] cursor-pointer"
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4 text-[#DFBE6F]" />
              </button>
            ) : (
              <div className="w-8 h-8 rounded-lg bg-[#3F2A1A] border border-[#C89B3C] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4 text-[#DFBE6F]" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#FBF4E2] truncate">
                {activeEntry ? 'Encyclopedia Entry' : 'Royal Encyclopedia & Game Guides'}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-[#CBB794] truncate">
                {activeEntry
                  ? `Tap Back to return · ${history.length} step${history.length === 1 ? '' : 's'} deep`
                  : `Click any entry for full details · ${allEvents.length} Events · ${ENCYCLOPEDIA_GUIDES.length} Guides`}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-ui-sfx="close"
            onClick={() => {
              gameAudio.playParchmentTap();
              onClose();
            }}
            className="p-2 rounded-lg text-[#CBB794] hover:bg-[#3B281B] hover:text-[#FBF4E2] cursor-pointer shrink-0"
            aria-label="Close Encyclopedia"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation & Search */}
        <div className="px-3.5 py-2.5 border-b border-[#4B3420] bg-[#1C120C] flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between shrink-0">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
            {tabs.map((tab) => {
              const active = !activeEntry && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-ui-sfx="tab"
                  onClick={() => switchTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#C89B3C] text-[#1A110B]'
                      : 'bg-[#2A1D13] text-[#DECBA9] hover:bg-[#3A271B]'
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {!activeEntry && (
            <div className="relative flex-1 sm:max-w-[240px]">
              <Search className="w-3.5 h-3.5 text-[#B9A484] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search guides, events, faiths..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#2A1D13] border border-[#5D4126] text-xs text-[#FBF4E2] placeholder:text-[#9E8B6E] focus:outline-none focus:border-[#DFBE6F]"
              />
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {activeEntry ? (
            renderDetailView(activeEntry)
          ) : (
            <>
              {activeTab === 'guides' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredGuides.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      data-ui-sfx="tab"
                      onClick={() => openEntry({ kind: 'guide', id: g.id })}
                      className="text-left rounded-xl border border-[#6B4D2B] hover:border-[#DFBE6F] bg-[#281B12] hover:bg-[#322217] p-3.5 space-y-2 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#DFBE6F]">
                            {g.category} · {g.readTime}
                          </div>
                          <h3 className="text-sm font-bold text-[#FBF4E2] mt-0.5">{g.title}</h3>
                          <p className="text-[11px] text-[#E6C98B]">{g.subtitle}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#DFBE6F] shrink-0 mt-1" />
                      </div>
                      <p className="text-xs text-[#CBB794] leading-relaxed line-clamp-2">{g.summary}</p>
                    </button>
                  ))}
                  {filteredGuides.length === 0 && (
                    <p className="text-center text-xs text-[#B9A484] py-8 md:col-span-2">
                      No guides match “{query}”.
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'events' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#C89B3C] bg-[#2D1E13] p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#DFBE6F]">
                        Clickable Events Codex ({CK2_EVENT_TEMPLATES.length} CK2 Base + {AGOT_EVENT_TEMPLATES.length} AGOT Westeros)
                      </div>
                      <p className="text-[11px] text-[#DECBA9]">
                        Click any event family to filter, or tap any title to inspect its full text and choices.
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {(
                        [
                          { id: 'all', label: `All (${allEvents.length})` },
                          { id: 'agot', label: `AGOT (${AGOT_EVENT_TEMPLATES.length})` },
                          { id: 'ck2', label: `CK2 (${CK2_EVENT_TEMPLATES.length})` },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setEventSource(opt.id);
                            setSelectedFamily('all');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            eventSource === opt.id
                              ? 'bg-[#C89B3C] text-[#1A110B]'
                              : 'bg-[#1F140E] text-[#DECBA9] hover:bg-[#3A271B]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clickable Family Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {visibleFamilies.map((fam) => {
                      const active = selectedFamily === fam.name;
                      return (
                        <button
                          key={`${fam.id}_${fam.name}`}
                          type="button"
                          onClick={() => setSelectedFamily(active ? 'all' : fam.name)}
                          className={`text-left rounded-xl border p-2.5 space-y-0.5 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#DFBE6F] bg-[#3B291B]'
                              : 'border-[#5D4126] bg-[#281B12] hover:border-[#9E7843]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#FBF4E2] truncate">{fam.name}</span>
                            <span className="text-[10px] font-mono-num font-bold text-[#DFBE6F] shrink-0">{fam.count}</span>
                          </div>
                          <p className="text-[10px] text-[#CBB794] line-clamp-2">{fam.description}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Clickable Events Index */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                        {selectedFamily === 'all' ? 'All Matching Events' : selectedFamily} ({filteredEvents.length})
                      </h3>
                      {selectedFamily !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setSelectedFamily('all')}
                          className="text-[11px] text-[#DFBE6F] underline cursor-pointer"
                        >
                          Show All Families
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                      {filteredEvents.map((ev) => (
                        <button
                          key={`${ev.source}_${ev.family}_${ev.title}`}
                          type="button"
                          data-ui-sfx="tab"
                          onClick={() => openEntry({ kind: 'event', source: ev.source, title: ev.title })}
                          className="text-left rounded-lg border border-[#4B3420] hover:border-[#DFBE6F] bg-[#1F140E] hover:bg-[#2C1E14] px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <span className="text-[#FBF4E2] truncate font-medium">
                            {ev.isRare ? '★ ' : ''}
                            {ev.title}
                          </span>
                          <span className={`text-[10px] shrink-0 font-semibold ${ev.source === 'agot' ? 'text-[#F0ABA1]' : 'text-[#DFBE6F]'}`}>
                            {ev.source === 'agot' ? 'AGOT' : 'CK2'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'faiths' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#C89B3C] bg-[#2D1E13] p-3.5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#DFBE6F]">
                      <Sparkles className="w-4 h-4" />
                      <span>Nicene Christianity Family Tree (Shared Creed of Nicaea, 325 / 381 AD)</span>
                    </div>
                    <p className="text-[11px] text-[#DECBA9] leading-relaxed">
                      Click any faith card below to open its full doctrine sheet, Holy Sites, and live hostility matrix.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => openEntry({ kind: 'faith', id: 'Oriental Orthodox' })}
                        className="text-left rounded-lg bg-[#1F140E] border border-[#7D3A65] hover:border-[#E6A3CE] p-2.5 cursor-pointer"
                      >
                        <div className="font-bold text-[#E6A3CE]">Oriental Orthodox (451 AD+) →</div>
                        <div className="text-[#CBB794]">Miaphysite Nicene branch: Egypt, Syria, Armenia &amp; Iberia.</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEntry({ kind: 'faith', id: 'Chalcedonian Christianity' })}
                        className="text-left rounded-lg bg-[#1F140E] border border-[#A84032] hover:border-[#F0ABA1] p-2.5 cursor-pointer"
                      >
                        <div className="font-bold text-[#F0ABA1]">Chalcedonian Christianity (451–1054 AD) →</div>
                        <div className="text-[#CBB794]">Splits at 1054 into Roman Catholic &amp; Greek Orthodox.</div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredFaiths.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        data-ui-sfx="tab"
                        onClick={() => openEntry({ kind: 'faith', id: f.id })}
                        className="text-left rounded-xl border border-[#6B4D2B] hover:border-[#DFBE6F] bg-[#281B12] hover:bg-[#322217] p-3.5 space-y-2 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-3 h-3 rounded-full shrink-0 border border-white/30" style={{ backgroundColor: f.color }} />
                            <h3 className="text-sm font-bold text-[#FBF4E2] truncate">{f.name}</h3>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#DFBE6F] shrink-0" />
                        </div>
                        {f.parentFaith && (
                          <div className="text-[10px] text-[#E6C98B] font-medium">Heritage: {f.parentFaith}</div>
                        )}
                        <p className="text-[11px] text-[#DECBA9] line-clamp-2">{f.description}</p>
                        <div className="text-[10px] font-semibold text-[#8AD39A]">{f.bonusesSummary}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'traits' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                        Title Ranks Across Traditions
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px] text-left">
                          <thead>
                            <tr className="text-[#B9A484] border-b border-[#4B3420]">
                              <th className="py-1 pr-2">Tier</th>
                              <th className="py-1 pr-2">Christian</th>
                              <th className="py-1 pr-2">Islamic</th>
                              <th className="py-1 pr-2">Zoroastrian</th>
                              <th className="py-1">Westeros</th>
                            </tr>
                          </thead>
                          <tbody className="text-[#DECBA9]">
                            {RANK_EQUIVALENTS.map((r) => (
                              <tr key={r.tier} className="border-b border-[#3A281B]/60 last:border-0">
                                <td className="py-1.5 pr-2 font-bold text-[#FBF4E2]">{r.tier}</td>
                                <td className="py-1.5 pr-2">{r.christian}</td>
                                <td className="py-1.5 pr-2">{r.islamic}</td>
                                <td className="py-1.5 pr-2">{r.zoroastrian}</td>
                                <td className="py-1.5">{r.westeros}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                        Laws &amp; Succession (Click for Details)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {filteredLaws.map((law) => (
                          <button
                            key={law.id}
                            type="button"
                            data-ui-sfx="tab"
                            onClick={() => openEntry({ kind: 'law', id: law.id })}
                            className="text-left rounded-lg border border-[#5D4126] hover:border-[#DFBE6F] bg-[#1F140E] px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-[10px] text-[#DFBE6F]">{law.group}</div>
                              <div className="text-[11px] font-bold text-[#FBF4E2] truncate">{law.title}</div>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-[#DFBE6F] shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                        Character Traits ({traitList.length})
                      </h3>
                      <div className="flex flex-wrap gap-1">
                        {['all', 'personality', 'education', 'congenital', 'commander', 'health'].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setTraitCategory(cat)}
                            className={`px-2 py-1 rounded text-[10px] font-semibold capitalize cursor-pointer ${
                              traitCategory === cat
                                ? 'bg-[#C89B3C] text-[#1A110B]'
                                : 'bg-[#2E2015] text-[#CBB794] hover:bg-[#3B281B]'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {traitList.map((t) => {
                        const mods = Object.entries(t.modifiers)
                          .map(([k, v]) => `${k.slice(0, 3).toUpperCase()} ${(v as number) >= 0 ? '+' : ''}${v}`)
                          .join(' · ');
                        return (
                          <button
                            key={t.id}
                            type="button"
                            data-ui-sfx="tab"
                            onClick={() => openEntry({ kind: 'trait', id: t.id })}
                            className="text-left rounded-xl border border-[#5D4126] hover:border-[#DFBE6F] bg-[#281B12] hover:bg-[#322217] p-2.5 space-y-1 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#FBF4E2] flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: t.accentColor }} />
                                {t.name}
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 text-[#DFBE6F] shrink-0" />
                            </div>
                            <p className="text-[11px] text-[#CBB794] line-clamp-2">{t.description}</p>
                            {mods && <div className="text-[10px] font-mono-num text-[#DFBE6F]">{mods}</div>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'world' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {ENCYCLOPEDIA_ERAS.map((er) => (
                      <button
                        key={er.id}
                        type="button"
                        data-ui-sfx="tab"
                        onClick={() => openEntry({ kind: 'era', id: er.id })}
                        className="text-left rounded-xl border border-[#6B4D2B] hover:border-[#DFBE6F] bg-[#281B12] hover:bg-[#322217] p-3.5 space-y-1.5 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#DFBE6F]">{er.title}</span>
                          <ChevronRight className="w-4 h-4 text-[#DFBE6F] shrink-0" />
                        </div>
                        <div className="text-[10px] text-[#E6C98B]">{er.subtitle}</div>
                        <p className="text-[11px] text-[#DECBA9] leading-relaxed line-clamp-3">{er.summary}</p>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                      <Coins className="w-3.5 h-3.5" />
                      <span>Province Buildings ({buildingList.length})</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {buildingList.map((b) => (
                        <button
                          key={b.type}
                          type="button"
                          data-ui-sfx="tab"
                          onClick={() => openEntry({ kind: 'building', id: b.type })}
                          className="text-left rounded-xl border border-[#5D4126] hover:border-[#DFBE6F] bg-[#281B12] hover:bg-[#322217] p-3 space-y-1 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#FBF4E2]">{b.name}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#DFBE6F] shrink-0" />
                          </div>
                          <div className="text-[10px] font-mono-num text-[#DFBE6F]">
                            {b.baseCost}g · {b.buildMonths}m
                          </div>
                          <p className="text-[11px] text-[#CBB794] line-clamp-2">{b.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                      <Swords className="w-3.5 h-3.5" />
                      <span>Men-at-Arms Regiments ({maaList.length})</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {maaList.map((m) => (
                        <button
                          key={m.type}
                          type="button"
                          data-ui-sfx="tab"
                          onClick={() => openEntry({ kind: 'maa', id: m.type })}
                          className="text-left rounded-xl border border-[#5D4126] hover:border-[#DFBE6F] bg-[#281B12] hover:bg-[#322217] p-3 space-y-1 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#FBF4E2]">{m.name}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#DFBE6F] shrink-0" />
                          </div>
                          <div className="text-[10px] font-mono-num text-[#DFBE6F]">
                            {m.recruitCost}g · {m.monthlyUpkeep}g/m · {m.menPerRank}/rank
                          </div>
                          <p className="text-[11px] text-[#CBB794] line-clamp-2">{m.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
