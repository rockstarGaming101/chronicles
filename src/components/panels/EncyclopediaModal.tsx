import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Crown,
  Flame,
  Landmark,
  Search,
  Shield,
  Swords,
  X,
  Users,
  Coins,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { FAITH_CATALOG } from '../../data/faiths';
import { TRAITS } from '../../data/traits';
import { BUILDINGS, MEN_AT_ARMS_CATALOG } from '../../data/buildings';
import { CK2_EVENT_TEMPLATES, getCk2EventFamilySummaries } from '../../data/ck2Events';
import { gameAudio } from '../../utils/audio';

type EncyclopediaTab = 'guides' | 'events' | 'faiths' | 'traits' | 'world';

interface EncyclopediaModalProps {
  onClose: () => void;
  initialTab?: EncyclopediaTab;
}

interface GuideArticle {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  points: string[];
}

const GAME_GUIDES: GuideArticle[] = [
  {
    id: 'getting-started',
    title: 'Getting Started & Choosing Your Era',
    subtitle: '452 AD · 1066 AD · 298 AC Westeros',
    icon: Compass,
    points: [
      'Choose an era on the New Game screen: 452 AD (Late Antiquity after Chalcedon), 1066 AD (Norman Conquest & Seljuk rise), or 298 AC (Westeros, with no faith system).',
      'Click any province on the map, pick a Feudal Tier (County, Duchy, Kingdom, or Empire), and play directly as that Count, Duke, King, or Emperor.',
      'Use the top-bar Pause/Play button and speed toggles (1×, 2×, 3×) to pace your campaign. The game auto-saves locally and also provides manual save slots.',
    ],
  },
  {
    id: 'feudal-hierarchy',
    title: 'Feudal Hierarchy, Titles & Domain',
    subtitle: 'Baron → Count → Duke → King → Emperor',
    icon: Crown,
    points: [
      'Every province rolls up cleanly into Duchy, Kingdom, and Empire de jure titles. Keep direct holdings within your Domain Limit to avoid tax and levy penalties.',
      'Holding more than 2 Duchy titles triggers the Too Many Duchies opinion penalty with vassals. Grant spare duchies or counties from the Realm tab to loyal nobles.',
      'To create or usurp higher ranks you must rule enough realm provinces (Duke: 2, King: 7, Emperor: 16) and spend Gold and Prestige.',
    ],
  },
  {
    id: 'marriage-succession',
    title: 'Marriage, Betrothal & Succession',
    subtitle: 'Patrilineal · Matrilineal · Coming of Age',
    icon: Users,
    points: [
      'Marriages are strictly between male and female partners, and close-kin unions are blocked. Choose Patrilineal (children join father’s house) or Matrilineal (children join mother’s house).',
      'Children under age 16 cannot marry directly — arrange a CK2-style Betrothal instead. Once both reach 16, a coming-of-age event lets you honor the vow or break it (costing Prestige and opinion).',
      'Assign guardians and education focuses to heirs in the Dynasty tab, manage stress below 300, and shift succession laws (Partition → Primogeniture) as Crown Authority rises.',
    ],
  },
  {
    id: 'economy-trade',
    title: 'Economy, Buildings & Trade Routes',
    subtitle: 'Solidi · Development · Control · Merchants',
    icon: Coins,
    points: [
      'Open any owned county on the map to build keeps, barracks, forums, basilicas, granaries, or siege yards. Higher Development and Control boost monthly tax and levies.',
      'In the Trade tab, construct Trade Posts, recruit Merchants, and establish overland or maritime routes along historic corridors like the Silk Road and Mare Nostrum.',
      'Enable Armed Caravan escorts on profitable routes to reduce disruption risk during wars or banditry, and use Trade Embargoes against rival realms in Diplomacy.',
    ],
  },
  {
    id: 'war-diplomacy',
    title: 'Warfare, Armies & Diplomacy',
    subtitle: 'Casus Belli · Sieges · Alliances · Hooks',
    icon: Swords,
    points: [
      'Before declaring war you need a Casus Belli (Claim, Duchy Conquest, Holy War, Liberty, or Independence). Raise your levies and recruit Men-at-Arms in the Military tab.',
      'March armies across adjacent counties (or tap a province on the map) to defeat enemy hosts and besiege forts. Reach high Warscore to enforce peace demands.',
      'Forge Alliances, Non-Aggression Pacts, Defensive Pacts, Tributaries, or Ward Exchanges in Diplomacy. Weak or Strong Hooks let you force reluctant rulers to agree.',
    ],
  },
  {
    id: 'council-intrigue',
    title: 'Council, Schemes & Religion',
    subtitle: '5 Seats · Secrets · Piety & Schisms',
    icon: ScrollText,
    points: [
      'Assign skilled nobles to Chancellor, Marshal, Steward, Spymaster, and Chaplain. Their active tasks fabricate claims, raise control, boost taxes, uncover secrets, and convert counties.',
      'Use hostile and friendly schemes (Murder, Sway, Befriend, Seduce, Fabricate Hook) to reshape courts without open war. Imprisoned rivals can be ransomed, converted, banished, or executed.',
      'In historical eras, faith unity affects opinion and Holy Sites grant ruler bonuses. After 451 AD, Chalcedonian and Oriental Orthodox share Nicene Christianity heritage, and in 1054 AD Chalcedonian splits into Roman Catholic and Greek Orthodox.',
    ],
  },
];

const RANK_EQUIVALENTS = [
  { tier: 'Count', christian: 'Count / Countess', islamic: 'Sheikh / Sheikha', zoroastrian: 'Marzban' },
  { tier: 'Duke', christian: 'Duke / Duchess', islamic: 'Emir / Emira', zoroastrian: 'Satrap' },
  { tier: 'King', christian: 'King / Queen', islamic: 'Sultan (Caliph if Head)', zoroastrian: 'Shah' },
  { tier: 'Emperor', christian: 'Emperor / Empress', islamic: 'Badshah (Caliph if Head)', zoroastrian: 'Shahanshah' },
];

const CROWN_AUTHORITY_GUIDE = [
  { level: 'Level 1', name: 'Autonomous Vassals', effect: 'Minimal taxes and levies; vassals enjoy wide freedom.' },
  { level: 'Level 2', name: 'Limited Authority', effect: 'Unlocks title revocation and slightly stronger realm taxes.' },
  { level: 'Level 3', name: 'High Authority', effect: 'Curbs internal vassal wars and unlocks stronger succession laws.' },
  { level: 'Level 4', name: 'Absolute Authority', effect: 'Maximum vassal obligations and heir designation control (-opinion).' },
];

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({
  onClose,
  initialTab = 'guides',
}) => {
  const [activeTab, setActiveTab] = useState<EncyclopediaTab>(initialTab);
  const [query, setQuery] = useState<string>('');
  const [traitCategory, setTraitCategory] = useState<string>('all');

  const q = query.trim().toLowerCase();

  const filteredGuides = useMemo(() => {
    if (!q) return GAME_GUIDES;
    return GAME_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.points.some((p) => p.toLowerCase().includes(q))
    );
  }, [q]);

  const filteredFaiths = useMemo(() => {
    if (!q) return FAITH_CATALOG;
    return FAITH_CATALOG.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.family.toLowerCase().includes(q) ||
        (f.parentFaith || '').toLowerCase().includes(q) ||
        (f.splitNote || '').toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.tenets.some((t) => t.toLowerCase().includes(q))
    );
  }, [q]);

  const traitList = useMemo(() => {
    const all = Object.values(TRAITS);
    return all.filter((t) => {
      if (traitCategory !== 'all' && t.category !== traitCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [q, traitCategory]);

  const buildingList = useMemo(() => {
    const all = Object.values(BUILDINGS);
    if (!q) return all;
    return all.filter(
      (b) => b.name.toLowerCase().includes(q) || b.description.toLowerCase().includes(q)
    );
  }, [q]);

  const maaList = useMemo(() => {
    const all = Object.values(MEN_AT_ARMS_CATALOG);
    if (!q) return all;
    return all.filter(
      (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
    );
  }, [q]);

  const eventFamilies = useMemo(() => getCk2EventFamilySummaries(), []);
  const filteredEvents = useMemo(() => {
    if (!q) return CK2_EVENT_TEMPLATES;
    return CK2_EVENT_TEMPLATES.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.family.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q)
    );
  }, [q]);

  const tabs: { id: EncyclopediaTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'guides', label: 'Guides', icon: Compass },
    { id: 'events', label: `Events (${CK2_EVENT_TEMPLATES.length}+)`, icon: ScrollText },
    { id: 'faiths', label: 'Faiths', icon: Flame },
    { id: 'traits', label: 'Traits & Laws', icon: Shield },
    { id: 'world', label: 'Eras & Realm', icon: Landmark },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-4xl max-h-[90dvh] rounded-2xl border-2 border-[#C89B3C] bg-[#21160F] text-[#FBF4E2] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#4B3420] bg-[#2B1D14] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#3F2A1A] border border-[#C89B3C] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#DFBE6F]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#FBF4E2] truncate">
                Royal Encyclopedia &amp; Game Guides
              </h2>
              <p className="text-[10px] sm:text-[11px] text-[#CBB794] truncate">
                Offline reference · Mechanics, Faith Lineage, Traits, Laws &amp; Eras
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
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-ui-sfx="tab"
                  onClick={() => setActiveTab(tab.id)}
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

          <div className="relative flex-1 sm:max-w-[240px]">
            <Search className="w-3.5 h-3.5 text-[#B9A484] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides, faiths, traits..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#2A1D13] border border-[#5D4126] text-xs text-[#FBF4E2] placeholder:text-[#9E8B6E] focus:outline-none focus:border-[#DFBE6F]"
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {activeTab === 'guides' && (
            <div className="space-y-3">
              {filteredGuides.map((g) => (
                <article
                  key={g.id}
                  className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#3B2618] border border-[#8D6838] flex items-center justify-center shrink-0">
                      <g.icon className="w-4 h-4 text-[#DFBE6F]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#FBF4E2]">{g.title}</h3>
                      <p className="text-[11px] text-[#DFBE6F]">{g.subtitle}</p>
                    </div>
                  </div>
                  <ul className="space-y-1.5 pl-4 list-disc text-xs text-[#DECBA9] leading-relaxed">
                    {g.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </article>
              ))}
              {filteredGuides.length === 0 && (
                <p className="text-center text-xs text-[#B9A484] py-8">No guides match “{query}”.</p>
              )}
            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#C89B3C] bg-[#2D1E13] p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-[#DFBE6F]">
                  CK2-Style Event Codex ({CK2_EVENT_TEMPLATES.length} Core Events + Realm, War, Schism &amp; Era Chains)
                </div>
                <p className="text-[11px] text-[#DECBA9] leading-relaxed">
                  Covers all 14 base-game medieval event families: fairs, feasts, hunts, tournaments, courtly life,
                  romance &amp; family, childhood education, intrigue, religion &amp; heresy, realm economy, warfare,
                  health &amp; aging, rare classics, and trait pulses. Faith events hide automatically in Westeros (298 AC).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {eventFamilies.map((fam) => (
                  <div key={fam.id} className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FBF4E2]">{fam.name}</span>
                      <span className="text-[10px] font-mono-num font-bold text-[#DFBE6F]">{fam.count}</span>
                    </div>
                    <p className="text-[11px] text-[#CBB794] leading-snug">{fam.description}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                  Event Titles Index ({filteredEvents.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  {filteredEvents.map((ev) => (
                    <div
                      key={`${ev.family}_${ev.title}`}
                      className="rounded-lg border border-[#4B3420] bg-[#1F140E] px-2.5 py-1.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-[#FBF4E2] truncate">
                        {ev.isRare ? '★ ' : ''}
                        {ev.title}
                      </span>
                      <span className="text-[10px] text-[#B9A484] shrink-0">{ev.category}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'faiths' && (
            <div className="space-y-4">
              {/* Clear Nicene Christianity Lineage Diagram */}
              <div className="rounded-xl border border-[#C89B3C] bg-[#2D1E13] p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#DFBE6F]">
                  <Sparkles className="w-4 h-4" />
                  <span>Nicene Christianity Family Tree (Shared Creed of Nicaea, 325 / 381 AD)</span>
                </div>
                <p className="text-[11px] text-[#DECBA9] leading-relaxed">
                  Both <strong>Oriental Orthodox</strong> and <strong>Chalcedonian Christianity</strong> are branches of{' '}
                  <strong>Nicene Christianity</strong>. After the <strong>Council of Chalcedon (451 AD)</strong> they walked separate paths;
                  in <strong>1054 AD</strong>, the Great Schism further divides Chalcedonian Christianity into{' '}
                  <strong>Roman Catholic</strong> and <strong>Greek Orthodox</strong>.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="rounded-lg bg-[#1F140E] border border-[#7D3A65] p-2.5">
                    <div className="font-bold text-[#E6A3CE]">Oriental Orthodox (451 AD+)</div>
                    <div className="text-[#CBB794]">Non-Chalcedonian Miaphysite wing of Nicene Christianity: Alexandria, Egypt, Syria, Armenia &amp; Iberia.</div>
                  </div>
                  <div className="rounded-lg bg-[#1F140E] border border-[#A84032] p-2.5">
                    <div className="font-bold text-[#F0ABA1]">Chalcedonian Christianity (451–1054 AD)</div>
                    <div className="text-[#CBB794]">Rome &amp; Constantinople united; splits in 1054 into <strong>Roman Catholic</strong> (West) &amp; <strong>Greek Orthodox</strong> (East).</div>
                  </div>
                </div>
              </div>

              {/* Faith Entries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredFaiths.map((f) => (
                  <article
                    key={f.id}
                    className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-white/30"
                          style={{ backgroundColor: f.color }}
                        />
                        <h3 className="text-sm font-bold text-[#FBF4E2] truncate">{f.name}</h3>
                      </div>
                      <span className="text-[10px] font-semibold text-[#DFBE6F] shrink-0">{f.family}</span>
                    </div>

                    {f.parentFaith && (
                      <div className="text-[10px] text-[#E6C98B] font-medium">
                        Heritage: <strong>{f.parentFaith}</strong>
                        {f.splitNote ? ` · ${f.splitNote}` : ''}
                      </div>
                    )}

                    <p className="text-[11px] text-[#DECBA9] leading-relaxed">{f.description}</p>

                    <div className="text-[10px] text-[#CBB794] space-y-0.5 pt-1 border-t border-[#4B3420]">
                      <div>Head: <strong className="text-[#FBF4E2]">{f.headOfFaith}</strong></div>
                      <div>Tenets: <strong className="text-[#FBF4E2]">{f.tenets.join(' · ')}</strong></div>
                      <div>Bonuses: <strong className="text-[#8AD39A]">{f.bonusesSummary}</strong></div>
                      <div>
                        Marriage: {f.marriageDoctrine} · Clerical Marriage: {f.clericalMarriage} · Stance: {f.pluralism}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {filteredFaiths.length === 0 && (
                <p className="text-center text-xs text-[#B9A484] py-8">No faiths match “{query}”.</p>
              )}
            </div>
          )}

          {activeTab === 'traits' && (
            <div className="space-y-4">
              {/* Rank Equivalents & Crown Authority */}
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
                          <th className="py-1">Zoroastrian</th>
                        </tr>
                      </thead>
                      <tbody className="text-[#DECBA9]">
                        {RANK_EQUIVALENTS.map((r) => (
                          <tr key={r.tier} className="border-b border-[#3A281B]/60 last:border-0">
                            <td className="py-1.5 pr-2 font-bold text-[#FBF4E2]">{r.tier}</td>
                            <td className="py-1.5 pr-2">{r.christian}</td>
                            <td className="py-1.5 pr-2">{r.islamic}</td>
                            <td className="py-1.5">{r.zoroastrian}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                    Crown Authority Levels
                  </h3>
                  <div className="space-y-1.5 text-[11px]">
                    {CROWN_AUTHORITY_GUIDE.map((ca) => (
                      <div key={ca.level} className="flex gap-2">
                        <span className="font-mono-num font-bold text-[#DFBE6F] shrink-0">{ca.level}</span>
                        <span className="text-[#DECBA9]">
                          <strong className="text-[#FBF4E2]">{ca.name}:</strong> {ca.effect}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Traits Catalog */}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {traitList.map((t) => {
                    const mods = Object.entries(t.modifiers)
                      .map(([k, v]) => `${k.slice(0, 3).toUpperCase()} ${(v as number) >= 0 ? '+' : ''}${v}`)
                      .join(' · ');
                    return (
                      <div
                        key={t.id}
                        className="rounded-xl border border-[#5D4126] bg-[#281B12] p-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#FBF4E2] flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: t.accentColor }}
                            />
                            {t.name}
                          </span>
                          <span className="text-[10px] capitalize text-[#B9A484]">{t.category}</span>
                        </div>
                        <p className="text-[11px] text-[#CBB794] leading-snug">{t.description}</p>
                        {mods && (
                          <div className="text-[10px] font-mono-num text-[#DFBE6F]">{mods}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'world' && (
            <div className="space-y-4">
              {/* Historical Eras */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-1.5">
                  <div className="text-xs font-bold text-[#DFBE6F]">452 AD · Late Antiquity</div>
                  <p className="text-[11px] text-[#DECBA9] leading-relaxed">
                    One year after the Council of Chalcedon (451 AD): Eastern &amp; Western Rome follow{' '}
                    <strong>Chalcedonian Christianity</strong> while Egypt, Syria, Armenia &amp; Iberia follow{' '}
                    <strong>Oriental Orthodox</strong> — both under <strong>Nicene Christianity</strong>. Attila
                    threatens Ravenna while Yazdegerd II rules Persia.
                  </p>
                </div>
                <div className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-1.5">
                  <div className="text-xs font-bold text-[#DFBE6F]">1066 AD · Fate of Kingdoms</div>
                  <p className="text-[11px] text-[#DECBA9] leading-relaxed">
                    Twelve years after the Great Schism (1054 AD), Western Europe is <strong>Roman Catholic</strong>{' '}
                    and Byzantium is <strong>Greek Orthodox</strong>. William I holds England, Alp Arslan leads the
                    Seljuk Empire, and Al-Mustansir rules Fatimid Cairo.
                  </p>
                </div>
                <div className="rounded-xl border border-[#6B4D2B] bg-[#281B12] p-3.5 space-y-1.5">
                  <div className="text-xs font-bold text-[#DFBE6F]">298 AC · Westeros</div>
                  <p className="text-[11px] text-[#DECBA9] leading-relaxed">
                    Custom Seven Kingdoms map inspired by feudal intrigue: Baratheon, Stark, Lannister, Stannis,
                    Greyjoy, and Martell compete for the Iron Throne with the faith system disabled.
                  </p>
                </div>
              </div>

              {/* Buildings */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                  Province Buildings ({buildingList.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {buildingList.map((b) => (
                    <div key={b.type} className="rounded-xl border border-[#5D4126] bg-[#281B12] p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#FBF4E2]">{b.name}</span>
                        <span className="text-[10px] font-mono-num text-[#DFBE6F]">
                          {b.baseCost}g · {b.buildMonths}m
                        </span>
                      </div>
                      <p className="text-[11px] text-[#CBB794] leading-snug">{b.description}</p>
                      <div className="text-[10px] text-[#8AD39A] font-mono-num">
                        {[
                          b.taxBonusPerLevel > 0 ? `+${b.taxBonusPerLevel} Tax/lvl` : '',
                          b.leviesBonusPerLevel > 0 ? `+${b.leviesBonusPerLevel} Levies/lvl` : '',
                          b.fortBonusPerLevel > 0 ? `+${b.fortBonusPerLevel} Fort/lvl` : '',
                          b.devGrowthPerLevel > 0 ? `+${b.devGrowthPerLevel} Dev/lvl` : '',
                          b.pietyPerLevel > 0 ? `+${b.pietyPerLevel} Piety/lvl` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Men-at-Arms */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#DFBE6F]">
                  Men-at-Arms Regiments ({maaList.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {maaList.map((m) => (
                    <div key={m.type} className="rounded-xl border border-[#5D4126] bg-[#281B12] p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#FBF4E2]">{m.name}</span>
                        <span className="text-[10px] font-mono-num text-[#DFBE6F]">
                          {m.recruitCost}g · {m.monthlyUpkeep}g/m
                        </span>
                      </div>
                      <p className="text-[11px] text-[#CBB794] leading-snug">{m.description}</p>
                      <div className="text-[10px] font-mono-num text-[#DECBA9]">
                        DMG {m.damage} · TGH {m.toughness} · SIEGE {m.siegePower} · {m.menPerRank}/rank
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
