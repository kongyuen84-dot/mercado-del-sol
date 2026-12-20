/**
 * Mercado del Sol — Shared Architecture Contract
 * Single source of truth for IDs, data shapes, actions, events, and Simulation API.
 * Imported by simulation.js, spanish-curriculum.js, ga-bridge.js, renderer, UI, and audio-fx.
 */

export const GAME_META = Object.freeze({
  id: 'mercado-del-sol',
  title: 'Mercado del Sol',
  subtitle: 'La Plaza Tapas & Café Stall',
  version: '1.0.0',
});

export const PHASES = Object.freeze({
  TITLE: 'title',
  PLAYING: 'playing',
  DAY_COMPLETE: 'day_complete',
  DAY_FAILED: 'day_failed',
  CAMPAIGN_WON: 'campaign_won',
});

export const STATIONS = Object.freeze({
  PANTRY: 'pantry',
  CONDIMENTS: 'condiments',
  PLANCHA: 'plancha',
  COOLER: 'cooler',
  TRAY: 'tray',
  COUNTER: 'counter',
  BELL: 'bell',
});

export const TEMP_STATES = Object.freeze({
  AMBIENT: 'ambient',
  COLD: 'cold',
  HOT: 'hot',
  BURNT: 'burnt',
});

export const SIZES = Object.freeze({
  PEQUENO: 'pequeno',
  REGULAR: 'regular',
  GRANDE: 'grande',
});

export const SERVING_STYLES = Object.freeze({
  PARA_AQUI: 'para_aqui',
  PARA_LLEVAR: 'para_llevar',
});

export const HINT_LEVELS = Object.freeze({
  FULL: 'full',       // Day 1: Spanish + subtle icon hints for item/temp/count
  MEDIUM: 'medium',   // Day 2: Spanish + icon hints for new modifiers/items
  LIGHT: 'light',     // Day 3-4: Spanish + minimal category/temp badge
  MINIMAL: 'minimal', // Day 5 & Endless: Pure Spanish unless ¿Perdón? bell is rung
});

export const INGREDIENT_IDS = Object.freeze([
  'cafe',
  'agua',
  'zumo',
  'churro',
  'pan',
  'tortilla',
  'gazpacho',
  'chorizo',
  'queso',
  'jamon',
]);

export const INGREDIENTS = Object.freeze({
  cafe: Object.freeze({
    id: 'cafe',
    category: 'drink',
    gender: 'm',
    singular: 'café',
    plural: 'cafés',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'coffee',
    defaultTemp: TEMP_STATES.HOT,
    canGrill: true, // can re-warm if chilled
    canChill: true,
    hotAdjectiveM: 'caliente',
    hotAdjectiveF: 'caliente',
    allowedModifiers: Object.freeze(['leche', 'azucar', 'hielo']),
    basePrice: 5,
    cookTimeMs: 2600,
    burnTimeMs: 8500,
    chillTimeMs: 2400,
    color: '#5C3317',
    accentColor: '#D4A373',
    iconKey: 'cafe',
    unlockDay: 1,
  }),
  agua: Object.freeze({
    id: 'agua',
    category: 'drink',
    gender: 'f', // feminine noun taking 'un/el' in singular (el agua fría)
    singular: 'agua',
    plural: 'aguas',
    articleSingular: 'un',
    articlePlural: 'unas',
    english: 'water',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: false,
    canChill: true,
    hotAdjectiveM: 'caliente',
    hotAdjectiveF: 'caliente',
    allowedModifiers: Object.freeze(['hielo']),
    basePrice: 4,
    cookTimeMs: 0,
    burnTimeMs: 0,
    chillTimeMs: 2200,
    color: '#48CAE4',
    accentColor: '#CAF0F8',
    iconKey: 'agua',
    unlockDay: 1,
  }),
  zumo: Object.freeze({
    id: 'zumo',
    category: 'drink',
    gender: 'm',
    singular: 'zumo',
    plural: 'zumos',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'orange juice',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: false,
    canChill: true,
    hotAdjectiveM: 'caliente',
    hotAdjectiveF: 'caliente',
    allowedModifiers: Object.freeze(['hielo', 'azucar']),
    basePrice: 5,
    cookTimeMs: 0,
    burnTimeMs: 0,
    chillTimeMs: 2400,
    color: '#F77F00',
    accentColor: '#FCBF49',
    iconKey: 'zumo',
    unlockDay: 1,
  }),
  churro: Object.freeze({
    id: 'churro',
    category: 'bakery',
    gender: 'm',
    singular: 'churro',
    plural: 'churros',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'churro',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: true,
    canChill: false,
    hotAdjectiveM: 'caliente',
    hotAdjectiveF: 'caliente',
    allowedModifiers: Object.freeze(['azucar']),
    basePrice: 5,
    cookTimeMs: 2800,
    burnTimeMs: 8500,
    chillTimeMs: 0,
    color: '#D98A3C',
    accentColor: '#F4D35E',
    iconKey: 'churro',
    unlockDay: 1,
  }),
  pan: Object.freeze({
    id: 'pan',
    category: 'bakery',
    gender: 'm',
    singular: 'pan',
    plural: 'panes',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'bread / toast',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: true,
    canChill: false,
    hotAdjectiveM: 'tostado',
    hotAdjectiveF: 'tostada',
    allowedModifiers: Object.freeze(['aceite', 'salsa_picante']),
    basePrice: 4,
    cookTimeMs: 2600,
    burnTimeMs: 8000,
    chillTimeMs: 0,
    color: '#C98A4B',
    accentColor: '#F3DFC1',
    iconKey: 'pan',
    unlockDay: 1,
  }),
  tortilla: Object.freeze({
    id: 'tortilla',
    category: 'tapas',
    gender: 'f',
    singular: 'tortilla',
    plural: 'tortillas',
    articleSingular: 'una',
    articlePlural: 'unas',
    english: 'Spanish omelette',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: true,
    canChill: false,
    hotAdjectiveM: 'caliente',
    hotAdjectiveF: 'caliente',
    allowedModifiers: Object.freeze(['cebolla', 'salsa_picante', 'aceite']),
    basePrice: 7,
    cookTimeMs: 3200,
    burnTimeMs: 9000,
    chillTimeMs: 0,
    color: '#E9C46A',
    accentColor: '#F4A261',
    iconKey: 'tortilla',
    unlockDay: 2,
  }),
  gazpacho: Object.freeze({
    id: 'gazpacho',
    category: 'tapas',
    gender: 'm',
    singular: 'gazpacho',
    plural: 'gazpachos',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'chilled tomato soup',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: false,
    canChill: true,
    hotAdjectiveM: 'caliente',
    hotAdjectiveF: 'caliente',
    allowedModifiers: Object.freeze(['aceite', 'cebolla', 'hielo']),
    basePrice: 6,
    cookTimeMs: 0,
    burnTimeMs: 0,
    chillTimeMs: 2600,
    color: '#D62828',
    accentColor: '#F77F00',
    iconKey: 'gazpacho',
    unlockDay: 2,
  }),
  chorizo: Object.freeze({
    id: 'chorizo',
    category: 'tapas',
    gender: 'm',
    singular: 'chorizo',
    plural: 'chorizos',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'spiced sausage',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: true,
    canChill: false,
    hotAdjectiveM: 'asado',
    hotAdjectiveF: 'asada',
    allowedModifiers: Object.freeze(['salsa_picante', 'aceite']),
    basePrice: 8,
    cookTimeMs: 3400,
    burnTimeMs: 9000,
    chillTimeMs: 0,
    color: '#9B2226',
    accentColor: '#E76F51',
    iconKey: 'chorizo',
    unlockDay: 2,
  }),
  queso: Object.freeze({
    id: 'queso',
    category: 'tapas',
    gender: 'm',
    singular: 'queso',
    plural: 'quesos',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'Manchego cheese',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: true,
    canChill: false,
    hotAdjectiveM: 'asado',
    hotAdjectiveF: 'asada',
    allowedModifiers: Object.freeze(['aceite']),
    basePrice: 7,
    cookTimeMs: 2800,
    burnTimeMs: 8200,
    chillTimeMs: 0,
    color: '#F4D35E',
    accentColor: '#FAF0CA',
    iconKey: 'queso',
    unlockDay: 3,
  }),
  jamon: Object.freeze({
    id: 'jamon',
    category: 'tapas',
    gender: 'm',
    singular: 'jamón',
    plural: 'jamones',
    articleSingular: 'un',
    articlePlural: 'unos',
    english: 'cured ham',
    defaultTemp: TEMP_STATES.AMBIENT,
    canGrill: true,
    canChill: false,
    hotAdjectiveM: 'caliente',
    hotAdjectiveF: 'caliente',
    allowedModifiers: Object.freeze(['aceite']),
    basePrice: 9,
    cookTimeMs: 2600,
    burnTimeMs: 8000,
    chillTimeMs: 0,
    color: '#A4161A',
    accentColor: '#E5989B',
    iconKey: 'jamon',
    unlockDay: 3,
  }),
});

export const MODIFIER_IDS = Object.freeze([
  'leche',
  'azucar',
  'hielo',
  'cebolla',
  'salsa_picante',
  'aceite',
]);

export const MODIFIERS = Object.freeze({
  leche: Object.freeze({
    id: 'leche',
    spanish: 'leche',
    english: 'milk',
    adjectivalEs: null,
    color: '#FFFDF7',
    iconKey: 'leche',
    unlockDay: 1,
  }),
  azucar: Object.freeze({
    id: 'azucar',
    spanish: 'azúcar',
    english: 'sugar',
    adjectivalEs: 'dulce',
    color: '#F8EDEB',
    iconKey: 'azucar',
    unlockDay: 1,
  }),
  hielo: Object.freeze({
    id: 'hielo',
    spanish: 'hielo',
    english: 'ice',
    adjectivalEs: null,
    color: '#ADE8F4',
    iconKey: 'hielo',
    unlockDay: 1,
  }),
  cebolla: Object.freeze({
    id: 'cebolla',
    spanish: 'cebolla',
    english: 'onion',
    adjectivalEs: null,
    color: '#E0C3FC',
    iconKey: 'cebolla',
    unlockDay: 2,
  }),
  salsa_picante: Object.freeze({
    id: 'salsa_picante',
    spanish: 'salsa picante',
    english: 'spicy sauce',
    adjectivalEs: 'picante',
    color: '#E63946',
    iconKey: 'salsa_picante',
    unlockDay: 3,
  }),
  aceite: Object.freeze({
    id: 'aceite',
    spanish: 'aceite',
    english: 'olive oil',
    adjectivalEs: null,
    color: '#B5C92F',
    iconKey: 'aceite',
    unlockDay: 3,
  }),
});

export const UPGRADE_IDS = Object.freeze([
  'faster_plancha',
  'extra_tray',
  'auto_ice',
  'fiesta_guitar',
]);

export const UPGRADES = Object.freeze({
  faster_plancha: Object.freeze({
    id: 'faster_plancha',
    nameEs: 'Plancha Turbo',
    nameEn: 'Faster Plancha',
    descEs: 'Cocina un 40% más rápido y tarda más en quemarse.',
    descEn: 'Grills 40% faster with a longer safe window before burning.',
    cost: 45,
    iconKey: 'faster_plancha',
  }),
  extra_tray: Object.freeze({
    id: 'extra_tray',
    nameEs: 'Bandeja Grande',
    nameEn: 'Extra Tray Slot',
    descEs: 'Aumenta tu bandeja de 3 a 4 huecos para pedidos grandes.',
    descEn: 'Expands your serving tray from 3 to 4 slots.',
    cost: 55,
    iconKey: 'extra_tray',
  }),
  auto_ice: Object.freeze({
    id: 'auto_ice',
    nameEs: 'Nevera Exprés',
    nameEn: 'Auto-Ice Pitcher',
    descEs: 'Enfría bebidas y gazpacho un 60% más rápido.',
    descEn: 'Chills drinks and gazpacho 60% faster at the cooler.',
    cost: 40,
    iconKey: 'auto_ice',
  }),
  fiesta_guitar: Object.freeze({
    id: 'fiesta_guitar',
    nameEs: 'Guitarra de Fiesta',
    nameEn: 'Fiesta Guitar',
    descEs: 'Los clientes esperan +20% más y ¡Fiesta Fever! salta en racha 2.',
    descEn: '+20% customer patience and Fiesta Fever activates at a 2-streak.',
    cost: 65,
    iconKey: 'fiesta_guitar',
  }),
});

export const CUSTOMER_ARCHETYPES = Object.freeze({
  abuela: Object.freeze({
    id: 'abuela',
    name: 'Doña Carmen',
    roleEs: 'Vecina',
    roleEn: 'Local Grandma',
    patienceMult: 1.15,
    tipMult: 1.1,
    vip: false,
    palette: Object.freeze({ skin: '#E6B89C', outfit: '#6D597A', accent: '#E56B6F' }),
  }),
  estudiante: Object.freeze({
    id: 'estudiante',
    name: 'Mateo',
    roleEs: 'Estudiante',
    roleEn: 'Student',
    patienceMult: 0.95,
    tipMult: 1.0,
    vip: false,
    palette: Object.freeze({ skin: '#DDA15E', outfit: '#2A9D8F', accent: '#E9C46A' }),
  }),
  pintora: Object.freeze({
    id: 'pintora',
    name: 'Lucía',
    roleEs: 'Pintora',
    roleEn: 'Plaza Artist',
    patienceMult: 1.05,
    tipMult: 1.2,
    vip: false,
    palette: Object.freeze({ skin: '#F1C6A8', outfit: '#E76F51', accent: '#F4A261' }),
  }),
  musico: Object.freeze({
    id: 'musico',
    name: 'Diego',
    roleEs: 'Guitarrista',
    roleEn: 'Street Guitarist',
    patienceMult: 1.0,
    tipMult: 1.25,
    vip: false,
    palette: Object.freeze({ skin: '#C68B59', outfit: '#264653', accent: '#E9C46A' }),
  }),
  ciclista: Object.freeze({
    id: 'ciclista',
    name: 'Sofía',
    roleEs: 'Ciclista',
    roleEn: 'Morning Cyclist',
    patienceMult: 0.85,
    tipMult: 1.3,
    vip: false,
    palette: Object.freeze({ skin: '#E8B89A', outfit: '#E63946', accent: '#F1FAEE' }),
  }),
  critico: Object.freeze({
    id: 'critico',
    name: 'Don Ramiro',
    roleEs: 'Crítico Gastronómico',
    roleEn: 'VIP Food Critic',
    patienceMult: 0.9,
    tipMult: 2.2,
    vip: true,
    palette: Object.freeze({ skin: '#D4A373', outfit: '#1D3557', accent: '#FFB703' }),
  }),
});

export const CUSTOMER_MOODS = Object.freeze({
  HAPPY: 'happy',
  WAITING: 'waiting',
  IMPATIENT: 'impatient',
  DELIGHTED: 'delighted',
  ANNOYED: 'annoyed',
});

export const DAY_CONFIGS = Object.freeze([
  Object.freeze({
    day: 1,
    phaseId: 'day-1',
    titleEs: 'Día 1: Mañana en la Plaza',
    titleEn: 'Day 1: Morning on the Plaza',
    subtitleEs: 'Bebidas, panadería y cantidades (un, una, dos)',
    targetOrders: 5,
    maxCustomers: 2,
    spawnIntervalMs: 6200,
    basePatienceMs: 52000,
    hintLevel: HINT_LEVELS.FULL,
    unlockedIngredients: Object.freeze(['cafe', 'agua', 'zumo', 'churro', 'pan']),
    unlockedModifiers: Object.freeze(['leche', 'azucar', 'hielo']),
    allowServingStyle: false,
    allowSizes: false,
    vipChance: 0,
  }),
  Object.freeze({
    day: 2,
    phaseId: 'day-2',
    titleEs: 'Día 2: Hora de Tapas',
    titleEn: 'Day 2: Tapas Hour',
    subtitleEs: 'Tapas clásicas + «con» y «sin»',
    targetOrders: 6,
    maxCustomers: 2,
    spawnIntervalMs: 5600,
    basePatienceMs: 48000,
    hintLevel: HINT_LEVELS.MEDIUM,
    unlockedIngredients: Object.freeze(['cafe', 'agua', 'zumo', 'churro', 'pan', 'tortilla', 'gazpacho', 'chorizo']),
    unlockedModifiers: Object.freeze(['leche', 'azucar', 'hielo', 'cebolla']),
    allowServingStyle: false,
    allowSizes: false,
    vipChance: 0,
  }),
  Object.freeze({
    day: 3,
    phaseId: 'day-3',
    titleEs: 'Día 3: Prisa del Mediodía',
    titleEn: 'Day 3: Midday Rush',
    subtitleEs: 'Para aquí / para llevar, tamaños, picante y dulce',
    targetOrders: 7,
    maxCustomers: 3,
    spawnIntervalMs: 5200,
    basePatienceMs: 45000,
    hintLevel: HINT_LEVELS.LIGHT,
    unlockedIngredients: Object.freeze(['cafe', 'agua', 'zumo', 'churro', 'pan', 'tortilla', 'gazpacho', 'chorizo', 'queso', 'jamon']),
    unlockedModifiers: Object.freeze(['leche', 'azucar', 'hielo', 'cebolla', 'salsa_picante', 'aceite']),
    allowServingStyle: true,
    allowSizes: true,
    vipChance: 0.12,
  }),
  Object.freeze({
    day: 4,
    phaseId: 'day-4',
    titleEs: 'Día 4: Visita del Crítico',
    titleEn: 'Day 4: Visit of the Critic',
    subtitleEs: 'Asado, tostado, pedidos dobles y Don Ramiro VIP',
    targetOrders: 8,
    maxCustomers: 3,
    spawnIntervalMs: 4800,
    basePatienceMs: 42000,
    hintLevel: HINT_LEVELS.LIGHT,
    unlockedIngredients: Object.freeze(['cafe', 'agua', 'zumo', 'churro', 'pan', 'tortilla', 'gazpacho', 'chorizo', 'queso', 'jamon']),
    unlockedModifiers: Object.freeze(['leche', 'azucar', 'hielo', 'cebolla', 'salsa_picante', 'aceite']),
    allowServingStyle: true,
    allowSizes: true,
    vipChance: 0.25,
  }),
  Object.freeze({
    day: 5,
    phaseId: 'day-5',
    titleEs: 'Día 5: La Gran Fiesta',
    titleEn: 'Day 5: The Grand Fiesta',
    subtitleEs: '¡Puro español! Usa la campana «¿Perdón?» si lo necesitas',
    targetOrders: 10,
    maxCustomers: 3,
    spawnIntervalMs: 4400,
    basePatienceMs: 40000,
    hintLevel: HINT_LEVELS.MINIMAL,
    unlockedIngredients: Object.freeze(['cafe', 'agua', 'zumo', 'churro', 'pan', 'tortilla', 'gazpacho', 'chorizo', 'queso', 'jamon']),
    unlockedModifiers: Object.freeze(['leche', 'azucar', 'hielo', 'cebolla', 'salsa_picante', 'aceite']),
    allowServingStyle: true,
    allowSizes: true,
    vipChance: 0.3,
  }),
]);

export const SIM_CONFIG = Object.freeze({
  fixedTickMs: 50,
  gaWaitStepMs: 500,
  planchaSlots: 2,
  coolerSlots: 2,
  baseTrayCapacity: 3,
  upgradedTrayCapacity: 4,
  customerSlots: 3,
  maxReputation: 3,
  baseFeverStreak: 3,
  upgradedFeverStreak: 2,
  feverCoinMultiplier: 1.5,
  perdonFreezeMs: 4500,
  perdonTipPenalty: 0.2,
  wrongOrderPatiencePenaltyRatio: 0.24,
  fasterPlanchaCookMult: 1.4,
  fasterPlanchaBurnBufferMult: 1.25,
  autoIceChillMult: 1.6,
  fiestaGuitarPatienceMult: 1.2,
  fiestaGuitarTipBonus: 0.25,
});

export const MISMATCH_REASONS = Object.freeze({
  EMPTY_TRAY: 'empty_tray',
  BURNT_ITEM: 'burnt_item',
  WRONG_SERVING_STYLE: 'wrong_serving_style',
  WRONG_ITEM: 'wrong_item',
  WRONG_QUANTITY: 'wrong_quantity',
  WRONG_TEMP: 'wrong_temp',
  MISSING_MODIFIER: 'missing_modifier',
  FORBIDDEN_MODIFIER: 'forbidden_modifier',
  WRONG_SIZE: 'wrong_size',
});

export const KNOWLEDGE_RULE_IDS = Object.freeze({
  NOUNS_QUANTITIES: 'K1',
  GENDER_NUMBER: 'K2',
  THERMAL_STATES: 'K3',
  MODIFIERS_CON_SIN: 'K4',
  SERVING_STYLE_SIZE: 'K5',
});

/**
 * Action types accepted by simulation.dispatch(action)
 * Every action is a plain JSON object `{ type, ...payload }`.
 */
export const ACTION_TYPES = Object.freeze({
  START_GAME: 'start_game',               // { type: 'start_game', day?: number }
  ADD_INGREDIENT: 'add_ingredient',       // { type: 'add_ingredient', ingredientId: string }
  SELECT_TRAY_SLOT: 'select_tray_slot',   // { type: 'select_tray_slot', index: number }
  REMOVE_TRAY_ITEM: 'remove_tray_item',   // { type: 'remove_tray_item', index?: number }
  CLEAR_TRAY: 'clear_tray',               // { type: 'clear_tray' }
  TOGGLE_MODIFIER: 'toggle_modifier',     // { type: 'toggle_modifier', modifierId: string }
  SET_SIZE: 'set_size',                   // { type: 'set_size', size: 'pequeno'|'regular'|'grande' }
  SET_SERVING_STYLE: 'set_serving_style', // { type: 'set_serving_style', style: 'para_aqui'|'para_llevar' }
  PLACE_ON_PLANCHA: 'place_on_plancha',   // { type: 'place_on_plancha', trayIndex?: number, slotIndex?: number }
  TAKE_FROM_PLANCHA: 'take_from_plancha', // { type: 'take_from_plancha', slotIndex: number }
  PLACE_IN_COOLER: 'place_in_cooler',     // { type: 'place_in_cooler', trayIndex?: number, slotIndex?: number }
  TAKE_FROM_COOLER: 'take_from_cooler',   // { type: 'take_from_cooler', slotIndex: number }
  SERVE_CUSTOMER: 'serve_customer',       // { type: 'serve_customer', slotIndex: number }
  RING_PERDON: 'ring_perdon',             // { type: 'ring_perdon', slotIndex: number }
  BUY_UPGRADE: 'buy_upgrade',             // { type: 'buy_upgrade', upgradeId: string }
  START_NEXT_DAY: 'start_next_day',       // { type: 'start_next_day' }
  RETRY_DAY: 'retry_day',                 // { type: 'retry_day' }
  START_ENDLESS: 'start_endless',         // { type: 'start_endless' }
  WAIT: 'wait',                           // { type: 'wait', dtMs?: number }
});

/**
 * Structured events emitted in simulation.drainEvents() for audio-fx and renderer VFX.
 * Each event has shape: `{ id: number, type: string, atMs: number, ...payload }`
 */
export const EVENTS = Object.freeze({
  DAY_STARTED: 'day_started',                 // { day, titleEs, isEndless }
  CUSTOMER_ARRIVED: 'customer_arrived',       // { slotIndex, customerId, archetypeId, vip, greetingEs, orderTextEs }
  CUSTOMER_IMPATIENT: 'customer_impatient',   // { slotIndex, customerId }
  CUSTOMER_LEFT_ANGRY: 'customer_left_angry', // { slotIndex, customerId, lineEs, reputationLeft }
  ITEM_ADDED: 'item_added',                   // { ingredientId, trayIndex, temp }
  ITEM_REMOVED: 'item_removed',               // { ingredientId, wasBurnt }
  TRAY_CLEARED: 'tray_cleared',               // { count }
  MODIFIER_TOGGLED: 'modifier_toggled',       // { modifierId, added, ingredientId, trayIndex }
  SIZE_CHANGED: 'size_changed',               // { size, ingredientId, trayIndex }
  SERVING_STYLE_CHANGED: 'serving_style_changed', // { style }
  PLANCHA_PLACED: 'plancha_placed',           // { slotIndex, ingredientId }
  PLANCHA_READY: 'plancha_ready',             // { slotIndex, ingredientId }
  PLANCHA_BURNT: 'plancha_burnt',             // { slotIndex, ingredientId }
  PLANCHA_TAKEN: 'plancha_taken',             // { slotIndex, ingredientId, temp, discarded }
  COOLER_PLACED: 'cooler_placed',             // { slotIndex, ingredientId }
  COOLER_READY: 'cooler_ready',               // { slotIndex, ingredientId }
  COOLER_TAKEN: 'cooler_taken',               // { slotIndex, ingredientId, temp }
  STATION_REJECTED: 'station_rejected',       // { station, reason, messageEs }
  ORDER_SERVED_PERFECT: 'order_served_perfect', // { slotIndex, customerId, coins, tip, streak, fiestaFever, praiseEs, vip }
  ORDER_SERVED_WRONG: 'order_served_wrong',   // { slotIndex, customerId, reason, feedbackEs, feedbackEn }
  PERDON_RUNG: 'perdon_rung',                 // { slotIndex, customerId, clarifiedEs, clues }
  STREAK_UP: 'streak_up',                     // { streak }
  FIESTA_FEVER_START: 'fiesta_fever_start',   // { streak, multiplier }
  FIESTA_FEVER_END: 'fiesta_fever_end',       // {}
  UPGRADE_BOUGHT: 'upgrade_bought',           // { upgradeId, cost, coinsLeft }
  DAY_COMPLETED: 'day_completed',             // { day, coinsEarned, ordersServed, bestStreak, campaignWon }
  DAY_FAILED: 'day_failed',                   // { day, reason }
});

/**
 * Deterministic string ID encoder/decoder for `window.__GA__` and `data-ga-action` DOM bindings.
 */
export function encodeActionId(action) {
  switch (action.type) {
    case ACTION_TYPES.START_GAME: return 'start-game';
    case ACTION_TYPES.ADD_INGREDIENT: return `add-${action.ingredientId}`;
    case ACTION_TYPES.SELECT_TRAY_SLOT: return `select-tray-${action.index}`;
    case ACTION_TYPES.REMOVE_TRAY_ITEM: return action.index != null ? `remove-tray-${action.index}` : 'remove-tray';
    case ACTION_TYPES.CLEAR_TRAY: return 'clear-tray';
    case ACTION_TYPES.TOGGLE_MODIFIER: return `mod-${action.modifierId}`;
    case ACTION_TYPES.SET_SIZE: return `size-${action.size}`;
    case ACTION_TYPES.SET_SERVING_STYLE: return `style-${action.style}`;
    case ACTION_TYPES.PLACE_ON_PLANCHA: return 'plancha-place';
    case ACTION_TYPES.TAKE_FROM_PLANCHA: return `plancha-take-${action.slotIndex}`;
    case ACTION_TYPES.PLACE_IN_COOLER: return 'cooler-place';
    case ACTION_TYPES.TAKE_FROM_COOLER: return `cooler-take-${action.slotIndex}`;
    case ACTION_TYPES.SERVE_CUSTOMER: return `serve-${action.slotIndex}`;
    case ACTION_TYPES.RING_PERDON: return `perdon-${action.slotIndex}`;
    case ACTION_TYPES.BUY_UPGRADE: return `upgrade-${action.upgradeId}`;
    case ACTION_TYPES.START_NEXT_DAY: return 'next-day';
    case ACTION_TYPES.RETRY_DAY: return 'retry-day';
    case ACTION_TYPES.START_ENDLESS: return 'start-endless';
    case ACTION_TYPES.WAIT: return 'wait';
    default: return String(action.type || 'wait');
  }
}

export function decodeActionId(id) {
  if (typeof id === 'object' && id !== null && id.type) return id;
  const s = String(id || '');
  if (s === 'start-game') return { type: ACTION_TYPES.START_GAME };
  if (s === 'clear-tray') return { type: ACTION_TYPES.CLEAR_TRAY };
  if (s === 'remove-tray') return { type: ACTION_TYPES.REMOVE_TRAY_ITEM };
  if (s === 'plancha-place') return { type: ACTION_TYPES.PLACE_ON_PLANCHA };
  if (s === 'cooler-place') return { type: ACTION_TYPES.PLACE_IN_COOLER };
  if (s === 'next-day') return { type: ACTION_TYPES.START_NEXT_DAY };
  if (s === 'retry-day') return { type: ACTION_TYPES.RETRY_DAY };
  if (s === 'start-endless') return { type: ACTION_TYPES.START_ENDLESS };
  if (s === 'wait') return { type: ACTION_TYPES.WAIT };
  if (s.startsWith('add-')) return { type: ACTION_TYPES.ADD_INGREDIENT, ingredientId: s.slice(4) };
  if (s.startsWith('select-tray-')) return { type: ACTION_TYPES.SELECT_TRAY_SLOT, index: Number(s.slice(12)) };
  if (s.startsWith('remove-tray-')) return { type: ACTION_TYPES.REMOVE_TRAY_ITEM, index: Number(s.slice(12)) };
  if (s.startsWith('mod-')) return { type: ACTION_TYPES.TOGGLE_MODIFIER, modifierId: s.slice(4) };
  if (s.startsWith('size-')) return { type: ACTION_TYPES.SET_SIZE, size: s.slice(5) };
  if (s.startsWith('style-')) return { type: ACTION_TYPES.SET_SERVING_STYLE, style: s.slice(6) };
  if (s.startsWith('plancha-take-')) return { type: ACTION_TYPES.TAKE_FROM_PLANCHA, slotIndex: Number(s.slice(13)) };
  if (s.startsWith('cooler-take-')) return { type: ACTION_TYPES.TAKE_FROM_COOLER, slotIndex: Number(s.slice(12)) };
  if (s.startsWith('serve-')) return { type: ACTION_TYPES.SERVE_CUSTOMER, slotIndex: Number(s.slice(6)) };
  if (s.startsWith('perdon-')) return { type: ACTION_TYPES.RING_PERDON, slotIndex: Number(s.slice(7)) };
  if (s.startsWith('upgrade-')) return { type: ACTION_TYPES.BUY_UPGRADE, upgradeId: s.slice(8) };
  return { type: ACTION_TYPES.WAIT };
}
