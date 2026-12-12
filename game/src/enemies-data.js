// enemies-data.js — 8 sea-spirits + the boss. moves: atk n / multi / buff /
// debuff / defend. Intents are rolled one turn ahead so you can plan.
window.BE = window.BE || {};
BE.ENEMIES = [
 {id:'crab', name:'Lantern Crab', icon:'🦀', hp:[24,30], hue:16, moves:[{k:'atk',n:6,w:3},{k:'defend',n:6,w:1},{k:'atk',n:10,w:1,label:'BIG CLAW'}]},
 {id:'gull', name:'Gale Gull', icon:'🐦', hp:[19,24], hue:210, moves:[{k:'multi',n:3,hits:2,w:3},{k:'atk',n:7,w:2}]},
 {id:'jelly', name:'Drift Jelly', icon:'🪼', hp:[22,28], hue:285, moves:[{k:'debuff',n:1,w:2,label:'WEAKEN'},{k:'atk',n:5,w:3}]},
 {id:'eel', name:'Volt Eel', icon:'🐍', hp:[26,33], hue:55, moves:[{k:'atk',n:8,w:3},{k:'buff',n:2,w:1,label:'CHARGE +STR'}]},
 {id:'urchin', name:'Spine Urchin', icon:'🦔', hp:[32,40], hue:260, moves:[{k:'defend',n:9,w:2},{k:'atk',n:7,w:3}]},
 {id:'squid', name:'Ink Squid', icon:'🦑', hp:[36,44], hue:320, moves:[{k:'multi',n:4,hits:2,w:2},{k:'debuff',n:1,w:1,label:'INK: WEAK'},{k:'atk',n:12,w:1,label:'BIG SLAM'}]},
 {id:'shark', name:'Reef Shark', icon:'🦈', hp:[44,52], hue:200, moves:[{k:'atk',n:10,w:3},{k:'buff',n:2,w:1,label:'FRENZY +STR'},{k:'atk',n:15,w:1,label:'MAUL'}]},
 {id:'turtle', name:'Old Chart-Turtle', icon:'🐢', hp:[50,60], hue:140, moves:[{k:'defend',n:12,w:2},{k:'atk',n:9,w:2},{k:'buff',n:3,w:1,label:'ANCIENT +STR'}]},
 {id:'leviathan', name:'THE DROWNED LEVIATHAN', icon:'🐋', hp:[118,118], hue:230, boss:true,
  moves:[{k:'atk',n:13,w:3},{k:'multi',n:4,hits:3,w:2,label:'TIDAL BARRAGE'},{k:'buff',n:3,w:1,label:'RISE +STR'},{k:'atk',n:20,w:1,label:'DEVOUR'}]},
];
BE.enemyById = id => BE.ENEMIES.find(e => e.id === id);
BE.RELICS = [
 {id:'compass', name:'Brass Compass', icon:'🧭', text:'+1 card drawn on turn 1.'},
 {id:'ember', name:'Pocket Ember', icon:'🔥', text:'+1 Strength every combat.'},
 {id:'shell', name:'Iron Shell', icon:'🐚', text:'Start combat with 8 Block.'},
 {id:'vial', name:'Venom Vial', icon:'🧪', text:'Enemies start with 3 Poison.'},
 {id:'lantern', name:'Storm Lantern', icon:'🏮', text:'+1 Energy on turn 1.'},
 {id:'coin', name:'Tide Coin', icon:'🪙', text:'+25% gold from fights.'},
 {id:'heart', name:'Coral Heart', icon:'🪸', text:'Heal 3 after each fight.'},
 {id:'anchor', name:'Lucky Anchor', icon:'⚓', text:'+10 Max HP.'},
];
BE.relicById = id => BE.RELICS.find(r => r.id === id);
