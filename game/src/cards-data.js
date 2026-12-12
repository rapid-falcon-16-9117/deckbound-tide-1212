// cards-data.js — the 24 chart-cards of Brine & Ember, pure data.
// fx keys are interpreted by combat.js: dmg/hits/aoe/block/draw/energy/
// poison/vuln/weak/str/dex/heal/exhaust (self), tideDmg = damage = your Block.
window.BE = window.BE || {};
BE.CARDS = [
 {id:'strike', name:'Ember Strike', cost:1, type:'Attack', rarity:'starter', icon:'🔥', hue:18, text:'Deal 7 damage.', fx:{dmg:7}},
 {id:'guard', name:'Tide Guard', cost:1, type:'Skill', rarity:'starter', icon:'🌊', hue:200, text:'Gain 6 Block.', fx:{block:6}},
 {id:'chart', name:'Read the Chart', cost:1, type:'Skill', rarity:'common', icon:'🧭', hue:45, text:'Draw 2 cards.', fx:{draw:2}},
 {id:'spark', name:'Spark Dart', cost:0, type:'Attack', rarity:'common', icon:'✨', hue:35, text:'Deal 3 damage. Draw 1.', fx:{dmg:3,draw:1}},
 {id:'splash', name:'Brine Splash', cost:1, type:'Attack', rarity:'common', icon:'💦', hue:190, text:'Deal 4 damage to ALL enemies.', fx:{dmg:4,aoe:1}},
 {id:'wall', name:'Reef Wall', cost:2, type:'Skill', rarity:'common', icon:'🪸', hue:170, text:'Gain 11 Block.', fx:{block:11}},
 {id:'venom', name:'Jelly Venom', cost:1, type:'Skill', rarity:'common', icon:'🪼', hue:280, text:'Apply 5 Poison.', fx:{poison:5}},
 {id:'crack', name:'Crack the Hull', cost:1, type:'Attack', rarity:'common', icon:'🪓', hue:10, text:'Deal 5. Apply 2 Vulnerable.', fx:{dmg:5,vuln:2}},
 {id:'fog', name:'Harbor Fog', cost:1, type:'Skill', rarity:'common', icon:'🌫️', hue:220, text:'Apply 2 Weak to ALL.', fx:{weak:2,aoe:1}},
 {id:'surge', name:'Second Wind', cost:0, type:'Skill', rarity:'uncommon', icon:'💨', hue:150, text:'Gain 1 Energy. Exhaust.', fx:{energy:1,exhaust:1}},
 {id:'twin', name:'Twin Lanterns', cost:1, type:'Attack', rarity:'uncommon', icon:'🏮', hue:28, text:'Deal 4 damage twice.', fx:{dmg:4,hits:2}},
 {id:'bulwark', name:'Bulwark Rite', cost:1, type:'Power', rarity:'uncommon', icon:'🛡️', hue:205, text:'POWER: +2 Block each turn.', fx:{power:'bulwark'}},
 {id:'kindle', name:'Kindled Heart', cost:1, type:'Power', rarity:'uncommon', icon:'❤️‍🔥', hue:0, text:'POWER: +1 Strength.', fx:{power:'str'}},
 {id:'undertow', name:'Undertow', cost:2, type:'Attack', rarity:'uncommon', icon:'🌀', hue:215, text:'Deal 9. Apply 3 Poison.', fx:{dmg:9,poison:3}},
 {id:'aegis', name:'Aegis of Foam', cost:1, type:'Skill', rarity:'uncommon', icon:'🫧', hue:185, text:'Gain 4 Block. Draw 1.', fx:{block:4,draw:1}},
 {id:'feast', name:'Salt Feast', cost:1, type:'Skill', rarity:'uncommon', icon:'🧂', hue:50, text:'Heal 4. Exhaust.', fx:{heal:4,exhaust:1}},
 {id:'riptide', name:'Riptide Slam', cost:2, type:'Attack', rarity:'rare', icon:'🌪️', hue:230, text:'Deal damage equal to your Block.', fx:{tideDmg:1}},
 {id:'inferno', name:'Beacon Inferno', cost:2, type:'Attack', rarity:'rare', icon:'🗼', hue:14, text:'Deal 8 to ALL. 2 Vulnerable.', fx:{dmg:8,aoe:1,vuln:2}},
 {id:'tidepool', name:'Tidepool Engine', cost:1, type:'Power', rarity:'rare', icon:'🐚', hue:160, text:'POWER: draw +1 each turn.', fx:{power:'draw'}},
 {id:'venomsea', name:'Venom Sea', cost:2, type:'Skill', rarity:'rare', icon:'☠️', hue:120, text:'Apply 4 Poison to ALL.', fx:{poison:4,aoe:1}},
 {id:'glass', name:'Glass Cannonade', cost:3, type:'Attack', rarity:'rare', icon:'💥', hue:8, text:'Deal 22 damage. Exhaust.', fx:{dmg:22,exhaust:1}},
 {id:'anchor', name:'Drop Anchor', cost:1, type:'Skill', rarity:'uncommon', icon:'⚓', hue:240, text:'Gain 7 Block. 1 Weak.', fx:{block:7,weak:1}},
 {id:'flurry', name:'Gull Flurry', cost:1, type:'Attack', rarity:'common', icon:'🕊️', hue:55, text:'Deal 2 damage 3 times.', fx:{dmg:2,hits:3}},
 {id:'omen', name:'Storm Omen', cost:0, type:'Skill', rarity:'rare', icon:'⛈️', hue:260, text:'Draw 3. Lose 2 HP. Exhaust.', fx:{draw:3,selfDmg:2,exhaust:1}},
];
BE.cardById = function (id) {
  if (id.endsWith('+')) { // smith upgrade: +3 to the main number
    const base = BE.CARDS.find(c => c.id === id.slice(0, -1));
    const fx = Object.assign({}, base.fx);
    if (fx.dmg) fx.dmg += 3; else if (fx.block) fx.block += 3;
    else if (fx.poison) fx.poison += 2; else if (fx.draw) fx.draw += 1;
    return Object.assign({}, base, {id, name: base.name + '+', fx,
      text: base.text.replace(/\d+/, n => Number(n) + 3)});
  }
  return BE.CARDS.find(c => c.id === id);
};
BE.STARTER_DECK = ['strike','strike','strike','strike','guard','guard','guard','guard','chart','spark'];
BE.REWARD_POOL = BE.CARDS.filter(c => c.rarity !== 'starter').map(c => c.id);
