(function () {
  "use strict";
  var W = window;
  W.TTX = W.TTX || {};
  var CYR = /[\u0400-\u04FF]/;

  function settings() {
    try { return JSON.parse(localStorage.getItem("tteSettings") || "{}"); } catch (e) { return {}; }
  }
  function lang() { return (settings().lang || "ru") === "en" ? "en" : "ru"; }

  var TAB_EN = {
    "Жанры": "Genres", "Вокал": "Vocals", "Продакшн": "Production",
    "Инструменты": "Instruments", "Настроение": "Mood", "Эпохи": "Eras", "Прочее": "Other"
  };
  var EN2RU = {};
  for (var k in TAB_EN) EN2RU[TAB_EN[k]] = k;
  W.TTX.EN2RU = EN2RU;

  var SEG = {
"Эпохи":"Eras","Вокал":"Vocal","Инструменты":"Instruments",
"Формат и контекст":"Format & context","Темп и ритм":"Tempo & rhythm",
"География и языки":"Geography & languages","Продакшн":"Production",
"Темы и лирика":"Themes & lyrics","Настроение/атмосфера":"Mood/atmosphere",
"Жанры и стили":"Genres & styles","Прочее":"Other",
"Десятилетия":"Decades","Стилистические эпохи":"Stylistic eras",
"Европоп":"Europop","Мейнстрим-поп":"Mainstream pop","Региональный поп и идолы":"Regional pop & idols",
"Синтпоп и электропоп":"Synth-pop & electropop","Альтернатива и инди":"Alternative & indie",
"Гараж и сёрф":"Garage & surf","Классик-рок и рок-н-ролл":"Classic rock & rock'n'roll",
"Прогрессив и арт":"Progressive & art rock","Психоделия и гранж":"Psychedelia & grunge",
"Хард-рок и AOR":"Hard rock & AOR","Экспериментальный рок":"Experimental rock",
"Классик-рок и западные сцены":"Classic rock & western scenes","Инди и альтернатива":"Indie & alternative",
"Метал и экстремальные":"Metal & extreme","Панк и хардкор":"Punk & hardcore",
"Бум-бэп и классика":"Boom bap & classics","Гангста и уличные сцены":"Gangsta & street scenes",
"Трэп и современный":"Trap & modern","Хип-хоп":"Hip-hop","Хип-хоп и производные":"Hip-hop & derivatives",
"Африка":"Africa","Ближний Восток и Северная Африка":"Middle East & North Africa",
"Европа и Балканы":"Europe & Balkans","Карибы и Океания":"Caribbean & Oceania",
"Этника и фьюжн":"Ethnic & fusion","Южная и Восточная Азия":"South & East Asia",
"Азия и Океания":"Asia & Oceania","Коренные и традиции мира":"Indigenous & world traditions",
"Карибы и Атлантика":"Caribbean & Atlantic","Европейский фольклор":"European folklore",
"DnB и джангл":"DnB & jungle","IDM и экспериментальная электроника":"IDM & experimental electronics",
"Брейкбит и брейккор":"Breakbeat & breakcore","Синтвейв и вейпорвейв":"Synthwave & vaporwave",
"Техно":"Techno","Транс":"Trance","Хардстайл и HARD-сцена":"Hardstyle & hard scene",
"Хаус":"House","Чиптюн и 8-бит":"Chiptune & 8-bit",
"Электроника и клубные жанры":"Electronic & club genres","Эмбиент и даунтемпо":"Ambient & downtempo",
"Электроника и клубные":"Electronic & club","Чиптюн и демосцена":"Chiptune & demoscene",
"Авангард и эксперимент":"Avant-garde & experimental","Барокко и ренессанс":"Baroque & Renaissance",
"Камерная":"Chamber music","Классицизм и романтизм":"Classicism & romanticism",
"Классическая музыка":"Classical music","Опера и вокальные формы":"Opera & vocal forms",
"Современная классика":"Modern classical","Академические формы":"Academic forms",
"Средневековье и Ренессанс":"Middle Ages & Renaissance","Американа":"Americana",
"Кантри":"Country","Сингер-сонграйтер":"Singer-songwriter",
"Фолк и народная":"Folk & traditional","Фолк-кроссоверы":"Folk crossovers",
"Фолк и сингер-сонграйтер":"Folk & singer-songwriter","Ансамбли и хоры":"Ensembles & choirs",
"Битбокс и ритм-вокал":"Beatbox & rhythm vocal","Типы вокала":"Vocal types",
"Биг-бенд и свинг":"Big band & swing","Боп и пост-боп":"Bebop & post-bop",
"Вокальный джаз":"Vocal jazz","Современный джаз":"Modern jazz",
"Традиционный джаз":"Traditional jazz","Фьюжн и джаз-рок":"Fusion & jazz-rock",
"Свинг и биг-бенды":"Swing & big bands","Блюз":"Blues",
"Электрический и чикагский":"Electric & Chicago blues","Бразильская":"Brazilian",
"Латинская музыка":"Latin music","Мексиканская и региональная":"Mexican & regional",
"Танцевальная латина":"Dance Latin","Тропическая":"Tropical",
"Фламенко и иберика":"Flamenco & Iberian","Альт-метал и индастриал":"Alt-metal & industrial",
"Блэк-метал":"Black metal","Дум и сладж":"Doom & sludge","Дэт и брутал":"Death & brutal",
"Метал":"Metal","Металкор и грайндкор":"Metalcore & grindcore",
"Пауэр и симфоник":"Power & symphonic","Прог-метал и авангард":"Prog-metal & avant-garde",
"Современный R&B":"Modern R&B","Соул и ретро":"Soul & retro","Фанк и диско":"Funk & disco",
"Духовые":"Winds & brass","Клавишные и синтезаторы":"Keys & synthesizers",
"Народные и прочие":"Folk & other","Струнные смычковые":"Bowed strings",
"Ударные и перкуссия":"Drums & percussion","Народные и редкие инструменты":"Folk & rare instruments",
"Гитара и техника игры":"Guitar & technique","Видеоигры":"Video games",
"Кино и ТВ":"Film & TV","Промо и трейлеры":"Promo & trailers",
"Театр и мюзикл":"Theatre & musical","Классический панк":"Classic punk",
"Пост-панк и new wave":"Post-punk & new wave","Хардкор-панк":"Hardcore punk",
"Исполнение и релиз":"Performance & release","Медиа и контекст":"Media & context",
"Эпохи и десятилетия":"Eras & decades","Производство и звук":"Production & sound",
"Интернет-культуры":"Internet cultures","Даб":"Dub","Дэнсхолл и рагга":"Dancehall & ragga",
"Реггей и рутс":"Reggae & roots","Ска":"Ska","Реггей и ска":"Reggae & ska",
"Баллады":"Ballads","Ритм и грув":"Rhythm & groove","Темп":"Tempo",
"Госпел и христианская":"Gospel & Christian","Праздники":"Holidays",
"Мировые религиозные традиции":"World religious traditions","Города и сцены":"Cities & scenes",
"Страны и регионы":"Countries & regions","Языки":"Languages","Сцены и места":"Scenes & places",
"Страны и языки":"Countries & languages","Запись и оборудование":"Recording & equipment",
"Продюсирование и аранжировка":"Producing & arranging","Сведение и мастеринг":"Mixing & mastering",
"Эффекты и обработка":"Effects & processing","Темы и сюжеты":"Themes & plots",
"Юмор и ирония":"Humor & irony","Поводы и события":"Occasions & events",
"Сюжеты и интересы":"Plots & interests","Детская музыка":"Children's music",
"Атмосфера и фактура":"Atmosphere & texture","Эмоции и настроение":"Emotions & mood",
"Ретро и эстрада":"Retro & variety","Прочие метки":"Other labels",
"Эпоха":"Era","Жанр":"Genre","Жанr":"Genre","Вокал":"Vocal",
"Инструмент":"Instrument","Формат":"Format","Тема":"Theme",
"География":"Geography","Сведение":"Mixing","Атмосфера":"Atmosphere",
"Жанры":"Genres","Настроение":"Mood","\u2605 Избранные":"\u2605 Favorites"
};
  var PHR = {
"Описание пока не заполнено.":"No description yet.",
"Выбрано:":"Selected:","Исключить (avoid):":"Excluded (avoid):","Выбрано":"Selected","Исключить (avoid)":"Excluded (avoid)","Подборки:":"Presets:","— выбери подборку —":"— pick a preset —","Скопировано!":"Copied!","Выбранные теги":"Selected tags","Исключения (avoid)":"Excluded (avoid)","Свернуть":"Minimize","Продолжать предыдущую сессию":"Continue previous session","Светлая":"Light","Детали тега":"Tag details","Закрыть":"Close","Готово":"Done","Сбросить настройки":"Reset settings","Подборки":"Presets","Нет тегов":"No tags","Ничего не нашлось — попробуй другое слово.":"Nothing found — try another word.","Копировать исключения":"Copy excluded","Найденные теги":"Found tags","Копировать выбранные":"Copy selected","Пока нет сохранённых":"No saved presets yet","Вкладки (порядок и видимость)":"Tabs (order and visibility)","Копировать найденные":"Copy found","Тема":"Theme","Показывать":"Show","Найти":"Search","Список пуст.":"List is empty.","Настройки":"Settings","Тёмная":"Dark","Язык":"Language","Системная":"System"};

  var STATIC_EN = {
    presetsToggle: "Presets \u25BE", presetLoad: "Load", presetSave: "Save current",
    presetDelete: "Delete", presetExport: "Export", presetImport: "Import",
    shareCopyBtn: "Share", sharePasteBtn: "Paste",
    mobPresetsToggle: "Presets \u25BE", mobPresetSave: "Save", mobPresetLoad: "Load",
    mobPresetDelete: "Delete", mobPresetExport: "Export", mobPresetImport: "Import",
    mobShare: "Share", mobPaste: "Paste",
    copyBtn: "Copy", selWinBtn: "To window", clearSelBtn: "Clear",
    copyAvoidBtn: "Copy", avWinBtn: "To window", clearAvBtn: "Clear",
    drNavCatalog: "\u2191 Catalog", drNavDetails: "Details",
    drPresetLoad: "Load", drPresetSave: "Save",
    favClear: "Clear", favTabBtn: "★ Favorites"
  };

  var RU_SUB = "Полный каталог тегов Treblo: ветки, подветки, темп и BPM";
  var EN_SUB = "Full catalog of Treblo tags: branches, subbranches, tempo and BPM";
  var RU_HINT = "Выбери вкладку сверху — раскроется её каталог. Поиск — строка над переключателем режима.";
  var EN_HINT = "Pick a tab above \u2014 its catalog opens below. Search \u2014 the bar above the mode switch.";
  var RU_DESC = "Выберите тег, чтобы увидеть описание";
  var EN_DESC = "Select a tag to see its description";
  var RU_EMPTY = "Пока пусто. Жми \u2605 на карточках тегов — они соберутся здесь.";
  var EN_EMPTY = "Nothing here yet. Hit \u2605 on tag cards \u2014 they will gather here.";

  var ADJ_EN = {"жанровая":"genre","тематическая":"thematic","инструментальная":"instrument","эпохальная":"era"};
  var TAIL_EN = {
    "Редкие и этнические инструменты со всего мира":"Rare and ethnic instruments from around the world",
    "Клубная электроника: от хауса до современных гибридов":"Club electronics: from house to modern hybrids",
    "Этническая и народная музыка: традиционные инструменты, ладовые системы и вокальные школы конкретных культур":"Ethnic and folk music: traditional instruments, modal systems and vocal schools of specific cultures",
    "Рок опирается на электрогитары, бас и ударные с прямым битом; ветки варьируются от мягкого классик-рока до экстремальных форм":"Rock is built on electric guitars, bass and drums with a straight beat; branches range from soft classic rock to extreme forms",
    "Контекст медиа: радио, ТВ, интернет-культуры":"Media context: radio, TV, internet cultures",
    "Форма релиза и характер исполнения":"Release form and performance style",
    "Сюжеты текстов: истории, увлечения, образы":"Lyric themes: stories, interests, imagery",
    "Характеристики производства звука":"Sound production characteristics",
    "Формы академической музыки: сонаты, симфонии, концерты":"Forms of academic music: sonatas, symphonies, concertos",
    "Служебные и редкие метки":"Service and rare labels",
    "Хип-хоп-культура и её ответвления: от диджеев до брейк-данс-бита":"Hip-hop culture and its offshoots: from DJs to breakdance beats",
    "Явления интернет-культуры: мемы, viral-треки, чиллаут-плейлисты":"Internet culture phenomena: memes, viral tracks, chillout playlists",
    "Корневая музыка и народные традиции: акустические инструменты, storytelling-вокал, темы земли и дорог":"Roots music and folk traditions: acoustic instruments, storytelling vocals, themes of land and roads",
    "Духовные традиции разных культур":"Spiritual traditions of various cultures",
    "Треки к событиям и поводам":"Tracks for events and occasions",
    "Музыка на чипах старых консолей: 8-битные волны и демосцена":"Music on old console chips: 8-bit waves and the demoscene",
    "Десятилетия в разных ветках каталога":"Decades across catalog branches",
    "Музыка для детей: простые мелодии, игровые тексты":"Music for children: simple melodies, playful lyrics",
    "Гитарные приёмы и техники":"Guitar techniques and playing styles",
    "Джаз — импровизация, свинговый ритм и расширенные аккорды; теги уточняют эпоху и инструмент":"Jazz — improvisation, swing rhythm and extended chords; tags specify era and instrument",
    "Панк — скоростной короткий рок-н-ролл с грязным звуком и прямым текстом":"Punk — fast, short rock'n'roll with a raw sound and blunt lyrics",
    "Академическая музыка: нотная традиция от Средневековья и барокко до авангарда XX–XXI веков":"Academic music: the notated tradition from the Middle Ages and Baroque to the avant-garde of the 20th\u201321st centuries",
    "Ямайская традиция: отрывистый офф-бит, глубокий бас, особая расслабленная подача":"Jamaican tradition: clipped off-beat, deep bass, a distinct laid-back delivery",
    "Латинская музыка: латиноамериканские ритмы и танцевальные традиции — от сальсы до фламенко":"Latin music: Latin American rhythms and dance traditions — from salsa to flamenco",
    "Народные традиции разных стран: акустика, традиции, локальные школы":"Folk traditions of different countries: acoustics, customs, local schools",
    "Мировая хип-хоп сцена: речитатив поверх бита, региональные вариации и эксперименты":"The global hip-hop scene: rap over beats, regional variations and experiments",
    "Стилистическая метка внутри мейнстрим-попа: уточняет звучание, тематику или эпоху":"A stylistic label within mainstream pop: refines the sound, theme or era",
    "Содержание текста: темы и сюжеты":"Lyric content: themes and plots",
    "Клубная электроника и её вариации":"Club electronics and its variations",
    "Инструменты народных традиций":"Instruments of folk traditions",
    "Фортепиано, орган, синтезаторы: клавишная фактура":"Piano, organ, synthesizers: keyboard textures",
    "Спокойная электроника: атмосфера, пэды, медленный темп":"Calm electronics: atmosphere, pads, slow tempo",
    "Американская деревенская песня: стил-гитара, скрипка, темы жизни и дорог":"American rural song: steel guitar, fiddle, themes of life and roads",
    "Духовые инструменты: латунь и дерево":"Wind instruments: brass and woodwinds",
    "Ностальгия по 1980-м и интернет-эстетика: аналоговые синты, неон, размытость":"1980s nostalgia and internet aesthetics: analog synths, neon, haze",
    "Ровный танцевальный бит около 120 BPM: бочка на каждую долю, соул-семплы":"A steady dance beat around 120 BPM: kick on every beat, soul samples",
    "Современный хип-хоп на трэп-основе: 808-басы, триольные хэты, региональные сцены":"Modern trap-based hip-hop: 808 basses, triplet hi-hats, regional scenes",
    "Общие метки металлической сцены":"General metal-scene labels",
    "Ранний джаз и его региональные вариации":"Early jazz and its regional variations",
    "Рок вне мейнстрима: искренний, характерный, без большой полировки":"Rock outside the mainstream: sincere, distinctive, without heavy polish",
    "Ритм-секция: от установки до этнической перкуссии":"Rhythm section: from drum kits to ethnic percussion",
    "R&B после 1980-х: цифровой продакшн, гладкий вокал":"R&B after the 1980s: digital production, smooth vocals",
    "Музыка кино и телевидения":"Film and television music",
    "Панк 1976–1982: Ramones, Sex Pistols, The Clash":"Punk 1976\u20131982: Ramones, Sex Pistols, The Clash",
    "Классицизм XVIII и романтизм XIX веков: крупные формы, эмоциональная широта":"18th-century classicism and 19th-century romanticism: large forms, emotional breadth",
    "Удвоенная скорость и сила панк-рока":"Double speed and power of punk rock",
    "Церковная и христианская музыка":"Church and Christian music",
    "Сложные формы, концептуальность и виртуозность":"Complex forms, conceptuality and virtuosity",
    "Самый брутальный металл: гроулинг, бласт-биты, плотная продукция":"The most brutal metal: growls, blast beats, dense production",
    "Классический соул и его региональные школы":"Classic soul and its regional schools",
    "Блюз — 12-тактовая форма, «синие ноты» и гитарные соло; фундамент рока, R&B и кантри":"Blues — the 12-bar form, \u201Cblue notes\u201D and guitar solos; the foundation of rock, R&B and country",
    "Старая популярная музыка: эстрада, кабаре, водевиль":"Old popular music: variety stage, cabaret, vaudeville",
    "Электроника вне танцпола: сложные ритмы, звук-исследование":"Electronics beyond the dancefloor: complex rhythms, sound exploration",
    "Психоделические эффекты и грязный эмоциональный звук":"Psychedelic effects and raw emotional sound",
    "Экстремальный металл со «скрежещущей» гитарой и шрайк-вокалом":"Extreme metal with \u201Cscraping\u201D guitars and shriek vocals",
    "Танцевальная электроника с длинными нарастаниями и эфирными пэдами":"Dance electronics with long builds and ethereal pads",
    "Джаз после 1960-х: эксперименты, сплавы, новые сцены":"Jazz after the 1960s: experiments, fusions, new scenes",
    "Скрипка, альт, виолончель, контрабас":"Violin, viola, cello, double bass",
    "Панк-энергия в сложных формах: холод, синтезаторы, мрак":"Punk energy in complex forms: coldness, synthesizers, gloom",
    "Метал с хардкор-энергией и предельной скоростью":"Metal with hardcore energy and maximum speed",
    "Метал вне канона: альтернатива и машинные текстуры":"Metal outside the canon: alternative and machine textures",
    "Медленный тяжёлый металл: тягучие риффы и мрачная атмосфера":"Slow heavy metal: drawn-out riffs and dark atmosphere",
    "Уличные темы и жёсткая подача: документальные сюжеты большого города":"Street themes and hard delivery: documentary stories of the big city",
    "Академическая музыка XX–XXI веков":"Academic music of the 20th\u201321st centuries",
    "Поп на синтезаторах: аналоговых в 1980-е, цифровых сегодня":"Pop on synthesizers: analog in the 1980s, digital today",
    "Рок, идущий дальше жанровых правил: нестандартные структуры и звуки":"Rock beyond genre rules: unconventional structures and sounds",
    "Тяжёлый, но мелодичный рок: перегруз, мощный вокал, стадионность":"Heavy yet melodic rock: distortion, powerful vocals, stadium scale",
    "Современная ямайская танцевальная музыка":"Modern Jamaican dance music",
    "Корневой регги: духовные и социальные темы":"Roots reggae: spiritual and social themes",
    "Музыка видеоигр: от чиптюна до оркестровых эпопей":"Video game music: from chiptune to orchestral epics",
    "Автор-исполнитель: один голос, один инструмент, личные тексты":"Singer-songwriter: one voice, one instrument, personal lyrics",
    "Быстрый ямайский офф-бит начала 1960-х и его возрождения":"The fast Jamaican off-beat of the early 1960s and its revivals",
    "Танцевальный джаз 1930-х — 1940-х: биг-бенды и качка ритма":"Dance jazz of the 1930s\u20131940s: big bands and swinging rhythm",
    "Регги-инструменталы с эффектами: эхо, реверб, выплывающие партии":"Reggae instrumentals with effects: echo, reverb, drifting parts",
    "Комические и ироничные треки":"Comic and ironic tracks",
    "Календарные праздники: Рождество, Пасха, Хэллоуин":"Calendar holidays: Christmas, Easter, Halloween",
    "Эпический и оркестровый металл: высокие вокалы, фэнтези":"Epic and orchestral metal: high vocals, fantasy",
    "Электроника построена на синтезаторах, сэмплах и программных битах: клубные жанры, эмбиент и экспериментальные сцены":"Electronics built on synthesizers, samples and programmed beats: club genres, ambient and experimental scenes",
    "Рваный бит вместо прямой бочки":"Broken beat instead of a straight kick",
    "Сложные размеры и эксперименты в металле":"Odd time signatures and experiments in metal",
    "Классический нью-йоркский хип-хоп: брейки, сэмплы, плотный флоу":"Classic New York hip-hop: breaks, samples, dense flow",
    "Музыка трейлеров и промо-роликов: эпические нарастания":"Trailer and promo music: epic builds",
    "Виртуозный джаз 1940-х и его развитие":"Virtuoso jazz of the 1940s and its development",
    "Синкопированный грув и танцевальная эра 1970-х — 1980-х":"Syncopated groove and the dance era of the 1970s\u20131980s",
    "Механическая танцевальная электроника Детройта и Берлина: лупы, дроны, функциональность":"Mechanical dance electronics of Detroit and Berlin: loops, drones, functionality",
    "Общий раздел академической музыки":"The general academic-music branch",
    "Быстрая электроника на барабанных брейках: 160–180 BPM и бас-субтон":"Fast electronics built on drum breaks: 160\u2013180 BPM and sub-bass",
    "Джаз с рок-электрикой и фанк-грувом":"Jazz with rock electricity and funk groove",
    "Сценическая музыка: мюзиклы, водевиль, кабаре":"Stage music: musicals, vaudeville, cabaret",
    "Поп-сцена конкретной страны: национальная индустрия, идол-культура и звёзды":"A country's pop scene: national industry, idol culture and stars"
  };
  function templateEn(t) {
    var m = t.match(/^«(.+?)»\s*—\s*(?:(\S+)\s+)?метка\s*(формата\s*)?из раздела\s*«(.+?)»\s*\(подраздел\s*«(.+?)»\)\.\s*(.+)$/);
    if (!m) return null;
    var a = SEG[m[4]], b = SEG[m[5]];
    var tail = TAIL_EN[m[6].trim().replace(/\.+$/, "")];
    if (!a || !b || !tail) return null;
    var adj = m[2] ? (ADJ_EN[m[2]] || null) : null;
    return "\u00AB" + m[1] + "\u00BB \u2014 " + (adj ? adj + " " : "") + (m[3] ? "format " : "") + "tag from the " + a + " branch (" + b + " subgroup). " + tail + ".";
  }
  W.TTX.desc = function (name) {
    if (!name) return null;
    var ov = W.TTX.DESC_EN;
    if (ov && ov[name]) return ov[name];
    var ru = (window.TAG_DESCRIPTIONS && TAG_DESCRIPTIONS[name]) || null;
    if (!ru) return null;
    if (lang() !== "en") return ru;
    return templateEn(ru) || ru;
  };

  function setIf(el, text) { if (el && el.textContent !== text) el.textContent = text; }

  function dyn(t) {
    var s = t;
    s = s.replace(/Найдено:\s*(\d+)\s*·\s*Выбрано:\s*(\d+)/, "Found: $1 · Selected: $2");
    s = s.replace(/Тегов:\s*(\d+)/, "Tags: $1");
    s = s.replace(/Выбрано:\s*(\d+)/, "Selected: $1");
    s = s.replace(/Исключить:\s*(\d+)/, "Avoid: $1");
    s = s.replace(/Избранные\s*\((\d+)\)/, "Favorites ($1)");
    s = s.replace(/Ошибка загрузки data\.json:\s*/, "Failed to load data.json: ");
    return (s === t) ? null : s;
  }

  function seg(text) {
    if (text.indexOf(" > ") === -1 && text.indexOf(" | ") === -1) {
      return SEG[text.trim()] || null;
    }
    var parts = text.split(/( [|>] )/);
    var out = "", changed = false;
    for (var i = 0; i < parts.length; i++) {
      if (i % 2) { out += parts[i]; continue; }
      var tr = SEG[parts[i].trim()];
      if (tr) { out += tr; changed = true; } else { out += parts[i]; }
    }
    return changed ? out : null;
  }

  function transNode(node) {
    if (!node || node.nodeType !== 3) return;
    var t = node.nodeValue;
    if (!t || !CYR.test(t)) return;
    var key = t.replace(/^\s+|\s+$/g, "");
    var cand = PHR[key] || dyn(t) || seg(t);
    if (cand && cand !== t) node.nodeValue = cand;
  }

  function transAttrs(el) {
    var tl = el.getAttribute && el.getAttribute("title");
    if (tl && CYR.test(tl)) {
      var c = PHR[tl] || dyn(tl) || seg(tl);
      if (c && c !== tl) el.setAttribute("title", c);
    }
    var ph = el.getAttribute && el.getAttribute("placeholder");
    if (ph && CYR.test(ph)) {
      if (ph.indexOf("Поиск тегов") !== -1) el.setAttribute("placeholder", "Search tags: rap, rock, ambient\u2026");
    }
    var al = el.getAttribute && el.getAttribute("aria-label");
    if (al && al.indexOf("В избранное") !== -1) {
      el.setAttribute("aria-label", al.replace("В избранное:", "Favorite:"));
    }
  }

  function walk(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.nodeName === "SCRIPT" || root.nodeName === "STYLE") return;
    transAttrs(root);
    var kids = root.childNodes;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].nodeType === 3) transNode(kids[i]);
      else walk(kids[i]);
    }
  }

  function translateTab(btn) {
    var t = btn.textContent || "";
    var m = t.match(/^(.*?)\s*\((\d+)\)$/);
    var base = m ? m[1].trim() : t.trim();
    var map = TAB_EN[base];
    if (!map && base.charAt(0) === "\u2605") map = "\u2605 Favorites";
    if (map) setIf(btn, m ? map + " (" + m[2] + ")" : map);
  }

  function translateAll() {
    if (lang() !== "en") return;
    for (var kk in STATIC_EN) {
      var el = document.getElementById(kk);
      if (el && el.textContent !== STATIC_EN[kk]) el.textContent = STATIC_EN[kk];
    }
    var p = document.querySelector("header p");
    if (p && p.textContent === RU_SUB) p.textContent = EN_SUB;
    Array.prototype.forEach.call(document.querySelectorAll(".tab-btn"), translateTab);
    var hint = document.querySelector(".tabs-hint");
    if (hint && hint.textContent === RU_HINT) hint.textContent = EN_HINT;
    var desc = document.getElementById("tagDesc");
    if (desc && desc.textContent === RU_DESC) desc.textContent = EN_DESC;
    var mA = document.getElementById("modeAdd");
    if (mA) setIf(mA, mA.classList.contains("mode-on") ? "\uFF0B Add \u2014 active" : "\uFF0B Add");
    var mV = document.getElementById("modeAvoid");
    if (mV) setIf(mV, mV.classList.contains("mode-on-av") ? "\u2212 Avoid \u2014 active" : "\u2212 Avoid");
    var fmb = document.getElementById("foundModalBtn");
    if (fmb && fmb.title && fmb.title.indexOf("Найденные") !== -1)
      fmb.title = fmb.title.replace("Найденные", "Found").replace("в окно", "to window");
    walk(document.body);
  }
  W.TTX.applyLang = translateAll;
  W.TTX.lang = lang;

  var busy = false;
  var mo = new MutationObserver(function () {
    if (busy) return;
    busy = true;
    setTimeout(function () { busy = false; translateAll(); }, 120);
  });

  function init() {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    translateAll();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();