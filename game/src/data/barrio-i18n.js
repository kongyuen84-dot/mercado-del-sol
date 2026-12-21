/**
 * Barrio del Sol — Trilingual Neighborhood Localization (English / Hong Kong Cantonese 廣東話 / Español)
 * Covers Barrio HUD, Mini Create-a-Sim, Time-of-Day, and all interactive plaza objects.
 */

import { normalizeLang } from './i18n.js';
import { APARTMENT_FURNITURE_MAP, APARTMENT_WALL_STYLE_MAP } from '../world/apartment-map.js';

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
    'inspect.tapPrompt': 'Tap to interact',
    'inspect.shiftReady': 'Ready for Stall Day {day} shift!',
    'inspect.lowEnergyWarn': 'Too tired ({energy}/100 ⚡)! Rest on a sunny plaza bench first.',

    'apt.title': 'Tu Apartamento',
    'apt.backToPlaza': '← Plaza',
    'apt.entering': 'Home sweet home — ¡Bienvenido a tu apartamento!',
    'apt.exiting': 'Stepping back out into sunlit Barrio del Sol!',
    'apt.sleepDone': '¡Buenos días! Day {day} begins — Energy 100 ⚡, Mood +15 😊!',
    'apt.snackDone': 'Warm homemade breakfast! +35 🥖 Hunger, +8 😊 Mood.',
    'apt.footerDesktop': 'WASD / Arrows or Tap to walk · Space / E to use bed, kitchen, mirror & mail · 🪑 Decorate',
    'apt.footerCompact': 'Tap to walk · Use bed, kitchen, mirror or 🪑 Decorate',

    'decor.btn': '🪑 Decorate',
    'decor.doneBtn': '✓ Done',
    'decor.tabOwned': 'My Furniture',
    'decor.tabCatalog': 'Home Catalog',
    'decor.tabWalls': 'Wallpaper',
    'decor.hintSelect': 'Pick an item below, then tap a green floor tile to place it.',
    'decor.hintPlace': 'Tap any green floor tile to place {item} · Tap placed items to pick up.',
    'decor.hintPickup': 'Tap any placed furniture on the floor to pick it back up.',
    'decor.placedCount': 'In bag: {count}',
    'decor.allPlaced': 'All placed',
    'decor.buyBtn': 'Buy €{price}',
    'decor.ownedBadge': 'Owned ({count})',
    'decor.placedToast': 'Placed {item}!',
    'decor.pickedToast': 'Picked up {item} into bag.',
    'decor.boughtToast': 'Bought {item} (-€{price})! Tap a green tile to place it.',
    'decor.noCoinsToast': 'Need €{price} to buy {item}. Run a stall shift to earn more!',
    'decor.invalidTile': 'Can’t place there — pick a green open floor tile.',
    'decor.wallChanged': 'Wallpaper updated to {wall}!',

    'mail.badge': '✉ Postcard · Day {day}',
    'mail.from': 'From: {sender}',
    'mail.closeBtn': 'Keep Postcard',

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
    'inspect.tapPrompt': '撳一下互動',
    'inspect.shiftReady': '準備好開檔（第 {day} 日營業）！',
    'inspect.lowEnergyWarn': '太攰啦（精力 {energy}/100 ⚡）！先去廣場長櫈坐低唞吓啦。',

    'apt.title': '你嘅屋企',
    'apt.backToPlaza': '← 返廣場',
    'apt.entering': '返到屋企啦！休息或者佈置間房都得！',
    'apt.exiting': '出返去陽光廣場啦！',
    'apt.sleepDone': '早晨！第 {day} 日開始啦 — 精力補滿 100 ⚡，心情 +15 😊！',
    'apt.snackDone': '自己整份熱辣辣家常早餐！飽肚 +35 🥖，心情 +8 😊。',
    'apt.footerDesktop': '用 WASD / 方向鍵或撳地板行路 · Space / E 用床、廚房、全身鏡同信枱 · 🪑 佈置屋企',
    'apt.footerCompact': '撳地板行路・撳傢俬互動或 🪑 佈置屋企',

    'decor.btn': '🪑 佈置屋企',
    'decor.doneBtn': '✓ 搞掂',
    'decor.tabOwned': '我嘅傢俬',
    'decor.tabCatalog': '傢俬目錄',
    'decor.tabWalls': '牆紙顏色',
    'decor.hintSelect': '揀一件傢俬，再撳綠色格仔擺放；撳已擺傢俬可以收起。',
    'decor.hintPlace': '撳綠色格仔擺放「{item}」・撳已擺傢俬可以收返入袋。',
    'decor.hintPickup': '撳地下已擺好嘅傢俬就可以收返入袋。',
    'decor.placedCount': '袋入面：{count}',
    'decor.allPlaced': '已擺晒',
    'decor.buyBtn': '買 €{price}',
    'decor.ownedBadge': '已有 ({count})',
    'decor.placedToast': '擺好咗「{item}」！',
    'decor.pickedToast': '收返「{item}」入袋。',
    'decor.boughtToast': '買咗「{item}」（-€{price}）！撳綠色格仔即刻擺出嚟！',
    'decor.noCoinsToast': '唔夠錢買「{item}」（需要 €{price}），去開檔賺返啲先！',
    'decor.invalidTile': '呢格擺唔到呀，揀綠色空位格仔啦！',
    'decor.wallChanged': '換咗新牆紙：{wall}！',

    'mail.badge': '✉ 街坊明信片 · 第 {day} 日',
    'mail.from': '寄件人：{sender}',
    'mail.closeBtn': '收好明信片',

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
    'inspect.tapPrompt': 'Toca para interactuar',
    'inspect.shiftReady': '¡Listo para el Día {day} del puesto!',
    'inspect.lowEnergyWarn': '¡Demasiado cansado ({energy}/100 ⚡)! Descansa en un banco primero.',

    'apt.title': 'Tu Apartamento',
    'apt.backToPlaza': '← Plaza',
    'apt.entering': '¡Hogar dulce hogar! Bienvenido a tu apartamento.',
    'apt.exiting': '¡De vuelta a La Plaza del Sol!',
    'apt.sleepDone': '¡Buenos días! Empieza el Día {day} — Energía 100 ⚡, Ánimo +15 😊.',
    'apt.snackDone': '¡Rico desayuno casero! +35 🥖 Hambre, +8 😊 Ánimo.',
    'apt.footerDesktop': 'WASD / Flechas o Clic para caminar · Espacio / E para usar muebles · 🪑 Decorar',
    'apt.footerCompact': 'Toca para caminar · Usa muebles o 🪑 Decorar',

    'decor.btn': '🪑 Decorar',
    'decor.doneBtn': '✓ Listo',
    'decor.tabOwned': 'Mis Muebles',
    'decor.tabCatalog': 'Catálogo',
    'decor.tabWalls': 'Paredes',
    'decor.hintSelect': 'Elige un mueble y toca una casilla verde para colocarlo.',
    'decor.hintPlace': 'Toca una casilla verde para poner {item} · Toca muebles para recogerlos.',
    'decor.hintPickup': 'Toca cualquier mueble colocado para guardarlo de nuevo.',
    'decor.placedCount': 'Disponibles: {count}',
    'decor.allPlaced': 'Colocado',
    'decor.buyBtn': 'Comprar €{price}',
    'decor.ownedBadge': 'Tuyo ({count})',
    'decor.placedToast': '¡Colocaste {item}!',
    'decor.pickedToast': 'Guardaste {item}.',
    'decor.boughtToast': '¡Compraste {item} (-€{price})! Toca una casilla verde para colocarlo.',
    'decor.noCoinsToast': 'Necesitas €{price} para {item}. ¡Abre el puesto para ganar más!',
    'decor.invalidTile': 'Ahí no cabe — elige una casilla verde libre.',
    'decor.wallChanged': '¡Pared cambiada a {wall}!',

    'mail.badge': '✉ Postal · Día {day}',
    'mail.from': 'De: {sender}',
    'mail.closeBtn': 'Guardar Postal',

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
    spanishLine: '¡Bienvenido a casa! Entra a descansar, cocinar y decorar tu apartamento.',
    en: {
      title: 'Your Apartment',
      meaning: 'Welcome home! Step inside to sleep, cook a free snack, and decorate your room.',
      desc: 'Recharge Energy to 100% in bed, read daily Spanish postcards, and arrange furniture!',
      actionLabel: '🏠 Enter Apartment',
    },
    yue: {
      title: '你嘅屋企（公寓）',
      meaning: '歡迎返屋企！入去瞓覺回滿精力、免費煮嘢食同佈置間房啦！',
      desc: '入屋可以上床瞓到聽朝、睇街坊寄嚟嘅西班牙文明信片，仲可以自由擺傢俬！',
      actionLabel: '🏠 入屋休息',
    },
    es: {
      title: 'Tu Apartamento',
      meaning: '¡Tu hogar soleado en Barrio del Sol!',
      desc: 'Duerme para recuperar 100% de energía, cocina gratis, lee postales y decora tu piso.',
      actionLabel: '🏠 Entrar en casa',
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

export const APARTMENT_OBJECT_COPY = Object.freeze({
  la_cama: {
    titleEs: 'La Cama',
    spanishLine: '¡A dormir! Mañana te espera un día soleado en la plaza.',
    en: {
      title: 'Cozy Bed',
      meaning: 'Time to sleep! A sunny new day on the plaza awaits tomorrow.',
      desc: 'Rest until morning: Energy → 100 ⚡, Mood +15 😊, Hunger -10, advances to next Day.',
      actionLabel: '🌙 Sleep Until Morning (100 ⚡)',
    },
    yue: {
      title: '溫馨睡床',
      meaning: '早唞啦！聽朝又有個陽光普照嘅新一日等緊你！',
      desc: '瞓到聽朝：精力補滿 100 ⚡、心情 +15 😊、飽肚 -10，並推進到下一日朝早。',
      actionLabel: '🌙 瞓覺到聽朝 (100 ⚡)',
    },
    es: {
      title: 'La Cama',
      meaning: 'Duerme bien y despierta con toda la energía.',
      desc: 'Energía → 100 ⚡, Ánimo +15 😊, Hambre -10 y pasa a la mañana siguiente.',
      actionLabel: '🌙 Dormir hasta mañana (100 ⚡)',
    },
  },

  la_cocina: {
    titleEs: 'La Cocina',
    spanishLine: '¡Qué bien huele! Preparo pan tostado y café caliente en mi cocina.',
    en: {
      title: 'Home Kitchenette',
      meaning: 'Smells great! I’m making toasted bread and hot coffee in my kitchen.',
      desc: 'Free home cooking anytime: Hunger +35 🥖, Mood +8 😊, Energy -4 ⚡.',
      actionLabel: '🍳 Cook Free Home Snack (+35 🥖)',
    },
    yue: {
      title: '屋企小廚房',
      meaning: '好香呀！喺自己廚房整份烘多士同熱咖啡先！',
      desc: '返屋企免費煮食：飽肚 +35 🥖、心情 +8 😊、精力 -4 ⚡。',
      actionLabel: '🍳 免費煮家常小食 (+35 🥖)',
    },
    es: {
      title: 'La Cocina',
      meaning: 'Prepara algo rico y gratis en casa.',
      desc: 'Hambre +35 🥖, Ánimo +8 😊 y Energía -4 ⚡.',
      actionLabel: '🍳 Cocinar algo casero (+35 🥖)',
    },
  },

  el_espejo: {
    titleEs: 'El Espejo',
    spanishLine: 'Me miro en el espejo antes de bajar a La Plaza del Sol.',
    en: {
      title: 'Standing Mirror',
      meaning: 'I look in the mirror before heading down to La Plaza del Sol.',
      desc: 'Change your hairstyle, outfit color, or name whenever you feel like a fresh look!',
      actionLabel: '🪞 Customize My Look',
    },
    yue: {
      title: '全身鏡',
      meaning: '落陽光廣場之前，照吓鏡執靚個樣先！',
      desc: '隨時都可以換新髮型、新衫色或者改名！',
      actionLabel: '🪞 照鏡換造型',
    },
    es: {
      title: 'El Espejo',
      meaning: 'Cambia tu peinado, camiseta o nombre cuando quieras.',
      desc: 'Abre el editor de personaje con vista previa en vivo.',
      actionLabel: '🪞 Cambiar mi estilo',
    },
  },

  el_correo: {
    titleEs: 'El Correo',
    spanishLine: '¡Mira! Hay una postal en español de tus vecinos del barrio.',
    en: {
      title: 'Daily Mail Table',
      meaning: 'Look! There’s a Spanish postcard from your neighbors in the barrio.',
      desc: 'Read today’s neighbor note, hear native Spanish, and collect Cuaderno words.',
      actionLabel: '✉ Read Today’s Postcard',
    },
    yue: {
      title: '屋企信枱',
      meaning: '睇吓！街坊寄咗張西班牙文明信片俾你呀！',
      desc: '每日都會收到唔同街坊嘅問候信，可以聽發音兼儲《市場筆記》！',
      actionLabel: '✉ 睇今日街坊明信片',
    },
    es: {
      title: 'El Correo',
      meaning: 'Postales diarias en español de los vecinos de la plaza.',
      desc: 'Lee la postal de hoy y practica nuevas expresiones.',
      actionLabel: '✉ Leer postal de hoy',
    },
  },

  la_puerta: {
    titleEs: 'La Puerta',
    spanishLine: 'Abro la puerta y salgo a la plaza soleada.',
    en: {
      title: 'Front Door (To Plaza)',
      meaning: 'I open the door and step out onto the sunlit plaza.',
      desc: 'Head back outside to walk Barrio del Sol or run your Mercado del Sol stall.',
      actionLabel: '☀ Step Out to Plaza',
    },
    yue: {
      title: '屋企大門（返廣場）',
      meaning: '推開大門，出返去陽光普照嘅廣場！',
      desc: '出門口返去陽光社區散步或者去市集開檔。',
      actionLabel: '☀ 出門口去廣場',
    },
    es: {
      title: 'La Puerta',
      meaning: 'Vuelve a la plaza soleada del barrio.',
      desc: 'Sal a pasear o abre tu puesto en Mercado del Sol.',
      actionLabel: '☀ Salir a la Plaza',
    },
  },
});

export const DAILY_MAIL_LETTERS = Object.freeze([
  Object.freeze({
    id: 'mail-1',
    sender: 'Doña Carmen',
    vocabKey: 'plaza',
    spanish: '¡Bienvenido al barrio, vecino! Tu café con leche alegra toda la plaza. ¡Pasa a saludar cuando quieras!',
    en: 'Welcome to the neighborhood, neighbor! Your café con leche brightens the whole plaza. Drop by to say hi anytime!',
    yue: '歡迎搬嚟我哋社區呀，鄰居！你沖嘅鮮奶咖啡令成個廣場都充滿生氣，得閒隨時過嚟傾偈呀！',
  }),
  Object.freeze({
    id: 'mail-2',
    sender: 'Mateo',
    vocabKey: 'churro',
    spanish: '¡Hola! Estudié toda la mañana, pero tus churros calientes con azúcar me salvaron el día. ¡Gracias, chef!',
    en: 'Hey! I studied all morning, and your hot churros with sugar totally saved my day. Thanks, chef!',
    yue: '哈囉！我溫咗成朝書，好彩食到你整嘅熱辣辣糖油條先頂得住，唔該晒大廚！',
  }),
  Object.freeze({
    id: 'mail-3',
    sender: 'Lucía',
    vocabKey: 'fuente',
    spanish: 'Hoy pinté la fuente del sol al atardecer. Si pones una planta y una lámpara en tu piso, ¡quedará precioso!',
    en: 'Today I painted the plaza fountain at sunset. If you put a plant and a lamp in your apartment, it’ll look gorgeous!',
    yue: '今日黃昏我畫咗張噴水池風景畫！你喺屋企擺盆橄欖樹同盞座枱燈，一定超溫馨超靚！',
  }),
  Object.freeze({
    id: 'mail-4',
    sender: 'Diego',
    vocabKey: 'descansar',
    spanish: '¡Buenas, amigo! Después de un turno largo, recuerda descansar en casa y dormir bien. ¡Nos vemos con música!',
    en: 'Hey friend! After a busy shift, remember to rest at home and sleep well. See you out there with music!',
    yue: '老友你好！做完旺場檔口記得返屋企唞吓、瞓個靚覺，聽日廣場見，我彈結他俾你聽！',
  }),
  Object.freeze({
    id: 'mail-5',
    sender: 'Don Ramiro (VIP)',
    vocabKey: 'puesto',
    spanish: 'Estimado chef: su puesto Mercado del Sol tiene el mejor aroma del barrio. ¡Volveré pronto para probar más tapas!',
    en: 'Dear chef: your stall Mercado del Sol has the finest aroma in the neighborhood. I’ll return soon to taste more tapas!',
    yue: '親愛嘅大廚：你間「太陽市集」檔口係全區最香最出色嘅！我好快會再嚟試多幾款招牌 Tapas！',
  }),
]);

export function getApartmentObjectCopy(lang, objectId) {
  const code = normalizeLang(lang);
  const entry = APARTMENT_OBJECT_COPY[objectId];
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

export function getDailyMailCopy(lang, worldDay = 1) {
  const code = normalizeLang(lang);
  const idx = (Math.max(1, Math.trunc(Number(worldDay) || 1)) - 1) % DAILY_MAIL_LETTERS.length;
  const letter = DAILY_MAIL_LETTERS[idx];
  return {
    id: letter.id,
    sender: letter.sender,
    vocabKey: letter.vocabKey,
    spanish: letter.spanish,
    meaning: code === 'yue' ? letter.yue : code === 'es' ? '' : letter.en,
    day: Math.max(1, Math.trunc(Number(worldDay) || 1)),
  };
}

export function getFurnitureLabel(lang, itemId) {
  const code = normalizeLang(lang);
  const item = APARTMENT_FURNITURE_MAP[itemId];
  if (!item) return itemId;
  if (code === 'yue') return item.yue;
  if (code === 'es') return item.spanish;
  return item.en;
}

export function getWallStyleLabel(lang, styleId) {
  const code = normalizeLang(lang);
  const style = APARTMENT_WALL_STYLE_MAP[styleId];
  if (!style) return styleId;
  return style[code] || style.en;
}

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
