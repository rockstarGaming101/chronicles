export type EncyclopediaLinkTarget =
  | { kind: 'guide'; id: string }
  | { kind: 'faith'; id: string }
  | { kind: 'trait'; id: string }
  | { kind: 'building'; id: string }
  | { kind: 'maa'; id: string }
  | { kind: 'law'; id: string }
  | { kind: 'era'; id: string }
  | { kind: 'event'; source: 'ck2' | 'agot'; title: string };

export interface EncyclopediaSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface EncyclopediaGuideEntry {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  summary: string;
  keyStats: { label: string; value: string }[];
  sections: EncyclopediaSection[];
  mistakes: string[];
  tips: string[];
  related: { label: string; target: EncyclopediaLinkTarget }[];
}

export interface EncyclopediaLawEntry {
  id: string;
  group: 'Crown Authority' | 'Succession';
  title: string;
  subtitle: string;
  summary: string;
  effects: string[];
  requirements: string;
  strategy: string;
  related: { label: string; target: EncyclopediaLinkTarget }[];
}

export interface EncyclopediaEraEntry {
  id: string;
  title: string;
  yearLabel: string;
  subtitle: string;
  summary: string;
  highlights: string[];
  majorPowers: { name: string; region: string; note: string }[];
  faithContext: string;
  startingTips: string[];
  regions?: { name: string; house: string; seat: string; note: string }[];
  related: { label: string; target: EncyclopediaLinkTarget }[];
}

export const ENCYCLOPEDIA_GUIDES: EncyclopediaGuideEntry[] = [
  {
    id: 'getting-started',
    title: 'Campaigns, Controls & Starting Eras',
    subtitle: '452 AD · 1066 AD · 298 AC Westeros',
    category: 'Foundations',
    readTime: '4 min read',
    summary:
      'Learn how to choose a historical or Westeros start, pick your exact feudal tier, pace time smoothly, and read the province atlas without missing critical alerts.',
    keyStats: [
      { label: 'Playable Eras', value: '3 Starts (452 AD, 1066 AD, 298 AC)' },
      { label: 'Game Speeds', value: 'Paused · 1× · 2× · 3×' },
      { label: 'Save Storage', value: 'Auto-save + Manual Local Slots' },
      { label: 'Encyclopedia', value: 'In-session via Profile Icon' },
    ],
    sections: [
      {
        heading: '1. Selecting Your Start & Rank',
        body: [
          'Each era ships with its own political map, empire names, county names, rulers, and diplomatic tensions. On the New Game screen, tap any province on the canvas map to preview who rules it.',
          'You can play at any feudal tier: County (tight personal survival), Duchy (regional lord balancing counts), Kingdom (major realm politics), or Empire (continental administration).',
        ],
        bullets: [
          '452 AD: Late Antiquity one year after Chalcedon—Rome & Constantinople share Chalcedonian Christianity while Egypt, Syria, Armenia & Iberia follow Oriental Orthodox.',
          '1066 AD: High Medieval Europe after the 1054 Great Schism—Roman Catholic West, Greek Orthodox East, Norman England, Seljuk Empire & Fatimid Cairo.',
          '298 AC Westeros: Custom Seven Kingdoms atlas with royal roads, islands, The Wall, no faith system, and 91+ Westeros-specific events.',
        ],
      },
      {
        heading: '2. Reading the HUD & Atlas',
        body: [
          'The top bar tracks Gold (treasury), Prestige (fame), Piety (devotion in historical eras), Stress (0–300), and Domain count vs. limit. Tap your ruler portrait in the top-left corner at any time during a campaign to open the Profile Menu, Settings, Save/Load, and this Encyclopedia.',
          'Use the map mode switcher to inspect Realms, Kingdoms, Empires, Duchies, Counties, Faiths, or Trade Routes. Zooming in smoothly reveals smaller seat markers, road names, and county labels.',
        ],
      },
      {
        heading: '3. First Five Years Checklist',
        body: [
          'Pause on Day 1 before unpausing time. Secure alliances, fill empty Council seats, start one economical building, and check whether your ruler or heir needs a marriage or betrothal.',
        ],
        bullets: [
          'Assign your highest-stat nobles to Chancellor, Marshal, Steward, Spymaster, and Chaplain.',
          'Start an income building (Forum/Emporium or Granary) in your capital county first.',
          'Settle one immediate diplomatic pact or alliance with your strongest peaceful neighbor.',
          'Unpause on 1× or 2× speed when waiting for gold, constructions, or diplomatic replies.',
        ],
      },
    ],
    mistakes: [
      'Unpausing immediately at 3× speed before assigning Council seats or securing an heir.',
      'Declaring war while Gold is low—raised armies drain treasury monthly and lose morale in debt.',
      'Keeping captured spare provinces above your Domain Limit instead of granting them to loyal vassals.',
    ],
    tips: [
      'Pinch-zoom or use preset region buttons to inspect choke points like The Neck, the Bosporus, or Alpine passes.',
      'Keep a manual save before risky wars, Succession shifts, or Trial by Combat events.',
    ],
    related: [
      { label: 'Feudal Hierarchy & Titles', target: { kind: 'guide', id: 'feudal-hierarchy' } },
      { label: '452 AD Era Dossier', target: { kind: 'era', id: '452' } },
      { label: '1066 AD Era Dossier', target: { kind: 'era', id: '1066' } },
      { label: '298 AC Westeros Guide', target: { kind: 'guide', id: 'westeros-guide' } },
    ],
  },
  {
    id: 'feudal-hierarchy',
    title: 'Feudal Hierarchy, Titles & Domain Limit',
    subtitle: 'Baron → Count → Duke → King → Emperor',
    category: 'Realm Management',
    readTime: '5 min read',
    summary:
      'Every province rolls up cleanly into Duchy, Kingdom, and Empire de jure titles. Understanding Domain Limit, Duchy caps, and Rightful Liege bonuses keeps vassals loyal and taxes high.',
    keyStats: [
      { label: 'Duchy Minimum', value: '2 Realm Counties' },
      { label: 'Kingdom Minimum', value: '7 Realm Counties' },
      { label: 'Empire Minimum', value: '16 Realm Counties' },
      { label: 'Too Many Duchies', value: 'Penalty above 2 Duchies (-15/extra)' },
    ],
    sections: [
      {
        heading: '1. The Four-Tier Map Rollup',
        body: [
          'The world is structured strictly as Counties inside Duchies, Duchies inside Kingdoms, and Kingdoms inside Empires. Holding a higher title grants taxes, levies, and opinion authority over rightful lower vassals.',
          'You never need to personally govern every province. Your job at King and Emperor tier is keeping your core capital duchy rich and your direct Dukes satisfied.',
        ],
      },
      {
        heading: '2. Domain Limit & Vassal Grants',
        body: [
          'Your Stewardship raises how many counties you can hold personally without penalties. Exceeding your Domain Limit sharply cuts tax income and levies across direct holdings and annoys ambitious vassals.',
          'When you conquer extra land, open the Realm tab and grant surplus counties to high-Stewardship, Content, or same-dynasty nobles—never to rivals with Ambitious or Deceitful traits.',
        ],
      },
      {
        heading: '3. Creating & Usurping Higher Titles',
        body: [
          'To create a Duchy, Kingdom, or Empire you must control the required county threshold and pay Gold and Prestige. Higher tiers expand prestige gain, knight capacity, and vassal limits.',
        ],
        bullets: [
          'Keep at most 2 Duchy titles as a King or Emperor so you avoid the Too Many Duchies opinion hit.',
          'If a Duchy lies inside your de jure Kingdom, press your rightful claim or offer vassalization diplomatically before fighting.',
        ],
      },
    ],
    mistakes: [
      'Hoarding 4 or 5 Duchy titles and wondering why every Duke joins a Liberty or Claimant faction.',
      'Granting a freshly conquered border duchy to an already powerful neighbor Duke—creating a super-vassal.',
    ],
    tips: [
      'Own every county inside your primary Capital Duchy so your Steward and Development bonuses stack locally.',
      'Check Realm → Vassals regularly for low-opinion holders before factions reach ultimatum strength.',
    ],
    related: [
      { label: 'Crown Authority Laws', target: { kind: 'law', id: 'ca_3' } },
      { label: 'Ambitious Trait', target: { kind: 'trait', id: 'ambitious' } },
      { label: 'Content Trait', target: { kind: 'trait', id: 'content' } },
      { label: 'Diplomacy & Factions', target: { kind: 'guide', id: 'diplomacy-factions' } },
    ],
  },
  {
    id: 'marriage-succession',
    title: 'Marriage, Betrothal & Succession',
    subtitle: 'Male/Female · Patrilineal · Matrilineal · Coming of Age',
    category: 'Dynasty',
    readTime: '5 min read',
    summary:
      'Marriages forge alliances, shape congenital traits, and determine which house inherits every crown. Master betrothals, patrilineal vs. matrilineal unions, education, and succession laws.',
    keyStats: [
      { label: 'Marriage Eligibility', value: 'Age 16+ · Male & Female' },
      { label: 'Child Betrothal', value: 'Under Age 16 (CK2-style)' },
      { label: 'Close-Kin Rule', value: 'Blocked Automatically' },
      { label: 'Stress Breakdown', value: '100 / 200 / 300 Tiers' },
    ],
    sections: [
      {
        heading: '1. Marriage Rules & Line Direction',
        body: [
          'Every marriage is strictly between a male and a female partner, and close-kin marriages are blocked. Before sealing a match, always inspect whether the union is Patrilineal or Matrilineal.',
        ],
        bullets: [
          'Patrilineal Marriage: Children join the father’s dynasty (standard default for male rulers and male heirs).',
          'Matrilineal Marriage: Children join the mother’s dynasty (vital when your heir is a daughter so you do not lose the dynasty!).',
        ],
      },
      {
        heading: '2. Child Betrothals & Coming of Age',
        body: [
          'Characters under age 16 cannot marry outright. Instead, propose a Betrothal to lock in a diplomatic bond early with a powerful duke or king. Once both betrothed partners reach age 16, a coming-of-age event lets you honor the vow into a full marriage—or break it at a cost to Prestige and opinion.',
        ],
      },
      {
        heading: '3. Guardians, Heirs & Succession Laws',
        body: [
          'Assign strong guardians and education focuses to children so your future ruler grows up with high Stewardship, Martial, or Diplomacy rather than weak traits. Raise Crown Authority over time to move from Partition (splits land among children) to Primogeniture (eldest heir inherits all).',
        ],
      },
    ],
    mistakes: [
      'Accidentally marrying a female heir patrilineally—her children inherit her titles under her husband’s house.',
      'Forgetting to betroth spare daughters for defensive alliances before neighboring wars begin.',
    ],
    tips: [
      'Search unmarried courtiers with Genius, Quick, or high Stewardship traits to strengthen both heirs and Council seats.',
      'When your ruler grows old, pause expansion for a year and stockpile Gold so your heir inherits a bribe and mercenary buffer.',
    ],
    related: [
      { label: 'Partition Law', target: { kind: 'law', id: 'succ_partition' } },
      { label: 'Primogeniture Law', target: { kind: 'law', id: 'succ_primo' } },
      { label: 'Bastard Trait', target: { kind: 'trait', id: 'bastard' } },
      { label: 'Council & Stress', target: { kind: 'guide', id: 'council-intrigue' } },
    ],
  },
  {
    id: 'economy-trade',
    title: 'Economy, Buildings & Trade Routes',
    subtitle: 'Treasury · Development · Control · Trade Posts',
    category: 'Economy',
    readTime: '5 min read',
    summary:
      'Gold fuels every army, bribe, monument, and royal wedding. Build economic foundations early in your capital duchy and protect profitable overland and sea trade lanes.',
    keyStats: [
      { label: 'Building Max Level', value: 'Level 4 per Slot' },
      { label: 'Trade Corridor Bonus', value: 'Silk Road & Mare Nostrum' },
      { label: 'Armed Caravans', value: 'Lower Disruption Risk' },
      { label: 'Control Target', value: 'Keep Owned Counties at 100%' },
    ],
    sections: [
      {
        heading: '1. Development, Control & Taxes',
        body: [
          'Every county earns monthly tax scaled by its buildings, Development, and Control. Newly conquered or occupied counties suffer low Control—assign your Marshal to restore order before expecting full taxes.',
          'Upgrade your capital first so your highest-control, longest-held county compounds every percentage modifier across centuries.',
        ],
      },
      {
        heading: '2. Construction Priority Order',
        body: [
          'Early game Gold pays back fastest when invested into compounding income before heavy military upkeep.',
        ],
        bullets: [
          'Priority 1: Forum & Caravan Emporium (highest tax/level + Development growth).',
          'Priority 2: Annona Imperial Granaries (balanced tax, levies, and fast 4-month build time).',
          'Priority 3: Castra & Curtain Wall on frontier capitals to slow enemy sieges.',
          'Priority 4: Basilica & Fire Temple (historical eras) for steady monthly Piety.',
        ],
      },
      {
        heading: '3. Trade Posts, Merchants & Embargoes',
        body: [
          'Open the Trade tab to build Trade Posts along major corridors, recruit Merchants, and launch overland or maritime trade routes. Toggle Armed Escorts on high-value routes during wartime so raiders do not cut your cashflow, and impose Trade Embargoes on hostile rivals.',
        ],
      },
    ],
    mistakes: [
      'Recruiting maximum Men-at-Arms before owning at least 2–3 upgraded income buildings.',
      'Leaving disrupted trade routes unescorted while neighboring realms fight wars.',
    ],
    tips: [
      'Use Stewardship-focused rulers and Stewards to steadily grow Development inside your capital.',
      'Keep at least 150–250 Gold in reserve as emergency mercenary or event insurance.',
    ],
    related: [
      { label: 'Forum & Emporium', target: { kind: 'building', id: 'guildhall' } },
      { label: 'Imperial Granaries', target: { kind: 'building', id: 'granary' } },
      { label: 'Curtain Wall', target: { kind: 'building', id: 'castle_keep' } },
      { label: 'Warfare & Sieges', target: { kind: 'guide', id: 'warfare-sieges' } },
    ],
  },
  {
    id: 'warfare-sieges',
    title: 'Warfare, Armies & Sieges',
    subtitle: 'Casus Belli · Levies · Men-at-Arms · Warscore',
    category: 'Military',
    readTime: '5 min read',
    summary:
      'Wars are won with preparation before the first banner is raised. Secure a legal Casus Belli, pair quality Men-at-Arms with skilled commanders, and rush high-value capitals for decisive Warscore.',
    keyStats: [
      { label: 'Common CBs', value: 'Claim · Conquest · Holy War · Liberty' },
      { label: 'Peace Threshold', value: 'Enforce Demands at 100% Warscore' },
      { label: 'Siege Specialists', value: 'Siege Engineer + Siege Engines' },
      { label: 'Wartime Risk', value: 'Debt Lowers Army Readiness' },
    ],
    sections: [
      {
        heading: '1. Declaring War Legally',
        body: [
          'Before invading, you need a valid Casus Belli: fabricated or inherited County/Duchy Claims, Border Conquest, Holy War (historical eras against Hostile/Evil faiths), or Independence/Liberty faction wars.',
          'Always inspect the target’s Alliances and Gold before clicking Declare War—a weak Duke with two rich King allies can double his army overnight.',
        ],
      },
      {
        heading: '2. Army Composition & Movement',
        body: [
          'Peasant Levies provide bulk numbers, while Men-at-Arms deliver real damage, toughness, and siege power. Raise your hosts in the Military tab, then tap adjacent highlighted provinces on the map to march.',
          'Defending across rivers, hills, or mountains heavily favors smaller armies. Try to catch enemy detachments separately before they combine.',
        ],
      },
      {
        heading: '3. Sieges & Peace Deals',
        body: [
          'Capturing the war target and the enemy’s capital yields massive Warscore. Siege-focused regiments cut months off fortified Curtain Walls and save huge monthly upkeep.',
        ],
      },
    ],
    mistakes: [
      'Attacking an allied defender in mountains without checking river crossings or commander Martial.',
      'Leaving armies raised during long sieges while running out of Gold to pay monthly upkeep.',
    ],
    tips: [
      'Appoint high-Martial, Brave, or Siege Engineer commanders before decisive battles.',
      'Disband raised armies the moment peace is signed so Gold recovery starts immediately.',
    ],
    related: [
      { label: 'Heavy Infantry', target: { kind: 'maa', id: 'armored_footmen' } },
      { label: 'Cataphracts', target: { kind: 'maa', id: 'light_horsemen' } },
      { label: 'Siege Engineer Trait', target: { kind: 'trait', id: 'siege_engineer' } },
      { label: 'Brave Trait', target: { kind: 'trait', id: 'brave' } },
    ],
  },
  {
    id: 'diplomacy-factions',
    title: 'Diplomacy, Alliances, Hooks & Factions',
    subtitle: 'Opinion Math · Pacts · Tributaries · Ultimatums',
    category: 'Diplomacy',
    readTime: '4 min read',
    summary:
      'Smart diplomacy lets you win crowns without bleeding treasury. Learn how Alliances, Non-Aggression Pacts, Wards, Hooks, and Dread hold factions in check.',
    keyStats: [
      { label: 'Pact Types', value: 'Alliance · Non-Aggression · Defensive · Tributary' },
      { label: 'Leverage Tools', value: 'Weak Hooks · Strong Hooks · Dread' },
      { label: 'Ward Exchange', value: 'Boosts Opinion & Secures Peace' },
      { label: 'Faction Types', value: 'Liberty · Independence · Claimant' },
    ],
    sections: [
      {
        heading: '1. Building Safe Borders',
        body: [
          'Combine marriage alliances with Non-Aggression Pacts and Defensive Pacts along frontiers you do not want to fight yet. Exchanging Wards fosters trust between houses while reducing surprise raids.',
        ],
      },
      {
        heading: '2. Hooks, Dread & Faction Control',
        body: [
          'Hooks uncovered by your Spymaster or court events force stubborn lords to agree to demands they would normally refuse. High Dread intimidates timid vassals out of joining rebellious factions—though excessive tyranny lowers opinion long term.',
        ],
        bullets: [
          'Stop the strongest member of a faction first with a marriage alliance, gift, or Sway scheme.',
          'Remember: happy vassals pay higher taxes and send more levies voluntarily.',
        ],
      },
    ],
    mistakes: [
      'Ignoring a growing Liberty faction until it fires an ultimatum mid-war.',
      'Calling allies into tiny easy wars and burning their goodwill before major invasions.',
    ],
    tips: [
      'Tributary wars turn strong neighbors into reliable monthly Gold streams without bloating your Domain.',
      'Keep your Chancellor continuously improving relations or fabricating key claims.',
    ],
    related: [
      { label: 'Council & Stress', target: { kind: 'guide', id: 'council-intrigue' } },
      { label: 'Just Trait', target: { kind: 'trait', id: 'just' } },
      { label: 'Deceitful Trait', target: { kind: 'trait', id: 'deceitful' } },
      { label: 'Crown Authority 4', target: { kind: 'law', id: 'ca_4' } },
    ],
  },
  {
    id: 'council-intrigue',
    title: 'Council, Intrigue, Secrets & Stress',
    subtitle: '5 Council Seats · Schemes · Dungeons · Coping',
    category: 'Intrigue',
    readTime: '4 min read',
    summary:
      'Your five Councilors multiply every aspect of your rule, while schemes and dungeon actions settle rivals behind closed doors. Keep Stress below 100 to avoid mental breaks.',
    keyStats: [
      { label: 'Council Seats', value: 'Chancellor · Marshal · Steward · Spymaster · Chaplain' },
      { label: 'Friendly Schemes', value: 'Sway · Befriend' },
      { label: 'Hostile Schemes', value: 'Murder · Seduce · Fabricate Hook' },
      { label: 'Danger Stress', value: '100 (Tier 1) · 200 (Tier 2) · 300 (Tier 3)' },
    ],
    sections: [
      {
        heading: '1. The Five Council Seats',
        body: [
          'Chancellor manages diplomacy and claims; Marshal leads training and County Control; Steward boosts tax and Development; Spymaster protects your life and digs up Secrets; Chaplain converts provinces and earns Piety (hidden in Westeros where no faith system applies).',
        ],
      },
      {
        heading: '2. Dungeon Decisions & Stress Balance',
        body: [
          'Captured enemies can be ransomed for quick Gold, recruited, banished, converted, or executed for Dread. Acting against your own personality traits builds Stress rapidly—for example, a Just ruler executing prisoners or a Greedy ruler throwing lavish gifts.',
        ],
      },
    ],
    mistakes: [
      'Appointing a Spymaster who hates you—they are the #1 threat to your ruler’s life.',
      'Stacking Stress past 200 without hosting a feast, hunt, or taking a coping decision.',
    ],
    tips: [
      'Keep your Spymaster at +40 opinion or higher with gifts, titles, or friendship.',
      'Traits like Journaler and Athletic help keep rulers calm and healthy across decades.',
    ],
    related: [
      { label: 'Journaler Trait', target: { kind: 'trait', id: 'journaler' } },
      { label: 'Athletic Trait', target: { kind: 'trait', id: 'athletic' } },
      { label: 'Flagellant Trait', target: { kind: 'trait', id: 'flagellant' } },
      { label: 'Marriage & Succession', target: { kind: 'guide', id: 'marriage-succession' } },
    ],
  },
  {
    id: 'faith-schisms',
    title: 'Faiths, Nicene Lineage & the Great Schism',
    subtitle: 'Chalcedon (451 AD) · Oriental Orthodox · Schism (1054 AD)',
    category: 'Religion',
    readTime: '4 min read',
    summary:
      'Faith shapes diplomacy, Holy War eligibility, clerical taxes, and Holy Site bonuses in historical campaigns. Here is the exact Nicene Christianity split timeline built into the simulation.',
    keyStats: [
      { label: 'Council of Chalcedon', value: '451 AD (Pre-game Split)' },
      { label: 'Great Schism', value: '1054 AD (Dynamic Event)' },
      { label: 'Shared Heritage', value: 'Nicene Christianity (4 Branches)' },
      { label: 'Nicene Hostility', value: 'Astray (Not Hostile/Evil)' },
    ],
    sections: [
      {
        heading: '1. The Four Nicene Christianity Branches',
        body: [
          'All four historic mainline Christian churches share Nicene Christianity heritage (Creed of Nicaea, 325/381 AD). In-game, they treat one another as Astray—allowing diplomatic nuance rather than ruthless Holy Wars between fellow Nicene believers.',
        ],
        bullets: [
          '452 AD Start: Rome & Constantinople follow Chalcedonian Christianity; Alexandria, Egypt, Cyrenaica, Antioch, Syria, Palestine, Ghassanids, Armenia & Iberia follow Oriental Orthodox.',
          '1054 AD Great Schism: A dynamic historical event splits Chalcedonian Christianity into Roman Catholic (West) and Greek Orthodox (East). Oriental Orthodox remains its own unbroken Nicene branch.',
        ],
      },
      {
        heading: '2. Holy Sites & Devotion Tiers',
        body: [
          'Each faith tracks 5 Holy Sites across the map. Holding them strengthens monthly Piety, realm prestige, and ruler bonuses. Higher Devotion tiers raise clerical and co-religionist opinion.',
        ],
      },
    ],
    mistakes: [
      'Confusing Astray neighbors with Evil foes—check the Faiths tab hostility matrix before planning Holy Wars.',
    ],
    tips: [
      'In 452 AD, choose carefully during the 1054 AD Great Schism prompt depending on whether your power base lies West or East.',
    ],
    related: [
      { label: 'Chalcedonian Christianity', target: { kind: 'faith', id: 'Chalcedonian Christianity' } },
      { label: 'Oriental Orthodox', target: { kind: 'faith', id: 'Oriental Orthodox' } },
      { label: 'Roman Catholic', target: { kind: 'faith', id: 'Catholic' } },
      { label: 'Greek Orthodox', target: { kind: 'faith', id: 'Orthodox' } },
    ],
  },
  {
    id: 'westeros-guide',
    title: 'Westeros (298 AC) Campaign Guide',
    subtitle: 'Seven Kingdoms · No Faith System · 91+ AGOT Events',
    category: 'Special Era',
    readTime: '5 min read',
    summary:
      'A complete guide to the custom Westeros continent map, royal road network, key chokepoints, Iron Bank & Valyrian Steel events, and how playing without the faith system changes strategy.',
    keyStats: [
      { label: 'Map Scale', value: '38 Provinces · 11 Regions' },
      { label: 'Royal Roads', value: 'Kingsroad · Roseroad · Goldroad · Ocean · High · Boneway' },
      { label: 'Faith System', value: 'Disabled (Politics & Steel Only)' },
      { label: 'AGOT Events', value: '91 Unique Events (13 Families)' },
    ],
    sections: [
      {
        heading: '1. Strategic Geography of the Seven Kingdoms',
        body: [
          'The updated Westeros atlas includes authentic peninsulas (The Fingers, Crackclaw Point, Massey’s Hook, Cape Wrath, Broken Arm), archipelagos (Skagos, Bear Island, Iron Islands, Fair Isle, Shield Islands, Arbor, Tarth, Dragonstone, Driftmark, Stepstones), and royal road corridors.',
        ],
        bullets: [
          'The Neck (Greywater Watch / Moat Cailin) is the key chokepoint protecting the North from southern armies.',
          'The Twins & Riverrun control all three forks of the Trident—whoever holds the Riverlands decides East-West marches.',
          'The Boneway & Red Mountains isolate Dorne behind tough defensive mountain terrain.',
        ],
      },
      {
        heading: '2. Politics Without Religion',
        body: [
          'Because Westeros disables the faith system, there are no Holy Wars, heresy events, or Chaplain conversion micromanagement. Focus 100% on gold, alliances, dread, Trial by Combat, Iron Bank loans, Valyrian steel expeditions, Night’s Watch defense, and securing loyal Lords Paramount.',
        ],
      },
    ],
    mistakes: [
      'Defying the Iron Bank recklessly without keeping cash reserves for mercenaries or vassal bribes.',
      'Fighting the North in the Neck or Dorne in the Red Mountains without superior Men-at-Arms.',
    ],
    tips: [
      'Zoom in past 1.5× on the Westeros map to inspect landmarks, Kingsroad/Roseroad labels, and coastal Free Cities across the Narrow Sea.',
      'Browse Events → AGOT Westeros in this Encyclopedia to preview all 13 event families and choice outcomes.',
    ],
    related: [
      { label: '298 AC Westeros Dossier', target: { kind: 'era', id: 'agot' } },
      { label: 'Sample AGOT Event: Barbed Seat', target: { kind: 'event', source: 'agot', title: 'Cut Upon the Barbed Seat' } },
      { label: 'Sample AGOT Event: Iron Bank', target: { kind: 'event', source: 'agot', title: 'The Iron Bank Sends a Keyholder' } },
      { label: 'Warfare & Sieges', target: { kind: 'guide', id: 'warfare-sieges' } },
    ],
  },
];

export const ENCYCLOPEDIA_LAWS: EncyclopediaLawEntry[] = [
  {
    id: 'ca_1',
    group: 'Crown Authority',
    title: 'Level 1 · Autonomous Vassals',
    subtitle: 'Decentralized Feudal Freedom',
    summary: 'Vassals govern largely as semi-independent lords with minimal royal obligations and full freedom to feud among themselves.',
    effects: ['Lowest vassal tax & levy obligations', 'No vassal title revocation', 'Vassals may wage internal wars', 'High opinion stability (+0 penalty)'],
    requirements: 'Starting default in fractured realms.',
    strategy: 'Useful only during fragile regencies or early expansion. Aim to raise to Level 2 once your treasury stabilizes.',
    related: [{ label: 'Level 2 Authority', target: { kind: 'law', id: 'ca_2' } }, { label: 'Feudal Hierarchy', target: { kind: 'guide', id: 'feudal-hierarchy' } }],
  },
  {
    id: 'ca_2',
    group: 'Crown Authority',
    title: 'Level 2 · Limited Crown Authority',
    subtitle: 'Balanced Feudal Rule',
    summary: 'Establishes baseline royal oversight, enabling revocation of treacherous vassal titles and improving realm income.',
    effects: ['Unlocks title revocation for traitors/claims', 'Moderate boost to vassal taxes & levies', 'Small opinion trade-off with ambitious lords'],
    requirements: 'Prestige & stable council standing.',
    strategy: 'The healthiest long-term baseline for most Kings who want discipline without provoking constant Liberty factions.',
    related: [{ label: 'Level 3 Authority', target: { kind: 'law', id: 'ca_3' } }, { label: 'Diplomacy & Factions', target: { kind: 'guide', id: 'diplomacy-factions' } }],
  },
  {
    id: 'ca_3',
    group: 'Crown Authority',
    title: 'Level 3 · High Crown Authority',
    subtitle: 'Centralized Monarchy',
    summary: 'Curbs private feuds between bannermen and prepares your realm for stronger hereditary succession laws.',
    effects: ['Restricts internal vassal wars', 'Strong boost to realm taxes & levies', 'Unlocks High Partition / stronger succession paths', 'Noticeable opinion penalty with proud Dukes'],
    requirements: 'Stable realm with loyal major vassals.',
    strategy: 'Raise to Level 3 only after securing 1–2 strong marriage alliances or high Dread so Liberty factions cannot outnumber you.',
    related: [{ label: 'Level 4 Authority', target: { kind: 'law', id: 'ca_4' } }, { label: 'Primogeniture Law', target: { kind: 'law', id: 'succ_primo' } }],
  },
  {
    id: 'ca_4',
    group: 'Crown Authority',
    title: 'Level 4 · Absolute Crown Authority',
    subtitle: 'Imperial Autocracy',
    summary: 'Concentrates full legal and military authority in the monarch’s hand, granting maximum obligations at the price of steep vassal resentment.',
    effects: ['Maximum vassal taxes & levies', 'Strict control over vassal wars & realm borders', 'Strong heir designation power', 'Heavy opinion penalty (-Liberty faction risk)'],
    requirements: 'Strong military, full treasury, loyal council.',
    strategy: 'Maintain Dread, alliances, and a ready war-chest before enacting Absolute Authority.',
    related: [{ label: 'Succession Guide', target: { kind: 'guide', id: 'marriage-succession' } }, { label: 'Ambitious Trait', target: { kind: 'trait', id: 'ambitious' } }],
  },
  {
    id: 'succ_partition',
    group: 'Succession',
    title: 'Partition Succession',
    subtitle: 'Divided Realm Inheritance',
    summary: 'Your primary title passes to your eldest eligible heir, while secondary counties and duchies divide among younger children.',
    effects: ['Keeps younger heirs landed', 'Can split core duchies if you hold many titles', 'Creates claims between siblings after death'],
    requirements: 'Default early medieval succession.',
    strategy: 'Conquer spare duchies for younger heirs or keep your core capital focused so your primary heir always retains the strongest county.',
    related: [{ label: 'Primogeniture Law', target: { kind: 'law', id: 'succ_primo' } }, { label: 'Marriage & Succession', target: { kind: 'guide', id: 'marriage-succession' } }],
  },
  {
    id: 'succ_primo',
    group: 'Succession',
    title: 'Primogeniture Succession',
    subtitle: 'Single-Heir Undivided Realm',
    summary: 'All primary realms, duchies, and direct capital holdings pass cleanly to your eldest eligible heir, keeping power intact across generations.',
    effects: ['Zero realm splitting on ruler death', 'Preserves upgraded capital duchy', 'Younger siblings remain unlanded courtiers or claimants'],
    requirements: 'High Crown Authority & realm stability.',
    strategy: 'The gold standard for empire builders. Still keep spare daughters married for alliances and younger brothers monitored for plots.',
    related: [{ label: 'Level 3 Authority', target: { kind: 'law', id: 'ca_3' } }, { label: 'Partition Law', target: { kind: 'law', id: 'succ_partition' } }],
  },
];

export const ENCYCLOPEDIA_ERAS: EncyclopediaEraEntry[] = [
  {
    id: '452',
    title: '452 AD · Twilight of the Empires',
    yearLabel: '452 AD',
    subtitle: 'Late Antiquity · Post-Chalcedon World',
    summary:
      'One year after the Council of Chalcedon (451 AD), Western Rome struggles beneath migrating federates and Attila’s shadow, Eastern Rome guards the Bosporus, and Sassanian Persia holds the eastern plateau.',
    highlights: [
      'Distinct Late Antique empire names (Western Roman Empire, Germania Magna) & historic county names.',
      'Accurate post-Chalcedon split: Rome & Constantinople follow Chalcedonian Christianity; Alexandria, Syria, Armenia & Iberia follow Oriental Orthodox.',
      'Both Chalcedonian and Oriental Orthodox share Nicene Christianity heritage (Astray, not Hostile).',
      'Dynamic Great Schism event arrives at 1054 AD, splitting Chalcedonian into Roman Catholic and Greek Orthodox.',
    ],
    majorPowers: [
      { name: 'Western Roman Empire', region: 'Italia & Gaul', note: 'Fragile imperial center under Ravenna facing Attila and Gothic federates.' },
      { name: 'Eastern Roman Empire', region: 'Thrace & Anatolia', note: 'Wealthy maritime core around Constantinople and the Aegean.' },
      { name: 'Sassanian Empire', region: 'Persia & Mesopotamia', note: 'Powerful Zoroastrian rival guarding Ctesiphon and Silk Road tolls.' },
      { name: 'Hunnic Confederation', region: 'Danube & Steppe', note: 'Mobile Tengri horse-lords threatening Central Europe.' },
    ],
    faithContext:
      'Nicene Christianity is already branched after Chalcedon (451 AD). Oriental Orthodox anchors Egypt, Syria, Armenia, and Iberia while Chalcedonian Christianity spans Rome and Constantinople until 1054 AD.',
    startingTips: [
      'If playing Western Rome, secure defensive pacts immediately and fortify northern Italia.',
      'If playing Armenia or Alexandria, leverage Oriental Orthodox unity and Silk Road/Mare Nostrum trade.',
    ],
    related: [
      { label: 'Chalcedonian Christianity', target: { kind: 'faith', id: 'Chalcedonian Christianity' } },
      { label: 'Oriental Orthodox', target: { kind: 'faith', id: 'Oriental Orthodox' } },
      { label: 'Faiths & Schisms Guide', target: { kind: 'guide', id: 'faith-schisms' } },
    ],
  },
  {
    id: '1066',
    title: '1066 AD · Fate of Kingdoms',
    yearLabel: '1066 AD',
    subtitle: 'High Middle Ages · Post-Schism Europe',
    summary:
      'Twelve years after the Great Schism of 1054 AD, Catholic Europe fights over England and Iberia, Byzantium braces against the rising Seljuk Turks, and the Fatimid Caliphate prospers in Cairo.',
    highlights: [
      'Post-1054 map: Roman Catholic West, Greek Orthodox East, Oriental Orthodox Nile & Armenia.',
      'Refreshed medieval borders (Holy Roman Empire, Empire of Italia) and updated high-medieval county names.',
      'Full 97-event CK2-style event pool active across all 14 families including religion & crusade chains.',
    ],
    majorPowers: [
      { name: 'Norman England & France', region: 'Western Europe', note: 'Intense feudal rivalries across the Channel and Ile-de-France.' },
      { name: 'Holy Roman Empire', region: 'Central Europe', note: 'Mighty but decentralized coalition of Dukes and Prince-Bishops.' },
      { name: 'Byzantine Empire', region: 'Greece & Anatolia', note: 'Rich Greek Orthodox bastion facing Norman & Seljuk pressure.' },
      { name: 'Seljuk & Fatimid Realms', region: 'Levant, Egypt & Persia', note: 'Dominant Sunni and Ismaili powers along major trade arteries.' },
    ],
    faithContext:
      'The Great Schism has occurred: Western Europe follows Roman Catholic (Papacy of Rome), Byzantium and Rus follow Greek Orthodox (Constantinople), and Egypt/Armenia retain Oriental Orthodox—all under Nicene Christianity heritage.',
    startingTips: [
      'Catholic rulers can leverage Papal favor, Crusades, and high-value marriage alliances.',
      'Byzantium and Fatimid Cairo shine through strong trade posts and coastal control.',
    ],
    related: [
      { label: 'Roman Catholic', target: { kind: 'faith', id: 'Catholic' } },
      { label: 'Greek Orthodox', target: { kind: 'faith', id: 'Orthodox' } },
      { label: 'Sunni Islam', target: { kind: 'faith', id: 'Sunni Islam' } },
      { label: 'Economy & Trade Guide', target: { kind: 'guide', id: 'economy-trade' } },
    ],
  },
  {
    id: 'agot',
    title: '298 AC · Westeros',
    yearLabel: '298 AC',
    subtitle: 'Seven Kingdoms · Beyond the Wall · Narrow Sea',
    summary:
      'A custom-built Seven Kingdoms campaign inspired by feudal intrigue and dynastic drama. Command Great Houses across detailed coastlines, islands, rivers, mountain passes, and royal roads with the faith system disabled.',
    highlights: [
      'Detailed continent map: Fingers, Crackclaw Point, Massey’s Hook, Broken Arm, Skagos, Iron Islands, Fair Isle, Shield Islands, Dragonstone, Driftmark, Tarth, Arbor & Stepstones.',
      '6 named royal roads (Kingsroad, Roseroad, Goldroad, Ocean Road, High Road, Boneway), 15 rivers, forests, Neck marshes, and Wall watchtowers.',
      '91 original AGOT-style events across 13 families + non-faith CK2 classics for 170+ total Westeros events.',
    ],
    majorPowers: [
      { name: 'The Crownlands', region: "King's Landing & Dragonstone", note: 'Heart of the Iron Throne, royal fleets, and Blackwater Bay trade.' },
      { name: 'The North', region: 'Winterfell to the Neck', note: 'Vast cold realm shielded by Greywater Watch & Moat Cailin.' },
      { name: 'The Westerlands & Reach', region: 'Casterly Rock & Highgarden', note: 'Richest gold mines and grain valleys funding huge armies.' },
      { name: 'Dorne & Iron Islands', region: 'Flanks & Sea Lanes', note: 'Desert mountain passes and fast raiding longships.' },
    ],
    faithContext:
      'Faith mechanics are disabled in Westeros (no Holy Wars, heresy preachers, or Chaplain conversions). Strategy hinges purely on Gold, Alliances, Dread, Steel, and Court Intrigue.',
    startingTips: [
      'Control crossroads like The Twins, Harrenhal, and Stoney Sept to react fast along the royal roads.',
      'Watch Iron Bank event prompts carefully—quick war gold costs long-term prestige and stress.',
    ],
    regions: [
      { name: 'Beyond the Wall & The Watch', house: "Free Folk / Night's Watch", seat: 'Castle Black', note: 'Frostfangs, Haunted Forest, and sheer glacial barrier with 5 watchtowers.' },
      { name: 'The North', house: 'House Stark', seat: 'Winterfell', note: 'Wolfswood, Bear Island, Dreadfort, White Harbor, and the Neck marshes.' },
      { name: 'The Riverlands', house: 'House Tully', seat: 'Riverrun', note: 'Three forks of the Trident, The Twins, Seagard, and Harrenhal.' },
      { name: 'The Vale', house: 'House Arryn', seat: 'The Eyrie', note: 'Mountains of the Moon, The Fingers peninsulas, and Gulltown harbor.' },
      { name: 'Iron Islands', house: 'House Greyjoy', seat: 'Pyke', note: 'Clustered sea-fort archipelago off Ironman’s Bay.' },
      { name: 'The Westerlands', house: 'House Lannister', seat: 'Casterly Rock', note: 'Golden Tooth mountain pass, crags, and rich western ports.' },
      { name: 'The Crownlands', house: 'House Baratheon', seat: "King's Landing", note: 'Crackclaw Point, Massey’s Hook, Duskendale, Driftmark & Dragonstone.' },
      { name: 'The Reach', house: 'House Tyrell', seat: 'Highgarden', note: 'Roseroad breadbasket, Mander estuary, Oldtown & The Arbor.' },
      { name: 'The Stormlands', house: 'House Baratheon', seat: "Storm's End", note: 'Shipbreaker Bay, Rainwood, Tarth & Blackhaven marches.' },
      { name: 'Dorne', house: 'House Martell', seat: 'Sunspear', note: 'Red Mountains, Boneway pass, Greenblood, Yronwood & Starfall.' },
    ],
    related: [
      { label: 'Westeros Campaign Guide', target: { kind: 'guide', id: 'westeros-guide' } },
      { label: 'Dragon Egg Event', target: { kind: 'event', source: 'agot', title: 'A Petrified Egg from Asshai' } },
      { label: 'Trial by Combat Event', target: { kind: 'event', source: 'agot', title: 'A Demand for Trial by Combat' } },
      { label: 'Three Horn Blasts Event', target: { kind: 'event', source: 'agot', title: 'Three Horn Blasts in the Frost' } },
    ],
  },
];

export const RANK_EQUIVALENTS = [
  { tier: 'Count', christian: 'Count / Countess', islamic: 'Sheikh / Sheikha', zoroastrian: 'Marzban', westeros: 'Lord / Lady' },
  { tier: 'Duke', christian: 'Duke / Duchess', islamic: 'Emir / Emira', zoroastrian: 'Satrap', westeros: 'High Lord' },
  { tier: 'King', christian: 'King / Queen', islamic: 'Sultan (Caliph)', zoroastrian: 'Shah', westeros: 'Lord Paramount / King' },
  { tier: 'Emperor', christian: 'Emperor / Empress', islamic: 'Badshah (Caliph)', zoroastrian: 'Shahanshah', westeros: 'King on the Iron Throne' },
];

export const BUILDING_STRATEGY_NOTES: Record<string, string> = {
  castle_keep: 'Prioritize on border capitals and chokepoints like Constantinople, The Neck, or Alpine passes to stall enemy sieges.',
  barracks: 'Pairs best with Martial rulers and Duke/King tiers who need large levy pools to deter aggressive factions.',
  guildhall: 'Top #1 early-game investment in any high-control capital. Compounding tax + Development growth pays back fastest.',
  monastery: 'Best in historical eras when pushing for high Devotion tiers, Holy Wars, or Papal/Patriarchal favor.',
  granary: 'Fastest 4-month build time with steady Development growth—ideal filler slot in rich plains and river provinces.',
  siege_works: 'Strong mid-game upgrade blending levies, slight tax, fort bonus, and solid long-term martial readiness.',
};

export const MAA_ROLE_NOTES: Record<string, string> = {
  armored_footmen: 'Reliable frontline backbone with balanced Damage (34) and Toughness (30). Cost-efficient for early Duchy wars and holding river crossings.',
  light_horsemen: 'High-impact shock cavalry (42 Damage) ideal for shattering weak levy lines on open plains, steppe, and desert valleys.',
  crossbowmen: 'Highest raw ranged damage (44 Damage) at lower cost—devastating in skirmishes and defending fortified walls.',
  mangonels: 'Dedicated siege artillery (18 Siege Power) essential for fast kingdom and empire expansion against upgraded Curtain Walls.',
};
