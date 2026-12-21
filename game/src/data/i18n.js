/**
 * Mercado del Sol — Trilingual Localization Module (English / Hong Kong Cantonese 廣東話 / Español)
 * Customer orders always stay authentic Spanish; UI, clues, ¿Perdón? glosses, feedback & Cuaderno
 * adapt seamlessly to the learner's chosen language.
 */

import {
  INGREDIENTS,
  MODIFIERS,
  UPGRADES,
  CUSTOMER_ARCHETYPES,
  DAY_CONFIGS,
  SIZES,
  SERVING_STYLES,
  TEMP_STATES,
} from '../engine/contract.js';

export const LANGUAGES = Object.freeze(['en', 'yue', 'es']);
export const DEFAULT_LANGUAGE = 'en';

export const LANGUAGE_LABELS = Object.freeze({
  en: 'EN',
  yue: '粵語',
  es: 'ES',
});

export const LANGUAGE_NAMES = Object.freeze({
  en: 'English',
  yue: '廣東話',
  es: 'Español',
});

export function normalizeLang(lang) {
  if (lang === 'yue' || lang === 'zh-HK' || lang === 'cantonese') return 'yue';
  if (lang === 'es' || lang === 'es-ES') return 'es';
  return 'en';
}

export const INGREDIENT_LABELS = Object.freeze({
  cafe: { en: 'Coffee', yue: '咖啡', es: 'Café' },
  agua: { en: 'Water', yue: '清水', es: 'Agua' },
  zumo: { en: 'Orange Juice', yue: '橙汁', es: 'Zumo' },
  churro: { en: 'Churro', yue: '西班牙油條', es: 'Churro' },
  pan: { en: 'Bread', yue: '麵包', es: 'Pan' },
  tortilla: { en: 'Omelette', yue: '蛋餅', es: 'Tortilla' },
  gazpacho: { en: 'Gazpacho', yue: '番茄冷湯', es: 'Gazpacho' },
  chorizo: { en: 'Chorizo', yue: '西班牙香腸', es: 'Chorizo' },
  queso: { en: 'Cheese', yue: '芝士', es: 'Queso' },
  jamon: { en: 'Cured Ham', yue: '風乾火腿', es: 'Jamón' },
});

export const MODIFIER_LABELS = Object.freeze({
  leche: { en: 'Milk', yue: '鮮奶', es: 'Leche' },
  azucar: { en: 'Sugar', yue: '糖', es: 'Azúcar' },
  hielo: { en: 'Ice', yue: '冰塊', es: 'Hielo' },
  cebolla: { en: 'Onion', yue: '洋蔥', es: 'Cebolla' },
  salsa_picante: { en: 'Spicy Sauce', yue: '辣醬', es: 'Picante' },
  aceite: { en: 'Olive Oil', yue: '橄欖油', es: 'Aceite' },
});

export const SIZE_LABELS = Object.freeze({
  [SIZES.PEQUENO]: { en: 'Small', yue: '細份', es: 'Pequeño' },
  [SIZES.REGULAR]: { en: 'Regular', yue: '正常', es: 'Normal' },
  [SIZES.GRANDE]: { en: 'Large', yue: '大份', es: 'Grande' },
});

export const SERVING_STYLE_LABELS = Object.freeze({
  [SERVING_STYLES.PARA_AQUI]: { en: 'For Here', yue: '堂食', es: 'Para aquí' },
  [SERVING_STYLES.PARA_LLEVAR]: { en: 'To Go', yue: '外賣', es: 'Para llevar' },
});

export const TEMP_LABELS = Object.freeze({
  cold: { en: 'Cold', yue: '凍', es: 'Frío' },
  hot: { en: 'Hot', yue: '熱辣辣', es: 'Caliente' },
  tostado: { en: 'Toasted', yue: '烘脆', es: 'Tostado' },
  asado: { en: 'Grilled', yue: '香煎', es: 'Asado' },
  burnt: { en: 'Burnt', yue: '燶咗', es: 'Quemado' },
  ambient: { en: 'Fresh', yue: '常溫', es: 'Normal' },
});

export const DAY_META_I18N = Object.freeze({
  1: {
    en: { title: 'Day 1: Morning on the Plaza', subtitle: 'Drinks, bakery & quantities (un, una, dos)' },
    yue: { title: '第 1 日：廣場晨光', subtitle: '飲品、麵包同數量詞（un / una / dos）' },
    es: { title: 'Día 1: Mañana en la Plaza', subtitle: 'Bebidas, panadería y cantidades (un, una, dos)' },
  },
  2: {
    en: { title: 'Day 2: Tapas Hour', subtitle: 'Classic tapas + "con" (with) & "sin" (without)' },
    yue: { title: '第 2 日：Tapas 黃金時段', subtitle: '經典小食 ＋ 加（con）同 走（sin）' },
    es: { title: 'Día 2: Hora de Tapas', subtitle: 'Tapas clásicas + «con» y «sin»' },
  },
  3: {
    en: { title: 'Day 3: Midday Rush', subtitle: 'For here / to go, sizes, spicy & sweet' },
    yue: { title: '第 3 日：午市高峰', subtitle: '堂食 / 外賣、大細份、加辣同甜味' },
    es: { title: 'Día 3: Prisa del Mediodía', subtitle: 'Para aquí / para llevar, tamaños, picante y dulce' },
  },
  4: {
    en: { title: 'Day 4: Visit of the Critic', subtitle: 'Grilled, toasted, double orders & VIP Don Ramiro' },
    yue: { title: '第 4 日：食評家駕到', subtitle: '香煎、烘多士、雙重柯打同 VIP 食評家' },
    es: { title: 'Día 4: Visita del Crítico', subtitle: 'Asado, tostado, pedidos dobles y Don Ramiro VIP' },
  },
  5: {
    en: { title: 'Day 5: The Grand Fiesta', subtitle: 'Pure Spanish rush! Ring "¿Perdón?" for hints' },
    yue: { title: '第 5 日：廣場大慶典', subtitle: '全西班牙文挑戰！唔明就撳「唔好意思？」攞提示' },
    es: { title: 'Día 5: La Gran Fiesta', subtitle: '¡Puro español! Usa la campana «¿Perdón?» si lo necesitas' },
  },
});

export const UPGRADE_META_I18N = Object.freeze({
  faster_plancha: {
    en: { name: 'Turbo Plancha', desc: 'Grills 40% faster with a longer safe window before burning.' },
    yue: { name: '極速鐵板', desc: '煎烤快 40%，而且冇咁易燒燶！' },
    es: { name: 'Plancha Turbo', desc: 'Cocina un 40% más rápido y tarda más en quemarse.' },
  },
  extra_tray: {
    en: { name: 'Extra Tray Slot', desc: 'Expands your serving tray from 3 to 4 slots for big orders.' },
    yue: { name: '特大托盤', desc: '托盤由 3 格加到 4 格，大單都裝得落！' },
    es: { name: 'Bandeja Grande', desc: 'Aumenta tu bandeja de 3 a 4 huecos para pedidos grandes.' },
  },
  auto_ice: {
    en: { name: 'Express Cooler', desc: 'Chills drinks and gazpacho 60% faster at the ice cooler.' },
    yue: { name: '極速雪櫃', desc: '凍飲同番茄冷湯雪凍快 60%！' },
    es: { name: 'Nevera Exprés', desc: 'Enfría bebidas y gazpacho un 60% más rápido.' },
  },
  fiesta_guitar: {
    en: { name: 'Fiesta Guitar', desc: '+20% customer patience and Fiesta Fever triggers at a 2-streak!' },
    yue: { name: '派對結他', desc: '客人耐性 +20%，連勝 2 單即刻觸發狂熱加倍！' },
    es: { name: 'Guitarra de Fiesta', desc: 'Los clientes esperan +20% más y ¡Fiesta Fever! salta en racha 2.' },
  },
});

export const CUSTOMER_ROLE_I18N = Object.freeze({
  abuela: { en: 'Local Grandma', yue: '街坊婆婆', es: 'Vecina' },
  estudiante: { en: 'Student', yue: '大學生', es: 'Estudiante' },
  pintora: { en: 'Plaza Artist', yue: '廣場畫家', es: 'Pintora' },
  musico: { en: 'Street Guitarist', yue: '街頭結他手', es: 'Guitarrista' },
  ciclista: { en: 'Morning Cyclist', yue: '單車手', es: 'Ciclista' },
  critico: { en: 'VIP Food Critic', yue: 'VIP 食評家', es: 'Crítico Gastronómico' },
});

export const CATEGORY_LABELS_I18N = Object.freeze({
  drink: { en: 'Drinks', yue: '飲品', es: 'Bebidas' },
  bakery: { en: 'Bakery', yue: '麵包點心', es: 'Panadería' },
  tapas: { en: 'Tapas', yue: '西班牙小食', es: 'Tapas' },
  quantity: { en: 'Quantities', yue: '數量詞', es: 'Cantidades' },
  thermal: { en: 'Hot / Cold', yue: '冷熱烹調', es: 'Temperatura' },
  modifier: { en: 'With / Without', yue: '加 / 走配料', es: 'Con / Sin' },
  size: { en: 'Sizes', yue: '大細份', es: 'Tamaño' },
  service: { en: 'Dining Style', yue: '堂食 / 外賣', es: 'Servicio' },
  expression: { en: 'Expressions', yue: '常用語', es: 'Frases' },
  barrio: { en: 'Barrio & Plaza', yue: '陽光社區', es: 'El Barrio' },
  casa: { en: 'My Home', yue: '溫馨屋企', es: 'Mi Casa' },
});

export const UI_STRINGS = Object.freeze({
  en: {
    'title.badge': '☀ La Plaza del Sol · Tapas & Café',
    'title.subtitle': 'Cook, serve & pick up real Spanish in a sunlit pixel-art plaza!',
    'title.step1Title': '1. Read Real Orders',
    'title.step1Desc': 'Patrons order in natural Spanish (un café con leche, dos churros calientes).',
    'title.step2Title': '2. Grill, Chill & Garnish',
    'title.step2Desc': 'Use the Plancha (hot/grilled), Cooler (cold), and con/sin toppings.',
    'title.step3Title': '3. Serve & Earn Tips!',
    'title.step3Desc': 'Click a patron or drag the tray. Ring ¿Perdón? anytime for hints.',
    'title.playBtn': '☀ Start Game!',
    'title.voiceLabel': 'Spanish Voice',
    'title.musicLabel': 'Plaza Music',
    'title.soundLabel': 'Sound',
    'title.mutedLabel': 'Muted',
    'title.on': 'On',
    'title.off': 'Off',
    'title.langLabel': 'Helper Language',

    'hud.day': 'Day {day}',
    'hud.endlessDay': 'Endless · Day {day}',
    'hud.ordersTitle': 'Orders served today',
    'hud.coinsTitle': 'Coins earned',
    'hud.repTitle': 'Stall reputation',
    'hud.streak': 'Streak x{streak}!',
    'hud.fiestaFever': 'FIESTA x{streak}!',
    'hud.cuaderno': 'Notebook',
    'hud.voice': 'Voice',
    'hud.music': 'Music',
    'hud.mute': 'Mute / Unmute',
    'hud.help': 'Pause & Controls',

    'footer.status': 'Click ingredients to build a tray · Click a patron or drag the tray to serve',
    'footer.keyIngredients': 'Items',
    'footer.keyPlancha': 'Plancha',
    'footer.keyCooler': 'Chill',
    'footer.keyServe': 'Serve',
    'footer.keyBell': '¿Perdón?',
    'footer.keyHelp': 'Help',

    'station.pantry': 'PANTRY · DESPENSA',
    'station.condiments': 'CON / SIN',
    'station.size': 'SIZE',
    'station.plancha': 'PLANCHA · HOT',
    'station.cooler': 'COOLER · COLD',
    'station.tray': 'TRAY · BANDEJA',
    'station.serveHere': 'For Here',
    'station.serveToGo': 'To Go',
    'station.trash': 'Trash',
    'station.clear': 'Clear',
    'station.perdon': '¿Perdón?',
    'station.perdonHint': 'Slow + Hint',
    'station.ready': 'READY!',
    'station.cooking': 'Sizzling...',
    'station.chilling': 'Chilling...',
    'station.burnt': 'BURNT!',
    'station.burntClick': 'Click to toss',
    'station.emptyTray': 'Pick items to prep',
    'station.dragToServe': 'Click patron or drag tray',
    'station.serveBtn': 'Serve!',
    'station.vip': 'VIP CRITIC',
    'station.frozen': 'PAUSED',
    'station.hotBtn': 'Plancha',
    'station.coldBtn': 'Chill',

    'day.completeBadge': '☀ Day {day} Complete!',
    'day.completeTitle': 'Great Shift on the Plaza!',
    'day.victoryBadge': '🏆 Grand Victory!',
    'day.victoryTitle': 'Master of Mercado del Sol!',
    'day.victorySub': 'You conquered all 5 plaza days and amazed VIP critic Don Ramiro!',
    'day.nextChallenge': 'Up next: {title} — {subtitle}',
    'day.endlessSub': 'Keep the tapas flying in Endless Fiesta!',
    'day.statOrders': 'Orders',
    'day.statCoins': 'Earned',
    'day.statTips': 'Tips',
    'day.statStreak': 'Best Streak',
    'day.tabShop': '🛠 Stall Upgrades',
    'day.tabCuaderno': '📖 Cuaderno ({count})',
    'day.startNextBtn': '☀ Start Day {day} →',
    'day.startEndlessBtn': '🎉 Play Endless Fiesta →',
    'day.failedBadge': '🌙 Shift Ended',
    'day.failedTitle': 'Too Many Patrons Left!',
    'day.failedSub': 'No worries — ring ¿Perdón? for clues and keep an eye on the Plancha!',
    'day.retryBtn': '↻ Retry Day {day}',
    'day.restartBtn': 'Restart from Day 1',

    'shop.intro': 'Upgrade your market stall for the next shift',
    'shop.available': 'Available: €{coins}',
    'shop.installed': '✓ Installed',
    'shop.bought': 'Owned',
    'shop.buy': 'Buy',

    'cuaderno.title': 'Cuaderno del Mercado',
    'cuaderno.subtitle': 'Spanish phrases you mastered in play',
    'cuaderno.progress': 'Discovered phrases: {found} / {total}',
    'cuaderno.listenHint': 'Tap 🔊 Listen to hear native Spanish',
    'cuaderno.listenBtn': '🔊 Listen',
    'cuaderno.lockedDesc': 'Discover by serving orders on the plaza',
    'cuaderno.lockedBarrio': 'Explore Barrio del Sol to unlock this Spanish word!',
    'cuaderno.lockedCasa': 'Explore & decorate your apartment to unlock this Spanish word!',
    'cuaderno.closeBtn': 'Back to Stall',
    'cuaderno.backToBarrio': 'Back to Barrio',

    'help.title': 'Paused · Controls & Tips',
    'help.controlsTitle': 'Quick Controls',
    'help.tipsTitle': 'Market Chef Tips',
    'help.tip1': '🔥 Plancha cooks caliente / tostado / asado — take it off before it burns!',
    'help.tip2': '❄️ Cooler chills frío/fría drinks & gazpacho — never burns!',
    'help.tip3': '🔔 Ring ¿Perdón? on any patron to freeze patience & reveal English/Cantonese clues.',
    'help.resumeBtn': '▶ Resume Shift',
    'help.restartBtn': '↻ Restart from Day 1',

    'reject.tray_full': 'Tray is full!',
    'reject.no_item_selected': 'Pick an item first!',
    'reject.incompatible_modifier': '{mod} does not go on {item}!',
    'reject.cannot_grill': 'Cannot put {item} on the Plancha!',
    'reject.plancha_full': 'Plancha is full!',
    'reject.cannot_chill': 'Cannot put {item} in the Cooler!',
    'reject.cooler_full': 'Cooler is full!',
    'banner.burnt': 'Burnt on the plancha — click it to discard!',
    'banner.clarify': 'Clues revealed! Patience paused briefly.',
  },

  yue: {
    'title.badge': '☀ 太陽廣場 · 西班牙小食咖啡檔',
    'title.subtitle': '一邊整 Tapas 同咖啡，一邊自然學地道西班牙文！',
    'title.step1Title': '1. 睇實西班牙文柯打',
    'title.step1Desc': '街坊用真西班牙文落單（例如 un café con leche、dos churros calientes）。',
    'title.step2Title': '2. 煎板、雪櫃同加減料',
    'title.step2Desc': '用鐵板煎熱（caliente/asado）、雪櫃雪凍（frío），再跟 con / sin 加料走料。',
    'title.step3Title': '3. 出餐賺貼士！',
    'title.step3Desc': '撳客人或者拖個托盤俾佢。唔明可以撳「唔好意思？」攞提示！',
    'title.playBtn': '☀ 開檔啦！',
    'title.voiceLabel': '西班牙文語音',
    'title.musicLabel': '廣場音樂',
    'title.soundLabel': '音效',
    'title.mutedLabel': '靜音中',
    'title.on': '開',
    'title.off': '關',
    'title.langLabel': '輔助語言',

    'hud.day': '第 {day} 日',
    'hud.endlessDay': '無盡派對 · 第 {day} 日',
    'hud.ordersTitle': '今日已完成柯打',
    'hud.coinsTitle': '銀包金幣',
    'hud.repTitle': '舖頭聲譽',
    'hud.streak': '連勝 x{streak}！',
    'hud.fiestaFever': '狂熱加倍 x{streak}！',
    'hud.cuaderno': '市場筆記',
    'hud.voice': '語音',
    'hud.music': '音樂',
    'hud.mute': '靜音 / 開聲',
    'hud.help': '暫停同操作說明',

    'footer.status': '撳食材擺上托盤 · 撳客人或拖拉托盤出餐',
    'footer.keyIngredients': '食材',
    'footer.keyPlancha': '煎板',
    'footer.keyCooler': '雪凍',
    'footer.keyServe': '出餐',
    'footer.keyBell': '唔好意思？',
    'footer.keyHelp': '幫手',

    'station.pantry': '食材架 · DESPENSA',
    'station.condiments': '加 / 走配料',
    'station.size': '份量',
    'station.plancha': '煎板 · 熱辣辣',
    'station.cooler': '雪櫃 · 凍飲',
    'station.tray': '托盤 · BANDEJA',
    'station.serveHere': '堂食',
    'station.serveToGo': '外賣',
    'station.trash': '掉咗佢',
    'station.clear': '清空',
    'station.perdon': '唔好意思？',
    'station.perdonHint': '慢讀＋提示',
    'station.ready': '搞掂！',
    'station.cooking': '煎緊...',
    'station.chilling': '雪緊...',
    'station.burnt': '燒燶咗！',
    'station.burntClick': '撳一下清走',
    'station.emptyTray': '揀食材準備出餐',
    'station.dragToServe': '撳客人或拖去出餐',
    'station.serveBtn': '出餐！',
    'station.vip': 'VIP 食評家',
    'station.frozen': '等緊你',
    'station.hotBtn': '落煎板',
    'station.coldBtn': '入雪櫃',

    'day.completeBadge': '☀ 第 {day} 日收工！',
    'day.completeTitle': '今日生意超好！',
    'day.victoryBadge': '🏆 廣場大贏家！',
    'day.victoryTitle': '太陽市集大廚神！',
    'day.victorySub': '你成功稱霸五日市集，仲令 VIP 食評家 Don Ramiro 讚不絕口！',
    'day.nextChallenge': '聽日挑戰：{title} — {subtitle}',
    'day.endlessSub': '繼續喺無盡派對模式大顯身手！',
    'day.statOrders': '完成柯打',
    'day.statCoins': '今日營業額',
    'day.statTips': '貼士',
    'day.statStreak': '最高連勝',
    'day.tabShop': '🛠 舖頭升級',
    'day.tabCuaderno': '📖 市場筆記 ({count})',
    'day.startNextBtn': '☀ 開始第 {day} 日 →',
    'day.startEndlessBtn': '🎉 挑戰無盡派對 →',
    'day.failedBadge': '🌙 今日收檔',
    'day.failedTitle': '客人等得太耐走晒啦！',
    'day.failedSub': '唔緊要！下次記得用「唔好意思？」攞提示，睇實塊煎板唔好燶！',
    'day.retryBtn': '↻ 再嚟過（第 {day} 日）',
    'day.restartBtn': '由第 1 日重新開始',

    'shop.intro': '升級舖頭設備，應付聽日更旺嘅客流',
    'shop.available': '現有金幣：€{coins}',
    'shop.installed': '✓ 已安裝',
    'shop.bought': '已擁有',
    'shop.buy': '買佢！',

    'cuaderno.title': '市場筆記 · Cuaderno',
    'cuaderno.subtitle': '開檔學到嘅地道西班牙文',
    'cuaderno.progress': '已解鎖詞彙：{found} / {total}',
    'cuaderno.listenHint': '撳 🔊 聽發音 跟住讀西班牙文',
    'cuaderno.listenBtn': '🔊 聽發音',
    'cuaderno.lockedDesc': '繼續做生意就會解鎖呢個西班牙文詞彙',
    'cuaderno.lockedBarrio': '喺陽光社區行吓互動就會解鎖！',
    'cuaderno.lockedCasa': '喺屋企行吓同佈置傢俬就會解鎖！',
    'cuaderno.closeBtn': '返去開檔',
    'cuaderno.backToBarrio': '返去社區',

    'help.title': '暫停 · 操作同貼士',
    'help.controlsTitle': '快捷操作',
    'help.tipsTitle': '檔主秘笈',
    'help.tip1': '🔥 煎板用嚟整熱食（caliente / tostado / asado），熟咗要快手拎起唔好燒燶！',
    'help.tip2': '❄️ 雪櫃用嚟雪凍飲品同冷湯（frío / fría），點放都唔會燶！',
    'help.tip3': '🔔 唔明客人講咩？撳「唔好意思？（¿Perdón?）」即刻暫停耐性兼出廣東話意思！',
    'help.resumeBtn': '▶ 繼續開檔',
    'help.restartBtn': '↻ 由第 1 日重新開始',

    'reject.tray_full': '個托盤裝滿晒啦！',
    'reject.no_item_selected': '揀咗食物先再加料呀！',
    'reject.incompatible_modifier': '{item}唔啱落{mod}㗎！',
    'reject.cannot_grill': '{item}唔放得落煎板㗎！',
    'reject.plancha_full': '塊煎板滿晒啦！',
    'reject.cannot_chill': '{item}唔放得入雪櫃㗎！',
    'reject.cooler_full': '個雪櫃滿晒啦！',
    'banner.burnt': '燒燶咗！撳一下即刻掉咗佢重整！',
    'banner.clarify': '已顯示提示！客人會多等你一陣。',
  },

  es: {
    'title.badge': '☀ La Plaza del Sol · Tapas & Café',
    'title.subtitle': '¡Cocina, sirve y aprende español real en una plaza soleada!',
    'title.step1Title': '1. Escucha el pedido',
    'title.step1Desc': 'Los clientes hablan español real (un café con leche, dos churros calientes).',
    'title.step2Title': '2. Cocina y prepara',
    'title.step2Desc': 'Usa La Plancha (caliente/asado), la Nevera (frío) y los condimentos con / sin.',
    'title.step3Title': '3. ¡Sirve y gana!',
    'title.step3Desc': 'Haz clic en el cliente o arrastra la bandeja. Toca ¿Perdón? si quieres pistas.',
    'title.playBtn': '☀ ¡A Jugar!',
    'title.voiceLabel': 'Voz Español',
    'title.musicLabel': 'Música Plaza',
    'title.soundLabel': 'Sonido',
    'title.mutedLabel': 'Silenciado',
    'title.on': 'Sí',
    'title.off': 'No',
    'title.langLabel': 'Idioma de ayuda',

    'hud.day': 'Día {day}',
    'hud.endlessDay': 'Fiesta · Día {day}',
    'hud.ordersTitle': 'Pedidos servidos hoy',
    'hud.coinsTitle': 'Monedas',
    'hud.repTitle': 'Reputación',
    'hud.streak': '¡Racha x{streak}!',
    'hud.fiestaFever': '¡FIESTA x{streak}!',
    'hud.cuaderno': 'Cuaderno',
    'hud.voice': 'Voz',
    'hud.music': 'Música',
    'hud.mute': 'Silenciar sonido',
    'hud.help': 'Pausa y Controles',

    'footer.status': 'Haz clic en los ingredientes para montar la bandeja · Clic en un cliente o arrastra para servir',
    'footer.keyIngredients': 'Ingredientes',
    'footer.keyPlancha': 'Plancha',
    'footer.keyCooler': 'Frío',
    'footer.keyServe': 'Servir',
    'footer.keyBell': '¿Perdón?',
    'footer.keyHelp': 'Ayuda',

    'station.pantry': 'DESPENSA',
    'station.condiments': 'CON / SIN',
    'station.size': 'TAMAÑO',
    'station.plancha': 'LA PLANCHA',
    'station.cooler': 'NEVERA FRÍO',
    'station.tray': 'BANDEJA',
    'station.serveHere': 'Para aquí',
    'station.serveToGo': 'Para llevar',
    'station.trash': 'Basura',
    'station.clear': 'Limpiar',
    'station.perdon': '¿Perdón?',
    'station.perdonHint': 'Pista',
    'station.ready': '¡LISTO!',
    'station.cooking': 'Cocinando...',
    'station.chilling': 'Enfriando...',
    'station.burnt': '¡QUEMADO!',
    'station.burntClick': 'Clic para tirar',
    'station.emptyTray': 'Añade productos',
    'station.dragToServe': 'Clic cliente o arrastra',
    'station.serveBtn': '¡Servir!',
    'station.vip': 'CRÍTICO VIP',
    'station.frozen': 'PAUSA',
    'station.hotBtn': 'Plancha',
    'station.coldBtn': 'Frío',

    'day.completeBadge': '☀ Día {day} Completado',
    'day.completeTitle': '¡Jornada Redonda!',
    'day.victoryBadge': '🏆 ¡Gran Victoria!',
    'day.victoryTitle': '¡Maestro del Mercado del Sol!',
    'day.victorySub': 'Has conquistado los 5 días de la plaza y maravillado a Don Ramiro.',
    'day.nextChallenge': 'Próximo reto: {title} — {subtitle}',
    'day.endlessSub': '¡Sigue el ritmo en la Fiesta Sin Fin!',
    'day.statOrders': 'Pedidos',
    'day.statCoins': 'Ganado',
    'day.statTips': 'Propinas',
    'day.statStreak': 'Mejor Racha',
    'day.tabShop': '🛠 Mejoras del Puesto',
    'day.tabCuaderno': '📖 Cuaderno ({count})',
    'day.startNextBtn': '☀ Empezar Día {day} →',
    'day.startEndlessBtn': '🎉 Jugar Fiesta Sin Fin →',
    'day.failedBadge': '🌙 Turno Terminado',
    'day.failedTitle': '¡Se fueron demasiados clientes!',
    'day.failedSub': '¡Ánimo! Usa la campana ¿Perdón? para pistas y vigila La Plancha.',
    'day.retryBtn': '↻ Reintentar Día {day}',
    'day.restartBtn': 'Reiniciar desde Día 1',

    'shop.intro': 'Mejora tu puesto para la próxima jornada',
    'shop.available': 'Disponible: €{coins}',
    'shop.installed': '✓ Instalado',
    'shop.bought': 'Comprado',
    'shop.buy': 'Comprar',

    'cuaderno.title': 'Cuaderno del Mercado',
    'cuaderno.subtitle': 'Frases reales usadas en tu puesto',
    'cuaderno.progress': 'Sellos descubiertos: {found} / {total}',
    'cuaderno.listenHint': 'Haz clic en 🔊 Oír para practicar',
    'cuaderno.listenBtn': '🔊 Oír',
    'cuaderno.lockedDesc': 'Descúbrelo sirviendo pedidos en la plaza',
    'cuaderno.lockedBarrio': '¡Explora el barrio para desbloquear esta palabra!',
    'cuaderno.lockedCasa': '¡Explora y decora tu apartamento para desbloquear esta palabra!',
    'cuaderno.closeBtn': 'Volver al puesto',
    'cuaderno.backToBarrio': 'Volver al Barrio',

    'help.title': 'Pausa · Controles y Consejos',
    'help.controlsTitle': 'Controles Rápidos',
    'help.tipsTitle': 'Consejos de Chef',
    'help.tip1': '🔥 La Plancha prepara caliente / tostado / asado — ¡retíralo antes de quemarse!',
    'help.tip2': '❄️ La Nevera enfría bebidas y gazpacho (frío/fría) — ¡nunca se quema!',
    'help.tip3': '🔔 Toca ¿Perdón? en un cliente para frenar su paciencia y ver pistas.',
    'help.resumeBtn': '▶ Seguir jugando',
    'help.restartBtn': '↻ Reiniciar desde Día 1',

    'reject.tray_full': '¡La bandeja está llena!',
    'reject.no_item_selected': '¡Primero elige un producto!',
    'reject.incompatible_modifier': '¡{mod} no va con {item}!',
    'reject.cannot_grill': '¡{item} en la plancha no!',
    'reject.plancha_full': '¡La plancha está llena!',
    'reject.cannot_chill': '¡{item} en la nevera no!',
    'reject.cooler_full': '¡La nevera está llena!',
    'banner.burnt': '¡Se quemó en la plancha! Haz clic para tirarlo.',
    'banner.clarify': '¡Pistas reveladas! Paciencia pausada.',
  },
});

/**
 * Translate a UI string key with optional `{param}` interpolation.
 */
export function t(lang, key, params = {}) {
  const code = normalizeLang(lang);
  const table = UI_STRINGS[code] || UI_STRINGS.en;
  const raw = table[key] ?? UI_STRINGS.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
}

export function getIngredientLabel(lang, ingredientId) {
  const code = normalizeLang(lang);
  return INGREDIENT_LABELS[ingredientId]?.[code] || INGREDIENTS[ingredientId]?.singular || ingredientId;
}

export function getModifierLabel(lang, modifierId) {
  const code = normalizeLang(lang);
  return MODIFIER_LABELS[modifierId]?.[code] || MODIFIERS[modifierId]?.spanish || modifierId;
}

export function getSizeLabel(lang, size) {
  const code = normalizeLang(lang);
  return SIZE_LABELS[size]?.[code] || size;
}

export function getServingStyleLabel(lang, style) {
  const code = normalizeLang(lang);
  return SERVING_STYLE_LABELS[style]?.[code] || style;
}

export function getTempLabel(lang, temp, hotWordEs = null) {
  const code = normalizeLang(lang);
  if (temp === TEMP_STATES.HOT && hotWordEs && TEMP_LABELS[hotWordEs]) {
    return TEMP_LABELS[hotWordEs][code];
  }
  return TEMP_LABELS[temp]?.[code] || temp;
}

export function getDayMeta(lang, day) {
  const code = normalizeLang(lang);
  if (DAY_META_I18N[day]) return DAY_META_I18N[day][code];
  if (code === 'yue') {
    return { title: `無盡派對 · 第 ${day} 日`, subtitle: '全食材解鎖，盡情享受廣場熱鬧氣氛！' };
  }
  if (code === 'es') {
    return { title: `Fiesta Sin Fin · Día ${day}`, subtitle: '¡Todos los ingredientes, ritmo de fiesta!' };
  }
  return { title: `Endless Fiesta · Day ${day}`, subtitle: 'All ingredients unlocked — keep the fiesta rolling!' };
}

export function getUpgradeMeta(lang, upgradeId) {
  const code = normalizeLang(lang);
  const meta = UPGRADE_META_I18N[upgradeId]?.[code];
  if (meta) return meta;
  const up = UPGRADES[upgradeId];
  return up ? { name: up.nameEs, desc: up.descEn } : { name: upgradeId, desc: '' };
}

export function getCustomerRole(lang, archetypeId) {
  const code = normalizeLang(lang);
  return CUSTOMER_ROLE_I18N[archetypeId]?.[code] || CUSTOMER_ARCHETYPES[archetypeId]?.roleEs || '';
}

export function getCategoryLabel(lang, category) {
  const code = normalizeLang(lang);
  return CATEGORY_LABELS_I18N[category]?.[code] || category;
}

export function getCuadernoEntry(lang, entry) {
  const code = normalizeLang(lang);
  const meaning = code === 'yue' ? (entry.yue || entry.english) : code === 'es' ? entry.spanish : (entry.en || entry.english);
  const note = code === 'yue' ? (entry.noteYue || '') : code === 'es' ? '' : (entry.noteEn || '');
  return {
    key: entry.key,
    spanish: entry.spanish,
    meaning,
    note,
    exampleEs: entry.exampleEs,
    category: entry.category,
    categoryLabel: getCategoryLabel(code, entry.category),
  };
}

export function getOrderGloss(lang, order) {
  if (!order) return '';
  const code = normalizeLang(lang);
  if (code === 'yue') return order.glossYue || order.glossEn || order.clarifiedEs || '';
  if (code === 'es') return order.clarifiedEs || order.textEs || '';
  return order.glossEn || order.clarifiedEs || '';
}

export function getFeedbackText(lang, fb) {
  if (!fb) return '';
  const code = normalizeLang(lang);
  if (code === 'yue') return fb.textYue || fb.yue || fb.textEn || fb.en || fb.textEs || fb.es || '';
  if (code === 'es') return fb.textEs || fb.es || '';
  return fb.textEn || fb.en || fb.textEs || fb.es || '';
}
