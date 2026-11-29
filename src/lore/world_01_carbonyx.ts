// THE 10-VERSE — WORLD #1: CARBONYX (DIMENSION 01)
// Master World-Building Bible & Production Blueprint — 100% Complete Verbatim + Remotion Structured Data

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
    type: 'Hyper-dense, dying White Dwarf Star',
    spectrumRule:
      'Radiates pure, blinding white-spectrum light with zero warm red/yellow wavelengths; biological colour never evolved on this planet. Everything from the mountain ranges to the skin of its people is composed of compressed crystalline carbon, graphite silk, and metallic slate.',
  },
  gravityG: 0.85,
  gravityRule:
    'Slightly lighter than Earth, allowing citizens to move with snappy, acrobatic elegance—leaping across balconies, vaulting onto moving skimmers, and executing razor-sharp parkour arcs without feeling floaty.',
  weather: {
    name: 'Soot-Squalls',
    rule:
      'Carbonyx has no water rain. Instead, high-altitude winds sweep diagonal curtains of microscopic silver-black graphite dust across the skyline. When anyone runs or fights during a Soot-Squall, the dust naturally clings to their slipstream for 0.3 seconds, creating authentic charcoal smear-frames built directly into the physics of the universe.',
    smearFrameDurationSec: 0.3,
  },
  lightingRule: {
    style: 'Extreme Chiaroscuro',
    description:
      'Every character and building is lit by stark directional backlight. Core forms are #111315 or #1C1E22, sliced by a razor-thin 2px #F4F5F7 rim-light.',
    coreColors: ['#111315', '#1C1E22'],
    rimLightWidthPx: 2,
    rimLightColor: '#F4F5F7',
  },
} as const;

export const KINE_GLYPH_SYSTEM = {
  name: 'KINE-GLYPH',
  physiology:
    'Citizens of Carbonyx have no mouths and no vocal cords. Over millennia, the supersonic howl of Soot-Squalls and the loud hum of planetary resonance made spoken air-vibrations useless. Instead, they evolved KINE-GLYPH—a hyper-expressive, 5-layer silent language that is faster, clearer, and more emotionally cinematic than human speech.',
  layers: [
    {
      id: 1,
      name: 'Ocular Geometry (Eye-Morphing)',
      physics:
        'Stark white (#FFFFFF) angular eyes expand, slant, curve, or flash to broadcast raw emotion instantaneously.',
      reactions: {
        curvedCrescents: 'Warm smile / laughter.',
        sharpSlits: 'Focus / anger.',
        flickeringTwinSparks: 'Mischief / excitement.',
        hollowRings: 'Pure terror.',
      },
    },
    {
      id: 2,
      name: 'Kinetic Air-Glyphs (Snap-Symbols)',
      physics:
        'Citizens snap their fingers or flick a palm through the ambient graphite mist, magnetising dust into glowing #7CF3FF geometric symbols that hover for 0.8 seconds before dissolving.',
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
      physics:
        'Crisp acoustic clicks made by tapping slate floors with heels, knocking knuckles, or clinking Resonance Wrist-Rings together.',
      examples: {
        motherForeheadTap: "Mother's Two-Finger Forehead Tap: \"Calm down, I'm right here.\"",
        fatherChestThud: "Father's Fist-to-Chest Thud: \"I'm proud of you.\"",
        doubleHeelClick: 'Double Heel-Click: "Ready!"',
      },
    },
    {
      id: 4,
      name: 'Electrostatic Cloth Telegraphy',
      physics:
        "Carbon-silk scarves and Draft-Cloaks react directly to the wearer's bio-static charge.",
      reactions: {
        spikyAndBristling: 'Fury or battle-readiness.',
        droopingFlat: 'Sadness or embarrassment.',
        scarfTipTouch: 'Greeting or affection between friends/family.',
      },
    },
    {
      id: 5,
      name: 'Echo-Puck Shadow-Puppets',
      physics:
        'For long-distance "calls", citizens toss a hexagonal silver Echo-Puck into the air. It projects a miniature, live-moving 2D charcoal silhouette of the caller acting out their message in real time.',
      projectionSizeCm: 10,
      example:
        'Younger Brother tosses a puck; a tiny 10cm silhouette of Mother appears in mid-air pointing sternly at a clock glyph and tapping her foot.',
    },
  ],
} as const;

export const CARBONYX_TECH = {
  powerSource:
    'Carbonyx has no fossil fuels, no rubber tires, no smartphones, and no tangled power cables. Their technology runs entirely on Piezoelectric Carbon, Acoustic Resonance, and Magnetic Levitation—making them cleaner, faster, and more advanced than 21st-century human tech.',
  systems: [
    {
      earthEquivalent: 'Smartphones & Screens',
      name: 'Air-Ink Neural HUDs',
      spec:
        'A flick of the wrist magnetises floating graphite dust into a weightless, razor-sharp 3D wireframe interface (#7CF3FF) right in front of the user eyes. Zero hardware screens needed.',
    },
    {
      earthEquivalent: 'Cars, Traffic & Trains',
      name: 'Friction-Skimmers & Needle-Pods',
      spec:
        'Blade-shaped magnetic levitation boards and supersonic capsules that glide silently at 400+ km/h along suspended Tension-Ribbons, leaving crisp #F4F5F7 chalk-trails that fade in 2 seconds.',
      speedKmh: 400,
      trailFadeSec: 2,
    },
    {
      earthEquivalent: 'Cranes, Concrete & 3D Printers',
      name: 'Acoustic-Forge Tuning-Staves',
      spec:
        'Construction teams drop raw basalt-carbon blocks and strike giant metallic Tuning-Staves. Visible circular shockwaves vibrate the rock at the atomic level, snapping it into finished skyscrapers in minutes.',
    },
    {
      earthEquivalent: 'Power Plants & Solar Grids',
      name: 'The Alba-Core Piezo-Grid',
      spec:
        "The hovering 2-kilometre Nib-Spire harvests continuous static electricity from planetary Soot-Squalls and Alba-Zero radiation, beaming wireless kinetic power to every home's rooftop Dust-Vane.",
    },
    {
      earthEquivalent: 'Hospitals & Surgery',
      name: 'Soot-Suture Resonance Chambers',
      spec:
        'No scalpels or stitches. Injured citizens enter glass acoustic pods where precision high-frequency graphite waves "re-sketch" fractured limbs and torn silhouettes back to 100% integrity.',
    },
    {
      earthEquivalent: 'Cloud Servers & Hard Drives',
      name: 'Obsidian Memory-Slates',
      spec:
        'Petabytes of visual history and blueprints are laser-etched at the atomic level into spinning diamond-carbon discs, playing back as room-scale moving charcoal panoramas.',
    },
    {
      earthEquivalent: 'Cash, Cards & UPI',
      name: 'Kinetic Wrist-Rings',
      spec:
        'Every citizen wears a sleek silver band. To buy food or transit, two people tap their wrists together—a tiny #7CF3FF spark jumps across with a musical chime, instantly transferring kinetic credit.',
    },
  ],
} as const;

export const KOHL_SPIRE_CITY = {
  name: 'Kohl-Spire',
  title: 'The Vertical Forge',
  geography:
    'Built inside a colossal, terraced diamond-slate crater, Kohl-Spire is a vertical metropolis engineered to slice cleanly through Soot-Squalls.',
  districts: [
    {
      id: 'DIST_01_CROWN',
      name: 'The Crown (Upper Ring)',
      desc: 'High-altitude research spires and the central magnetic anchor zone around the Nib-Spire.',
    },
    {
      id: 'DIST_02_RIBBON_WEB',
      name: 'The Ribbon Web (Mid-Tier)',
      desc: 'An intricate 3D highway network of jet-black Tension-Ribbons (#111315) anchored by taut silver cables (#9AA1AC), crisscrossed constantly by streaking Friction-Skimmers.',
    },
    {
      id: 'DIST_03_CANTILEVER_CLIFFS',
      name: 'The Cantilever Cliffs (Residential)',
      desc: 'Thousands of interlocking, minimalist Slate-Cube family homes jutting out from the crater walls, each crowned with spinning geometric Dust-Vanes.',
    },
    {
      id: 'DIST_04_DEEP_FORGE',
      name: 'The Deep Forge (Crater Floor)',
      desc: "Massive acoustic foundries where Master Forgers like #05's father shape raw carbon-basalt into city infrastructure.",
    },
  ],
  landmarks: [
    {
      id: 'LM_01_NIB_SPIRE',
      name: 'The Nib-Spire (Central Citadel)',
      spec: 'A 2-kilometre inverted charcoal obelisk tapering to a needle-sharp point hovering 10 meters above a glowing magnetic crater. Pure #7CF3FF lightning arcs constantly bridge the gap.',
    },
    {
      id: 'LM_02_AQUEDUCTS',
      name: 'The Great Charcoal Aqueducts',
      spec: 'Three concentric, razor-thin semicircular arches spanning the city skyline, pumping glowing liquid mercury-carbon coolant to the core.',
    },
    {
      id: 'LM_03_SUNDIAL_PLAZA',
      name: 'The Sundial Plaza',
      spec: "A massive circular obsidian square inlaid with crisp white geometric rings (#F4F5F7) where the Nib-Spire's shadow sweeps across as the city's colossal clock hand.",
    },
    {
      id: 'LM_04_AMPHITHEATRE',
      name: 'The Resonance Amphitheatre',
      spec: 'An open-air tiered stadium with towering crystal tuning-pillars where thousands gather to watch Shadow-Symphony Concerts.',
    },
    {
      id: 'LM_05_WIND_HARP_BRIDGES',
      name: 'The Wind-Harp Bridges',
      spec: 'Giant suspension spans whose vertical cables vibrate during Soot-Squalls, filling the city with a haunting, cinematic cello-like hum.',
    },
  ],
} as const;

export const CARBONYX_CULTURE = {
  homes: {
    name: 'Slate-Cubes',
    exterior: 'Sharp geometric carbon modules cantilevered over breathtaking drops.',
    interior:
      'Warm minimalism lit by Friction-Lanterns (glass cylinders where two graphite rods vibrate gently to emit a cosy #F4F5F7 glow). Furniture is origami-folded from ultra-light carbon sheets.',
  },
  cuisine: [
    { name: 'Quartz-Broth', desc: 'Steaming, luminous white mineral soup served in heavy matte-black basalt bowls.' },
    { name: 'Char-Crisps', desc: 'Paper-thin, crunchy black-and-white geometric wafers snapped in half before eating.' },
    { name: 'Spark-Tea', desc: 'Carbonated silver liquid that fizzes with tiny harmless static pops.' },
  ],
  education: {
    name: 'The Sketch-Academies',
    desc: "Children don't sit at desks writing essays. They stand in circular sand-graphite arenas, learning geometry, physics, and Kine-Glyph fluency by orchestrating floating dust-patterns with rhythmic hand movements.",
  },
  sportsAndEntertainment: [
    {
      name: 'Apex-Skimming',
      desc: 'High-octane aerial parkour races where athletes grind up vertical Tension-Ribbons, pull mid-air flips, and trigger controlled Friction-Sparks to boost speed.',
    },
    {
      name: 'Shadow-Symphonies',
      desc: "Master conductors strike colossal crystal monoliths, turning acoustic shockwaves into towering, dancing charcoal-light giants in the night sky—Carbonyx's equivalent of cinema and concerts combined.",
    },
  ],
} as const;

export const CARBONYX_CAST = {
  generalCitizens:
    'Razor-sharp monochrome stickmen with expressive cross-hatched charcoal shading along their torsos and limbs. Everyone wears flowing, angular Draft-Cloaks or Scarf-Ribbons that make every crowd shot visually dynamic and readable.',
  hero05: {
    id: 'HERO_05',
    codename: '#05 PENCIL STYLE',
    altDocSpelling: '#05 PENCIL STYLLE',
    silhouette:
      'Lean, athletic, jagged charcoal outer-stroke that thickens when his adrenaline spikes. Wears a tattered, sharp-tailed Carbon-Silk Scarf that snaps like a whip behind him.',
    personality: 'Fiercely loyal, hot-headed perfectionist, protective older brother.',
  },
  family: [
    {
      id: 'FAM_FATHER',
      role: 'Father (The Master Forger)',
      visual: 'Broad-shouldered, wears a cracked-slate forge apron and a pushed-up welding visor. Wields a heavy Resonance Hammer.',
      signatureGesture: 'A firm fist-to-chest thud followed by a single sharp nod of pride.',
    },
    {
      id: 'FAM_MOTHER',
      role: 'Mother (The Weaver)',
      visual: "Tall, graceful silhouette with a long white carbon-silk shawl that trails like calligraphy ink. Maintains the district's Dust-Vane power relays.",
      signatureGesture: "Tapping #05's forehead gently with two fingers to cool his temper.",
    },
    {
      id: 'FAM_BROTHER',
      role: 'Younger Brother (The Tinkerer)',
      visual: 'Energetic, wears oversized circular goggles that glint bright white. Builds custom mini-Friction-Skimmers.',
      signatureGesture: "Flashing twin-spark eyes and mimicking #05's three-point hero landing (usually tripping right after).",
    },
    {
      id: 'FAM_SISTER',
      role: 'Younger Sister (The Spark)',
      visual: 'Smallest silhouette with two fluttering ribbon hair-ties. Carries a glowing mini Friction-Lantern everywhere.',
      signatureGesture: "Hugging #05's leg and tapping his knee twice to be lifted onto his shoulders.",
    },
  ],
} as const;

export const CARBONYX_TRAGEDY = {
  eventTitle: 'The Day The Sky Un-Drew',
  invader: {
    name: 'VOID-00',
    visual: 'A colossal, featureless #000000 entity ringed with violent #FF003C glitch-fractures.',
  },
  catastrophe: [
    'VOID-00 tore open the bright #F4F5F7 sky directly above the Nib-Spire and released the White-Out Wave—an anti-matter erasure pulse.',
    "The Nib-Spire's magnetic field collapsed, sending the 2-kilometre obelisk crashing in devastating slow motion.",
    "Buildings didn't explode—they un-drew, dissolving into silent, upward-drifting geometric ash.",
    "Citizens—including #05's Father, Mother, Brother, and Sister—were caught in the wave and locked into Stasis-Silhouettes: frozen mid-embrace, their solid charcoal bodies hollowed out into fragile, trembling white wireframes.",
  ],
  banishment:
    "Consumed by grief and fury, #05 triggered maximum Friction-Ignite and blitzed VOID-00 alone. VOID-00 caught #05's strongest punch effortlessly in one pitch-black palm, shattered his momentum, and hurled him straight through a collapsing Multiverse Rift—slamming the portal shut as #05's outstretched hand watched his frozen family disappear.",
} as const;

export const HERO_05_COMBAT = {
  fightingStyle:
    'Hyper-Kinetic Sketch-Fu: Explosive close-quarters martial arts fused with 0.85G parkour. Every strike leaves jagged #111315 charcoal smear-lines suspended in mid-air for 0.3 seconds.',
  signaturePower: {
    name: 'Friction-Ignite (Electro-Graphite Overdrive)',
    trigger: 'By scraping his heel, snapping his fingers, or clashing at high velocity.',
    visual: '#FFFFFF core + #7CF3FF lightning arcs; body outline doubles in rough charcoal thickness.',
    ability:
      'Multiplies his speed and lets him solidify his own smear-lines into temporary mid-air stepping platforms, shields, or razor-sharp throwing shards.',
  },
  humanFlaw: {
    name: 'Perfectionist Zero-Chill',
    desc: 'Outside combat, #05 is hilariously obsessive about clean lines and dramatic entrances. A crooked picture frame, a messy table, or his scarf snagging on a doorknob mid-flip instantly ruins his cool and makes his scarf bristle in comical fury.',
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
