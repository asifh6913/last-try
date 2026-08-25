import { AchievementDef, SkinItem, WorldDef } from "./types";

export const WORLDS: WorldDef[] = [
  { id:1, name:"First Steps",    subtitle:"Learn the path",  theme:"Dawn meadows",     accent:"#22d3ee", image:"https://images.pexels.com/photos/11834006/pexels-photo-11834006.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:40, unlockNeed:0 },
  { id:2, name:"Think Ahead",    subtitle:"Order matters",   theme:"Aurora fields",     accent:"#818cf8", image:"https://images.pexels.com/photos/36054420/pexels-photo-36054420.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:50, unlockNeed:16 },
  { id:3, name:"Tight Spaces",   subtitle:"No room to miss", theme:"Frozen corridors",  accent:"#67e8f9", image:"https://images.pexels.com/photos/27080044/pexels-photo-27080044.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:50, unlockNeed:25 },
  { id:4, name:"Chain Reactions", subtitle:"One unlocks next",theme:"Ember conduits",    accent:"#fb7185", image:"https://images.pexels.com/photos/11258464/pexels-photo-11258464.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:60, unlockNeed:30 },
  { id:5, name:"Advanced Paths",  subtitle:"Deep deps",       theme:"Cosmic lattice",    accent:"#c084fc", image:"https://images.pexels.com/photos/37269541/pexels-photo-37269541.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:60, unlockNeed:36 },
  { id:6, name:"Astral Mastery",  subtitle:"Grand designs",    theme:"Void crown",        accent:"#fbbf24", image:"https://images.pexels.com/photos/37269530/pexels-photo-37269530.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:60, unlockNeed:40 },
  { id:7, name:"Ember Core",      subtitle:"Pressure puzzles", theme:"Volcanic forges",   accent:"#fb923c", image:"https://images.pexels.com/photos/9389010/pexels-photo-9389010.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:70, unlockNeed:42 },
  { id:8, name:"Void Crown",      subtitle:"Final lattice",    theme:"Starless theorem",  accent:"#e879f9", image:"https://images.pexels.com/photos/11737041/pexels-photo-11737041.jpeg?auto=compress&cs=tinysrgb&w=1200", levels:80, unlockNeed:48 },
];

export const TOTAL_CAMPAIGN = WORLDS.reduce((s, w) => s + w.levels, 0);

export const SKINS: SkinItem[] = [
  /* ──── 10 Arrow Skins ──── */
  { id:"arrow-classic",  cat:"arrows", name:"Classic Arrow",  rarity:"common",       desc:"The original pathfinder." },
  { id:"arrow-crystal",  cat:"arrows", name:"Crystal Arrow",  rarity:"rare",   coins:450,  desc:"Faceted ice catching every glow." },
  { id:"arrow-ember",    cat:"arrows", name:"Ember Arrow",    rarity:"rare",   coins:650,  desc:"Forged in chain-reaction forges." },
  { id:"arrow-shadow",   cat:"arrows", name:"Shadow Arrow",   rarity:"epic",   coins:950,  desc:"A silhouette that drinks the light." },
  { id:"arrow-neon",     cat:"arrows", name:"Neon Pulse",     rarity:"epic",   gems:8,     desc:"Electric edges, midnight core." },
  { id:"arrow-gold",     cat:"arrows", name:"Gilded Vector",  rarity:"legend", gems:18,    desc:"A royal tip for perfect clears." },
  { id:"arrow-aurora",   cat:"arrows", name:"Aurora Tip",     rarity:"epic",   coins:1200, desc:"Painted with northern fire." },
  { id:"arrow-photon",   cat:"arrows", name:"Photon",         rarity:"rare",   coins:550,  desc:"A beam of pure light energy." },
  { id:"arrow-rose",     cat:"arrows", name:"Rose Quartz",    rarity:"epic",   coins:800,  desc:"Soft pink crystal, razor-sharp aim." },
  { id:"arrow-void",     cat:"arrows", name:"Void Fragment",  rarity:"legend", gems:12,    desc:"Carved from the space between stars." },

  /* ──── 10 Board Skins ──── */
  { id:"board-midnight", cat:"boards", name:"Midnight Grid",   rarity:"common",        desc:"Deep navy puzzle slate." },
  { id:"board-marble",   cat:"boards", name:"Moon Marble",     rarity:"rare",    coins:500,  desc:"Polished stone with silver veins." },
  { id:"board-circuit",  cat:"boards", name:"Circuit Board",   rarity:"rare",    coins:750,  desc:"Logic etched in cyan traces." },
  { id:"board-frost",    cat:"boards", name:"Frost Plate",     rarity:"epic",    coins:900,  desc:"A sheet of living ice." },
  { id:"board-ember",    cat:"boards", name:"Ember Plate",     rarity:"epic",    gems:10,    desc:"Warm coals under glass." },
  { id:"board-glass",    cat:"boards", name:"Glass Prism",     rarity:"rare",    coins:600,  desc:"Refracting every puzzle ray." },
  { id:"board-forest",   cat:"boards", name:"Forest Floor",    rarity:"rare",    coins:550,  desc:"Moss and ancient bark." },
  { id:"board-sandstone",cat:"boards", name:"Sandstone",       rarity:"common",            desc:"Sun-baked desert tiles." },
  { id:"board-obsidian", cat:"boards", name:"Obsidian",        rarity:"epic",    coins:1000, desc:"Volcanic glass, razor edge." },
  { id:"board-astral",   cat:"boards", name:"Astral Canvas",   rarity:"legend",  gems:15,    desc:"Starlight woven into a grid." },

  /* ──── 10 Scene / Background Skins ──── */
  { id:"bg-void",    cat:"backgrounds", name:"Void Navy",      rarity:"common",       desc:"The classic Arrow Logic night." },
  { id:"bg-aurora",  cat:"backgrounds", name:"Aurora Veil",    rarity:"rare",   coins:600,  desc:"Green-violet curtains of light." },
  { id:"bg-nebula",  cat:"backgrounds", name:"Nebula Drift",   rarity:"epic",   coins:850,  desc:"A slow-blooming star nursery." },
  { id:"bg-ember",   cat:"backgrounds", name:"Ember Dusk",     rarity:"rare",   coins:700,  desc:"Horizon fire over dark stone." },
  { id:"bg-ocean",   cat:"backgrounds", name:"Abyss Bloom",    rarity:"legend", gems:12,    desc:"Bioluminescent deep." },
  { id:"bg-glacier", cat:"backgrounds", name:"Glacier Peak",   rarity:"rare",   coins:650,  desc:"Blue ice and wind-carved stone." },
  { id:"bg-sunset",  cat:"backgrounds", name:"Sunset Mesa",    rarity:"rare",   coins:500,  desc:"Red cliffs and golden hour." },
  { id:"bg-cyber",   cat:"backgrounds", name:"Cyber City",     rarity:"epic",   coins:900,  desc:"Neon skyline, rain-slick streets." },
  { id:"bg-mystic",  cat:"backgrounds", name:"Mystic Forest",  rarity:"epic",   coins:800,  desc:"Ancient trees, silver fog." },
  { id:"bg-cosmic",  cat:"backgrounds", name:"Cosmic Rift",    rarity:"legend", gems:15,    desc:"Where dimensions fold inward." },

  /* ──── 10 Effect Skins ──── */
  { id:"fx-none",     cat:"effects", name:"Clean Launch",     rarity:"common",      desc:"Crisp, unadorned exits." },
  { id:"fx-sparkle",  cat:"effects", name:"Sparkle Burst",    rarity:"rare",   coins:400,  desc:"Tiny stars on every clear." },
  { id:"fx-trail",    cat:"effects", name:"Comet Trail",      rarity:"epic",   coins:800,  desc:"A ribbon of light follows the shot." },
  { id:"fx-shock",    cat:"effects", name:"Shockwave",        rarity:"legend", gems:9,     desc:"A soft pulse when the board clears." },
  { id:"fx-feather",  cat:"effects", name:"Feather Float",    rarity:"rare",   coins:350,  desc:"Gentle drifts like falling petals." },
  { id:"fx-bubble",   cat:"effects", name:"Bubble Pop",       rarity:"rare",   coins:450,  desc:"Translucent orbs on each launch." },
  { id:"fx-ember-fx", cat:"effects", name:"Ember Sparks",     rarity:"epic",   coins:700,  desc:"Hot cinders trail behind each arrow." },
  { id:"fx-frost-fx", cat:"effects", name:"Frost Shatter",    rarity:"epic",   coins:750,  desc:"Ice crystals burst on clear." },
  { id:"fx-matrix",   cat:"effects", name:"Matrix Rain",      rarity:"legend", gems:10,    desc:"Falling green code on every shot." },
  { id:"fx-aurora-fx",cat:"effects", name:"Aurora Sweep",     rarity:"legend", gems:14,    desc:"A wave of northern light clears." },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id:"first",     name:"First Step",      desc:"Complete your first puzzle",         icon:"flag",   target:1,   coins:50,   xp:20 },
  { id:"ten",       name:"Warming Up",      desc:"Complete 10 campaign levels",        icon:"zap",    target:10,  coins:80,   xp:40 },
  { id:"fifty",     name:"Pathfinder",      desc:"Complete 50 campaign levels",        icon:"map",    target:50,  coins:250,  xp:120 },
  { id:"hundred",   name:"Century",         desc:"Complete 100 campaign levels",       icon:"crown",  target:100, coins:500,  gems:5, xp:200 },
  { id:"twofifty",  name:"Cartographer",    desc:"Complete 250 campaign levels",       icon:"globe",  target:250, coins:900,  gems:10,xp:350 },
  { id:"perfects",  name:"Perfect Thinker", desc:"Earn 25 three-star clears",          icon:"star",   target:25,  coins:300,  xp:150 },
  { id:"stars100",  name:"Star Collector",  desc:"Collect 100 stars",                  icon:"spark",  target:100, coins:220,  xp:100 },
  { id:"stars300",  name:"Constellation",   desc:"Collect 300 stars",                  icon:"spark",  target:300, coins:600,  gems:4, xp:220 },
  { id:"clean",     name:"No Mistakes",     desc:"Clear 15 levels with zero mistakes", icon:"shield", target:15,  coins:280,  xp:140 },
  { id:"daily3",    name:"Daily Devotee",   desc:"Win 3 Daily Challenges",             icon:"sun",    target:3,   coins:150,  xp:80 },
  { id:"daily7",    name:"Week Walker",     desc:"Reach a 7-day gift streak",          icon:"fire",   target:7,   coins:300,  gems:3, xp:160 },
  { id:"rush500",   name:"Rush Rookie",     desc:"Score 500 in Rush",                  icon:"bolt",   target:500, coins:180,  xp:90 },
  { id:"rush1500",  name:"Speed Solver",    desc:"Score 1500 in Rush",                 icon:"bolt",   target:1500,coins:400,  gems:3, xp:180 },
  { id:"endless8",  name:"Endless Pulse",   desc:"Clear 8 puzzles in Endless",         icon:"inf",    target:8,   coins:220,  xp:110 },
  { id:"hard5",     name:"Hardcore Hero",   desc:"Clear 5 Hardcore puzzles in a run",  icon:"skull",  target:5,   coins:350,  gems:4, xp:200 },
  { id:"skins4",    name:"Stylist",         desc:"Own 4 cosmetics",                    icon:"brush",  target:4,   coins:120,  xp:60 },
  { id:"world1",    name:"Meadow Cleared",  desc:"Complete World 1",                   icon:"flag",   target:1,   coins:200,  gems:2, xp:100 },
  { id:"launches",  name:"Master of Arrows",desc:"Launch 500 arrows",                  icon:"arrow",  target:500, coins:260,  xp:130 },
];

export const MILESTONES = [
  { id:"m10",  need:10,  coins:80,  gems:0, hints:1, title:"10 Levels" },
  { id:"m25",  need:25,  coins:150, gems:1, hints:1, title:"25 Levels" },
  { id:"m50",  need:50,  coins:280, gems:2, hints:2, title:"50 Levels" },
  { id:"m100", need:100, coins:500, gems:4, hints:3, title:"100 Levels" },
  { id:"m250", need:250, coins:900, gems:8, hints:4, title:"250 Levels" },
  { id:"m400", need:400, coins:1400,gems:12,hints:5, title:"400 Levels" },
];

export const DAILY_GIFTS = [
  { day:1, coins:60,  gems:0, hints:0 },
  { day:2, coins:80,  gems:0, hints:0 },
  { day:3, coins:40,  gems:0, hints:1 },
  { day:4, coins:120, gems:0, hints:0 },
  { day:5, coins:50,  gems:4, hints:0 },
  { day:6, coins:160, gems:0, hints:1 },
  { day:7, coins:220, gems:8, hints:2 },
];

export const DIFF_LABEL = ["","Tutorial","Easy","Normal","Hard","Expert","Master","Extreme"];

export const DEFAULT_OWNED = ["arrow-classic","board-midnight","bg-void","fx-none"];
