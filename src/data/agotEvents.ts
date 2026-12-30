import { GameEvent } from '../types/game';
import type { Ck2EventContext, Ck2EventFamilySummary } from './ck2Events';

export interface AgotEventTemplate {
  family: string;
  title: string;
  category: string;
  illustration: GameEvent['illustration'];
  requiresSpouse?: boolean;
  requiresChild?: boolean;
  isRare?: boolean;
  flavorQuote?: string;
  body: (ctx: Ck2EventContext) => string;
  options: (ctx: Ck2EventContext) => GameEvent['options'];
}

/**
 * 91 original Westeros events spanning all 13 iconic CK2 AGOT mod event families.
 * Written cleanly in original prose for the 298 AC Westeros campaign.
 */
export const AGOT_EVENT_TEMPLATES: AgotEventTemplate[] = [
  // ===================== 1. THE IRON THRONE & SMALL COUNCIL (8) =====================
  {
    family: 'Iron Throne & Small Council',
    title: 'Cut Upon the Barbed Seat',
    category: 'Iron Throne',
    illustration: 'iron_throne',
    isRare: true,
    flavorQuote: 'A king should never sit easy.',
    body: (c) => `During a tense morning audience in ${c.county.name}, your forearm slips against a jutting blade of the great iron chair. Before the court draws breath, whisperers are already counting drops of crimson.`,
    options: (c) => [
      { id: 'agot_throne_cut_bind', label: 'Bandage Quietly & Dismiss the Court', icon: 'shield', effectSummary: '-12 Prestige · +14 Stress', prestigeDelta: -12, stressDelta: 14 },
      { id: 'agot_throne_cut_dread', label: 'Finish the Petition While Bleeding', icon: 'crown', effectSummary: '+18 Dread · +65 Prestige · -0.08 Health', dreadDelta: 18, prestigeDelta: 65, healthDelta: -0.08 },
      { id: 'agot_throne_cut_blame', label: `Blame ${c.vassal.firstName}’s Whispered Insolence`, icon: 'skull', effectSummary: `+15 Dread · -18 Opinion with ${c.vassal.firstName}`, dreadDelta: 15, opinionTargetId: c.vassal.id, opinionDelta: -18 },
    ],
  },
  {
    family: 'Iron Throne & Small Council',
    title: 'Dispute Over the Hand’s Pin',
    category: 'Small Council',
    illustration: 'iron_throne',
    body: (c) => `${c.vassal.firstName} and ${c.otherVassal.firstName} clash openly over who bears the authority to seal royal writs while you are away from the council chamber.`,
    options: (c) => [
      { id: 'agot_hand_back_v1', label: `Back ${c.vassal.firstName} Before the Council`, icon: 'handshake', effectSummary: `+20 Opinion with ${c.vassal.firstName} · -14 with ${c.otherVassal.firstName}`, opinionTargetId: c.vassal.id, opinionDelta: 20, prestigeDelta: 25 },
      { id: 'agot_hand_back_v2', label: `Favor ${c.otherVassal.firstName}’s Steady Hand`, icon: 'scale', effectSummary: `+20 Opinion with ${c.otherVassal.firstName} · +20 Prestige`, opinionTargetId: c.otherVassal.id, opinionDelta: 20, prestigeDelta: 20 },
      { id: 'agot_hand_keep_seal', label: 'Keep Every Seal Locked on Your Own Belt', icon: 'crown', effectSummary: '+50 Prestige · +16 Stress · +10 Dread', prestigeDelta: 50, stressDelta: 16, dreadDelta: 10 },
    ],
  },
  {
    family: 'Iron Throne & Small Council',
    title: 'Whispers in the Red Keep',
    category: 'Small Council',
    illustration: 'intrigue',
    body: (c) => `Your spymaster slides a rolled strip of onion-skin parchment beneath your goblet: silent children have overheard secret toll-deals inside the kitchens of ${c.county.name}.`,
    options: (c) => [
      { id: 'agot_rk_whisper_hook', label: `Keep the Secret to Leverage ${c.vassal.firstName}`, icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName} · +10 Dread`, opinionTargetId: c.vassal.id, customAction: 'gain_hook', dreadDelta: 10 },
      { id: 'agot_rk_whisper_expose', label: 'Expose the Graft in Open Court', icon: 'scroll', effectSummary: '+60 Gold · +45 Prestige', goldDelta: 60, prestigeDelta: 45, customAction: 'expose_secret' },
    ],
  },
  {
    family: 'Iron Throne & Small Council',
    title: 'Vacant White Cloak of the Kingsguard',
    category: 'Small Council',
    illustration: 'tourney',
    body: () => `A white cloak hangs empty in the Round Table tower. Great lords across the Seven Kingdoms send younger sons and tournament prodigies begging to swear the lifelong oath.`,
    options: () => [
      { id: 'agot_kg_merit', label: 'Name a Proven Common-Born Swordsman', icon: 'swords', effectSummary: 'Recruit Knight · +60 Prestige', customAction: 'recruit_knight', prestigeDelta: 60 },
      { id: 'agot_kg_noble', label: 'Sell the Honor to a Rich Lord’s Cousin', icon: 'coins', effectSummary: '+110 Gold · -18 Prestige', goldDelta: 110, prestigeDelta: -18 },
    ],
  },
  {
    family: 'Iron Throne & Small Council',
    title: 'Master of Coin’s Missing Ledgers',
    category: 'Small Council',
    illustration: 'trade',
    body: (c) => `Three vellum ledgers tracking customs along the docks of ${c.county.name} have vanished after a late-night fire in the treasury vault.`,
    options: () => [
      { id: 'agot_coin_audit', label: 'Fund a Ruthless Line-by-Line Audit', icon: 'scale', effectSummary: '-40 Gold · +95 Gold Recovered Later · +35 Prestige', goldDelta: 55, prestigeDelta: 35, stressDelta: 10 },
      { id: 'agot_coin_ignore', label: 'Accept the Loss & Quiet the Clerks', icon: 'ban', effectSummary: '-60 Gold · -10 Stress', goldDelta: -60, stressDelta: -10 },
    ],
  },
  {
    family: 'Iron Throne & Small Council',
    title: 'Bread Riots in the Lower Ward',
    category: 'Iron Throne',
    illustration: 'battle',
    body: (c) => `Hungry dockworkers and camp followers block the gate of ${c.county.name}, pelting your mounted escort with ash and shouting for lower grain tolls.`,
    options: () => [
      { id: 'agot_riot_bread', label: 'Open the Crown Granaries', icon: 'coins', effectSummary: '-55 Gold · +70 Prestige · -12 Stress', goldDelta: -55, prestigeDelta: 70, stressDelta: -12 },
      { id: 'agot_riot_goldcloaks', label: 'Send Armored City Watch to Clear the Square', icon: 'swords', effectSummary: '+22 Dread · -20 Prestige · +10 Stress', dreadDelta: 22, prestigeDelta: -20, stressDelta: 10 },
    ],
  },
  {
    family: 'Iron Throne & Small Council',
    title: 'The Petition of Old Customs',
    category: 'Iron Throne',
    illustration: 'throne',
    body: (c) => `A grey-bearded steward kneels with a cracked charter granting ${c.county.name} tax exemption dating back to the early reigns of the dragons.`,
    options: () => [
      { id: 'agot_charter_uphold', label: 'Honor the Ancient Seal', icon: 'scroll', effectSummary: '+75 Prestige · +1 Capital Dev', prestigeDelta: 75, customAction: 'develop_capital' },
      { id: 'agot_charter_void', label: 'Tear It Up & Collect Modern Taxes', icon: 'coins', effectSummary: '+95 Gold · +12 Dread · -15 Prestige', goldDelta: 95, dreadDelta: 12, prestigeDelta: -15 },
    ],
  },
  {
    family: 'Iron Throne & Small Council',
    title: 'A Silent Envoy in the Royal Solar',
    category: 'Small Council',
    illustration: 'iron_throne',
    body: (c) => `After midnight, ${c.vassal.firstName} arrives cloaked and unannounced with a warning that rival lords are exchanging raven letters beneath your roof.`,
    options: (c) => [
      { id: 'agot_envoy_reward', label: `Reward ${c.vassal.firstName} with Coin & Favor`, icon: 'coins', effectSummary: `-45 Gold · Make Friend with ${c.vassal.firstName}`, goldDelta: -45, opinionTargetId: c.vassal.id, customAction: 'make_friend' },
      { id: 'agot_envoy_doubt', label: 'Doubt Their Motive & Guard Your Doors', icon: 'eye', effectSummary: `+10 Dread · +14 Stress · -12 Opinion`, dreadDelta: 10, stressDelta: 14, opinionTargetId: c.vassal.id, opinionDelta: -12 },
    ],
  },

  // ===================== 2. DRAGONS, DRAGONPIT & VALYRIAN STEEL (10) =====================
  {
    family: 'Dragons & Valyrian Steel',
    title: 'A Petrified Egg from Asshai',
    category: 'Dragon Lore',
    illustration: 'dragon_fire',
    isRare: true,
    flavorQuote: 'Fire cannot kill a dragon, yet stone forgets how to wake.',
    body: () => `A masked merchant from the Jade Sea offers a scaled ovoid heavy as iron and faint with warmth when held beside the hearth coals.`,
    options: () => [
      { id: 'agot_egg_buy', label: 'Pay the Fortune & Lock It in Your Vault', icon: 'gem', effectSummary: '-160 Gold · Grant Rare Artifact · +120 Prestige', goldDelta: -160, prestigeDelta: 120, customAction: 'grant_artifact' },
      { id: 'agot_egg_study', label: 'Copy the Runic Bands for the Citadel', icon: 'scroll', effectSummary: '-35 Gold · +65 Prestige · -10 Stress', goldDelta: -35, prestigeDelta: 65, stressDelta: -10 },
      { id: 'agot_egg_mock', label: 'Dismiss It as Painted Stone', icon: 'ban', effectSummary: '+20 Prestige · +15 Gold in Bribes', prestigeDelta: 20, goldDelta: 15 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'Smoking Valyria Expeditions',
    category: 'Valyrian Steel',
    illustration: 'dragon_fire',
    isRare: true,
    body: () => `A scarred galley captain swears he can steer past the Demon Road’s fog and bring back forged ripple-steel from the drowned towers of old Valyria.`,
    options: () => [
      { id: 'agot_val_fund', label: 'Outfit Two Fast Galleys for the Voyage', icon: 'compass', effectSummary: '-140 Gold · Chance of Artifact · +90 Prestige', goldDelta: -140, prestigeDelta: 90, customAction: 'grant_artifact' },
      { id: 'agot_val_forbid', label: 'Forbid Anyone From Sailing Into the Doom', icon: 'shield', effectSummary: '+45 Prestige · -8 Stress', prestigeDelta: 45, stressDelta: -8 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'Reforging a Lost Ancestral Blade',
    category: 'Valyrian Steel',
    illustration: 'dragon_fire',
    body: () => `A master smith trained in Qohor arrives with crimson tongs and coal-dust on his knuckles, offering to rework old dragon-forged steel into a blade worthy of your house.`,
    options: () => [
      { id: 'agot_vs_reforge', label: 'Pay the Qohorik Master His Price', icon: 'swords', effectSummary: '-130 Gold · Grant Valyrian Relic · +110 Prestige', goldDelta: -130, prestigeDelta: 110, customAction: 'grant_artifact' },
      { id: 'agot_vs_hire', label: 'Hire Him to Train Your Armories', icon: 'shield', effectSummary: '-60 Gold · +1 Capital Dev · +40 Prestige', goldDelta: -60, prestigeDelta: 40, customAction: 'develop_capital' },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'Ashes Beneath the Dragonpit',
    category: 'Dragon Lore',
    illustration: 'dragon_fire',
    body: () => `Workers clearing a collapsed gallery beneath the soot-stained dome uncover scorched bronze chains, melted crowns, and bone dust warm to the touch.`,
    options: () => [
      { id: 'agot_pit_excavate', label: 'Excavate the Vault for Old Treasures', icon: 'gem', effectSummary: '-45 Gold · +120 Gold in Recovered Relics', goldDelta: 75, prestigeDelta: 40 },
      { id: 'agot_pit_seal', label: 'Wall It Up Before Superstition Spreads', icon: 'shield', effectSummary: '+35 Prestige · -10 Stress', prestigeDelta: 35, stressDelta: -10 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'Wildfire Flasks of the Alchemists',
    category: 'Dragon Lore',
    illustration: 'dragon_fire',
    body: () => `A robed pyromancer displays a stoppered clay jar shimmering pale green beneath his lantern, boasting it burns even atop harbor water.`,
    options: () => [
      { id: 'agot_wf_buy', label: 'Commission Fifty Jars for Secret Defense', icon: 'flame', effectSummary: '-90 Gold · +24 Dread · +45 Prestige', goldDelta: -90, dreadDelta: 24, prestigeDelta: 45 },
      { id: 'agot_wf_ban', label: 'Banish the Guild Before a City Burns', icon: 'ban', effectSummary: '+55 Prestige · -12 Stress', prestigeDelta: 55, stressDelta: -12 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'Rumor of Wings Over Dragonstone',
    category: 'Dragon Lore',
    illustration: 'dragon_fire',
    body: () => `Salt-soaked fishers swear a dark shadow circled the smoking peak at dusk, wider than three war-galley sails and screaming like iron tearing stone.`,
    options: () => [
      { id: 'agot_wings_scout', label: 'Send Fast Ships & Spies to Investigate', icon: 'eye', effectSummary: '-40 Gold · +65 Prestige', goldDelta: -40, prestigeDelta: 65 },
      { id: 'agot_wings_scorn', label: 'Mock Sailors’ Tall Tales Over Supper', icon: 'sparkles', effectSummary: '-14 Stress · +20 Prestige', stressDelta: -14, prestigeDelta: 20 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'The Dragon-Horn of Red Bronze',
    category: 'Dragon Lore',
    illustration: 'omen',
    isRare: true,
    body: () => `Captains returning from the Summer Sea present a curved horn banded with tarnished glyphs; whoever blows it reportedly feels their lungs scorch from within.`,
    options: () => [
      { id: 'agot_horn_keep', label: 'Lock the Horn in Your Private Chamber', icon: 'gem', effectSummary: '+20 Dread · +90 Prestige · +16 Stress', dreadDelta: 20, prestigeDelta: 90, stressDelta: 16 },
      { id: 'agot_horn_sell', label: 'Sell It to a Magister of the Free Cities', icon: 'coins', effectSummary: '+175 Gold · -20 Prestige', goldDelta: 175, prestigeDelta: -20 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'Dragonglass Cache on the Shore',
    category: 'Dragon Lore',
    illustration: 'winter_wall',
    body: (c) => `Storm waves carve open a sea cave near ${c.county.name}, revealing baskets of razor-sharp black obsidian daggers wrapped in rotten sealskin.`,
    options: () => [
      { id: 'agot_dg_store', label: 'Crate the Blades for the Northern Watch', icon: 'shield', effectSummary: '+85 Prestige · +30 Piety', prestigeDelta: 85, pietyDelta: 30 },
      { id: 'agot_dg_smith', label: 'Melt Down the Hilt Silver & Sell the Glass', icon: 'coins', effectSummary: '+70 Gold · -12 Prestige', goldDelta: 70, prestigeDelta: -12 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'A Tattered Targaryen Chronicle',
    category: 'Dragon Lore',
    illustration: 'throne',
    body: () => `Behind a loose hearthstone lies a scorched ledger describing royal breeding caves, dragonkeeper wages, and secret sally ports beneath the Red Keep.`,
    options: () => [
      { id: 'agot_chron_read', label: 'Study the Margins Yourself by Candlelight', icon: 'scroll', effectSummary: '+70 Prestige · -8 Stress', prestigeDelta: 70, stressDelta: -8 },
      { id: 'agot_chron_burn', label: 'Feed the Dangerous Pages to the Fire', icon: 'flame', effectSummary: '+10 Dread · +12 Stress', dreadDelta: 10, stressDelta: 12 },
    ],
  },
  {
    family: 'Dragons & Valyrian Steel',
    title: 'The Black-Iron Crown Recovery',
    category: 'Valyrian Steel',
    illustration: 'coronation',
    isRare: true,
    body: () => `A peddler from Dorne quietly reveals a band of dark steel studded with rough square rubies, claiming it was buried after a king fell in the sands.`,
    options: () => [
      { id: 'agot_crown_buy', label: 'Claim the Crown for Your Dynasty', icon: 'crown', effectSummary: '-120 Gold · +150 Prestige · Grant Artifact', goldDelta: -120, prestigeDelta: 150, customAction: 'grant_artifact' },
      { id: 'agot_crown_seize', label: 'Seize It as Stolen Crown Property', icon: 'swords', effectSummary: '+20 Dread · +95 Prestige', dreadDelta: 20, prestigeDelta: 95 },
    ],
  },

  // ===================== 3. NIGHT'S WATCH & BEYOND THE WALL (8) =====================
  {
    family: "Night's Watch & Beyond",
    title: 'Recruits for the Black',
    category: "Night's Watch",
    illustration: 'winter_wall',
    body: (c) => `A wandering recruiter in faded black wool leads a chain of poachers and debtors through ${c.county.name}, asking to empty your dungeon cells for the Wall.`,
    options: () => [
      { id: 'agot_nw_send', label: 'Grant Him Prisoners & Warm Cloaks', icon: 'shield', effectSummary: '-25 Gold · +75 Prestige · -8 Stress', goldDelta: -25, prestigeDelta: 75, stressDelta: -8 },
      { id: 'agot_nw_keep', label: 'Keep Strong Men for Your Own Levy', icon: 'swords', effectSummary: '+35 Gold · -18 Prestige', goldDelta: 35, prestigeDelta: -18 },
    ],
  },
  {
    family: "Night's Watch & Beyond",
    title: 'Three Horn Blasts in the Frost',
    category: "Night's Watch",
    illustration: 'winter_wall',
    isRare: true,
    flavorQuote: 'One for rangers returning. Two for foes. Three for the long night.',
    body: () => `A trembling raven lands from Castle Black carrying half-frozen script: scouts beyond the Fist swear three horn notes echoed through dead pines.`,
    options: () => [
      { id: 'agot_nw_aid', label: 'Dispatch Timber, Oil & Iron Arrows North', icon: 'flame', effectSummary: '-85 Gold · +115 Prestige', goldDelta: -85, prestigeDelta: 115 },
      { id: 'agot_nw_dismiss', label: 'Dismiss It as Wildling Tricks', icon: 'ban', effectSummary: '+20 Gold Saved · +12 Stress', goldDelta: 20, stressDelta: 12 },
    ],
  },
  {
    family: "Night's Watch & Beyond",
    title: 'Raiders Scaling the Gorge',
    category: 'Beyond the Wall',
    illustration: 'battle',
    body: () => `Free Folk warriors armed with bone spears and mammoth-hide shields have slipped across the western ravine to loot outlying steadings.`,
    options: () => [
      { id: 'agot_ff_ride', label: 'Lead a Swift Outrider Ambush', icon: 'swords', effectSummary: '+85 Prestige · +15 Dread · -0.05 Health', prestigeDelta: 85, dreadDelta: 15, healthDelta: -0.05 },
      { id: 'agot_ff_fortify', label: 'Strengthen Watchtowers & Beacons', icon: 'shield', effectSummary: '-55 Gold · +1 Capital Dev', goldDelta: -55, customAction: 'develop_capital' },
    ],
  },
  {
    family: "Night's Watch & Beyond",
    title: 'The Deserter Found South of the Gift',
    category: "Night's Watch",
    illustration: 'dungeon_trial',
    body: (c) => `Watchmen drag a frostbitten boy in torn black wool into ${c.county.name}. He weeps that shadows moved between the weirwoods and begs for mercy.`,
    options: () => [
      { id: 'agot_nw_execute', label: 'Pass the Sentence & Swing the Sword', icon: 'swords', effectSummary: '+55 Prestige · +16 Dread · +8 Stress', prestigeDelta: 55, dreadDelta: 16, stressDelta: 8 },
      { id: 'agot_nw_spare', label: 'Return Him Bound to Castle Black', icon: 'scale', effectSummary: '+35 Prestige · -10 Stress', prestigeDelta: 35, stressDelta: -10 },
    ],
  },
  {
    family: "Night's Watch & Beyond",
    title: 'Trade Ships at Eastwatch',
    category: "Night's Watch",
    illustration: 'storm_fleet',
    body: () => `Ibbish whalers and Braavosi fur-cogs barter salted beef, iron axes, and pine pitch for ivory and pelts beneath the cold cliffs of Eastwatch.`,
    options: () => [
      { id: 'agot_nw_trade_buy', label: 'Broker a Fair Royal Customs Deal', icon: 'coins', effectSummary: '+75 Gold · +35 Prestige', goldDelta: 75, prestigeDelta: 35 },
      { id: 'agot_nw_trade_arm', label: 'Buy Whale-Oil & Axes for the Garrisons', icon: 'shield', effectSummary: '-40 Gold · +65 Prestige', goldDelta: -40, prestigeDelta: 65 },
    ],
  },
  {
    family: "Night's Watch & Beyond",
    title: 'The King-Beyond-the-Wall Rumor',
    category: 'Beyond the Wall',
    illustration: 'winter_wall',
    body: () => `Captives insist rival clans—horned giants, bronze-clad hillfolk, and cave-dwellers—have ceased blood-feuds to gather beneath a single singing chief.`,
    options: () => [
      { id: 'agot_kbtw_prepare', label: 'Call Banners & Stock Winter Rations', icon: 'shield', effectSummary: '-65 Gold · +90 Prestige', goldDelta: -65, prestigeDelta: 90 },
      { id: 'agot_kbtw_sow', label: 'Pay Turncoats to Divide the Clans', icon: 'eye', effectSummary: '-45 Gold · +15 Dread · +40 Prestige', goldDelta: -45, dreadDelta: 15, prestigeDelta: 40 },
    ],
  },
  {
    family: "Night's Watch & Beyond",
    title: 'Giant Bones in the Haunted Forest',
    category: 'Beyond the Wall',
    illustration: 'hunt',
    body: () => `Rangers returning from a month-long sweep lay a weathered femur longer than a spear before your hall steps, muttering that the old songs were true.`,
    options: () => [
      { id: 'agot_giant_trophy', label: 'Mount It Above the Great Hall Door', icon: 'crown', effectSummary: '+70 Prestige · -10 Stress', prestigeDelta: 70, stressDelta: -10 },
      { id: 'agot_giant_citadel', label: 'Send It South for the Archmaesters', icon: 'scroll', effectSummary: '+45 Gold · +35 Prestige', goldDelta: 45, prestigeDelta: 35 },
    ],
  },
  {
    family: "Night's Watch & Beyond",
    title: 'Refugees Knocking at the Tunnel Gate',
    category: "Night's Watch",
    illustration: 'winter_wall',
    body: () => `Hundreds of ragged women and children huddle before the iron bars, offering amber beads and bronze knives in return for safe pasture south of the ice.`,
    options: () => [
      { id: 'agot_ref_open', label: 'Let Them Settle the Empty Gift Lands', icon: 'handshake', effectSummary: '-30 Gold · +1 Capital Dev · +50 Prestige', goldDelta: -30, prestigeDelta: 50, customAction: 'develop_capital' },
      { id: 'agot_ref_bar', label: 'Keep the Gate Barred & Double the Watch', icon: 'ban', effectSummary: '+18 Dread · +12 Stress', dreadDelta: 18, stressDelta: 12 },
    ],
  },

  // ===================== 4. TRIAL BY COMBAT, JUSTICE & BLACK CELLS (7) =====================
  {
    family: 'Trial by Combat & Justice',
    title: 'A Demand for Trial by Combat',
    category: 'Justice',
    illustration: 'dungeon_trial',
    body: (c) => `Charged with treasonous tolls, ${c.vassal.firstName} flings an iron glove upon the flagstones and cries out to let steel reveal the truth before lords and kin.`,
    options: (c) => [
      { id: 'agot_tbc_champ', label: 'Name Your Fiercest Sworn Sword Champion', icon: 'swords', effectSummary: '+75 Prestige · +15 Dread', prestigeDelta: 75, dreadDelta: 15 },
      { id: 'agot_tbc_self', label: 'Draw Your Own Blade in the Circle', icon: 'crown', effectSummary: '+120 Prestige · -0.06 Health · +10 Stress', prestigeDelta: 120, healthDelta: -0.06, stressDelta: 10 },
      { id: 'agot_tbc_ransom', label: 'Deny the Duel & Accept a Heavy Fine', icon: 'coins', effectSummary: `+110 Gold · -18 Opinion with ${c.vassal.firstName}`, goldDelta: 110, opinionTargetId: c.vassal.id, opinionDelta: -18 },
    ],
  },
  {
    family: 'Trial by Combat & Justice',
    title: 'Trial by Seven Proposed',
    category: 'Justice',
    illustration: 'tourney',
    isRare: true,
    body: () => `Ancient precedent is cited aloud: seven sworn knights against seven on the churned mud of the outer bailey to settle an accusation shaking the realm.`,
    options: () => [
      { id: 'agot_tb7_accept', label: 'Sanction the Grand Trial of Seven', icon: 'swords', effectSummary: '+130 Prestige · +20 Dread · -0.05 Health', prestigeDelta: 130, dreadDelta: 20, healthDelta: -0.05 },
      { id: 'agot_tb7_decline', label: 'Rule Strictly by Witness Testimony', icon: 'scale', effectSummary: '+50 Prestige · -10 Stress', prestigeDelta: 50, stressDelta: -10 },
    ],
  },
  {
    family: 'Trial by Combat & Justice',
    title: 'The Black Cells Hunger',
    category: 'Justice',
    illustration: 'dungeon_trial',
    body: (c) => `Your gaoler asks whether a stubborn conspirator caught tampering with ${c.county.name}’s grain stores should be moved up to daylight or left below with rats.`,
    options: () => [
      { id: 'agot_bc_mercy', label: 'Move Him to a Clean Tower Room', icon: 'handshake', effectSummary: '+35 Prestige · -10 Stress', prestigeDelta: 35, stressDelta: -10 },
      { id: 'agot_bc_black', label: 'Leave Him in the Deepest Dark', icon: 'skull', effectSummary: '+22 Dread · +12 Stress', dreadDelta: 22, stressDelta: 12 },
    ],
  },
  {
    family: 'Trial by Combat & Justice',
    title: 'The King’s Justice Rides Out',
    category: 'Justice',
    illustration: 'dungeon_trial',
    body: (c) => `A silent headsman arrives with a waxed parchment warrant and awaits your final word on an outlaw knight captured near ${c.county.name}.`,
    options: () => [
      { id: 'agot_kj_block', label: 'Take His Head Upon the Stone Block', icon: 'swords', effectSummary: '+16 Dread · +45 Prestige', dreadDelta: 16, prestigeDelta: 45 },
      { id: 'agot_kj_wall', label: 'Strip His Spurs & Send Him to the Wall', icon: 'shield', effectSummary: '+60 Prestige · -6 Stress', prestigeDelta: 60, stressDelta: -6 },
    ],
  },
  {
    family: 'Trial by Combat & Justice',
    title: 'The Poisoner’s Confession',
    category: 'Justice',
    illustration: 'intrigue',
    body: (c) => `Cornered with a vial of pale tears beneath his sleeve, a pantry steward offers to name who hired him in return for his tongue and life.`,
    options: (c) => [
      { id: 'agot_pois_spare', label: 'Accept His Confession & Take a Hook', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName} · +40 Prestige`, opinionTargetId: c.vassal.id, customAction: 'gain_hook', prestigeDelta: 40 },
      { id: 'agot_pois_hang', label: 'Hang Him Publicly Without Delay', icon: 'skull', effectSummary: '+20 Dread · +10 Stress', dreadDelta: 20, stressDelta: 10 },
    ],
  },
  {
    family: 'Trial by Combat & Justice',
    title: 'Feuding Bannermen Seek a Verdict',
    category: 'Justice',
    illustration: 'throne',
    body: (c) => `Both ${c.vassal.firstName} and ${c.otherVassal.firstName} claim the same mill-stream and ferry toll; bloodshed waits only on your word.`,
    options: (c) => [
      { id: 'agot_feud_split', label: 'Split the Toll Fairly Down the Middle', icon: 'scale', effectSummary: '+55 Prestige · +10 Opinion Each', prestigeDelta: 55, opinionTargetId: c.vassal.id, opinionDelta: 10 },
      { id: 'agot_feud_seize', label: 'Declare the Crossing Crown Property', icon: 'coins', effectSummary: '+75 Gold · +12 Dread', goldDelta: 75, dreadDelta: 12 },
    ],
  },
  {
    family: 'Trial by Combat & Justice',
    title: 'The Ransom Negotiations',
    category: 'Justice',
    illustration: 'trade',
    body: (c) => `Kin of a captured noble captain offer a velvet purse of silver stags and two fine destriers for his swift release from ${c.county.name}.`,
    options: () => [
      { id: 'agot_ran_take', label: 'Accept the Gold & Fine Steeds', icon: 'coins', effectSummary: '+110 Gold · +35 Prestige', goldDelta: 110, prestigeDelta: 35 },
      { id: 'agot_ran_hold', label: 'Hold Him as a Political Hostage', icon: 'shield', effectSummary: '+18 Dread · +20 Prestige', dreadDelta: 18, prestigeDelta: 20 },
    ],
  },

  // ===================== 5. TOURNEYS, MELEE & NAMEDAY FEASTS (7) =====================
  {
    family: 'Tourneys & Nameday Feasts',
    title: 'The Grand Tourney Lists',
    category: 'Tourney',
    illustration: 'tourney',
    body: (c) => `Silk pavilions bloom outside ${c.county.name}. Heralds blow long bronze horns as lords wager estates upon the tilt and grand melee.`,
    options: () => [
      { id: 'agot_trny_sponsor', label: 'Host a Splendid Champion’s Purse', icon: 'coins', effectSummary: '-75 Gold · +115 Prestige · -18 Stress', goldDelta: -75, prestigeDelta: 115, stressDelta: -18 },
      { id: 'agot_trny_tilt', label: 'Lower Your Visor & Ride the Tilt', icon: 'swords', effectSummary: '+95 Prestige · -0.05 Health', prestigeDelta: 95, healthDelta: -0.05 },
      { id: 'agot_trny_bet', label: 'Wager Cleverly on Dark-Horse Knights', icon: 'gem', effectSummary: '+85 Gold · +25 Prestige', goldDelta: 85, prestigeDelta: 25 },
    ],
  },
  {
    family: 'Tourneys & Nameday Feasts',
    title: 'Queen of Love and Beauty',
    category: 'Tourney',
    illustration: 'tourney',
    body: () => `Having unhorsed three veteran riders, the champion lowers his lance toward the painted gallery, ready to drop a wreath of blue roses into a lady’s lap.`,
    options: (c) => [
      { id: 'agot_qlb_applaud', label: 'Lead the Standing Applause', icon: 'heart', effectSummary: '+45 Prestige · -14 Stress', prestigeDelta: 45, stressDelta: -14 },
      { id: 'agot_qlb_rumor', label: 'Note Whose Eyes Never Left the Crown', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName} · +10 Stress`, opinionTargetId: c.vassal.id, customAction: 'gain_hook', stressDelta: 10 },
    ],
  },
  {
    family: 'Tourneys & Nameday Feasts',
    title: 'The Mystery Knight of the Elm',
    category: 'Tourney',
    illustration: 'tourney',
    body: () => `A slender rider bearing a mismatched shield and painted elm-tree sigil has unhorsed two proud lords in a single afternoon.`,
    options: () => [
      { id: 'agot_mk_recruit', label: 'Summon & Offer a Sworn Retinue Post', icon: 'shield', effectSummary: 'Recruit Knight · +55 Prestige', customAction: 'recruit_knight', prestigeDelta: 55 },
      { id: 'agot_mk_unhelm', label: 'Order Them Unhelmed Before the Gallery', icon: 'eye', effectSummary: '+10 Dread · +20 Prestige', dreadDelta: 10, prestigeDelta: 20 },
    ],
  },
  {
    family: 'Tourneys & Nameday Feasts',
    title: 'The Seventy-Seven Course Feast',
    category: 'Feast',
    illustration: 'feast',
    body: () => `Lamprey pie, honeyed swan, Dornish red, and frosted lemon cakes crowd the high table as musicians strike up old ballads of conquered kings.`,
    options: () => [
      { id: 'agot_feast_toast', label: 'Toast the Unity of the Seven Kingdoms', icon: 'crown', effectSummary: '-50 Gold · +75 Prestige · -22 Stress', goldDelta: -50, prestigeDelta: 75, stressDelta: -22, customAction: 'start_feast_bonus' },
      { id: 'agot_feast_watch', label: 'Sip Water & Watch Every Table', icon: 'eye', effectSummary: '+12 Dread · +25 Prestige', dreadDelta: 12, prestigeDelta: 25 },
    ],
  },
  {
    family: 'Tourneys & Nameday Feasts',
    title: 'A Song Never Sung Twice',
    category: 'Feast',
    illustration: 'feast',
    body: () => `A bold singer leaps onto a trestle bench and strums a forbidden tune mocking greedy tax-lords and soft southern knights until half the hall roars.`,
    options: () => [
      { id: 'agot_song_tip', label: 'Toss Him a Gold Stag & Laugh', icon: 'sparkles', effectSummary: '-15 Gold · -18 Stress · +25 Prestige', goldDelta: -15, stressDelta: -18, prestigeDelta: 25 },
      { id: 'agot_song_strings', label: 'Snap His Lute Strings & Silence the Hall', icon: 'ban', effectSummary: '+16 Dread · +8 Stress', dreadDelta: 16, stressDelta: 8 },
    ],
  },
  {
    family: 'Tourneys & Nameday Feasts',
    title: 'The Boar Hunt in the Kingswood',
    category: 'Hunt',
    illustration: 'hunt',
    body: () => `Hounds bay deep among ancient oaks as a scarred white-tusked boar bursts from the bracken right across your hunting party’s path.`,
    options: () => [
      { id: 'agot_boar_spear', label: 'Meet the Charge With Your Own Boar-Spear', icon: 'swords', effectSummary: '+90 Prestige · -14 Stress · -0.06 Health', prestigeDelta: 90, stressDelta: -14, healthDelta: -0.06, customAction: 'hunt_trophy' },
      { id: 'agot_boar_step', label: 'Signal the Huntsmen to Close the Net', icon: 'shield', effectSummary: '+30 Prestige · -10 Stress', prestigeDelta: 30, stressDelta: -10 },
    ],
  },
  {
    family: 'Tourneys & Nameday Feasts',
    title: 'Nameday Gifts Across the Realm',
    category: 'Feast',
    illustration: 'feast',
    body: (c) => `Courtiers pile carpets, hunting hounds, and Myrish glass lenses before your dais, watching closely whose gift draws the warmest smile.`,
    options: (c) => [
      { id: 'agot_nd_thank', label: `Praise ${c.vassal.firstName}’s Gift Above All`, icon: 'handshake', effectSummary: `+22 Opinion with ${c.vassal.firstName} · -12 Stress`, opinionTargetId: c.vassal.id, opinionDelta: 22, stressDelta: -12 },
      { id: 'agot_nd_share', label: 'Distribute Half the Gifts to the Poor', icon: 'heart', effectSummary: '+65 Prestige · -16 Stress', prestigeDelta: 65, stressDelta: -16 },
    ],
  },

  // ===================== 6. IRONBORN REAVING & OLD WAY (6) =====================
  {
    family: 'Ironborn & the Old Way',
    title: 'Longships Off the Sunset Coast',
    category: 'Ironborn',
    illustration: 'storm_fleet',
    body: (c) => `Squid-prowed galleys slip out of morning sea-fog toward ${c.county.name}, oars feathered in eerie silence until the iron horns howl.`,
    options: () => [
      { id: 'agot_ib_counter', label: 'Launch War Galleys to Smash the Raiders', icon: 'swords', effectSummary: '-65 Gold · +110 Prestige · +15 Dread', goldDelta: -65, prestigeDelta: 110, dreadDelta: 15 },
      { id: 'agot_ib_fortify', label: 'Bar the Harbors & Ring Signal Bells', icon: 'shield', effectSummary: '-45 Gold · +1 Capital Dev', goldDelta: -45, customAction: 'develop_capital' },
      { id: 'agot_ib_pay', label: 'Buy Safe Passage With Silver', icon: 'coins', effectSummary: '-90 Gold · -25 Prestige', goldDelta: -90, prestigeDelta: -25 },
    ],
  },
  {
    family: 'Ironborn & the Old Way',
    title: 'The Iron Price',
    category: 'Ironborn',
    illustration: 'storm_fleet',
    flavorQuote: 'A man wears only what he took in blood.',
    body: () => `Grizzled sea-captains scoff at silk purses and gold coinage, boasting that honest plunder keeps oarsmen sharp and lords feared.`,
    options: () => [
      { id: 'agot_ip_praise', label: 'Toast the Bold Captains & Hire Privateers', icon: 'swords', effectSummary: '+75 Gold · +18 Dread · -15 Prestige', goldDelta: 75, dreadDelta: 18, prestigeDelta: -15 },
      { id: 'agot_ip_rebuke', label: 'Assert That Order Builds Greater Wealth', icon: 'scale', effectSummary: '+60 Prestige · +1 Capital Dev', prestigeDelta: 60, customAction: 'develop_capital' },
    ],
  },
  {
    family: 'Ironborn & the Old Way',
    title: 'Driftwood Chests After a Gale',
    category: 'Ironborn',
    illustration: 'storm_fleet',
    body: (c) => `Wreckage from a Lyseni spice-carrack washes ashore beneath ${c.county.name}’s basalt cliffs, spilling velvet bolts and sealed wine amphorae.`,
    options: () => [
      { id: 'agot_wreck_claim', label: 'Claim Salvage for the Royal Chest', icon: 'coins', effectSummary: '+85 Gold · +25 Prestige', goldDelta: 85, prestigeDelta: 25 },
      { id: 'agot_wreck_rescue', label: 'Pull Survivors From the Surf & Ransom', icon: 'handshake', effectSummary: '+50 Gold · +45 Prestige · -10 Stress', goldDelta: 50, prestigeDelta: 45, stressDelta: -10 },
    ],
  },
  {
    family: 'Ironborn & the Old Way',
    title: 'Voices of the Kingsmoot',
    category: 'Ironborn',
    illustration: 'coronation',
    body: () => `Captains gather beside salt-bleached whale ribs, clashing axes to acclaim whichever lord promises the boldest sails and deepest coffers.`,
    options: () => [
      { id: 'agot_km_gold', label: 'Pour Silver & Fine Wine Before the Captains', icon: 'coins', effectSummary: '-60 Gold · +110 Prestige', goldDelta: -60, prestigeDelta: 110 },
      { id: 'agot_km_steel', label: 'Challenge Any Dissenter to Steel', icon: 'swords', effectSummary: '+22 Dread · +75 Prestige', dreadDelta: 22, prestigeDelta: 75 },
    ],
  },
  {
    family: 'Ironborn & the Old Way',
    title: 'Chain Across the Harbor Mouth',
    category: 'Ironborn',
    illustration: 'storm_fleet',
    body: (c) => `Shipwrights in ${c.county.name} sketch a massive iron harbor boom capable of trapping enemy longships inside the bay under arrow-fire.`,
    options: () => [
      { id: 'agot_boom_build', label: 'Forge the Harbor Chain', icon: 'shield', effectSummary: '-85 Gold · +1 Capital Dev · +60 Prestige', goldDelta: -85, prestigeDelta: 60, customAction: 'develop_capital' },
      { id: 'agot_boom_skip', label: 'Keep Funds for Hull Repairs Instead', icon: 'coins', effectSummary: '+35 Gold · +10 Prestige', goldDelta: 35, prestigeDelta: 10 },
    ],
  },
  {
    family: 'Ironborn & the Old Way',
    title: 'A Captured Salt-Captain’s Oath',
    category: 'Ironborn',
    illustration: 'dungeon_trial',
    body: () => `A battered reaver offers to guide your galleys through uncharted reefs and smuggler coves if you spare his crew the gallows.`,
    options: () => [
      { id: 'agot_sc_hire', label: 'Enlist Him as Your Master Navigator', icon: 'compass', effectSummary: '+60 Gold · Recruit Knight', goldDelta: 60, customAction: 'recruit_knight' },
      { id: 'agot_sc_hang', label: 'String Him From the Harbor Crane', icon: 'skull', effectSummary: '+18 Dread · +35 Prestige', dreadDelta: 18, prestigeDelta: 35 },
    ],
  },

  // ===================== 7. DORNISH SCHEMES, POISONS & SUNSPEAR (6) =====================
  {
    family: 'Dornish Schemes & Poisons',
    title: 'The Vial of Tears from Lys',
    category: 'Dornish Intrigue',
    illustration: 'intrigue',
    body: () => `An apothecary in silk gloves offers a clear, odorless droplet said to vanish into Arbor gold without leaving a single bitter note.`,
    options: () => [
      { id: 'agot_dn_buy', label: 'Hide the Vial Beneath a Loose Floorboard', icon: 'eye', effectSummary: '-65 Gold · +20 Dread · +12 Stress', goldDelta: -65, dreadDelta: 20, stressDelta: 12 },
      { id: 'agot_dn_destroy', label: 'Shatter It Into the Salt Wells', icon: 'shield', effectSummary: '+55 Prestige · -12 Stress', prestigeDelta: 55, stressDelta: -12 },
    ],
  },
  {
    family: 'Dornish Schemes & Poisons',
    title: 'Sand Steeds of the Red Mountains',
    category: 'Dorne',
    illustration: 'hunt',
    body: () => `A sun-weathered horse-master presents two slender chestnut mares able to gallop across stony passes for twice as long as northern chargers.`,
    options: () => [
      { id: 'agot_dn_horse', label: 'Buy the Pair for Your Courier Riders', icon: 'coins', effectSummary: '-55 Gold · +65 Prestige · -14 Stress', goldDelta: -55, prestigeDelta: 65, stressDelta: -14 },
      { id: 'agot_dn_gift', label: 'Present Them to a Rival Lord as Goodwill', icon: 'handshake', effectSummary: '-40 Gold · +75 Prestige', goldDelta: -40, prestigeDelta: 75 },
    ],
  },
  {
    family: 'Dornish Schemes & Poisons',
    title: 'Citrus Gardens & Secret Letters',
    category: 'Dornish Intrigue',
    illustration: 'feast',
    body: (c) => `Beside cool marble fountains, ${c.vassal.firstName} casually passes you a folded orange blossom hiding a coded note about troop counts on the Boneway.`,
    options: (c) => [
      { id: 'agot_dn_ally', label: `Cultivate ${c.vassal.firstName}’s Trust`, icon: 'handshake', effectSummary: `Make Friend with ${c.vassal.firstName} · +30 Prestige`, opinionTargetId: c.vassal.id, customAction: 'make_friend', prestigeDelta: 30 },
      { id: 'agot_dn_counter', label: 'Slip False Numbers Back Through the Spy', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName}`, opinionTargetId: c.vassal.id, customAction: 'gain_hook' },
    ],
  },
  {
    family: 'Dornish Schemes & Poisons',
    title: 'The Red Viper’s Challenge',
    category: 'Dorne',
    illustration: 'tourney',
    body: () => `A flamboyant spearman mocks northern armor as heavy tin pots and offers a friendly exhibition bout before the courtyard fountains.`,
    options: () => [
      { id: 'agot_dn_spar', label: 'Accept With Blunted Steel & Laugh', icon: 'swords', effectSummary: '+75 Prestige · -10 Stress · -0.04 Health', prestigeDelta: 75, stressDelta: -10, healthDelta: -0.04 },
      { id: 'agot_dn_toast', label: 'Trade Wine & Stories Instead', icon: 'sparkles', effectSummary: '-18 Stress · +25 Prestige', stressDelta: -18, prestigeDelta: 25 },
    ],
  },
  {
    family: 'Dornish Schemes & Poisons',
    title: 'Skirmish in the Prince’s Pass',
    category: 'Dorne',
    illustration: 'battle',
    body: () => `Marcher lords and desert outriders trade arrows across a narrow limestone gorge where caravans pay double tolls after dusk.`,
    options: () => [
      { id: 'agot_pp_garrison', label: 'Fund a Neutral Toll-Watch', icon: 'shield', effectSummary: '-45 Gold · +65 Gold Trade Revenue', goldDelta: 20, prestigeDelta: 45 },
      { id: 'agot_pp_raid', label: 'Let Your Marchers Seize the Toll House', icon: 'swords', effectSummary: '+70 Gold · +15 Dread', goldDelta: 70, dreadDelta: 15 },
    ],
  },
  {
    family: 'Dornish Schemes & Poisons',
    title: 'Unbowed, Unbent, Unbroken',
    category: 'Dorne',
    illustration: 'throne',
    body: () => `A diplomatic envoy reminds your council in velvet tones that old mountain passes swallowed armies larger than yours and asks that regional customs stay untouched.`,
    options: () => [
      { id: 'agot_uuu_respect', label: 'Confirm Their Ancient Freedoms', icon: 'scroll', effectSummary: '+85 Prestige · -12 Stress', prestigeDelta: 85, stressDelta: -12 },
      { id: 'agot_uuu_demand', label: 'Demand Stricter Royal Tribute', icon: 'coins', effectSummary: '+90 Gold · +14 Dread · +12 Stress', goldDelta: 90, dreadDelta: 14, stressDelta: 12 },
    ],
  },

  // ===================== 8. THE CITADEL, MAESTERS & RAVENRY (6) =====================
  {
    family: 'The Citadel & Maesters',
    title: 'A White Raven from Oldtown',
    category: 'Citadel',
    illustration: 'omen',
    isRare: true,
    body: () => `A rare snow-white raven circles your tower thrice and settles on the stone parapet, signaling the Archmaesters’ solemn verdict that the long summer turns.`,
    options: () => [
      { id: 'agot_wr_stock', label: 'Fill Granaries Across Every Shire', icon: 'coins', effectSummary: '-65 Gold · +1 Capital Dev · +75 Prestige', goldDelta: -65, prestigeDelta: 75, customAction: 'develop_capital' },
      { id: 'agot_wr_feast', label: 'Host One Last Grand Autumn Banquet', icon: 'sparkles', effectSummary: '-40 Gold · -22 Stress · +45 Prestige', goldDelta: -40, stressDelta: -22, prestigeDelta: 45 },
    ],
  },
  {
    family: 'The Citadel & Maesters',
    title: 'The Maester’s Forged Chain',
    category: 'Citadel',
    illustration: 'throne',
    body: () => `Your grey-robed castle maester presents two new links—silver for healing, gold for sums—and offers to expand the rookery and infirmary.`,
    options: () => [
      { id: 'agot_mc_fund', label: 'Build a New Scriptorium & Apothecary', icon: 'scroll', effectSummary: '-50 Gold · +0.08 Health · +45 Prestige', goldDelta: -50, healthDelta: 0.08, prestigeDelta: 45 },
      { id: 'agot_mc_audit', label: 'Put Him Strictly on Tax & Ledger Duty', icon: 'coins', effectSummary: '+65 Gold · +10 Stress', goldDelta: 65, stressDelta: 10 },
    ],
  },
  {
    family: 'The Citadel & Maesters',
    title: 'The Glass Candle Flickers',
    category: 'Citadel',
    illustration: 'omen',
    isRare: true,
    body: () => `A hushed letter from a rebel acolyte claims a twist of obsidian tallow long cold for three centuries has begun to burn with sharp pale fire.`,
    options: () => [
      { id: 'agot_gc_patron', label: 'Quietly Sponsor His Secret Studies', icon: 'sparkles', effectSummary: '-55 Gold · +90 Prestige · +10 Stress', goldDelta: -55, prestigeDelta: 90, stressDelta: 10 },
      { id: 'agot_gc_burn', label: 'Order the Archmaesters to Lock It Away', icon: 'ban', effectSummary: '+45 Prestige · -10 Stress', prestigeDelta: 45, stressDelta: -10 },
    ],
  },
  {
    family: 'The Citadel & Maesters',
    title: 'A Stray Raven Over the Yard',
    category: 'Citadel',
    illustration: 'intrigue',
    body: (c) => `Your kennel-master catches an exhausted raven bound for an unknown coast; a tiny wax tube dangles from its leg.`,
    options: (c) => [
      { id: 'agot_sr_read', label: 'Steam Open the Wax & Read the Cipher', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName} · +25 Prestige`, opinionTargetId: c.vassal.id, customAction: 'gain_hook', prestigeDelta: 25 },
      { id: 'agot_sr_fly', label: 'Release the Bird Unharmed', icon: 'feather', effectSummary: '+30 Prestige · -10 Stress', prestigeDelta: 30, stressDelta: -10 },
    ],
  },
  {
    family: 'The Citadel & Maesters',
    title: 'Disputed Histories of Oldtown',
    category: 'Citadel',
    illustration: 'throne',
    body: () => `A young scribe requests royal silver to print a chronicle portraying your dynasty’s forebears as noble lawgivers rather than ruthless conquerors.`,
    options: () => [
      { id: 'agot_dh_pay', label: 'Commission Illuminated Copies', icon: 'scroll', effectSummary: '-45 Gold · +95 Prestige', goldDelta: -45, prestigeDelta: 95 },
      { id: 'agot_dh_truth', label: 'Insist the Old Battles Be Told Plainly', icon: 'swords', effectSummary: '+15 Dread · +45 Prestige', dreadDelta: 15, prestigeDelta: 45 },
    ],
  },
  {
    family: 'The Citadel & Maesters',
    title: 'Milk of the Poppy & Bitter Teas',
    category: 'Citadel',
    illustration: 'plague',
    body: () => `After sleepless nights of aching joints, your maester sets two goblets on the desk: dreamy relief or harsh willow-bark clarity.`,
    options: () => [
      { id: 'agot_poppy_calm', label: 'Drink the Bitter Clarity Tea', icon: 'shield', effectSummary: '+0.12 Health · +8 Stress', healthDelta: 0.12, stressDelta: 8 },
      { id: 'agot_poppy_sleep', label: 'Take Deep Rest With the White Tonic', icon: 'sparkles', effectSummary: '-28 Stress · -0.04 Health', stressDelta: -28, healthDelta: -0.04 },
    ],
  },

  // ===================== 9. FREE CITIES, IRON BANK & SELLSWORDS (7) =====================
  {
    family: 'Free Cities & Iron Bank',
    title: 'The Iron Bank Sends a Keyholder',
    category: 'Iron Bank',
    illustration: 'trade',
    flavorQuote: 'The Iron Bank will have its due.',
    body: () => `A thin Braavosi in dark charcoal wool lays a carved silver ledger before you. Old war loans draw steeper interest—and rumors hint rival claimants have ears in Braavos.`,
    options: () => [
      { id: 'agot_ib_repay', label: 'Clear a Tranche With Royal Silver', icon: 'coins', effectSummary: '-120 Gold · +95 Prestige', goldDelta: -120, prestigeDelta: 95 },
      { id: 'agot_ib_borrow', label: 'Extend Credit for Immediate War Chest', icon: 'gem', effectSummary: '+220 Gold · -35 Prestige · +16 Stress', goldDelta: 220, prestigeDelta: -35, stressDelta: 16 },
      { id: 'agot_ib_defy', label: 'Mock the Keyholder & Close the Doors', icon: 'ban', effectSummary: '+22 Dread · -70 Prestige', dreadDelta: 22, prestigeDelta: -70 },
    ],
  },
  {
    family: 'Free Cities & Iron Bank',
    title: 'The Golden Company Offers Banners',
    category: 'Sellswords',
    illustration: 'war_council',
    body: () => `A sun-bronzed captain carrying a gilded skull pennant offers seasoned exiled spears and elephant-riders—for a princely retainer.`,
    options: () => [
      { id: 'agot_gc_hire', label: 'Hire a Veteran Captain Into Your Guard', icon: 'swords', effectSummary: '-100 Gold · Recruit Knight · +80 Prestige', goldDelta: -100, customAction: 'recruit_knight', prestigeDelta: 80 },
      { id: 'agot_gc_turn', label: 'Warn Them Never to Land Near Your Shores', icon: 'shield', effectSummary: '+14 Dread · +35 Prestige', dreadDelta: 14, prestigeDelta: 35 },
    ],
  },
  {
    family: 'Free Cities & Iron Bank',
    title: 'A Braavosi Water Dancer at Court',
    category: 'Free Cities',
    illustration: 'tourney',
    body: () => `A wiry duelist armed with a slender hollow blade delights your courtyard by disarming three armored household guards without breaking sweat.`,
    options: () => [
      { id: 'agot_wd_hire', label: 'Hire Him as Sword-Master for Your Hall', icon: 'swords', effectSummary: '-45 Gold · Recruit Knight · -10 Stress', goldDelta: -45, customAction: 'recruit_knight', stressDelta: -10 },
      { id: 'agot_wd_applaud', label: 'Tip Him Silver & Wish Him Fair Winds', icon: 'coins', effectSummary: '-15 Gold · +35 Prestige', goldDelta: -15, prestigeDelta: 35 },
    ],
  },
  {
    family: 'Free Cities & Iron Bank',
    title: 'Myrish Glass & Tapestry Traders',
    category: 'Free Cities',
    illustration: 'trade',
    body: (c) => `Galley merchants unload crystal spyglasses, saffron silk, and blue wool dye along the wharves of ${c.county.name}.`,
    options: () => [
      { id: 'agot_myr_lens', label: 'Buy a Myrish Far-Eye for Your Towers', icon: 'eye', effectSummary: '-50 Gold · +65 Prestige · +1 Capital Dev', goldDelta: -50, prestigeDelta: 65, customAction: 'develop_capital' },
      { id: 'agot_myr_tax', label: 'Levy Steep Harbor Import Dues', icon: 'coins', effectSummary: '+85 Gold · -10 Prestige', goldDelta: 85, prestigeDelta: -10 },
    ],
  },
  {
    family: 'Free Cities & Iron Bank',
    title: 'Magister of Pentos Seeks Charter',
    category: 'Free Cities',
    illustration: 'trade',
    body: () => `Perfumed envoys propose a monopoly on velvet, cheese, and sweet white wine moving across the Narrow Sea.`,
    options: () => [
      { id: 'agot_pen_sign', label: 'Sign the Five-Year Spice Pact', icon: 'scroll', effectSummary: '+110 Gold · +35 Prestige', goldDelta: 110, prestigeDelta: 35 },
      { id: 'agot_pen_open', label: 'Keep Harbors Open to Rival Cities', icon: 'scale', effectSummary: '+65 Prestige · +1 Capital Dev', prestigeDelta: 65, customAction: 'develop_capital' },
    ],
  },
  {
    family: 'Free Cities & Iron Bank',
    title: 'The Faceless Coin',
    category: 'Free Cities',
    illustration: 'intrigue',
    isRare: true,
    body: () => `Upon your pillow lies an ancient iron coin worn smooth on both faces—no note, no wax, no footstep heard by the guards outside.`,
    options: () => [
      { id: 'agot_fm_double', label: 'Double Personal Guards & Sleep in Mail', icon: 'shield', effectSummary: '-40 Gold · +18 Stress · +10 Dread', goldDelta: -40, stressDelta: 18, dreadDelta: 10 },
      { id: 'agot_fm_pocket', label: 'Pocket It Quietly & Say Nothing', icon: 'eye', effectSummary: '+50 Prestige · +20 Stress', prestigeDelta: 50, stressDelta: 20 },
    ],
  },
  {
    family: 'Free Cities & Iron Bank',
    title: 'Pirate King of the Stepstones',
    category: 'Free Cities',
    illustration: 'storm_fleet',
    body: () => `A self-styled corsair lord blocks the southern sea lane, demanding gold ransom for every Arbor wine-cog sailing toward King’s Landing.`,
    options: () => [
      { id: 'agot_ss_crush', label: 'Dispatch War Galleys to Burn His Cove', icon: 'flame', effectSummary: '-75 Gold · +130 Prestige · +18 Dread', goldDelta: -75, prestigeDelta: 130, dreadDelta: 18 },
      { id: 'agot_ss_bribe', label: 'Secretly Turn Him Against Rival Merchants', icon: 'coins', effectSummary: '+60 Gold · +15 Dread', goldDelta: 60, dreadDelta: 15 },
    ],
  },

  // ===================== 10. WINTER, HARVESTS & GREAT SICKNESS (6) =====================
  {
    family: 'Winter & Great Sickness',
    title: 'First Snows on the High Towers',
    category: 'Winter',
    illustration: 'winter_wall',
    body: (c) => `Thin grey sleet sweeps across ${c.county.name} before harvest’s end, frosting orchards and driving shepherds down early from the ridges.`,
    options: () => [
      { id: 'agot_win_store', label: 'Store Salt Pork & Grain in Cellars', icon: 'shield', effectSummary: '-45 Gold · +1 Capital Dev · +35 Prestige', goldDelta: -45, prestigeDelta: 35, customAction: 'develop_capital' },
      { id: 'agot_win_tax', label: 'Collect Extra Hearth-Fuel Dues', icon: 'coins', effectSummary: '+70 Gold · -12 Prestige', goldDelta: 70, prestigeDelta: -12 },
    ],
  },
  {
    family: 'Winter & Great Sickness',
    title: 'Greyscale Ship at the Quarantine Dock',
    category: 'Sickness',
    illustration: 'plague',
    isRare: true,
    body: () => `A salt-crusted cog drifts in flying yellow quarantine rags; deckhands huddle below decks with cracked stony skin.`,
    options: () => [
      { id: 'agot_gs_bar', label: 'Bar the Docks & Escort It Back to Sea', icon: 'ban', effectSummary: '+50 Prestige · +12 Dread', prestigeDelta: 50, dreadDelta: 12 },
      { id: 'agot_gs_treat', label: 'Send Maesters & Vinegar Provisions', icon: 'heart', effectSummary: '-60 Gold · +95 Prestige · -0.05 Health', goldDelta: -60, prestigeDelta: 95, healthDelta: -0.05 },
    ],
  },
  {
    family: 'Winter & Great Sickness',
    title: 'The Great Spring Cough',
    category: 'Sickness',
    illustration: 'plague',
    body: (c) => `Fever and pale coughing sweep the crowded inns of ${c.county.name}, thinning market crowds and stalling caravan wagons.`,
    options: () => [
      { id: 'agot_gsc_shut', label: 'Close the Gates Until the Fever Breaks', icon: 'shield', effectSummary: '-35 Gold · +0.06 Health · +30 Prestige', goldDelta: -35, healthDelta: 0.06, prestigeDelta: 30 },
      { id: 'agot_gsc_open', label: 'Keep Tolls Open Despite the Whispered Panic', icon: 'coins', effectSummary: '+65 Gold · -0.08 Health', goldDelta: 65, healthDelta: -0.08 },
    ],
  },
  {
    family: 'Winter & Great Sickness',
    title: 'Bumper Harvest in the Reach',
    category: 'Harvest',
    illustration: 'trade',
    body: () => `Golden barley, fat pears, and overflowing casks roll north along the Roseroad, pushing grain prices to a ten-year low.`,
    options: () => [
      { id: 'agot_bh_buy', label: 'Fill Royal Stores Cheaply', icon: 'coins', effectSummary: '-30 Gold · +1 Capital Dev · +40 Prestige', goldDelta: -30, prestigeDelta: 40, customAction: 'develop_capital' },
      { id: 'agot_bh_toll', label: 'Tax the Overflowing Wagons', icon: 'scale', effectSummary: '+85 Gold · -8 Prestige', goldDelta: 85, prestigeDelta: -8 },
    ],
  },
  {
    family: 'Winter & Great Sickness',
    title: 'Wolves Along the Frozen Road',
    category: 'Winter',
    illustration: 'hunt',
    body: (c) => `A bold pack led by a giant grey brute scatters sheepfolds outside ${c.county.name} and stalks lone couriers after twilight.`,
    options: () => [
      { id: 'agot_wlf_hunt', label: 'Ride Out With Hounds & Torchbearers', icon: 'swords', effectSummary: '+60 Prestige · -14 Stress', prestigeDelta: 60, stressDelta: -14, customAction: 'hunt_trophy' },
      { id: 'agot_wlf_bounty', label: 'Post a Silver Bounty per Pelt', icon: 'coins', effectSummary: '-25 Gold · +35 Prestige', goldDelta: -25, prestigeDelta: 35 },
    ],
  },
  {
    family: 'Winter & Great Sickness',
    title: 'The Hearthfires of Wintertown',
    category: 'Winter',
    illustration: 'feast',
    body: () => `Smallfolk flood inside the heated stone walls ahead of deep frost, begging for peat, timber, and a bowl of turnip stew.`,
    options: () => [
      { id: 'agot_wt_open', label: 'Share Your Cellars & Warm Halls', icon: 'heart', effectSummary: '-40 Gold · +80 Prestige · -16 Stress', goldDelta: -40, prestigeDelta: 80, stressDelta: -16 },
      { id: 'agot_wt_work', label: 'Trade Rations for Wall & Road Labor', icon: 'scale', effectSummary: '+1 Capital Dev · +20 Prestige', prestigeDelta: 20, customAction: 'develop_capital' },
    ],
  },

  // ===================== 11. NOBLE HOUSES, MARRIAGE & BASTARDS (7) =====================
  {
    family: 'Noble Houses & Bastards',
    title: 'A Bastard’s Petition for Legitimation',
    category: 'Dynasty',
    illustration: 'throne',
    body: (c) => `A capable natural-born noble kneels quietly in ${c.county.name}, asking for a sealed decree permitting them to drop their river or snow surname.`,
    options: () => [
      { id: 'agot_bast_legit', label: 'Sign the Royal Decree of Legitimation', icon: 'scroll', effectSummary: 'Recruit Knight · +55 Prestige · +10 Stress', customAction: 'recruit_knight', prestigeDelta: 55, stressDelta: 10 },
      { id: 'agot_bast_deny', label: 'Grant Them Coin & Keep the Line Clear', icon: 'coins', effectSummary: '-30 Gold · +30 Prestige', goldDelta: -30, prestigeDelta: 30 },
    ],
  },
  {
    family: 'Noble Houses & Bastards',
    title: 'Fostering a Great Lord’s Ward',
    category: 'Dynasty',
    illustration: 'throne',
    body: (c) => `${c.vassal.firstName} offers to send a bright young squire to foster in your hall—a gesture of trust and subtle leverage alike.`,
    options: (c) => [
      { id: 'agot_ward_accept', label: 'Welcome the Ward as Kin', icon: 'handshake', effectSummary: `+20 Opinion with ${c.vassal.firstName} · +40 Prestige`, opinionTargetId: c.vassal.id, opinionDelta: 20, prestigeDelta: 40 },
      { id: 'agot_ward_hostage', label: 'Remind Them Peace Rests on Obedience', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName} · +10 Dread`, opinionTargetId: c.vassal.id, customAction: 'gain_hook', dreadDelta: 10 },
    ],
  },
  {
    family: 'Noble Houses & Bastards',
    title: 'The Proud Banners of a Cadet Branch',
    category: 'Dynasty',
    illustration: 'coronation',
    body: () => `A younger cousin asks permission to quarter your great house sigil on a fresh shield and raise a keep in a fertile border shire.`,
    options: () => [
      { id: 'agot_cad_bless', label: 'Bless the New House & Grant Land', icon: 'crown', effectSummary: '-45 Gold · +95 Prestige · +1 Capital Dev', goldDelta: -45, prestigeDelta: 95, customAction: 'develop_capital' },
      { id: 'agot_cad_keep', label: 'Keep All Banners Under Your Direct Seal', icon: 'shield', effectSummary: '+12 Dread · +20 Prestige', dreadDelta: 12, prestigeDelta: 20 },
    ],
  },
  {
    family: 'Noble Houses & Bastards',
    title: 'A Wedding Bedding Uproar',
    category: 'Marriage',
    illustration: 'feast',
    requiresSpouse: true,
    body: (c) => `Wine-flushed guests chant the old custom loudly across the wedding hall, while ${c.spouse?.firstName || 'your spouse'} shoots you a sharp glance over the rim of their goblet.`,
    options: () => [
      { id: 'agot_wed_join', label: 'Laugh & Embrace the Lively Custom', icon: 'sparkles', effectSummary: '-18 Stress · +35 Prestige', stressDelta: -18, prestigeDelta: 35 },
      { id: 'agot_wed_skip', label: 'Slip Quietly Out With Dignity', icon: 'heart', effectSummary: '+45 Prestige · -12 Stress', prestigeDelta: 45, stressDelta: -12 },
    ],
  },
  {
    family: 'Noble Houses & Bastards',
    title: 'Heir’s First Wooden Sword',
    category: 'Education',
    illustration: 'birth',
    requiresChild: true,
    body: (c) => `In the cobbled yard, ${c.child?.firstName || 'your heir'} refuses to stop swinging a splintered ash blade until the master-at-arms yields the match.`,
    options: () => [
      { id: 'agot_heir_praise', label: 'Praise Their Fire & Gift Fine Practice Steel', icon: 'swords', effectSummary: '-20 Gold · +40 Prestige · -12 Stress', goldDelta: -20, prestigeDelta: 40, stressDelta: -12 },
      { id: 'agot_heir_books', label: 'Remind Them Mind Beats Muscle', icon: 'scroll', effectSummary: '+35 Prestige · -6 Stress', prestigeDelta: 35, stressDelta: -6 },
    ],
  },
  {
    family: 'Noble Houses & Bastards',
    title: 'Rival Bannerman’s Slight at Supper',
    category: 'Dynasty',
    illustration: 'feast',
    body: (c) => `${c.vassal.firstName} conspicuously places your house’s cousin below the salt, drawing stifled whispers along the hall.`,
    options: (c) => [
      { id: 'agot_slight_confront', label: 'Rise & Demand an Immediate Apology', icon: 'crown', effectSummary: `+15 Dread · +50 Prestige · -14 Opinion with ${c.vassal.firstName}`, dreadDelta: 15, prestigeDelta: 50, opinionTargetId: c.vassal.id, opinionDelta: -14 },
      { id: 'agot_slight_file', label: 'Smile Coldly & Remember It Later', icon: 'eye', effectSummary: `Make Rival · +10 Stress`, opinionTargetId: c.vassal.id, customAction: 'make_rival', stressDelta: 10 },
    ],
  },
  {
    family: 'Noble Houses & Bastards',
    title: 'The Hearth-Dowry Dispute',
    category: 'Marriage',
    illustration: 'trade',
    body: () => `Two allied houses quarrel loudly over three casks of Arbor wine and a silver necklace promised in an old betrothal scroll.`,
    options: () => [
      { id: 'agot_dow_pay', label: 'Settle the Difference From Crown Coin', icon: 'coins', effectSummary: '-40 Gold · +60 Prestige · -10 Stress', goldDelta: -40, prestigeDelta: 60, stressDelta: -10 },
      { id: 'agot_dow_rule', label: 'Judge Strictly by the Waxed Contract', icon: 'scale', effectSummary: '+45 Prestige · +20 Gold Fees', prestigeDelta: 45, goldDelta: 20 },
    ],
  },

  // ===================== 12. GREAT COUNCIL, CIVIL WAR & REBELLION (7) =====================
  {
    family: 'Great Council & Rebellion',
    title: 'Ravens Cry for a Great Council',
    category: 'Great Council',
    illustration: 'war_council',
    isRare: true,
    body: () => `Great lords from every corner of the Seven Kingdoms urge a solemn gathering at Harrenhal to settle lingering disputes before steel replaces parchment.`,
    options: () => [
      { id: 'agot_gc_summon', label: 'Host the Great Council in Majesty', icon: 'crown', effectSummary: '-85 Gold · +150 Prestige · -14 Stress', goldDelta: -85, prestigeDelta: 150, stressDelta: -14 },
      { id: 'agot_gc_reject', label: 'Refuse — Only the Crown Decides Law', icon: 'shield', effectSummary: '+22 Dread · +12 Stress', dreadDelta: 22, stressDelta: 12 },
    ],
  },
  {
    family: 'Great Council & Rebellion',
    title: 'Banners Whisper at Dusk',
    category: 'Rebellion',
    illustration: 'war_council',
    body: (c) => `Scouts report armed outriders meeting in dry streambeds near ${c.county.name} wearing cloaks turned inside-out to hide their house colors.`,
    options: (c) => [
      { id: 'agot_reb_strike', label: 'Send Heavy Horse to Scatter the Meeting', icon: 'swords', effectSummary: '+18 Dread · +65 Prestige · -35 Gold', dreadDelta: 18, prestigeDelta: 65, goldDelta: -35 },
      { id: 'agot_reb_parley', label: 'Offer Safe-Conduct & Hear Grievances', icon: 'handshake', effectSummary: `+20 Opinion with ${c.vassal.firstName} · +25 Prestige`, opinionTargetId: c.vassal.id, opinionDelta: 20, prestigeDelta: 25 },
    ],
  },
  {
    family: 'Great Council & Rebellion',
    title: 'Defection of a Turncloak Captain',
    category: 'Rebellion',
    illustration: 'battle',
    body: () => `A mounted sergeant slips past your campfires offering passwords, ford maps, and supply wagon timings for a handful of gold dragons.`,
    options: () => [
      { id: 'agot_tc_pay', label: 'Pay Him & Strike the Supply Train', icon: 'coins', effectSummary: '-35 Gold · +110 Gold Captured · +60 Prestige', goldDelta: 75, prestigeDelta: 60 },
      { id: 'agot_tc_hang', label: 'Never Trust a Oathbreaker — Hang Him', icon: 'skull', effectSummary: '+18 Dread · +45 Prestige', dreadDelta: 18, prestigeDelta: 45 },
    ],
  },
  {
    family: 'Great Council & Rebellion',
    title: 'Hold the Crossroads Inn',
    category: 'Civil War',
    illustration: 'battle',
    body: () => `Where the Kingsroad meets the High Road, a stone tavern has become the hinge controlling every courier and wagon across the central realm.`,
    options: () => [
      { id: 'agot_xr_garr', label: 'Garrison It With Loyal Spearmen', icon: 'shield', effectSummary: '-40 Gold · +70 Prestige', goldDelta: -40, prestigeDelta: 70 },
      { id: 'agot_xr_toll', label: 'Tax Both Friends & Neutral Carts', icon: 'coins', effectSummary: '+85 Gold · -12 Prestige', goldDelta: 85, prestigeDelta: -12 },
    ],
  },
  {
    family: 'Great Council & Rebellion',
    title: 'The Black-Hooded Brotherhood',
    category: 'Rebellion',
    illustration: 'hunt',
    body: (c) => `Outlaw archers in moss-green cloaks rob crown tax wagons near ${c.county.name} and hand half the copper back to starving villagers.`,
    options: () => [
      { id: 'agot_bh_hunt', label: 'Scour the Woods With Knights & Dogs', icon: 'swords', effectSummary: '+16 Dread · +75 Gold Recovered', dreadDelta: 16, goldDelta: 75 },
      { id: 'agot_bh_pardon', label: 'Pardon the Leader if He Guards the Road', icon: 'handshake', effectSummary: 'Recruit Knight · +45 Prestige', customAction: 'recruit_knight', prestigeDelta: 45 },
    ],
  },
  {
    family: 'Great Council & Rebellion',
    title: 'A Pretender’s Forged Seal',
    category: 'Civil War',
    illustration: 'intrigue',
    body: () => `A proclamation bearing a suspiciously soft wax crest circulates in market squares, declaring a rival branch rightful heir to your seat.`,
    options: () => [
      { id: 'agot_pret_burn', label: 'Burn Every Copy & Hang the Printers', icon: 'flame', effectSummary: '+20 Dread · +50 Prestige', dreadDelta: 20, prestigeDelta: 50 },
      { id: 'agot_pret_answer', label: 'Issue a Sharp Herald’s Counter-Decree', icon: 'scroll', effectSummary: '+85 Prestige · -10 Stress', prestigeDelta: 85, stressDelta: -10 },
    ],
  },
  {
    family: 'Great Council & Rebellion',
    title: 'Bending the Knee',
    category: 'Civil War',
    illustration: 'iron_throne',
    body: (c) => `After bitter skirmishes, ${c.vassal.firstName} lays their sheathed sword upon the steps of your dais, waiting to hear whether peace means mercy or chains.`,
    options: (c) => [
      { id: 'agot_knee_mercy', label: 'Return the Sword & Seal Reconciliation', icon: 'handshake', effectSummary: `+25 Opinion with ${c.vassal.firstName} · +95 Prestige`, opinionTargetId: c.vassal.id, opinionDelta: 25, prestigeDelta: 95 },
      { id: 'agot_knee_tax', label: 'Demand Hostages & Heavy War Indemnity', icon: 'coins', effectSummary: '+135 Gold · +18 Dread', goldDelta: 135, dreadDelta: 18 },
    ],
  },

  // ===================== 13. ARCANE LORE, WEIRWOODS & PROPHECIES (6) =====================
  {
    family: 'Weirwoods & Prophecies',
    title: 'Red Eyes in the Godswood',
    category: 'Arcane Lore',
    illustration: 'omen',
    isRare: true,
    body: () => `A pale heart tree stands silent inside the fog of the godswood; amber sap gathers at its carved eyes like fresh tears as cold wind dies completely.`,
    options: () => [
      { id: 'agot_ww_kneel', label: 'Sit Quietly Beneath the Red Leaves', icon: 'sparkles', effectSummary: '-24 Stress · +55 Prestige', stressDelta: -24, prestigeDelta: 55 },
      { id: 'agot_ww_guard', label: 'Post Lantern Guards Around the Grove', icon: 'shield', effectSummary: '+35 Prestige · +10 Stress', prestigeDelta: 35, stressDelta: 10 },
    ],
  },
  {
    family: 'Weirwoods & Prophecies',
    title: 'The Red Comet Blazes Above',
    category: 'Prophecy',
    illustration: 'omen',
    isRare: true,
    flavorQuote: 'Blood on the sky means every house reads its own victory.',
    body: () => `Night after night a bleeding crimson streak hangs over every spire in Westeros. Soldiers swear it heralds steel; sailors swear it heralds dragons.`,
    options: () => [
      { id: 'agot_comet_claim', label: 'Proclaim It Your Dynasty’s Banner-Star', icon: 'crown', effectSummary: '+125 Prestige · +14 Dread', prestigeDelta: 125, dreadDelta: 14 },
      { id: 'agot_comet_study', label: 'Have Your Maester Chart Its Arc', icon: 'scroll', effectSummary: '-12 Stress · +55 Prestige', stressDelta: -12, prestigeDelta: 55 },
    ],
  },
  {
    family: 'Weirwoods & Prophecies',
    title: 'Dreams of Green Wolves',
    category: 'Arcane Lore',
    illustration: 'omen',
    body: () => `You wake panting before dawn tasting snow and iron, convinced you raced beneath bare pines through drifts untouched by human boots.`,
    options: () => [
      { id: 'agot_gw_record', label: 'Ink the Dream in Your Private Chronicle', icon: 'feather', effectSummary: '-16 Stress · +40 Prestige', stressDelta: -16, prestigeDelta: 40 },
      { id: 'agot_gw_ride', label: 'Shake Off Sleep & Inspect the Garrison', icon: 'swords', effectSummary: '+50 Prestige · +6 Stress', prestigeDelta: 50, stressDelta: 6 },
    ],
  },
  {
    family: 'Weirwoods & Prophecies',
    title: 'The Woods Witch’s Three Questions',
    category: 'Prophecy',
    illustration: 'omen',
    body: () => `Beneath a crooked willow, an ancient blind woman taps a hazel staff and offers to answer one question about gold, blood, or crowns—for a drop of your silver.`,
    options: () => [
      { id: 'agot_wwitch_ask', label: 'Toss a Silver Stag & Hear the Riddle', icon: 'gem', effectSummary: '-15 Gold · -10 Stress · +45 Prestige', goldDelta: -15, stressDelta: -10, prestigeDelta: 45 },
      { id: 'agot_wwitch_pass', label: 'Ride On — No Ruler Needs Crooked Omens', icon: 'ban', effectSummary: '+25 Prestige · +6 Dread', prestigeDelta: 25, dreadDelta: 6 },
    ],
  },
  {
    family: 'Weirwoods & Prophecies',
    title: 'Ruins of Oldstones',
    category: 'Arcane Lore',
    illustration: 'hunt',
    body: (c) => `Hunting hounds flush a stag into moss-covered tombs near ${c.county.name}, revealing a tarnished bronze crown resting beneath fallen roots.`,
    options: () => [
      { id: 'agot_os_keep', label: 'Preserve the Relic in Your Great Hall', icon: 'crown', effectSummary: '+90 Prestige · Grant Artifact', prestigeDelta: 90, customAction: 'grant_artifact' },
      { id: 'agot_os_leave', label: 'Leave the Old Kings Unmolested', icon: 'shield', effectSummary: '+40 Prestige · -14 Stress', prestigeDelta: 40, stressDelta: -14 },
    ],
  },
  {
    family: 'Weirwoods & Prophecies',
    title: 'A Flame-Touched Vision in the Brazier',
    category: 'Prophecy',
    illustration: 'dragon_fire',
    body: () => `While tending an iron coal-pan late at night, embers curl briefly into the shape of three towering gates ringed with rising sea-mist.`,
    options: () => [
      { id: 'agot_fb_prepare', label: 'Strengthen Coastal Watch & Fleets', icon: 'shield', effectSummary: '-45 Gold · +75 Prestige', goldDelta: -45, prestigeDelta: 75 },
      { id: 'agot_fb_dismiss', label: 'Douse the Coals & Get Proper Sleep', icon: 'sparkles', effectSummary: '-18 Stress · +0.04 Health', stressDelta: -18, healthDelta: 0.04 },
    ],
  },
];

export function getAgotEventFamilySummaries(): Ck2EventFamilySummary[] {
  const counts: Record<string, number> = {};
  for (const tpl of AGOT_EVENT_TEMPLATES) {
    counts[tpl.family] = (counts[tpl.family] || 0) + 1;
  }
  const descriptions: Record<string, string> = {
    'Iron Throne & Small Council': 'The barbed seat, Hand’s pin, Kingsguard cloaks, red-keep whispers, riots & missing ledgers.',
    'Dragons & Valyrian Steel': 'Petrified eggs, Old Valyria voyages, Qohorik reforging, wildfire jars, dragon horns & obsidian.',
    "Night's Watch & Beyond": 'Recruits for the Black, three horn blasts, Free Folk raiders, Eastwatch trade & giant bones.',
    'Trial by Combat & Justice': 'Champions in steel, Trial by Seven, Black Cells, royal justice, poisoners & noble feuds.',
    'Tourneys & Nameday Feasts': 'Grand lists, Queen of Love & Beauty, mystery knights, 77-course feasts, hunts & namedays.',
    'Ironborn & the Old Way': 'Sunset coast raids, the Iron Price, gale wrecks, Kingsmoot cries & harbor booms.',
    'Dornish Schemes & Poisons': 'Tears of Lys, sand steeds, secret citrus notes, exhibition duels & Red Mountain passes.',
    'The Citadel & Maesters': 'White ravens, forged chains, glass candles, stray ravens, chronicles & poppy tonics.',
    'Free Cities & Iron Bank': 'Iron Bank keyholders, Golden Company, water dancers, Myrish glass, Pentos pacts & Stepstones.',
    'Winter & Great Sickness': 'Early snows, greyscale quarantine, spring cough, Reach harvests, wolf packs & Wintertown.',
    'Noble Houses & Bastards': 'Legitimations, fostering wards, cadet branches, bedding customs, wooden swords & dowries.',
    'Great Council & Rebellion': 'Harrenhal councils, twilight conspiracies, turncoats, crossroads inns, outlaws & bending the knee.',
    'Weirwoods & Prophecies': 'Godswood heart trees, the red comet, wolf dreams, woods witches, Oldstones & brazier visions.',
  };
  return Object.entries(counts).map(([name, count]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    name,
    count,
    description: descriptions[name] || 'Westeros realm, court, and intrigue events.',
  }));
}

export function buildAgotEventsForPool(ctx: Ck2EventContext): GameEvent[] {
  return AGOT_EVENT_TEMPLATES.filter((tpl) => {
    if (tpl.requiresSpouse && !ctx.spouse) return false;
    if (tpl.requiresChild && !ctx.child) return false;
    return true;
  }).map((tpl) => ({
    id: ctx.uid('evt'),
    title: tpl.title,
    category: tpl.category,
    illustration: tpl.illustration,
    flavorQuote: tpl.flavorQuote,
    isRare: tpl.isRare,
    body: tpl.body(ctx),
    involvedCharacterIds: [
      ctx.player.id,
      ctx.vassal.id,
      ...(tpl.requiresSpouse && ctx.spouse ? [ctx.spouse.id] : []),
      ...(tpl.requiresChild && ctx.child ? [ctx.child.id] : []),
    ].filter((v, i, a) => a.indexOf(v) === i),
    options: tpl.options(ctx),
  }));
}
