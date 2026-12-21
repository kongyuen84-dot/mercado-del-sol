/**
 * Barrio del Sol — Trilingual Neighborhood Localization (English / Hong Kong Cantonese 廣東話 / Español)
 * Covers Barrio HUD, Mini Create-a-Sim, Time-of-Day, and all interactive plaza objects.
 */

import { normalizeLang } from './i18n.js';

export const TIME_OF_DAY_LABELS = Object.freeze({
  morning: { en: 'Morning', yue: '朝早', es: 'Mañana' },
  afternoon: { en: 'Afternoon', yue: '下午', es: 'Tarde' },
  evening: { en: 'Evening', yue: '黃昏', es: 'Atardecer' },
  night: { en: 'Night', yue: '夜晚', es: 'Noche' },
});

export const BARRIO_UI_STRINGS = Object.freeze({
  en: {
    'title.exploreBarrio': '☀ Explore Barrio del Sol',
    'title.quickShift': '🍽 Quick Stall Shift',
    'title.playNow': '▶ Play',
    'title.continuePlay': '▶ Continue ({name})',
    'title.customizeBtn': 'Customize Look',
    'title.quickShiftBtn': 'Quick Stall Shift',
    'title.barrioHint': 'Walk the sunlit Spanish plaza, recharge on benches, and run your tapas stall!',

    'hud.barrioTitle': 'Barrio del Sol',
    'hud.worldDay': 'Day {day}',
    'hud.energy': 'Energy',
    'hud.hunger': 'Hunger',
    'hud.mood': 'Mood',
    'hud.backToBarrio': '← Barrio',
    'hud.returnToBarrio': '☀ Return to Barrio',
    'hud.customize': 'Avatar',
    'hud.shiftDay': 'Stall Day {day}',

    'footer.barrioControls': 'WASD / Arrows or Tap anywhere to walk · Space / E to interact with signs & stall',
    'barrio.footerCompact': 'Tap anywhere to walk & interact',
    'footer.keyMove': 'Walk',
    'footer.keyInteract': 'Interact',
    'footer.keyStall': 'Open Stall',

    'cas.badge': '☀ Welcome to Barrio del Sol',
    'cas.title': 'Create Your Neighbor',
    'cas.subtitle': 'Customize your 16-bit pixel avatar before stepping onto La Plaza del Sol!',
    'cas.nameLabel': 'Your Name',
    'cas.namePlaceholder': 'Sol',
    'cas.skinLabel': 'Skin Tone',
    'cas.hairStyleLabel': 'Hairstyle',
    'cas.hairColorLabel': 'Hair Color',
    'cas.shirtLabel': 'Shirt Color',
    'cas.hair.short': 'Short',
    'cas.hair.wavy': 'Wavy',
    'cas.hair.bun': 'Bun',
    'cas.hair.cap': 'Cap',
    'cas.enterBtn': '☀ Enter Barrio del Sol!',
    'cas.saveBtn': '✓ Save Look',

    'inspect.listenBtn': '🔊 Listen',
    'inspect.closeBtn': 'Close',
    'inspect.stampedBadge': '📖 Stamped in Cuaderno!',
    'inspect.comingSoonBadge': '🚧 Coming Soon',
    'inspect.interactPrompt': 'Press E or Tap',
    'inspect.shiftReady': 'Ready for Stall Day {day} shift!',
    'inspect.lowEnergyWarn': 'Too tired ({energy}/100 ⚡)! Rest on a sunny plaza bench first.',

    'action.openStall': 'Opening Mercado del Sol! ¡A trabajar!',
    'action.lowEnergy': 'Too tired to run a shift — rest on a plaza bench first (+22 ⚡)!',
    'action.rested': 'What a sunny breeze! +22 ⚡ Energy, +8 😊 Mood.',
    'action.portalRested': 'Quick breather by the doorway! +18 ⚡ Energy, +5 😊 Mood.',
    'action.snackBought': 'Delicious quick tapa! -€4, +30 🍽️ Hunger, +8 😊 Mood.',
    'action.snackFree': 'Neighbor’s free sample! +30 🍽️ Hunger, +8 😊 Mood.',
    'action.fountainRefresh': 'Cool plaza mist! +6 😊 Mood.',
    'action.noticeRead': 'Checked the plaza bulletin board!',
    'action.comingSoon': 'New Barrio block opening soon!',
    'action.shiftBack': 'Back in Barrio del Sol! Progress & coins saved.',
  },

  yue: {
    'title.exploreBarrio': '☀ 進入陽光社區！',
    'title.quickShift': '🍽 快速開檔',
    'title.playNow': '▶ 即刻開玩',
    'title.continuePlay': '▶ 繼續玩（{name}）',
    'title.customizeBtn': '自訂造型',
    'title.quickShiftBtn': '快速開檔',
    'title.barrioHint': '喺陽光西班牙廣場散步、坐長櫈唞吓、仲可以隨時開檔賣 Tapas！',

    'hud.barrioTitle': '陽光社區',
    'hud.worldDay': '第 {day} 日',
    'hud.energy': '精力',
    'hud.hunger': '飽肚',
    'hud.mood': '心情',
    'hud.backToBarrio': '← 返去社區',
    'hud.returnToBarrio': '☀ 返去陽光社區',
    'hud.customize': '自訂角色',
    'hud.shiftDay': '檔口第 {day} 日',

    'footer.barrioControls': '用 WASD / 方向鍵或者撳地圖周圍行 · 按 Space / E 同物件或檔口互動',
    'barrio.footerCompact': '撳地圖行路・撳物件互動',
    'footer.keyMove': '行路',
    'footer.keyInteract': '互動',
    'footer.keyStall': '開檔',

    'cas.badge': '☀ 歡迎嚟到陽光社區',
    'cas.title': '自訂你嘅像素角色',
    'cas.subtitle': '幫自己揀返個 16-bit 造型，即刻落陽光廣場開展西班牙新生活！',
    'cas.nameLabel': '角色名',
    'cas.namePlaceholder': 'Sol',
    'cas.skinLabel': '膚色',
    'cas.hairStyleLabel': '髮型',
    'cas.hairColorLabel': '髮色',
    'cas.shirtLabel': '衫色',
    'cas.hair.short': '短髮',
    'cas.hair.wavy': '捲髮',
    'cas.hair.bun': '髮髻',
    'cas.hair.cap': '鴨舌帽',
    'cas.enterBtn': '☀ 進入陽光社區！',
    'cas.saveBtn': '✓ 儲存造型',

    'inspect.listenBtn': '🔊 聽發音',
    'inspect.closeBtn': '關閉',
    'inspect.stampedBadge': '📖 已收錄入市場筆記！',
    'inspect.comingSoonBadge': '🚧 快將開幕',
    'inspect.interactPrompt': '按 E 或撳一下互動',
    'inspect.shiftReady': '準備好開檔（第 {day} 日營業）！',
    'inspect.lowEnergyWarn': '太攰啦（精力 {energy}/100 ⚡）！先去廣場長櫈坐低唞吓啦。',

    'action.openStall': '開檔做生意！¡A trabajar!',
    'action.lowEnergy': '精力唔夠開檔呀！去廣場長櫈坐低唞吓先（+22 ⚡）！',
    'action.rested': '曬住太陽唞陣超舒服！精力 +22 ⚡，心情 +8 😊',
    'action.portalRested': '喺門口唞返陣！精力 +18 ⚡，心情 +5 😊',
    'action.snackBought': '食件香口小食充充電！-€4，飽肚 +30 🍽️，心情 +8 😊',
    'action.snackFree': '街坊請你免費試食！飽肚 +30 🍽️，心情 +8 😊',
    'action.fountainRefresh': '噴水池好涼爽！心情 +6 😊',
    'action.noticeRead': '睇咗廣場告示板嘅最新消息！',
    'action.comingSoon': '社區新區域快將開幕，敬請期待！',
    'action.shiftBack': '收工返到陽光社區！金幣同進度已自動儲存。',
  },

  es: {
    'title.exploreBarrio': '☀ ¡Explorar el Barrio!',
    'title.quickShift': '🍽 Turno Rápido',
    'title.playNow': '▶ ¡A Jugar!',
    'title.continuePlay': '▶ Continuar ({name})',
    'title.customizeBtn': 'Personalizar',
    'title.quickShiftBtn': 'Turno Rápido',
    'title.barrioHint': '¡Pasea por la plaza soleada, descansa en los bancos y abre tu puesto de tapas!',

    'hud.barrioTitle': 'Barrio del Sol',
    'hud.worldDay': 'Día {day}',
    'hud.energy': 'Energía',
    'hud.hunger': 'Hambre',
    'hud.mood': 'Ánimo',
    'hud.backToBarrio': '← Barrio',
    'hud.returnToBarrio': '☀ Volver al Barrio',
    'hud.customize': 'Avatar',
    'hud.shiftDay': 'Puesto Día {day}',

    'footer.barrioControls': 'WASD / Flechas o Clic para caminar · Espacio / E para interactuar',
    'barrio.footerCompact': 'Toca para caminar e interactuar',
    'footer.keyMove': 'Caminar',
    'footer.keyInteract': 'Interactuar',
    'footer.keyStall': 'Abrir Puesto',

    'cas.badge': '☀ Bienvenido a Barrio del Sol',
    'cas.title': 'Crea tu Personaje',
    'cas.subtitle': '¡Personaliza tu avatar pixel 16-bit antes de salir a La Plaza del Sol!',
    'cas.nameLabel': 'Tu Nombre',
    'cas.namePlaceholder': 'Sol',
    'cas.skinLabel': 'Piel',
    'cas.hairStyleLabel': 'Peinado',
    'cas.hairColorLabel': 'Color de Pelo',
    'cas.shirtLabel': 'Camiseta',
    'cas.hair.short': 'Corto',
    'cas.hair.wavy': 'Ondulado',
    'cas.hair.bun': 'Moño',
    'cas.hair.cap': 'Gorra',
    'cas.enterBtn': '☀ ¡Entrar al Barrio!',
    'cas.saveBtn': '✓ Guardar',

    'inspect.listenBtn': '🔊 Oír',
    'inspect.closeBtn': 'Cerrar',
    'inspect.stampedBadge': '📖 ¡Guardado en tu Cuaderno!',
    'inspect.comingSoonBadge': '🚧 Próximamente',
    'inspect.interactPrompt': 'Pulsa E o Toca',
    'inspect.shiftReady': '¡Listo para el Día {day} del puesto!',
    'inspect.lowEnergyWarn': '¡Demasiado cansado ({energy}/100 ⚡)! Descansa en un banco primero.',

    'action.openStall': '¡Abriendo Mercado del Sol!',
    'action.lowEnergy': '¡Necesitas energía! Descansa en un banco de la plaza (+22 ⚡).',
    'action.rested': '¡Qué brisa tan rica! +22 ⚡ Energía, +8 😊 Ánimo.',
    'action.portalRested': '¡Respiro en el portal! +18 ⚡ Energía, +5 😊 Ánimo.',
    'action.snackBought': '¡Qué tapa tan rica! -€4, +30 🍽️ Hambre, +8 😊 Ánimo.',
    'action.snackFree': '¡Muestra gratis del vecino! +30 🍽️ Hambre, +8 😊 Ánimo.',
    'action.fountainRefresh': '¡Agua fresca de la plaza! +6 😊 Ánimo.',
    'action.noticeRead': '¡Has leído el tablón de la plaza!',
    'action.comingSoon': '¡Nuevo bloque del barrio próximamente!',
    'action.shiftBack': '¡De vuelta en Barrio del Sol! Progreso guardado.',
  },
});

export const BARRIO_OBJECT_COPY = Object.freeze({
  mercado_stall: {
    titleEs: 'Mercado del Sol',
    spanishLine: '¡Buenos días! ¿Listo para abrir tu puesto de tapas y café?',
    en: {
      title: 'Mercado del Sol (Your Stall)',
      meaning: 'Good morning! Ready to open your tapas & café stall?',
      desc: 'Serve Spanish orders to earn euros (€), unlock upgrades, and stamp your Cuaderno.',
      actionLabel: '🔥 Open Tapas Stall',
    },
    yue: {
      title: '太陽市集（你嘅檔口）',
      meaning: '早晨！準備好開檔賣 Tapas 同咖啡未呀？',
      desc: '招呼西班牙街坊賺金幣 €、升級設備，仲可以收集市場筆記詞彙！',
      actionLabel: '🔥 開檔做生意',
    },
    es: {
      title: 'Mercado del Sol',
      meaning: '¡Tu puesto de tapas y café en la plaza!',
      desc: 'Atiende pedidos en español, gana monedas € y mejora tu puesto.',
      actionLabel: '🔥 Abrir Puesto',
    },
  },

  apartment_door: {
    titleEs: 'Tu Apartamento',
    spanishLine: 'Tu apartamento soleado — Próximamente en el Bloque 2. ¡Puedes descansar en el portal!',
    en: {
      title: 'Your Apartment',
      meaning: 'Your sunlit apartment — Coming Soon in Block 2! You can rest by the doorway.',
      desc: 'Soon you’ll decorate rooms with furniture bought in the neighborhood.',
      actionLabel: '🛋 Rest by Doorway (+18 ⚡)',
    },
    yue: {
      title: '你嘅屋企（公寓）',
      meaning: '你嘅陽光小公寓 — 第 2 階段快將開放！而家可以先喺門口唞返陣。',
      desc: '好快就可以入屋佈置傢俬、瞓覺回精力！',
      actionLabel: '🛋 喺門口唞吓 (+18 ⚡)',
    },
    es: {
      title: 'Tu Apartamento',
      meaning: 'Próximamente (Bloque 2). ¡Pronto podrás decorar tu piso!',
      desc: 'Mientras tanto, tómate un respiro tranquilo en el portal.',
      actionLabel: '🛋 Descansar en el portal (+18 ⚡)',
    },
  },

  tienda_door: {
    titleEs: 'La Tienda del Sol',
    spanishLine: 'La Tienda del Sol: muebles, plantas y regalos del barrio. ¡Próximamente!',
    en: {
      title: 'La Tienda del Sol',
      meaning: 'The Sun Shop: furniture, plants, and neighborhood gifts. Coming soon!',
      desc: 'Save your euros (€) from the stall for upcoming apartment decor and outfits.',
      actionLabel: null,
    },
    yue: {
      title: '太陽雜貨舖',
      meaning: '太陽雜貨舖：傢俬、盆栽同社區小禮物，快將開幕！',
      desc: '儲定開檔賺返嚟嘅 €，之後就可以買傢俬同新衫！',
      actionLabel: null,
    },
    es: {
      title: 'La Tienda del Sol',
      meaning: 'Muebles, plantas y regalos del barrio — ¡Próximamente!',
      desc: 'Ahorra tus monedas € del puesto para decorar tu apartamento.',
      actionLabel: null,
    },
  },

  plaza_fountain: {
    titleEs: 'La Fuente del Sol',
    spanishLine: 'El agua fresca de la fuente suena con alegría en el centro de la plaza.',
    en: {
      title: 'Plaza Fountain',
      meaning: 'The cool water of the fountain splashes cheerfully in the center of the plaza.',
      desc: 'Standing by the Talavera fountain lifts your spirits (+6 😊 Mood).',
      actionLabel: '💧 Enjoy Cool Mist (+6 😊)',
    },
    yue: {
      title: '陽光噴水池',
      meaning: '清涼嘅噴水池喺廣場正中央叮咚作響，好有朝氣！',
      desc: '喺瓷磚噴水池隔離吹吓風，即刻心情靚晒（+6 😊）。',
      actionLabel: '💧 吹吓水氣 (+6 😊)',
    },
    es: {
      title: 'La Fuente del Sol',
      meaning: 'El corazón de la plaza, rodeado de azulejos de Talavera.',
      desc: 'El sonido del agua refresca tu ánimo (+6 😊).',
      actionLabel: '💧 Refrescarse (+6 😊)',
    },
  },

  plaza_bench_1: {
    titleEs: 'Banco Soleado',
    spanishLine: '¡Qué bien sienta descansar un momento en un banco al sol!',
    en: {
      title: 'Sunny Plaza Bench',
      meaning: 'How nice it feels to rest for a moment on a sunny bench!',
      desc: 'Sit back, watch the plaza go by, and recharge Energy (+22 ⚡) & Mood (+8 😊).',
      actionLabel: '🪑 Rest on Bench (+22 ⚡)',
    },
    yue: {
      title: '陽光長櫈',
      meaning: '坐喺太陽底下張長櫈度唞陣，真係好寫意！',
      desc: '坐低望吓廣場風景，回復精力（+22 ⚡）同心情（+8 😊）。',
      actionLabel: '🪑 坐低唞吓 (+22 ⚡)',
    },
    es: {
      title: 'Banco Soleado',
      meaning: 'Siéntate al sol y recupera fuerzas para el siguiente turno.',
      desc: 'Recupera +22 ⚡ Energía y +8 😊 Ánimo (avanza un poco el día).',
      actionLabel: '🪑 Descansar (+22 ⚡)',
    },
  },

  plaza_bench_2: {
    titleEs: 'Banco de la Plaza',
    spanishLine: 'Un banco tranquilo para descansar y escuchar las guitarras de la plaza.',
    en: {
      title: 'Plaza Bench',
      meaning: 'A quiet bench to rest and listen to the guitars of the plaza.',
      desc: 'Recharge Energy (+22 ⚡) & Mood (+8 😊) before your next shift.',
      actionLabel: '🪑 Rest on Bench (+22 ⚡)',
    },
    yue: {
      title: '廣場長櫈',
      meaning: '一張寧靜嘅長櫈，啱晒坐低唞吓、聽吓廣場結他聲。',
      desc: '開下一輪檔之前回吓精力（+22 ⚡）同心情（+8 😊）。',
      actionLabel: '🪑 坐低唞吓 (+22 ⚡)',
    },
    es: {
      title: 'Banco de la Plaza',
      meaning: 'Descansa a la sombra de los naranjos.',
      desc: 'Recupera +22 ⚡ Energía y +8 😊 Ánimo.',
      actionLabel: '🪑 Descansar (+22 ⚡)',
    },
  },

  tapa_cart_snack: {
    titleEs: 'Barril de Tapas',
    spanishLine: '¿Tienes hambre? ¡Toma una tapa rápida y sigue explorando la plaza!',
    en: {
      title: 'Quick Tapa Barrel',
      meaning: 'Hungry? Grab a quick tapa and keep exploring the plaza!',
      desc: 'Costs €4 (free neighbor sample if you’re low on coins). Restores +30 🍽️ Hunger & +8 😊 Mood.',
      actionLabel: '🥖 Grab Quick Tapa (-€4, +30 🍽️)',
    },
    yue: {
      title: '街頭小食桶',
      meaning: '肚餓呀？食件快手 Tapas 再繼續行廣場啦！',
      desc: '只係 €4（唔夠錢街坊仲會免費請你試食！），回復飽肚 +30 🍽️ 同心情 +8 😊。',
      actionLabel: '🥖 食件小食 (-€4, +30 🍽️)',
    },
    es: {
      title: 'Barril de Tapas',
      meaning: '¡Un bocado rápido para recuperar energía en la plaza!',
      desc: 'Cuesta €4 (muestra gratis si no tienes monedas). +30 🍽️ Hambre y +8 😊 Ánimo.',
      actionLabel: '🥖 Tomar Tapa (-€4, +30 🍽️)',
    },
  },

  notice_board: {
    titleEs: 'Tablón de la Plaza',
    spanishLine: '¡Fiesta esta semana en La Plaza del Sol! Don Ramiro busca las mejores tapas del barrio.',
    en: {
      title: 'Plaza Notice Board',
      meaning: 'Fiesta this week on La Plaza del Sol! Don Ramiro is hunting for the best tapas in the barrio.',
      desc: 'Check back as new neighbors, shops, and daily quests arrive in future blocks!',
      actionLabel: null,
    },
    yue: {
      title: '廣場告示板',
      meaning: '今個禮拜陽光廣場搞大慶典！食評家 Don Ramiro 搵緊全區最好食嘅 Tapas！',
      desc: '之後嘅更新會有更多街坊、新店舖同日常任務貼喺度！',
      actionLabel: null,
    },
    es: {
      title: 'Tablón de la Plaza',
      meaning: 'Noticias y avisos de los vecinos de Barrio del Sol.',
      desc: '¡Don Ramiro visita el mercado esta semana! Practica tu español en el puesto.',
      actionLabel: null,
    },
  },

  street_sign_east: {
    titleEs: 'Señal del Barrio',
    spanishLine: 'Hacia el Café, el Parque y el Metro — ¡Próximamente nuevas calles del barrio!',
    en: {
      title: 'Neighborhood Signpost',
      meaning: 'Toward the Café, Park & Metro — New neighborhood streets coming soon!',
      desc: 'This cobblestone lane connects Barrio del Sol to future playable blocks.',
      actionLabel: null,
    },
    yue: {
      title: '社區路牌',
      meaning: '前往咖啡館、公園同地鐵站 → 新街道快將開放！',
      desc: '呢條石板路將會連接去之後更新嘅新街區同店舖。',
      actionLabel: null,
    },
    es: {
      title: 'Señal del Barrio',
      meaning: 'Hacia el Café y el Metro → Próximamente.',
      desc: 'Esta calle empedrada conectará con los próximos bloques de Barrio del Sol.',
      actionLabel: null,
    },
  },
});

export function bt(lang, key, params = {}) {
  const code = normalizeLang(lang);
  const table = BARRIO_UI_STRINGS[code] || BARRIO_UI_STRINGS.en;
  const raw = table[key] ?? BARRIO_UI_STRINGS.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
}

export function getTimeOfDayLabel(lang, timeOfDay) {
  const code = normalizeLang(lang);
  return TIME_OF_DAY_LABELS[timeOfDay]?.[code] || timeOfDay;
}

export function getBarrioObjectCopy(lang, objectId) {
  const code = normalizeLang(lang);
  const entry = BARRIO_OBJECT_COPY[objectId];
  if (!entry) return null;
  const loc = entry[code] || entry.en;
  return {
    id: objectId,
    titleEs: entry.titleEs,
    spanishLine: entry.spanishLine,
    title: loc.title,
    meaning: loc.meaning,
    desc: loc.desc,
    actionLabel: loc.actionLabel,
  };
}
