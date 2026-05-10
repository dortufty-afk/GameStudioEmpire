(() => {
  "use strict";

  // =========================
  // Data
  // =========================
  const SAVE_KEY = "gameStudioEmpireSave";
  const MONTHS = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
  const STAGES = ["Идея", "Прототип", "Основная разработка", "Контент", "Тестирование", "Полировка", "Релиз", "Поддержка"];
  const GENRES = ["Аркада", "Платформер", "Текстовый квест", "Головоломка", "Idle-игра", "Стратегия", "Симулятор", "RPG", "Хоррор", "Карточная игра", "Survival", "Sandbox", "Roguelike", "Visual Novel", "City Builder", "Tactical RPG", "Indie Experimental"];
  const THEMES = ["Космос", "Фэнтези", "Киберпанк", "Средневековье", "Зомби", "Бизнес", "Школа", "Город", "Роботы", "Постапокалипсис", "Магия", "Детектив", "Спорт", "Такси", "Игровая студия", "Корпорации", "Научная фантастика", "Выживание"];
  const PLATFORMS = [
    { id: "Browser", title: "Browser", req: () => true, mult: 1 },
    { id: "PC", title: "PC", req: s => s.reputation >= 20 || s.fans >= 100, mult: 1.25 },
    { id: "Mobile", title: "Mobile", req: s => s.fans >= 180, mult: 1.4 },
    { id: "Console", title: "Console", req: s => s.office.level >= 3, mult: 1.9 },
    { id: "Handheld", title: "Handheld", req: s => s.reputation >= 90, mult: 1.55 },
    { id: "Cloud Gaming", title: "Cloud Gaming", req: s => s.technologies.includes("Cloud Gaming"), mult: 2.1 }
  ];
  const SIZES = [
    { id: "mini", title: "Мини-игра", cost: 1500, months: 1, risk: "низкий", mult: .7, price: 30, bugs: 5, req: () => true },
    { id: "small", title: "Маленькая браузерная игра", cost: 3000, months: 2, risk: "средний", mult: 1, price: 80, bugs: 10, req: () => true },
    { id: "medium", title: "Средний проект", cost: 8000, months: 4, risk: "высокий", mult: 1.6, price: 150, bugs: 18, req: s => s.reputation >= 30 || s.fans >= 200 },
    { id: "large", title: "Крупный проект", cost: 25000, months: 8, risk: "очень высокий", mult: 3, price: 500, bugs: 35, req: s => s.office.level >= 2 },
    { id: "aaa", title: "AAA-проект", cost: 100000, months: 14, risk: "экстремальный", mult: 8, price: 1500, bugs: 60, req: s => s.office.level >= 5 && s.reputation >= 250 }
  ];
  const MARKETINGS = [
    { id: "none", title: "Без маркетинга", cost: 0, hype: 0 },
    { id: "forum", title: "Посты на форумах", cost: 600, hype: 8 },
    { id: "streamers", title: "Стримеры и демо", cost: 2500, hype: 22 },
    { id: "expo", title: "Выставка и пресса", cost: 9000, hype: 55 }
  ];
  const PRIORITIES = [
    { id: "speed", title: "Скорость", quality: -3, bugs: 6, speed: 1.35, innovation: 0 },
    { id: "quality", title: "Качество", quality: 10, bugs: -4, speed: .82, innovation: 1 },
    { id: "innovation", title: "Инновации", quality: 4, bugs: 3, speed: .9, innovation: 14 },
    { id: "balance", title: "Баланс", quality: 3, bugs: 0, speed: 1, innovation: 5 }
  ];
  const UPGRADES = [
    { id: "monitor", title: "Новый монитор", cost: 2000, effect: "+3 к качеству за каждый монитор", quality: 3, max: 12 },
    { id: "internet", title: "Быстрый интернет", cost: 3000, effect: "+5% к скорости разработки", speed: .05, max: 1 },
    { id: "chair", title: "Удобное кресло", cost: 2500, effect: "энергия тратится медленнее", energySave: 2, max: 12 },
    { id: "computer", title: "Новый компьютер", cost: 8000, effect: "+8 качество и -5 багов за каждый ПК", quality: 8, bugs: -5, max: 12 },
    { id: "secondDesk", title: "Рабочий стол", cost: 6000, effect: "+1 свободное место для сотрудника", desks: 1, max: 12 },
    { id: "poster", title: "Постеры с классикой", cost: 1200, effect: "-2 стресс каждый месяц, офис выглядит уютнее", stressRelief: 2, max: 6 },
    { id: "plant", title: "Комнатные растения", cost: 1800, effect: "-3 выгорание каждый месяц, +уют в офисе", burnoutRelief: 3, max: 8 },
    { id: "coffeeCorner", title: "Кофейный уголок", cost: 4500, effect: "+10 энергии команде после отдыха, -2 стресс", stressRelief: 2, restEnergy: 10, max: 1 },
    { id: "snackMachine", title: "Автомат с едой", cost: 7000, effect: "-4 стресс каждый месяц, сотрудники меньше устают", stressRelief: 4, energySave: 1, max: 1 },
    { id: "lounge", title: "Комната отдыха", cost: 14000, effect: "-6 выгорание каждый месяц, отдых эффективнее", burnoutRelief: 6, restEnergy: 15, req: s => s.office.level >= 2, reqText: "Нужен офис уровня 2.", max: 1 },
    { id: "canteen", title: "Мини-столовая", cost: 32000, effect: "-8 стресс и -8 выгорание каждый месяц", stressRelief: 8, burnoutRelief: 8, req: s => s.office.level >= 3, reqText: "Нужен офис уровня 3.", max: 1 },
    { id: "smallOffice", title: "Маленький офис", cost: 25000, effect: "уровень студии 2", req: s => s.reputation >= 50 || s.fans >= 300, reqText: "Нужно 50 репутации или 300 фанатов.", office: 2, max: 1 }
  ];
  const OFFICE_LEVELS = [
    null,
    { title: "Комната", chapter: "Комната", width: 8, height: 6, desks: 1, employees: 0, tint: "#27314f" },
    { title: "Гаражная студия", chapter: "Первый офис", width: 10, height: 7, desks: 4, employees: 3, tint: "#354158" },
    { title: "Маленький офис", chapter: "Студия с именем", width: 12, height: 8, desks: 8, employees: 7, tint: "#33475d" },
    { title: "Средняя студия", chapter: "Издательство", width: 14, height: 9, desks: 14, employees: 12, tint: "#3f3b62" },
    { title: "Большой офис", chapter: "Корпорация", width: 16, height: 10, desks: 24, employees: 22, tint: "#244d60" },
    { title: "Корпоративный кампус", chapter: "Корпорация", width: 18, height: 12, desks: 40, employees: 36, tint: "#315066" }
  ];
  const EMPLOYEE_POOL = [
    { role: "Junior-разработчик", salary: 1200, req: () => true, reqText: "Доступен сразу. Нужно свободное рабочее место.", coding: 5, art: 0, testing: 1, marketing: 0 },
    { role: "Middle-разработчик", salary: 2600, req: s => s.reputation >= 35, reqText: "Нужно 35 репутации: рынок должен поверить, что студия не развалится через месяц.", coding: 9, art: 0, testing: 2, marketing: 0 },
    { role: "Художник", salary: 1800, req: s => s.reputation >= 15, reqText: "Нужно 15 репутации: художники идут туда, где проекты доходят до релиза.", coding: 0, art: 8, testing: 0, marketing: 0 },
    { role: "Тестировщик", salary: 1600, req: s => s.flags.bigBugRelease, reqText: "Откроется после релиза с большим количеством багов: студия поймет цену тестирования.", coding: 1, art: 0, testing: 9, marketing: 0 },
    { role: "Маркетолог", salary: 1900, req: s => s.fans >= 50, reqText: "Нужно 50 фанатов: появится аудитория, с которой можно работать.", coding: 0, art: 1, testing: 0, marketing: 9 },
    { role: "Геймдизайнер", salary: 2400, req: s => s.reputation >= 50, reqText: "Нужно 50 репутации: проекты становятся сложнее и требуют системного дизайна.", coding: 2, art: 2, testing: 1, marketing: 2 },
    { role: "Продюсер", salary: 3800, req: s => s.office.level >= 3, reqText: "Нужен офис уровня 3: продюсер полезен, когда команда уже не помещается в одну комнату.", coding: 1, art: 1, testing: 1, marketing: 4 }
  ];
  const TRAITS = ["перфекционист", "спокойный", "амбициозный", "конфликтный", "гений", "ленивый", "выгорающий", "командный игрок"];
  const NAMES = ["Аня", "Кирилл", "Мира", "Олег", "Саша", "Ника", "Тимур", "Лена", "Роман", "Ира", "Макс", "Дина"];
  const TECHNOLOGIES = [
    { id: "2D-графика", cost: 2500, req: () => true, quality: 3, text: "Игры выглядят заметно приятнее." },
    { id: "Улучшенный звук", cost: 3500, req: () => true, quality: 3, text: "Игроки чаще отмечают атмосферу." },
    { id: "Онлайн-режим", cost: 9000, req: s => s.reputation >= 30, quality: 6, text: "Открывает более живые проекты." },
    { id: "3D-графика", cost: 18000, req: s => s.office.level >= 2, quality: 8, text: "Позволяет делать проекты крупнее." },
    { id: "Физика", cost: 13000, req: s => s.technologies.includes("3D-графика"), quality: 5, text: "Игры ощущаются убедительнее." },
    { id: "Искусственный интеллект NPC", cost: 16000, req: s => s.reputation >= 80, quality: 7, text: "Повышает глубину симуляций и RPG." },
    { id: "Процедурная генерация", cost: 22000, req: s => s.fans >= 500, quality: 8, text: "Добавляет реиграбельность." },
    { id: "Cloud Gaming", cost: 35000, req: s => s.office.level >= 3, quality: 5, text: "Открывает платформу Cloud Gaming." },
    { id: "VR", cost: 65000, req: s => s.reputation >= 180, quality: 12, text: "Рискованная, но громкая технология." },
    { id: "Собственный движок", cost: 60000, req: s => s.reputation >= 150, quality: 18, bugs: -10, text: "Фирменный движок ускоряет рост студии." }
  ];
  const COMPETITORS = ["Neon Fox Studio", "Red Byte Games", "North Pixel", "Iron Whale Interactive", "DreamForge"].map((name, id) => ({
    id, name, reputation: 15 + id * 9, money: 20000 + id * 7000,
    favoriteGenres: [GENRES[(id * 3) % GENRES.length], GENRES[(id * 5 + 2) % GENRES.length]],
    technology: 1 + id, popularity: 10 + id * 8, games: [], strategy: ["инди-хиты", "быстрые релизы", "технологии", "нишевые игры", "дорогие проекты"][id]
  }));
  const STORY_EVENTS = {
    rawProject: {
      title: "Проект не готов к релизу",
      text: "Команда видит, что игра сыровата. Можно выпустить сейчас, перенести релиз или урезать часть функций.",
      choices: [
        { text: "Выпустить сейчас", resultText: "Деньги придут быстрее, но игроки заметят шероховатости.", effects: s => { s.currentProject.bugs += 7; s.currentProject.progress = 100; } },
        { text: "Перенести релиз", resultText: "Полировка дала результат, но хайп немного остыл.", effects: s => { s.currentProject.quality += 8; s.currentProject.hype = Math.max(0, s.currentProject.hype - 8); s.energy -= 8; advanceMonth(s, false); } },
        { text: "Урезать часть функций", resultText: "Игра стала проще, зато стабильнее.", effects: s => { s.currentProject.quality -= 3; s.currentProject.bugs = Math.max(0, s.currentProject.bugs - 8); } }
      ]
    },
    tiredEmployee: {
      title: "Сотрудник устал",
      text: "Один из сотрудников работает уже без прежнего энтузиазма. Команда смотрит, как ты отреагируешь.",
      choices: [
        { text: "Дать отдых", resultText: "Команда выдохнула. Темп просел, но доверие выросло.", effects: s => restTeam(s, true) },
        { text: "Игнорировать", resultText: "Работа идет дальше, но напряжение стало заметнее.", effects: s => s.employees.forEach(e => { e.stress += 12; e.burnout += 10; }) },
        { text: "Дать премию", resultText: "Премия вернула улыбки на лица.", effects: s => { s.money -= 1800; s.employees.forEach(e => { e.mood += 10; e.stress -= 8; }); } }
      ]
    },
    firstWarmReview: {
      title: "Первый теплый отзыв",
      text: "Один игрок написал: «Не знаю почему, но я жду вашу следующую игру».",
      choices: [
        { text: "Сохранить отзыв на стене", resultText: "Теперь это маленький талисман студии.", effects: s => { s.fans += 1; s.reputation += 1; } }
      ]
    }
  };

  // =========================
  // State
  // =========================
  let state;
  let activeTab = "home";
  let modalQueue = [];
  let floatingTexts = [];
  let lastFrame = 0;
  let autosaveTimer = 0;
  let startedLoop = false;

  function createDefaultState(name = "Моя студия") {
    return {
      version: 1,
      studioName: name || "Моя студия",
      money: 10000,
      reputation: 0,
      fans: 0,
      energy: 100,
      studioLevel: 1,
      month: 0,
      year: 2026,
      developmentSkill: 1,
      chapter: "Комната",
      currentProject: null,
      releasedGames: [],
      employees: [],
      upgrades: [],
      office: { level: 1, location: "Комната" },
      technologies: [],
      history: [],
      events: [],
      marketNews: [],
      competitors: structuredCloneSafe(COMPETITORS),
      crises: [],
      settings: { autosave: true },
      community: { trust: 50, loyalty: 0, toxicity: 5, expectations: 10, hype: 0, engagement: 0 },
      investorPressure: 0,
      companyControl: 100,
      flags: { started: false, firstProject: false, firstRelease: false, firstFan: false, firstEmployee: false, firstOffice: false, bigBugRelease: false, firstHit: false, firstMillion: false },
      market: createMarket()
    };
  }

  function structuredCloneSafe(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function createMarket() {
    const genre = pick(GENRES);
    const theme = pick(THEMES);
    const fallingGenre = pick(GENRES.filter(g => g !== genre));
    const platform = pick(["Browser", "PC", "Mobile"]);
    return {
      popularGenre: genre,
      popularTheme: theme,
      popularPlatform: platform,
      fallingGenre,
      news: marketNewsText(genre, theme, platform, fallingGenre)
    };
  }

  // =========================
  // Helpers
  // =========================
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const money = value => `${Math.round(value).toLocaleString("ru-RU")} ₽`;
  const pct = value => `${Math.round(value)}%`;
  const dateText = s => `${MONTHS[s.month]} ${s.year}`;
  const currentOffice = () => OFFICE_LEVELS[state.office.level] || OFFICE_LEVELS[1];
  const getUpgradeCount = id => state.upgrades.filter(item => item === id).length;
  const hasUpgrade = id => getUpgradeCount(id) > 0;
  const hasTech = id => state.technologies.includes(id);

  state = createDefaultState();

  function setBootStatus(text) {
    const target = document.querySelector("#bootDiagnostics");
    if (target) target.textContent = text;
  }

  function canUseStorage() {
    try {
      const probe = `${SAVE_KEY}Probe`;
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  function readSaveRaw() {
    try {
      return localStorage.getItem(SAVE_KEY);
    } catch (error) {
      return null;
    }
  }

  function addEvent(text, type = "info") {
    state.events.unshift({ text, type, date: dateText(state) });
    state.events = state.events.slice(0, 24);
  }

  function addMarketNews(text) {
    state.marketNews.unshift({ text, date: dateText(state) });
    state.marketNews = state.marketNews.slice(0, 18);
  }

  function addHistory(title, text, type = "milestone") {
    state.history.unshift({ month: MONTHS[state.month], year: state.year, title, text, type });
  }

  function spend(amount, failText = "Денег не хватает.") {
    if (state.money < amount) {
      notify(failText, "warn");
      return false;
    }
    state.money -= amount;
    return true;
  }

  function notify(text, type = "info") {
    addEvent(text, type);
    floatingTexts.push({ text, type, x: 470 + rnd(-80, 80), y: 250 + rnd(-40, 60), life: 1, vy: -28 });
    renderAll();
  }

  function marketNewsText(genre, theme, platform, fallingGenre) {
    const pool = [
      `Игроки снова обсуждают жанр ${genre}.`,
      `${theme} стал главным трендом сезона.`,
      `Платформа ${platform} растет быстрее ожиданий.`,
      `Игроки устали от жанра ${fallingGenre}.`,
      "Инди-разработчики снова спорят о цене коротких игр.",
      "Браузерные игры неожиданно вернулись в разговоры на форумах."
    ];
    return pick(pool);
  }

  function getUpgradeLimit(upgrade) {
    if (upgrade.office) return 1;
    if (upgrade.id === "secondDesk") return Math.max(1, currentOffice().desks - 1);
    if (upgrade.id === "monitor" || upgrade.id === "chair" || upgrade.id === "computer") return Math.max(1, currentOffice().desks);
    return upgrade.max || 1;
  }

  function upgradeEffectTotal(key) {
    return UPGRADES.reduce((sum, upgrade) => sum + (upgrade[key] || 0) * getUpgradeCount(upgrade.id), 0);
  }

  function getUpgradeLockReason(upgrade) {
    if (upgrade.office && state.office.level >= upgrade.office) return "Этот переезд уже не нужен: офис такого уровня или выше открыт.";
    if (upgrade.req && !upgrade.req(state)) return upgrade.reqText || "Условия покупки еще не выполнены.";
    if (getUpgradeCount(upgrade.id) >= getUpgradeLimit(upgrade)) return "Лимит для текущего офиса достигнут.";
    if (state.money < upgrade.cost) return `Не хватает денег: нужно ${money(upgrade.cost)}.`;
    return "";
  }

  function employeeLockReason(employee) {
    const cap = employeeCapacity();
    if (!employee.req(state)) return employee.reqText || "Роль пока закрыта.";
    if (state.employees.length >= cap) return "Нет свободного рабочего места: купи рабочий стол или расширь офис.";
    if (state.money < employee.salary) return `Нужно ${money(employee.salary)} на найм.`;
    return "";
  }

  function employeeCapacity() {
    return currentOffice().employees + getUpgradeCount("secondDesk");
  }

  function availableWorkplaces() {
    return Math.min(currentOffice().desks, 1 + state.employees.length + getUpgradeCount("secondDesk"));
  }

  function marketFitScore(genre, theme, platform) {
    let score = 50;
    const reasons = [];
    if (genre === state.market.popularGenre) { score += 22; reasons.push("жанр в тренде"); }
    if (theme === state.market.popularTheme) { score += 18; reasons.push("тема в тренде"); }
    if (platform === state.market.popularPlatform) { score += 15; reasons.push("платформа растет"); }
    if (genre === state.market.fallingGenre) { score -= 25; reasons.push("жанр перегрет и падает"); }
    if (state.fans > 0) { score += Math.min(12, Math.floor(state.fans / 80)); reasons.push("у студии уже есть ядро фанатов"); }
    if (state.reputation > 0) score += Math.min(10, Math.floor(state.reputation / 12));
    return { score: clamp(score, 5, 100), reasons };
  }

  function marketAdvice(genre = state.market.popularGenre, theme = state.market.popularTheme, platform = state.market.popularPlatform) {
    const fit = marketFitScore(genre, theme, platform);
    const verdict = fit.score >= 80 ? "Отличный рыночный шанс" : fit.score >= 60 ? "Хорошая ставка" : fit.score >= 40 ? "Рискованно, но можно" : "Рынок против этой идеи";
    const reasons = fit.reasons.length ? fit.reasons.join(", ") : "нет явного совпадения с текущим спросом";
    return `${verdict}: ${fit.score}/100. Причины: ${reasons}. Сейчас хотят: ${state.market.popularGenre}, ${state.market.popularTheme}, ${state.market.popularPlatform}. Падает: ${state.market.fallingGenre}.`;
  }

  function getAdvisorAlerts() {
    const alerts = [];
    if (!state.currentProject) alerts.push("Можно начать новый проект. Проверь рыночный радар перед выбором жанра и темы.");
    if (state.currentProject && state.currentProject.progress >= 100) alerts.push(`«${state.currentProject.title}» готова к релизу.`);
    state.releasedGames.filter(game => game.bugs > 10).slice(0, 2).forEach(game => alerts.push(`«${game.title}» требует патча: ${game.bugs} багов.`));
    TECHNOLOGIES.filter(tech => !state.technologies.includes(tech.id) && tech.req(state) && state.money >= tech.cost).slice(0, 2).forEach(tech => alerts.push(`Доступна технология: ${tech.id}.`));
    EMPLOYEE_POOL.filter(emp => emp.req(state) && state.employees.length < employeeCapacity() && state.money >= emp.salary).slice(0, 1).forEach(emp => alerts.push(`Можно нанять: ${emp.role}.`));
    if (state.releasedGames.some(game => game.reviewScore >= 7.5)) alerts.push("У успешной игры можно планировать продолжение вручную: создай новый проект в похожем жанре/теме.");
    return alerts.slice(0, 5);
  }

  function currentMonthIndex() {
    return state.year * 12 + state.month;
  }

  function monthsSinceGameRelease(game) {
    return Math.max(0, currentMonthIndex() - (game.releaseIndex || game.startedIndex || currentMonthIndex()));
  }

  function gameActionStatus(game, action) {
    const age = monthsSinceGameRelease(game);
    if (action === "patch") {
      if (game.bugs <= 10) return { open: false, text: "Патч нужен, когда у игры больше 10 багов." };
      return { open: true, text: "Можно выпустить патч и вернуть часть доверия." };
    }
    if (action === "update") {
      if (age < 1) return { open: false, text: "Крупное обновление открывается через 1 месяц после релиза." };
      if (game.majorUpdates >= 2) return { open: false, text: "Для первой версии игры достаточно двух крупных обновлений." };
      if (state.money < 2500) return { open: false, text: "Нужно 2 500 ₽ на разработку обновления." };
      return { open: true, text: "Можно выпустить крупное обновление: +фанаты, +доверие." };
    }
    if (action === "dlc") {
      if (age < 2) return { open: false, text: "DLC открывается через 2 месяца после релиза." };
      if (game.reviewScore < 6.5) return { open: false, text: "DLC имеет смысл для игр с оценкой 6.5/10 и выше." };
      if (state.reputation < 20) return { open: false, text: "Нужно 20 репутации, чтобы игроки поверили в платное дополнение." };
      if (game.dlc && game.dlc.length >= 2) return { open: false, text: "У этой игры уже вышло достаточно DLC." };
      return { open: true, text: "Можно выпустить DLC и заработать на аудитории игры." };
    }
    if (action === "sequel") {
      if (state.currentProject) return { open: false, text: "Сначала заверши текущий проект." };
      if (age < 4) return { open: false, text: "Продолжение открывается через 4 месяца после релиза." };
      if (game.reviewScore < 7) return { open: false, text: "Продолжение лучше запускать после игры с оценкой 7/10 и выше." };
      if (state.fans < 80 && game.sales < 600) return { open: false, text: "Нужно 80 фанатов или 600 продаж оригинала." };
      return { open: true, text: "Можно начать продолжение на основе уже знакомой аудитории." };
    }
    return { open: false, text: "Действие пока недоступно." };
  }

  function getNavAlertCounts() {
    return {
      home: getAdvisorAlerts().length,
      development: state.currentProject ? (state.currentProject.progress >= 100 ? 1 : 0) : 1,
      studio: UPGRADES.filter(up => !getUpgradeLockReason(up)).length + (state.reputation >= 50 || state.fans >= 300 ? 1 : 0),
      employees: EMPLOYEE_POOL.filter(emp => !employeeLockReason(emp)).length,
      games: state.releasedGames.filter(game =>
        gameActionStatus(game, "patch").open ||
        gameActionStatus(game, "update").open ||
        gameActionStatus(game, "dlc").open ||
        gameActionStatus(game, "sequel").open
      ).length,
      tech: TECHNOLOGIES.filter(tech => !state.technologies.includes(tech.id) && tech.req(state) && state.money >= tech.cost).length,
      market: state.marketNews.length ? 1 : 0
    };
  }

  function getNavAlertText(tab) {
    const counts = getNavAlertCounts();
    if (!counts[tab]) return "";
    const messages = {
      home: getAdvisorAlerts().join(" "),
      development: state.currentProject && state.currentProject.progress >= 100 ? "Текущий проект готов к релизу." : "Можно начать новый проект.",
      studio: "В студии доступны покупки или расширение офиса.",
      employees: "Можно нанять сотрудника или открылась новая роль.",
      games: "У выпущенных игр появились действия: патч, обновление, DLC или продолжение.",
      tech: "Доступны новые технологии для изучения.",
      market: "Есть свежие новости рынка."
    };
    return messages[tab] || "Есть новое уведомление.";
  }

  function teamGroups() {
    const groups = [
      { id: "dev", title: "Разработчики", roles: ["Junior-разработчик", "Middle-разработчик"], icon: "DEV" },
      { id: "art", title: "Арт-отдел", roles: ["Художник"], icon: "ART" },
      { id: "qa", title: "QA", roles: ["Тестировщик"], icon: "QA" },
      { id: "market", title: "Маркетинг", roles: ["Маркетолог"], icon: "PR" },
      { id: "design", title: "Дизайн", roles: ["Геймдизайнер"], icon: "GD" },
      { id: "production", title: "Продюсирование", roles: ["Продюсер"], icon: "PM" }
    ];
    return groups.map(group => {
      const members = state.employees.filter(employee => group.roles.includes(employee.role));
      return { ...group, members };
    });
  }

  // =========================
  // Save / Load
  // =========================
  function saveGame(silent = false) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      if (!silent) notify("Игра сохранена.", "good");
      return true;
    } catch (error) {
      if (!silent) notify("Не удалось сохранить игру. Браузер отклонил запись.", "bad");
      return false;
    }
  }

  function loadGame() {
    let raw = null;
    try {
      raw = localStorage.getItem(SAVE_KEY);
    } catch (error) {
      return { ok: false, reason: "Браузер заблокировал доступ к сохранению." };
    }
    if (!raw) return { ok: false, reason: "Сохранение не найдено." };
    try {
      const loaded = JSON.parse(raw);
      if (!loaded || typeof loaded !== "object" || !loaded.studioName) throw new Error("bad save");
      state = normalizeState(loaded);
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: "Сохранение повреждено." };
    }
  }

  function normalizeState(s) {
    const fresh = createDefaultState(s.studioName || "Моя студия");
    const merged = { ...fresh, ...s };
    merged.office = { ...fresh.office, ...(s.office || {}) };
    merged.community = { ...fresh.community, ...(s.community || {}) };
    merged.flags = { ...fresh.flags, ...(s.flags || {}) };
    merged.settings = { ...fresh.settings, ...(s.settings || {}) };
    merged.market = s.market || createMarket();
    merged.competitors = Array.isArray(s.competitors) ? s.competitors : structuredCloneSafe(COMPETITORS);
    merged.events = Array.isArray(s.events) ? s.events : [];
    merged.marketNews = Array.isArray(s.marketNews) ? s.marketNews : [];
    merged.releasedGames = Array.isArray(s.releasedGames) ? s.releasedGames : [];
    merged.employees = Array.isArray(s.employees) ? s.employees : [];
    merged.upgrades = Array.isArray(s.upgrades) ? s.upgrades : [];
    merged.technologies = Array.isArray(s.technologies) ? s.technologies : [];
    merged.history = Array.isArray(s.history) ? s.history : [];
    merged.crises = Array.isArray(s.crises) ? s.crises : [];
    merged.money = Number.isFinite(Number(merged.money)) ? Number(merged.money) : fresh.money;
    merged.reputation = Number.isFinite(Number(merged.reputation)) ? Number(merged.reputation) : fresh.reputation;
    merged.fans = Number.isFinite(Number(merged.fans)) ? Number(merged.fans) : fresh.fans;
    merged.energy = clamp(Number(merged.energy), 0, 100);
    if (merged.currentProject && !SIZES.some(size => size.id === merged.currentProject.sizeId)) {
      merged.currentProject = null;
      merged.events.unshift({ text: "Поврежденный текущий проект был сброшен при загрузке.", type: "warn", date: dateText(merged) });
    }
    return merged;
  }

  function deleteSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (error) {
      notify("Браузер не разрешил удалить сохранение.", "warn");
      return;
    }
    notify("Сохранение удалено.", "warn");
  }

  function autoSaveImportant() {
    if (!state.settings.autosave) return;
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => saveGame(true), 150);
  }

  // =========================
  // Time, Market, Competitors
  // =========================
  function advanceMonth(s = state, withCosts = true) {
    s.month += 1;
    if (s.month >= 12) {
      s.month = 0;
      s.year += 1;
    }
    if (withCosts) payMonthlyCosts();
    if ((s.year * 12 + s.month) % 3 === 0) updateMarket();
    if (Math.random() < .45) competitorMove();
    checkCrises();
    checkChapters();
  }

  function payMonthlyCosts() {
    const salaries = state.employees.reduce((sum, e) => sum + e.salary, 0);
    const rent = state.office.level <= 1 ? 0 : state.office.level * 1400;
    const total = salaries + rent;
    if (total > 0) {
      state.money -= total;
      addEvent(`Ежемесячные расходы студии: ${money(total)}.`, "cost");
    }
    applyOfficeComfort();
  }

  function applyOfficeComfort() {
    if (!state.employees.length) return;
    const stressRelief = upgradeEffectTotal("stressRelief");
    const burnoutRelief = upgradeEffectTotal("burnoutRelief");
    if (!stressRelief && !burnoutRelief) return;
    state.employees.forEach(employee => {
      employee.stress = clamp(employee.stress - stressRelief, 0, 100);
      employee.burnout = clamp(employee.burnout - burnoutRelief, 0, 100);
    });
    if (stressRelief || burnoutRelief) {
      addEvent(`Офисные улучшения снизили стресс на ${stressRelief} и выгорание на ${burnoutRelief}.`, "good");
    }
  }

  function updateMarket() {
    state.market = createMarket();
    addMarketNews(`Рынок изменился: ${state.market.news}`);
    if (state.currentProject && (state.currentProject.genre === state.market.popularGenre || state.currentProject.theme === state.market.popularTheme)) {
      state.currentProject.hype += 5;
      addEvent("Текущий проект попал в свежий тренд. Хайп растет.", "good");
    }
  }

  function competitorMove() {
    const rival = pick(state.competitors);
    const genre = pick(rival.favoriteGenres);
    const score = clamp(rnd(35, 96) / 10, 1, 10);
    rival.games.push({ genre, score, date: dateText(state) });
    rival.reputation += score > 7.5 ? 4 : score < 4.5 ? -2 : 1;
    const text = score > 8
      ? `${rival.name} выпустила хит в жанре ${genre}. Рынок шумит.`
      : score < 4.5
        ? `${rival.name} провалила дорогой проект. Игроки недовольны.`
        : `${rival.name} выпустила новую ${genre}-игру.`;
    addMarketNews(text);
  }

  // =========================
  // Project System
  // =========================
  function startProject(form) {
    if (state.currentProject) return notify("Проект уже идет. Сначала заверши текущую игру.", "warn");
    const size = SIZES.find(x => x.id === form.size);
    const marketing = MARKETINGS.find(x => x.id === form.marketing);
    const platform = PLATFORMS.find(x => x.id === form.platform);
    if (!size || !marketing || !platform) return notify("Не удалось прочитать параметры проекта.", "bad");
    if (!size.req(state) || !platform.req(state)) return notify("Эта возможность еще не открыта.", "warn");
    const cost = size.cost + marketing.cost;
    if (!spend(cost, `Для старта нужно ${money(cost)}.`)) return;

    const title = form.title.trim() || generateGameTitle(form.genre, form.theme);
    state.currentProject = {
      id: Date.now(),
      title,
      genre: form.genre,
      theme: form.theme,
      platform: form.platform,
      size: size.title,
      sizeId: size.id,
      marketing: marketing.title,
      marketingId: marketing.id,
      priority: form.priority,
      progress: 0,
      stage: STAGES[0],
      quality: 0,
      bugs: Math.max(0, size.bugs + rnd(-2, 4)),
      hype: marketing.hype,
      innovation: 0,
      expenses: cost,
      reviewScore: 0,
      communityRating: 0,
      sales: 0,
      revenue: 0,
      profit: 0,
      released: false,
      patches: [],
      dlc: [],
      liveService: false,
      releaseDate: null,
      startedDate: dateText(state),
      startedIndex: state.year * 12 + state.month,
      marketFit: marketFitScore(form.genre, form.theme, form.platform).score,
      timeline: [{ date: dateText(state), title: "Старт разработки", text: `${form.genre} / ${form.theme} / ${form.platform}. Рыночный прогноз: ${marketFitScore(form.genre, form.theme, form.platform).score}/100.` }]
    };
    state.flags.firstProject = true;
    addHistory("Первый проект", `Студия начала разработку игры «${title}».`, "project");
    notify("Ты начал разработку новой игры. В комнате снова горит свет до поздней ночи.", "good");
    autoSaveImportant();
  }

  function generateGameTitle(genre, theme) {
    return pick([`${theme}: первый билд`, `${genre} в полночь`, `Последний ${theme}`, `${theme} Studio`, `Ночной ${genre}`]);
  }

  function workOnProject() {
    const p = state.currentProject;
    if (!p) return notify("Сначала создай проект.", "warn");
    if (state.energy <= 5) return notify("Основатель на пределе. Команде нужен отдых.", "warn");
    const size = SIZES.find(x => x.id === p.sizeId);
    if (!size) {
      state.currentProject = null;
      notify("Текущий проект был поврежден и сброшен. Создай новую игру.", "bad");
      autoSaveImportant();
      return;
    }
    const priority = PRIORITIES.find(x => x.id === p.priority) || PRIORITIES[3];
    const speedBonus = 1 + getUpgradeCount("internet") * .05 + state.employees.length * .08;
    const progressGain = clamp((100 / size.months) * .52 * priority.speed * speedBonus, 10, 60);
    p.progress = clamp(p.progress + progressGain, 0, 100);
    p.stage = STAGES[Math.min(6, Math.floor(p.progress / 16.7))];

    const team = teamStats();
    const energyBonus = state.energy > 70 ? 3 : state.energy >= 30 ? 1 : -4;
    const qualityGain = Math.max(1, 3 + state.developmentSkill + team.coding * .32 + team.art * .22 + energyBonus + rnd(-1, 3));
    p.quality += Math.round(qualityGain);
    p.innovation += Math.max(0, priority.innovation + rnd(0, 3));
    p.bugs = Math.max(0, p.bugs + rnd(-2, 4) - Math.floor(team.testing / 5));
    if (p.stage === "Полировка") p.bugs = Math.max(0, p.bugs - 5);
    if (p.genre === state.market.popularGenre || p.theme === state.market.popularTheme) p.hype += 2;
    if (p.genre === state.market.fallingGenre) p.hype = Math.max(0, p.hype - 2);

    const energyCost = Math.max(3, 11 - Math.min(6, getUpgradeCount("chair") * 2) - upgradeEffectTotal("energySave"));
    state.energy = clamp(state.energy - energyCost, 0, 100);
    state.employees.forEach(e => {
      e.energy = clamp(e.energy - rnd(4, 9), 0, 100);
      e.stress = clamp(e.stress + rnd(1, 5), 0, 100);
      e.burnout = clamp(e.burnout + (e.energy < 35 ? 5 : 1), 0, 100);
      e.state = e.energy < 25 ? "tired" : "working";
    });

    floatingTexts.push({ text: `+${Math.round(qualityGain)} качество`, type: "good", x: 500, y: 260, life: 1, vy: -28 });
    if (Math.random() < .24) randomDevelopmentEvent();
    if (Math.random() < .12 && state.employees.some(e => e.burnout > 65)) queueStoryEvent("tiredEmployee");
    advanceMonth();
    if (p.progress >= 100 && p.bugs > 12 && Math.random() < .55) queueStoryEvent("rawProject");
    notify(`Работа над «${p.title}»: этап «${p.stage}».`, "info");
    autoSaveImportant();
  }

  function randomDevelopmentEvent() {
    const p = state.currentProject;
    const events = [
      () => { p.quality += 5; notify("Ночью пришла отличная идея. Прототип стал живее.", "good"); },
      () => { p.bugs += 5; notify("Старый компьютер начал шуметь. Железо напоминает о себе.", "warn"); },
      () => { p.hype += 6; notify("Игроки заметили скриншот проекта на форуме.", "good"); },
      () => { state.energy = clamp(state.energy - 10, 0, 100); p.quality += 2; notify("Долгая ночная сессия дала результат, но силы тают.", "warn"); },
      () => { p.bugs = Math.max(0, p.bugs - 4); notify("Ты поймал неприятный баг до релиза.", "good"); }
    ];
    pick(events)();
  }

  function releaseProject() {
    const p = state.currentProject;
    if (!p) return notify("Нет проекта для релиза.", "warn");
    if (p.progress < 100) return notify("Проект еще не готов к релизу.", "warn");

    const size = SIZES.find(x => x.id === p.sizeId);
    if (!size) {
      state.currentProject = null;
      notify("Релиз отменен: данные проекта повреждены.", "bad");
      autoSaveImportant();
      return;
    }
    const priority = PRIORITIES.find(x => x.id === p.priority) || PRIORITIES[3];
    const team = teamStats();
    const techQuality = TECHNOLOGIES.filter(t => state.technologies.includes(t.id)).reduce((sum, t) => sum + (t.quality || 0), 0);
    const upgradeQuality = UPGRADES.reduce((sum, u) => sum + (u.quality || 0) * getUpgradeCount(u.id), 0);
    const bugMods = UPGRADES.reduce((sum, u) => sum + (u.bugs || 0) * getUpgradeCount(u.id), 0);
    let finalQuality = 10 + state.developmentSkill * 3 + state.studioLevel * 2 + team.coding * .7 + team.art * .42 + techQuality + upgradeQuality + priority.quality + rnd(-10, 15);
    finalQuality += state.energy > 70 ? 10 : state.energy >= 30 ? 3 : -8;
    if (p.genre === state.market.popularGenre || p.theme === state.market.popularTheme) finalQuality += 5;
    finalQuality += p.quality * .38;
    finalQuality = Math.max(1, Math.round(finalQuality));

    let bugs = p.bugs + (state.energy < 30 ? 10 : 0) + (hasUpgrade("computer") ? -5 : 5) + priority.bugs + bugMods + rnd(-5, 10);
    bugs -= Math.floor(team.testing * .9);
    bugs = Math.max(0, Math.round(bugs));

    const randomFactor = (rnd(-10, 12) / 10);
    let score = finalQuality / 10 - bugs / 10 + p.hype / 50 + p.innovation / 20 + randomFactor;
    score = clamp(score, 1, 10);
    const communityRating = clamp(score + rnd(-8, 8) / 10 + (state.community.trust - 50) / 80, 1, 10);
    const trendMult = (p.genre === state.market.popularGenre || p.theme === state.market.popularTheme || p.platform === state.market.popularPlatform) ? 1.25 : 1;
    const fallingMult = p.genre === state.market.fallingGenre ? .78 : 1;
    const platform = PLATFORMS.find(x => x.id === p.platform) || PLATFORMS[0];
    const baseSales = score * 100 + state.fans * 3 + state.reputation * 15 + p.hype * 20;
    const sales = Math.max(0, Math.round(baseSales * size.mult * platform.mult * trendMult * fallingMult * (rnd(80, 135) / 100)));
    const revenue = sales * size.price;
    const profit = revenue - p.expenses;
    const fanGain = Math.max(0, Math.round(sales * (score >= 7 ? .045 : .018) - bugs * .15));
    const repChange = Math.round(score - 5 - bugs / 18 + (profit > 0 ? 2 : -1));

    Object.assign(p, {
      progress: 100,
      stage: "Поддержка",
      quality: finalQuality,
      bugs,
      reviewScore: Number(score.toFixed(1)),
      communityRating: Number(communityRating.toFixed(1)),
      sales,
      revenue,
      profit,
      released: true,
      releaseDate: dateText(state),
      releaseIndex: currentMonthIndex(),
      spentMonths: Math.max(1, state.year * 12 + state.month - (p.startedIndex || state.year * 12 + state.month) + 1),
      timeline: [...(p.timeline || []), { date: dateText(state), title: "Релиз", text: `Оценка ${Number(score.toFixed(1))}/10, продажи ${sales.toLocaleString("ru-RU")}, прибыль ${money(profit)}.` }]
    });

    state.money += revenue;
    state.fans = Math.max(0, state.fans + fanGain);
    state.reputation = Math.max(0, state.reputation + repChange);
    state.developmentSkill += score >= 7 ? 2 : 1;
    state.community.trust = clamp(state.community.trust + repChange * 2 - (bugs > 20 ? 12 : 0), 0, 100);
    state.community.loyalty = clamp(state.community.loyalty + fanGain / 10, 0, 100);
    state.community.toxicity = clamp(state.community.toxicity + (bugs > 20 ? 12 : -2), 0, 100);
    state.community.engagement = clamp(state.community.engagement + p.hype / 3 + fanGain / 12, 0, 100);
    state.releasedGames.unshift(p);
    state.currentProject = null;
    state.flags.firstRelease = true;
    if (fanGain > 0 && !state.flags.firstFan) {
      state.flags.firstFan = true;
      queueStoryEvent("firstWarmReview");
      addHistory("Первый фанат", "Кто-то впервые ждет следующую игру студии.", "community");
    }
    if (bugs > 20) state.flags.bigBugRelease = true;
    if (score < 4) startCrisis("Провальный релиз", `«${p.title}» получила слабые оценки. Комьюнити требует ответа.`);
    if (bugs > 25) startCrisis("Скандал из-за багов", `Игроки жалуются на баги в «${p.title}».`);
    if (score >= 8.5 && !state.flags.firstHit) {
      state.flags.firstHit = true;
      addHistory("Первый хит", `«${p.title}» стала хитом и принесла студии имя.`, "hit");
    }
    if (state.money >= 1000000 && !state.flags.firstMillion) {
      state.flags.firstMillion = true;
      addHistory("Первый миллион", "На счету студии впервые появился миллион рублей.", "money");
    }
    addHistory("Релиз", `«${p.title}» вышла с оценкой ${p.reviewScore}/10 и продажами ${p.sales.toLocaleString("ru-RU")} копий.`, score >= 8 ? "hit" : score < 4 ? "fail" : "release");
    showReleaseModal(p, fanGain, repChange);
    state.employees.forEach(e => e.state = score >= 7 ? "celebrating" : "stressed");
    advanceMonth();
    checkGameOver();
    autoSaveImportant();
  }

  function teamStats() {
    return state.employees.reduce((acc, e) => {
      const burnoutPenalty = e.burnout > 70 ? .55 : 1;
      acc.coding += (e.coding || 0) * burnoutPenalty;
      acc.art += (e.art || 0) * burnoutPenalty;
      acc.testing += (e.testing || 0) * burnoutPenalty;
      acc.marketing += (e.marketing || 0) * burnoutPenalty;
      acc.skill += (e.skill || 0) * burnoutPenalty;
      return acc;
    }, { coding: 0, art: 0, testing: 0, marketing: 0, skill: 0 });
  }

  function showReleaseModal(game, fanGain, repChange) {
    const status = game.reviewScore < 4 ? "провал" : game.reviewScore < 6.5 ? "нормально" : game.reviewScore < 8.3 ? "успех" : game.reviewScore < 9.4 ? "хит" : "легендарная игра";
    const cls = game.reviewScore < 4 ? "status-fail" : game.reviewScore < 6.5 ? "status-ok" : game.reviewScore < 8.3 ? "status-success" : "status-hit";
    const review = pick([
      "Игра странная, но в ней есть душа.",
      "Багов много, но идея классная.",
      `Наконец-то кто-то сделал нормальную игру про ${game.theme.toLowerCase()}.`,
      "Студия обещала больше, чем смогла сделать.",
      "Жду следующую игру."
    ]);
    openModal(`
      <h2>Релиз: ${escapeHtml(game.title)}</h2>
      <p class="muted">${game.genre} / ${game.theme} / ${game.platform}</p>
      <div class="metric-grid">
        <div class="metric"><b>${game.reviewScore}/10</b><small>оценка критиков</small></div>
        <div class="metric"><b>${game.communityRating}/10</b><small>оценка игроков</small></div>
        <div class="metric"><b>${game.sales.toLocaleString("ru-RU")}</b><small>продажи</small></div>
        <div class="metric"><b>${money(game.revenue)}</b><small>выручка</small></div>
        <div class="metric"><b>${money(game.profit)}</b><small>прибыль</small></div>
        <div class="metric"><b>${game.bugs}</b><small>баги</small></div>
      </div>
      <div class="card">
        <h4 class="${cls}">${status.toUpperCase()}</h4>
        <p>${review}</p>
        <p>Фанаты: +${fanGain}. Репутация: ${repChange >= 0 ? "+" : ""}${repChange}.</p>
      </div>
    `);
    notify("После релиза команда радуется первым продажам.", "good");
  }

  function patchGame(id) {
    const game = state.releasedGames.find(g => g.id === id);
    if (!game) return;
    if (game.bugs <= 10) return notify("У этой игры уже нет критичного количества багов.", "warn");
    const cost = Math.max(600, Math.round(game.expenses * .16));
    if (!spend(cost, `Патч стоит ${money(cost)}.`)) return;
    const fixed = rnd(7, 16);
    game.bugs = Math.max(0, game.bugs - fixed);
    game.patches.push({ date: dateText(state), fixed, cost });
    game.timeline = game.timeline || [];
    game.timeline.push({ date: dateText(state), title: "Патч", text: `Исправлено ${fixed} багов. Стоимость: ${money(cost)}.` });
    state.reputation += game.bugs <= 10 ? 2 : 1;
    state.community.trust = clamp(state.community.trust + 5, 0, 100);
    addHistory("Патч", `Для «${game.title}» выпущен патч: исправлено ${fixed} багов.`, "patch");
    notify("Патч вышел. Часть игроков вернулась и поблагодарила студию.", "good");
    autoSaveImportant();
  }

  function releaseMajorUpdate(id) {
    const game = state.releasedGames.find(g => g.id === id);
    if (!game) return;
    const status = gameActionStatus(game, "update");
    if (!status.open) return notify(status.text, "warn");
    if (!spend(2500, "Крупное обновление стоит 2 500 ₽.")) return;
    game.majorUpdates = (game.majorUpdates || 0) + 1;
    game.bugs = Math.max(0, game.bugs - rnd(2, 7));
    const fans = rnd(8, 28);
    state.fans += fans;
    state.community.trust = clamp(state.community.trust + 4, 0, 100);
    game.timeline = game.timeline || [];
    game.timeline.push({ date: dateText(state), title: "Крупное обновление", text: `Новых фанатов: ${fans}. Багов осталось: ${game.bugs}.` });
    addHistory("Крупное обновление", `Для «${game.title}» вышло крупное обновление. Новых фанатов: ${fans}.`, "update");
    notify(`Крупное обновление для «${game.title}» вышло. +${fans} фанатов.`, "good");
    autoSaveImportant();
  }

  function releaseDlc(id) {
    const game = state.releasedGames.find(g => g.id === id);
    if (!game) return;
    const status = gameActionStatus(game, "dlc");
    if (!status.open) return notify(status.text, "warn");
    const cost = Math.max(3000, Math.round(game.expenses * .25));
    if (!spend(cost, `DLC стоит ${money(cost)}.`)) return;
    const revenue = Math.round(Math.max(500, game.sales * (game.reviewScore / 10) * 18));
    game.dlc = game.dlc || [];
    game.dlc.push({ date: dateText(state), revenue, cost });
    game.timeline = game.timeline || [];
    game.timeline.push({ date: dateText(state), title: "DLC", text: `Выручка ${money(revenue)}, стоимость ${money(cost)}.` });
    state.money += revenue;
    state.fans += Math.max(4, Math.round(game.sales * .015));
    state.reputation += game.reviewScore >= 8 ? 2 : 1;
    addHistory("DLC", `Для «${game.title}» вышло DLC. Выручка: ${money(revenue)}.`, "dlc");
    notify(`DLC для «${game.title}» принесло ${money(revenue)}.`, "good");
    autoSaveImportant();
  }

  function startSequel(id) {
    const game = state.releasedGames.find(g => g.id === id);
    if (!game) return;
    const status = gameActionStatus(game, "sequel");
    if (!status.open) return notify(status.text, "warn");
    const sizeId = state.reputation >= 30 || state.fans >= 200 ? "medium" : "small";
    startProject({
      title: `${game.title} 2`,
      genre: game.genre,
      theme: game.theme,
      platform: game.platform,
      size: sizeId,
      marketing: state.money >= 2500 ? "streamers" : "forum",
      priority: "quality"
    });
    if (state.currentProject) {
      state.currentProject.hype += 12;
      state.currentProject.quality += 4;
      addHistory("Продолжение", `Студия начала разработку продолжения «${game.title}».`, "sequel");
      notify(`Началась разработка продолжения «${game.title}». Старые фанаты уже спорят на форумах.`, "good");
    }
  }

  // =========================
  // Office / Employees / Tech
  // =========================
  function buyUpgrade(id) {
    const up = UPGRADES.find(x => x.id === id);
    if (!up) return;
    const reason = getUpgradeLockReason(up);
    if (reason) return notify(reason, "warn");
    if (!spend(up.cost, `Для улучшения нужно ${money(up.cost)}.`)) return;
    state.upgrades.push(id);
    if (up.office) {
      state.office.level = Math.max(state.office.level, up.office);
      state.studioLevel = state.office.level;
      state.office.location = currentOffice().title;
      addHistory("Первый офис", "Студия переехала из комнаты в настоящий рабочий офис.", "office");
      state.flags.firstOffice = true;
    }
    notify(`${up.title} куплено. ${up.effect}. Всего: ${getUpgradeCount(id)}.`, "good");
    checkChapters();
    autoSaveImportant();
  }

  function expandOffice() {
    const next = state.office.level + 1;
    if (!OFFICE_LEVELS[next]) return notify("Дальше только собственный кампус. Это уже вершина.", "warn");
    const cost = [0, 0, 25000, 65000, 160000, 420000, 900000][next] || 999999;
    const reqRep = [0, 0, 50, 100, 180, 300, 500][next] || 999;
    if (state.reputation < reqRep && state.fans < reqRep * 6) return notify(`Для переезда нужна репутация ${reqRep} или больше фанатов.`, "warn");
    if (!spend(cost, `Переезд стоит ${money(cost)}.`)) return;
    state.office.level = next;
    state.studioLevel = next;
    state.office.location = OFFICE_LEVELS[next].title;
    addHistory("Расширение офиса", `Студия переехала: ${state.office.location}.`, "office");
    notify(`Новая локация открыта: ${state.office.location}.`, "good");
    checkChapters();
    autoSaveImportant();
  }

  function hireEmployee(role) {
    const template = EMPLOYEE_POOL.find(e => e.role === role);
    if (!template) return;
    const reason = employeeLockReason(template);
    if (reason) return notify(reason, "warn");
    const hiringCost = template.salary;
    if (!spend(hiringCost, `Найм стоит ${money(hiringCost)}.`)) return;
    const employee = {
      id: Date.now() + Math.random(),
      name: pick(NAMES),
      role: template.role,
      specialization: template.role,
      salary: template.salary,
      mood: 70,
      burnout: 0,
      stress: 10,
      energy: 100,
      skill: rnd(2, 8),
      creativity: rnd(2, 10),
      loyalty: rnd(35, 90),
      communication: rnd(2, 9),
      coding: template.coding,
      art: template.art,
      testing: template.testing,
      marketing: template.marketing,
      management: template.role === "Продюсер" ? 8 : 1,
      traits: [pick(TRAITS)],
      goals: ["сделать игру, которой можно гордиться"],
      fears: ["выгорание перед релизом"],
      state: "idle",
      workplaceId: state.employees.length + 1
    };
    state.employees.push(employee);
    if (!state.flags.firstEmployee) {
      state.flags.firstEmployee = true;
      addHistory("Первый сотрудник", `${employee.name} сел за второй стол. Теперь это уже похоже на студию.`, "team");
    }
    notify(`${employee.name} присоединился к студии: ${employee.role}.`, "good");
    checkChapters();
    autoSaveImportant();
  }

  function restTeam(fromChoice = false) {
    const restBonus = upgradeEffectTotal("restEnergy");
    state.energy = clamp(state.energy + 35 + restBonus, 0, 100);
    state.employees.forEach(e => {
      e.energy = clamp(e.energy + 35 + restBonus, 0, 100);
      e.stress = clamp(e.stress - 25 - upgradeEffectTotal("stressRelief"), 0, 100);
      e.burnout = clamp(e.burnout - 18 - upgradeEffectTotal("burnoutRelief"), 0, 100);
      e.state = "idle";
    });
    if (state.currentProject) state.currentProject.hype = Math.max(0, state.currentProject.hype - 4);
    advanceMonth(state, !fromChoice);
    notify("Команда отдохнула. В офисе снова легче дышать.", "good");
    autoSaveImportant();
  }

  function researchTech(id) {
    const tech = TECHNOLOGIES.find(t => t.id === id);
    if (!tech) return;
    if (state.technologies.includes(id)) return notify("Эта технология уже изучена.", "warn");
    if (!tech.req(state)) return notify(techLockReason(tech), "warn");
    if (!spend(tech.cost, `Исследование стоит ${money(tech.cost)}.`)) return;
    state.technologies.push(id);
    addHistory("Технология", `Студия освоила: ${id}.`, "tech");
    notify(`${id}: технология внедрена.`, "good");
    autoSaveImportant();
  }

  function takeInvestment() {
    if (state.companyControl <= 45) return notify("Инвесторы уже слишком сильно влияют на компанию.", "warn");
    state.money += 40000;
    state.companyControl -= 12;
    state.investorPressure += 18;
    addHistory("Инвестиции", "Студия получила инвестиции, но отдала часть контроля.", "money");
    notify("Инвестиции получены: +40 000 ₽. Давление инвесторов выросло.", "warn");
    autoSaveImportant();
  }

  function attendExpo() {
    const cost = state.office.level < 3 ? 5000 : 15000;
    if (!spend(cost, `Участие стоит ${money(cost)}.`)) return;
    const hype = rnd(15, 40);
    const fans = rnd(10, 80);
    if (state.currentProject) state.currentProject.hype += hype;
    state.fans += fans;
    if (Math.random() < .22) {
      state.reputation += 8;
      addHistory("Награда", `Студия получила награду ${pick(["Best Indie", "Best Narrative", "Community Choice", "Technical Innovation"])}.`, "award");
    }
    notify(`Выставка сработала: +${fans} фанатов, +${hype} хайпа.`, "good");
    autoSaveImportant();
  }

  function runProjectPromotion(type) {
    const project = state.currentProject;
    if (!project) return notify("Сначала начни разработку игры.", "warn");
    const actions = {
      diary: { title: "Дневник разработки", cost: 600, hype: 8, fans: 2, rep: 1, text: "Ты опубликовал дневник разработки. Игрокам понравилась честность." },
      demo: { title: "Публичное демо", cost: 1800, hype: 18, fans: 8, rep: 2, quality: -1, bugs: 2, text: "Демо привлекло игроков, но ранний билд показал пару шероховатостей." },
      ads: { title: "Рекламная акция", cost: 3500, hype: 28, fans: 14, rep: 1, text: "Рекламная акция привела новую аудиторию." },
      showcase: { title: "Показ на площадке", cost: 6500, hype: 42, fans: 24, rep: 4, text: "Площадка заметила игру. Форумы оживились." }
    };
    const action = actions[type];
    if (!action) return;
    if (!spend(action.cost, `${action.title} стоит ${money(action.cost)}.`)) return;
    project.hype += action.hype;
    project.quality += action.quality || 0;
    project.bugs = Math.max(0, project.bugs + (action.bugs || 0));
    project.expenses += action.cost;
    state.fans += action.fans;
    state.reputation += action.rep;
    project.timeline = project.timeline || [];
    project.timeline.push({ date: dateText(state), title: action.title, text: action.text });
    addHistory(action.title, `${action.text} Хайп проекта: +${action.hype}.`, "marketing");
    notify(`${action.title}: +${action.hype} хайпа, +${action.fans} фанатов.`, "good");
    autoSaveImportant();
  }

  // =========================
  // Story / Crisis / Chapters
  // =========================
  function queueStoryEvent(id) {
    if (!STORY_EVENTS[id]) return;
    modalQueue.push(id);
    processModalQueue();
  }

  function processModalQueue() {
    if (!$("#modalLayer").classList.contains("hidden") || modalQueue.length === 0) return;
    const id = modalQueue.shift();
    const ev = STORY_EVENTS[id];
    const choices = ev.choices.map((choice, index) => `<button data-choice="${index}">${choice.text}</button>`).join("");
    openModal(`<h2>${ev.title}</h2><p>${ev.text}</p><div class="choice-list">${choices}</div>`, false);
    $$("#modalContent [data-choice]").forEach(btn => {
      btn.addEventListener("click", () => {
        const choice = ev.choices[Number(btn.dataset.choice)];
        choice.effects(state);
        closeModal();
        openModal(`<h2>${ev.title}</h2><p>${choice.resultText}</p>`);
        addHistory(ev.title, choice.resultText, "story");
        autoSaveImportant();
      });
    });
  }

  function startCrisis(title, text) {
    if (state.crises.some(c => !c.resolved && c.title === title)) return;
    if (!$("#modalLayer").classList.contains("hidden")) {
      addHistory("Кризис", `${title}: ${text}`, "crisis");
      addEvent(`${title}: кризис добавлен в историю студии.`, "warn");
      return;
    }
    const crisis = { id: Date.now(), title, stage: 1, text, resolved: false };
    state.crises.unshift(crisis);
    addHistory("Кризис", `${title}: ${text}`, "crisis");
    openModal(`
      <h2>${title}</h2>
      <p>${text}</p>
      <p class="muted">Кризис только начинается. Решение повлияет на доверие и репутацию.</p>
      <div class="choice-list">
        <button data-crisis="patch">Выпустить патч и извиниться</button>
        <button data-crisis="bonus">Дать игрокам бонус</button>
        <button data-crisis="silent">Молчать и делать новую игру</button>
      </div>
    `, false);
    $$("#modalContent [data-crisis]").forEach(btn => btn.addEventListener("click", () => resolveCrisis(crisis.id, btn.dataset.crisis)));
  }

  function resolveCrisis(id, action) {
    const crisis = state.crises.find(c => c.id === id);
    if (!crisis) return;
    let result = "";
    if (action === "patch") {
      state.money -= 2500;
      state.reputation += 3;
      state.community.trust += 8;
      result = "Студия признала ошибку и быстро выпустила исправления. Часть доверия удалось вернуть.";
    } else if (action === "bonus") {
      state.money -= 5000;
      state.fans += 12;
      state.community.loyalty += 10;
      result = "Бонус стоил денег, но комьюнити оценило жест.";
    } else {
      state.reputation = Math.max(0, state.reputation - 6);
      state.community.trust -= 14;
      state.community.toxicity += 10;
      result = "Молчание сэкономило деньги, но ударило по доверию.";
    }
    crisis.resolved = true;
    crisis.stage = 5;
    crisis.result = result;
    closeModal();
    openModal(`<h2>Кризис завершен</h2><p>${result}</p>`);
    addHistory("Кризис завершен", result, "crisis");
    autoSaveImportant();
  }

  function checkCrises() {
    if (state.crises.some(c => !c.resolved) || !$("#modalLayer").classList.contains("hidden")) return;
    if (state.money < 1000 && Math.random() < .35) return startCrisis("Финансовый кризис", "Денег почти не осталось. Любое решение теперь кажется рискованным.");
    if (state.energy < 18 && Math.random() < .25) return startCrisis("Выгорание команды", "Свет в офисе горит слишком поздно. Люди устали.");
    if (state.companyControl < 60 && state.investorPressure > 40 && Math.random() < .2) startCrisis("Давление инвесторов", "Инвесторы требуют ускорить релиз, даже если игра сыровата.");
  }

  function checkChapters() {
    const old = state.chapter;
    if (state.office.level >= 5 || state.money >= 1000000) state.chapter = "Корпорация";
    else if (state.office.level >= 4) state.chapter = "Издательство";
    else if (state.reputation >= 100 || state.fans >= 1000) state.chapter = "Студия с именем";
    else if (state.office.level >= 2) state.chapter = "Первый офис";
    else if (state.employees.length > 0) state.chapter = "Команда";
    else state.chapter = "Комната";
    if (old !== state.chapter) {
      const descriptions = {
        "Команда": "Теперь это уже не одиночный проект, а маленькая команда.",
        "Первый офис": "Студия становится настоящей компанией.",
        "Студия с именем": "Игроки ждут релизы, ошибки становятся заметнее.",
        "Издательство": "Компания может готовиться к публикации чужих игр.",
        "Корпорация": "Студия становится крупным игроком рынка."
      };
      addHistory("Новая глава", `${state.chapter}: ${descriptions[state.chapter] || ""}`, "chapter");
      openModal(`<h2>Глава: ${state.chapter}</h2><p>${descriptions[state.chapter] || "Путь продолжается."}</p>`);
    }
  }

  function checkGameOver() {
    if (state.money < -10000 && !state.currentProject) {
      openModal(`
        <h2>Студия закрылась</h2>
        <p>Долги стали слишком большими. Команда разошлась, офис опустел, а последняя игра так и не смогла спасти компанию. Но каждая империя начинается с новой попытки.</p>
        <button class="primary-btn" id="restartGameOver">Начать заново</button>
      `, false);
      $("#restartGameOver").addEventListener("click", () => newGame(state.studioName));
    }
  }

  // =========================
  // Canvas Renderer / Animation
  // =========================
  let canvas = null;
  let ctx = null;
  const tileWidth = 64;
  const tileHeight = 32;

  function ensureCanvas() {
    if (!canvas) canvas = $("#officeCanvas");
    if (!canvas) return false;
    if (!ctx) ctx = canvas.getContext("2d");
    return Boolean(ctx);
  }

  function resizeCanvas() {
    if (!ensureCanvas()) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = rect.width || 960;
    const height = rect.height || 620;
    canvas.width = Math.max(720, Math.floor(width * dpr));
    canvas.height = Math.max(430, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isoToScreen(x, y, z = 0) {
    if (!ensureCanvas()) return { x: 0, y: 0 };
    const office = currentOffice();
    const offsetX = canvas.getBoundingClientRect().width / 2;
    const offsetY = 120 + Math.max(0, (10 - office.height) * 5);
    return {
      x: (x - y) * tileWidth / 2 + offsetX,
      y: (x + y) * tileHeight / 2 - z + offsetY
    };
  }

  function renderScene(timestamp = 0) {
    if ($("#gameApp").classList.contains("hidden")) return;
    if (!ensureCanvas()) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    ctx.clearRect(0, 0, rect.width, rect.height);
    drawOfficeMap2D(rect, timestamp);
    drawFloatingTexts(timestamp);
  }

  function drawOfficeMap2D(rect, timestamp) {
    drawBackground(rect);
    const rooms = getOfficeRooms(rect);
    rooms.forEach(room => drawDepartmentRoom(room, timestamp));
    drawOfficeDecor2D(rooms, timestamp);
    drawTeamMembers2D(rooms, timestamp);
  }

  function getOfficeRooms(rect) {
    const pad = 18;
    const captionPad = 96;
    const w = Math.max(175, (rect.width - pad * 2 - 18) / 2);
    const h = Math.max(94, (rect.height - pad * 2 - captionPad - 18) / 3);
    const room = (id, title, code, x, y, color) => ({ id, title, code, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), color });
    return [
      room("dev", "Разработка", "DEV", pad, pad, "#d8edf3"),
      room("art", "Арт", "ART", pad + w + 18, pad, "#efd8f3"),
      room("qa", "Тесты", "QA", pad, pad + h + 9, "#e7f0d0"),
      room("market", "Маркетинг", "PR", pad + w + 18, pad + h + 9, "#f4dfc4"),
      room("production", "Продюсеры", "PM", pad, pad + h * 2 + 18, "#e6ddf6"),
      room("lounge", "Отдых", "REST", pad + w + 18, pad + h * 2 + 18, "#f8edc2")
    ];
  }

  function drawDepartmentRoom(room, timestamp) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#7c6848";
    ctx.fillRect(room.x + 5, room.y + 5, room.w, room.h);
    ctx.fillStyle = room.color;
    ctx.fillRect(room.x, room.y, room.w, room.h);
    ctx.fillStyle = "#fff9df";
    ctx.fillRect(room.x + 5, room.y + 5, room.w - 10, 25);
    ctx.strokeStyle = "#5c4830";
    ctx.lineWidth = 3;
    ctx.strokeRect(room.x, room.y, room.w, room.h);
    ctx.strokeStyle = "rgba(92,72,48,.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(room.x + 5, room.y + 5, room.w - 10, 25);
    ctx.fillStyle = "rgba(255,255,255,.34)";
    for (let x = room.x + 12; x < room.x + room.w - 10; x += 26) {
      ctx.fillRect(x, room.y + 43, 13, 2);
    }
    ctx.fillStyle = "#5c4830";
    ctx.font = "bold 12px Trebuchet MS";
    ctx.fillText(room.code, room.x + 11, room.y + 22);
    ctx.font = "bold 13px Trebuchet MS";
    ctx.fillText(room.title, room.x + 48, room.y + 22);
    ctx.fillStyle = "#d7edf0";
    ctx.fillRect(room.x + room.w - 48, room.y + 8, 32, 18);
    ctx.strokeStyle = "#5c4830";
    ctx.strokeRect(room.x + room.w - 48, room.y + 8, 32, 18);
    ctx.fillStyle = `rgba(47,126,148,${.2 + Math.sin(timestamp / 500) * .08})`;
    ctx.fillRect(room.x + room.w - 43, room.y + 12, 22, 10);
    ctx.restore();
  }

  function drawOfficeDecor2D(rooms, timestamp) {
    const byId = Object.fromEntries(rooms.map(room => [room.id, room]));
    if (getUpgradeCount("poster")) rooms.slice(0, Math.min(rooms.length, getUpgradeCount("poster"))).forEach((room, i) => drawPoster(room.x + 18 + i * 6, room.y + 28, i));
    if (getUpgradeCount("plant")) rooms.slice(0, Math.min(rooms.length, getUpgradeCount("plant"))).forEach((room, i) => drawPlant(room.x + room.w - 28, room.y + room.h - 28, i));
    if (hasUpgrade("coffeeCorner")) drawCoffeeCorner(byId.lounge, timestamp);
    if (hasUpgrade("snackMachine")) drawSnackMachine(byId.lounge, timestamp);
    if (hasUpgrade("canteen")) drawCanteen(byId.lounge);
    if (hasUpgrade("lounge")) drawSofa(byId.lounge);
  }

  function drawPoster(x, y, index) {
    ctx.fillStyle = ["#b94b4b", "#277f8c", "#744f9f"][index % 3];
    ctx.fillRect(x, y, 22, 16);
    ctx.strokeStyle = "#5c4830";
    ctx.strokeRect(x, y, 22, 16);
    ctx.fillStyle = "#ffe27a";
    ctx.fillRect(x + 5, y + 4, 12, 3);
  }

  function drawPlant(x, y, index) {
    ctx.fillStyle = "#8b5a32";
    ctx.fillRect(x - 5, y + 9, 14, 10);
    ctx.fillStyle = ["#2f8f46", "#3ca35a", "#267a3d"][index % 3];
    ctx.fillRect(x - 9, y, 8, 10);
    ctx.fillRect(x + 1, y - 4, 8, 14);
    ctx.fillRect(x + 8, y + 2, 7, 9);
  }

  function drawCoffeeCorner(room, timestamp) {
    ctx.fillStyle = "#6b5334";
    ctx.fillRect(room.x + 14, room.y + room.h - 38, 42, 24);
    ctx.fillStyle = "#d7edf0";
    ctx.fillRect(room.x + 22, room.y + room.h - 52, 20, 18);
    ctx.fillStyle = Math.sin(timestamp / 250) > 0 ? "#2f8f46" : "#d78f00";
    ctx.fillRect(room.x + 38, room.y + room.h - 45, 5, 5);
  }

  function drawSnackMachine(room, timestamp) {
    ctx.fillStyle = "#b33d3d";
    ctx.fillRect(room.x + room.w - 78, room.y + room.h - 64, 28, 48);
    ctx.fillStyle = "#fff9df";
    ctx.fillRect(room.x + room.w - 72, room.y + room.h - 56, 16, 16);
    ctx.fillStyle = Math.sin(timestamp / 300) > 0 ? "#ffe27a" : "#7fd7de";
    ctx.fillRect(room.x + room.w - 70, room.y + room.h - 36, 12, 5);
  }

  function drawCanteen(room) {
    ctx.fillStyle = "#8c5f39";
    ctx.fillRect(room.x + 78, room.y + room.h - 38, 54, 18);
    ctx.fillStyle = "#fff9df";
    ctx.fillRect(room.x + 84, room.y + room.h - 48, 12, 8);
    ctx.fillRect(room.x + 105, room.y + room.h - 48, 12, 8);
  }

  function drawSofa(room) {
    ctx.fillStyle = "#3fa7b4";
    ctx.fillRect(room.x + room.w - 142, room.y + room.h - 40, 52, 20);
    ctx.fillStyle = "#2f7f89";
    ctx.fillRect(room.x + room.w - 146, room.y + room.h - 52, 60, 16);
  }

  function drawTeamMembers2D(rooms, timestamp) {
    const roomByRole = {
      "Junior-разработчик": "dev",
      "Middle-разработчик": "dev",
      "Художник": "art",
      "Тестировщик": "qa",
      "Маркетолог": "market",
      "Геймдизайнер": "production",
      "Продюсер": "production"
    };
    const founderRoom = state.currentProject ? "dev" : "production";
    drawWorker2D(rooms.find(room => room.id === founderRoom), 0, { name: "Ты", role: "Основатель", state: state.currentProject ? "working" : "thinking", energy: state.energy }, timestamp);
    state.employees.forEach((employee, index) => {
      const room = rooms.find(item => item.id === (roomByRole[employee.role] || "dev"));
      drawWorker2D(room, index + 1, employee, timestamp);
    });
  }

  function drawWorker2D(room, index, person, timestamp) {
    if (!room) return;
    const cols = Math.max(2, Math.floor((room.w - 34) / 58));
    const local = index % 10;
    const x = room.x + 24 + (local % cols) * 58;
    const y = room.y + 56 + Math.floor(local / cols) * 44;
    if (y > room.y + room.h - 34) return;
    drawTinyDesk2D(x, y, index, timestamp);
    drawPixelPerson2D(x + 22, y + 22, index, person, timestamp);
  }

  function drawTinyDesk2D(x, y, index, timestamp) {
    ctx.fillStyle = "#8c5f39";
    ctx.fillRect(x, y, 42, 18);
    ctx.fillStyle = "#5d3c25";
    ctx.fillRect(x + 4, y + 16, 5, 14);
    ctx.fillRect(x + 32, y + 16, 5, 14);
    ctx.fillStyle = hasUpgrade("computer") ? "#e7dcc8" : "#d0c1a7";
    ctx.fillRect(x + 10, y - 17, 22, 16);
    ctx.strokeStyle = "#5c4830";
    ctx.strokeRect(x + 10, y - 17, 22, 16);
    ctx.fillStyle = `rgba(82,232,172,${.38 + Math.sin(timestamp / (250 + index * 20)) * .22})`;
    ctx.fillRect(x + 14, y - 13, 14, 8);
  }

  function drawPixelPerson2D(x, y, index, person, timestamp) {
    const bob = Math.round(Math.sin(timestamp / 260 + index) * (person.state === "working" ? 2 : 1));
    const tunic = person.state === "stressed" ? "#b94b4b" : person.state === "celebrating" ? "#d9a12f" : index === 0 ? "#277f8c" : ["#3f7f46", "#744f9f", "#a96932", "#486fa3"][index % 4];
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + bob));
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "rgba(76,52,28,.24)";
    ctx.fillRect(-9, 18, 22, 5);
    ctx.fillStyle = "#3b2b23";
    ctx.fillRect(-6, 8, 5, 12);
    ctx.fillRect(5, 8, 5, 12);
    ctx.fillStyle = tunic;
    ctx.fillRect(-10, -12, 22, 22);
    ctx.fillStyle = "rgba(255,255,255,.25)";
    ctx.fillRect(-7, -10, 4, 18);
    ctx.fillStyle = "#f0c08c";
    ctx.fillRect(-7, -27, 16, 15);
    ctx.fillStyle = ["#3a2519", "#6b3e24", "#d8b05c", "#2b2117"][index % 4];
    ctx.fillRect(-8, -31, 18, 6);
    ctx.fillRect(-9, -25, 4, 6);
    ctx.fillStyle = "#1a1613";
    ctx.fillRect(-3, -22, 2, 2);
    ctx.fillRect(5, -22, 2, 2);
    if (person.state === "working") {
      ctx.fillStyle = "#2ed6a1";
      ctx.fillRect(14, -13, 4, 4);
      ctx.fillRect(19, -9, 3, 3);
    }
    ctx.restore();
    drawStateIcon(person.state, x, y - 34, timestamp);
  }

  function drawBackground(rect) {
    const g = ctx.createLinearGradient(0, 0, 0, rect.height);
    g.addColorStop(0, "#fff0bf");
    g.addColorStop(1, "#e4b86c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, rect.width, rect.height);
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(128,80,30,${.08 + (i % 4) * .02})`;
      ctx.fillRect((i * 97) % rect.width, (i * 43) % 220, 3, 3);
    }
  }

  function drawRoom(timestamp) {
    const office = currentOffice();
    drawFloor(office);
    drawWalls(office);
    drawWindow(office, timestamp);
    drawLamp(office, timestamp);
  }

  function drawFloor(office) {
    for (let x = 0; x < office.width; x++) {
      for (let y = 0; y < office.height; y++) {
        const p = isoToScreen(x, y);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + tileWidth / 2, p.y + tileHeight / 2);
        ctx.lineTo(p.x, p.y + tileHeight);
        ctx.lineTo(p.x - tileWidth / 2, p.y + tileHeight / 2);
        ctx.closePath();
        ctx.fillStyle = (x + y) % 2 ? "#d7b06a" : "#e8c982";
        ctx.fill();
        ctx.strokeStyle = "rgba(96,65,32,.28)";
        ctx.stroke();
      }
    }
  }

  function drawWalls(office) {
    const a = isoToScreen(0, 0);
    const b = isoToScreen(office.width - 1, 0);
    const c = isoToScreen(0, office.height - 1);
    ctx.fillStyle = "#f4d98f";
    ctx.globalAlpha = .72;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + tileWidth / 2, b.y + tileHeight / 2);
    ctx.lineTo(b.x + tileWidth / 2, b.y - 120);
    ctx.lineTo(a.x, a.y - 120);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x - tileWidth / 2, c.y + tileHeight / 2);
    ctx.lineTo(c.x - tileWidth / 2, c.y - 120);
    ctx.lineTo(a.x, a.y - 120);
    ctx.closePath();
    ctx.fillStyle = "#e2bf76";
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawWindow(office, timestamp) {
    const p = isoToScreen(1, .1, 80);
    const glow = .42 + Math.sin(timestamp / 700) * .08;
    ctx.fillStyle = "#eafcff";
    ctx.fillRect(p.x - 26, p.y - 56, 82, 58);
    ctx.strokeStyle = `rgba(47,126,148,${glow})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x - 26, p.y - 56, 82, 58);
    ctx.fillStyle = `rgba(106,206,232,${glow * .45})`;
    ctx.fillRect(p.x - 18, p.y - 47, 28, 40);
    ctx.fillRect(p.x + 18, p.y - 47, 28, 40);
  }

  function drawLamp(office, timestamp) {
    const p = isoToScreen(office.width - 2, 1, 0);
    ctx.fillStyle = "#7b5632";
    ctx.fillRect(p.x - 4, p.y - 58, 8, 58);
    ctx.fillStyle = "#fff39b";
    ctx.beginPath();
    ctx.arc(p.x, p.y - 62, 14, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(p.x, p.y - 40, 4, p.x, p.y - 40, 110);
    g.addColorStop(0, `rgba(255,243,155,${.28 + Math.sin(timestamp / 500) * .03})`);
    g.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = g;
    ctx.fillRect(p.x - 130, p.y - 135, 260, 220);
  }

  function drawOfficeObjects(timestamp) {
    const deskCount = Math.min(currentOffice().desks, 1 + state.employees.length + (hasUpgrade("secondDesk") ? 1 : 0));
    for (let i = 0; i < deskCount; i++) {
      const x = 2 + (i % 4) * 2;
      const y = 2 + Math.floor(i / 4) * 2;
      drawDesk(x, y, i, timestamp);
      drawComputer(x, y, i, timestamp);
      drawChair(x, y, i);
    }
    drawCoffee(2, 2);
    if (hasUpgrade("internet")) drawRouter(1, currentOffice().height - 2, timestamp);
    if (state.office.level >= 2) drawBoxes(currentOffice().width - 2, currentOffice().height - 2);
  }

  function drawDesk(x, y) {
    const p = isoToScreen(x, y, 0);
    ctx.fillStyle = "#8c5f39";
    ctx.beginPath();
    ctx.moveTo(p.x - 36, p.y - 6);
    ctx.lineTo(p.x + 26, p.y + 18);
    ctx.lineTo(p.x + 4, p.y + 36);
    ctx.lineTo(p.x - 58, p.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#5d3c25";
    ctx.fillRect(p.x - 48, p.y + 12, 8, 38);
    ctx.fillRect(p.x + 8, p.y + 30, 8, 34);
  }

  function drawComputer(x, y, index, timestamp) {
    const p = isoToScreen(x, y, 28);
    const upgraded = hasUpgrade("computer") || hasUpgrade("monitor");
    const blink = .35 + Math.sin(timestamp / (260 + index * 30)) * .22;
    ctx.fillStyle = upgraded ? "#e7dcc8" : "#d0c1a7";
    ctx.fillRect(p.x - 18, p.y - 28, 38, 28);
    ctx.strokeStyle = upgraded ? "#288b96" : "#7a6a52";
    ctx.strokeRect(p.x - 18, p.y - 28, 38, 28);
    ctx.fillStyle = `rgba(82,232,172,${blink})`;
    ctx.fillRect(p.x - 13, p.y - 23, 28, 18);
    ctx.fillStyle = "#111827";
    ctx.fillRect(p.x - 3, p.y, 8, 13);
  }

  function drawChair(x, y) {
    const p = isoToScreen(x - .2, y + .85, 0);
    ctx.fillStyle = hasUpgrade("chair") ? "#3fa7b4" : "#8d6a4a";
    ctx.fillRect(p.x - 18, p.y - 30, 34, 28);
    ctx.fillStyle = hasUpgrade("chair") ? "#2f7f89" : "#6c4c31";
    ctx.fillRect(p.x - 15, p.y - 4, 30, 14);
  }

  function drawCoffee(x, y) {
    const p = isoToScreen(x + .2, y, 34);
    ctx.fillStyle = "#f2ead5";
    ctx.fillRect(p.x - 4, p.y - 8, 10, 12);
    ctx.strokeStyle = "#f2ead5";
    ctx.strokeRect(p.x + 4, p.y - 5, 6, 6);
  }

  function drawRouter(x, y, timestamp) {
    const p = isoToScreen(x, y, 10);
    ctx.fillStyle = "#0d1323";
    ctx.fillRect(p.x - 18, p.y - 8, 36, 16);
    ctx.strokeStyle = "#38d7ff";
    ctx.strokeRect(p.x - 18, p.y - 8, 36, 16);
    ctx.fillStyle = Math.sin(timestamp / 180) > 0 ? "#67e8a5" : "#38d7ff";
    ctx.fillRect(p.x + 10, p.y - 3, 4, 4);
  }

  function drawBoxes(x, y) {
    const p = isoToScreen(x, y, 0);
    ctx.fillStyle = "#806047";
    ctx.fillRect(p.x - 20, p.y - 18, 28, 22);
    ctx.fillStyle = "#624934";
    ctx.fillRect(p.x - 5, p.y - 36, 30, 22);
  }

  function drawCharacters(timestamp) {
    drawCharacter({ name: "Ты", state: state.energy < 25 ? "tired" : state.currentProject ? "working" : "thinking", energy: state.energy }, 0, timestamp);
    state.employees.forEach((e, i) => drawCharacter(e, i + 1, timestamp));
  }

  function drawCharacter(person, index, timestamp) {
    const x = 1.65 + (index % 4) * 2;
    const y = 3.05 + Math.floor(index / 4) * 2;
    const bob = Math.sin(timestamp / 260 + index) * (person.state === "working" ? 3 : 1);
    const sway = Math.sin(timestamp / 420 + index) * (person.state === "working" ? 2 : .7);
    const p = isoToScreen(x, y, 8 + bob);
    const dim = person.state === "burnedOut" || person.burnout > 85;
    ctx.globalAlpha = dim ? .55 : 1;
    ctx.save();
    ctx.translate(Math.round(p.x + sway), Math.round(p.y));
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "rgba(76,52,28,.28)";
    ctx.beginPath();
    ctx.ellipse(0, 22, 19, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const tunic = person.state === "stressed" ? "#b94b4b" : person.state === "celebrating" ? "#d9a12f" : index === 0 ? "#277f8c" : ["#3f7f46", "#744f9f", "#a96932", "#486fa3"][index % 4];
    const shade = person.state === "tired" ? "#6b604f" : "#3b2b23";
    const skin = "#f0c08c";
    const hair = ["#3a2519", "#6b3e24", "#d8b05c", "#2b2117"][index % 4];

    // Boots and legs
    ctx.fillStyle = "#3b2b23";
    ctx.fillRect(-9, 12, 7, 12);
    ctx.fillRect(3, 12, 7, 12);
    ctx.fillStyle = "#21160f";
    ctx.fillRect(-11, 22, 10, 4);
    ctx.fillRect(2, 22, 11, 4);

    // Tunic with richer pixel silhouette
    ctx.fillStyle = shade;
    ctx.fillRect(-12, -12, 24, 27);
    ctx.fillStyle = tunic;
    ctx.fillRect(-10, -18, 20, 28);
    ctx.fillRect(-14, -10, 6, 18);
    ctx.fillRect(8, -10, 6, 18);
    ctx.fillStyle = "rgba(255,255,255,.22)";
    ctx.fillRect(-7, -16, 5, 24);
    ctx.fillStyle = "#f3d978";
    ctx.fillRect(-2, -5, 4, 4);

    // Head, hair, face
    ctx.fillStyle = "#ffd8a8";
    ctx.fillRect(-8, -36, 16, 16);
    ctx.fillStyle = skin;
    ctx.fillRect(-7, -35, 14, 14);
    ctx.fillStyle = hair;
    ctx.fillRect(-9, -40, 18, 7);
    ctx.fillRect(-10, -34, 4, 7);
    ctx.fillStyle = "#1a1613";
    ctx.fillRect(-4, -30, 2, 2);
    ctx.fillRect(4, -30, 2, 2);
    ctx.fillStyle = person.state === "tired" ? "#7a4c4c" : "#8a4d34";
    ctx.fillRect(-2, -24, 5, 2);

    // Small fantasy-workshop details
    if (person.state === "working" || person.state === "fixing") {
      ctx.fillStyle = "#2ed6a1";
      ctx.fillRect(15, -18, 4, 4);
      ctx.fillRect(20, -14, 3, 3);
    }
    if (person.state === "celebrating") {
      ctx.fillStyle = "#ffe27a";
      ctx.fillRect(-18, -35, 4, 4);
      ctx.fillRect(16, -42, 5, 5);
    }
    ctx.restore();
    drawStateIcon(person.state, p.x + sway, p.y - 52, timestamp);
    ctx.globalAlpha = 1;
  }

  function drawStateIcon(stateName, x, y, timestamp) {
    const icons = { working: "▣", tired: "Z", stressed: "!", fixing: "◈", celebrating: "★", thinking: "?", burnedOut: "…" };
    const text = icons[stateName] || "";
    if (!text) return;
    ctx.font = "bold 16px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillStyle = stateName === "stressed" ? "#ff6f91" : stateName === "celebrating" ? "#ffd166" : "#38d7ff";
    ctx.fillText(text, x, y + Math.sin(timestamp / 300) * 3);
  }

  function drawFloatingTexts(timestamp) {
    const dt = lastFrame ? Math.min(0.05, (timestamp - lastFrame) / 1000) : 0;
    floatingTexts.forEach(t => {
      t.life -= dt;
      t.y += t.vy * dt;
      ctx.globalAlpha = clamp(t.life, 0, 1);
      ctx.font = "bold 15px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillStyle = t.type === "bad" ? "#ff6f91" : t.type === "good" ? "#67e8a5" : "#38d7ff";
      ctx.fillText(t.text, t.x, t.y);
      ctx.globalAlpha = 1;
    });
    floatingTexts = floatingTexts.filter(t => t.life > 0);
  }

  function gameLoop(timestamp) {
    if (!$("#gameApp").classList.contains("hidden")) {
      updateCharacters();
      renderScene(timestamp);
    }
    lastFrame = timestamp;
    requestAnimationFrame(gameLoop);
  }

  function updateCharacters() {
    state.employees.forEach(e => {
      if (e.burnout > 90) e.state = "burnedOut";
      else if (e.stress > 75) e.state = "stressed";
      else if (state.currentProject && state.currentProject.bugs > 18) e.state = "fixing";
      else if (state.currentProject) e.state = "working";
      else if (e.energy < 25) e.state = "tired";
      else e.state = "idle";
    });
  }

  // =========================
  // UI Rendering
  // =========================
  function renderAll() {
    $("#studioName").textContent = state.studioName;
    $("#moneyStat").textContent = money(state.money);
    $("#repStat").textContent = Math.round(state.reputation);
    $("#fansStat").textContent = Math.round(state.fans);
    $("#energyStat").textContent = Math.round(state.energy);
    $("#dateStat").textContent = dateText(state);
    $("#chapterStat").textContent = state.chapter;
    $("#officeName").textContent = currentOffice().title;
    $("#sceneMood").textContent = sceneMoodText();
    const alertCounts = getNavAlertCounts();
    $$(".nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === activeTab);
      const count = alertCounts[btn.dataset.tab] || 0;
      if (count > 0) {
        btn.dataset.alert = count > 9 ? "9+" : String(count);
        btn.dataset.alertText = getNavAlertText(btn.dataset.tab);
      } else {
        delete btn.dataset.alert;
        delete btn.dataset.alertText;
      }
    });
    renderTab();
    renderFeeds();
  }

  function sceneMoodText() {
    if (state.crises.some(c => !c.resolved)) return "В воздухе напряжение: студия проходит кризис";
    if (state.currentProject) return `Команда делает «${state.currentProject.title}»`;
    if (state.employees.length) return "В офисе тихо гудят мониторы и кто-то спорит о фичах";
    return "Ночная разработка, старый ПК и кофе вместо сна";
  }

  function renderTab() {
    const target = $("#tabContent");
    const renderers = {
      home: renderHome,
      development: renderDevelopment,
      studio: renderStudio,
      employees: renderEmployees,
      games: renderGames,
      history: renderHistory,
      market: renderMarket,
      tech: renderTech,
      save: renderSave
    };
    target.innerHTML = (renderers[activeTab] || renderHome)();
    bindTabActions();
  }

  function renderHome() {
    const p = state.currentProject;
    return `
      <div class="panel-title"><h3>Главная</h3><span class="badge">${state.chapter}</span></div>
      <div class="card">
        <h4>${p ? escapeHtml(p.title) : "Новая смена"}</h4>
        ${p ? projectSummary(p) : "<p>В комнате тихо. Старый компьютер ждет следующую идею, а рынок уже меняется за окном.</p>"}
        <div class="action-row">
          <button class="primary-btn" data-action="${p ? "work" : "tab-development"}">${p ? "Работать над проектом" : "Создать игру"}</button>
          ${p && p.progress >= 100 ? '<button class="primary-btn" data-action="release">Выпустить игру</button>' : ""}
          <button class="ghost-btn" data-action="rest">Дать команде отдых</button>
        </div>
      </div>
      <div class="metric-grid">
        <div class="metric"><b>${state.releasedGames.length}</b><small>выпущено игр</small></div>
        <div class="metric"><b>${state.employees.length}</b><small>сотрудники</small></div>
        <div class="metric"><b>${state.technologies.length}</b><small>технологии</small></div>
        <div class="metric"><b>${Math.round(state.companyControl)}%</b><small>контроль</small></div>
      </div>
      <div class="card">
        <h4>Комьюнити</h4>
        <p>Доверие: ${Math.round(state.community.trust)} · Лояльность: ${Math.round(state.community.loyalty)} · Токсичность: ${Math.round(state.community.toxicity)}</p>
      </div>
    `;
  }

  function projectSummary(p) {
    return `
      <p>${p.genre} / ${p.theme} / ${p.platform} · ${p.size}</p>
      <div class="progress" title="Прогресс"><i style="--value:${p.progress}%"></i></div>
      <div class="metric-grid">
        <div class="metric"><b>${pct(p.progress)}</b><small>${p.stage}</small></div>
        <div class="metric"><b>${Math.round(p.quality)}</b><small>качество</small></div>
        <div class="metric"><b>${Math.round(p.bugs)}</b><small>баги</small></div>
        <div class="metric"><b>${Math.round(p.hype)}</b><small>хайп</small></div>
      </div>
    `;
  }

  function renderDevelopment() {
    if (state.currentProject) {
      return `
        <div class="panel-title"><h3>Разработка</h3><span class="badge">${state.currentProject.stage}</span></div>
        <div class="card">${projectSummary(state.currentProject)}
          <div class="action-row">
            <button class="primary-btn" data-action="work">Работать месяц</button>
            <button class="ghost-btn" data-action="rest">Дать отдых</button>
            <button class="primary-btn tooltip-btn ${state.currentProject.progress < 100 ? "locked" : ""}" data-action="release" data-tooltip="${state.currentProject.progress < 100 ? "Релиз откроется, когда прогресс проекта достигнет 100%." : "Проект готов к релизу."}" aria-disabled="${state.currentProject.progress < 100 ? "true" : "false"}">Выпустить</button>
          </div>
        </div>
        <div class="card compact-card">
          <h4>PR во время разработки</h4>
          <div class="action-row compact-actions">
            <button class="small-btn tooltip-btn" data-promo="diary" data-tooltip="Стоит 600 ₽. +хайп, немного фанатов и репутации.">Дневник</button>
            <button class="small-btn tooltip-btn" data-promo="demo" data-tooltip="Стоит 1 800 ₽. Сильно поднимает интерес, но может показать ранние баги.">Демо</button>
            <button class="small-btn tooltip-btn" data-promo="ads" data-tooltip="Стоит 3 500 ₽. Приводит аудиторию и повышает хайп.">Реклама</button>
            <button class="small-btn tooltip-btn" data-promo="showcase" data-tooltip="Стоит 6 500 ₽. Большой показ для хайпа, фанатов и репутации.">Показ</button>
          </div>
        </div>
      `;
    }
    return `
      <div class="panel-title"><h3>Новая игра</h3><span class="badge">пайплайн</span></div>
      <div class="card market-radar">
        <h4>Рыночный радар</h4>
        <p>${marketAdvice()}</p>
        <div class="metric-grid">
          <div class="metric"><b>${state.market.popularGenre}</b><small>жанр сезона</small></div>
          <div class="metric"><b>${state.market.popularTheme}</b><small>тема сезона</small></div>
          <div class="metric"><b>${state.market.popularPlatform}</b><small>платформа растет</small></div>
          <div class="metric"><b>${state.market.fallingGenre}</b><small>жанр устал</small></div>
        </div>
      </div>
      <div id="projectFormMount"></div>
    `;
  }

  function renderStudio() {
    const upgrades = UPGRADES.map(up => {
      const count = getUpgradeCount(up.id);
      const limit = getUpgradeLimit(up);
      const reason = getUpgradeLockReason(up);
      const locked = Boolean(reason);
      return `<div class="row explain-row"><div><strong>${up.title} <span class="muted">x${count}/${limit}</span></strong><small>${up.effect} · ${money(up.cost)}${reason ? ` · ${reason}` : ""}</small></div><button class="small-btn tooltip-btn ${locked ? "locked" : ""}" data-buy-upgrade="${up.id}" data-tooltip="${escapeHtml(reason || "Можно купить сейчас.")}" aria-disabled="${locked ? "true" : "false"}">${count >= limit ? "Лимит" : "Купить"}</button></div>`;
    }).join("");
    return `
      <div class="panel-title"><h3>Студия</h3><span class="badge">${currentOffice().title}</span></div>
      <div class="card">
        <h4>Офис</h4>
        <p>Рабочих мест: ${availableWorkplaces()}/${currentOffice().desks}. Лимит сотрудников: ${employeeCapacity()}. Если найм закрыт, купи рабочий стол или расширь офис.</p>
        <button class="primary-btn" data-action="expand-office">Расширить офис</button>
      </div>
      <div class="list">${upgrades}</div>
      <div class="card">
        <h4>Инвесторы</h4>
        <p>Контроль: ${Math.round(state.companyControl)}%. Давление: ${Math.round(state.investorPressure)}.</p>
        <button class="ghost-btn" data-action="investment">Взять инвестиции 40 000 ₽</button>
      </div>
      <div class="card">
        <h4>Издательство</h4>
        <p>${state.office.level >= 4 ? "Базовая издательская модель открыта: можно готовить публикацию чужих игр в следующей версии." : "Заблокировано. Условие: офис уровня 4."}</p>
      </div>
    `;
  }

  function renderEmployees() {
    const hires = EMPLOYEE_POOL.map(e => {
      const reason = employeeLockReason(e);
      return `<div class="row explain-row"><div><strong>${e.role}</strong><small>Зарплата ${money(e.salary)} / месяц${reason ? ` · ${reason}` : " · Можно нанять сейчас."}</small></div><button class="small-btn tooltip-btn ${reason ? "locked" : ""}" data-hire="${e.role}" data-tooltip="${escapeHtml(reason || "Можно нанять сейчас.")}" aria-disabled="${reason ? "true" : "false"}">${reason ? "Закрыто" : "Нанять"}</button></div>`;
    }).join("");
    const team = state.employees.length ? `<div class="team-grid">${teamGroups().map(group => `
      <div class="team-card">
        <div class="team-head"><b>${group.icon}</b><span>${group.title}</span><strong>${group.members.length}</strong></div>
        <div class="mini-people">
          ${group.members.length ? group.members.map(e => `<span class="employee-chip" data-tooltip="${escapeHtml(employeeTooltip(e))}">${escapeHtml(e.name)}</span>`).join("") : '<small>Пока пусто</small>'}
        </div>
      </div>
    `).join("")}</div>` : `<div class="card"><p>Пока ты один. Первый сотрудник требует свободного места и деньги на найм.</p></div>`;
    return `
      <div class="panel-title"><h3>Сотрудники</h3><span class="badge">${state.employees.length}</span></div>
      <div class="card compact-card"><h4>Команды</h4>${team}</div>
      <div class="card"><h4>Найм</h4><p>Свободные места: ${Math.max(0, employeeCapacity() - state.employees.length)}. Новые роли открываются через репутацию, фанатов, баги и уровень офиса.</p><div class="list">${hires}</div></div>
    `;
  }

  function employeeTooltip(employee) {
    return `${employee.role}. Навык ${employee.skill}, код ${employee.coding}, арт ${employee.art}, тест ${employee.testing}, маркетинг ${employee.marketing}. Энергия ${Math.round(employee.energy)}, стресс ${Math.round(employee.stress)}, выгорание ${Math.round(employee.burnout)}. Черта: ${employee.traits.join(", ")}.`;
  }

  function techLockReason(tech) {
    if (tech.id === "Онлайн-режим") return "Нужно 30 репутации.";
    if (tech.id === "3D-графика") return "Нужен офис уровня 2.";
    if (tech.id === "Физика") return "Сначала изучи 3D-графику.";
    if (tech.id === "Искусственный интеллект NPC") return "Нужно 80 репутации.";
    if (tech.id === "Процедурная генерация") return "Нужно 500 фанатов.";
    if (tech.id === "Cloud Gaming") return "Нужен офис уровня 3.";
    if (tech.id === "VR") return "Нужно 180 репутации.";
    if (tech.id === "Собственный движок") return "Нужно 150 репутации.";
    return "Требования пока не выполнены.";
  }

  function renderGames() {
    const games = state.releasedGames.length ? state.releasedGames.map(g => `
      <div class="card">
        <h4>${escapeHtml(g.title)}</h4>
        <p>${g.genre} / ${g.theme} / ${g.platform} · старт: ${g.startedDate || "неизвестно"} · релиз: ${g.releaseDate} · прошло: ${monthsSinceGameRelease(g)} мес. · разработка: ${g.spentMonths || "?"} мес.</p>
        <div class="metric-grid">
          <div class="metric"><b>${g.reviewScore}/10</b><small>критики</small></div>
          <div class="metric"><b>${g.sales.toLocaleString("ru-RU")}</b><small>продажи</small></div>
          <div class="metric"><b>${money(g.profit)}</b><small>прибыль</small></div>
          <div class="metric"><b>${g.bugs}</b><small>баги</small></div>
        </div>
        ${g.bugs > 10 ? '<p class="notice-text">Нужен патч: игроки видят проблемы и доверие может просесть.</p>' : ""}
        <div class="action-row">
          ${renderGameActionButton(g, "patch", "Выпустить патч", "patch")}
          ${renderGameActionButton(g, "update", "Крупное обновление", "update")}
          ${renderGameActionButton(g, "dlc", "Выпустить DLC", "dlc")}
          ${renderGameActionButton(g, "sequel", "Начать продолжение", "sequel")}
        </div>
        <details class="game-history">
          <summary>История игры</summary>
          <ul>${(g.timeline || []).map(item => `<li><b>${escapeHtml(item.date)} · ${escapeHtml(item.title)}</b><span>${escapeHtml(item.text)}</span></li>`).join("") || "<li><span>Подробная история появится после обновлений и патчей.</span></li>"}</ul>
        </details>
      </div>
    `).join("") : `<div class="card"><p>Список пуст. Первый релиз еще впереди.</p></div>`;
    return `<div class="panel-title"><h3>Игры</h3><span class="badge">${state.releasedGames.length}</span></div>${games}`;
  }

  function renderGameActionButton(game, action, label, dataName) {
    const status = gameActionStatus(game, action);
    const cls = status.open ? "small-btn tooltip-btn" : "small-btn tooltip-btn locked";
    return `<button class="${cls}" data-${dataName}="${game.id}" title="${escapeHtml(status.text)}" data-tooltip="${escapeHtml(status.text)}" aria-disabled="${status.open ? "false" : "true"}">${label}${status.open ? "" : " закрыто"}</button>`;
  }

  function renderHistory() {
    const rows = state.history.length ? state.history.map(h => `<div class="row"><div><strong>${h.month} ${h.year}: ${h.title}</strong><small>${h.text}</small></div><span class="badge">${h.type}</span></div>`).join("") : `<div class="card"><p>История студии начнется с первого решения.</p></div>`;
    return `<div class="panel-title"><h3>История студии</h3><span class="badge">timeline</span></div><div class="list">${rows}</div>`;
  }

  function renderMarket() {
    const rivals = state.competitors.map(c => `<div class="row"><div><strong>${c.name}</strong><small>${c.strategy} · репутация ${Math.round(c.reputation)} · любимые жанры: ${c.favoriteGenres.join(", ")}</small></div><span class="badge">${c.games.length} игр</span></div>`).join("");
    return `
      <div class="panel-title"><h3>Рынок</h3><span class="badge">${state.market.popularGenre}</span></div>
      <div class="card">
        <h4>Тренды сезона</h4>
        <p>Популярный жанр: ${state.market.popularGenre}. Тема: ${state.market.popularTheme}. Платформа: ${state.market.popularPlatform}. Падает: ${state.market.fallingGenre}.</p>
        <button class="ghost-btn" data-action="expo">Участвовать в выставке</button>
      </div>
      <div class="card"><h4>Конкуренты</h4><div class="list">${rivals}</div></div>
    `;
  }

  function renderTech() {
    const rows = TECHNOLOGIES.map(t => {
      const learned = state.technologies.includes(t.id);
      const locked = !t.req(state);
      const reason = learned ? "Технология уже изучена." : locked ? techLockReason(t) : state.money < t.cost ? `Нужно ${money(t.cost)}.` : "Можно изучить сейчас.";
      return `<div class="row"><div><strong>${t.id}</strong><small>${t.text} · ${money(t.cost)}${reason ? ` · ${reason}` : ""}</small></div><button class="small-btn tooltip-btn ${learned || locked || state.money < t.cost ? "locked" : ""}" data-tech="${t.id}" data-tooltip="${escapeHtml(reason)}" aria-disabled="${learned || locked || state.money < t.cost ? "true" : "false"}">${learned ? "Изучено" : locked ? "Закрыто" : "Изучить"}</button></div>`;
    }).join("");
    return `
      <div class="panel-title"><h3>Технологии</h3><span class="badge">${state.technologies.length}</span></div>
      <div class="list">${rows}</div>
      <div class="card"><h4>Собственный движок</h4><p>${hasTech("Собственный движок") ? "Движок работает: +качество, меньше багов." : "Открывается после 150 репутации. Цена: 60 000 ₽."}</p></div>
      <div class="card"><h4>Собственная платформа</h4><p>Заблокировано для следующей версии. Условие: корпорация и собственный движок.</p></div>
    `;
  }

  function renderSave() {
    return `
      <div class="panel-title"><h3>Сохранение</h3><span class="badge">localStorage</span></div>
      <div class="card">
        <h4>Прогресс</h4>
        <p>Ключ сохранения: gameStudioEmpireSave. Автосохранение включается после важных действий.</p>
        <div class="action-row">
          <button class="primary-btn" data-action="save">Сохранить</button>
          <button class="ghost-btn" data-action="load">Загрузить</button>
          <button class="danger-btn" data-action="delete-save">Удалить сохранение</button>
          <button class="danger-btn" data-action="new-game">Новая игра</button>
        </div>
      </div>
    `;
  }

  function renderFeeds() {
    const alerts = getAdvisorAlerts();
    $("#eventFeed").innerHTML = state.events.slice(0, 5).map(e => `<li>${escapeHtml(e.date)} · ${escapeHtml(e.text)}</li>`).join("") || "<li>Пока тихо.</li>";
    $("#marketFeed").innerHTML = [
      ...alerts.map(text => `<li class="advisor-line">${escapeHtml(text)}</li>`),
      ...state.marketNews.slice(0, Math.max(2, 5 - alerts.length)).map(e => `<li>${escapeHtml(e.date)} · ${escapeHtml(e.text)}</li>`)
    ].join("") || `<li>${escapeHtml(state.market.news)}</li>`;
  }

  function bindTabActions() {
    if (activeTab === "development" && !state.currentProject) mountProjectForm();
    $$("[data-action]").forEach(btn => btn.addEventListener("click", () => handleAction(btn.dataset.action)));
    $$("[data-buy-upgrade]").forEach(btn => btn.addEventListener("click", () => buyUpgrade(btn.dataset.buyUpgrade)));
    $$("[data-hire]").forEach(btn => btn.addEventListener("click", () => hireEmployee(btn.dataset.hire)));
    $$("[data-patch]").forEach(btn => btn.addEventListener("click", () => patchGame(Number(btn.dataset.patch))));
    $$("[data-update]").forEach(btn => btn.addEventListener("click", () => releaseMajorUpdate(Number(btn.dataset.update))));
    $$("[data-dlc]").forEach(btn => btn.addEventListener("click", () => releaseDlc(Number(btn.dataset.dlc))));
    $$("[data-sequel]").forEach(btn => btn.addEventListener("click", () => startSequel(Number(btn.dataset.sequel))));
    $$("[data-tech]").forEach(btn => btn.addEventListener("click", () => researchTech(btn.dataset.tech)));
    $$("[data-promo]").forEach(btn => btn.addEventListener("click", () => runProjectPromotion(btn.dataset.promo)));
    bindTooltips();
  }

  function bindTooltips() {
    const tooltip = $("#uiTooltip");
    if (!tooltip) return;
    const show = (event, text) => {
      if (!text) return;
      tooltip.textContent = text;
      tooltip.classList.remove("hidden");
      move(event);
    };
    const hide = () => tooltip.classList.add("hidden");
    const move = event => {
      const margin = 14;
      const rect = tooltip.getBoundingClientRect();
      const sourceRect = event.currentTarget?.getBoundingClientRect ? event.currentTarget.getBoundingClientRect() : { left: 20, top: 20 };
      const pointerX = Number.isFinite(event.clientX) ? event.clientX : sourceRect.left;
      const pointerY = Number.isFinite(event.clientY) ? event.clientY : sourceRect.top;
      let x = pointerX + 16;
      let y = pointerY + 16;
      if (x + rect.width + margin > window.innerWidth) x = Math.max(margin, pointerX - rect.width - 16);
      if (y + rect.height + margin > window.innerHeight) y = Math.max(margin, pointerY - rect.height - 16);
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
    };
    $$("[data-tooltip], [data-alert-text]").forEach(element => {
      if (element.dataset.tooltipBound) return;
      element.dataset.tooltipBound = "1";
      element.addEventListener("mouseenter", event => show(event, element.dataset.tooltip || element.dataset.alertText));
      element.addEventListener("mousemove", move);
      element.addEventListener("mouseleave", hide);
      element.addEventListener("focus", event => show(event, element.dataset.tooltip || element.dataset.alertText));
      element.addEventListener("blur", hide);
    });
  }

  function handleAction(action) {
    if (action === "work") workOnProject();
    if (action === "release") releaseProject();
    if (action === "rest") restTeam();
    if (action === "tab-development") { activeTab = "development"; renderAll(); }
    if (action === "expand-office") expandOffice();
    if (action === "investment") takeInvestment();
    if (action === "expo") attendExpo();
    if (action === "save") saveGame();
    if (action === "load") {
      const result = loadGame();
      notify(result.ok ? "Сохранение загружено." : result.reason, result.ok ? "good" : "warn");
      showGame();
    }
    if (action === "delete-save") deleteSave();
    if (action === "new-game") newGame();
  }

  function mountProjectForm() {
    const mount = $("#projectFormMount");
    if (!mount) return;
    mount.appendChild($("#projectFormTemplate").content.cloneNode(true));
    fillSelect("#projectGenre", GENRES.map(x => ({ id: x, title: x })));
    fillSelect("#projectTheme", THEMES.map(x => ({ id: x, title: x })));
    fillSelect("#projectPlatform", PLATFORMS.filter(p => p.req(state)).map(p => ({ id: p.id, title: p.title })));
    fillSelect("#projectSize", SIZES.filter(s => s.req(state)).map(s => ({ id: s.id, title: `${s.title} · ${money(s.cost)} · ${s.months} мес.` })));
    fillSelect("#projectMarketing", MARKETINGS.map(m => ({ id: m.id, title: `${m.title} · ${money(m.cost)}` })));
    fillSelect("#projectPriority", PRIORITIES.map(p => ({ id: p.id, title: p.title })));
    $("#projectForm").addEventListener("submit", event => {
      event.preventDefault();
      startProject({
        title: $("#projectTitle").value,
        genre: $("#projectGenre").value,
        theme: $("#projectTheme").value,
        platform: $("#projectPlatform").value,
        size: $("#projectSize").value,
        marketing: $("#projectMarketing").value,
        priority: $("#projectPriority").value
      });
    });
    const insight = document.createElement("div");
    insight.className = "card inline-advice";
    insight.id = "projectMarketInsight";
    $("#projectForm").insertBefore(insight, $("#projectForm").querySelector("button"));
    const updateInsight = () => {
      const genre = $("#projectGenre").value;
      const theme = $("#projectTheme").value;
      const platform = $("#projectPlatform").value;
      const fit = marketFitScore(genre, theme, platform);
      insight.innerHTML = `<h4>Прогноз рынка</h4><p>${marketAdvice(genre, theme, platform)}</p><div class="progress"><i style="--value:${fit.score}%"></i></div>`;
    };
    ["#projectGenre", "#projectTheme", "#projectPlatform"].forEach(selector => $(selector).addEventListener("change", updateInsight));
    updateInsight();
  }

  function fillSelect(selector, items) {
    $(selector).innerHTML = items.map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`).join("");
  }

  function openModal(html, closable = true) {
    $("#modalContent").innerHTML = html;
    $("#modalLayer").classList.remove("hidden");
    $("#closeModal").style.display = closable ? "block" : "none";
  }

  function closeModal() {
    $("#modalLayer").classList.add("hidden");
    $("#modalContent").innerHTML = "";
    renderAll();
    processModalQueue();
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  // =========================
  // Boot
  // =========================
  function newGame(name) {
    const studioName = (name || $("#studioNameInput")?.value || "Моя студия").trim() || "Моя студия";
    modalQueue = [];
    floatingTexts = [];
    state = createDefaultState(studioName);
    state.flags.started = true;
    addHistory("Основание студии", "Ты начал один в маленькой комнате со старым компьютером и большой идеей.", "start");
    addEvent("Ты сидишь в маленькой комнате. На столе старый компьютер, рядом кружка кофе.", "story");
    addMarketNews(state.market.news);
    closeModal();
    showGame();
    saveGame(true);
  }

  function showGame() {
    $("#startScreen").classList.add("hidden");
    $("#gameApp").classList.remove("hidden");
    try {
      resizeCanvas();
      renderAll();
      renderScene(performance.now());
      setBootStatus("Игра запущена.");
    } catch (error) {
      setBootStatus(`Игра открыта, но есть ошибка отрисовки: ${error.message}`);
      console.error("Game Studio Empire render failed", error);
    }
  }

  function init() {
    const startButton = $("#startNewGame");
    const loadButton = $("#loadStartSave");
    const closeButton = $("#closeModal");
    if (!startButton) throw new Error("Не найдена кнопка startNewGame");
    if (!loadButton) throw new Error("Не найдена кнопка loadStartSave");
    if (!closeButton) throw new Error("Не найдена кнопка closeModal");

    startButton.addEventListener("click", event => {
      event.preventDefault();
      try {
        newGame();
      } catch (error) {
        setBootStatus(`Ошибка кнопки Начать: ${error.message}`);
        console.error("Game Studio Empire start failed", error);
      }
    });
    loadButton.addEventListener("click", event => {
      event.preventDefault();
      const result = loadGame();
      if (result.ok) showGame();
      else $("#startHint").textContent = result.reason;
    });
    closeButton.addEventListener("click", closeModal);
    $$(".nav-btn").forEach(btn => btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      renderAll();
    }));
    window.addEventListener("resize", () => {
      resizeCanvas();
      renderScene(performance.now());
    });
    if (readSaveRaw()) $("#startHint").textContent = "Найдено сохранение. Можно продолжить.";
    else if (!canUseStorage()) $("#startHint").textContent = "Сохранение в этом режиме браузера недоступно, но новую игру можно начать.";
    setBootStatus("Скрипт загружен, кнопка Начать подключена.");
    try {
      resizeCanvas();
    } catch (error) {
      setBootStatus(`Кнопка подключена, Canvas пока недоступен: ${error.message}`);
    }
    if (!startedLoop) {
      startedLoop = true;
      requestAnimationFrame(gameLoop);
    }
    bindTooltips();
  }

  try {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        try {
          init();
        } catch (error) {
          const hint = document.querySelector("#startHint");
          if (hint) hint.textContent = `Ошибка запуска: ${error.message}`;
          setBootStatus(`Критическая ошибка запуска: ${error.message}`);
          console.error("Game Studio Empire init failed", error);
        }
      }, { once: true });
    } else {
      init();
    }
  } catch (error) {
    const hint = document.querySelector("#startHint");
    if (hint) hint.textContent = `Ошибка запуска: ${error.message}`;
    setBootStatus(`Критическая ошибка запуска: ${error.message}`);
    console.error("Game Studio Empire init failed", error);
  }
})();
