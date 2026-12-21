/**
 * Mercado del Sol — Authentic Spanish Curriculum, Order Generator & Trilingual Cuaderno Glossary
 * 100% deterministic (uses caller-supplied seeded RNG), headless-safe ES module.
 * Customer orders stay 100% authentic Spanish with clean EN + Hong Kong Cantonese (廣東話) glosses.
 */

import {
  INGREDIENTS,
  MODIFIERS,
  TEMP_STATES,
  SIZES,
  SERVING_STYLES,
  KNOWLEDGE_RULE_IDS,
  MISMATCH_REASONS,
  DAY_CONFIGS,
  HINT_LEVELS,
} from '../engine/contract.js';

export const CUADERNO_GLOSSARY = Object.freeze({
  // Nouns
  cafe: {
    key: 'cafe',
    spanish: 'el café',
    english: 'coffee',
    en: 'coffee',
    yue: '咖啡',
    noteEn: 'Masculine noun — served hot by default unless asked frío.',
    noteYue: '陽性名詞，預設熱飲，聽到 frío 先要入雪櫃。',
    category: 'drink',
    exampleEs: 'Un café con leche, por favor.',
  },
  agua: {
    key: 'agua',
    spanish: 'el agua (f.)',
    english: 'water (takes "el/un" + fem. adj.)',
    en: 'water',
    yue: '清水',
    noteEn: 'Feminine noun using "el/un" in singular, yet feminine adjectives ("un agua fría").',
    noteYue: '陰性名詞，單數用 el/un 但形容詞仍然用陰性（un agua fría 凍水）。',
    category: 'drink',
    exampleEs: 'Un agua fría con hielo.',
  },
  zumo: {
    key: 'zumo',
    spanish: 'el zumo',
    english: 'orange juice',
    en: 'orange juice',
    yue: '橙汁',
    noteEn: 'Spain Spanish for juice (in Latin America: jugo).',
    noteYue: '西班牙本地叫果汁做 zumo（拉美多數叫 jugo）。',
    category: 'drink',
    exampleEs: 'Dos zumos fríos, por favor.',
  },
  churro: {
    key: 'churro',
    spanish: 'el churro',
    english: 'churro',
    en: 'churro',
    yue: '西班牙油條',
    noteEn: 'Crispy fried dough pastry — delicious hot (caliente) & sweet (con azúcar / dulce).',
    noteYue: '香脆西班牙油條，熱辣辣（caliente）配糖（dulce）最正！',
    category: 'bakery',
    exampleEs: 'Dos churros calientes con azúcar.',
  },
  pan: {
    key: 'pan',
    spanish: 'el pan',
    english: 'bread / toast',
    en: 'bread / toast',
    yue: '麵包 / 多士',
    noteEn: 'Plural adds -es (pan → panes); grill on the Plancha for pan tostado.',
    noteYue: '眾數加 -es（panes）；擺上煎板就變烘脆多士（pan tostado）。',
    category: 'bakery',
    exampleEs: 'Un pan tostado con aceite.',
  },
  tortilla: {
    key: 'tortilla',
    spanish: 'la tortilla',
    english: 'Spanish potato omelette',
    en: 'Spanish potato omelette',
    yue: '西班牙薯仔蛋餅',
    noteEn: 'Spain’s famous debate: con cebolla (with onion) or sin cebolla (without)!',
    noteYue: '西班牙經典爭論：蛋餅究竟加唔加洋蔥（con / sin cebolla）！',
    category: 'tapas',
    exampleEs: 'Una tortilla caliente sin cebolla.',
  },
  gazpacho: {
    key: 'gazpacho',
    spanish: 'el gazpacho',
    english: 'chilled tomato soup',
    en: 'chilled tomato soup',
    yue: '安達盧西亞番茄冷湯',
    noteEn: 'Classic Andalusian summer soup — always chilled in the Cooler (frío).',
    noteYue: '西班牙南部夏日名菜，一定要放雪櫃雪凍（frío）先上枱！',
    category: 'tapas',
    exampleEs: 'Un gazpacho frío con aceite.',
  },
  chorizo: {
    key: 'chorizo',
    spanish: 'el chorizo',
    english: 'spiced pork sausage',
    en: 'spiced pork sausage',
    yue: '西班牙紅椒香腸',
    noteEn: 'Paprika-spiced sausage — sizzle on the Plancha for chorizo asado.',
    noteYue: '紅椒粉醃製香腸，放上煎板香煎（asado）最香口。',
    category: 'tapas',
    exampleEs: 'Un chorizo asado y picante.',
  },
  queso: {
    key: 'queso',
    spanish: 'el queso',
    english: 'Manchego cheese',
    en: 'Manchego cheese',
    yue: '曼徹格芝士',
    noteEn: 'Firm Spanish sheep cheese — great plain, with olive oil, or grilled (asado).',
    noteYue: '西班牙經典羊奶芝士，配橄欖油或香煎（asado）都一流。',
    category: 'tapas',
    exampleEs: 'Un queso asado, para aquí.',
  },
  jamon: {
    key: 'jamon',
    spanish: 'el jamón',
    english: 'cured ham',
    en: 'cured ham',
    yue: '西班牙風乾火腿',
    noteEn: 'Plural drops the accent and adds -es: jamón → jamones.',
    noteYue: '眾數甩重音符號加 -es：jamón → jamones。',
    category: 'tapas',
    exampleEs: 'Un jamón grande para llevar.',
  },

  // Quantities
  un_una: {
    key: 'un_una',
    spanish: 'un / una',
    english: 'one / a (m. / f.)',
    en: 'one / a (m. / f.)',
    yue: '一（陽性 un / 陰性 una）',
    noteEn: 'Use "un" for masculine nouns (un café) and "una" for feminine (una tortilla).',
    noteYue: '陽性名詞用 un（un café），陰性用 una（una tortilla）。',
    category: 'quantity',
    exampleEs: 'Un café y una tortilla.',
  },
  dos: {
    key: 'dos',
    spanish: 'dos',
    english: 'two',
    en: 'two',
    yue: '二（兩份 / 兩杯）',
    noteEn: 'Invariable for gender; pairs with plural nouns (dos churros, dos aguas).',
    noteYue: '唔分陰陽性，後面跟眾數名詞（dos churros、dos aguas）。',
    category: 'quantity',
    exampleEs: 'Dos churros, por favor.',
  },
  tres: {
    key: 'tres',
    spanish: 'tres',
    english: 'three',
    en: 'three',
    yue: '三（三份 / 三杯）',
    noteEn: 'Pairs with plural nouns — watch your tray slots!',
    noteYue: '配眾數名詞，記得睇實托盤夠唔夠位裝！',
    category: 'quantity',
    exampleEs: 'Tres panes tostados.',
  },

  // Thermal & Cooking States
  frio: {
    key: 'frio',
    spanish: 'frío / fría',
    english: 'cold / chilled',
    en: 'cold / chilled',
    yue: '凍 / 冰凍',
    noteEn: 'Put the item in the Ice Cooler (Nevera). Agrees with gender/number.',
    noteYue: '要放入雪櫃（Nevera）雪凍，字尾會跟名詞陰陽單眾數變化。',
    category: 'thermal',
    exampleEs: 'Un gazpacho frío y un agua fría.',
  },
  caliente: {
    key: 'caliente',
    spanish: 'caliente',
    english: 'hot / warm',
    en: 'hot / warm',
    yue: '熱 / 熱辣辣',
    noteEn: 'Cook on the Plancha — watch the gauge so it doesn’t burn!',
    noteYue: '放上煎板整熱，記得睇實火候唔好燒燶！',
    category: 'thermal',
    exampleEs: 'Una tortilla caliente, por favor.',
  },
  tostado: {
    key: 'tostado',
    spanish: 'tostado',
    english: 'toasted',
    en: 'toasted',
    yue: '烘脆 / 烘多士',
    noteEn: 'Grill bread on the Plancha until golden and crisp.',
    noteYue: '將麵包擺上煎板烘到金黃香脆。',
    category: 'thermal',
    exampleEs: 'Un pan tostado con aceite.',
  },
  asado: {
    key: 'asado',
    spanish: 'asado',
    english: 'grilled / roasted',
    en: 'grilled / roasted',
    yue: '香煎 / 燒烤',
    noteEn: 'Sizzle chorizo or cheese on the Plancha until ready.',
    noteYue: '將香腸或者芝士放上鐵板煎香。',
    category: 'thermal',
    exampleEs: 'Dos chorizos asados.',
  },

  // Modifiers & Flavor
  con: {
    key: 'con',
    spanish: 'con',
    english: 'with',
    en: 'with',
    yue: '加 / 配（有）',
    noteEn: 'Add the named condiment to the selected tray item.',
    noteYue: '表示「加 / 要」某種配料，記得撳對應調味碗。',
    category: 'modifier',
    exampleEs: 'Un café con leche.',
  },
  sin: {
    key: 'sin',
    spanish: 'sin',
    english: 'without',
    en: 'without',
    yue: '走 / 唔要（無）',
    noteEn: 'Do NOT add this condiment — great for "sin cebolla" or "sin azúcar"!',
    noteYue: '即係茶餐廳講嘅「走青 / 走冰 / 走甜」——千祈唔好落！',
    category: 'modifier',
    exampleEs: 'Una tortilla sin cebolla.',
  },
  leche: {
    key: 'leche',
    spanish: 'la leche',
    english: 'milk',
    en: 'milk',
    yue: '鮮奶',
    noteEn: 'Classic café pairing: un café con leche.',
    noteYue: '西班牙早餐必點：un café con leche（鮮奶咖啡）。',
    category: 'modifier',
    exampleEs: 'Un café grande con leche.',
  },
  azucar: {
    key: 'azucar',
    spanish: 'el azúcar',
    english: 'sugar',
    en: 'sugar',
    yue: '糖',
    noteEn: 'Used for coffee, juice, or dusting hot churros.',
    noteYue: '可以落咖啡、橙汁，或者灑喺熱辣辣油條面頭。',
    category: 'modifier',
    exampleEs: 'Un café sin azúcar.',
  },
  hielo: {
    key: 'hielo',
    spanish: 'el hielo',
    english: 'ice',
    en: 'ice',
    yue: '冰塊',
    noteEn: 'Notice the silent "h" in hielo (pronounced YEH-loh).',
    noteYue: '注意 h 唔發音！讀「ye-lo」，加冰就係 con hielo。',
    category: 'modifier',
    exampleEs: 'Un zumo frío con hielo.',
  },
  cebolla: {
    key: 'cebolla',
    spanish: 'la cebolla',
    english: 'onion',
    en: 'onion',
    yue: '洋蔥',
    noteEn: 'The double "ll" sounds like "y": seh-BOH-yah.',
    noteYue: '兩個 l 讀 y 音（se-bo-ya），常配蛋餅同番茄冷湯。',
    category: 'modifier',
    exampleEs: 'Una tortilla con cebolla.',
  },
  salsa_picante: {
    key: 'salsa_picante',
    spanish: 'picante / salsa picante',
    english: 'spicy / hot sauce',
    en: 'spicy / hot sauce',
    yue: '辣 / 辣醬',
    noteEn: 'Add spicy brava sauce whenever you hear "picante"!',
    noteYue: '見到 picante 或者 salsa picante 就要加辣醬！',
    category: 'modifier',
    exampleEs: 'Un chorizo asado picante.',
  },
  dulce: {
    key: 'dulce',
    spanish: 'dulce',
    english: 'sweet (with sugar)',
    en: 'sweet (with sugar)',
    yue: '甜味（加糖）',
    noteEn: 'Means sweet — add azúcar (sugar) to fulfill "dulce"!',
    noteYue: '即係甜味——見到 dulce 記得加糖（azúcar）！',
    category: 'modifier',
    exampleEs: 'Dos churros dulces.',
  },
  aceite: {
    key: 'aceite',
    spanish: 'el aceite',
    english: 'olive oil',
    en: 'olive oil',
    yue: '橄欖油',
    noteEn: 'Liquid gold of Spain — drizzled on toast, tapas, and gazpacho.',
    noteYue: '西班牙靈魂調味，淋喺烘麵包、芝士同冷湯超香！',
    category: 'modifier',
    exampleEs: 'Pan tostado con aceite.',
  },

  // Sizes & Serving Style
  pequeno: {
    key: 'pequeno',
    spanish: 'pequeño / pequeña',
    english: 'small',
    en: 'small',
    yue: '細份 / 細杯',
    noteEn: 'Switch item size to Small (Pequeño). Note the ñ sound ("ny").',
    noteYue: '揀「細份」；ñ 讀類似廣東話「捏」嘅鼻音（pe-ke-nyo）。',
    category: 'size',
    exampleEs: 'Un café pequeño, por favor.',
  },
  grande: {
    key: 'grande',
    spanish: 'grande',
    english: 'large',
    en: 'large',
    yue: '大份 / 大杯',
    noteEn: 'Switch item size to Large (Grande). Same form for m. & f.',
    noteYue: '揀「大份」，陰陽性同形，眾數係 grandes。',
    category: 'size',
    exampleEs: 'Un zumo grande frío.',
  },
  para_aqui: {
    key: 'para_aqui',
    spanish: 'para aquí',
    english: 'for here (plate)',
    en: 'for here (plate)',
    yue: '堂食（瓷碟）',
    noteEn: 'Serve on the ceramic Talavera plate.',
    noteYue: '堂食——用西班牙藍白瓷碟上枱。',
    category: 'service',
    exampleEs: 'Una tortilla, para aquí.',
  },
  para_llevar: {
    key: 'para_llevar',
    spanish: 'para llevar',
    english: 'to go (paper bag)',
    en: 'to go (paper bag)',
    yue: '外賣（紙袋）',
    noteEn: 'Switch the tray to the kraft paper takeaway bag.',
    noteYue: '外賣拎走——記得轉做牛皮紙袋！',
    category: 'service',
    exampleEs: 'Dos churros, para llevar.',
  },

  // Everyday Expressions
  por_favor: {
    key: 'por_favor',
    spanish: 'por favor',
    english: 'please',
    en: 'please',
    yue: '唔該 / 請',
    noteEn: 'The golden politeness phrase in every Spanish market.',
    noteYue: '西班牙最萬用禮貌用語，好似廣東話嘅「唔該」！',
    category: 'expression',
    exampleEs: 'Un café, por favor.',
  },
  perdon: {
    key: 'perdon',
    spanish: '¿Perdón?',
    english: 'Excuse me? / Say again?',
    en: 'Excuse me? / Say again?',
    yue: '唔好意思？（請再講多次）',
    noteEn: 'Ring the brass bell to slow the patron down and reveal clues.',
    noteYue: '撳銅鈴問多次，客人會放慢語速仲會顯示意思！',
    category: 'expression',
    exampleEs: '¿Perdón? ¿Puede repetir?',
  },

  // Barrio del Sol Neighborhood Vocabulary (Block 1)
  plaza: {
    key: 'plaza',
    spanish: 'la plaza',
    english: 'town square / plaza',
    en: 'town square / plaza',
    yue: '廣場',
    noteEn: 'The social heart of every Spanish neighborhood — La Plaza del Sol.',
    noteYue: '西班牙社區嘅心臟地帶，街坊聚集傾偈嘅陽光廣場。',
    category: 'barrio',
    exampleEs: 'Nos vemos en la plaza del sol.',
  },
  fuente: {
    key: 'fuente',
    spanish: 'la fuente',
    english: 'fountain',
    en: 'fountain',
    yue: '噴水池',
    noteEn: 'Feminine noun; also means "source" or "serving platter" in Spanish.',
    noteYue: '陰性名詞，除咗噴水池之外亦可以解作「泉源」。',
    category: 'barrio',
    exampleEs: 'El agua fresca de la fuente.',
  },
  banco: {
    key: 'banco',
    spanish: 'el banco',
    english: 'bench (also: bank)',
    en: 'bench',
    yue: '長櫈',
    noteEn: 'In a plaza it means "bench" — sit to recharge your Energy!',
    noteYue: '喺廣場解作「長櫈」（同一隻字亦解作「銀行」），坐低可以回精力！',
    category: 'barrio',
    exampleEs: 'Descanso un momento en el banco.',
  },
  puesto: {
    key: 'puesto',
    spanish: 'el puesto',
    english: 'market stall / kiosk',
    en: 'market stall',
    yue: '市集檔口',
    noteEn: 'Your own tapas & café stall in Mercado del Sol.',
    noteYue: '指市集入面嘅攤檔，即係你自己經營嘅 Tapas 檔口！',
    category: 'barrio',
    exampleEs: 'Abro mi puesto de tapas cada mañana.',
  },
  apartamento: {
    key: 'apartamento',
    spanish: 'el apartamento',
    english: 'apartment / flat',
    en: 'apartment',
    yue: '公寓 / 屋企',
    noteEn: 'In Spain, people also say "el piso" for an apartment.',
    noteYue: '西班牙文公寓叫 apartamento，當地人日常亦好常講 el piso。',
    category: 'barrio',
    exampleEs: 'Mi apartamento está cerca de la plaza.',
  },
  tienda: {
    key: 'tienda',
    spanish: 'la tienda',
    english: 'shop / store',
    en: 'shop / store',
    yue: '舖頭 / 雜貨舖',
    noteEn: 'Everyday word for any neighborhood shop — La Tienda del Sol.',
    noteYue: '日常解作「商店 / 舖頭」，例如太陽雜貨舖 La Tienda del Sol。',
    category: 'barrio',
    exampleEs: 'Compro muebles en la tienda del barrio.',
  },
  tablon: {
    key: 'tablon',
    spanish: 'el tablón',
    english: 'notice board / bulletin board',
    en: 'notice board',
    yue: '告示板',
    noteEn: 'Short for "tablón de anuncios" — check it for barrio news.',
    noteYue: '全寫係 tablón de anuncios，街坊睇社區消息同活動嘅告示板。',
    category: 'barrio',
    exampleEs: 'Hay una fiesta en el tablón de la plaza.',
  },
  descansar: {
    key: 'descansar',
    spanish: 'descansar',
    english: 'to rest / take a break',
    en: 'to rest',
    yue: '休息 / 唞吓',
    noteEn: 'Regular -ar verb: descansar en el banco (to rest on the bench).',
    noteYue: '規則 -ar 動詞，即係廣東話嘅「唞吓 / 休息」。',
    category: 'barrio',
    exampleEs: 'Necesito descansar un poco al sol.',
  },
  abrir: {
    key: 'abrir',
    spanish: 'abrir',
    english: 'to open',
    en: 'to open',
    yue: '開檔 / 打開',
    noteEn: 'Regular -ir verb: abrir el puesto (to open the stall).',
    noteYue: '常用 -ir 動詞，解作「開門 / 開檔」（abrir el puesto）。',
    category: 'barrio',
    exampleEs: '¡Vamos a abrir el puesto!',
  },
  proximamente: {
    key: 'proximamente',
    spanish: 'próximamente',
    english: 'coming soon',
    en: 'coming soon',
    yue: '快將開幕 / 敬請期待',
    noteEn: 'You’ll spot this sign on new shops and cafés all over Spain!',
    noteYue: '喺西班牙街頭新舖裝修圍板最常見嘅字：「快將開幕」！',
    category: 'barrio',
    exampleEs: 'Nueva cafetería: ¡próximamente!',
  },

  // Tu Apartamento Home Vocabulary (Block 2 — category: 'casa')
  cama: {
    key: 'cama',
    spanish: 'la cama',
    english: 'bed',
    en: 'bed',
    yue: '睡床 / 張床',
    noteEn: 'Feminine noun — sleep in la cama to recharge to 100% Energy and start a fresh morning.',
    noteYue: '陰性名詞——返上床瞓一覺，精力即刻補滿 100% 迎接新一日！',
    category: 'casa',
    exampleEs: 'Voy a la cama a descansar.',
  },
  dormir: {
    key: 'dormir',
    spanish: 'dormir',
    english: 'to sleep',
    en: 'to sleep',
    yue: '瞓覺',
    noteEn: 'Stem-changing verb (o → ue): "duermo bien" (I sleep well).',
    noteYue: '詞幹變化動詞（o → ue）：duermo（我瞓覺），瞓飽先有精力開檔！',
    category: 'casa',
    exampleEs: 'Necesito dormir para empezar un nuevo día.',
  },
  cocina: {
    key: 'cocina',
    spanish: 'la cocina',
    english: 'kitchen / kitchenette',
    en: 'kitchen',
    yue: '廚房 / 煮食角',
    noteEn: 'Cook a free home snack at la cocina anytime you feel hungry.',
    noteYue: '屋企嘅小廚房，肚餓隨時返嚟免費煮返餐！',
    category: 'casa',
    exampleEs: 'Preparo el desayuno en la cocina.',
  },
  espejo: {
    key: 'espejo',
    spanish: 'el espejo',
    english: 'mirror',
    en: 'mirror',
    yue: '全身鏡 / 塊鏡',
    noteEn: 'Check el espejo inside your apartment to customize your look anytime.',
    noteYue: '照吓屋企塊鏡，隨時可以換新髮型同新衫！',
    category: 'casa',
    exampleEs: 'Me miro en el espejo antes de salir.',
  },
  correo: {
    key: 'correo',
    spanish: 'el correo',
    english: 'mail / postcards',
    en: 'mail / postcards',
    yue: '信件 / 明信片',
    noteEn: 'Check el correo each morning for friendly Spanish postcards from your neighbors.',
    noteYue: '每日記得睇信枱，街坊會寄地道西班牙文明信片俾你！',
    category: 'casa',
    exampleEs: '¡Hay una postal nueva en el correo!',
  },
  puerta: {
    key: 'puerta',
    spanish: 'la puerta',
    english: 'door',
    en: 'door',
    yue: '大門 / 度門',
    noteEn: 'Step onto the doormat by la puerta to head back out onto La Plaza del Sol.',
    noteYue: '行去大門口地墊就可以出返去陽光廣場！',
    category: 'casa',
    exampleEs: 'Abro la puerta hacia la plaza soleada.',
  },
  alfombra: {
    key: 'alfombra',
    spanish: 'la alfombra',
    english: 'rug / carpet',
    en: 'rug / carpet',
    yue: '地氈',
    noteEn: 'A word from Arabic "al-khumra" — place chairs or tables right on top of it!',
    noteYue: '源自阿拉伯文借詞——鋪喺地下，上面仲可以再擺凳同茶几！',
    category: 'casa',
    exampleEs: 'La alfombra del sol da calor al piso.',
  },
  lampara: {
    key: 'lampara',
    spanish: 'la lámpara',
    english: 'lamp',
    en: 'lamp',
    yue: '座枱燈 / 燈',
    noteEn: 'Watch the accent mark on the first "á": LÁM-pa-ra.',
    noteYue: '注意第一個 á 有重音符號（讀 LÁM-pa-ra），夜晚點著超溫馨！',
    category: 'casa',
    exampleEs: 'Enciendo la lámpara cálida por la noche.',
  },
  planta: {
    key: 'planta',
    spanish: 'la planta',
    english: 'plant',
    en: 'plant',
    yue: '盆栽 / 植物',
    noteEn: 'Means both "plant" and "floor/story of a building" (planta baja = ground floor).',
    noteYue: '除咗解「盆栽 / 植物」，仲可以解作「樓層」（planta baja = 地下）！',
    category: 'casa',
    exampleEs: 'Esta planta de olivo alegra el apartamento.',
  },
  silla: {
    key: 'silla',
    spanish: 'la silla',
    english: 'chair',
    en: 'chair',
    yue: '凳 / 木椅',
    noteEn: 'Double "ll" sounds like "y": SEE-yah.',
    noteYue: '兩個 l 讀 y 音（SEE-ya），實木椅係西班牙家居經典！',
    category: 'casa',
    exampleEs: 'Pongo una silla de madera junto a la ventana.',
  },
});

export const GREETINGS_ES = Object.freeze([
  '¡Hola!',
  '¡Buenos días!',
  '¡Buenas!',
  '¡Oye, perdona!',
  '¡Qué buen olor!',
]);

export const VIP_GREETINGS_ES = Object.freeze([
  'Buenas tardes. Soy Don Ramiro.',
  'Veamos la calidad de este puesto...',
  'Me han hablado bien de su plancha.',
]);

export const PRAISE_LINES_ES = Object.freeze([
  { es: '¡Qué rico! ¡Muchas gracias!', en: 'How delicious! Thank you very much!', yue: '好味到爆！唔該晒！' },
  { es: '¡Buenísimo! Volveré pronto.', en: 'So good! I will be back soon.', yue: '超正呀！好快再幫襯！' },
  { es: '¡Perfecto! ¡Qué rápido!', en: 'Perfect! How fast!', yue: '啱晒心水！手腳好快！' },
  { es: '¡Delicioso! ¡Gracias, chef!', en: 'Delicious! Thanks, chef!', yue: '真係好食！多謝大廚！' },
  { es: '¡Estupendo! ¡Hasta luego!', en: 'Wonderful! See you later!', yue: '一流呀！遲啲見！' },
  { es: '¡Mmm, de maravilla!', en: 'Mmm, marvelous!', yue: '嘩，正到無得彈！' },
]);

export const VIP_PRAISE_LINES_ES = Object.freeze([
  {
    es: '¡Exquisito! Cinco estrellas en mi crónica.',
    en: 'Exquisite! Five stars in my review.',
    yue: '極品！我專欄一定俾足五星滿分！',
  },
  {
    es: '¡Magistral! Un verdadero festín en la plaza.',
    en: 'Masterful! A true feast on the plaza.',
    yue: '大師級水準！成個廣場最好食！',
  },
]);

export const ANGRY_LINES_ES = Object.freeze([
  { es: '¡Qué lento! Me voy a otro puesto.', en: 'Too slow! Going to another stall.', yue: '太慢啦！我去隔籬檔買算！' },
  { es: '¡Lo siento, tengo mucha prisa!', en: 'Sorry, I am in a big hurry!', yue: '唔好意思，我趕時間走先啦！' },
  { es: 'Demasiada espera... ¡adiós!', en: 'Too long of a wait... goodbye!', yue: '等太耐喇……拜拜！' },
]);

const ORDER_INTROS = Object.freeze([
  '¡Hola! Quiero {body}, por favor.',
  '¡Buenos días! ¿Me pones {body}?',
  '¡Buenas! Para mí, {body}.',
  'Por favor, {body}.',
  'Ponme {body}, gracias.',
]);

const VIP_INTROS = Object.freeze([
  'A ver... Tráigame {body}, por favor.',
  'Deseo probar {body}. Sin errores.',
  'Para mi crítica: {body}, por favor.',
]);

const EN_NOUNS = Object.freeze({
  cafe: ['coffee', 'coffees'],
  agua: ['water', 'waters'],
  zumo: ['orange juice', 'orange juices'],
  churro: ['churro', 'churros'],
  pan: ['bread', 'breads'],
  tortilla: ['omelette', 'omelettes'],
  gazpacho: ['gazpacho', 'gazpachos'],
  chorizo: ['chorizo', 'chorizos'],
  queso: ['cheese', 'cheeses'],
  jamon: ['cured ham', 'cured hams'],
});

const EN_MODS = Object.freeze({
  leche: 'milk',
  azucar: 'sugar',
  hielo: 'ice',
  cebolla: 'onion',
  salsa_picante: 'spicy sauce',
  aceite: 'olive oil',
});

const YUE_ITEMS = Object.freeze({
  cafe: { clf: '杯', name: '咖啡' },
  agua: { clf: '杯', name: '水' },
  zumo: { clf: '杯', name: '橙汁' },
  churro: { clf: '條', name: '西班牙油條' },
  pan: { clf: '份', name: '麵包' },
  tortilla: { clf: '份', name: '蛋餅' },
  gazpacho: { clf: '碗', name: '番茄冷湯' },
  chorizo: { clf: '條', name: '香腸' },
  queso: { clf: '份', name: '芝士' },
  jamon: { clf: '份', name: '火腿' },
});

const YUE_MODS = Object.freeze({
  leche: '奶',
  azucar: '糖',
  hielo: '冰',
  cebolla: '洋蔥',
  salsa_picante: '辣醬',
  aceite: '橄欖油',
});

const YUE_NUMS = Object.freeze({ 1: '一', 2: '兩', 3: '三' });

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function inflectAdjective(base, gender, plural) {
  if (base === 'caliente') return plural ? 'calientes' : 'caliente';
  if (base === 'grande') return plural ? 'grandes' : 'grande';
  if (base === 'picante') return plural ? 'picantes' : 'picante';
  if (base === 'dulce') return plural ? 'dulces' : 'dulce';
  if (base === 'frio') {
    if (gender === 'f') return plural ? 'frías' : 'fría';
    return plural ? 'fríos' : 'frío';
  }
  if (base === 'pequeno') {
    if (gender === 'f') return plural ? 'pequeñas' : 'pequeña';
    return plural ? 'pequeños' : 'pequeño';
  }
  if (base === 'tostado') {
    if (gender === 'f') return plural ? 'tostadas' : 'tostada';
    return plural ? 'tostados' : 'tostado';
  }
  if (base === 'asado') {
    if (gender === 'f') return plural ? 'asadas' : 'asada';
    return plural ? 'asados' : 'asado';
  }
  return base;
}

function quantityWord(count, ing) {
  if (count === 1) return ing.articleSingular;
  if (count === 2) return 'dos';
  if (count === 3) return 'tres';
  return String(count);
}

/**
 * Formats one required item spec into crisp English meaning gloss.
 */
function formatItemSpecGlossEn(spec) {
  const ing = INGREDIENTS[spec.ingredientId];
  const [sg, pl] = EN_NOUNS[spec.ingredientId] || [ing.english, `${ing.english}s`];
  const parts = [String(spec.count)];

  if (spec.size === SIZES.GRANDE) parts.push('large');
  else if (spec.size === SIZES.PEQUENO) parts.push('small');

  if (spec.temp === TEMP_STATES.COLD) {
    parts.push('cold');
  } else if (spec.temp === TEMP_STATES.HOT && spec.mentionHot !== false) {
    const hw = spec.hotWordEs || ing.hotAdjectiveM;
    parts.push(hw === 'tostado' ? 'toasted' : hw === 'asado' ? 'grilled' : 'hot');
  }

  const extraAdjs = [];
  const conMods = [];
  for (const m of spec.modifiers || []) {
    if (m === 'salsa_picante' && spec.useAdjectiveFlavor) extraAdjs.push('spicy');
    else if (m === 'azucar' && spec.useAdjectiveFlavor) extraAdjs.push('sweet (sugar)');
    else conMods.push(EN_MODS[m] || m);
  }
  for (const adj of extraAdjs) parts.push(adj);
  parts.push(spec.count > 1 ? pl : sg);

  let phrase = parts.join(' ');
  if (conMods.length > 0) phrase += ` w/ ${conMods.join(' & ')}`;
  if ((spec.forbiddenModifiers || []).length > 0) {
    const sinNames = spec.forbiddenModifiers.map((m) => (m === 'salsa_picante' ? 'spicy' : EN_MODS[m] || m));
    phrase += `, no ${sinNames.join('/')}`;
  }
  return phrase;
}

/**
 * Formats one required item spec into natural Hong Kong Cantonese (廣東話) meaning gloss.
 */
function formatItemSpecGlossYue(spec) {
  const ing = INGREDIENTS[spec.ingredientId];
  const meta = YUE_ITEMS[spec.ingredientId] || { clf: '份', name: ing.singular };
  const qty = `${YUE_NUMS[spec.count] || spec.count}${meta.clf}`;

  let prefix = '';
  if (spec.size === SIZES.GRANDE) prefix += meta.clf === '杯' ? '大' : '大份';
  else if (spec.size === SIZES.PEQUENO) prefix += meta.clf === '杯' ? '細' : '細份';

  if (spec.temp === TEMP_STATES.COLD) {
    prefix += '凍';
  } else if (spec.temp === TEMP_STATES.HOT && spec.mentionHot !== false) {
    const hw = spec.hotWordEs || ing.hotAdjectiveM;
    prefix += hw === 'tostado' ? '烘脆' : hw === 'asado' ? '香煎' : '熱';
  }

  const mods = [];
  for (const m of spec.modifiers || []) {
    if (m === 'salsa_picante' && spec.useAdjectiveFlavor) mods.push('加辣');
    else if (m === 'azucar' && spec.useAdjectiveFlavor) mods.push('加糖（甜）');
    else mods.push(`加${YUE_MODS[m] || m}`);
  }
  for (const m of spec.forbiddenModifiers || []) {
    mods.push(`走${m === 'salsa_picante' ? '辣' : YUE_MODS[m] || m}`);
  }

  return `${qty}${prefix}${meta.name}${mods.length > 0 ? mods.join('、') : ''}`;
}

/**
 * Formats one required item spec into authentic Spanish phrase + highlight metadata + vocab keys.
 */
export function formatItemSpecEs(spec) {
  const ing = INGREDIENTS[spec.ingredientId];
  const plural = spec.count > 1;
  const noun = plural ? ing.plural : ing.singular;
  const qty = quantityWord(spec.count, ing);

  const parts = [`${qty} ${noun}`];
  const highlights = [
    { text: qty, kind: 'quantity', key: spec.count === 1 ? 'un_una' : spec.count === 2 ? 'dos' : 'tres' },
    { text: noun, kind: 'item', key: ing.id },
  ];
  const vocabKeys = new Set([ing.id, spec.count === 1 ? 'un_una' : spec.count === 2 ? 'dos' : 'tres']);

  // Size adjective
  if (spec.size === SIZES.GRANDE) {
    const w = inflectAdjective('grande', ing.gender, plural);
    parts.push(w);
    highlights.push({ text: w, kind: 'size', key: 'grande' });
    vocabKeys.add('grande');
  } else if (spec.size === SIZES.PEQUENO) {
    const w = inflectAdjective('pequeno', ing.gender, plural);
    parts.push(w);
    highlights.push({ text: w, kind: 'size', key: 'pequeno' });
    vocabKeys.add('pequeno');
  }

  // Thermal adjective
  if (spec.temp === TEMP_STATES.COLD) {
    const w = inflectAdjective('frio', ing.gender, plural);
    parts.push(w);
    highlights.push({ text: w, kind: 'temp', key: 'frio' });
    vocabKeys.add('frio');
  } else if (spec.temp === TEMP_STATES.HOT && spec.mentionHot !== false) {
    const hotBase =
      spec.hotWordEs ||
      (ing.hotAdjectiveM === 'tostado' ? 'tostado' : ing.hotAdjectiveM === 'asado' ? 'asado' : 'caliente');
    const w = inflectAdjective(hotBase, ing.gender, plural);
    parts.push(w);
    highlights.push({ text: w, kind: 'temp', key: hotBase });
    vocabKeys.add(hotBase);
  }

  // Modifiers (with flavor adjectives for picante / dulce when requested)
  const conMods = [];
  for (const modId of spec.modifiers || []) {
    if (modId === 'salsa_picante' && spec.useAdjectiveFlavor) {
      const w = inflectAdjective('picante', ing.gender, plural);
      parts.push(w);
      highlights.push({ text: w, kind: 'modifier', key: 'salsa_picante' });
      vocabKeys.add('salsa_picante');
    } else if (modId === 'azucar' && spec.useAdjectiveFlavor) {
      const w = inflectAdjective('dulce', ing.gender, plural);
      parts.push(w);
      highlights.push({ text: w, kind: 'modifier', key: 'dulce' });
      vocabKeys.add('dulce');
    } else {
      conMods.push(modId);
    }
  }

  if (conMods.length > 0) {
    const names = conMods.map((m) => MODIFIERS[m].spanish);
    const joined = names.length === 2 ? `${names[0]} y ${names[1]}` : names.join(', ');
    parts.push(`con ${joined}`);
    highlights.push({ text: `con ${joined}`, kind: 'modifier_con', key: conMods[0] });
    vocabKeys.add('con');
    for (const m of conMods) vocabKeys.add(m);
  }

  const sinMods = spec.forbiddenModifiers || [];
  if (sinMods.length > 0) {
    const names = sinMods.map((m) => (m === 'salsa_picante' ? 'picante' : MODIFIERS[m].spanish));
    const joined = names.length === 2 ? `${names[0]} ni ${names[1]}` : names.join(', ');
    if (conMods.length > 0) {
      parts[parts.length - 1] = `${parts[parts.length - 1]}, sin ${joined}`;
    } else {
      parts.push(`sin ${joined}`);
    }
    highlights.push({ text: `sin ${joined}`, kind: 'modifier_sin', key: sinMods[0] });
    vocabKeys.add('sin');
    for (const m of sinMods) vocabKeys.add(m);
  }

  return {
    phraseEs: parts.join(' '),
    highlights,
    vocabKeys: Array.from(vocabKeys),
  };
}

function inferRulesUsed(items, servingStyle) {
  const rules = new Set([KNOWLEDGE_RULE_IDS.NOUNS_QUANTITIES]);
  if (items.length > 1 || items.some((it) => it.count > 1 || INGREDIENTS[it.ingredientId].gender === 'f')) {
    rules.add(KNOWLEDGE_RULE_IDS.GENDER_NUMBER);
  }
  if (
    items.some(
      (it) =>
        it.temp === TEMP_STATES.COLD ||
        (it.temp === TEMP_STATES.HOT && INGREDIENTS[it.ingredientId].defaultTemp !== TEMP_STATES.HOT)
    )
  ) {
    rules.add(KNOWLEDGE_RULE_IDS.THERMAL_STATES);
  }
  if (
    items.some(
      (it) => (it.modifiers && it.modifiers.length > 0) || (it.forbiddenModifiers && it.forbiddenModifiers.length > 0)
    )
  ) {
    rules.add(KNOWLEDGE_RULE_IDS.MODIFIERS_CON_SIN);
  }
  if (servingStyle !== null || items.some((it) => it.size && it.size !== SIZES.REGULAR)) {
    rules.add(KNOWLEDGE_RULE_IDS.SERVING_STYLE_SIZE);
  }
  return Array.from(rules);
}

function buildOrderClues(items, servingStyle) {
  return {
    items: items.map((spec) => ({
      ingredientId: spec.ingredientId,
      count: spec.count,
      temp: spec.temp,
      size: spec.size || SIZES.REGULAR,
      modifiers: [...(spec.modifiers || [])],
      forbiddenModifiers: [...(spec.forbiddenModifiers || [])],
    })),
    servingStyle,
  };
}

/**
 * Helper to assemble a complete Order object with Spanish text + natural EN & Cantonese glosses.
 */
function assembleOrder({ id, items, servingStyle = null, vip = false, rng, introOverride = null }) {
  const formatted = items.map((spec) => formatItemSpecEs(spec));
  const body = formatted.map((f) => f.phraseEs).join(' y ');
  const highlights = formatted.flatMap((f) => f.highlights);
  const vocabSet = new Set(['por_favor']);
  for (const f of formatted) {
    for (const k of f.vocabKeys) vocabSet.add(k);
  }

  let servingClause = '';
  let servingEn = '';
  let servingYue = '';
  if (servingStyle === SERVING_STYLES.PARA_AQUI) {
    servingClause = ', para aquí';
    servingEn = ' · for here';
    servingYue = ' · 堂食';
    highlights.push({ text: 'para aquí', kind: 'service', key: 'para_aqui' });
    vocabSet.add('para_aqui');
  } else if (servingStyle === SERVING_STYLES.PARA_LLEVAR) {
    servingClause = ', para llevar';
    servingEn = ' · to go';
    servingYue = ' · 外賣';
    highlights.push({ text: 'para llevar', kind: 'service', key: 'para_llevar' });
    vocabSet.add('para_llevar');
  }

  const template = introOverride || pick(rng, vip ? VIP_INTROS : ORDER_INTROS);
  const fullBody = `${body}${servingClause}`;
  const textEs = template.replace('{body}', fullBody);

  const clarifiedChunks = formatted.map((f) => `«${f.phraseEs}»`);
  if (servingStyle === SERVING_STYLES.PARA_AQUI) clarifiedChunks.push('«para aquí»');
  if (servingStyle === SERVING_STYLES.PARA_LLEVAR) clarifiedChunks.push('«para llevar»');
  const clarifiedEs = clarifiedChunks.join(' · ');

  const glossEn = items.map((spec) => formatItemSpecGlossEn(spec)).join(' + ') + servingEn;
  const glossYue = items.map((spec) => formatItemSpecGlossYue(spec)).join(' ＋ ') + servingYue;

  return {
    id,
    textEs,
    clarifiedEs,
    glossEn,
    glossYue,
    highlights,
    items: items.map((spec) => ({
      ingredientId: spec.ingredientId,
      count: spec.count,
      temp: spec.temp || null,
      size: spec.size || SIZES.REGULAR,
      modifiers: [...(spec.modifiers || [])],
      forbiddenModifiers: [...(spec.forbiddenModifiers || [])],
      hotWordEs: spec.hotWordEs || null,
    })),
    servingStyle,
    clues: buildOrderClues(items, servingStyle),
    vocabKeys: Array.from(vocabSet),
    rulesUsed: inferRulesUsed(items, servingStyle),
  };
}

const DAY_1_SCRIPTED_ORDERS = [
  {
    introOverride: '¡Buenos días! Un café con leche, por favor.',
    items: [
      {
        ingredientId: 'cafe',
        count: 1,
        temp: TEMP_STATES.HOT,
        mentionHot: false,
        modifiers: ['leche'],
        forbiddenModifiers: [],
        size: SIZES.REGULAR,
      },
    ],
    servingStyle: null,
  },
  {
    introOverride: '¡Hola! Quiero un agua fría, por favor.',
    items: [
      {
        ingredientId: 'agua',
        count: 1,
        temp: TEMP_STATES.COLD,
        modifiers: [],
        forbiddenModifiers: [],
        size: SIZES.REGULAR,
      },
    ],
    servingStyle: null,
  },
  {
    introOverride: '¡Buenas! ¿Me pones dos churros calientes?',
    items: [
      {
        ingredientId: 'churro',
        count: 2,
        temp: TEMP_STATES.HOT,
        hotWordEs: 'caliente',
        modifiers: [],
        forbiddenModifiers: [],
        size: SIZES.REGULAR,
      },
    ],
    servingStyle: null,
  },
  {
    introOverride: 'Para mí, un pan tostado y un zumo frío.',
    items: [
      {
        ingredientId: 'pan',
        count: 1,
        temp: TEMP_STATES.HOT,
        hotWordEs: 'tostado',
        modifiers: [],
        forbiddenModifiers: [],
        size: SIZES.REGULAR,
      },
      {
        ingredientId: 'zumo',
        count: 1,
        temp: TEMP_STATES.COLD,
        modifiers: [],
        forbiddenModifiers: [],
        size: SIZES.REGULAR,
      },
    ],
    servingStyle: null,
  },
  {
    introOverride: '¡Hola! Quiero dos cafés con azúcar, por favor.',
    items: [
      {
        ingredientId: 'cafe',
        count: 2,
        temp: TEMP_STATES.HOT,
        mentionHot: false,
        modifiers: ['azucar'],
        forbiddenModifiers: [],
        size: SIZES.REGULAR,
      },
    ],
    servingStyle: null,
  },
];

export function getDayConfig(day) {
  if (day >= 1 && day <= DAY_CONFIGS.length) {
    return DAY_CONFIGS[day - 1];
  }
  const extra = Math.max(1, day - DAY_CONFIGS.length);
  return {
    day,
    phaseId: 'endless',
    titleEs: `Fiesta Sin Fin · Día ${day}`,
    titleEn: `Endless Fiesta · Day ${day}`,
    subtitleEs: '¡Todos los ingredientes, ritmo de fiesta!',
    targetOrders: 10 + extra * 2,
    maxCustomers: 3,
    spawnIntervalMs: Math.max(3200, 4200 - extra * 200),
    basePatienceMs: Math.max(30000, 38000 - extra * 1200),
    hintLevel: HINT_LEVELS.MINIMAL,
    unlockedIngredients: DAY_CONFIGS[4].unlockedIngredients,
    unlockedModifiers: DAY_CONFIGS[4].unlockedModifiers,
    allowServingStyle: true,
    allowSizes: true,
    vipChance: 0.32,
  };
}

export function generateOrder({ day, orderIndex, trayCapacity, vip = false, rng }) {
  const cfg = getDayConfig(day);
  const id = `d${day}-o${orderIndex + 1}`;

  if (day === 1 && orderIndex < DAY_1_SCRIPTED_ORDERS.length) {
    const tpl = DAY_1_SCRIPTED_ORDERS[orderIndex];
    return assembleOrder({
      id,
      items: tpl.items,
      servingStyle: tpl.servingStyle,
      vip: false,
      rng,
      introOverride: tpl.introOverride,
    });
  }

  const maxTotalItems = Math.min(trayCapacity, day <= 2 ? 2 : day === 3 ? 3 : trayCapacity);
  const wantMultiSpec = (vip || (day >= 2 && rng() < (day >= 4 ? 0.52 : 0.35))) && maxTotalItems >= 2;
  const specCount = wantMultiSpec ? 2 : 1;

  const chosenIds = [];
  const items = [];
  let slotsLeft = maxTotalItems;

  for (let s = 0; s < specCount && slotsLeft > 0; s++) {
    let pool = cfg.unlockedIngredients.filter((ingId) => !chosenIds.includes(ingId));
    if (day === 2 && s === 0 && rng() < 0.65) {
      const day2New = ['tortilla', 'gazpacho', 'chorizo'].filter((x) => pool.includes(x));
      if (day2New.length > 0) pool = day2New;
    } else if (day === 3 && s === 0 && rng() < 0.5) {
      const day3New = ['queso', 'jamon', 'chorizo', 'churro'].filter((x) => pool.includes(x));
      if (day3New.length > 0) pool = day3New;
    }

    const ingredientId = pick(rng, pool);
    chosenIds.push(ingredientId);
    const ing = INGREDIENTS[ingredientId];

    const maxForThis = Math.min(3, slotsLeft - (specCount - 1 - s));
    let count = 1;
    if (maxForThis >= 2 && rng() < (specCount === 1 ? 0.42 : 0.25)) {
      count = maxForThis >= 3 && day >= 3 && rng() < 0.25 ? 3 : 2;
    }
    slotsLeft -= count;

    let temp = ing.defaultTemp;
    let mentionHot = false;
    let hotWordEs = null;
    if (ing.canChill && (ing.id === 'gazpacho' || rng() < 0.65)) {
      temp = TEMP_STATES.COLD;
    } else if (ing.canGrill && ing.defaultTemp !== TEMP_STATES.HOT && (ing.id === 'chorizo' || rng() < 0.65)) {
      temp = TEMP_STATES.HOT;
      mentionHot = true;
      hotWordEs = day >= 3 ? ing.hotAdjectiveM : ing.id === 'pan' && rng() < 0.6 ? 'tostado' : 'caliente';
    } else if (ing.id === 'cafe' && rng() < 0.22) {
      temp = TEMP_STATES.COLD;
    }

    const availMods = ing.allowedModifiers.filter((m) => cfg.unlockedModifiers.includes(m));
    const modifiers = [];
    const forbiddenModifiers = [];
    let useAdjectiveFlavor = false;

    if (availMods.length > 0) {
      const modRoll = rng();
      if (modRoll < 0.68) {
        const m1 = pick(rng, availMods);
        modifiers.push(m1);
        if ((m1 === 'salsa_picante' || (m1 === 'azucar' && ing.id === 'churro')) && day >= 3 && rng() < 0.7) {
          useAdjectiveFlavor = true;
        }
        if (day >= 2 && availMods.length >= 2 && rng() < 0.38) {
          const otherMods = availMods.filter((m) => m !== m1);
          forbiddenModifiers.push(pick(rng, otherMods));
        }
      } else if (day >= 2 && modRoll < 0.9) {
        forbiddenModifiers.push(pick(rng, availMods));
      }
    }

    let size = SIZES.REGULAR;
    if (cfg.allowSizes && rng() < 0.36) {
      size = rng() < 0.55 ? SIZES.GRANDE : SIZES.PEQUENO;
    }

    items.push({
      ingredientId,
      count,
      temp,
      mentionHot,
      hotWordEs,
      modifiers,
      forbiddenModifiers,
      useAdjectiveFlavor,
      size,
    });
  }

  let servingStyle = null;
  if (cfg.allowServingStyle && (vip || rng() < 0.68)) {
    servingStyle = rng() < 0.5 ? SERVING_STYLES.PARA_AQUI : SERVING_STYLES.PARA_LLEVAR;
  }

  return assembleOrder({ id, items, servingStyle, vip, rng });
}

/**
 * Generates authentic Spanish + concise English + natural Hong Kong Cantonese mismatch feedback.
 */
export function buildMismatchFeedback(mismatch) {
  switch (mismatch.reason) {
    case MISMATCH_REASONS.EMPTY_TRAY:
      return {
        es: '¡Oye! La bandeja está vacía.',
        en: 'The tray is empty! Add items first.',
        yue: '個托盤吉㗎！揀咗嘢食先出餐啦！',
      };
    case MISMATCH_REASONS.BURNT_ITEM:
      return {
        es: '¡Uy, está quemado! Tíralo y haz otro.',
        en: 'Burnt on the plancha! Clear it and grill a fresh one.',
        yue: '燒燶咗啦！快啲掉咗佢再煎過份！',
      };
    case MISMATCH_REASONS.WRONG_SERVING_STYLE:
      return mismatch.expectedStyle === SERVING_STYLES.PARA_LLEVAR
        ? {
            es: 'Era para llevar, por favor.',
            en: 'They asked for "para llevar" (paper bag).',
            yue: '客人叫外賣（para llevar），要用紙袋裝！',
          }
        : {
            es: 'Era para aquí, en plato.',
            en: 'They asked for "para aquí" (ceramic plate).',
            yue: '客人要堂食（para aquí），要用瓷碟上！',
          };
    case MISMATCH_REASONS.WRONG_TEMP: {
      const ing = INGREDIENTS[mismatch.ingredientId];
      const yueItem = YUE_ITEMS[mismatch.ingredientId]?.name || ing.singular;
      if (mismatch.expectedTemp === TEMP_STATES.COLD) {
        return {
          es: `¡Falta frío! Pedí ${ing.singular} ${inflectAdjective('frio', ing.gender, false)}.`,
          en: `Chill the ${ing.singular} in the Ice Cooler (frío)!`,
          yue: `唔夠凍！要放「${yueItem}」入雪櫃雪凍（frío）！`,
        };
      }
      const hotWord = mismatch.hotWordEs || ing.hotAdjectiveM || 'caliente';
      return {
        es: `¡Está frío! Lo pedí ${inflectAdjective(hotWord, ing.gender, false)}.`,
        en: `Grill the ${ing.singular} on the Plancha (${hotWord})!`,
        yue: `凍冰冰嘅！要放「${yueItem}」上煎板整熱（${hotWord}）！`,
      };
    }
    case MISMATCH_REASONS.MISSING_MODIFIER: {
      const mod = MODIFIERS[mismatch.modifierId];
      const yueMod = YUE_MODS[mismatch.modifierId] || mod.spanish;
      return {
        es: `¡Falta ${mod.spanish}! Dije con ${mod.spanish}.`,
        en: `Missing ${mod.english} ("con ${mod.spanish}").`,
        yue: `漏咗加${yueMod}呀！客人講咗 con ${mod.spanish}！`,
      };
    }
    case MISMATCH_REASONS.FORBIDDEN_MODIFIER: {
      const mod = MODIFIERS[mismatch.modifierId];
      const yueMod = YUE_MODS[mismatch.modifierId] || mod.spanish;
      return {
        es: `¡Ay! Dije SIN ${mod.spanish}.`,
        en: `Remove ${mod.english} — they said "sin ${mod.spanish}"!`,
        yue: `哎呀！客人講明走${yueMod}（sin ${mod.spanish}）㗎！`,
      };
    }
    case MISMATCH_REASONS.WRONG_SIZE: {
      const labelEs =
        mismatch.expectedSize === SIZES.GRANDE ? 'grande' : mismatch.expectedSize === SIZES.PEQUENO ? 'pequeño' : 'normal';
      const labelYue =
        mismatch.expectedSize === SIZES.GRANDE ? '大份（grande）' : mismatch.expectedSize === SIZES.PEQUENO ? '細份（pequeño）' : '正常份量';
      return {
        es: `¡Ese tamaño no! Lo pedí ${labelEs}.`,
        en: `Wrong size — they asked for ${labelEs}.`,
        yue: `份量錯咗！客人叫嘅係${labelYue}！`,
      };
    }
    case MISMATCH_REASONS.WRONG_QUANTITY: {
      const ing = INGREDIENTS[mismatch.ingredientId];
      const yueItem = YUE_ITEMS[mismatch.ingredientId]?.name || ing.singular;
      return {
        es: `Pedí ${quantityWord(mismatch.expectedCount, ing)} ${mismatch.expectedCount > 1 ? ing.plural : ing.singular}.`,
        en: `Wrong count — they asked for ${mismatch.expectedCount} ${ing.singular}.`,
        yue: `數量唔啱！客人叫咗 ${mismatch.expectedCount} 份${yueItem}呀！`,
      };
    }
    case MISMATCH_REASONS.WRONG_ITEM:
    default:
      return {
        es: '¡Perdona, eso no es lo que pedí!',
        en: 'Wrong item — check the Spanish nouns on their order.',
        yue: '出錯餐啦！再睇清楚客人叫嘅西班牙文食物名！',
      };
  }
}
