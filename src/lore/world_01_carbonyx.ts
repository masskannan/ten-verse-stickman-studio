// THE 10-VERSE — WORLD #1: CARBONYX (DIMENSION 01)
// Master World-Building Bible & Production Blueprint (Complete Structured Data)

export const CARBONYX_PALETTE = {
  skyZenithMist: { hex: '#F4F5F7', role: 'Blinding white-dwarf upper atmosphere; maximum silhouette readability.' },
  skyMidAtmosphere: { hex: '#D8DCE2', role: 'Soft silver-slate gradient band where Soot-Squalls drift diagonally.' },
  skyHorizonCarbonHaze: { hex: '#9AA1AC', role: 'Dense floating graphite fog near the crater floor.' },
  buildingsPrimaryCharcoal: { hex: '#1C1E22', role: 'Main brutalist monoliths and cantilevered Slate-Cubes.' },
  buildingsMidSlateFacades: { hex: '#32363E', role: 'Secondary architectural depth, bridges, and aqueduct ribs.' },
  rimLightAndChalkTrails: { hex: '#E5E8EC', role: 'Crisp 2px rim-light facing the sun; fading motion trails.' },
  groundBasaltCarbonFloor: { hex: '#111315', role: 'Deep crater floor, heavy core shadows, and hero outline strokes.' },
  roadsTensionRibbons: { hex: '#262930', role: 'Polished magnetic slate strips suspended by steel-silver cables.' },
  techCoreKineticWhite: { hex: '#FFFFFF', role: 'Pure kinetic resonance cores, Friction-Lanterns, and hero eye flares.' },
  techRimElectrostaticIce: { hex: '#7CF3FF', role: 'Strictly reserved for active energy arcs, Air-Glyphs, and Friction-Ignite overdrive.' },
  void00CorruptionPitchBlack: { hex: '#000000', role: 'Absolute light-eating void; flatter and darker than #111315.' },
  void00FractureGlitchCrimson: { hex: '#FF003C', role: 'Violent dimensional tear edges — the ONLY warm color ever seen in World #1.' },
} as const;

export const CARBONYX_COSMOLOGY = {
  dimensionId: 'DIM-01',
  dimensionName: 'Carbonyx',
  subtitle: 'The Carbon Lattice',
  star: {
    name: 'Alba-Zero',
    type: 'Hyper-dense dying White Dwarf Star',
    spectrumRule: 'Radiates pure blinding white-spectrum light with zero warm red/yellow wavelengths; biological colour never evolved. Everything from mountain ranges to skin is compressed crystalline carbon, graphite silk, and metallic slate.',
  },
  gravityG: 0.85,
  gravityRule: 'Slightly lighter than Earth, allowing snappy, acrobatic parkour arcs across balconies and moving skimmers without feeling floaty.',
  weather: {
    name: 'Soot-Squalls',
    rule: 'No water rain; high-altitude winds sweep diagonal curtains of microscopic silver-black graphite dust. Dust clings to slipstreams for 0.3 seconds, creating authentic charcoal smear-frames built into universe physics.',
    smearFrameDurationSec: 0.3,
  },
  lightingRule: {
    style: 'Extreme Chiaroscuro',
    coreColors: ['#111315', '#1C1E22'],
    rimLightWidthPx: 2,
    rimLightColor: '#F4F5F7',
  },
} as const;

export const KINE_GLYPH_SYSTEM = {
  name: 'KINE-GLYPH',
  physiology: 'Citizens have no mouths and no vocal cords due to supersonic Soot-Squalls and planetary resonance hum.',
  layers: [
    {
      id: 1,
      name: 'Ocular Geometry (Eye-Morphing)',
      physics: 'Stark white (#FFFFFF) angular eyes expand, slant, curve, or flash to broadcast raw emotion instantaneously.',
      examples: {
        curvedCrescents: 'Warm smile / laughter',
        sharpSlits: 'Focus / anger',
        flickeringTwinSparks: 'Mischief / excitement',
        hollowRings: 'Pure terror',
      },
    },
    {
      id: 2,
      name: 'Kinetic Air-Glyphs (Snap-Symbols)',
      physics: 'Snapping fingers or flicking a palm magnetises graphite mist into glowing #7CF3FF geometric symbols hovering for 0.8 seconds before dissolving.',
      hoverDurationSec: 0.8,
      color: '#7CF3FF',
      symbols: {
        spiral: 'Wait / Think.',
        sharpTriangle: 'Danger!',
        interlockingRings: 'Family / Promise.',
        doubleSlash: 'Stop / No.',
        upwardArrow: 'Follow me.',
      },
    },
    {
      id: 3,
      name: 'Percussive Tap-Code (Rhythm & Touch)',
      physics: 'Crisp acoustic clicks made by tapping slate floors with heels, knocking knuckles, or clinking Resonance Wrist-Rings together.',
      examples: {
        motherForeheadTap: "Two-Finger Forehead Tap: Calm down, I'm right here.",
        fatherChestThud: "Fist-to-Chest Thud: I'm proud of you.",
        doubleHeelClick: 'Ready!',
      },
    },
    {
      id: 4,
      name: 'Electrostatic Cloth Telegraphy',
      physics: 'Carbon-silk scarves and Draft-Cloaks react directly to the wearer bio-static charge.',
      states: {
        spikyAndBristling: 'Fury or battle-readiness',
        droopingFlat: 'Sadness or embarrassment',
        scarfTipTouch: 'Greeting or affection between friends/family',
      },
    },
    {
      id: 5,
      name: 'Echo-Puck Shadow-Puppets',
      physics: 'Hexagonal silver Echo-Puck tossed into air projects a miniature, live-moving 2D 10cm charcoal silhouette of the caller acting out their message in real time.',
      example: 'Younger Brother tosses a puck; a tiny 10cm silhouette of Mother appears pointing sternly at a clock glyph and tapping her foot.',
    },
  ],
} as const;

export const CARBONYX_TECH = {
  powerSource: 'Piezoelectric Carbon, Acoustic Resonance, and Magnetic Levitation (zero fossil fuels, zero rubber tires, zero smartphones, zero tangled cables).',
  systems: [
    {
      earthEquivalent: 'Smartphones & Screens',
      name: 'Air-Ink Neural HUDs',
      spec: 'Wrist flick magnetises floating graphite dust into a weightless 3D #7CF3FF wireframe interface in front of eyes; zero hardware screens.',
    },
    {
      earthEquivalent: 'Cars, Traffic & Trains',
      name: 'Friction-Skimmers & Needle-Pods',
      spec: 'Blade-shaped mag-lev boards and supersonic capsules gliding silently at 400+ km/h along suspended Tension-Ribbons, leaving #F4F5F7 chalk-trails that fade in 2 seconds.',
    },
    {
      earthEquivalent: 'Cranes, Concrete & 3D Printers',
      name: 'Acoustic-Forge Tuning-Staves',
      spec: 'Teams drop raw basalt-carbon blocks and strike giant metallic Tuning-Staves; circular shockwaves snap rock at the atomic level into finished skyscrapers in minutes.',
    },
    {
      earthEquivalent: 'Power Plants & Solar Grids',
      name: 'The Alba-Core Piezo-Grid',
      spec: 'Hovering 2km Nib-Spire harvests static electricity from Soot-Squalls and Alba-Zero radiation, beaming wireless kinetic power to rooftop Dust-Vanes.',
    },
    {
      earthEquivalent: 'Hospitals & Surgery',
      name: 'Soot-Suture Resonance Chambers',
      spec: 'Glass acoustic pods where precision high-frequency graphite waves re-sketch fractured limbs and torn silhouettes back to 100% integrity.',
    },
    {
      earthEquivalent: 'Cloud Servers & Hard Drives',
      name: 'Obsidian Memory-Slates',
      spec: 'Petabytes of visual history and blueprints laser-etched into spinning diamond-carbon discs, playing back as room-scale moving charcoal panoramas.',
    },
    {
      earthEquivalent: 'Cash, Cards & UPI',
      name: 'Kinetic Wrist-Rings',
      spec: 'Sleek silver band; two people tap wrists together, transferring kinetic credit with a tiny #7CF3FF spark and musical chime.',
    },
  ],
} as const;

export const KOHL_SPIRE_CITY = {
  name: 'Kohl-Spire',
  title: 'The Vertical Forge',
  geography: 'Built inside a colossal, terraced diamond-slate crater engineered to slice cleanly through Soot-Squalls.',
  districts: [
    { name: 'The Crown (Upper Ring)', desc: 'High-altitude research spires and central magnetic anchor zone around the Nib-Spire.' },
    { name: 'The Ribbon Web (Mid-Tier)', desc: 'Intricate 3D highway network of jet-black Tension-Ribbons (#111315) anchored by taut silver cables (#9AA1AC) with streaking Friction-Skimmers.' },
    { name: 'The Cantilever Cliffs (Residential)', desc: 'Thousands of interlocking, minimalist Slate-Cube family homes jutting from crater walls, crowned with spinning Dust-Vanes.' },
    { name: 'The Deep Forge (Crater Floor)', desc: 'Massive acoustic foundries where Master Forgers like #05 Father shape raw carbon-basalt into city infrastructure.' },
  ],
  landmarks: [
    { name: 'The Nib-Spire (Central Citadel)', spec: '2km inverted charcoal obelisk tapering to a needle point hovering 10m above a magnetic crater bridged by #7CF3FF lightning arcs.' },
    { name: 'The Great Charcoal Aqueducts', spec: 'Three concentric, razor-thin semicircular arches pumping glowing liquid mercury-carbon coolant to the core.' },
    { name: 'The Sundial Plaza', spec: 'Massive circular obsidian square inlaid with crisp #F4F5F7 rings where the Nib-Spire shadow sweeps as a colossal clock hand.' },
    { name: 'The Resonance Amphitheatre', spec: 'Open-air tiered stadium with towering crystal tuning-pillars for Shadow-Symphony Concerts.' },
    { name: 'The Wind-Harp Bridges', spec: 'Giant suspension spans whose vertical cables vibrate during Soot-Squalls with a haunting cello-like hum.' },
  ],
} as const;

export const CARBONYX_CULTURE = {
  homes: {
    name: 'Slate-Cubes',
    exterior: 'Sharp geometric carbon modules cantilevered over drops.',
    interior: 'Warm minimalism lit by Friction-Lanterns (glass cylinders with vibrating graphite rods emitting #F4F5F7 glow) and origami-folded ultra-light carbon furniture.',
  },
  cuisine: [
    { name: 'Quartz-Broth', desc: 'Steaming, luminous white mineral soup served in heavy matte-black basalt bowls.' },
    { name: 'Char-Crisps', desc: 'Paper-thin, crunchy black-and-white geometric wafers snapped in half before eating.' },
    { name: 'Spark-Tea', desc: 'Carbonated silver liquid that fizzes with tiny harmless static pops.' },
  ],
  education: {
    name: 'The Sketch-Academies',
    desc: 'Circular sand-graphite arenas where children learn geometry, physics, and Kine-Glyph fluency by orchestrating floating dust-patterns with rhythmic hand movements.',
  },
  sportsAndEntertainment: [
    { name: 'Apex-Skimming', desc: 'Aerial parkour races grinding vertical Tension-Ribbons, pulling mid-air flips, and triggering Friction-Sparks.' },
    { name: 'Shadow-Symphonies', desc: 'Master conductors strike colossal crystal monoliths, turning acoustic shockwaves into towering dancing charcoal-light giants in the night sky.' },
  ],
} as const;

export const CARBONYX_CAST = {
  generalCitizens: 'Razor-sharp monochrome stickmen with cross-hatched charcoal shading along torsos/limbs, wearing flowing angular Draft-Cloaks or Scarf-Ribbons.',
  hero05: {
    id: 'HERO_05',
    codename: '#05 PENCIL STYLE',
    silhouette: 'Lean, athletic, jagged charcoal outer-stroke that thickens with adrenaline; tattered sharp-tailed Carbon-Silk Scarf snapping like a whip.',
    personality: 'Fiercely loyal, hot-headed perfectionist, protective older brother.',
  },
  family: [
    {
      role: 'Father (The Master Forger)',
      visual: 'Broad-shouldered, cracked-slate forge apron, pushed-up welding visor, heavy Resonance Hammer.',
      signatureGesture: 'Firm fist-to-chest thud followed by a single sharp nod of pride.',
    },
    {
      role: 'Mother (The Weaver)',
      visual: 'Tall, graceful silhouette with a long white carbon-silk shawl trailing like calligraphy ink; maintains Dust-Vane power relays.',
      signatureGesture: 'Tapping #05 forehead gently with two fingers to cool his temper.',
    },
    {
      role: 'Younger Brother (The Tinkerer)',
      visual: 'Energetic, oversized circular goggles glinting bright white; builds custom mini-Friction-Skimmers.',
      signatureGesture: 'Flashing twin-spark eyes and mimicking #05 three-point hero landing (usually tripping right after).',
    },
    {
      role: 'Younger Sister (The Spark)',
      visual: 'Smallest silhouette with two fluttering ribbon hair-ties; carries a glowing mini Friction-Lantern everywhere.',
      signatureGesture: 'Hugging #05 leg and tapping his knee twice to be lifted onto his shoulders.',
    },
  ],
} as const;

export const CARBONYX_TRAGEDY = {
  eventTitle: 'The Day The Sky Un-Drew',
  invader: {
    name: 'VOID-00',
    visual: 'Colossal, featureless #000000 entity ringed with violent #FF003C glitch-fractures.',
  },
  catastrophe: [
    'VOID-00 tore open the #F4F5F7 sky above the Nib-Spire and released the White-Out Wave (anti-matter erasure pulse).',
    'The Nib-Spire magnetic field collapsed, sending the 2km obelisk crashing in slow motion.',
    'Buildings un-drew, dissolving into silent upward-drifting geometric ash.',
    'Citizens and #05 Father, Mother, Brother, and Sister were locked into Stasis-Silhouettes: frozen mid-embrace as hollow, trembling white wireframes.',
  ],
  banishment: '#05 triggered maximum Friction-Ignite and blitzed VOID-00 alone; VOID-00 caught his strongest punch in one pitch-black palm and hurled him through a collapsing Multiverse Rift.',
} as const;

export const HERO_05_COMBAT = {
  fightingStyle: 'Hyper-Kinetic Sketch-Fu (explosive close-quarters martial arts fused with 0.85G parkour; every strike leaves jagged #111315 charcoal smear-lines suspended for 0.3s).',
  signaturePower: {
    name: 'Friction-Ignite (Electro-Graphite Overdrive)',
    visual: '#FFFFFF core + #7CF3FF lightning arcs; body outline doubles in rough charcoal thickness.',
    ability: 'Multiplies speed and solidifies #05 own 0.3s smear-lines into temporary mid-air stepping platforms, shields, or razor-sharp throwing shards.',
  },
  humanFlaw: {
    name: 'Perfectionist Zero-Chill',
    desc: 'Obsessive about clean lines and dramatic entrances; crooked picture frames, messy tables, or his scarf snagging on a doorknob ruin his cool and make his scarf bristle in comical fury.',
  },
} as const;

export const WORLD_01_CARBONYX = {
  palette: CARBONYX_PALETTE,
  cosmology: CARBONYX_COSMOLOGY,
  communication: KINE_GLYPH_SYSTEM,
  tech: CARBONYX_TECH,
  city: KOHL_SPIRE_CITY,
  culture: CARBONYX_CULTURE,
  cast: CARBONYX_CAST,
  tragedy: CARBONYX_TRAGEDY,
  combat: HERO_05_COMBAT,
} as const;
