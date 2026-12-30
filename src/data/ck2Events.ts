import { Character, County, GameEvent, GameState } from '../types/game';

export interface Ck2EventFamilySummary {
  id: string;
  name: string;
  count: number;
  description: string;
}

export interface Ck2EventContext {
  state: GameState;
  player: Character;
  vassal: Character;
  otherVassal: Character;
  county: County;
  spouse: Character | null;
  child: Character | null;
  uid: (prefix: string) => string;
}

type EventTemplate = {
  family: string;
  title: string;
  category: string;
  illustration: GameEvent['illustration'];
  requiresFaith?: boolean;
  requiresSpouse?: boolean;
  requiresChild?: boolean;
  isRare?: boolean;
  flavorQuote?: string;
  body: (ctx: Ck2EventContext) => string;
  options: (ctx: Ck2EventContext) => GameEvent['options'];
};

export const CK2_EVENT_TEMPLATES: EventTemplate[] = [
  // ===================== 1. SUMMER FAIR & GUILDS =====================
  {
    family: 'Summer Fair & Guilds',
    title: 'The Summer Fair Opens',
    category: 'Summer Fair',
    illustration: 'trade',
    body: (c) => `Colorful pavilions, spice stalls, and shouting jugglers fill the green outside ${c.county.name}. Merchants bow low as your banner passes the toll-gate.`,
    options: () => [
      { id: 'ck2_fair_open_patron', label: 'Sponsor Prizes for Artisans', icon: 'coins', effectSummary: '-35 Gold · +45 Prestige · -10 Stress', goldDelta: -35, prestigeDelta: 45, stressDelta: -10 },
      { id: 'ck2_fair_open_tax', label: 'Raise Booth Tariffs for the Crown', icon: 'scale', effectSummary: '+70 Gold · -12 Prestige', goldDelta: 70, prestigeDelta: -12 },
    ],
  },
  {
    family: 'Summer Fair & Guilds',
    title: 'Tumblers & the Dancing Bear',
    category: 'Summer Fair',
    illustration: 'feast',
    body: (c) => `A troupe of acrobats dazzles the crowd in ${c.county.name}, mocking pompous tax collectors until the squares roar with laughter.`,
    options: () => [
      { id: 'ck2_fair_tumb_laugh', label: 'Toss Silver & Laugh Along', icon: 'sparkles', effectSummary: '-15 Gold · -16 Stress · +20 Prestige', goldDelta: -15, prestigeDelta: 20, stressDelta: -16 },
      { id: 'ck2_fair_tumb_ban', label: 'Drive Them From the Square', icon: 'ban', effectSummary: '+10 Dread · +12 Stress', dreadDelta: 10, stressDelta: 12 },
    ],
  },
  {
    family: 'Summer Fair & Guilds',
    title: 'Pickpockets at the Market',
    category: 'Summer Fair',
    illustration: 'intrigue',
    body: (c) => `A bold band of cutpurses has relieved three foreign clothiers of their coin pouches near the wine stalls of ${c.county.name}.`,
    options: (c) => [
      { id: 'ck2_fair_pick_guard', label: 'Double the Bailiff Patrols', icon: 'shield', effectSummary: '-25 Gold · +35 Prestige', goldDelta: -25, prestigeDelta: 35 },
      { id: 'ck2_fair_pick_hook', label: 'Quietly Hire Their Leader as an Informer', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName} · +20 Intrigue XP`, opinionTargetId: c.vassal.id, customAction: 'gain_hook', dreadDelta: 5 },
    ],
  },
  {
    family: 'Summer Fair & Guilds',
    title: 'Brawl at the Ale Tent',
    category: 'Summer Fair',
    illustration: 'battle',
    body: (c) => `Men-at-arms from ${c.vassal.firstName}’s retinue have overturned an ale cask and drawn daggers against local townsmen.`,
    options: (c) => [
      { id: 'ck2_fair_brawl_stop', label: 'Step In Personally & Restore Order', icon: 'crown', effectSummary: '+40 Prestige · +6 Dread', prestigeDelta: 40, dreadDelta: 6 },
      { id: 'ck2_fair_brawl_side', label: `Fine the Townsmen to Favor ${c.vassal.firstName}`, icon: 'coins', effectSummary: `+45 Gold · +15 Opinion with ${c.vassal.firstName}`, goldDelta: 45, opinionTargetId: c.vassal.id, opinionDelta: 15 },
    ],
  },
  {
    family: 'Summer Fair & Guilds',
    title: 'Exotic Spices from Distant Ports',
    category: 'Summer Fair',
    illustration: 'trade',
    body: () => `A Venetian-voiced trader offers sealed jars of saffron, pepper, and candied ginger at a steep royal price.`,
    options: () => [
      { id: 'ck2_fair_spice_buy', label: 'Stock the Royal Kitchens', icon: 'coins', effectSummary: '-40 Gold · +50 Prestige · -12 Stress', goldDelta: -40, prestigeDelta: 50, stressDelta: -12 },
      { id: 'ck2_fair_spice_pass', label: 'Decline & Save the Coin', icon: 'shield', effectSummary: '+15 Gold · -5 Prestige', goldDelta: 15, prestigeDelta: -5 },
    ],
  },
  {
    family: 'Summer Fair & Guilds',
    title: 'Guild Charter Renewal',
    category: 'Summer Fair',
    illustration: 'throne',
    body: (c) => `The weavers and smiths of ${c.county.name} petition to extend their trade monopoly in return for a lump sum of silver.`,
    options: () => [
      { id: 'ck2_fair_guild_grant', label: 'Seal the Charter & Develop the Town', icon: 'scroll', effectSummary: '+55 Gold · +1 Capital Development', goldDelta: 55, customAction: 'develop_capital' },
      { id: 'ck2_fair_guild_free', label: 'Keep Markets Open to All Rivals', icon: 'scale', effectSummary: '+40 Prestige · +20 Piety', prestigeDelta: 40, pietyDelta: 20 },
    ],
  },

  // ===================== 2. FEAST & BANQUET =====================
  {
    family: 'Feast & Banquet',
    title: 'The Overindulged Guest',
    category: 'Feast',
    illustration: 'feast',
    body: (c) => `Halfway through the venison course, ${c.vassal.firstName} slumps across a platter of spiced pears, loudly proclaiming secrets best kept behind closed doors.`,
    options: (c) => [
      { id: 'ck2_feast_drunk_escort', label: 'Have Stewards Escort Them Kindly', icon: 'handshake', effectSummary: `+18 Opinion with ${c.vassal.firstName}`, opinionTargetId: c.vassal.id, opinionDelta: 18 },
      { id: 'ck2_feast_drunk_mock', label: 'Toast Their Folly Before the Hall', icon: 'skull', effectSummary: `+35 Prestige · -18 Opinion with ${c.vassal.firstName}`, prestigeDelta: 35, opinionTargetId: c.vassal.id, opinionDelta: -18 },
    ],
  },
  {
    family: 'Feast & Banquet',
    title: 'The Bard’s New Ballad',
    category: 'Feast',
    illustration: 'feast',
    body: () => `A silver-tongued minstrel asks whether to sing of your dynasty’s iron battles or your quiet mercy to the poor.`,
    options: () => [
      { id: 'ck2_feast_bard_war', label: 'Sing of Steel & Conquest', icon: 'swords', effectSummary: '+50 Prestige · +8 Dread', prestigeDelta: 50, dreadDelta: 8 },
      { id: 'ck2_feast_bard_mercy', label: 'Sing of Faith & Justice', icon: 'cross', effectSummary: '+35 Piety · -14 Stress', pietyDelta: 35, stressDelta: -14 },
    ],
  },
  {
    family: 'Feast & Banquet',
    title: 'Spilled Wine on Velvet',
    category: 'Feast',
    illustration: 'feast',
    body: (c) => `A trembling page spills spiced claret straight onto the cloak of ${c.vassal.firstName}, who leaps up with a crimson face.`,
    options: (c) => [
      { id: 'ck2_feast_wine_laugh', label: 'Laugh It Off & Offer Fresh Silk', icon: 'coins', effectSummary: `-20 Gold · +15 Opinion with ${c.vassal.firstName}`, goldDelta: -20, opinionTargetId: c.vassal.id, opinionDelta: 15 },
      { id: 'ck2_feast_wine_scold', label: 'Have the Boy Flogged for Carelessness', icon: 'flame', effectSummary: '+10 Dread · +10 Stress', dreadDelta: 10, stressDelta: 10 },
    ],
  },
  {
    family: 'Feast & Banquet',
    title: 'A Secret Toast to Peace',
    category: 'Feast',
    illustration: 'feast',
    body: (c) => `When the hall grows dim with pipe-smoke, ${c.vassal.firstName} sits beside you and quietly proposes setting aside old slights.`,
    options: (c) => [
      { id: 'ck2_feast_peace_yes', label: 'Clasp Hands & Become Friends', icon: 'handshake', effectSummary: `Befriend ${c.vassal.firstName} · -14 Stress`, opinionTargetId: c.vassal.id, opinionDelta: 25, stressDelta: -14, customAction: 'make_friend' },
      { id: 'ck2_feast_peace_no', label: 'Refuse Coldly', icon: 'ban', effectSummary: `Rivalry with ${c.vassal.firstName} · +10 Dread`, opinionTargetId: c.vassal.id, opinionDelta: -20, dreadDelta: 10, customAction: 'make_rival' },
    ],
  },
  {
    family: 'Feast & Banquet',
    title: 'The Great Roast Boar',
    category: 'Feast',
    illustration: 'feast',
    body: () => `Your master cook presents a gilded boar stuffed with chestnuts and figs, drawing gasps from every lord at the high table.`,
    options: () => [
      { id: 'ck2_feast_boar_reward', label: 'Double the Cook’s Wages', icon: 'coins', effectSummary: '-18 Gold · +40 Prestige · -10 Stress', goldDelta: -18, prestigeDelta: 40, stressDelta: -10 },
      { id: 'ck2_feast_boar_eat', label: 'Indulge Liberally at the High Table', icon: 'heart', effectSummary: '-20 Stress · -2 Health', stressDelta: -20, healthDelta: -2 },
    ],
  },
  {
    family: 'Feast & Banquet',
    title: 'Whispered Treason by the Brazier',
    category: 'Feast',
    illustration: 'intrigue',
    body: (c) => `Stepping out for fresh air, you overhear ${c.vassal.firstName} muttering sharply about taxes and weak crowns to ${c.otherVassal.firstName}.`,
    options: (c) => [
      { id: 'ck2_feast_treason_hook', label: 'Memorize It as Leverage', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName}`, opinionTargetId: c.vassal.id, customAction: 'gain_hook' },
      { id: 'ck2_feast_treason_confront', label: 'Step Into the Light & Confront Them', icon: 'swords', effectSummary: `+12 Dread · -15 Opinion with ${c.vassal.firstName}`, dreadDelta: 12, opinionTargetId: c.vassal.id, opinionDelta: -15 },
    ],
  },

  // ===================== 3. GRAND HUNT =====================
  {
    family: 'Grand Hunt',
    title: 'Track of the White Hart',
    category: 'Grand Hunt',
    illustration: 'hunt',
    body: (c) => `Fresh hoofprints gleam beside a mossy spring in ${c.county.name}. Huntsmen swear the legendary white hart rests just beyond the ridge.`,
    options: () => [
      { id: 'ck2_hunt_hart_chase', label: 'Ride Hard After the Stag', icon: 'swords', effectSummary: '+65 Prestige · +6 Stress', prestigeDelta: 65, stressDelta: 6 },
      { id: 'ck2_hunt_hart_spare', label: 'Spare the Noble Creature', icon: 'sparkles', effectSummary: '+45 Piety · -15 Stress', pietyDelta: 45, stressDelta: -15 },
    ],
  },
  {
    family: 'Grand Hunt',
    title: 'Boar Charge in the Ravine',
    category: 'Grand Hunt',
    illustration: 'hunt',
    body: () => `A tusked monster bursts from the ferns straight toward your mount, scattering the hounds.`,
    options: () => [
      { id: 'ck2_hunt_boar_stand', label: 'Set Your Spear & Stand Firm', icon: 'swords', effectSummary: '+55 Prestige · +3 Health Risk', prestigeDelta: 55, addTrait: 'brave' },
      { id: 'ck2_hunt_boar_evade', label: 'Wheel Your Horse Aside', icon: 'shield', effectSummary: '-10 Prestige · -10 Stress', prestigeDelta: -10, stressDelta: -10 },
    ],
  },
  {
    family: 'Grand Hunt',
    title: 'Poacher in the Royal Forest',
    category: 'Grand Hunt',
    illustration: 'hunt',
    body: () => `Your gamekeepers drag a gaunt peasant forward, still clutching two snared hares taken to feed starving children.`,
    options: () => [
      { id: 'ck2_hunt_poach_spare', label: 'Show Mercy & Release Him', icon: 'heart', effectSummary: '+35 Piety · -5 Dread', pietyDelta: 35, dreadDelta: -5 },
      { id: 'ck2_hunt_poach_punish', label: 'Enforce the Forest Law Strictly', icon: 'scale', effectSummary: '+12 Dread · +20 Prestige', dreadDelta: 12, prestigeDelta: 20 },
    ],
  },
  {
    family: 'Grand Hunt',
    title: 'Lost in the Autumn Mist',
    category: 'Grand Hunt',
    illustration: 'hunt',
    body: (c) => `Night falls swiftly in the deep woods of ${c.county.name}. Only a lone woodcutter’s hearth glows through the fog.`,
    options: () => [
      { id: 'ck2_hunt_mist_shelter', label: 'Share Bread by the Woodcutter’s Fire', icon: 'heart', effectSummary: '-15 Gold · -18 Stress · +20 Piety', goldDelta: -15, stressDelta: -18, pietyDelta: 20 },
      { id: 'ck2_hunt_mist_push', label: 'Blow the Horn & March Through Dark', icon: 'compass', effectSummary: '+30 Prestige · +10 Stress', prestigeDelta: 30, stressDelta: 10 },
    ],
  },
  {
    family: 'Grand Hunt',
    title: 'The Falcon Strikes a Crane',
    category: 'Grand Hunt',
    illustration: 'hunt',
    body: (c) => `Your gyrfalcon dives cleanly from the clouds, drawing applause from ${c.vassal.firstName} and the gathered nobles.`,
    options: (c) => [
      { id: 'ck2_hunt_falc_gift', label: `Gift the Bird to ${c.vassal.firstName}`, icon: 'sparkles', effectSummary: `+22 Opinion with ${c.vassal.firstName} · +25 Prestige`, opinionTargetId: c.vassal.id, opinionDelta: 22, prestigeDelta: 25 },
      { id: 'ck2_hunt_falc_keep', label: 'Keep Your Champion Falcon', icon: 'crown', effectSummary: '+40 Prestige · -10 Stress', prestigeDelta: 40, stressDelta: -10 },
    ],
  },
  {
    family: 'Grand Hunt',
    title: 'Hounds Bay at a Cave',
    category: 'Grand Hunt',
    illustration: 'hunt',
    body: () => `Deep inside a fern-choked hollow, your hounds circle a rusted iron chest half-buried in leaves.`,
    options: () => [
      { id: 'ck2_hunt_cave_gold', label: 'Claim the Forgotten Hoard', icon: 'coins', effectSummary: '+90 Gold · +15 Prestige', goldDelta: 90, prestigeDelta: 15 },
      { id: 'ck2_hunt_cave_art', label: 'Inspect the Engraved Relics Inside', icon: 'gem', effectSummary: 'Gain Masterwork Artifact', customAction: 'grant_artifact' },
    ],
  },

  // ===================== 4. TOURNAMENTS & CHIVALRY =====================
  {
    family: 'Tournaments & Chivalry',
    title: 'Shattered Ash in the Tilt-Yard',
    category: 'Tournament',
    illustration: 'tourney',
    body: (c) => `A hedge knight from ${c.county.name} unhorsed three lords in a row and begs leave to enter your household guard.`,
    options: () => [
      { id: 'ck2_tourn_recruit', label: 'Take Him Into Your Retinue', icon: 'swords', effectSummary: '-30 Gold · Recruit Knight', goldDelta: -30, customAction: 'recruit_knight' },
      { id: 'ck2_tourn_purse', label: 'Reward Him & Send Him Onward', icon: 'coins', effectSummary: '-20 Gold · +40 Prestige', goldDelta: -20, prestigeDelta: 40 },
    ],
  },
  {
    family: 'Tournaments & Chivalry',
    title: 'A Lady’s Favor at the Lists',
    category: 'Tournament',
    illustration: 'tourney',
    body: () => `A braided silk ribbon flutters down from the wooden gallery before the final pass of the joust.`,
    options: () => [
      { id: 'ck2_tourn_favor_tie', label: 'Bind It Proudly to Your Helm', icon: 'heart', effectSummary: '+45 Prestige · -12 Stress', prestigeDelta: 45, stressDelta: -12 },
      { id: 'ck2_tourn_favor_focus', label: 'Bow Politely & Keep Your Mind on Steel', icon: 'shield', effectSummary: '+30 Prestige · +5 Health', prestigeDelta: 30, healthDelta: 5 },
    ],
  },
  {
    family: 'Tournaments & Chivalry',
    title: 'Foul Blow in the Melee',
    category: 'Tournament',
    illustration: 'tourney',
    body: (c) => `Shouts erupt when ${c.vassal.firstName} strikes a kneeling opponent after the horn sounded pause.`,
    options: (c) => [
      { id: 'ck2_tourn_foul_strip', label: 'Disqualify Them Publicly', icon: 'scale', effectSummary: `+45 Prestige · -16 Opinion with ${c.vassal.firstName}`, prestigeDelta: 45, opinionTargetId: c.vassal.id, opinionDelta: -16 },
      { id: 'ck2_tourn_foul_ignore', label: 'Rule It the Heat of Battle', icon: 'handshake', effectSummary: `+16 Opinion with ${c.vassal.firstName} · -15 Prestige`, opinionTargetId: c.vassal.id, opinionDelta: 16, prestigeDelta: -15 },
    ],
  },
  {
    family: 'Tournaments & Chivalry',
    title: 'The Fallen Squire',
    category: 'Tournament',
    illustration: 'tourney',
    body: () => `A young squire lies bruised in the churned mud, begging your surgeons to save his sword arm.`,
    options: () => [
      { id: 'ck2_tourn_squire_pay', label: 'Pay for the Finest Physician', icon: 'coins', effectSummary: '-25 Gold · +30 Piety · +25 Prestige', goldDelta: -25, pietyDelta: 30, prestigeDelta: 25 },
      { id: 'ck2_tourn_squire_leave', label: 'Tournaments Are Not for the Fragile', icon: 'skull', effectSummary: '+8 Dread · -15 Piety', dreadDelta: 8, pietyDelta: -15 },
    ],
  },
  {
    family: 'Tournaments & Chivalry',
    title: 'Armorer’s Masterpiece',
    category: 'Tournament',
    illustration: 'tourney',
    body: () => `A master smith displays a fluted breastplate etched with lions and gilt trim, asking a princely fee.`,
    options: () => [
      { id: 'ck2_tourn_armor_buy', label: 'Commission It for the Royal Armory', icon: 'gem', effectSummary: '-65 Gold · Gain Masterwork Artifact', goldDelta: -65, customAction: 'grant_artifact' },
      { id: 'ck2_tourn_armor_no', label: 'Praise His Craft & Keep Old Steel', icon: 'shield', effectSummary: '+15 Prestige', prestigeDelta: 15 },
    ],
  },

  // ===================== 5. COURTLY LIFE, FRIENDS & RIVALS =====================
  {
    family: 'Courtly Life & Rivals',
    title: 'A Stray Hound Adopts the Court',
    category: 'Court Life',
    illustration: 'hunt',
    body: () => `A scruffy grey hunting hound follows you from the stables straight to the hearth and refuses to leave your side.`,
    options: () => [
      { id: 'ck2_court_dog_keep', label: 'Keep Him & Name Him Loyal', icon: 'heart', effectSummary: '-10 Gold · -22 Stress · +4 Health', goldDelta: -10, stressDelta: -22, healthDelta: 4 },
      { id: 'ck2_court_dog_kennel', label: 'Send Him to the Kennel Masters', icon: 'shield', effectSummary: '+10 Prestige', prestigeDelta: 10 },
    ],
  },
  {
    family: 'Courtly Life & Rivals',
    title: 'The Jester’s Mocking Rhyme',
    category: 'Court Life',
    illustration: 'feast',
    body: (c) => `Your fool skips across the rushes singing a biting verse about ${c.vassal.firstName}’s oversized ego and empty coffers.`,
    options: (c) => [
      { id: 'ck2_court_jest_laugh', label: 'Reward the Clever Jester', icon: 'sparkles', effectSummary: `-14 Stress · -12 Opinion with ${c.vassal.firstName}`, stressDelta: -14, opinionTargetId: c.vassal.id, opinionDelta: -12 },
      { id: 'ck2_court_jest_hush', label: 'Silence Him to Spare Your Vassal', icon: 'handshake', effectSummary: `+16 Opinion with ${c.vassal.firstName}`, opinionTargetId: c.vassal.id, opinionDelta: 16 },
    ],
  },
  {
    family: 'Courtly Life & Rivals',
    title: 'Confidant in the Cloister',
    category: 'Court Life',
    illustration: 'throne',
    body: (c) => `After an exhausting council session, you find ${c.vassal.firstName} walking quietly in the garden with honest words of encouragement.`,
    options: (c) => [
      { id: 'ck2_court_conf_friend', label: 'Open Your Mind & Forge Friendship', icon: 'handshake', effectSummary: `Befriend ${c.vassal.firstName} · -18 Stress`, opinionTargetId: c.vassal.id, opinionDelta: 24, stressDelta: -18, customAction: 'make_friend' },
      { id: 'ck2_court_conf_guard', label: 'Keep Your Own Counsel', icon: 'eye', effectSummary: '+15 Prestige · +6 Stress', prestigeDelta: 15, stressDelta: 6 },
    ],
  },
  {
    family: 'Courtly Life & Rivals',
    title: 'Heated Debate Over Ancient Law',
    category: 'Court Life',
    illustration: 'throne',
    body: (c) => `Two clerks clash fiercely before your desk over whether custom or royal decree outweighs old charters in ${c.county.name}.`,
    options: () => [
      { id: 'ck2_court_law_crown', label: 'Uphold Sovereign Decree', icon: 'crown', effectSummary: '+45 Prestige · +6 Dread', prestigeDelta: 45, dreadDelta: 6 },
      { id: 'ck2_court_law_custom', label: 'Honor Time-Tried Custom', icon: 'scale', effectSummary: '+30 Piety · -10 Stress', pietyDelta: 30, stressDelta: -10 },
    ],
  },
  {
    family: 'Courtly Life & Rivals',
    title: 'The Royal Gardener’s Rare Bloom',
    category: 'Court Life',
    illustration: 'feast',
    body: () => `Your gardener unveils a crimson orchard rose bred over seven winters in the sheltered cloister bed.`,
    options: () => [
      { id: 'ck2_court_rose_enjoy', label: 'Walk the Garden & Unwind', icon: 'heart', effectSummary: '-20 Stress · +20 Prestige', stressDelta: -20, prestigeDelta: 20 },
      { id: 'ck2_court_rose_sell', label: 'Sell Cuttings to Foreign Courts', icon: 'coins', effectSummary: '+45 Gold', goldDelta: 45 },
    ],
  },
  {
    family: 'Courtly Life & Rivals',
    title: 'Old Veteran’s Fireside Tale',
    category: 'Court Life',
    illustration: 'battle',
    body: () => `A scarred captain recounts how he broke an encirclement at a narrow river ford thirty years ago.`,
    options: () => [
      { id: 'ck2_court_vet_study', label: 'Question Him Deeply on Tactics', icon: 'compass', effectSummary: '+30 Prestige · +5 Health', prestigeDelta: 30, healthDelta: 5 },
      { id: 'ck2_court_vet_pension', label: 'Grant Him a Modest Pension', icon: 'coins', effectSummary: '-20 Gold · +35 Piety', goldDelta: -20, pietyDelta: 35 },
    ],
  },
  {
    family: 'Courtly Life & Rivals',
    title: 'Bitter Insult in the Corridor',
    category: 'Court Life',
    illustration: 'intrigue',
    body: (c) => `Passing in the narrow stone gallery, ${c.vassal.firstName} refuses to step aside and spits a veiled slur at your lineage.`,
    options: (c) => [
      { id: 'ck2_court_ins_rival', label: 'Remember Every Word', icon: 'skull', effectSummary: `Rivalry with ${c.vassal.firstName} · +10 Dread`, opinionTargetId: c.vassal.id, opinionDelta: -25, dreadDelta: 10, customAction: 'make_rival' },
      { id: 'ck2_court_ins_calm', label: 'Rise Above Petty Spite', icon: 'shield', effectSummary: '+30 Prestige · +20 Piety', prestigeDelta: 30, pietyDelta: 20 },
    ],
  },
  {
    family: 'Courtly Life & Rivals',
    title: 'Gossip Beneath the Tapestry',
    category: 'Court Life',
    illustration: 'intrigue',
    body: (c) => `Courtiers murmur over cups of hypocras about debts and clandestine letters linking ${c.vassal.firstName} to a neighboring court.`,
    options: (c) => [
      { id: 'ck2_court_gos_hook', label: 'Archive the Rumors Quietly', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName}`, opinionTargetId: c.vassal.id, customAction: 'gain_hook' },
      { id: 'ck2_court_gos_dismiss', label: 'Ban Idle Gossip From the Hall', icon: 'ban', effectSummary: '+25 Piety · -8 Stress', pietyDelta: 25, stressDelta: -8 },
    ],
  },

  // ===================== 6. ROMANCE, MARRIAGE & FAMILY =====================
  {
    family: 'Romance & Family',
    title: 'Gift of Foreign Silk',
    category: 'Marriage & Family',
    illustration: 'feast',
    requiresSpouse: true,
    body: (c) => `A silk merchant offers a bolt of midnight-blue brocade woven with gold stars — a fitting gift for ${c.spouse?.firstName}.`,
    options: (c) => [
      { id: 'ck2_fam_silk_give', label: `Surprise ${c.spouse?.firstName}`, icon: 'heart', effectSummary: `-30 Gold · +28 Opinion · -16 Stress`, goldDelta: -30, opinionTargetId: c.spouse?.id, opinionDelta: 28, stressDelta: -16 },
      { id: 'ck2_fam_silk_keep', label: 'Tailor It for Your Own Mantle', icon: 'crown', effectSummary: '+45 Prestige', prestigeDelta: 45 },
    ],
  },
  {
    family: 'Romance & Family',
    title: 'Quiet Evening by the Hearth',
    category: 'Marriage & Family',
    illustration: 'feast',
    requiresSpouse: true,
    body: (c) => `Snow taps gently against the shutters as you and ${c.spouse?.firstName} share warm cider and honest counsel away from the council.`,
    options: (c) => [
      { id: 'ck2_fam_hearth_rest', label: 'Cherish the Peace Together', icon: 'heart', effectSummary: `+20 Opinion with ${c.spouse?.firstName} · -24 Stress`, opinionTargetId: c.spouse?.id, opinionDelta: 20, stressDelta: -24 },
      { id: 'ck2_fam_hearth_plan', label: 'Discuss Dynastic Alliances', icon: 'scroll', effectSummary: '+40 Prestige', prestigeDelta: 40 },
    ],
  },
  {
    family: 'Romance & Family',
    title: 'Jealous Whispers in the Bedchamber',
    category: 'Marriage & Family',
    illustration: 'intrigue',
    requiresSpouse: true,
    body: (c) => `${c.spouse?.firstName} holds up an unsigned sonnet found tucked beside a goblet and demands to know who sent it.`,
    options: (c) => [
      { id: 'ck2_fam_jeal_reassure', label: 'Swear Faithful Devotion', icon: 'heart', effectSummary: `+18 Opinion · -8 Stress`, opinionTargetId: c.spouse?.id, opinionDelta: 18, stressDelta: -8 },
      { id: 'ck2_fam_jeal_snap', label: 'Dismiss the Accusation Coldly', icon: 'flame', effectSummary: `-20 Opinion · +10 Stress`, opinionTargetId: c.spouse?.id, opinionDelta: -20, stressDelta: 10 },
    ],
  },
  {
    family: 'Romance & Family',
    title: 'Midnight Lute Beneath the Window',
    category: 'Marriage & Family',
    illustration: 'feast',
    body: () => `Soft chords drift up from the moonlit courtyard accompanied by a poem celebrating your grace and renown.`,
    options: () => [
      { id: 'ck2_fam_lute_smile', label: 'Toss a Rose & Enjoy the Moment', icon: 'heart', effectSummary: '-18 Stress · +25 Prestige', stressDelta: -18, prestigeDelta: 25 },
      { id: 'ck2_fam_lute_guard', label: 'Tell the Watch to Send Them Away', icon: 'shield', effectSummary: '+20 Piety', pietyDelta: 20 },
    ],
  },
  {
    family: 'Romance & Family',
    title: 'The Proud Parent’s Moment',
    category: 'Marriage & Family',
    illustration: 'birth',
    requiresChild: true,
    body: (c) => `Tutors beam as young ${c.child?.firstName} recites histories and resolves a court riddle before the astonished elders.`,
    options: (c) => [
      { id: 'ck2_fam_child_praise', label: `Praise ${c.child?.firstName} Publicly`, icon: 'crown', effectSummary: `+40 Prestige · +25 Opinion · -12 Stress`, prestigeDelta: 40, opinionTargetId: c.child?.id, opinionDelta: 25, stressDelta: -12 },
      { id: 'ck2_fam_child_tutor', label: 'Hire Additional Scholars', icon: 'coins', effectSummary: `-30 Gold · +25 Piety`, goldDelta: -30, pietyDelta: 25 },
    ],
  },
  {
    family: 'Romance & Family',
    title: 'Heir’s Impatience for Responsibility',
    category: 'Marriage & Family',
    illustration: 'throne',
    requiresChild: true,
    body: (c) => `${c.child?.firstName} asks earnestly to sit beside you during petitions and learn the true weight of governance.`,
    options: (c) => [
      { id: 'ck2_fam_heir_seat', label: 'Grant Them a Stool Beside the Throne', icon: 'crown', effectSummary: `+20 Opinion · +35 Prestige`, opinionTargetId: c.child?.id, opinionDelta: 20, prestigeDelta: 35 },
      { id: 'ck2_fam_heir_wait', label: 'Bid Them Master Letters First', icon: 'scroll', effectSummary: '+20 Piety · +6 Stress', pietyDelta: 20, stressDelta: 6 },
    ],
  },
  {
    family: 'Romance & Family',
    title: 'Letter From a Distant Kin',
    category: 'Marriage & Family',
    illustration: 'throne',
    body: () => `A cousin bearing your family seal writes from abroad requesting modest coin to preserve the dynasty’s good name.`,
    options: () => [
      { id: 'ck2_fam_kin_help', label: 'Honor Blood & Send Silver', icon: 'coins', effectSummary: '-35 Gold · +55 Prestige', goldDelta: -35, prestigeDelta: 55 },
      { id: 'ck2_fam_kin_refuse', label: 'Remind Them Coin Belongs to the Realm', icon: 'ban', effectSummary: '-15 Prestige · +15 Gold', prestigeDelta: -15, goldDelta: 15 },
    ],
  },
  {
    family: 'Romance & Family',
    title: 'Feast of the Ancestors',
    category: 'Marriage & Family',
    illustration: 'coronation',
    body: () => `Your house gathers before the painted banners of past rulers to remember oaths sworn across generations.`,
    options: () => [
      { id: 'ck2_fam_anc_fund', label: 'Fund Grand Candles & Chronicles', icon: 'sparkles', effectSummary: '-30 Gold · +60 Prestige · +25 Piety', goldDelta: -30, prestigeDelta: 60, pietyDelta: 25 },
      { id: 'ck2_fam_anc_modest', label: 'Hold a Quiet Prayer in the Chapel', icon: 'cross', effectSummary: '+35 Piety · -12 Stress', pietyDelta: 35, stressDelta: -12 },
    ],
  },

  // ===================== 7. CHILDHOOD & EDUCATION =====================
  {
    family: 'Childhood & Education',
    title: 'Curious Page in the Scriptorium',
    category: 'Education',
    illustration: 'throne',
    body: () => `A young ward sneaks into the chained library after vespers, devouring maps and Latin chronicles by tallow candle.`,
    options: () => [
      { id: 'ck2_edu_lib_enc', label: 'Gift Them Their Own Ink & Parchment', icon: 'scroll', effectSummary: '-15 Gold · +35 Piety · +20 Prestige', goldDelta: -15, pietyDelta: 35, prestigeDelta: 20 },
      { id: 'ck2_edu_lib_bed', label: 'Send Them Straight Back to Sleep', icon: 'ban', effectSummary: '-8 Stress', stressDelta: -8 },
    ],
  },
  {
    family: 'Childhood & Education',
    title: 'Wooden Swords in the Bailey',
    category: 'Education',
    illustration: 'tourney',
    body: () => `Children of the castle duel fiercely with willow sticks, shouting the names of ancient champions.`,
    options: () => [
      { id: 'ck2_edu_swd_drill', label: 'Show Them Proper Footwork', icon: 'swords', effectSummary: '+30 Prestige · -10 Stress', prestigeDelta: 30, stressDelta: -10 },
      { id: 'ck2_edu_swd_stop', label: 'Warn Them Against Broken Bones', icon: 'shield', effectSummary: '+15 Piety', pietyDelta: 15 },
    ],
  },
  {
    family: 'Childhood & Education',
    title: 'Raid on the Honey Pantry',
    category: 'Education',
    illustration: 'feast',
    body: () => `Two noble pages are caught red-handed — literally sticky with orchard honey — sneaking out of the royal larder.`,
    options: () => [
      { id: 'ck2_edu_honey_laugh', label: 'Chuckle & Share a Tart', icon: 'heart', effectSummary: '-16 Stress', stressDelta: -16 },
      { id: 'ck2_edu_honey_chore', label: 'Assign Them Stable Duty for a Week', icon: 'scale', effectSummary: '+20 Prestige · +4 Dread', prestigeDelta: 20, dreadDelta: 4 },
    ],
  },
  {
    family: 'Childhood & Education',
    title: 'Kindness to a Beggar Child',
    category: 'Education',
    illustration: 'feast',
    body: () => `A shivering orphan begs for crusts by the postern gate, drawing eyes from the castle wards.`,
    options: () => [
      { id: 'ck2_edu_beg_give', label: 'Set an Example of Charity', icon: 'heart', effectSummary: '-12 Gold · +40 Piety', goldDelta: -12, pietyDelta: 40 },
      { id: 'ck2_edu_beg_close', label: 'Bid Guards Clear the Gate', icon: 'ban', effectSummary: '+6 Dread · -10 Piety', dreadDelta: 6, pietyDelta: -10 },
    ],
  },
  {
    family: 'Childhood & Education',
    title: 'Stargazing on the Battlements',
    category: 'Education',
    illustration: 'omen',
    body: () => `Under a crisp cloudless sky, your court tutor points out the constellations steering ships across distant seas.`,
    options: () => [
      { id: 'ck2_edu_star_learn', label: 'Keep Notes on the Heavens', icon: 'sparkles', effectSummary: '+30 Piety · -14 Stress', pietyDelta: 30, stressDelta: -14 },
      { id: 'ck2_edu_star_sleep', label: 'Return Inside to Warm Fur', icon: 'shield', effectSummary: '+4 Health', healthDelta: 4 },
    ],
  },
  {
    family: 'Childhood & Education',
    title: 'The Bully of the Courtyard',
    category: 'Education',
    illustration: 'tourney',
    body: () => `An older noble boy shoves a smaller page into a muddy trough until you step onto the terrace above.`,
    options: () => [
      { id: 'ck2_edu_bul_check', label: 'Teach Him True Knightly Honor', icon: 'scale', effectSummary: '+35 Prestige · +20 Piety', prestigeDelta: 35, pietyDelta: 20 },
      { id: 'ck2_edu_bul_praise', label: 'Only the Strong Rule', icon: 'flame', effectSummary: '+10 Dread', dreadDelta: 10 },
    ],
  },

  // ===================== 8. INTRIGUE & ESPIONAGE =====================
  {
    family: 'Intrigue & Espionage',
    title: 'Ciphered Note Beneath the Door',
    category: 'Intrigue',
    illustration: 'intrigue',
    body: (c) => `At dawn your spymaster sets a torn vellum scrap on your desk pointing toward secret talks inside ${c.vassal.firstName}’s hall.`,
    options: (c) => [
      { id: 'ck2_int_note_hook', label: 'Keep Proof & Gain Leverage', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName}`, opinionTargetId: c.vassal.id, customAction: 'gain_hook' },
      { id: 'ck2_int_note_burn', label: 'Burn It & Watch Quietly', icon: 'flame', effectSummary: '-10 Stress · +20 Prestige', stressDelta: -10, prestigeDelta: 20 },
    ],
  },
  {
    family: 'Intrigue & Espionage',
    title: 'The Nervous Food Taster',
    category: 'Intrigue',
    illustration: 'intrigue',
    body: () => `Your cupbearer hesitates over a spiced goblet of Malmsey, swearing it carries a bitter scent unlike yesterday’s vintage.`,
    options: () => [
      { id: 'ck2_int_cup_spill', label: 'Dump It & Reward the Taster', icon: 'coins', effectSummary: '-20 Gold · +4 Health · +6 Dread', goldDelta: -20, healthDelta: 4, dreadDelta: 6 },
      { id: 'ck2_int_cup_test', label: 'Summon the Cellarer for Questioning', icon: 'eye', effectSummary: '+12 Dread · +8 Stress', dreadDelta: 12, stressDelta: 8 },
    ],
  },
  {
    family: 'Intrigue & Espionage',
    title: 'Bribed Watchman at the Postern',
    category: 'Intrigue',
    illustration: 'intrigue',
    body: () => `A night guard confesses that a cloaked stranger offered him twenty silver pennies to leave a side gate unlatched.`,
    options: () => [
      { id: 'ck2_int_gate_trap', label: 'Spring an Ambush on the Spy', icon: 'swords', effectSummary: '+50 Prestige · +10 Dread', prestigeDelta: 50, dreadDelta: 10 },
      { id: 'ck2_int_gate_pay', label: 'Feed Him False Letters for Profit', icon: 'coins', effectSummary: '+60 Gold', goldDelta: 60 },
    ],
  },
  {
    family: 'Intrigue & Espionage',
    title: 'Loose Tongue in the Tavern',
    category: 'Intrigue',
    illustration: 'intrigue',
    body: (c) => `Over cheap ale, a clerk from ${c.vassal.firstName}’s chancery boasts that his lord conceals taxable harvests from the crown.`,
    options: (c) => [
      { id: 'ck2_int_tav_seize', label: 'Audit & Collect the Hidden Coin', icon: 'coins', effectSummary: `+85 Gold · -14 Opinion with ${c.vassal.firstName}`, goldDelta: 85, opinionTargetId: c.vassal.id, opinionDelta: -14 },
      { id: 'ck2_int_tav_hook', label: 'Demand Silence & Obedience', icon: 'eye', effectSummary: `Gain Hook on ${c.vassal.firstName}`, opinionTargetId: c.vassal.id, customAction: 'gain_hook' },
    ],
  },
  {
    family: 'Intrigue & Espionage',
    title: 'Blackmail Parchment on the Seal',
    category: 'Intrigue',
    illustration: 'intrigue',
    body: () => `An anonymous letter threatens to spread scurrilous rumors about your house unless thirty solidi are left by the well.`,
    options: () => [
      { id: 'ck2_int_blk_pay', label: 'Pay Quietly to Keep the Peace', icon: 'coins', effectSummary: '-30 Gold · -6 Stress', goldDelta: -30, stressDelta: -6 },
      { id: 'ck2_int_blk_defy', label: 'Nail It to the Gallows & Hunt Them', icon: 'flame', effectSummary: '+14 Dread · +35 Prestige', dreadDelta: 14, prestigeDelta: 35 },
    ],
  },
  {
    family: 'Intrigue & Espionage',
    title: 'Spy in the Royal Archives',
    category: 'Intrigue',
    illustration: 'intrigue',
    body: () => `A scribe is caught tracing border deeds and troop ledgers by candlelight after curfew.`,
    options: () => [
      { id: 'ck2_int_arc_turn', label: 'Turn Him Into Your Double Agent', icon: 'eye', effectSummary: '+50 Prestige · +40 Gold', prestigeDelta: 50, goldDelta: 40 },
      { id: 'ck2_int_arc_cell', label: 'Cast Him Into the Dungeon', icon: 'skull', effectSummary: '+12 Dread · +20 Piety', dreadDelta: 12, pietyDelta: 20 },
    ],
  },
  {
    family: 'Intrigue & Espionage',
    title: 'Sealed Drawer of Old Secrets',
    category: 'Intrigue',
    illustration: 'intrigue',
    body: () => `Repairing an oak chest left by a predecessor reveals coded letters implicating prominent barons.`,
    options: () => [
      { id: 'ck2_int_box_keep', label: 'Store Them Safely for Leverage', icon: 'scroll', effectSummary: '+55 Prestige', prestigeDelta: 55 },
      { id: 'ck2_int_box_burn', label: 'Burn the Past & Begin Cleanly', icon: 'heart', effectSummary: '+30 Piety · -16 Stress', pietyDelta: 30, stressDelta: -16 },
    ],
  },

  // ===================== 9. RELIGION, PIETY & HERESY =====================
  {
    family: 'Religion & Heresy',
    title: 'Heretic Preacher in the Square',
    category: 'Faith & Heresy',
    illustration: 'crusade',
    requiresFaith: true,
    body: (c) => `A fiery preacher draws crowds in ${c.county.name}, denouncing bishops and declaring every crown illegitimate.`,
    options: () => [
      { id: 'ck2_rel_her_burn', label: 'Silence Him & Defend Orthodoxy', icon: 'flame', effectSummary: '+55 Piety · +10 Dread', pietyDelta: 55, dreadDelta: 10 },
      { id: 'ck2_rel_her_deb', label: 'Convene a Public Disputation', icon: 'scroll', effectSummary: '+35 Piety · +25 Prestige', pietyDelta: 35, prestigeDelta: 25 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Wandering Mendicant’s Blessing',
    category: 'Faith & Heresy',
    illustration: 'crusade',
    requiresFaith: true,
    body: () => `A barefoot pilgrim prays for your reign outside the palace steps and asks only for bread and shelter.`,
    options: () => [
      { id: 'ck2_rel_mend_alms', label: 'Offer Warm Shelter & Alms', icon: 'cross', effectSummary: '-15 Gold · +60 Piety · -10 Stress', goldDelta: -15, pietyDelta: 60, stressDelta: -10 },
      { id: 'ck2_rel_mend_send', label: 'Wish Him Godspeed Only', icon: 'ban', effectSummary: '+10 Piety', pietyDelta: 10 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Miracle at the Roadside Shrine',
    category: 'Faith & Heresy',
    illustration: 'omen',
    requiresFaith: true,
    body: (c) => `Villagers swear a dry spring beside the shrine in ${c.county.name} began flowing clear again at sunrise.`,
    options: () => [
      { id: 'ck2_rel_mir_build', label: 'Endow a Chapel on the Spot', icon: 'cross', effectSummary: '-40 Gold · +75 Piety · +1 Capital Dev', goldDelta: -40, pietyDelta: 75, customAction: 'develop_capital' },
      { id: 'ck2_rel_mir_tax', label: 'Collect Pilgrim Offerings', icon: 'coins', effectSummary: '+65 Gold · -20 Piety', goldDelta: 65, pietyDelta: -20 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Bishop Demands Tithe Exemption',
    category: 'Faith & Heresy',
    illustration: 'throne',
    requiresFaith: true,
    body: () => `The local bishop argues that abbey estates should be freed from secular levies and bridge taxes.`,
    options: () => [
      { id: 'ck2_rel_bsh_grant', label: 'Honor Sacred Privilege', icon: 'cross', effectSummary: '+65 Piety · -25 Gold', pietyDelta: 65, goldDelta: -25 },
      { id: 'ck2_rel_bsh_deny', label: 'Render Unto the Crown Too', icon: 'coins', effectSummary: '+70 Gold · -25 Piety', goldDelta: 70, pietyDelta: -25 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Reliquary Procession in the Rain',
    category: 'Faith & Heresy',
    illustration: 'crusade',
    requiresFaith: true,
    body: () => `Clerics carry a silver casket through mud and drizzle, inviting you to walk barefoot at the head of the faithful.`,
    options: () => [
      { id: 'ck2_rel_proc_walk', label: 'Walk Barefoot in Humility', icon: 'cross', effectSummary: '+70 Piety · +35 Prestige', pietyDelta: 70, prestigeDelta: 35 },
      { id: 'ck2_rel_proc_ride', label: 'Escort Under a Dry Canopy', icon: 'crown', effectSummary: '+25 Prestige · +15 Piety', prestigeDelta: 25, pietyDelta: 15 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Theological Dispute in Chapter',
    category: 'Faith & Heresy',
    illustration: 'throne',
    requiresFaith: true,
    body: () => `Two respected abbots quarrel over a disputed clause in an ancient council decree, looking to you to keep peace.`,
    options: () => [
      { id: 'ck2_rel_theo_conc', label: 'Urge Unity & Charity', icon: 'handshake', effectSummary: '+45 Piety · +30 Prestige', pietyDelta: 45, prestigeDelta: 30 },
      { id: 'ck2_rel_theo_strict', label: 'Enforce Strict Doctrine', icon: 'cross', effectSummary: '+60 Piety · +8 Stress', pietyDelta: 60, stressDelta: 8 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Sellers of Forged Indulgences',
    category: 'Faith & Heresy',
    illustration: 'trade',
    requiresFaith: true,
    body: () => `Peddlers hawking dubious pardons and brass “splinters of saints” have swindled half the market town.`,
    options: () => [
      { id: 'ck2_rel_ind_ban', label: 'Arrest the Charlatans', icon: 'scale', effectSummary: '+50 Piety · +30 Prestige', pietyDelta: 50, prestigeDelta: 30 },
      { id: 'ck2_rel_ind_fine', label: 'Confiscate Their Coin Chests', icon: 'coins', effectSummary: '+75 Gold · -10 Piety', goldDelta: 75, pietyDelta: -10 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Bandits Along the Pilgrim Road',
    category: 'Faith & Heresy',
    illustration: 'battle',
    requiresFaith: true,
    body: () => `Outlaws have robbed penitents traveling toward the shrine, threatening sacred trade and honor.`,
    options: () => [
      { id: 'ck2_rel_pilg_escort', label: 'Dispatch Cavalry Escorts', icon: 'swords', effectSummary: '-30 Gold · +65 Piety · +35 Prestige', goldDelta: -30, pietyDelta: 65, prestigeDelta: 35 },
      { id: 'ck2_rel_pilg_warn', label: 'Post Warning Notices Only', icon: 'scroll', effectSummary: '-15 Piety', pietyDelta: -15 },
    ],
  },
  {
    family: 'Religion & Heresy',
    title: 'Sermon of Fire & Judgment',
    category: 'Faith & Heresy',
    illustration: 'omen',
    requiresFaith: true,
    body: () => `A thunderous sermon warns that prideful kings will answer before heaven for every coin extorted from the weak.`,
    options: () => [
      { id: 'ck2_rel_serm_repent', label: 'Donate Generously to the Poor', icon: 'heart', effectSummary: '-35 Gold · +75 Piety · -12 Stress', goldDelta: -35, pietyDelta: 75, stressDelta: -12 },
      { id: 'ck2_rel_serm_shrug', label: 'Ignore the Preacher’s Drama', icon: 'crown', effectSummary: '+20 Prestige · -15 Piety', prestigeDelta: 20, pietyDelta: -15 },
    ],
  },

  // ===================== 10. REALM, PEASANTS & ECONOMY =====================
  {
    family: 'Realm & Economy',
    title: 'Bumper Autumn Harvest',
    category: 'Realm Economy',
    illustration: 'trade',
    body: (c) => `Golden wheat overflows the granaries across ${c.county.name}. Prices soften and villagers sing at the threshing floors.`,
    options: () => [
      { id: 'ck2_eco_harv_store', label: 'Fill the Imperial Granaries', icon: 'coins', effectSummary: '+65 Gold · +1 Capital Development', goldDelta: 65, customAction: 'develop_capital' },
      { id: 'ck2_eco_harv_feast', label: 'Share Bread & Celebrate', icon: 'heart', effectSummary: '+45 Prestige · -16 Stress', prestigeDelta: 45, stressDelta: -16 },
    ],
  },
  {
    family: 'Realm & Economy',
    title: 'Late Spring Frost',
    category: 'Realm Economy',
    illustration: 'plague',
    body: (c) => `A bitter April frost blackens vineyards and early barley across ${c.county.name}. Bailiffs warn of lean months ahead.`,
    options: () => [
      { id: 'ck2_eco_frost_aid', label: 'Open Reserve Stores for Relief', icon: 'heart', effectSummary: '-45 Gold · +40 Piety · +25 Prestige', goldDelta: -45, pietyDelta: 40, prestigeDelta: 25 },
      { id: 'ck2_eco_frost_hold', label: 'Protect the Treasury First', icon: 'coins', effectSummary: '+15 Gold · -20 Piety · +8 Stress', goldDelta: 15, pietyDelta: -20, stressDelta: 8 },
    ],
  },
  {
    family: 'Realm & Economy',
    title: 'Silver Vein in the Hills',
    category: 'Realm Economy',
    illustration: 'trade',
    body: (c) => `Quarrymen in ${c.county.name} break through slate into a gleaming seam of silver ore.`,
    options: () => [
      { id: 'ck2_eco_silv_mine', label: 'Charter Royal Miners Immediately', icon: 'coins', effectSummary: '+120 Gold · +1 Capital Dev', goldDelta: 120, customAction: 'develop_capital' },
      { id: 'ck2_eco_silv_mint', label: 'Mint Commemorative Coinage', icon: 'crown', effectSummary: '+60 Gold · +60 Prestige', goldDelta: 60, prestigeDelta: 60 },
    ],
  },
  {
    family: 'Realm & Economy',
    title: 'Collapsed Bridge on the King’s Road',
    category: 'Realm Economy',
    illustration: 'trade',
    body: (c) => `Spring floods sweep away the stone crossing outside ${c.county.name}, halting salt carts and couriers.`,
    options: () => [
      { id: 'ck2_eco_brg_build', label: 'Rebuild in Dressed Stone', icon: 'coins', effectSummary: '-50 Gold · +1 Capital Dev · +35 Prestige', goldDelta: -50, prestigeDelta: 35, customAction: 'develop_capital' },
      { id: 'ck2_eco_brg_ferry', label: 'License a Temporary Toll Ferry', icon: 'scale', effectSummary: '+30 Gold · -10 Prestige', goldDelta: 30, prestigeDelta: -10 },
    ],
  },
  {
    family: 'Realm & Economy',
    title: 'Corrupt Bailiff Exposed',
    category: 'Realm Economy',
    illustration: 'throne',
    body: (c) => `Auditors uncover double ledgers proving a local bailiff in ${c.county.name} skimmed grain tolls for five winters.`,
    options: () => [
      { id: 'ck2_eco_bail_seize', label: 'Seize His Estate & Dismiss Him', icon: 'scale', effectSummary: '+90 Gold · +8 Dread · +25 Prestige', goldDelta: 90, dreadDelta: 8, prestigeDelta: 25 },
      { id: 'ck2_eco_bail_forgive', label: 'Demand Restitution Only', icon: 'handshake', effectSummary: '+45 Gold · +25 Piety', goldDelta: 45, pietyDelta: 25 },
    ],
  },
  {
    family: 'Realm & Economy',
    title: 'Smugglers Along the Cliffs',
    category: 'Realm Economy',
    illustration: 'storm_fleet',
    body: (c) => `Lantern signals flash below the headlands of ${c.county.name} as small skiffs land untaxed wine barrels at midnight.`,
    options: () => [
      { id: 'ck2_eco_smug_raid', label: 'Seize the Contraband Cargo', icon: 'swords', effectSummary: '+75 Gold · +20 Prestige', goldDelta: 75, prestigeDelta: 20 },
      { id: 'ck2_eco_smug_bribe', label: 'Take a Quiet Cut of the Trade', icon: 'eye', effectSummary: '+100 Gold · -20 Piety', goldDelta: 100, pietyDelta: -20 },
    ],
  },
  {
    family: 'Realm & Economy',
    title: 'Peasant Unrest Over Salt Tax',
    category: 'Realm Economy',
    illustration: 'battle',
    body: (c) => `Angry villagers gather with pitchforks outside ${c.county.name} demanding relief from newly doubled salt duties.`,
    options: () => [
      { id: 'ck2_eco_rev_ease', label: 'Cut the Tax & Hear Their Pleas', icon: 'heart', effectSummary: '-30 Gold · +35 Piety · -10 Stress', goldDelta: -30, pietyDelta: 35, stressDelta: -10 },
      { id: 'ck2_eco_rev_crush', label: 'Send Mounted Watch to Disperse Them', icon: 'swords', effectSummary: '+45 Gold · +14 Dread · +8 Stress', goldDelta: 45, dreadDelta: 14, stressDelta: 8 },
    ],
  },
  {
    family: 'Realm & Economy',
    title: 'Merchant’s Loan Proposal',
    category: 'Realm Economy',
    illustration: 'trade',
    body: () => `A consortium of guild bankers offers immediate coin for an expedition across the sea, promising rich returns.`,
    options: () => [
      { id: 'ck2_eco_loan_fund', label: 'Back the Maritime Venture', icon: 'coins', effectSummary: '-60 Gold · +120 Gold Expected Return', goldDelta: 60, prestigeDelta: 25 },
      { id: 'ck2_eco_loan_skip', label: 'Keep Crown Gold in the Vault', icon: 'shield', effectSummary: '-5 Stress', stressDelta: -5 },
    ],
  },

  // ===================== 11. WARFARE, COMMAND & SIEGE =====================
  {
    family: 'Warfare & Command',
    title: 'Dawn Shield-Wall Drill',
    category: 'Warfare',
    illustration: 'battle',
    body: () => `Frosted spears gleam as your marshal puts new levies through relentless interlocking shield drills.`,
    options: () => [
      { id: 'ck2_war_drill_join', label: 'Join the Front Rank Personally', icon: 'swords', effectSummary: '+50 Prestige · +4 Health', prestigeDelta: 50, healthDelta: 4 },
      { id: 'ck2_war_drill_pay', label: 'Issue Extra Meat & Beer Rations', icon: 'coins', effectSummary: '-25 Gold · +35 Prestige', goldDelta: -25, prestigeDelta: 35 },
    ],
  },
  {
    family: 'Warfare & Command',
    title: 'Deserters Caught at Dusk',
    category: 'Warfare',
    illustration: 'battle',
    body: () => `Patrols haul back four trembling spearmen who slipped from the baggage train before nightfall.`,
    options: () => [
      { id: 'ck2_war_des_hang', label: 'Make an Iron Example', icon: 'skull', effectSummary: '+15 Dread · +20 Prestige', dreadDelta: 15, prestigeDelta: 20 },
      { id: 'ck2_war_des_spare', label: 'Shame Them & Return Them to Ranks', icon: 'shield', effectSummary: '+25 Piety · -6 Dread', pietyDelta: 25, dreadDelta: -6 },
    ],
  },
  {
    family: 'Warfare & Command',
    title: 'Sappers Beneath the Ramparts',
    category: 'Warfare',
    illustration: 'war_council',
    body: () => `Engineers propose driving timber-shored tunnels beneath a rival watchtower to collapse its cornerstone.`,
    options: () => [
      { id: 'ck2_war_sap_dig', label: 'Fund the Mining Crew', icon: 'coins', effectSummary: '-35 Gold · +55 Prestige', goldDelta: -35, prestigeDelta: 55 },
      { id: 'ck2_war_sap_ram', label: 'Trust Battering Rams Instead', icon: 'swords', effectSummary: '+25 Prestige', prestigeDelta: 25 },
    ],
  },
  {
    family: 'Warfare & Command',
    title: 'Ransom Offer for a Captive Knight',
    category: 'Warfare',
    illustration: 'battle',
    body: () => `A herald under white banner offers a leather sack of silver marks in exchange for a captive enemy captain.`,
    options: () => [
      { id: 'ck2_war_ran_take', label: 'Accept the Silver Ransom', icon: 'coins', effectSummary: '+110 Gold · +15 Prestige', goldDelta: 110, prestigeDelta: 15 },
      { id: 'ck2_war_ran_hold', label: 'Refuse & Keep Him in Chains', icon: 'skull', effectSummary: '+12 Dread · +25 Prestige', dreadDelta: 12, prestigeDelta: 25 },
    ],
  },
  {
    family: 'Warfare & Command',
    title: 'Raiding the Baggage Train',
    category: 'Warfare',
    illustration: 'battle',
    body: () => `Outriders spot unguarded supply wagons lagging behind a marching column through a wooded pass.`,
    options: () => [
      { id: 'ck2_war_bag_strike', label: 'Strike Swiftly & Seize the Chests', icon: 'swords', effectSummary: '+95 Gold · +45 Prestige', goldDelta: 95, prestigeDelta: 45 },
      { id: 'ck2_war_bag_scout', label: 'Shadow Them & Avoid a Trap', icon: 'eye', effectSummary: '+20 Prestige · -8 Stress', prestigeDelta: 20, stressDelta: -8 },
    ],
  },
  {
    family: 'Warfare & Command',
    title: 'Heroic Standard-Bearer',
    category: 'Warfare',
    illustration: 'battle',
    body: () => `Even with three arrows bristling in his shield, a young sergeant refused to let the royal banner touch the mud.`,
    options: () => [
      { id: 'ck2_war_std_knight', label: 'Knight Him on the Spot', icon: 'crown', effectSummary: '+60 Prestige · Recruit Knight', prestigeDelta: 60, customAction: 'recruit_knight' },
      { id: 'ck2_war_std_gold', label: 'Award a Heavy Purse of Gold', icon: 'coins', effectSummary: '-30 Gold · +45 Prestige', goldDelta: -30, prestigeDelta: 45 },
    ],
  },
  {
    family: 'Warfare & Command',
    title: 'Fever in the Camp Latrines',
    category: 'Warfare',
    illustration: 'plague',
    body: () => `Dysentery spreads down the tent rows after days of cold rain. Surgeons urge immediate relocation to high ground.`,
    options: () => [
      { id: 'ck2_war_fev_move', label: 'Break Camp & Burn Old Straw', icon: 'shield', effectSummary: '-25 Gold · +6 Health · +20 Prestige', goldDelta: -25, healthDelta: 6, prestigeDelta: 20 },
      { id: 'ck2_war_fev_stay', label: 'Hold the Ground Despite Sickness', icon: 'flame', effectSummary: '-6 Health · +10 Dread', healthDelta: -6, dreadDelta: 10 },
    ],
  },
  {
    family: 'Warfare & Command',
    title: 'Genius Flank at the Map Table',
    category: 'Warfare',
    illustration: 'war_council',
    body: (c) => `Studying river bends on parchment, ${c.vassal.firstName} points out a hidden sheep-track looping behind the ridge.`,
    options: (c) => [
      { id: 'ck2_war_flank_use', label: 'Adopt Their Plan & Honor Them', icon: 'compass', effectSummary: `+50 Prestige · +20 Opinion with ${c.vassal.firstName}`, prestigeDelta: 50, opinionTargetId: c.vassal.id, opinionDelta: 20 },
      { id: 'ck2_war_flank_own', label: 'Claim the Credit Yourself', icon: 'crown', effectSummary: `+65 Prestige · -14 Opinion with ${c.vassal.firstName}`, prestigeDelta: 65, opinionTargetId: c.vassal.id, opinionDelta: -14 },
    ],
  },

  // ===================== 12. HEALTH, AGING & MORTALITY =====================
  {
    family: 'Health & Mortality',
    title: 'Toothache & the Barber-Surgeon',
    category: 'Health',
    illustration: 'plague',
    body: () => `A throbbing molar keeps you awake till cockcrow. The barber-surgeon arrives rattling rusty iron tongs.`,
    options: () => [
      { id: 'ck2_hlt_tooth_pull', label: 'Have It Pulled Immediately', icon: 'swords', effectSummary: '-10 Gold · +6 Health · +10 Stress', goldDelta: -10, healthDelta: 6, stressDelta: 10 },
      { id: 'ck2_hlt_tooth_herb', label: 'Chew Clove Oil & Pray', icon: 'heart', effectSummary: '-8 Stress', stressDelta: -8 },
    ],
  },
  {
    family: 'Health & Mortality',
    title: 'Autumn Melancholy',
    category: 'Health',
    illustration: 'omen',
    body: () => `Gray rain drums against the window all week, and even good news feels oddly hollow and distant.`,
    options: () => [
      { id: 'ck2_hlt_mel_walk', label: 'Ride Out Into the Crisp Hills', icon: 'compass', effectSummary: '-24 Stress · +4 Health', stressDelta: -24, healthDelta: 4 },
      { id: 'ck2_hlt_mel_journal', label: 'Write Your Thoughts in Ink', icon: 'scroll', effectSummary: '-18 Stress · +20 Piety', stressDelta: -18, pietyDelta: 20 },
    ],
  },
  {
    family: 'Health & Mortality',
    title: 'Elixir of the Wandering Apothecary',
    category: 'Health',
    illustration: 'trade',
    body: () => `A hooded physician sells violet phials distilled from mountain roots, swearing they restore youthful vigor.`,
    options: () => [
      { id: 'ck2_hlt_elx_buy', label: 'Drink a Drop After Checking It', icon: 'sparkles', effectSummary: '-35 Gold · +10 Health', goldDelta: -35, healthDelta: 10 },
      { id: 'ck2_hlt_elx_ban', label: 'Throw the Quack Out of Town', icon: 'ban', effectSummary: '+20 Prestige', prestigeDelta: 20 },
    ],
  },
  {
    family: 'Health & Mortality',
    title: 'Old Wound in Winter Damp',
    category: 'Health',
    illustration: 'plague',
    body: () => `An old bruise aches fiercely whenever sleet blows off the hills, slowing your step down the hall stairs.`,
    options: () => [
      { id: 'ck2_hlt_wnd_rest', label: 'Rest Beside Heated Stones', icon: 'heart', effectSummary: '+6 Health · -12 Stress', healthDelta: 6, stressDelta: -12 },
      { id: 'ck2_hlt_wnd_push', label: 'Hide the Pain From the Court', icon: 'crown', effectSummary: '+30 Prestige · +10 Stress', prestigeDelta: 30, stressDelta: 10 },
    ],
  },
  {
    family: 'Health & Mortality',
    title: 'Fever in the Bedchamber',
    category: 'Health',
    illustration: 'plague',
    body: () => `Chills rattle your teeth under heavy wool quilts while physicians argue furiously over warm broth versus cold cloths.`,
    options: () => [
      { id: 'ck2_hlt_fev_broth', label: 'Follow Gentle Broth & Sleep', icon: 'heart', effectSummary: '-20 Gold · +8 Health', goldDelta: -20, healthDelta: 8 },
      { id: 'ck2_hlt_fev_bleed', label: 'Trust the Old Bleeding Cup', icon: 'skull', effectSummary: '-5 Health · +20 Piety', healthDelta: -5, pietyDelta: 20 },
    ],
  },
  {
    family: 'Health & Mortality',
    title: 'Reflection on a Long Reign',
    category: 'Health',
    illustration: 'coronation',
    body: () => `Looking across your tapestries and chronicle volumes, you wonder what lesson your heirs will remember best.`,
    options: () => [
      { id: 'ck2_hlt_ref_faith', label: 'Leave a Legacy of Wisdom & Mercy', icon: 'cross', effectSummary: '+50 Piety · -20 Stress', pietyDelta: 50, stressDelta: -20 },
      { id: 'ck2_hlt_ref_power', label: 'Leave a Legacy of Iron & Renown', icon: 'crown', effectSummary: '+75 Prestige · -12 Stress', prestigeDelta: 75, stressDelta: -12 },
    ],
  },

  // ===================== 13. RARE & LEGENDARY CK2 CLASSICS =====================
  {
    family: 'Rare CK2 Classics',
    title: 'The Gates of Hell',
    category: 'Rare Event',
    illustration: 'omen',
    isRare: true,
    flavorQuote: 'Smoke rises from a split meadow where sheep refuse to graze.',
    body: (c) => `Terrified peasants flee ${c.county.name} swearing a sulfur-belching chasm has split the earth wide open — the very Gates of Hell!`,
    options: () => [
      { id: 'ck2_rare_hell_stone', label: 'Fill It With Stone & Holy Water', icon: 'cross', effectSummary: '-55 Gold · +95 Piety · +45 Prestige', goldDelta: -55, pietyDelta: 95, prestigeDelta: 45 },
      { id: 'ck2_rare_hell_study', label: 'Lower Scholars to Measure the Fissure', icon: 'compass', effectSummary: '+85 Prestige · +10 Stress', prestigeDelta: 85, stressDelta: 10 },
    ],
  },
  {
    family: 'Rare CK2 Classics',
    title: 'A Game of Chess With a Hooded Stranger',
    category: 'Rare Event',
    illustration: 'omen',
    isRare: true,
    flavorQuote: '“One more game before dawn — white moves first.”',
    body: () => `A pale traveler in a rain-darkened cloak asks for shelter beside your fire and unpacks a carved bone chessboard whose pieces feel strangely cold.`,
    options: () => [
      { id: 'ck2_rare_chess_play', label: 'Accept the Match With Steady Nerves', icon: 'sparkles', effectSummary: '+110 Prestige · +6 Health · -10 Stress', prestigeDelta: 110, healthDelta: 6, stressDelta: -10 },
      { id: 'ck2_rare_chess_bold', label: 'Play the Risky Gambit & Defy Fate', icon: 'skull', effectSummary: '+150 Prestige · +12 Dread · -4 Health', prestigeDelta: 150, dreadDelta: 12, healthDelta: -4 },
    ],
  },
  {
    family: 'Rare CK2 Classics',
    title: 'Outlaws of the Greenwood',
    category: 'Rare Event',
    illustration: 'hunt',
    isRare: true,
    body: (c) => `A jovial archer in Lincoln green robs your tax wagons near ${c.county.name} and distributes half the coin to starving cottars.`,
    options: () => [
      { id: 'ck2_rare_rob_pardon', label: 'Pardon & Recruit the Bold Archer', icon: 'swords', effectSummary: '-25 Gold · Recruit Knight · +50 Prestige', goldDelta: -25, prestigeDelta: 50, customAction: 'recruit_knight' },
      { id: 'ck2_rare_rob_hunt', label: 'Sweep the Forest & Hang the Band', icon: 'flame', effectSummary: '+80 Gold · +15 Dread', goldDelta: 80, dreadDelta: 15 },
    ],
  },
  {
    family: 'Rare CK2 Classics',
    title: 'The Man Who Sold the Sky',
    category: 'Rare Event',
    illustration: 'trade',
    isRare: true,
    body: () => `An eccentric tinkerer wheels waxed canvas wings into the courtyard, promising to leap from the keep and fly like a stork.`,
    options: () => [
      { id: 'ck2_rare_fly_fund', label: 'Fund His Grand Experiment', icon: 'sparkles', effectSummary: '-40 Gold · +80 Prestige · -14 Stress', goldDelta: -40, prestigeDelta: 80, stressDelta: -14 },
      { id: 'ck2_rare_fly_stop', label: 'Forbid It Before He Breaks His Neck', icon: 'shield', effectSummary: '+20 Piety · -5 Prestige', pietyDelta: 20, prestigeDelta: -5 },
    ],
  },
  {
    family: 'Rare CK2 Classics',
    title: 'The Star-Bound Forbidden Folio',
    category: 'Rare Event',
    illustration: 'intrigue',
    isRare: true,
    body: () => `A sealed iron-clasped grimoire filled with star-charts and cryptic diagrams surfaces at an estate auction.`,
    options: () => [
      { id: 'ck2_rare_book_buy', label: 'Lock It in the Royal Library', icon: 'gem', effectSummary: '-55 Gold · Gain Masterwork Artifact', goldDelta: -55, customAction: 'grant_artifact' },
      { id: 'ck2_rare_book_burn', label: 'Consign It to the Brazier', icon: 'cross', effectSummary: '+80 Piety · -12 Stress', pietyDelta: 80, stressDelta: -12 },
    ],
  },
  {
    family: 'Rare CK2 Classics',
    title: 'Envoy From Distant Cathay',
    category: 'Rare Event',
    illustration: 'trade',
    isRare: true,
    body: () => `A caravan master arrives carrying painted porcelain, jade pendants, and tales of vast walled cities half a world away.`,
    options: () => [
      { id: 'ck2_rare_cath_trade', label: 'Exchange Gifts & Secure Trade', icon: 'coins', effectSummary: '-45 Gold · +130 Gold & +60 Prestige', goldDelta: 85, prestigeDelta: 60 },
      { id: 'ck2_rare_cath_gift', label: 'Keep the Painted Porcelain Heirloom', icon: 'gem', effectSummary: 'Gain Masterwork Artifact', customAction: 'grant_artifact' },
    ],
  },
  {
    family: 'Rare CK2 Classics',
    title: 'Comet Over the Citadel',
    category: 'Rare Event',
    illustration: 'omen',
    isRare: true,
    body: () => `A blazing blue-white tail cuts across the midnight sky for nine nights. Peasants weep and astrologers argue furiously.`,
    options: () => [
      { id: 'ck2_rare_com_good', label: 'Proclaim It Heaven’s Banner of Victory', icon: 'crown', effectSummary: '+90 Prestige · -14 Stress', prestigeDelta: 90, stressDelta: -14 },
      { id: 'ck2_rare_com_pray', label: 'Call a Day of Realm-Wide Prayer', icon: 'cross', effectSummary: '+80 Piety · +20 Prestige', pietyDelta: 80, prestigeDelta: 20 },
    ],
  },
  {
    family: 'Rare CK2 Classics',
    title: 'Secret Passage Behind the Tapestry',
    category: 'Rare Event',
    illustration: 'intrigue',
    isRare: true,
    body: () => `Leaning against a frayed battle tapestry, you feel a cold draft and discover a hidden stair running behind the council hall.`,
    options: () => [
      { id: 'ck2_rare_sec_keep', label: 'Use It to Overhear Whispered Plots', icon: 'eye', effectSummary: '+65 Prestige · +10 Dread', prestigeDelta: 65, dreadDelta: 10 },
      { id: 'ck2_rare_sec_seal', label: 'Brick It Shut for Castle Safety', icon: 'shield', effectSummary: '-15 Gold · +6 Health · -12 Stress', goldDelta: -15, healthDelta: 6, stressDelta: -12 },
    ],
  },

  // ===================== 14. TRAIT & AMBITION PULSES =====================
  {
    family: 'Traits & Ambitions',
    title: 'The Treasurer’s High-Risk Gamble',
    category: 'Ambition',
    illustration: 'trade',
    body: () => `A bold clerk suggests buying up salt rights before winter snows close the mountain passes.`,
    options: () => [
      { id: 'ck2_tr_gr_yes', label: 'Back the Bold Speculation', icon: 'coins', effectSummary: '+95 Gold · +8 Stress', goldDelta: 95, stressDelta: 8 },
      { id: 'ck2_tr_gr_no', label: 'Prefer Steady Honest Income', icon: 'scale', effectSummary: '+30 Piety · -8 Stress', pietyDelta: 30, stressDelta: -8 },
    ],
  },
  {
    family: 'Traits & Ambitions',
    title: 'Fierce Outburst at the Council Table',
    category: 'Ambition',
    illustration: 'throne',
    body: (c) => `Your patience snaps when ${c.vassal.firstName} repeats the same petty complaint for the third time in an hour.`,
    options: (c) => [
      { id: 'ck2_tr_wr_slam', label: 'Slam Your Fist on the Oak Table', icon: 'flame', effectSummary: `+12 Dread · -14 Stress · -15 Opinion with ${c.vassal.firstName}`, dreadDelta: 12, stressDelta: -14, opinionTargetId: c.vassal.id, opinionDelta: -15 },
      { id: 'ck2_tr_wr_calm', label: 'Take a Breath & Speak Softly', icon: 'heart', effectSummary: `+12 Opinion · +8 Stress`, opinionTargetId: c.vassal.id, opinionDelta: 12, stressDelta: 8 },
    ],
  },
  {
    family: 'Traits & Ambitions',
    title: 'A Hard & Just Verdict',
    category: 'Ambition',
    illustration: 'throne',
    body: (c) => `An old ally clearly cheated a widow in ${c.county.name}. Both mercy and justice tug at your conscience.`,
    options: () => [
      { id: 'ck2_tr_ju_law', label: 'Rule Strictly for the Widow', icon: 'scale', effectSummary: '+50 Prestige · +45 Piety', prestigeDelta: 50, pietyDelta: 45 },
      { id: 'ck2_tr_ju_fine', label: 'Fine Him Heavily & Settle Quietly', icon: 'coins', effectSummary: '+60 Gold · -10 Piety', goldDelta: 60, pietyDelta: -10 },
    ],
  },
  {
    family: 'Traits & Ambitions',
    title: 'Late-Night Ledgers by Tallow',
    category: 'Ambition',
    illustration: 'throne',
    body: () => `Long after the court sleeps, you uncover three arithmetic errors draining your monthly revenue.`,
    options: () => [
      { id: 'ck2_tr_dil_fix', label: 'Reconcile Every Line Yourself', icon: 'scroll', effectSummary: '+85 Gold · +10 Stress', goldDelta: 85, stressDelta: 10 },
      { id: 'ck2_tr_dil_rest', label: 'Leave It for Morning & Sleep', icon: 'heart', effectSummary: '-16 Stress · +4 Health', stressDelta: -16, healthDelta: 4 },
    ],
  },
  {
    family: 'Traits & Ambitions',
    title: 'Oath Before the Altar',
    category: 'Ambition',
    illustration: 'coronation',
    body: () => `Inspired by the old chronicles, you resolve to leave the realm richer, stronger, and better governed than you found it.`,
    options: () => [
      { id: 'ck2_tr_amb_glory', label: 'Dedicate Your Reign to Greatness', icon: 'crown', effectSummary: '+80 Prestige · +6 Stress', prestigeDelta: 80, stressDelta: 6 },
      { id: 'ck2_tr_amb_peace', label: 'Dedicate Your Reign to Peace & Prosperity', icon: 'heart', effectSummary: '+45 Piety · -14 Stress', pietyDelta: 45, stressDelta: -14 },
    ],
  },
  {
    family: 'Traits & Ambitions',
    title: 'The Philosopher’s Sharp Jest',
    category: 'Ambition',
    illustration: 'feast',
    body: () => `A visiting scholar quietly questions whether kings rule by divine right or simply by thicker walls and fuller granaries.`,
    options: () => [
      { id: 'ck2_tr_cyn_laugh', label: 'Appreciate His Candid Wit', icon: 'sparkles', effectSummary: '-14 Stress · +35 Prestige', stressDelta: -14, prestigeDelta: 35 },
      { id: 'ck2_tr_cyn_rebuke', label: 'Remind Him of Sacred Duty', icon: 'cross', effectSummary: '+40 Piety', pietyDelta: 40 },
    ],
  },
];

export function getCk2EventFamilySummaries(): Ck2EventFamilySummary[] {
  const counts: Record<string, number> = {};
  for (const tpl of CK2_EVENT_TEMPLATES) {
    counts[tpl.family] = (counts[tpl.family] || 0) + 1;
  }
  const descriptions: Record<string, string> = {
    'Summer Fair & Guilds': 'Market pavilions, tumblers, pickpockets, brawls, exotic spices & town charters.',
    'Feast & Banquet': 'Drunken vassals, minstrel ballads, secret toasts, roast boars & hushed treason.',
    'Grand Hunt': 'White hart, charging boars, forest poachers, mist shelter, falconry & hidden hoards.',
    'Tournaments & Chivalry': 'Jousting knights, ladies’ favors, melee fouls, fallen squires & fine armor.',
    'Courtly Life & Rivals': 'Loyal hounds, sharp jesters, cloister confidants, old laws, insults & gossip.',
    'Romance & Family': 'Spouse gifts, quiet hearths, jealousy, midnight lutes, proud parents & kin.',
    'Childhood & Education': 'Scriptorium curiosity, wooden swords, pantry raids, charity, stars & bullies.',
    'Intrigue & Espionage': 'Ciphered notes, food tasters, bribed guards, tavern boasts, blackmail & spies.',
    'Religion & Heresy': 'Heretic preachers, pilgrims, miracles, tithes, relics, indulgences & sermons.',
    'Realm & Economy': 'Harvests, frosts, silver veins, bridges, corrupt bailiffs, smugglers & tax unrest.',
    'Warfare & Command': 'Shield drills, deserters, sappers, ransoms, baggage raids, standards & fever.',
    'Health & Mortality': 'Toothaches, melancholy, elixirs, old wounds, bedchamber fevers & reflection.',
    'Rare CK2 Classics': 'Gates of Hell, Chess with the Stranger, Greenwood Outlaws, Flying Machine & Comet.',
    'Traits & Ambitions': 'Treasurer gambles, wrathful outbursts, just verdicts, late ledgers & oaths.',
  };
  return Object.entries(counts).map(([name, count]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    name,
    count,
    description: descriptions[name] || 'Classic medieval ruler event pulses.',
  }));
}

export function buildCk2EventsForPool(ctx: Ck2EventContext): GameEvent[] {
  return CK2_EVENT_TEMPLATES.filter((tpl) => {
    if (tpl.requiresFaith && ctx.state.noFaithSystem) return false;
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
