
const PLANT_TIERS = {
    common: [
        { id: 'pothos',    name: 'Pothos',       emoji: '🌿' },
        { id: 'snake',     name: 'Snake Plant',  emoji: '🌿' },
        { id: 'spider',    name: 'Spider Plant', emoji: '🌿' },
        { id: 'basil',     name: 'Basil',        emoji: '🌿' },
        { id: 'mint',      name: 'Mint',         emoji: '🌿' },
        { id: 'aloe',      name: 'Aloe Vera',    emoji: '🌿' },
        { id: 'zz',        name: 'ZZ Plant',     emoji: '🌿' },
        { id: 'peacelily', name: 'Peace Lily',   emoji: '🌿' }
    ],
    uncommon: [
        { id: 'monstera',  name: 'Monstera',     emoji: '🪴' },
        { id: 'fern',      name: 'Boston Fern',  emoji: '🪴' },
        { id: 'jade',      name: 'Jade Plant',   emoji: '🪴' },
        { id: 'calathea',  name: 'Calathea',     emoji: '🪴' },
        { id: 'rubber',    name: 'Rubber Plant', emoji: '🪴' },
        { id: 'pearls',    name: 'String of Pearls', emoji: '🪴' },
        { id: 'peperomia', name: 'Peperomia',    emoji: '🪴' }
    ],
    rare: [
        { id: 'orchid',    name: 'Orchid',       emoji: '🌸' },
        { id: 'bonsai',    name: 'Bonsai',       emoji: '🌸' },
        { id: 'flytrap',   name: 'Venus Flytrap', emoji: '🌸' },
        { id: 'hearts',    name: 'String of Hearts', emoji: '🌸' },
        { id: 'pitcher',   name: 'Pitcher Plant', emoji: '🌸' },
        { id: 'airplant',  name: 'Air Plant',    emoji: '🌸' },
        { id: 'lithops',   name: 'Living Stone', emoji: '🌸' }
    ],
    legendary: [
        { id: 'cherry',    name: 'Cherry Blossom', emoji: '🌺' },
        { id: 'sequoia',   name: 'Giant Sequoia',  emoji: '🌳' },
        { id: 'cereus',    name: 'Night-Blooming Cereus', emoji: '🌺' },
        { id: 'bluelotus', name: 'Blue Lotus',     emoji: '🌺' },
        { id: 'corpse',    name: 'Corpse Flower',  emoji: '🌺' },
        { id: 'wollemi',   name: 'Wollemi Pine',   emoji: '🌳' }
    ]
};

const ODDS = {
    25:  { common: 75, uncommon: 20, rare: 4.5, legendary: 0.5 },
    45:  { common: 60, uncommon: 28, rare: 10,  legendary: 2 },
    60:  { common: 50, uncommon: 30, rare: 16,  legendary: 4 },
    90:  { common: 38, uncommon: 30, rare: 24,  legendary: 8 },
    120: { common: 30, uncommon: 28, rare: 28,  legendary: 14 }
};

function oddsFor(minutes) {
    const tiers = [25, 45, 60, 90, 120];
    let chosen = 25;
    for (const t of tiers) {
        if (minutes >= t) chosen = t;
    }
    return ODDS[chosen];
}

function pickTier(minutes) {
    const odds = oddsFor(minutes);
    const roll = Math.random() * 100;

    if (roll < odds.legendary) return 'legendary';
    if (roll < odds.legendary + odds.rare) return 'rare';
    if (roll < odds.legendary + odds.rare + odds.uncommon) return 'uncommon';
    return 'common';
}

function pickPlant(tier) {
    const pool = PLANT_TIERS[tier];
    return pool[Math.floor(Math.random() * pool.length)];
} 

// ---- storage helpers ----

function getPlants() {
    return JSON.parse(localStorage.getItem('tuliaPlants') || '[]');
}

function savePlants(plants) {
    localStorage.setItem('tuliaPlants', JSON.stringify(plants));
}

// ---- the reward ----

function awardPlant(minutes) {
    const tier = pickTier(minutes);
    const species = pickPlant(tier);

    const plants = getPlants();

    // duplicate? give seeds instead
    const owned = plants.some(p => p.speciesId === species.id);

    if (owned) {
        const seeds = { common: 10, uncommon: 25, rare: 60, legendary: 150 }[tier];
        const current = Number(localStorage.getItem('tuliaSeeds') || 0);
        localStorage.setItem('tuliaSeeds', current + seeds);
        return { type: 'seeds', amount: seeds, tier: tier };
    }

    const plant = {
        id: Date.now(),
        speciesId: species.id,
        name: species.name,
        emoji: species.emoji,
        tier: tier,
        stage: 1,              // 1 seedling, 2 young, 3 mature
        sessionsSince: 0,
        wonAt: new Date().toISOString()
    };

    plants.push(plant);
    savePlants(plants);

    return { type: 'plant', plant: plant, tier: tier };
}
