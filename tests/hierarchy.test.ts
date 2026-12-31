import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createInitialGameState } from '../src/data/worldSeed';
import {
  arrangeBetrothal,
  arrangeMarriage,
  assignTitleHolder,
  breakBetrothal,
  buildTitlesRegistry,
  canMarryOrBetroth,
  cheatAnnexCounty,
  concludeWar,
  createOrUsurpTitle,
  fulfillBetrothal,
  getDeJureTitleSummaries,
  getFeudalChainForCounty,
  getHeldTitles,
  getLiegeHoldsDeJureDuchyPenalty,
  getLocalizedRankTitle,
  getLocalizedTierName,
  getRankOrder,
  getTitleChainForCounty,
  getTooManyDuchiesPenalty,
  grantLandedTitle,
  isMuslimCaliph,
  isMuslimFaith,
  isRightfulLiege,
  localizeTitleName,
  processGreatSchism,
  setPrimaryTitle,
  usurpOrCreateDeJureTitle,
} from '../src/engine/simulation';
import { FAITHS_MAP, getFaithHostility } from '../src/data/faiths';
import { CK2_EVENT_TEMPLATES, buildCk2EventsForPool, getCk2EventFamilySummaries } from '../src/data/ck2Events';
import { AGOT_EVENT_TEMPLATES, buildAgotEventsForPool, getAgotEventFamilySummaries } from '../src/data/agotEvents';
import {
  WESTEROS_FORESTS,
  WESTEROS_LANDMARKS,
  WESTEROS_MARSHES,
  WESTEROS_PROVINCES,
  WESTEROS_ROADS,
  WESTEROS_WALL_TOWERS,
} from '../src/data/westerosGeography';
import {
  ENCYCLOPEDIA_ERAS,
  ENCYCLOPEDIA_GUIDES,
  ENCYCLOPEDIA_LAWS,
} from '../src/data/encyclopedia';
import { TRAITS } from '../src/data/traits';
import { BUILDINGS, MEN_AT_ARMS_CATALOG } from '../src/data/buildings';
import { buildAtlasGeometry, createAtlasProjection } from '../src/data/mapGeometry';
import type { Character, County } from '../src/types/game';

interface DatasetLike {
  characters: Record<string, Character>;
  counties: Record<string, County>;
}

function getTopLiegeId(chars: Record<string, Character>, charId: string): string {
  const seen = new Set<string>();
  let cur: Character | undefined = chars[charId];
  while (cur && cur.liegeId && chars[cur.liegeId]) {
    assert.ok(!seen.has(cur.id), `Cycle detected in liegeId chain involving ${cur.id}`);
    seen.add(cur.id);
    cur = chars[cur.liegeId];
  }
  return cur ? cur.id : charId;
}

function getRealmCountyCount(data: DatasetLike, lordId: string): number {
  const counties = Object.values(data.counties);
  return counties.filter((c) => {
    let cur: Character | undefined = data.characters[c.holderId];
    const seen = new Set<string>();
    while (cur) {
      if (cur.id === lordId) return true;
      if (seen.has(cur.id)) return false;
      seen.add(cur.id);
      cur = cur.liegeId ? data.characters[cur.liegeId] : undefined;
    }
    return false;
  }).length;
}

function assertHierarchyInvariants(label: string, data: DatasetLike): void {
  const chars = data.characters;
  const counties = Object.values(data.counties);

  const empires = new Set(counties.map((c) => c.deJureEmpireId));
  const kingdoms = new Set(counties.map((c) => c.deJureKingdom));
  const duchies = new Set(counties.map((c) => c.duchyId));

  assert.equal(empires.size, 14, `${label}: expected 14 empires, got ${empires.size}`);
  assert.equal(kingdoms.size, 44, `${label}: expected 44 kingdoms, got ${kingdoms.size}`);
  assert.equal(duchies.size, 102, `${label}: expected 102 duchies, got ${duchies.size}`);
  assert.equal(counties.length, 233, `${label}: expected 233 counties, got ${counties.length}`);

  const directCount: Record<string, number> = {};
  for (const c of counties) {
    const holder = chars[c.holderId];
    assert.ok(holder, `${label}: county ${c.id} has missing holder ${c.holderId}`);
    assert.notEqual(
      holder.rank,
      'Baron',
      `${label}: Baron ${holder.id} should not directly hold county ${c.id}`
    );
    directCount[holder.id] = (directCount[holder.id] || 0) + 1;
  }

  for (const ch of Object.values(chars)) {
    const realmCount = getRealmCountyCount(data, ch.id);

    // 1. Landed rank must actually rule land
    if (ch.rank !== 'Baron') {
      assert.ok(
        realmCount >= 1,
        `${label}: landless character ${ch.id} (${ch.firstName}) has rank ${ch.rank}`
      );
    }

    // 2. Liege chain must strictly ascend in rank and be acyclic
    if (ch.liegeId) {
      const liege = chars[ch.liegeId];
      assert.ok(liege, `${label}: ${ch.id} points to missing liege ${ch.liegeId}`);
      assert.ok(
        getRankOrder(ch.rank) < getRankOrder(liege.rank),
        `${label}: ${ch.id} (${ch.rank}) must rank below liege ${liege.id} (${liege.rank})`
      );
      getTopLiegeId(chars, ch.id);

      // 3. Every landed Count with a liege MUST answer to a Duke
      if (ch.rank === 'Count') {
        assert.equal(
          liege.rank,
          'Duke',
          `${label}: Count ${ch.id} (${ch.firstName}) answers to ${liege.rank} ${liege.id} instead of a Duke`
        );
      }
    }

    // 4. Emperors must rule an actual imperial-scale realm (>= 10 counties)
    if (ch.rank === 'Emperor') {
      assert.ok(
        realmCount >= 10,
        `${label}: Emperor ${ch.id} (${ch.firstName}) only rules ${realmCount} counties`
      );
    }

    // 5. Counts must never bear a King/Emperor/Sultan/Caliph/Shah prefix
    if (ch.rank === 'Count') {
      assert.ok(
        !/\b(emperor|empress|king|queen|sultan|sultana|caliph|calipha|shah|shahanshah)\b/i.test(
          ch.titlePrefix
        ),
        `${label}: Count ${ch.id} (${ch.firstName}) has high titlePrefix "${ch.titlePrefix}"`
      );
    }

    // 6. Muslim rulers must have exact CK3 rank/Head-of-Faith-matched Islamic titlePrefix
    if (isMuslimFaith(ch.faith) && ch.rank !== 'Baron') {
      const caliph = isMuslimCaliph(ch.faith, (ch as Character & { isHeadOfFaith?: boolean }).isHeadOfFaith, ch.primaryTitle);
      const expected = getLocalizedRankTitle(ch.rank, ch.faith, ch.gender, caliph);
      assert.equal(
        ch.titlePrefix,
        expected,
        `${label}: Muslim ${ch.rank} ${ch.id} (${ch.firstName}) has prefix "${ch.titlePrefix}", expected "${expected}"`
      );
    }
  }

  // 7. Every duchy must contain >= 2 counties, AT MOST 1 Duke-tier holder,
  //    a Duke overlord if it contains Counts, and no Count holding more counties than its Duke.
  const byDuchy: Record<string, County[]> = {};
  for (const c of counties) {
    (byDuchy[c.duchyId] ||= []).push(c);
  }
  for (const [duchyId, dCounties] of Object.entries(byDuchy)) {
    assert.ok(
      dCounties.length >= 2,
      `${label}: duchy ${duchyId} only has ${dCounties.length} county (expected >= 2)`
    );
    const holderCounts: Record<string, number> = {};
    for (const c of dCounties) {
      holderCounts[c.holderId] = (holderCounts[c.holderId] || 0) + 1;
    }
    const dukeHolders = Object.keys(holderCounts).filter((hid) => chars[hid]?.rank === 'Duke');
    assert.ok(
      dukeHolders.length <= 1,
      `${label}: duchy ${duchyId} has ${dukeHolders.length} Dukes (${dukeHolders.join(', ')})`
    );
    if (dukeHolders.length === 1) {
      const dukeId = dukeHolders[0];
      for (const [hid, cnt] of Object.entries(holderCounts)) {
        if (hid === dukeId) continue;
        if (chars[hid]?.rank === 'Count') {
          assert.ok(
            cnt <= holderCounts[dukeId],
            `${label}: Count ${hid} holds ${cnt} counties in ${duchyId}, more than Duke ${dukeId} (${holderCounts[dukeId]})`
          );
        }
      }
    }
    // Every duchy may have AT MOST 1 Duke (including via Count -> Duke liege chains)
    const duchyDukes = new Set<string>();
    const duchyHighDirect = new Set<string>();
    for (const c of dCounties) {
      const h = chars[c.holderId];
      if (!h) continue;
      if (h.rank === 'Duke') duchyDukes.add(h.id);
      else if (h.rank === 'Count' && h.liegeId && chars[h.liegeId]?.rank === 'Duke') {
        duchyDukes.add(h.liegeId);
      } else if (h.rank === 'King' || h.rank === 'Emperor') {
        duchyHighDirect.add(h.id);
      }
    }
    assert.ok(
      duchyDukes.size <= 1,
      `${label}: duchy ${duchyId} has ${duchyDukes.size} Dukes via holders/lieges (${[...duchyDukes].join(', ')})`
    );
    assert.ok(
      !(duchyDukes.size >= 1 && duchyHighDirect.size >= 1),
      `${label}: duchy ${duchyId} mixes Duke (${[...duchyDukes].join(', ')}) with direct high-tier holder (${[...duchyHighDirect].join(', ')})`
    );
    const hasCountHolder = dCounties.some((c) => chars[c.holderId]?.rank === 'Count');
    if (hasCountHolder) {
      const coveredByDuke = dCounties.some((c) => {
        const h = chars[c.holderId];
        if (h?.rank === 'Duke') return true;
        if (h?.rank === 'Count' && h.liegeId && chars[h.liegeId]?.rank === 'Duke') return true;
        return false;
      });
      assert.ok(
        coveredByDuke,
        `${label}: duchy ${duchyId} has Count holders with no Duke-tier ruler or Duke liege`
      );
    }
  }

  // 8. Every kingdom must contain >= 2 duchies, AT MOST 1 King in its de jure realm,
  //    and zero Dukes/Emperors bypassing that King inside the kingdom.
  const getKingInChain = (charId: string): string | null => {
    let cur: Character | undefined = chars[charId];
    const seen = new Set<string>();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      if (cur.rank === 'King') return cur.id;
      cur = cur.liegeId ? chars[cur.liegeId] : undefined;
    }
    return null;
  };
  const getEmpInChain = (charId: string): string | null => {
    let cur: Character | undefined = chars[charId];
    const seen = new Set<string>();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      if (cur.rank === 'Emperor') return cur.id;
      cur = cur.liegeId ? chars[cur.liegeId] : undefined;
    }
    return null;
  };
  const byKingdom: Record<string, County[]> = {};
  const byEmpire: Record<string, County[]> = {};
  for (const c of counties) {
    (byKingdom[c.deJureKingdomId] ||= []).push(c);
    (byEmpire[c.deJureEmpireId] ||= []).push(c);
  }
  for (const [kingdomId, kCounties] of Object.entries(byKingdom)) {
    const kDuchies = new Set(kCounties.map((c) => c.duchyId));
    assert.ok(
      kDuchies.size >= 2,
      `${label}: kingdom ${kingdomId} only has ${kDuchies.size} duchy (expected >= 2)`
    );
    const kKings = new Set<string>();
    const kFreeDukes = new Set<string>();
    const kDirectEmps = new Set<string>();
    for (const c of kCounties) {
      const h = chars[c.holderId];
      if (!h) continue;
      const k = getKingInChain(h.id);
      const e = getEmpInChain(h.id);
      if (k) kKings.add(k);
      else if (e) kDirectEmps.add(e);
      else if (h.rank === 'Duke' || (h.rank === 'Count' && h.liegeId && chars[h.liegeId]?.rank === 'Duke')) {
        kFreeDukes.add(h.rank === 'Duke' ? h.id : h.liegeId!);
      }
    }
    assert.ok(
      kKings.size <= 1,
      `${label}: kingdom ${kingdomId} has ${kKings.size} Kings (${[...kKings].join(', ')})`
    );
    if (kKings.size >= 1) {
      assert.equal(
        kFreeDukes.size,
        0,
        `${label}: kingdom ${kingdomId} has free Dukes (${[...kFreeDukes].join(', ')}) bypassing King ${[...kKings].join(', ')}`
      );
      assert.equal(
        kDirectEmps.size,
        0,
        `${label}: kingdom ${kingdomId} mixes King (${[...kKings].join(', ')}) with direct Emperor (${[...kDirectEmps].join(', ')})`
      );
    }
  }

  // 9. Every empire must contain >= 2 de jure kingdoms
  for (const [empireId, eCounties] of Object.entries(byEmpire)) {
    const eKingdoms = new Set(eCounties.map((c) => c.deJureKingdomId));
    assert.ok(
      eKingdoms.size >= 2,
      `${label}: empire ${empireId} only has ${eKingdoms.size} kingdom (expected >= 2)`
    );
  }
}

function assertParity(label: string, web: DatasetLike, android: DatasetLike): void {
  const webIds = Object.keys(web.characters).sort();
  const andIds = Object.keys(android.characters).sort();
  assert.deepEqual(webIds, andIds, `${label}: web and Android character ID sets differ`);
  for (const id of webIds) {
    const w = web.characters[id];
    const a = android.characters[id];
    assert.equal(w.rank, a.rank, `${label}: rank mismatch on ${id} (web=${w.rank}, android=${a.rank})`);
    assert.equal(
      w.liegeId ?? null,
      a.liegeId ?? null,
      `${label}: liegeId mismatch on ${id} (web=${w.liegeId}, android=${a.liegeId})`
    );
    assert.equal(
      w.titlePrefix,
      a.titlePrefix,
      `${label}: titlePrefix mismatch on ${id} (web=${w.titlePrefix}, android=${a.titlePrefix})`
    );
    assert.equal(
      Boolean((w as Character & { isHeadOfFaith?: boolean }).isHeadOfFaith),
      Boolean((a as Character & { isHeadOfFaith?: boolean }).isHeadOfFaith),
      `${label}: isHeadOfFaith mismatch on ${id}`
    );
  }
  const webCIds = Object.keys(web.counties).sort();
  const andCIds = Object.keys(android.counties).sort();
  assert.deepEqual(webCIds, andCIds, `${label}: web and Android county ID sets differ`);
  for (const cid of webCIds) {
    const w = web.counties[cid];
    const a = android.counties[cid];
    assert.equal(w.duchyId, a.duchyId, `${label}: county ${cid} duchyId mismatch (web=${w.duchyId}, android=${a.duchyId})`);
    assert.equal(w.holderId, a.holderId, `${label}: county ${cid} holderId mismatch (web=${w.holderId}, android=${a.holderId})`);
  }
}

function polygonAreaFromPath(pathD: string): number {
  const nums = pathD.match(/-?\d+(\.\d+)?/g)?.map(Number) || [];
  const n = Math.floor(nums.length / 2);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    sum += nums[i * 2] * nums[j * 2 + 1] - nums[j * 2] * nums[i * 2 + 1];
  }
  return Math.abs(sum) / 2;
}

let passed = 0;
function test(name: string, fn: () => void): void {
  fn();
  passed++;
  console.log(`PASS  ${name}`);
}

const web452 = createInitialGameState('452ad');
const web1066 = createInitialGameState('1066ad');
const webAgot = createInitialGameState('agot');

test('452 AD Web hierarchy invariants', () => assertHierarchyInvariants('Web 452 AD', web452));
test('1066 AD Web hierarchy invariants', () => assertHierarchyInvariants('Web 1066 AD', web1066));
test('AGOT 298 AC Web hierarchy, holders, and no-cycle invariants', () => {
  assert.equal(webAgot.noFaithSystem, true, 'AGOT must disable faith system');
  assert.ok(webAgot.characters[webAgot.playerId], 'AGOT playerId must exist');
  const countyList = Object.values(webAgot.counties);
  assert.ok(countyList.length >= 40, `Expected >=40 Westeros counties, got ${countyList.length}`);
  for (const c of countyList) {
    assert.ok(webAgot.characters[c.holderId], `County ${c.id} missing holder ${c.holderId}`);
  }
  const rankOrd: Record<string, number> = { Baron: 0, Count: 1, Duke: 2, King: 3, Emperor: 4 };
  for (const ch of Object.values(webAgot.characters)) {
    const seen = new Set<string>([ch.id]);
    let cur = ch;
    while (cur.liegeId) {
      const liege = webAgot.characters[cur.liegeId];
      assert.ok(liege, `Character ${cur.id} has missing liege ${cur.liegeId}`);
      assert.ok(!seen.has(liege.id), `Liege cycle detected involving ${liege.id}`);
      assert.ok(
        (rankOrd[liege.rank] ?? 0) > (rankOrd[cur.rank] ?? 0),
        `Rank violation: ${cur.id} (${cur.rank}) under ${liege.id} (${liege.rank})`
      );
      seen.add(liege.id);
      cur = liege;
    }
  }
});

if (fs.existsSync('android/app/src/main/assets/seed_452ad.json')) {
  const android452 = JSON.parse(
    fs.readFileSync('android/app/src/main/assets/seed_452ad.json', 'utf8')
  ) as DatasetLike;
  test('452 AD Android JSON hierarchy invariants', () => assertHierarchyInvariants('Android 452 AD', android452));
  test('452 AD Web/Android character parity', () => assertParity('452 AD', web452, android452));
}

if (fs.existsSync('android/app/src/main/assets/seed_1066ad.json')) {
  const android1066 = JSON.parse(
    fs.readFileSync('android/app/src/main/assets/seed_1066ad.json', 'utf8')
  ) as DatasetLike;
  test('1066 AD Android JSON hierarchy invariants', () => assertHierarchyInvariants('Android 1066 AD', android1066));
  test('1066 AD Web/Android character parity', () => assertParity('1066 AD', web1066, android1066));
}

test('1066 AD Muslim 4-tier chain Sheikh -> Emir -> Caliph (Abbasid) -> Badshah (Seljuk)', () => {
  const { chain } = getFeudalChainForCounty(web1066, 'al_hirah');
  assert.deepEqual(
    chain.map((c) => `${c.rank}:${c.titlePrefix}:${c.firstName}`),
    [
      'Count:Sheikh:Mansur Mazyadid',
      'Duke:Emir:Muslim ibn Quraysh',
      "King:Caliph:Al-Qa'im",
      'Emperor:Badshah:Alp Arslan',
    ]
  );

  // Verify historical Head of Faith Caliphs vs secular Badshah in 1066 AD
  const alp = web1066.characters['char_alp_arslan_1066'];
  assert.equal(alp.titlePrefix, 'Badshah');
  assert.equal(alp.primaryTitle, 'Great Seljuk Empire');
  assert.equal(Boolean(alp.isHeadOfFaith), false);

  const qaim = web1066.characters['char_al_qaim_baghdad_1066'];
  assert.equal(qaim.titlePrefix, 'Caliph');
  assert.equal(qaim.primaryTitle, 'Abbasid Caliphate of Baghdad');
  assert.equal(qaim.isHeadOfFaith, true);

  const mustansir = web1066.characters['char_mustansir_1066'];
  assert.equal(mustansir.titlePrefix, 'Caliph');
  assert.equal(mustansir.primaryTitle, 'Fatimid Caliphate of Egypt');
  assert.equal(mustansir.isHeadOfFaith, true);
});

test('Faith & gender localized titles (CK3 Muslim Badshah vs Caliph)', () => {
  assert.equal(getLocalizedRankTitle('Count', 'Catholic', 'male'), 'Count');
  assert.equal(getLocalizedRankTitle('Count', 'Catholic', 'female'), 'Countess');
  assert.equal(getLocalizedRankTitle('Duke', 'Catholic', 'female'), 'Duchess');
  assert.equal(getLocalizedRankTitle('King', 'Catholic', 'female'), 'Queen');
  assert.equal(getLocalizedRankTitle('Emperor', 'Catholic', 'male'), 'Emperor');

  assert.equal(getLocalizedRankTitle('Count', 'Sunni Islam', 'male'), 'Sheikh');
  assert.equal(getLocalizedRankTitle('Duke', 'Sunni Islam', 'male'), 'Emir');
  assert.equal(getLocalizedRankTitle('King', 'Sunni Islam', 'male'), 'Sultan');
  assert.equal(getLocalizedRankTitle('King', 'Sunni Islam', 'female'), 'Sultana');
  // Secular Muslim Emperor is Badshah; ONLY Head of Faith is Caliph
  assert.equal(getLocalizedRankTitle('Emperor', 'Sunni Islam', 'male', false), 'Badshah');
  assert.equal(getLocalizedRankTitle('Emperor', 'Sunni Islam', 'female', false), 'Badshah Begum');
  assert.equal(getLocalizedRankTitle('Emperor', 'Ismaili Shia', 'male', true), 'Caliph');
  assert.equal(getLocalizedRankTitle('King', 'Sunni Islam', 'male', true), 'Caliph');
  assert.equal(getLocalizedRankTitle('King', 'Sunni Islam', 'female', true), 'Calipha');

  assert.equal(getLocalizedTierName('county', 'Sunni Islam'), 'Sheikhdom');
  assert.equal(getLocalizedTierName('duchy', 'Sunni Islam'), 'Emirate');
  assert.equal(getLocalizedTierName('kingdom', 'Sunni Islam'), 'Sultanate');
  assert.equal(getLocalizedTierName('empire', 'Sunni Islam', false), 'Empire');
  assert.equal(getLocalizedTierName('empire', 'Sunni Islam', true), 'Caliphate');
  assert.equal(getLocalizedTierName('kingdom', 'Sunni Islam', true), 'Caliphate');

  assert.equal(localizeTitleName('Empire of Persia', 'Sunni Islam', false), 'Empire of Persia');
  assert.equal(localizeTitleName('Empire of Arabia', 'Sunni Islam', true), 'Caliphate of Arabia');
  assert.equal(localizeTitleName('Kingdom of Syria', 'Sunni Islam', false), 'Sultanate of Syria');
  assert.equal(localizeTitleName('Duchy of Khorasan', 'Zoroastrianism'), 'Satrapy of Khorasan');
});

test('createOrUsurpTitle enforces county minimums (Duke 2, King 7, Emperor 16)', () => {
  // Single-county Count cannot become Duke
  const oneCountyState = structuredClone(web1066);
  oneCountyState.playerId = 'char_eustace_boulogne_1066';
  const eustace = oneCountyState.characters[oneCountyState.playerId];
  eustace.gold = 2000;
  eustace.prestige = 2000;
  const blockedDuke = createOrUsurpTitle(oneCountyState, 'Duke');
  assert.equal(blockedDuke.characters[eustace.id].rank, 'Count');

  // Duke with <7 counties cannot become King or Emperor
  const dukeState = structuredClone(web1066);
  dukeState.playerId = 'char_baldwin_1066';
  const baldwin = dukeState.characters[dukeState.playerId];
  baldwin.gold = 2000;
  baldwin.prestige = 2000;
  const blockedKing = createOrUsurpTitle(dukeState, 'King');
  assert.equal(blockedKing.characters[baldwin.id].rank, 'Duke');
  const blockedEmp = createOrUsurpTitle(dukeState, 'Emperor');
  assert.equal(blockedEmp.characters[baldwin.id].rank, 'Duke');

  // King with < 16 counties (William I: 11) cannot become Emperor
  const englandState = structuredClone(web1066);
  englandState.playerId = 'char_william_1066';
  const william = englandState.characters[englandState.playerId];
  william.gold = 2000;
  william.prestige = 2000;
  const blockedWillEmp = createOrUsurpTitle(englandState, 'Emperor');
  assert.equal(blockedWillEmp.characters[william.id].rank, 'King');

  // King with >= 16 counties (Philippe I: 22) CAN become Emperor
  const franceState = structuredClone(web1066);
  franceState.playerId = 'char_philippe_1066';
  const philippe = franceState.characters[franceState.playerId];
  philippe.gold = 2000;
  philippe.prestige = 2000;
  const promotedEmp = createOrUsurpTitle(franceState, 'Emperor');
  assert.equal(promotedEmp.characters[philippe.id].rank, 'Emperor');
  assert.equal(promotedEmp.characters[philippe.id].liegeId, null);
});

test('De Jure summaries expose 4-tier hierarchy and allow empire claim', () => {
  const s = structuredClone(web1066);
  s.playerId = 'char_philippe_1066';
  const philippe = s.characters[s.playerId];
  philippe.gold = 2000;
  philippe.prestige = 2000;
  const summaries = getDeJureTitleSummaries(s, philippe.id);
  const francia = summaries.find((d) => d.tier === 'empire' && d.titleId === 'emp_francia');
  assert.ok(francia, 'Expected emp_francia in De Jure summaries for Philippe I');
  assert.ok(francia.childSummary.includes('Kingdom'), `Expected Kingdom breakdown in "${francia.childSummary}"`);
  assert.ok(francia.canClaim, 'Expected Philippe I (18 counties) to be able to claim Empire of Francia');

  const after = usurpOrCreateDeJureTitle(s, 'empire', 'emp_francia');
  assert.equal(after.characters[philippe.id].rank, 'Emperor');
  assert.equal(after.characters[philippe.id].titlePrefix, 'Emperor');
  assert.equal(after.characters[philippe.id].primaryTitle, francia.titleName);
});

test('Strict geometric hierarchy: County < Duchy < Kingdom < Empire', () => {
  const atlas = buildAtlasGeometry(web1066.counties, createAtlasProjection());
  const countyAreas: Record<string, number> = {};
  const duchyAreas: Record<string, number> = {};
  const kingdomAreas: Record<string, number> = {};
  const empireAreas: Record<string, number> = {};
  for (const c of Object.values(web1066.counties)) {
    const a = polygonAreaFromPath(atlas.counties[c.id]?.pathD || '');
    assert.ok(a > 50, `County ${c.id} collapsed to degenerate area ${a}`);
    countyAreas[c.id] = a;
    duchyAreas[c.duchyId] = (duchyAreas[c.duchyId] || 0) + a;
    kingdomAreas[c.deJureKingdomId] = (kingdomAreas[c.deJureKingdomId] || 0) + a;
    empireAreas[c.deJureEmpireId] = (empireAreas[c.deJureEmpireId] || 0) + a;
  }
  const medDuchyArea = Object.values(duchyAreas).sort((a, b) => a - b)[Math.floor(Object.keys(duchyAreas).length / 2)];
  for (const c of Object.values(web1066.counties)) {
    assert.ok(
      countyAreas[c.id] < duchyAreas[c.duchyId] * 0.92,
      `County ${c.id} (area=${countyAreas[c.id].toFixed(0)}) should be clearly smaller than ${c.duchyId} (area=${duchyAreas[c.duchyId].toFixed(0)})`
    );
    assert.ok(
      countyAreas[c.id] < medDuchyArea * 1.8,
      `County ${c.id} (area=${countyAreas[c.id].toFixed(0)}) is bloated vs median duchy (${medDuchyArea.toFixed(0)})`
    );
    assert.ok(
      duchyAreas[c.duchyId] < kingdomAreas[c.deJureKingdomId],
      `Duchy ${c.duchyId} (area=${duchyAreas[c.duchyId].toFixed(0)}) must be strictly smaller than ${c.deJureKingdomId} (area=${kingdomAreas[c.deJureKingdomId].toFixed(0)})`
    );
    assert.ok(
      kingdomAreas[c.deJureKingdomId] < empireAreas[c.deJureEmpireId],
      `Kingdom ${c.deJureKingdomId} (area=${kingdomAreas[c.deJureKingdomId].toFixed(0)}) must be strictly smaller than ${c.deJureEmpireId} (area=${empireAreas[c.deJureEmpireId].toFixed(0)})`
    );
  }
});

test('Landed title registry has 233/102/44/14 valid de jure chains in both eras', () => {
  for (const [label, s] of [['452 AD', web452], ['1066 AD', web1066]] as const) {
    assert.ok(s.titles, `${label}: missing state.titles registry`);
    const all = Object.values(s.titles!);
    assert.equal(all.filter((t) => t.tier === 'county').length, 233, `${label}: county titles`);
    assert.equal(all.filter((t) => t.tier === 'duchy').length, 102, `${label}: duchy titles`);
    assert.equal(all.filter((t) => t.tier === 'kingdom').length, 44, `${label}: kingdom titles`);
    assert.equal(all.filter((t) => t.tier === 'empire').length, 14, `${label}: empire titles`);
    for (const t of all) {
      if (t.tier !== 'empire') {
        assert.ok(t.deJureLiegeId && s.titles![t.deJureLiegeId], `${label}: ${t.id} missing deJureLiegeId`);
      } else {
        assert.equal(t.deJureLiegeId, null, `${label}: empire ${t.id} should not have deJureLiegeId`);
      }
      if (t.holderId) {
        assert.ok(s.characters[t.holderId]?.isAlive, `${label}: title ${t.id} held by dead/missing ${t.holderId}`);
      }
    }
    // No Duke may carry a Kingdom/Empire primaryTitle
    for (const ch of Object.values(s.characters)) {
      if (ch.rank === 'Duke') {
        assert.ok(
          !/(Kingdom|Empire|Caliphate|Sultanate)/i.test(ch.primaryTitle),
          `${label}: Duke ${ch.id} has inflated primaryTitle "${ch.primaryTitle}"`
        );
      }
    }
  }
  const londonChain = getTitleChainForCounty(web1066, 'wessex_london');
  assert.deepEqual(
    londonChain.map((e) => e.tier),
    ['county', 'duchy', 'kingdom', 'empire']
  );
  assert.equal(londonChain[2].holder?.id, 'char_william_1066');
});

test('CK3 Too Many Duchies penalty, Rightful Liege, Primary Title switch & Grant Duchy transfer', () => {
  const s = structuredClone(web1066);
  s.playerId = 'char_william_1066';
  const titles = s.titles || buildTitlesRegistry(s.counties, s.characters);
  s.titles = titles;

  // Clear starting duchies then give William exactly 3 duchy titles -> -15 opinion penalty for 1 extra duchy
  for (const t of Object.values(titles)) {
    if (t.tier === 'duchy' && t.holderId === 'char_william_1066') t.holderId = null;
  }
  const duchyIds = Object.values(titles).filter((t) => t.tier === 'duchy').slice(0, 3).map((t) => t.id);
  for (const did of duchyIds) titles[did].holderId = 'char_william_1066';
  const tooMany = getTooManyDuchiesPenalty(s, 'char_william_1066');
  assert.equal(tooMany.heldCount, 3);
  assert.equal(tooMany.penalty, -15);

  // Give William a second kingdom title and switch primary title
  const secondKingdom = Object.values(titles).find((t) => t.tier === 'kingdom' && t.id !== 'king_england')!;
  secondKingdom.holderId = 'char_william_1066';
  const switched = setPrimaryTitle(s, secondKingdom.id);
  assert.equal(switched.characters['char_william_1066'].primaryTitle, localizeTitleName(secondKingdom.name, 'Catholic'));

  // Grant a non-capital duchy to a vassal and verify holder + rank promotion + Count vassal transfer
  const targetDuchy = Object.values(titles).find((t) => t.tier === 'duchy' && t.holderId === 'char_william_1066' && t.id !== s.counties[s.characters['char_william_1066'].capitalCountyId!].duchyId)!;
  const recipient = Object.values(s.characters).find((c) => c.isAlive && c.rank === 'Count' && c.liegeId !== null && c.id !== 'char_william_1066')!;
  const afterGrant = grantLandedTitle(s, targetDuchy.id, recipient.id);
  assert.equal(afterGrant.titles![targetDuchy.id].holderId, recipient.id);
  assert.equal(afterGrant.characters[recipient.id].rank, 'Duke');
  assert.equal(afterGrant.characters[recipient.id].liegeId, 'char_william_1066');

  // Verify rightful liege & de jure duchy check helpers execute cleanly
  const rf = isRightfulLiege(s, recipient.id, 'char_william_1066');
  assert.equal(typeof rf.isRightful, 'boolean');
  const hd = getLiegeHoldsDeJureDuchyPenalty(s, recipient.id, 'char_william_1066');
  assert.ok(hd.penalty === 0 || hd.penalty === -25);
});

test('Web RealmMap removes bounded SVG sea rect (no 3-part letterboxing)', () => {
  const mapSrc = fs.readFileSync('src/components/visuals/RealmMap.tsx', 'utf8');
  assert.ok(
    !mapSrc.includes('width="1000" height="620" fill="url(#portolanSeaGrad)"'),
    'Bounded 1000x620 SVG sea rect must be removed to prevent 3-part letterboxing'
  );
  assert.ok(
    mapSrc.includes('bg-[radial-gradient(circle_at_44%_46%,#6B8B8F_0%,#4F6D72_55%,#354C52_100%)]'),
    'Outer map container should render seamless edge-to-edge radial ocean gradient'
  );
});

test('Title sync on cheatAnnexCounty, concludeWar & WeakMap cache invalidation', () => {
  const s = structuredClone(web1066);
  s.playerId = 'char_william_1066';
  // Prime WeakMap cache
  const initialCount = getHeldTitles(s, 'char_william_1066').length;
  assert.ok(initialCount > 0);

  // Pick a county held by someone else and verify assignTitleHolder invalidates cache immediately
  const targetCounty = Object.values(s.counties).find((c) => c.holderId !== 'char_william_1066')!;
  const origHolder = targetCounty.holderId;
  assignTitleHolder(s, targetCounty.id, 'char_william_1066');
  assert.equal(getHeldTitles(s, 'char_william_1066').length, initialCount + 1);
  assert.equal(s.titles![targetCounty.id].holderId, 'char_william_1066');
  // Restore before testing cheatAnnexCounty
  assignTitleHolder(s, targetCounty.id, origHolder);
  assert.equal(getHeldTitles(s, 'char_william_1066').length, initialCount);

  // cheatAnnexCounty keeps county.holderId and state.titles[id].holderId in sync
  const afterCheat = cheatAnnexCounty(s, targetCounty.id);
  assert.equal(afterCheat.counties[targetCounty.id].holderId, 'char_william_1066');
  assert.equal(afterCheat.titles![targetCounty.id].holderId, 'char_william_1066');

  // concludeWar keeps conquered county.holderId and state.titles[id].holderId in sync
  const warState = structuredClone(web1066);
  warState.playerId = 'char_william_1066';
  const foeCounty = Object.values(warState.counties).find((c) => c.holderId !== 'char_william_1066')!;
  warState.wars['test_war_1'] = {
    id: 'test_war_1',
    name: 'Test War',
    attackerId: 'char_william_1066',
    defenderId: foeCounty.holderId,
    casusBelli: 'claim',
    targetCountyId: foeCounty.id,
    warscore: 100,
    startYear: warState.year,
    battlesWonAttacker: 0,
    battlesWonDefender: 0,
    recentBattles: [],
  };
  const afterWar = concludeWar(warState, 'test_war_1', 'enforce');
  assert.equal(afterWar.counties[foeCounty.id].holderId, 'char_william_1066');
  assert.equal(afterWar.titles![foeCounty.id].holderId, 'char_william_1066');
});

test('Opposite-sex marriage, close-kin blocking & CK2 child betrothal lifecycle', () => {
  const s = structuredClone(web1066);
  // Make two distinct unmarried adult males
  const males = Object.values(s.characters).filter((c) => c.isAlive && c.gender === 'male' && !c.spouseId && c.age >= 18);
  assert.ok(males.length >= 2);
  const m1 = males[0];
  const m2 = males[1];
  const sameSexCheck = canMarryOrBetroth(s, m1.id, m2.id);
  assert.equal(sameSexCheck.ok, false, 'Male-to-male marriage must be rejected');
  const blockedSameSex = arrangeMarriage(s, m1.id, m2.id);
  assert.equal(blockedSameSex, s, 'arrangeMarriage must reject same-sex couples');

  // Create an unmarried boy and girl child (< 16)
  const boyId = 'test_boy_child';
  const girlId = 'test_girl_child';
  s.characters[boyId] = { ...structuredClone(m1), id: boyId, firstName: 'Henry Jr', gender: 'male', age: 8, spouseId: null, fatherId: null, motherId: null, childIds: [], betrothedToId: null };
  s.characters[girlId] = { ...structuredClone(m2), id: girlId, firstName: 'Matilda Jr', gender: 'female', age: 6, spouseId: null, fatherId: null, motherId: null, childIds: [], betrothedToId: null };

  // Minors cannot marry directly
  assert.equal(canMarryOrBetroth(s, boyId, girlId).mode, 'betrothal');
  assert.equal(arrangeMarriage(s, boyId, girlId), s, 'Children under 16 cannot marry directly');

  // Minors CAN be betrothed (matrilineal)
  const betrothed = arrangeBetrothal(s, boyId, girlId, true);
  assert.equal(betrothed.characters[boyId].betrothedToId, girlId);
  assert.equal(betrothed.characters[girlId].betrothedToId, boyId);
  assert.equal(betrothed.characters[boyId].betrothedMatrilineal, true);

  // Breaking betrothal clears both sides & applies prestige penalty
  const prePrestige = betrothed.characters[betrothed.playerId].prestige;
  const broken = breakBetrothal(betrothed, boyId);
  assert.equal(broken.characters[boyId].betrothedToId, null);
  assert.equal(broken.characters[girlId].betrothedToId, null);
  assert.ok(broken.characters[broken.playerId].prestige <= prePrestige);

  // Fulfill betrothal once both reach age 16
  betrothed.characters[boyId].age = 16;
  betrothed.characters[girlId].age = 16;
  const wed = fulfillBetrothal(betrothed, boyId);
  assert.equal(wed.characters[boyId].spouseId, girlId);
  assert.equal(wed.characters[girlId].spouseId, boyId);
  assert.equal(wed.characters[boyId].marriageType, 'matrilineal');
  assert.equal(wed.characters[boyId].betrothedToId, null);
});

test('Post-Chalcedon 452 AD faith split, Great Schism of 1054 & distinct historical maps', () => {
  // 452 AD (1 year after Chalcedon, 451 AD): Chalcedonian Christianity & Oriental Orthodox are both Nicene branches
  const faiths452 = new Set(Object.values(web452.counties).map((c) => c.faith));
  assert.ok(faiths452.has('Chalcedonian Christianity'), '452 AD must contain Chalcedonian Christianity');
  assert.ok(faiths452.has('Oriental Orthodox'), '452 AD must contain Oriental Orthodox (Nicene Miaphysite)');
  assert.equal(web452.counties['alexandria'].faith, 'Oriental Orthodox', 'Alexandria must be Oriental Orthodox in 452 AD');
  assert.equal(web452.counties['armenia'].faith, 'Oriental Orthodox', 'Armenia must be Oriental Orthodox in 452 AD');
  assert.equal(web452.counties['roma'].faith, 'Chalcedonian Christianity', 'Rome must be Chalcedonian Christianity in 452 AD');
  assert.equal(web452.counties['thracia'].faith, 'Chalcedonian Christianity', 'Constantinople must be Chalcedonian Christianity in 452 AD');
  assert.equal(faiths452.has('Catholic'), false, '452 AD must not split Catholic before 1054');
  assert.equal(faiths452.has('Orthodox'), false, '452 AD must not split Greek Orthodox before 1054');

  // Great Schism of 1054 dynamically splits Chalcedonian Christianity into Catholic (West) and Orthodox (East)
  const schismState = structuredClone(web452);
  schismState.year = 1054;
  schismState.playerId = 'char_marcian_452';
  processGreatSchism(schismState);
  assert.equal(schismState.greatSchismOccurred, true, 'Great Schism flag must be set');
  assert.equal(schismState.counties['romagna'].faith, 'Catholic', 'Western empire provinces must become Catholic in 1054');
  assert.equal(schismState.counties['thracia'].faith, 'Orthodox', 'Eastern empire provinces must become Orthodox in 1054');
  assert.equal(schismState.counties['alexandria'].faith, 'Oriental Orthodox', 'Oriental Orthodox provinces must remain unchanged in 1054');
  assert.equal(
    schismState.pendingEvents.some((ev) => ev.category === 'Faith & Schism'),
    true,
    'Chalcedonian player should receive the Great Schism choice event in 1054'
  );

  // All 4 historic branches share Nicene Christianity heritage and stay sister (Astray) communions
  assert.equal(FAITHS_MAP['Chalcedonian Christianity'].parentFaith, 'Nicene Christianity');
  assert.equal(FAITHS_MAP['Catholic'].parentFaith, 'Nicene Christianity');
  assert.equal(FAITHS_MAP['Orthodox'].parentFaith, 'Nicene Christianity');
  assert.equal(FAITHS_MAP['Oriental Orthodox'].parentFaith, 'Nicene Christianity');
  assert.equal(getFaithHostility('Catholic', 'Orthodox'), 'Astray');
  assert.equal(getFaithHostility('Catholic', 'Oriental Orthodox'), 'Astray');
  assert.equal(getFaithHostility('Orthodox', 'Oriental Orthodox'), 'Astray');
  assert.equal(getFaithHostility('Chalcedonian Christianity', 'Oriental Orthodox'), 'Astray');

  // Distinct historical empire names & county names between 452 AD and 1066 AD
  assert.equal(web452.counties['romagna'].deJureEmpireName, 'Western Roman Empire');
  assert.equal(web1066.counties['romagna'].deJureEmpireName, 'Empire of Italia');
  assert.equal(web452.counties['franconia'].deJureEmpireName, 'Germania Magna');
  assert.equal(web1066.counties['franconia'].deJureEmpireName, 'Holy Roman Empire');
  assert.notEqual(web452.counties['asturias'].name, web1066.counties['asturias'].name);
  assert.notEqual(web452.counties['cologne'].name, web1066.counties['cologne'].name);

  // Secular historical governance in 452 AD: NO bishops/popes/patriarchs holding landed counties
  const clericTitleRx = /\b(Pope|Pontiff|Patriarch|Archbishop|Bishop)\b/i;
  for (const cnt of Object.values(web452.counties)) {
    const holder = web452.characters[cnt.holderId];
    assert.ok(holder, `County ${cnt.id} must have a valid holder`);
    assert.equal(
      clericTitleRx.test(holder.titlePrefix),
      false,
      `452 AD county ${cnt.id} must not be ruled by cleric ${holder.titlePrefix} ${holder.firstName}`
    );
  }
  assert.equal(web452.characters['char_pope_leo_452'].rank, 'Baron', 'Pope Leo I must be an unlanded Baron chaplain in 452 AD');
  assert.equal(web452.characters['char_anatolius_cp_452'].rank, 'Baron', 'Patriarch Anatolius must be an unlanded Baron chaplain in 452 AD');
  assert.equal(web452.characters['char_florus_452'].liegeId, 'char_marcian_452', 'Augustal Prefect Florus must serve Emperor Marcian');
  assert.equal(web452.counties['roma'].holderId, 'char_petronius_maximus_452', 'Rome must be held by secular Patrician Petronius Maximus');
  assert.equal(web452.counties['alexandria'].holderId, 'char_florus_452', 'Alexandria must be held by Augustal Prefect Florus');
  assert.equal(web452.counties['antioch'].holderId, 'char_ardabur_452', 'Antioch must be held by Magister Militum Flavius Ardabur');
  assert.equal(web452.counties['flanders'].holderId, 'char_majorian_452', 'Tornacum must be held by Gallo-Roman Comes Julius Majorian in 452 AD');
});

test('Session-only Encyclopedia on profile menu & CK2 event library integrity', () => {
  const mainMenuSrc = fs.readFileSync('src/components/panels/MainMenu.tsx', 'utf8');
  const titleSrc = fs.readFileSync('src/components/panels/TitleScreen.tsx', 'utf8');
  const appSrc = fs.readFileSync('src/App.tsx', 'utf8');
  assert.equal(mainMenuSrc.includes('EncyclopediaModal'), false, 'Encyclopedia must not be on MainMenu');
  assert.equal(titleSrc.includes('EncyclopediaModal'), false, 'Encyclopedia must not be on TitleScreen');
  assert.ok(appSrc.includes('Open Ruler Profile Menu'), 'Profile menu must trigger in-session Encyclopedia');

  const families = getCk2EventFamilySummaries();
  assert.equal(families.length, 14, 'CK2 event library must cover all 14 event families');
  const titles = new Set(CK2_EVENT_TEMPLATES.map((t) => t.title));
  assert.equal(titles.size, CK2_EVENT_TEMPLATES.length, 'CK2 event titles must be unique');

  const p1066 = web1066.characters[web1066.playerId];
  const c1066 = Object.values(web1066.counties)[0];
  const histEvents = buildCk2EventsForPool({
    state: web1066,
    player: p1066,
    vassal: p1066,
    otherVassal: p1066,
    county: c1066,
    spouse: null,
    child: null,
    uid: (p) => `${p}_t`,
  });
  for (const ev of histEvents) {
    assert.ok(ev.options.length >= 2, `Event ${ev.title} must have >= 2 options`);
  }

  const pAgot = webAgot.characters[webAgot.playerId];
  const cAgot = Object.values(webAgot.counties)[0];
  const agotEvents = buildCk2EventsForPool({
    state: webAgot,
    player: pAgot,
    vassal: pAgot,
    otherVassal: pAgot,
    county: cAgot,
    spouse: null,
    child: null,
    uid: (p) => `${p}_a`,
  });
  assert.ok(agotEvents.length < histEvents.length, 'Westeros (noFaithSystem) must omit faith-only events');
});

test('AGOT event catalog, detailed Westeros map & clickable Encyclopedia integrity', () => {
  // 1. AGOT event catalog
  const agotFamilies = getAgotEventFamilySummaries();
  assert.equal(agotFamilies.length, 13, 'AGOT event library must cover all 13 event families');
  assert.ok(AGOT_EVENT_TEMPLATES.length >= 90, `Expected >= 90 AGOT events, got ${AGOT_EVENT_TEMPLATES.length}`);
  const agotTitles = new Set(AGOT_EVENT_TEMPLATES.map((t) => t.title));
  assert.equal(agotTitles.size, AGOT_EVENT_TEMPLATES.length, 'AGOT event titles must be unique');

  const pAgot = webAgot.characters[webAgot.playerId];
  const cAgot = Object.values(webAgot.counties)[0];
  const builtAgot = buildAgotEventsForPool({
    state: webAgot,
    player: pAgot,
    vassal: pAgot,
    otherVassal: pAgot,
    county: cAgot,
    spouse: null,
    child: null,
    uid: (p) => `${p}_agot`,
  });
  for (const ev of builtAgot) {
    assert.ok(ev.options.length >= 2, `AGOT event ${ev.title} must have >= 2 options`);
  }

  // 2. Detailed Westeros map layers & coordinate sanity
  assert.ok(WESTEROS_ROADS.length >= 6, 'Westeros must include major royal roads');
  assert.ok(WESTEROS_LANDMARKS.length >= 12, 'Westeros must include major castles/cities');
  assert.ok(WESTEROS_FORESTS.length >= 15, 'Westeros must include forest canopy clusters');
  assert.ok(WESTEROS_MARSHES.length >= 4, 'Westeros must include Neck marsh markers');
  assert.ok(WESTEROS_WALL_TOWERS.length >= 5, 'Westeros Wall must include watchtower ticks');
  for (const prov of WESTEROS_PROVINCES) {
    assert.ok(
      prov.xy[0] >= 250 && prov.xy[0] <= 750 && prov.xy[1] >= 15 && prov.xy[1] <= 605,
      `Province ${prov.id} coordinates out of canvas bounds: ${prov.xy}`
    );
  }

  // 3. Encyclopedia guides & cross-link integrity
  assert.ok(ENCYCLOPEDIA_GUIDES.length >= 9, 'Encyclopedia must include deep guides');
  const guideIds = new Set(ENCYCLOPEDIA_GUIDES.map((g) => g.id));
  const lawIds = new Set(ENCYCLOPEDIA_LAWS.map((l) => l.id));
  const eraIds = new Set(ENCYCLOPEDIA_ERAS.map((e) => e.id));
  const ck2Titles = new Set(CK2_EVENT_TEMPLATES.map((t) => t.title));

  const validateLinks = (links: { label: string; target: any }[]) => {
    for (const link of links) {
      const t = link.target;
      if (t.kind === 'guide') assert.ok(guideIds.has(t.id), `Broken guide link: ${t.id}`);
      else if (t.kind === 'law') assert.ok(lawIds.has(t.id), `Broken law link: ${t.id}`);
      else if (t.kind === 'era') assert.ok(eraIds.has(t.id), `Broken era link: ${t.id}`);
      else if (t.kind === 'faith') assert.ok(Boolean(FAITHS_MAP[t.id]), `Broken faith link: ${t.id}`);
      else if (t.kind === 'trait') assert.ok(Boolean((TRAITS as any)[t.id]), `Broken trait link: ${t.id}`);
      else if (t.kind === 'building') assert.ok(Boolean((BUILDINGS as any)[t.id]), `Broken building link: ${t.id}`);
      else if (t.kind === 'maa') assert.ok(Boolean((MEN_AT_ARMS_CATALOG as any)[t.id]), `Broken MAA link: ${t.id}`);
      else if (t.kind === 'event') {
        assert.ok(
          t.source === 'agot' ? agotTitles.has(t.title) : ck2Titles.has(t.title),
          `Broken event link: ${t.source}:${t.title}`
        );
      }
    }
  };
  ENCYCLOPEDIA_GUIDES.forEach((g) => validateLinks(g.related));
  ENCYCLOPEDIA_LAWS.forEach((l) => validateLinks(l.related));
  ENCYCLOPEDIA_ERAS.forEach((e) => validateLinks(e.related));
});

console.log(`\nALL ${passed} HIERARCHY & UNIT TESTS PASSED!`);
