/* ═══════════════════════════════════════════
   ТОЧКА ОПОРЫ / POINT OF SUPPORT — App Controller
   Loads MD chapters, builds TOC, handles navigation & paywall
   ═══════════════════════════════════════════ */

const CHAPTERS_RU = [
    { id: '00_introduction',           title: 'Вступление',                          module: null },
    { id: '41_psychosomatics',         title: 'Психосоматика: универсальный ключ',    module: 'Модуль 0: База' },
    { id: '01_what_is_pppg',           title: 'Что такое ПППГ',                      module: 'Модуль 0: База' },
    { id: '02_medical_checkup',        title: 'Закрываем дверь в поликлинику',       module: 'Модуль 0: База' },
    { id: '03_baseline_tests',         title: 'Точка А и трекер динамики',           module: 'Модуль 0: База' },
    { id: '57_secondary_gains',        title: 'Вторичные выгоды болезни',            module: 'Модуль 0: База' },
    { id: '61_fear_of_death_insanity', title: 'Страх смерти и безумия',              module: 'Модуль 0: База' },
    { id: '04_muscle_armor',           title: 'Мышечный панцирь',                    module: 'Модуль 1: Тело' },
    { id: '05_relaxation',             title: 'Релаксация по Джекобсону',            module: 'Модуль 1: Тело' },
    { id: '06_vestibular',             title: 'Вестибулярная гимнастика',            module: 'Модуль 1: Тело' },
    { id: '06b_biofeedback',           title: 'Тренажёры: перекалибровка мозга',     module: 'Модуль 1: Тело' },
    { id: '07_neurophysiology_basics', title: 'Базовые настройки',                   module: 'Модуль 1: Тело' },
    { id: '08_visual_dependence',      title: 'Зрительная зависимость',              module: 'Модуль 1: Тело' },
    { id: '26_sleep',                  title: 'Сон и ПППГ',                          module: 'Модуль 1: Тело' },
    { id: '49_pppg_lying_down_rocking', title: 'ПППГ лёжа: почему качает в кровати', module: 'Модуль 1: Тело' },
    { id: '44_attention_training',     title: 'Фокус внимания при тревоге',          module: 'Модуль 1: Тело' },
    { id: '47_meditation',             title: 'Медитация при ПППГ и тревоге',        module: 'Модуль 1: Тело' },
    { id: '88_quick_anxiety_relief',   title: 'Как быстро снять тревогу: аптечка первой помощи', module: 'Модуль 1: Тело' },
    { id: '09_adrenaline_loop',        title: 'Адреналиновая петля',                 module: 'Модуль 2: Батарейка', paid: true },
    { id: '10_cas_trap',               title: 'Капкан CAS',                          module: 'Модуль 2: Батарейка', paid: true },
    { id: '11_hypochondria',           title: 'Ипохондрия',                          module: 'Модуль 2: Батарейка', paid: true },
    { id: '12_exposure',               title: 'Экспозиция',                          module: 'Модуль 2: Батарейка', paid: true },
    { id: '94_supermarket_metro',      title: 'Магазин, метро и ТЦ: как вернуть себе эти места', module: 'Модуль 2: Батарейка', paid: true },
    { id: '50_how_to_walk_alone_agoraphobia', title: 'Агорафобия: как пойти одному (пошаговый протокол)', module: 'Модуль 2: Батарейка', paid: true },
    { id: '90_driving_pppd',           title: 'Вождение при ПППГ: возвращение за руль', module: 'Модуль 2: Батарейка', paid: true },
    { id: '59_safety_crutches',        title: 'Костыли безопасности',                module: 'Модуль 2: Батарейка', paid: true },
    { id: '13_sport',                  title: 'Спорт и перезагрузка',                module: 'Модуль 2: Батарейка', paid: true },
    { id: '42_vestibular_migraine',    title: 'Вестибулярная мигрень',               module: 'Модуль 2: Батарейка', paid: true },
    { id: '27_depersonalization',      title: 'Дереализация',                      module: 'Модуль 2: Батарейка', paid: true },
    { id: '43_ptsd_emdr',              title: 'ПТСР и техника ДПДГ (EMDR)',        module: 'Модуль 2: Батарейка', paid: true },
    { id: '58_symptom_migration',      title: 'Миграция симптома',                   module: 'Модуль 2: Батарейка', paid: true },
    { id: '89_tinnitus',               title: 'Тиннитус (звон в ушах) при ПППГ и тревоге', module: 'Модуль 2: Батарейка', paid: true },
    { id: '14_neuroplasticity',        title: 'Нейропластичность',                   module: 'Модуль 3: Мышление', paid: true },
    { id: '15_metacognition',          title: 'Метакогнитивная терапия',              module: 'Модуль 3: Мышление', paid: true },
    { id: '83_obsessive_thoughts',     title: 'Навязчивые мысли и ОКР при ПППГ',      module: 'Модуль 3: Мышление', paid: true },
    { id: '16_cognitive_distortions',  title: 'Когнитивные искажения',               module: 'Модуль 3: Мышление', paid: true },
    { id: '17_root_causes',            title: 'Где мы свернули не туда?',            module: 'Модуль 3: Мышление', paid: true },
    { id: '18_ego',                    title: 'Эго: ложная личность',                module: 'Модуль 3: Мышление', paid: true },
    { id: '19_inner_child',            title: 'Внутренний ребёнок',                  module: 'Модуль 3: Мышление', paid: true },
    { id: '28_suppressed_emotions',    title: 'Подавленные эмоции',                  module: 'Модуль 3: Мышление', paid: true },
    { id: '80_shame_of_illness',       title: 'Стыд болезни: почему ты прячешь своё головокружение', module: 'Модуль 3: Мышление', paid: true },
    { id: '81_grief_healthy_life',     title: 'Горе по здоровой жизни: как оплакать того, кем ты был', module: 'Модуль 3: Мышление', paid: true },
    { id: '46_victim_state',           title: 'Выход из позиции Жертвы',             module: 'Модуль 3: Мышление', paid: true },
    { id: '45_shadow_work',            title: 'Принятие Тени',                       module: 'Модуль 3: Мышление', paid: true },
    { id: '56_mental_boundaries',      title: 'Ментальные границы',                  module: 'Модуль 3: Мышление', paid: true },
    { id: '60_good_person_syndrome',   title: 'Синдром «Хорошего человека»',         module: 'Модуль 3: Мышление', paid: true },
    { id: '95_codependency_pppd',      title: 'Созависимость и ПППГ',                module: 'Модуль 3: Мышление', paid: true },
    { id: '97_forgiveness_resentment', title: 'Хроническая обида и прощение',        module: 'Модуль 3: Мышление', paid: true },
    { id: '76_daily_protocol',         title: 'Твой день от подъёма до сна: собранный протокол', module: 'Модуль 4: Выход', paid: true },
    { id: '77_recovery_roadmap',       title: 'Маршрут выздоровления: чего ждать на каждом месяце', module: 'Модуль 4: Выход', paid: true },
    { id: '20_setback_anatomy',        title: 'Анатомия отката',                     module: 'Модуль 4: Выход', paid: true },
    { id: '21_storm_strategy',         title: 'Стратегия «Шторм»',                   module: 'Модуль 4: Выход', paid: true },
    { id: '22_new_identity',           title: 'Новая личность',                      module: 'Модуль 4: Выход', paid: true },
    { id: '62_recovery_plateau',       title: 'Выход на плато',                      module: 'Модуль 4: Выход', paid: true },
    { id: '98_sexuality_pppd',         title: 'Секс и близость при ПППГ',            module: 'Модуль 4: Выход', paid: true },
    { id: '99_return_to_work',         title: 'Возвращение на работу',               module: 'Модуль 4: Выход', paid: true },
    { id: '23_farewell',               title: 'Выход в жизнь',                       module: 'Модуль 4: Выход', paid: true },
    { id: '29_loved_ones',             title: 'Близкие и ПППГ',                      module: 'Модуль 4: Выход', paid: true },
    { id: '24_case_studies',           title: 'Истории выздоровления',               module: 'Кейсы' },
    { id: '25_appendix',              title: 'Приложения',                           module: 'Приложения', paid: true },
];

const CHAPTERS_EN = [
    { id: '00_introduction',           title: 'Introduction',                        module: null },
    { id: '41_psychosomatics',         title: 'Psychosomatics: The Universal Key',   module: 'Module 0: Foundation' },
    { id: '01_what_is_pppg',           title: 'What is PPPD',                        module: 'Module 0: Foundation' },
    { id: '02_medical_checkup',        title: 'Closing the Clinic Door',             module: 'Module 0: Foundation' },
    { id: '03_baseline_tests',         title: 'Point A & Progress Tracker',          module: 'Module 0: Foundation' },
    { id: '57_secondary_gains',        title: 'Secondary Gains of Illness',          module: 'Module 0: Foundation' },
    { id: '61_fear_of_death_insanity', title: 'Fear of Death & Insanity',            module: 'Module 0: Foundation' },
    { id: '04_muscle_armor',           title: 'Muscle Armor',                        module: 'Module 1: The Body' },
    { id: '05_relaxation',             title: 'Jacobson Progressive Relaxation',     module: 'Module 1: The Body' },
    { id: '06_vestibular',             title: 'Vestibular Rehabilitation Exercises', module: 'Module 1: The Body' },
    { id: '06b_biofeedback',           title: 'Simulators: Recalibrating the Brain', module: 'Module 1: The Body' },
    { id: '07_neurophysiology_basics', title: 'Neurophysiology: Factory Settings',   module: 'Module 1: The Body' },
    { id: '08_visual_dependence',      title: 'Visual Dependence',                   module: 'Module 1: The Body' },
    { id: '26_sleep',                  title: 'Sleep and PPPD',                      module: 'Module 1: The Body' },
    { id: '49_pppg_lying_down_rocking', title: 'PPPD Lying Down: Rocking Sensations in Bed', module: 'Module 1: The Body' },
    { id: '44_attention_training',     title: 'Attentional Focus Training',          module: 'Module 1: The Body' },
    { id: '47_meditation',             title: 'Meditation & Vagal Protocols',        module: 'Module 1: The Body' },
    { id: '88_quick_anxiety_relief',   title: 'Quick Anxiety Relief: First-Aid Kit', module: 'Module 1: The Body' },
    { id: '09_adrenaline_loop',        title: 'The Adrenaline Loop',                 module: 'Module 2: The Battery', paid: true },
    { id: '10_cas_trap',               title: 'The CAS Trap',                        module: 'Module 2: The Battery', paid: true },
    { id: '11_hypochondria',           title: 'Health Anxiety & Hypochondria',       module: 'Module 2: The Battery', paid: true },
    { id: '12_exposure',               title: 'Graded Exposure Therapy',             module: 'Module 2: The Battery', paid: true },
    { id: '94_supermarket_metro',      title: 'Supermarkets, Subways, and Malls: How to Reclaim These Places', module: 'Module 2: The Battery', paid: true },
    { id: '50_how_to_walk_alone_agoraphobia', title: 'Agoraphobia: How to Walk Alone (Step-by-Step Protocol)', module: 'Module 2: The Battery', paid: true },
    { id: '90_driving_pppd',           title: 'Driving with PPPD: Returning Behind the Wheel', module: 'Module 2: The Battery', paid: true },
    { id: '59_safety_crutches',        title: 'Safety Crutches',                     module: 'Module 2: The Battery', paid: true },
    { id: '13_sport',                  title: 'Exercise & Cardiovascular Reset',     module: 'Module 2: The Battery', paid: true },
    { id: '42_vestibular_migraine',    title: 'Vestibular Migraine & PPPD',          module: 'Module 2: The Battery', paid: true },
    { id: '27_depersonalization',      title: 'Derealization and Depersonalization', module: 'Module 2: The Battery', paid: true },
    { id: '43_ptsd_emdr',              title: 'Medical PTSD & EMDR Protocols',       module: 'Module 2: The Battery', paid: true },
    { id: '58_symptom_migration',      title: 'Symptom Migration',                   module: 'Module 2: The Battery', paid: true },
    { id: '89_tinnitus',               title: 'Tinnitus (Ringing in the Ears) with PPPD and Anxiety', module: 'Module 2: The Battery', paid: true },
    { id: '14_neuroplasticity',        title: 'Neuroplasticity in Practice',         module: 'Module 3: Mindset', paid: true },
    { id: '15_metacognition',          title: 'Metacognitive Therapy',               module: 'Module 3: Mindset', paid: true },
    { id: '83_obsessive_thoughts',     title: 'Obsessive Thoughts and OCD with PPPD', module: 'Module 3: Mindset', paid: true },
    { id: '16_cognitive_distortions',  title: 'Cognitive Distortions',               module: 'Module 3: Mindset', paid: true },
    { id: '17_root_causes',            title: 'Root Causes & Perfectionism',         module: 'Module 3: Mindset', paid: true },
    { id: '18_ego',                    title: 'Ego & The Patient Identity',          module: 'Module 3: Mindset', paid: true },
    { id: '19_inner_child',            title: 'The Inner Child & Somatic Safety',    module: 'Module 3: Mindset', paid: true },
    { id: '28_suppressed_emotions',    title: 'Suppressed Emotions & TMS',           module: 'Module 3: Mindset', paid: true },
    { id: '80_shame_of_illness',       title: 'The Shame of Illness: Why You Hide Your Dizziness', module: 'Module 3: Mindset', paid: true },
    { id: '81_grief_healthy_life',     title: 'Grieving Your Healthy Life: How to Mourn the Person You Used to Be', module: 'Module 3: Mindset', paid: true },
    { id: '46_victim_state',           title: 'Exiting the Victim State',            module: 'Module 3: Mindset', paid: true },
    { id: '45_shadow_work',            title: 'Shadow Work & Healthy Boundaries',    module: 'Module 3: Mindset', paid: true },
    { id: '56_mental_boundaries',      title: 'Mental Boundaries of Consciousness',  module: 'Module 3: Mindset', paid: true },
    { id: '60_good_person_syndrome',   title: 'The "Good Person" Syndrome',          module: 'Module 3: Mindset', paid: true },
    { id: '95_codependency_pppd',      title: 'Codependency and PPPD',               module: 'Module 3: Mindset', paid: true },
    { id: '97_forgiveness_resentment', title: 'Chronic Resentment and Forgiveness',  module: 'Module 3: Mindset', paid: true },
    { id: '76_daily_protocol',         title: 'Your Day from Wake-Up to Sleep: The Complete Protocol', module: 'Module 4: Recovery', paid: true },
    { id: '77_recovery_roadmap',       title: 'Recovery Roadmap: What to Expect Each Month', module: 'Module 4: Recovery', paid: true },
    { id: '20_setback_anatomy',        title: 'Anatomy of a Setback',                module: 'Module 4: Recovery', paid: true },
    { id: '21_storm_strategy',         title: 'The "Storm" Protocol',                module: 'Module 4: Recovery', paid: true },
    { id: '22_new_identity',           title: 'The New Identity',                    module: 'Module 4: Recovery', paid: true },
    { id: '62_recovery_plateau',       title: 'Breaking the Recovery Plateau',       module: 'Module 4: Recovery', paid: true },
    { id: '98_sexuality_pppd',         title: 'Sex and Intimacy with PPPD',          module: 'Module 4: Recovery', paid: true },
    { id: '99_return_to_work',         title: 'Returning to Work with PPPD',         module: 'Module 4: Recovery', paid: true },
    { id: '23_farewell',               title: 'Stepping Out Into the World',         module: 'Module 4: Recovery', paid: true },
    { id: '29_loved_ones',             title: 'Loved Ones & PPPD',                   module: 'Module 4: Recovery', paid: true },
    { id: '24_case_studies',           title: 'Recovery Case Studies',               module: 'Case Studies' },
    { id: '25_appendix',              title: 'Appendices & Scales',                 module: 'Appendices', paid: true },
];

const isEn = document.documentElement.lang === 'en' || window.location.pathname.includes('/en/');
const CHAPTERS = isEn ? CHAPTERS_EN : CHAPTERS_RU;
const LICENSE_KEY_STORAGE = isEn ? 'point-of-support-license-key' : 'tochka-opory-license-key';

// Direct browser card checkout links for EN (https://web.tribute.tg/p/...); falls back to direct contact if empty
const EN_CHECKOUT_URLS = {
    book: 'https://web.tribute.tg/p/NNi',
    bundle: '',
    call: ''
};

function getEnOfferLinks() {
    return {
        bookUrl: EN_CHECKOUT_URLS.book || 'https://t.me/Hmjim?text=Hi%20Maxim!%20I%20want%20full%20lifetime%20access%20to%20the%20Point%20of%20Support%20e-book%20(%2499).',
        bookLabel: EN_CHECKOUT_URLS.book ? 'Pay by Card / Crypto ($99)' : 'Get Access Key via Telegram',
        bundleUrl: EN_CHECKOUT_URLS.bundle || 'https://t.me/Hmjim?text=Hi%20Maxim!%20I%20want%20to%20purchase%20the%20Year-End%20VIP%20Full%20E-Book%20%2B%2060-Min%201-on-1%20Mentoring%20bundle%20(%24199%20instead%20of%20%24299).',
        bundleLabel: EN_CHECKOUT_URLS.bundle ? 'Pay by Card / Crypto ($199) →' : 'Get VIP Bundle ($199) →',
        callUrl: EN_CHECKOUT_URLS.call || 'https://t.me/Hmjim?text=Hi%20Maxim!%20I%20want%20to%20book%20a%2060-min%201-on-1%20personal%20mentoring%20call%20(%24150%20instead%20of%20%24200).',
        mailUrl: 'mailto:fhmjim@gmail.com?subject=Point%20of%20Support%20%E2%80%94%20Access%20Key%20(%2499)%20%2F%20VIP%20Bundle%20(%24199)'
    };
}

const FREE_AUDIOBOOK_ORDER_RU = [
    '00_introduction', '41_psychosomatics', '01_what_is_pppg', '02_medical_checkup',
    '03_baseline_tests', '57_secondary_gains', '61_fear_of_death_insanity',
    '04_muscle_armor', '05_relaxation', '06_vestibular', '06b_biofeedback',
    '07_neurophysiology_basics', '08_visual_dependence', '26_sleep',
    '49_pppg_lying_down_rocking', '44_attention_training', '47_meditation',
    '88_quick_anxiety_relief', '24_case_studies'
];
const FREE_AUDIOBOOK_ORDER_EN = [
    '00_introduction', '41_psychosomatics', '01_what_is_pppg', '02_medical_checkup',
    '03_baseline_tests', '57_secondary_gains', '61_fear_of_death_insanity',
    '04_muscle_armor', '05_relaxation', '06_vestibular', '06b_biofeedback',
    '07_neurophysiology_basics', '08_visual_dependence', '26_sleep',
    '49_pppg_lying_down_rocking', '44_attention_training', '47_meditation',
    '88_quick_anxiety_relief', '24_case_studies'
];
const FREE_AUDIOBOOK_ORDER = isEn ? FREE_AUDIOBOOK_ORDER_EN : FREE_AUDIOBOOK_ORDER_RU;
const FREE_AUDIOBOOK_CHAPTERS = new Set(FREE_AUDIOBOOK_ORDER);
const AUDIO_DURS_RU = {"00_introduction":"09:28","41_psychosomatics":"24:07","01_what_is_pppg":"13:26","02_medical_checkup":"08:52","03_baseline_tests":"05:52","57_secondary_gains":"18:37","61_fear_of_death_insanity":"12:40","04_muscle_armor":"22:14","05_relaxation":"09:02","06_vestibular":"08:17","06b_biofeedback":"13:37","07_neurophysiology_basics":"09:18","08_visual_dependence":"07:06","26_sleep":"12:30","49_pppg_lying_down_rocking":"16:55","44_attention_training":"25:13","47_meditation":"20:15","88_quick_anxiety_relief":"20:07","09_adrenaline_loop":"09:29","10_cas_trap":"17:05","11_hypochondria":"09:10","12_exposure":"11:22","94_supermarket_metro":"18:47","50_how_to_walk_alone_agoraphobia":"17:29","90_driving_pppd":"19:21","59_safety_crutches":"11:09","13_sport":"14:00","42_vestibular_migraine":"21:05","27_depersonalization":"10:44","43_ptsd_emdr":"11:53","58_symptom_migration":"13:30","89_tinnitus":"16:19","14_neuroplasticity":"09:53","15_metacognition":"09:40","83_obsessive_thoughts":"15:38","16_cognitive_distortions":"12:03","17_root_causes":"12:12","18_ego":"09:20","19_inner_child":"08:13","28_suppressed_emotions":"14:03","80_shame_of_illness":"10:13","81_grief_healthy_life":"09:40","46_victim_state":"23:18","45_shadow_work":"21:22","56_mental_boundaries":"10:42","60_good_person_syndrome":"12:14","95_codependency_pppd":"12:47","97_forgiveness_resentment":"10:21","76_daily_protocol":"09:34","77_recovery_roadmap":"11:19","20_setback_anatomy":"10:03","21_storm_strategy":"09:09","22_new_identity":"07:52","62_recovery_plateau":"10:14","98_sexuality_pppd":"11:01","99_return_to_work":"10:40","23_farewell":"21:54","29_loved_ones":"13:17","24_case_studies":"31:57","25_appendix":"10:56"};
const AUDIO_DURS_EN = {"00_introduction":"10:51","41_psychosomatics":"26:50","01_what_is_pppg":"16:33","02_medical_checkup":"10:49","03_baseline_tests":"05:31","57_secondary_gains":"19:27","61_fear_of_death_insanity":"13:21","04_muscle_armor":"25:16","05_relaxation":"08:57","06_vestibular":"08:13","06b_biofeedback":"14:56","07_neurophysiology_basics":"09:18","08_visual_dependence":"07:36","26_sleep":"13:54","49_pppg_lying_down_rocking":"18:20","44_attention_training":"24:23","47_meditation":"21:37","88_quick_anxiety_relief":"20:57","09_adrenaline_loop":"10:38","10_cas_trap":"19:04","11_hypochondria":"09:55","12_exposure":"12:25","94_supermarket_metro":"19:59","50_how_to_walk_alone_agoraphobia":"18:58","90_driving_pppd":"19:05","59_safety_crutches":"10:02","13_sport":"14:47","42_vestibular_migraine":"24:37","27_depersonalization":"12:31","43_ptsd_emdr":"13:55","58_symptom_migration":"13:45","89_tinnitus":"16:41","14_neuroplasticity":"10:36","15_metacognition":"10:39","83_obsessive_thoughts":"15:34","16_cognitive_distortions":"13:29","17_root_causes":"12:29","18_ego":"10:23","19_inner_child":"09:10","28_suppressed_emotions":"16:48","80_shame_of_illness":"10:30","81_grief_healthy_life":"10:03","46_victim_state":"26:44","45_shadow_work":"23:33","56_mental_boundaries":"11:28","60_good_person_syndrome":"11:53","95_codependency_pppd":"13:20","97_forgiveness_resentment":"11:10","76_daily_protocol":"09:03","77_recovery_roadmap":"10:46","20_setback_anatomy":"10:55","21_storm_strategy":"09:47","22_new_identity":"08:34","62_recovery_plateau":"10:18","98_sexuality_pppd":"12:23","99_return_to_work":"11:24","23_farewell":"23:14","29_loved_ones":"14:50","24_case_studies":"34:10","25_appendix":"11:18"};
const AUDIO_DURS = isEn ? AUDIO_DURS_EN : AUDIO_DURS_RU;

function isTelegramInAppBrowser() {
    const ua = navigator.userAgent || '';
    return /Telegram/i.test(ua) || (typeof window.TelegramWebviewProxy !== 'undefined');
}

let savedBaseDocTitle = document.title;
let isAudioTitleOverride = false;

function createPersistentAudio(domId) {
    let el = document.getElementById(domId);
    if (!el) {
        el = document.createElement('audio');
        el.id = domId;
        el.preload = 'none';
        el.setAttribute('playsinline', '');
        el.setAttribute('webkit-playsinline', '');
        el.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
        document.body.appendChild(el);
    }
    return el;
}

function getCoverArtworkList() {
    const origin = (window.location && window.location.origin && window.location.origin !== 'null')
        ? window.location.origin
        : 'https://pppd.tech';
    return [
        { src: origin + (isEn ? '/cover_en_256.jpg?v=2' : '/cover_256.jpg?v=2'), sizes: '256x256', type: 'image/jpeg' },
        { src: origin + (isEn ? '/cover_en_512.jpg?v=2' : '/cover_512.jpg?v=2'), sizes: '512x512', type: 'image/jpeg' },
        { src: origin + (isEn ? '/cover_en.png?v=2' : '/cover.png?v=2'), sizes: '1024x1024', type: 'image/png' }
    ];
}

function restoreBaseDocumentTitle() {
    if (isAudioTitleOverride && savedBaseDocTitle) {
        document.title = savedBaseDocTitle;
        isAudioTitleOverride = false;
    }
}

function syncLockScreenSession(audioEl, titleText, handlers) {
    const cleanTitle = String(titleText || (isEn ? 'Point of Support' : 'Точка Опоры')).trim();
    const artistLabel = isEn ? 'Maxim · Point of Support' : 'Максим · Точка Опоры';
    const albumLabel = isEn ? 'Point of Support (Audiobook)' : 'Точка Опоры (Аудиокнига)';
    const attrTitle = cleanTitle + ' — ' + artistLabel;
    if (audioEl) {
        audioEl.title = attrTitle;
        audioEl.setAttribute('title', attrTitle);
        audioEl.setAttribute('aria-label', attrTitle);
    }
    if (audioEl && !audioEl.paused && cleanTitle) {
        if (!isAudioTitleOverride) {
            savedBaseDocTitle = document.title;
            isAudioTitleOverride = true;
        }
        document.title = cleanTitle + ' — ' + (isEn ? 'Point of Support' : 'Точка Опоры');
    }
    if (!('mediaSession' in navigator)) return;
    try {
        if (typeof MediaMetadata !== 'undefined') {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: cleanTitle,
                artist: artistLabel,
                album: albumLabel,
                artwork: getCoverArtworkList()
            });
        }
        navigator.mediaSession.playbackState = audioEl && !audioEl.paused ? 'playing' : 'paused';
    } catch (_) {}
    const safeSet = (action, fn) => {
        try { navigator.mediaSession.setActionHandler(action, fn || null); } catch (_) {}
    };
    safeSet('play', () => { if (audioEl) audioEl.play().catch(() => {}); });
    safeSet('pause', () => { if (audioEl) audioEl.pause(); });
    safeSet('seekbackward', (d) => {
        if (!audioEl) return;
        const off = (d && d.seekOffset) ? d.seekOffset : 15;
        audioEl.currentTime = Math.max(0, (audioEl.currentTime || 0) - off);
        if (handlers && handlers.onSync) handlers.onSync();
        updateLockScreenPosition(audioEl);
    });
    safeSet('seekforward', (d) => {
        if (!audioEl || !isFinite(audioEl.duration)) return;
        const off = (d && d.seekOffset) ? d.seekOffset : 15;
        audioEl.currentTime = Math.min(audioEl.duration, (audioEl.currentTime || 0) + off);
        if (handlers && handlers.onSync) handlers.onSync();
        updateLockScreenPosition(audioEl);
    });
    safeSet('seekto', (d) => {
        if (!audioEl || !d || !isFinite(d.seekTime)) return;
        audioEl.currentTime = d.seekTime;
        if (handlers && handlers.onSync) handlers.onSync();
        updateLockScreenPosition(audioEl);
    });
    safeSet('previoustrack', handlers && handlers.onPrev ? handlers.onPrev : null);
    safeSet('nexttrack', handlers && handlers.onNext ? handlers.onNext : null);
}

function updateLockScreenPosition(audioEl) {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState || !audioEl) return;
    const dur = audioEl.duration;
    if (!isFinite(dur) || dur <= 0) return;
    try {
        navigator.mediaSession.setPositionState({
            duration: dur,
            playbackRate: audioEl.playbackRate || 1,
            position: Math.min(dur, Math.max(0, audioEl.currentTime || 0))
        });
    } catch (_) {}
}

function revealLicensedPdfLinks() {
    document.documentElement.classList.add('is-licensed');
    const pdfFile = isEn ? '/e_8b3a9c72d1f40e56.pdf' : '/r_015744dc3f28b49e.pdf';
    const dlName = isEn ? 'Point_of_Support_Full_Book.pdf' : 'Точка_Опоры_Выход_из_ПППГ.pdf';
    const pdfUrl = pdfFile + '?v=' + Date.now();
    const s = document.getElementById('sidebar-pdf-link');
    const c = document.getElementById('cta-pdf-link');
    const b = document.getElementById('cta-buy-link');
    const sbBuy = document.getElementById('sidebar-buy-book-link');
    const homePr = document.getElementById('home-pricing');
    if (s) { s.href = pdfUrl; s.download = dlName; s.style.display = ''; }
    if (c) { c.href = pdfUrl; c.download = dlName; c.style.display = ''; }
    if (b) { b.style.display = 'none'; }
    if (sbBuy) { sbBuy.style.display = 'none'; }
    if (homePr) { homePr.style.display = 'none'; }
    const offerBox = document.getElementById('article-offer');
    if (offerBox) offerBox.style.display = 'none';
    const ruChWord = (n) => { const m10 = n % 10, m100 = n % 100; return (m10 === 1 && m100 !== 11) ? 'глава' : ((m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? 'главы' : 'глав'); };
    const abBadge = document.querySelector('.sidebar-audio-btn .sidebar-tests-badge');
    if (abBadge) abBadge.textContent = isEn ? `${CHAPTERS.length} ch` : `${CHAPTERS.length} ${ruChWord(CHAPTERS.length)}`;
    document.querySelectorAll('.ab-all-link').forEach(el => { el.textContent = isEn ? `All ${CHAPTERS.length} chapters →` : `Все ${CHAPTERS.length} ${ruChWord(CHAPTERS.length)} →`; });
}

function triggerFullBookPdfDownload(savedKey) {
    const pdfFile = isEn ? '/e_8b3a9c72d1f40e56.pdf' : '/r_015744dc3f28b49e.pdf';
    const dlName = isEn ? 'Point_of_Support_Full_Book.pdf' : 'Точка_Опоры_Выход_из_ПППГ.pdf';
    if (!isTelegramInAppBrowser()) {
        const a = document.createElement('a');
        a.href = pdfFile + '?v=' + Date.now();
        a.download = dlName;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
    }
    const key = encodeURIComponent(savedKey || localStorage.getItem(LICENSE_KEY_STORAGE) || '');
    const baseUrl = window.location.origin + window.location.pathname;
    const dlUrl = baseUrl + '#unlock=' + key + '&dl=1';
    try {
        navigator.clipboard.writeText(dlUrl);
    } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = dlUrl;
        ta.style.cssText = 'position:fixed;left:-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
    }
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.innerHTML = `
        <div style="background:#1a1a2e;border-radius:16px;padding:28px 24px;max-width:340px;text-align:center;color:#fff;font-family:Inter,sans-serif;">
            <div style="font-size:40px;margin-bottom:12px;">✅</div>
            <div style="font-size:17px;font-weight:600;margin-bottom:16px;">${isEn ? 'Link Copied!' : 'Ссылка скопирована!'}</div>
            <div style="font-size:14px;line-height:1.6;color:#aab;margin-bottom:20px;">
                ${isEn
                    ? 'Telegram in-app browser blocks direct PDF downloads.<br><br><strong style="color:#fff;">Open Safari / Chrome</strong> and paste the copied link — the latest full PDF book will download automatically.'
                    : 'Встроенный браузер Telegram блокирует скачивание PDF.<br><br><strong style="color:#fff;">Открой Safari / Chrome</strong> и вставь скопированную ссылку — актуальный PDF книги скачается автоматически.'}
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="background:#4a6adf;color:#fff;border:none;border-radius:10px;padding:12px 32px;font-size:15px;font-weight:600;cursor:pointer;">OK</button>
        </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
}

let activeChapterAudio = null;
let activePlayingChapterId = null;

function syncSidebarAudioButtons(playingChId) {
    activePlayingChapterId = playingChId || null;
    document.querySelectorAll('.toc-audio-btn').forEach(btn => {
        const active = !!(playingChId && btn.dataset.audioCh === playingChId);
        btn.classList.toggle('is-playing', active);
        const hp = btn.querySelector('.toc-ic-hp');
        const ps = btn.querySelector('.toc-ic-ps');
        if (hp) hp.style.display = active ? 'none' : '';
        if (ps) ps.style.display = active ? '' : 'none';
    });
}

function resolveChapterAudioSrc(chId) {
    if (!isEn) return `https://audio-ru.pppd.tech/ru-free/${chId}.mp3?v=7`;
    return `https://audio-en.pppd.tech/en-free/${chId}.mp3?v=7`;
}

function formatAudioTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return (m < 10 ? '0' + m : '' + m) + ':' + (r < 10 ? '0' + r : '' + r);
}

const ENC_M4B_RU_PAYLOAD = 'QY15FfedwfRtGCCg.NDa6uBBtqJizaoNlmvaxrHSwEPey1b5+Vzh85ddTudWjYfoyAYEXm9UH+BVxXA98QRRJQxRVYAjGp1GUgZilYrwu1/s64rnBRrYrFkxEiWeIYXvm/2H9cveNsSFKktDQsoJewUWffowSoQ==';
const ENC_M4B_EN_PAYLOAD = 'X8FGBLAoy8fo8aih.nPXBl8/11PTrdjHbGn9T4MGWcvB0iA4V52GOBzUyQkU//EpadlBan3DfEGOL7tEuryOmHPfbJqZvWTc46CfGwWatDGJkdctZ0gZzxK0xSAPB6thPNiPKbSCVKafmM2e1thDvQ0qPPD2+lVN/TLE=';
const SILENT_WAV_PRIME = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
const paidAudioBlobCache = {};

async function decryptPaidAudioBlob(chId, password) {
    const lg = isEn ? 'en' : 'ru';
    const host = isEn ? 'audio-en.pppd.tech' : 'audio-ru.pppd.tech';
    const url = `https://${host}/${lg}/${chId}.bin`;
    if (paidAudioBlobCache[url]) return paidAudioBlobCache[url];
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error('Audio fetch failed');
    const buf = await res.arrayBuffer();
    if (buf.byteLength <= 28) throw new Error('Audio payload too short');
    const iv = new Uint8Array(buf, 0, 12);
    const data = new Uint8Array(buf, 12);
    const hash = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(password || '').trim()));
    const key = await window.crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['decrypt']);
    const dec = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    const blobUrl = URL.createObjectURL(new Blob([dec], { type: 'audio/mpeg' }));
    paidAudioBlobCache[url] = blobUrl;
    return blobUrl;
}

async function triggerFullM4bDownload(savedKey) {
    try {
        const payload = isEn ? ENC_M4B_EN_PAYLOAD : ENC_M4B_RU_PAYLOAD;
        const url = await decryptContent(payload, savedKey || localStorage.getItem(LICENSE_KEY_STORAGE) || '');
        const a = document.createElement('a');
        a.href = url;
        a.download = isEn ? `Point_of_Support_Full_${CHAPTERS.length}_EN.m4b` : `Tochka_Opory_Full_${CHAPTERS.length}_RU.m4b`;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } catch (_) {}
}

function mountChapterAudioPlayer(chapterEl, ch, savedKey) {
    const isPaidAudio = !!(ch && ch.paid && savedKey);
    if (!chapterEl || !ch || (!FREE_AUDIOBOOK_CHAPTERS.has(ch.id) && !isPaidAudio)) return;
    if (activeChapterAudio) {
        try { activeChapterAudio.pause(); } catch (_) {}
        activeChapterAudio = null;
    }
    let card = chapterEl.querySelector('.ab-player');
    const srcUrl = isPaidAudio ? '' : resolveChapterAudioSrc(ch.id);
    if (!card) {
        const initDur = AUDIO_DURS[ch.id] || '--:--';
        card = document.createElement('div');
        card.className = 'ab-player';
        card.dataset.chapterId = ch.id;
        card.dataset.audioSrc = srcUrl;
        card.dataset.durationMmss = initDur;
        card.innerHTML = `
            <button type="button" class="ab-play-btn" aria-label="${isEn ? 'Play chapter audio' : 'Слушать главу'}">
                <svg class="ab-icon-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                <svg class="ab-icon-pause" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
            </button>
            <div class="ab-main">
                <div class="ab-top-row">
                    <span class="ab-label">
                        <span class="ab-label-badge">${isEn ? 'Audiobook' : 'Аудиокнига'}</span>
                        <span>${isEn ? 'Listen to this chapter' : 'Слушать эту главу'}</span>
                    </span>
                    <span class="ab-time">00:00 / ${initDur}</span>
                </div>
                <input type="range" class="ab-seek" min="0" max="1000" value="0" aria-label="${isEn ? 'Seek audio' : 'Перемотка'}">
            </div>
            <div class="ab-controls">
                <button type="button" class="ab-ctrl-btn ab-back15" title="-15s">-15${isEn ? 's' : 'с'}</button>
                <button type="button" class="ab-ctrl-btn ab-fwd15" title="+15s">+15${isEn ? 's' : 'с'}</button>
                <button type="button" class="ab-ctrl-btn ab-speed" title="${isEn ? 'Playback speed' : 'Скорость'}">1×</button>
            </div>
        `;
        const h1 = chapterEl.querySelector('h1');
        if (h1 && h1.nextElementSibling && h1.nextElementSibling.tagName === 'P' && h1.nextElementSibling.querySelector('em')) {
            h1.nextElementSibling.insertAdjacentElement('afterend', card);
        } else if (h1) {
            h1.insertAdjacentElement('afterend', card);
        } else {
            chapterEl.prepend(card);
        }
    }

    const playBtn = card.querySelector('.ab-play-btn');
    const icPlay = card.querySelector('.ab-icon-play');
    const icPause = card.querySelector('.ab-icon-pause');
    const timeEl = card.querySelector('.ab-time');
    const seekEl = card.querySelector('.ab-seek');
    const backBtn = card.querySelector('.ab-back15');
    const fwdBtn = card.querySelector('.ab-fwd15');
    const speedBtn = card.querySelector('.ab-speed');

    const speeds = [1, 1.25, 1.5, 1.75, 2];
    let savedSpeed = parseFloat(localStorage.getItem('ab_playback_speed') || '1');
    if (!speeds.includes(savedSpeed)) savedSpeed = 1;
    speedBtn.textContent = savedSpeed + '×';

    const posKey = `ab_pos_${isEn ? 'en' : 'ru'}_${ch.id}`;
    const audio = createPersistentAudio('ab-persistent-chapter-audio');
    let paidBlobUrl = null;
    let paidLoading = false;
    if (!isPaidAudio) {
        const rawCardSrc = card.dataset.audioSrc || srcUrl;
        audio.src = rawCardSrc.includes('?v=') ? rawCardSrc : (rawCardSrc + '?v=2');
    } else {
        audio.removeAttribute('src');
        audio.load();
    }
    audio.playbackRate = savedSpeed;
    activeChapterAudio = audio;

    if (isTelegramInAppBrowser() && !card.parentElement.querySelector('.ab-tg-webview-tip')) {
        const tip = document.createElement('div');
        tip.className = 'ab-tg-webview-tip';
        tip.style.display = 'flex';
        tip.innerHTML = `<span>📱</span><span>${isEn
            ? 'Listening with your screen locked? Tap <strong>⋯ → Open in Safari / Chrome</strong> for uninterrupted background audio.'
            : 'Слушаешь с выключенным экраном? Нажми <strong>⋯ → Открыть в браузере (Safari / Chrome)</strong>, чтобы звук не прерывался при блокировке.'}</span>`;
        card.insertAdjacentElement('afterend', tip);
    }

    let preDur = card.dataset.durationMmss || '--:--';
    let lastSave = 0;

    function syncUI() {
        const dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
        const cur = audio.currentTime || 0;
        const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
        seekEl.value = Math.round(pct * 10);
        seekEl.style.setProperty('--ab-pct', pct.toFixed(2) + '%');
        timeEl.textContent = formatAudioTime(cur) + ' / ' + (dur > 0 ? formatAudioTime(dur) : preDur);
    }

    const orderIdx = FREE_AUDIOBOOK_ORDER.indexOf(ch.id);
    const goAdjChapter = (delta) => {
        const nextAudioId = FREE_AUDIOBOOK_ORDER[orderIdx + delta];
        if (!nextAudioId) return;
        const nextChapIdx = CHAPTERS.findIndex(x => x.id === nextAudioId);
        if (nextChapIdx !== -1) {
            loadChapter(nextChapIdx).then(() => {
                if (activeChapterAudio) activeChapterAudio.play().catch(() => {});
            });
        }
    };

    const syncChapterLockScreen = () => {
        syncLockScreenSession(audio, ch.title, {
            onSync: syncUI,
            onPrev: orderIdx > 0 ? () => goAdjChapter(-1) : () => { audio.currentTime = 0; syncUI(); },
            onNext: (orderIdx !== -1 && orderIdx < FREE_AUDIOBOOK_ORDER.length - 1) ? () => goAdjChapter(1) : null
        });
        updateLockScreenPosition(audio);
    };

    audio.onloadedmetadata = () => {
        const savedPos = parseFloat(localStorage.getItem(posKey) || '0');
        if (savedPos > 3 && isFinite(audio.duration) && savedPos < audio.duration - 8) {
            audio.currentTime = savedPos;
        }
        syncUI();
        updateLockScreenPosition(audio);
    };

    audio.onloadeddata = () => {
        if (!audio.paused) syncChapterLockScreen();
    };

    audio.ontimeupdate = () => {
        syncUI();
        if (!audio.paused && audio.currentTime > 0.25 && audio.__msConfirmedSrc !== audio.currentSrc) {
            audio.__msConfirmedSrc = audio.currentSrc;
            syncChapterLockScreen();
        }
        const now = Date.now();
        if (now - lastSave > 3000) {
            lastSave = now;
            localStorage.setItem(posKey, String(Math.floor(audio.currentTime)));
            updateLockScreenPosition(audio);
        }
    };

    audio.onplay = () => {
        syncSidebarAudioButtons(ch.id);
        icPlay.style.display = 'none';
        icPause.style.display = '';
        audio.playbackRate = savedSpeed;
        syncChapterLockScreen();
    };

    audio.onplaying = () => {
        syncChapterLockScreen();
    };

    audio.onpause = () => {
        icPlay.style.display = '';
        icPause.style.display = 'none';
        if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch (_) {} }
        if (activeChapterAudio === audio) {
            syncSidebarAudioButtons(null);
            restoreBaseDocumentTitle();
        }
    };

    audio.onended = () => {
        icPlay.style.display = '';
        icPause.style.display = 'none';
        localStorage.removeItem(posKey);
        if (orderIdx !== -1 && orderIdx < FREE_AUDIOBOOK_ORDER.length - 1) {
            goAdjChapter(1);
        } else if (activeChapterAudio === audio) {
            syncSidebarAudioButtons(null);
        }
    };

    playBtn.addEventListener('click', async () => {
        if (isPaidAudio && !paidBlobUrl) {
            if (paidLoading) return;
            paidLoading = true;
            timeEl.textContent = isEn ? 'Loading...' : 'Загрузка...';
            audio.src = SILENT_WAV_PRIME;
            try { audio.play().then(() => { if (audio.src === SILENT_WAV_PRIME) audio.pause(); }).catch(() => {}); } catch (_) {}
            try {
                paidBlobUrl = await decryptPaidAudioBlob(ch.id, savedKey);
                audio.src = paidBlobUrl;
                audio.playbackRate = savedSpeed;
                await audio.play();
            } catch (_) {
                timeEl.textContent = isEn ? 'Load error' : 'Ошибка загрузки';
            } finally {
                paidLoading = false;
            }
            return;
        }
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
    });

    seekEl.addEventListener('input', () => {
        if (isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = (parseFloat(seekEl.value) / 1000) * audio.duration;
            syncUI();
        }
    });

    backBtn.addEventListener('click', () => {
        audio.currentTime = Math.max(0, (audio.currentTime || 0) - 15);
        syncUI();
    });

    fwdBtn.addEventListener('click', () => {
        if (isFinite(audio.duration)) {
            audio.currentTime = Math.min(audio.duration, (audio.currentTime || 0) + 15);
            syncUI();
        }
    });

    speedBtn.addEventListener('click', () => {
        const nextIdx = (speeds.indexOf(savedSpeed) + 1) % speeds.length;
        savedSpeed = speeds[nextIdx];
        audio.playbackRate = savedSpeed;
        speedBtn.textContent = savedSpeed + '×';
        localStorage.setItem('ab_playback_speed', String(savedSpeed));
    });
}

let currentIndex = 0;

// ── Update TOC URLs to Prevent Double /chapters/ Nesting ──
function updateTocHrefs() {
    const isSubdir = window.location.pathname.includes('/chapters/');
    document.querySelectorAll('.toc-item').forEach(link => {
        const i = parseInt(link.dataset.index, 10);
        if (!isNaN(i) && CHAPTERS[i]) {
            link.href = isSubdir ? (CHAPTERS[i].id + '.html') : ('chapters/' + CHAPTERS[i].id + '.html');
        }
    });
}

const FLAG_RU_SVG = `<svg class="lang-flag-svg" width="18" height="12" viewBox="0 0 640 480" aria-hidden="true"><g fill-rule="evenodd" stroke-width="1pt"><path fill="#ffffff" d="M0 0h640v480H0z"/><path fill="#0039a6" d="M0 160h640v320H0z"/><path fill="#d52b1e" d="M0 320h640v160H0z"/></g></svg>`;
const FLAG_EN_SVG = `<svg class="lang-flag-svg" width="18" height="12" viewBox="0 0 60 30" aria-hidden="true"><path fill="#012169" d="M0 0h60v30H0z"/><path stroke="#ffffff" stroke-width="6" d="M0 0l60 30M60 0L0 30"/><path stroke="#C8102E" stroke-width="4" d="M0 0l60 30M60 0L0 30"/><path stroke="#ffffff" stroke-width="10" d="M30 0v30M0 15h60"/><path stroke="#C8102E" stroke-width="6" d="M30 0v30M0 15h60"/></svg>`;

// ── Update Language Switcher Links ──
function updateLangSwitcher(index) {
    const isSubdir = window.location.pathname.includes('/chapters/');
    const container = document.querySelector('.lang-switch-container');
    if (!container) return;

    if (index === -1) {
        if (isEn) {
            const ruTarget = isSubdir ? '../../' : '../';
            container.innerHTML = `<a href="${ruTarget}" class="lang-badge-link" title="Русская версия">${FLAG_RU_SVG}</a><span class="lang-badge-active" title="English version">${FLAG_EN_SVG}</span>`;
        } else {
            const enTarget = isSubdir ? '../en/' : 'en/';
            container.innerHTML = `<span class="lang-badge-active" title="Русская версия">${FLAG_RU_SVG}</span><a href="${enTarget}" class="lang-badge-link" title="English version">${FLAG_EN_SVG}</a>`;
        }
        return;
    }

    const chId = (index >= 0 && index < CHAPTERS.length) ? CHAPTERS[index].id : '00_introduction';
    if (isEn) {
        const ruTarget = isSubdir ? `../../chapters/${chId}.html` : `../chapters/${chId}.html`;
        container.innerHTML = `<a href="${ruTarget}" class="lang-badge-link" title="Русская версия">${FLAG_RU_SVG}</a><span class="lang-badge-active" title="English version">${FLAG_EN_SVG}</span>`;
    } else {
        const enTarget = isSubdir ? `../en/chapters/${chId}.html` : `en/chapters/${chId}.html`;
        container.innerHTML = `<span class="lang-badge-active" title="Русская версия">${FLAG_RU_SVG}</span><a href="${enTarget}" class="lang-badge-link" title="English version">${FLAG_EN_SVG}</a>`;
    }
}

// ── Build TOC ──
function buildTOC() {
    const toc = document.getElementById('toc');
    if (!toc) return;
    toc.innerHTML = '';
    let lastModule = null;

    CHAPTERS.forEach((ch, i) => {
        if (ch.module && ch.module !== lastModule) {
            const moduleDiv = document.createElement('div');
            moduleDiv.className = 'toc-module';
            moduleDiv.textContent = ch.module;
            toc.appendChild(moduleDiv);
            lastModule = ch.module;
        }

        const link = document.createElement('a');
        link.className = ch.paid ? 'toc-item toc-item-locked' : 'toc-item';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'toc-item-title';
        titleSpan.textContent = ch.title;
        link.appendChild(titleSpan);
        if (ch.paid) {
            const lockSpan = document.createElement('span');
            lockSpan.className = 'toc-lock-ic';
            lockSpan.setAttribute('aria-hidden', 'true');
            lockSpan.title = isEn ? 'Full access chapter (unlock with key)' : 'Закрытая глава (доступ по ключу)';
            lockSpan.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
            link.appendChild(lockSpan);
        }
        if (FREE_AUDIOBOOK_CHAPTERS.has(ch.id) || ch.paid) {
            const btn = document.createElement('span');
            btn.setAttribute('role', 'button');
            btn.setAttribute('tabindex', '0');
            btn.className = 'toc-audio-btn';
            btn.dataset.audioCh = ch.id;
            btn.dataset.audioTitle = ch.title;
            if (AUDIO_DURS[ch.id]) btn.dataset.audioDur = AUDIO_DURS[ch.id];
            if (ch.paid) btn.dataset.paidAudio = '1';
            btn.title = isEn ? 'Play chapter audio' : 'Включить озвучку главы';
            btn.innerHTML = `<svg class="toc-ic-hp" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg><svg class="toc-ic-ps" width="11" height="11" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
            link.appendChild(btn);
        }
        link.dataset.index = i;
        const isSubdir = window.location.pathname.includes('/chapters/');
        link.href = isSubdir ? (ch.id + '.html') : ('chapters/' + ch.id + '.html');
        link.addEventListener('click', (e) => {
            e.preventDefault();
            loadChapter(i);
        });
        toc.appendChild(link);
    });
}

// ── Decrypt Helper (Web Crypto API) ──
async function decryptContent(encryptedPayload, password) {
    try {
        const [ivBase64, ciphertextBase64] = encryptedPayload.split('.');
        if (!ivBase64 || !ciphertextBase64) {
            throw new Error('Invalid encrypted format');
        }

        const base64ToArrayBuffer = (base64) => {
            const binaryString = atob(base64);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            return bytes.buffer;
        };

        const iv = base64ToArrayBuffer(ivBase64);
        const combined = base64ToArrayBuffer(ciphertextBase64);

        const encoder = new TextEncoder();
        const keyData = encoder.encode(password.trim());
        const hash = await window.crypto.subtle.digest('SHA-256', keyData);

        const cryptoKey = await window.crypto.subtle.importKey(
            'raw',
            hash,
            { name: 'AES-GCM' },
            false,
            ['decrypt']
        );

        const decrypted = await window.crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv },
            cryptoKey,
            combined
        );

        const decoder = new TextDecoder();
        return decoder.decode(decrypted);
    } catch (err) {
        throw new Error('Decryption failed');
    }
}

// ── Render Paywall ──
function renderPaywall(chapterEl, index) {
    const ch = CHAPTERS[index] || {};
    if (isEn) {
        const enLinks = getEnOfferLinks();
        chapterEl.innerHTML = `
            <div class="paywall-container">
                <div class="paywall-badge-pill">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    FULL E-BOOK ACCESS
                </div>
                <div class="paywall-icon-glow">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                </div>
                <h2 class="paywall-title">Unlock the Complete “Point of Support” Book</h2>
                <p class="paywall-text">
                    The chapter "${ch.title || 'Protected Chapter'}" is part of Modules 2–4. 
                    ${FREE_AUDIOBOOK_ORDER.length} chapters (Modules 0–1 + Real Recovery Case Studies) &amp; audiobook are <strong>completely free</strong>. Get your <strong>lifetime license key</strong> to unlock all ${CHAPTERS.length} online chapters, the always-updated PDF edition, and the complete 14.6-hour studio audiobook (${CHAPTERS.length} chapters + M4B).
                </p>
                
                <div class="paywall-benefits">
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>${CHAPTERS.length} Self-Help Chapters (Modules 0–4)</span>
                    </div>
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>Complete 14.6h Audiobook (${CHAPTERS.length} ch + M4B)</span>
                    </div>
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>Always-Updated Full PDF on Site</span>
                    </div>
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>Lifetime Key &amp; All Future Updates</span>
                    </div>
                </div>

                <div class="ny-promo-banner" style="text-align:left;">
                    <span class="ny-promo-banner-left">
                        <span class="ny-promo-pill">🎄 Year-End Promo</span>
                        <span>Through Dec 31: Full Book + Audiobook Access Key is <strong>$99</strong> instead of <s>$149</s> — planned price increase on Jan 1</span>
                    </span>
                    <span class="ny-promo-timer" data-ny-timer="en">Until Dec 31</span>
                </div>
                <div class="paywall-tiers" style="grid-template-columns:1fr;max-width:480px;margin:0 auto 18px;">
                    <div class="paywall-tier featured">
                        <div>
                            <span class="paywall-tier-badge">Year-End Promo · Save $50</span>
                            <div class="paywall-tier-name">Full Book + Live PDF + 14.6h Audiobook</div>
                            <div class="paywall-tier-price-row">
                                <span class="paywall-tier-price">$99</span>
                                <span class="paywall-tier-old">$149</span>
                            </div>
                            <div class="paywall-tier-note">✓ Save $50 until Dec 31 · Lifetime key + PDF + M4B</div>
                            <p class="paywall-tier-desc">Personal access key to unlock all ${CHAPTERS.length} chapters online on any device, download every updated PDF edition, and listen to the complete 14.6-hour studio audiobook (screen-off playback + M4B download).</p>
                        </div>
                        <div class="paywall-tier-actions">
                            <a href="${enLinks.bookUrl}" target="_blank" rel="noopener" class="paywall-tier-btn primary">
                                <span>${enLinks.bookLabel}</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
                            </a>
                            <a href="${enLinks.mailUrl}" class="paywall-tier-btn secondary">Questions? Contact via Email</a>
                        </div>
                    </div>
                </div>
                <div class="paywall-methods-row" style="margin-bottom:16px;">
                    <span class="paywall-method-badge" title="Visa">
                        <svg width="34" height="11" viewBox="0 0 34 11" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.5 0.5L8.9 10.5H6.2L3.8 2.3C3.6 1.7 3.2 1.2 2.6 0.9C1.6 0.4 0.7 0.2 0 0.1L0.1 0.1H4.8C5.4 0.1 6 0.5 6.1 1.2L7.3 7.3L10.3 0.5H13.5ZM25.2 6.9C25.2 4.3 21.6 4.2 21.6 3C21.6 2.6 22 2.2 22.8 2.1C23.2 2.1 24.3 2 25.3 2.5L25.8 0.4C25.1 0.2 24.3 0 23.2 0C20.4 0 18.4 1.4 18.4 3.4C18.4 5 19.9 5.8 21 6.3C22.1 6.8 22.5 7.2 22.5 7.6C22.5 8.3 21.6 8.7 20.7 8.7C19.3 8.7 18.5 8.3 17.8 8L17.3 10.2C18 10.5 19.3 10.8 20.6 10.8C23.6 10.8 25.2 9.4 25.2 6.9ZM32.8 10.5H35.3L33.1 0.5H30.8C30.2 0.5 29.8 0.8 29.6 1.3L25.3 10.5H28.1L28.7 8.9H32.2L32.8 10.5ZM29.5 6.9L31 2.9L31.8 6.9H29.5ZM17.6 0.5L15.4 10.5H12.7L14.9 0.5H17.6Z" fill="#1A1F71"/></svg>
                    </span>
                    <span class="paywall-method-badge" title="Mastercard">
                        <svg width="22" height="14" viewBox="0 0 24 15" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="7.5" cy="7.5" r="7.5" fill="#EB001B"/><circle cx="16.5" cy="7.5" r="7.5" fill="#F79E1B" fill-opacity="0.9"/><path d="M12 2.2a7.46 7.46 0 0 1 2.9 5.3 7.46 7.46 0 0 1-2.9 5.3 7.46 7.46 0 0 1-2.9-5.3A7.46 7.46 0 0 1 12 2.2z" fill="#FF5F00"/></svg>
                        <span style="color:#222;font-size:0.72rem;">Mastercard</span>
                    </span>
                    <span class="paywall-method-badge" title="Apple Pay / Google Pay">
                        <span style="color:#111;font-size:0.72rem;font-weight:700;">Apple / Google Pay</span>
                    </span>
                    <span class="paywall-method-badge" title="USDT (TON / TRC20)">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="12" fill="#26A17B"/><path d="M13.2 8.4V6.5h3.6V5H7.2v1.5h3.6v1.9c-3.1.2-5.4.9-5.4 1.8 0 .9 2.3 1.6 5.4 1.8v5.8h2.4V12c3.1-.2 5.4-.9 5.4-1.8 0-.9-2.3-1.6-5.4-1.8zm0 2.6c-2.3.1-4-.3-4-.8s1.7-.9 4-.9 4 .4 4 .9c0 .5-1.7.9-4 .8z" fill="#FFF"/></svg>
                        <span style="color:#26A17B;font-size:0.72rem;">USDT</span>
                    </span>
                </div>

                <div class="paywall-key-section">
                    <div class="paywall-key-title">Already have an access key?</div>
                    <div class="paywall-form-compact">
                        <input type="text" id="paywall-key" class="paywall-input-compact" placeholder="Enter access key...">
                        <button id="paywall-submit" class="paywall-btn-compact">Unlock →</button>
                    </div>
                    <p id="paywall-error" style="color:#ff6b6b;font-size:0.85rem;display:none;margin-top:8px;"></p>
                </div>
                <div class="paywall-disclaimer">
                    Educational self-help book & personal lived-experience mentoring only. Not medical advice, clinical diagnosis, or medical treatment.
                </div>
            </div>
        `;
    } else {
        chapterEl.innerHTML = `
            <div class="paywall-container">
                <div class="paywall-badge-pill">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    ПОЛНЫЙ ДОСТУП К СИСТЕМЕ
                </div>
                <div class="paywall-icon-glow">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                </div>
                <h2 class="paywall-title">Открыть полную систему выздоровления</h2>
                <p class="paywall-text">
                    Глава «${ch.title || 'Закрытая глава'}» входит в платный блок. ${FREE_AUDIOBOOK_ORDER.length} глав (Модули 0–1 + Истории выздоровления) доступны <strong>бесплатно</strong>. 
                    Получи <strong>бессрочный доступ</strong> ко всем ${CHAPTERS.length} главам, PDF-версии и полной 13.6-часовой студийной аудиокниге (онлайн + M4B).
                </p>
                
                <div class="paywall-benefits">
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>${CHAPTERS.length} ${ruChWord(CHAPTERS.length)} книги (Модули 0–4)</span>
                    </div>
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>Полная аудиокнига (${CHAPTERS.length} ${ruChWord(CHAPTERS.length)}, ~13.6 ч + M4B)</span>
                    </div>
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>Актуальная PDF-версия + таблицы</span>
                    </div>
                    <div class="paywall-benefit-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                        <span>Бессрочный доступ + обновления</span>
                    </div>
                </div>

                <div class="ny-promo-banner" style="text-align:left;">
                    <span class="ny-promo-banner-left">
                        <span class="ny-promo-pill">🎄 Акция до 31 декабря</span>
                        <span>До Нового года цена полной книги <strong>5 000 ₽</strong> вместо <s>7 500 ₽</s> — с 1 января плановое повышение цен</span>
                    </span>
                    <span class="ny-promo-timer" data-ny-timer="ru">до 31 декабря</span>
                </div>
                <div class="paywall-tiers">
                    <div class="paywall-tier">
                        <div>
                            <div class="paywall-tier-name">Самостоятельный (Книга + PDF + Аудио)</div>
                            <div class="paywall-tier-price-row">
                                <span class="paywall-tier-price">5 000 ₽</span>
                                <span class="paywall-tier-old">7 500 ₽</span>
                            </div>
                            <div class="paywall-tier-note">✓ Цена до 31 декабря · Навсегда + 13.6 ч аудио</div>
                            <p class="paywall-tier-desc">Мгновенная выдача ключа ко всем ${CHAPTERS.length} главам, актуальному PDF и полной 13.6-часовой аудиокниге (онлайн с выключенным экраном + M4B). С 1 января — 7 500 ₽.</p>
                        </div>
                        <div class="paywall-tier-actions">
                            <a href="https://t.me/Hmjim?text=%D0%9F%D1%80%D0%B8%D0%B2%D0%B5%D1%82%2C%20%D0%9C%D0%B0%D0%BA%D1%81%D0%B8%D0%BC!%20%D0%A5%D0%BE%D1%87%D1%83%20%D0%B7%D0%B0%D0%B1%D1%80%D0%B0%D1%82%D1%8C%20%D0%BF%D0%BE%D0%BB%D0%BD%D1%8B%D0%B9%20%D0%B4%D0%BE%D1%81%D1%82%D1%83%D0%BF%20%D0%BA%20%D0%BA%D0%BD%D0%B8%D0%B3%D0%B5%20%C2%AB%D0%A2%D0%BE%D1%87%D0%BA%D0%B0%20%D0%9E%D0%BF%D0%BE%D1%80%D1%8B%C2%BB%20%D0%BF%D0%BE%20%D0%BD%D0%BE%D0%B2%D0%BE%D0%B3%D0%BE%D0%B4%D0%BD%D0%B5%D0%B9%20%D1%86%D0%B5%D0%BD%D0%B5%205%20000%20%E2%82%BD%20(%D0%B2%D0%BC%D0%B5%D1%81%D1%82%D0%BE%207%20500%20%E2%82%BD).%20%D0%9F%D1%80%D0%B8%D1%88%D0%BB%D0%B8%20%D1%80%D0%B5%D0%BA%D0%B2%D0%B8%D0%B7%D0%B8%D1%82%D1%8B%20%D0%A1%D0%91%D0%9F." target="_blank" rel="noopener" class="paywall-tier-btn primary">Забрать за 5 000 ₽ до НГ (TG) →</a>
                            <a href="https://max.ru/u/f9LHodD0cOK99TnsJAEXE_g24SCeGsQlkAfccI-5wA5uxzDMTHnJ-WOPDw0" target="_blank" rel="noopener" class="paywall-tier-btn secondary">Оплатить через MAX (без VPN)</a>
                        </div>
                    </div>
                    <div class="paywall-tier featured">
                        <div>
                            <span class="paywall-tier-badge">До 31 декабря · Выгода 5 000 ₽</span>
                            <div class="paywall-tier-name">Книга + Аудио + Личный разбор (1 ч)</div>
                            <div class="paywall-tier-price-row">
                                <span class="paywall-tier-price">9 900 ₽</span>
                                <span class="paywall-tier-old">14 900 ₽</span>
                            </div>
                            <div class="paywall-tier-note">✓ Раздельно сейчас 12 500 ₽ · с 1.01 — 17 500 ₽</div>
                            <p class="paywall-tier-desc">Полный доступ к книге, PDF и полной 13.6-часовой аудиокниге + 60 минут созвона с Максимом: разбор обследований, ошибок и твой персональный план.</p>
                        </div>
                        <div class="paywall-tier-actions">
                            <a href="https://t.me/Hmjim?text=%D0%9F%D1%80%D0%B8%D0%B2%D0%B5%D1%82%2C%20%D0%9C%D0%B0%D0%BA%D1%81%D0%B8%D0%BC!%20%D0%A5%D0%BE%D1%87%D1%83%20%D0%B7%D0%B0%D0%B1%D1%80%D0%B0%D1%82%D1%8C%20%D0%BD%D0%BE%D0%B2%D0%BE%D0%B3%D0%BE%D0%B4%D0%BD%D0%B8%D0%B9%20VIP-%D0%BF%D0%B0%D0%BA%D0%B5%D1%82%20%C2%AB%D0%9F%D0%BE%D0%BB%D0%BD%D0%B0%D1%8F%20%D0%BA%D0%BD%D0%B8%D0%B3%D0%B0%20%2B%20%D0%9B%D0%B8%D1%87%D0%BD%D1%8B%D0%B9%20%D1%80%D0%B0%D0%B7%D0%B1%D0%BE%D1%80%201%20%D1%87%D0%B0%D1%81%C2%BB%20%D0%B7%D0%B0%209%20900%20%E2%82%BD%20(%D0%B2%D0%BC%D0%B5%D1%81%D1%82%D0%BE%2014%20900%20%E2%82%BD)." target="_blank" rel="noopener" class="paywall-tier-btn accent">Забрать пакет (9 900 ₽) →</a>
                            <a href="https://t.me/Hmjim?text=%D0%9F%D1%80%D0%B8%D0%B2%D0%B5%D1%82%2C%20%D0%9C%D0%B0%D0%BA%D1%81%D0%B8%D0%BC!%20%D0%A5%D0%BE%D1%87%D1%83%20%D0%B7%D0%B0%D0%BF%D0%B8%D1%81%D0%B0%D1%82%D1%8C%D1%81%D1%8F%20%D0%BD%D0%B0%20%D0%9F%D0%9B%D0%90%D0%A2%D0%9D%D0%A3%D0%AE%20%D0%BB%D0%B8%D1%87%D0%BD%D1%83%D1%8E%20%D0%BA%D0%BE%D0%BD%D1%81%D1%83%D0%BB%D1%8C%D1%82%D0%B0%D1%86%D0%B8%D1%8E%20%D0%BF%D0%BE%20%D0%BD%D0%BE%D0%B2%D0%BE%D0%B3%D0%BE%D0%B4%D0%BD%D0%B5%D0%B9%20%D1%86%D0%B5%D0%BD%D0%B5%207%20500%20%E2%82%BD%20%2F%20%D1%87%D0%B0%D1%81%20(%D0%B2%D0%BC%D0%B5%D1%81%D1%82%D0%BE%2010%20000%20%E2%82%BD)." target="_blank" rel="noopener" class="paywall-tier-btn secondary">Только консультация — 7 500 ₽ <s style="opacity:0.65;margin-left:3px;">10 000 ₽</s></a>
                        </div>
                    </div>
                </div>
                <div class="paywall-methods-row" style="margin-bottom:16px;">
                    <span class="paywall-method-badge" title="СБП"><span style="color:#000;font-size:0.75rem;font-weight:800;">СБП</span></span>
                    <span class="paywall-method-badge" title="МИР"><span style="color:#008b45;font-size:0.75rem;font-weight:800;">МИР</span></span>
                    <span class="paywall-method-badge" title="Банковская карта"><span style="color:#1a1a2e;font-size:0.72rem;">Карты РФ / Мир</span></span>
                    <span class="paywall-method-badge" title="USDT">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="12" fill="#26A17B"/><path d="M13.2 8.4V6.5h3.6V5H7.2v1.5h3.6v1.9c-3.1.2-5.4.9-5.4 1.8 0 .9 2.3 1.6 5.4 1.8v5.8h2.4V12c3.1-.2 5.4-.9 5.4-1.8 0-.9-2.3-1.6-5.4-1.8zm0 2.6c-2.3.1-4-.3-4-.8s1.7-.9 4-.9 4 .4 4 .9c0 .5-1.7.9-4 .8z" fill="#FFF"/></svg>
                        <span style="color:#26A17B;font-size:0.72rem;">USDT</span>
                    </span>
                </div>

                <div class="paywall-key-section">
                    <div class="paywall-key-title">Уже есть ключ доступа?</div>
                    <div class="paywall-form-compact">
                        <input type="text" id="paywall-key" class="paywall-input-compact" placeholder="Введи ключ доступа...">
                        <button id="paywall-submit" class="paywall-btn-compact">Активировать →</button>
                    </div>
                    <p id="paywall-error" style="color:#ff6b6b;font-size:0.85rem;display:none;margin-top:8px;"></p>
                </div>
            </div>
        `;
    }

    const submitBtn = document.getElementById('paywall-submit');
    const keyInputEl = document.getElementById('paywall-key');
    const errorEl = document.getElementById('paywall-error');

    async function handleKeySubmit() {
        const keyInput = keyInputEl.value.trim();
        if (!keyInput) {
            errorEl.textContent = isEn ? 'Please enter your license key.' : 'Пожалуйста, введи ключ доступа.';
            errorEl.style.display = 'block';
            return;
        }

        const origText = submitBtn.textContent;
        submitBtn.textContent = isEn ? 'Verifying...' : 'Проверка...';
        submitBtn.disabled = true;
        errorEl.style.display = 'none';

        try {
            const ch = CHAPTERS[index];
            const isSubdir = window.location.pathname.includes('/chapters/');
            const mdUrl = isSubdir ? `${ch.id}.md` : `chapters/${ch.id}.md`;
            const res = await fetch(mdUrl);
            if (!res.ok) throw new Error('Failed to fetch');
            const encryptedPayload = await res.text();

            await decryptContent(encryptedPayload, keyInput);

            localStorage.setItem(LICENSE_KEY_STORAGE, keyInput);
            revealLicensedPdfLinks();
            loadChapter(index);
        } catch (err) {
            errorEl.textContent = isEn ? 'Invalid license key. Please verify and try again.' : 'Неверный ключ доступа. Пожалуйста, проверьте правильность ввода.';
            errorEl.style.display = 'block';
            submitBtn.textContent = origText;
            submitBtn.disabled = false;
        }
    }

    submitBtn.addEventListener('click', handleKeySubmit);
    keyInputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleKeySubmit();
    });
}

// ── Load Chapter ──
async function loadChapter(index) {
    if (index < 0 || index >= CHAPTERS.length) return;
    currentIndex = index;
    const ch = CHAPTERS[index];
    const chapterEl = document.getElementById('chapter');

    if (!loadChapter._fromPopState) {
        const isSubdir = window.location.pathname.includes('/chapters/');
        const targetUrl = isSubdir ? (ch.id + '.html') : ('chapters/' + ch.id + '.html');
        history.pushState({ chapterIndex: index }, ch.title, targetUrl);
    }
    loadChapter._fromPopState = false;

    chapterEl.innerHTML = isEn 
        ? '<div class="chapter-loading"><div class="spinner"></div><p>Loading chapter...</p></div>'
        : '<div class="chapter-loading"><div class="spinner"></div><p>Загрузка...</p></div>';

    const seoLanding = document.getElementById('seo-landing');
    if (seoLanding) seoLanding.style.display = 'none';
    chapterEl.style.display = '';
    const navBar = document.getElementById('chapter-nav-bar');
    if (navBar) navBar.style.display = '';
    const spaDisc = document.getElementById('spa-medical-disclaimer');
    if (spaDisc) spaDisc.style.display = '';

    const savedKey = localStorage.getItem(LICENSE_KEY_STORAGE);
    const isLicensed = !!savedKey;

    if (ch.paid && !isLicensed) {
        renderPaywall(chapterEl, index);
    } else {
        try {
            const isSubdir = window.location.pathname.includes('/chapters/');
            const mdUrl = isSubdir ? `${ch.id}.md` : `chapters/${ch.id}.md`;
            const res = await fetch(mdUrl);
            if (!res.ok) {
                chapterEl.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:80px 0;">Chapter "${ch.title}" is coming soon.</p>`;
            } else {
                let md = await res.text();

                if (ch.paid) {
                    try {
                        md = await decryptContent(md, savedKey);
                    } catch (e) {
                        localStorage.removeItem(LICENSE_KEY_STORAGE);
                        document.documentElement.classList.remove('is-licensed');
                        renderPaywall(chapterEl, index);
                        return;
                    }
                }

                chapterEl.innerHTML = marked.parse(md).replace(/<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>|\n)?/gi, '<p><strong>$1:</strong> ');
                chapterEl.querySelectorAll('table').forEach(t => {
                    const w = document.createElement('div');
                    w.className = 'table-wrap';
                    t.parentNode.insertBefore(w, t);
                    w.appendChild(t);
                });

                mountChapterAudioPlayer(chapterEl, ch, isLicensed ? savedKey : null);

                if (isLicensed) {
                    revealLicensedPdfLinks();
                    const bar = document.createElement('div');
                    bar.className = 'unlocked-book-bar';
                    bar.innerHTML = isEn ? `
                        <span class="unlocked-book-status">
                            <span class="unlocked-book-status-dot"></span>
                            <span>Full Book Unlocked · Live Updated Edition</span>
                        </span>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button type="button" class="pdf-download-btn" data-dl-pdf="1">
                                <span class="pdf-icon">📄</span> Download Full PDF
                            </button>
                            <button type="button" class="pdf-download-btn" data-dl-m4b="1">
                                <span class="pdf-icon">🎧</span> Audiobook (M4B)
                            </button>
                        </div>
                    ` : `
                        <span class="unlocked-book-status">
                            <span class="unlocked-book-status-dot"></span>
                            <span>Полный доступ активен · Актуальная редакция</span>
                        </span>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button type="button" class="pdf-download-btn" data-dl-pdf="1">
                                <span class="pdf-icon">📄</span> Скачать PDF
                            </button>
                            <button type="button" class="pdf-download-btn" data-dl-m4b="1">
                                <span class="pdf-icon">🎧</span> Аудиокнига (M4B)
                            </button>
                        </div>
                    `;
                    bar.querySelector('[data-dl-pdf]').addEventListener('click', () => triggerFullBookPdfDownload(savedKey));
                    const m4bBtn = bar.querySelector('[data-dl-m4b]');
                    if (m4bBtn) m4bBtn.addEventListener('click', () => triggerFullM4bDownload(savedKey));
                    chapterEl.insertBefore(bar, chapterEl.firstChild);
                }

                chapterEl.querySelectorAll('a[href$=".pdf"]').forEach(link => {
                    link.setAttribute('download', '');
                    link.setAttribute('target', '_blank');
                });
            }
        } catch {
            chapterEl.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:80px 0;">Error loading chapter.</p>`;
        }
    }

    chapterEl.style.animation = 'none';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            chapterEl.style.animation = '';
        });
    });

    document.querySelectorAll('.toc-item').forEach((el, i) => {
        el.classList.toggle('active', i === index);
    });

    const prevBtn = document.getElementById('prev-chapter');
    const nextBtn = document.getElementById('next-chapter');
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === CHAPTERS.length - 1;

    const pct = Math.round(((index + 1) / CHAPTERS.length) * 100);
    const progText = document.getElementById('progress-text');
    const progFill = document.getElementById('progress-fill');
    if (progText) progText.textContent = pct + '%';
    if (progFill) progFill.style.width = pct + '%';

    updateTocHrefs();
    updateLangSwitcher(index);

    requestAnimationFrame(() => {
        const activeItem = document.querySelector('.toc-item.active');
        if (activeItem) {
            activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        requestAnimationFrame(() => {
            updateCachedHeight();
        });
    });

    localStorage.setItem(isEn ? 'point-of-support-chapter' : 'tochka-opory-chapter', index);

    closeSidebar();
}

// ── Mobile Menu Helpers ──
function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('menu-toggle');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.remove('open');
    if (toggle) toggle.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.classList.remove('sidebar-open');
}

function openSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('menu-toggle');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.add('open');
    if (toggle) toggle.classList.add('active');
    if (overlay) overlay.classList.add('active');
    document.body.classList.add('sidebar-open');
}

// ── Theme Toggle ──
function initTheme() {
    const saved = localStorage.getItem('tochka-opory-theme');
    if (saved === 'light') {
        document.body.classList.add('light');
        const icon = document.querySelector('.theme-icon');
        if (icon) icon.textContent = '☀️';
    }

    const btn = document.getElementById('theme-toggle');
    if (btn) {
        btn.addEventListener('click', () => {
            document.body.classList.toggle('light');
            const isLight = document.body.classList.contains('light');
            const icon = document.querySelector('.theme-icon');
            if (icon) icon.textContent = isLight ? '☀️' : '🌙';
            localStorage.setItem('tochka-opory-theme', isLight ? 'light' : 'dark');
        });
    }
}

// ── Mobile Menu ──
function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (toggle && sidebar) {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (sidebar.classList.contains('open')) {
                closeSidebar();
            } else {
                openSidebar();
            }
        });

        if (overlay) {
            overlay.addEventListener('click', closeSidebar);
        }

        const content = document.getElementById('content');
        if (content) {
            content.addEventListener('click', () => {
                if (sidebar.classList.contains('open')) closeSidebar();
            });
        }

        window.addEventListener('pageshow', closeSidebar);
    }
}

// ── Scroll Progress ──
let cachedDocHeight = 0;

function updateCachedHeight() {
    cachedDocHeight = document.documentElement.scrollHeight - window.innerHeight;
}

function initScrollProgress() {
    updateCachedHeight();
    window.addEventListener('scroll', () => {
        if (cachedDocHeight <= 0) updateCachedHeight();
        if (cachedDocHeight <= 0) return;
        const scrollTop = window.scrollY;
        const scrollPct = Math.min(1, Math.max(0, scrollTop / cachedDocHeight));
        const seoLanding = document.getElementById('seo-landing');
        const isLandingVisible = seoLanding && seoLanding.style.display !== 'none';
        const totalPct = isLandingVisible
            ? Math.round(scrollPct * 100)
            : Math.round(((currentIndex / CHAPTERS.length) + (1 / CHAPTERS.length) * scrollPct) * 100);
        const fill = document.getElementById('progress-fill');
        if (fill) fill.style.width = totalPct + '%';
    }, { passive: true });

    window.addEventListener('resize', () => {
        updateCachedHeight();
    }, { passive: true });
}

// ── Copy Protection (disabled on free content to preserve UX & behavioral SEO) ──
function initCopyProtection() {}

// ── Show Landing Page ──
function showLanding() {
    const seoLanding = document.getElementById('seo-landing');
    if (seoLanding) seoLanding.style.display = '';
    const chapterEl = document.getElementById('chapter');
    if (chapterEl) chapterEl.style.display = 'none';
    const navBar = document.getElementById('chapter-nav-bar');
    if (navBar) navBar.style.display = 'none';
    const spaDisc = document.getElementById('spa-medical-disclaimer');
    if (spaDisc) spaDisc.style.display = 'none';
    
    if (!showLanding._fromPopState) {
        const isSubdir = window.location.pathname.includes('/chapters/');
        const targetUrl = isSubdir ? '../' : './';
        history.pushState(null, isEn ? 'Point of Support — Overcoming PPPD' : 'Точка Опоры — Выход из ПППГ', targetUrl);
    }
    showLanding._fromPopState = false;
    
    document.querySelectorAll('.toc-item').forEach(el => el.classList.remove('active'));
    
    localStorage.removeItem(isEn ? 'point-of-support-chapter' : 'tochka-opory-chapter');

    updateTocHrefs();
    updateLangSwitcher(-1);

    closeSidebar();

    requestAnimationFrame(() => {
        updateCachedHeight();
    });
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
    const hashParams = window.location.hash || '';
    const unlockMatch = hashParams.match(/^#unlock=([^&]+)(?:&dl=(\d+))?/i);
    if (unlockMatch) {
        const candidateKey = decodeURIComponent(unlockMatch[1]).trim();
        const wantDl = unlockMatch[2] === '1';
        history.replaceState(null, '', window.location.pathname + window.location.search);
        if (candidateKey) {
            const isSubdir = window.location.pathname.includes('/chapters/');
            const probeUrl = isSubdir ? '09_adrenaline_loop.md' : 'chapters/09_adrenaline_loop.md';
            fetch(probeUrl)
                .then(r => { if (!r.ok) throw new Error('Probe fetch failed'); return r.text(); })
                .then(enc => decryptContent(enc, candidateKey))
                .then(() => {
                    localStorage.setItem(LICENSE_KEY_STORAGE, candidateKey);
                    revealLicensedPdfLinks();
                    if (wantDl) triggerFullBookPdfDownload(candidateKey);
                })
                .catch(() => {});
        }
    } else if (hashParams.startsWith('#tochka-print=')) {
        const match = hashParams.match(/^#tochka-print=([^&]+)(?:&ch=(\d+))?/);
        if (match) {
            const importedKey = decodeURIComponent(match[1]).trim();
            history.replaceState(null, '', window.location.pathname + window.location.search);
            const isSubdir = window.location.pathname.includes('/chapters/');
            const probeUrl = isSubdir ? '09_adrenaline_loop.md' : 'chapters/09_adrenaline_loop.md';
            fetch(probeUrl)
                .then(r => r.text())
                .then(enc => decryptContent(enc, importedKey))
                .then(() => {
                    localStorage.setItem(LICENSE_KEY_STORAGE, importedKey);
                    revealLicensedPdfLinks();
                    triggerFullBookPdfDownload(importedKey);
                })
                .catch(() => {});
        }
    }

    // Keep pre-rendered static TOC links intact so navigation uses fast, crawlable static chapter HTML pages
    const toc = document.getElementById('toc');
    if (toc && toc.children.length === 0) {
        buildTOC();
    }
    initTheme();
    initMobileMenu();
    initScrollProgress();

    // Close mobile sidebar when clicking any TOC link
    document.querySelectorAll('.toc-item').forEach(link => {
        link.addEventListener('click', () => closeSidebar());
    });

    // Initialize non-intrusive consultation toast
    initConsultToast();

    // Initialize landing 16-chapter audiobook playlist hub & sidebar headphone play buttons
    initLandingAudiobookHub();
    initSidebarHeadphonePlay();
});

let landingHubControl = null;

function initSidebarHeadphonePlay() {
    let dockEl = null, dockAudio = null, dockChId = null, dockLastSave = 0;
    const speeds = [1, 1.25, 1.5, 1.75, 2];
    const getSpd = () => {
        const s = parseFloat(localStorage.getItem('ab_playback_speed') || '1');
        return speeds.includes(s) ? s : 1;
    };

    function openOrToggleDock(chId, title, preDur) {
        if (dockAudio && dockChId === chId) {
            if (dockAudio.paused) dockAudio.play().catch(() => {});
            else dockAudio.pause();
            return;
        }
        if (activeChapterAudio && activeChapterAudio !== dockAudio) {
            try { activeChapterAudio.pause(); } catch (_) {}
        }
        if (!dockEl) {
            const isSubdir = window.location.pathname.includes('/chapters/');
            const abPageHref = isSubdir ? 'audiobook.html' : 'chapters/audiobook.html';
            dockEl = document.createElement('div');
            dockEl.className = 'ab-dock';
            dockEl.innerHTML = `
                <button type="button" class="ab-play-btn ab-dk-play" aria-label="Play">
                    <svg class="ab-dk-ic-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:none"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                    <svg class="ab-dk-ic-pause" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                </button>
                <div class="ab-main">
                    <div class="ab-top-row">
                        <span class="ab-label"><span class="ab-label-badge">🎧</span><span class="ab-dk-title"></span></span>
                        <span class="ab-time ab-dk-time">00:00 / --:--</span>
                    </div>
                    <input type="range" class="ab-seek ab-dk-seek" min="0" max="1000" value="0">
                </div>
                <div class="ab-controls">
                    <button type="button" class="ab-ctrl-btn ab-dk-b15">-15${isEn ? 's' : 'с'}</button>
                    <button type="button" class="ab-ctrl-btn ab-dk-f15">+15${isEn ? 's' : 'с'}</button>
                    <button type="button" class="ab-ctrl-btn ab-dk-spd">1×</button>
                    <a class="ab-ctrl-btn ab-dk-read" style="display:inline-flex;align-items:center;text-decoration:none;">${isEn ? 'Text' : 'Текст'}</a>
                    <a href="${abPageHref}" class="ab-ctrl-btn" style="display:inline-flex;align-items:center;text-decoration:none;" title="${isEn ? `All ${FREE_AUDIOBOOK_ORDER.length} chapters` : `Все ${FREE_AUDIOBOOK_ORDER.length} глав`}">☰ ${FREE_AUDIOBOOK_ORDER.length}</a>
                    <button type="button" class="ab-dock-close ab-dk-close" title="${isEn ? 'Close player' : 'Закрыть плеер'}">✕</button>
                </div>`;
            document.body.appendChild(dockEl);
            dockAudio = createPersistentAudio('ab-persistent-dock-audio');

            const dkPlay = dockEl.querySelector('.ab-dk-play');
            const dkIcP = dockEl.querySelector('.ab-dk-ic-play');
            const dkIcS = dockEl.querySelector('.ab-dk-ic-pause');
            const dkTime = dockEl.querySelector('.ab-dk-time');
            const dkSeek = dockEl.querySelector('.ab-dk-seek');
            const dkB15 = dockEl.querySelector('.ab-dk-b15');
            const dkF15 = dockEl.querySelector('.ab-dk-f15');
            const dkSpd = dockEl.querySelector('.ab-dk-spd');
            const dkClose = dockEl.querySelector('.ab-dk-close');
            const lg = isEn ? 'en' : 'ru';

            function syncDk() {
                const dur = isFinite(dockAudio.duration) && dockAudio.duration > 0 ? dockAudio.duration : 0;
                const cur = dockAudio.currentTime || 0;
                const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
                dkSeek.value = Math.round(pct * 10);
                dkSeek.style.setProperty('--ab-pct', pct.toFixed(2) + '%');
                dkTime.textContent = formatAudioTime(cur) + ' / ' + (dur > 0 ? formatAudioTime(dur) : (dockEl.dataset.preDur || '--:--'));
            }
            function stepDockTrack(delta) {
                const curOrderIdx = FREE_AUDIOBOOK_ORDER.indexOf(dockChId);
                if (curOrderIdx === -1) return;
                const nxtId = FREE_AUDIOBOOK_ORDER[curOrderIdx + delta];
                if (!nxtId) return;
                const chMeta = CHAPTERS.find(c => c.id === nxtId);
                openOrToggleDock(nxtId, chMeta ? chMeta.title : nxtId, '--:--');
            }
            function syncDockLockScreen() {
                const ord = FREE_AUDIOBOOK_ORDER.indexOf(dockChId);
                syncLockScreenSession(dockAudio, dockEl.querySelector('.ab-dk-title').textContent, {
                    onSync: syncDk,
                    onPrev: ord > 0 ? () => stepDockTrack(-1) : () => { dockAudio.currentTime = 0; syncDk(); },
                    onNext: (ord !== -1 && ord < FREE_AUDIOBOOK_ORDER.length - 1) ? () => stepDockTrack(1) : null
                });
                updateLockScreenPosition(dockAudio);
            }
            dockAudio.addEventListener('loadedmetadata', () => {
                const sp = parseFloat(localStorage.getItem(`ab_pos_${lg}_${dockChId}`) || '0');
                if (sp > 3 && isFinite(dockAudio.duration) && sp < dockAudio.duration - 8) dockAudio.currentTime = sp;
                syncDk();
                updateLockScreenPosition(dockAudio);
            });
            dockAudio.addEventListener('loadeddata', () => {
                if (!dockAudio.paused) syncDockLockScreen();
            });
            dockAudio.addEventListener('timeupdate', () => {
                syncDk();
                if (!dockAudio.paused && dockAudio.currentTime > 0.25 && dockAudio.__msConfirmedSrc !== dockAudio.currentSrc) {
                    dockAudio.__msConfirmedSrc = dockAudio.currentSrc;
                    syncDockLockScreen();
                }
                const now = Date.now();
                if (now - dockLastSave > 3000 && dockChId) {
                    dockLastSave = now;
                    localStorage.setItem(`ab_pos_${lg}_${dockChId}`, String(Math.floor(dockAudio.currentTime)));
                    updateLockScreenPosition(dockAudio);
                }
            });
            dockAudio.addEventListener('play', () => {
                if (activeChapterAudio && activeChapterAudio !== dockAudio) {
                    try { activeChapterAudio.pause(); } catch (_) {}
                }
                activeChapterAudio = dockAudio;
                dockEl.style.display = 'flex';
                syncSidebarAudioButtons(dockChId);
                dkIcP.style.display = 'none';
                dkIcS.style.display = '';
                const s = getSpd();
                dockAudio.playbackRate = s;
                dkSpd.textContent = s + '×';
                syncDockLockScreen();
            });
            dockAudio.addEventListener('playing', () => {
                syncDockLockScreen();
            });
            dockAudio.addEventListener('pause', () => {
                dkIcP.style.display = '';
                dkIcS.style.display = 'none';
                if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch (_) {} }
                if (activeChapterAudio === dockAudio) {
                    syncSidebarAudioButtons(null);
                    restoreBaseDocumentTitle();
                }
            });
            dockAudio.addEventListener('ended', () => {
                dkIcP.style.display = '';
                dkIcS.style.display = 'none';
                if (dockChId) localStorage.removeItem(`ab_pos_${lg}_${dockChId}`);
                const ord = FREE_AUDIOBOOK_ORDER.indexOf(dockChId);
                if (ord !== -1 && ord < FREE_AUDIOBOOK_ORDER.length - 1) {
                    stepDockTrack(1);
                } else if (activeChapterAudio === dockAudio) {
                    syncSidebarAudioButtons(null);
                }
            });
            dkPlay.addEventListener('click', () => {
                if (dockAudio.paused) dockAudio.play().catch(() => {});
                else dockAudio.pause();
            });
            dkSeek.addEventListener('input', () => {
                if (isFinite(dockAudio.duration) && dockAudio.duration > 0) {
                    dockAudio.currentTime = (parseFloat(dkSeek.value) / 1000) * dockAudio.duration;
                    syncDk();
                }
            });
            dkB15.addEventListener('click', () => { dockAudio.currentTime = Math.max(0, (dockAudio.currentTime || 0) - 15); syncDk(); });
            dkF15.addEventListener('click', () => { if (isFinite(dockAudio.duration)) { dockAudio.currentTime = Math.min(dockAudio.duration, (dockAudio.currentTime || 0) + 15); syncDk(); } });
            dkSpd.addEventListener('click', () => {
                const nxt = speeds[(speeds.indexOf(getSpd()) + 1) % speeds.length];
                dockAudio.playbackRate = nxt;
                dkSpd.textContent = nxt + '×';
                localStorage.setItem('ab_playback_speed', String(nxt));
            });
            dkClose.addEventListener('click', () => {
                try { dockAudio.pause(); } catch (_) {}
                syncSidebarAudioButtons(null);
                dockEl.style.display = 'none';
            });
        }
        const isSubdir = window.location.pathname.includes('/chapters/');
        const chObj = CHAPTERS.find(c => c.id === chId);
        const isPaidTrack = !!(chObj && chObj.paid);
        const savedKey = localStorage.getItem(LICENSE_KEY_STORAGE);
        if (isPaidTrack && !savedKey) {
            window.location.href = isSubdir ? `${chId}.html` : `chapters/${chId}.html`;
            return;
        }
        dockChId = chId;
        dockEl.dataset.preDur = preDur || '--:--';
        dockEl.style.display = 'flex';
        dockEl.querySelector('.ab-dk-title').textContent = title || chId;
        dockEl.querySelector('.ab-dk-read').href = isSubdir ? `${chId}.html` : `chapters/${chId}.html`;
        dockEl.querySelector('.ab-dk-spd').textContent = getSpd() + '×';
        if (isPaidTrack && savedKey) {
            dockEl.querySelector('.ab-dk-time').textContent = isEn ? 'Loading...' : 'Загрузка...';
            dockAudio.src = SILENT_WAV_PRIME;
            try { dockAudio.play().then(() => { if (dockAudio.src === SILENT_WAV_PRIME) dockAudio.pause(); }).catch(() => {}); } catch (_) {}
            decryptPaidAudioBlob(chId, savedKey).then(blobUrl => {
                if (dockChId !== chId) return;
                dockAudio.src = blobUrl;
                dockAudio.playbackRate = getSpd();
                dockAudio.play().catch(() => {});
            }).catch(() => {
                if (dockChId === chId) dockEl.querySelector('.ab-dk-time').textContent = isEn ? 'Load error' : 'Ошибка';
            });
            return;
        }
        dockAudio.src = resolveChapterAudioSrc(chId);
        dockAudio.playbackRate = getSpd();
        dockAudio.play().catch(() => {});
    }

    document.querySelectorAll('.toc-audio-btn').forEach(btn => {
        const trigger = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const cid = btn.dataset.audioCh;
            if (!cid) return;
            if (window.innerWidth <= 900) closeSidebar();
            const hub = document.getElementById('audiobook');
            const rect = hub ? hub.getBoundingClientRect() : null;
            const hubInView = !!(hub && hub.offsetParent !== null && rect && rect.bottom > 80 && rect.top < window.innerHeight - 60);
            if (FREE_AUDIOBOOK_CHAPTERS.has(cid) && landingHubControl && hubInView && (!dockEl || dockEl.style.display === 'none')) {
                landingHubControl.playOrToggleChapter(cid);
            } else {
                openOrToggleDock(cid, btn.dataset.audioTitle, btn.dataset.audioDur);
            }
        };
        btn.addEventListener('click', trigger);
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') trigger(e);
        });
    });
}

function initLandingAudiobookHub() {
    const hub = document.getElementById('audiobook');
    const sel = document.getElementById('ab-hub-select');
    const card = document.getElementById('ab-hub-card');
    const nowEl = document.getElementById('ab-hub-now');
    const readLink = document.getElementById('ab-hub-read-link');
    if (!hub || !sel || !card) return;

    const playBtn = card.querySelector('.ab-play-btn');
    const icPlay = card.querySelector('.ab-icon-play');
    const icPause = card.querySelector('.ab-icon-pause');
    const timeEl = card.querySelector('.ab-time');
    const seekEl = card.querySelector('.ab-seek');
    const backBtn = card.querySelector('.ab-back15');
    const fwdBtn = card.querySelector('.ab-fwd15');
    const prevBtn = card.querySelector('.ab-prev-ch');
    const nextBtn = card.querySelector('.ab-next-ch');
    const speedBtn = card.querySelector('.ab-speed');

    const speeds = [1, 1.25, 1.5, 1.75, 2];
    let savedSpeed = parseFloat(localStorage.getItem('ab_playback_speed') || '1');
    if (!speeds.includes(savedSpeed)) savedSpeed = 1;
    speedBtn.textContent = savedSpeed + '×';

    const lastChKey = `ab_hub_ch_${isEn ? 'en' : 'ru'}`;
    const savedCh = localStorage.getItem(lastChKey);
    if (savedCh && Array.from(sel.options).some(o => o.value === savedCh)) {
        sel.value = savedCh;
    }

    const audio = createPersistentAudio('ab-persistent-hub-audio');
    let lastSave = 0;

    if (isTelegramInAppBrowser() && !hub.querySelector('.ab-tg-webview-tip')) {
        const tip = document.createElement('div');
        tip.className = 'ab-tg-webview-tip';
        tip.style.display = 'flex';
        tip.innerHTML = `<span>📱</span><span>${isEn
            ? 'Listening with your screen locked? Tap <strong>⋯ → Open in Safari / Chrome</strong> for uninterrupted background audio.'
            : 'Слушаешь с выключенным экраном? Нажми <strong>⋯ → Открыть в браузере (Safari / Chrome)</strong>, чтобы звук не прерывался при блокировке.'}</span>`;
        card.insertAdjacentElement('afterend', tip);
    }

    function currentPosKey() {
        return `ab_pos_${isEn ? 'en' : 'ru'}_${sel.value}`;
    }

    function currentPreDur() {
        const opt = sel.options[sel.selectedIndex];
        return (opt && opt.dataset.dur) ? opt.dataset.dur : '--:--';
    }

    function syncHubUI() {
        const dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
        const cur = audio.currentTime || 0;
        const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
        seekEl.value = Math.round(pct * 10);
        seekEl.style.setProperty('--ab-pct', pct.toFixed(2) + '%');
        timeEl.textContent = formatAudioTime(cur) + ' / ' + (dur > 0 ? formatAudioTime(dur) : currentPreDur());
    }

    function loadSelectedChapter(autoPlay) {
        const chId = sel.value;
        const opt = sel.options[sel.selectedIndex];
        const labelClean = opt ? opt.textContent.replace(/\s*\(\d+:\d+\)\s*$/, '') : chId;
        if (nowEl) nowEl.textContent = labelClean;
        if (readLink) readLink.href = `chapters/${chId}.html`;
        localStorage.setItem(lastChKey, chId);

        if (activeChapterAudio && activeChapterAudio !== audio) {
            try { activeChapterAudio.pause(); } catch (_) {}
        }
        activeChapterAudio = audio;
        audio.src = resolveChapterAudioSrc(chId);
        audio.playbackRate = savedSpeed;
        syncHubUI();
        if (autoPlay) {
            audio.play().catch(() => {});
        }
    }

    function syncHubLockScreen() {
        const opt = sel.options[sel.selectedIndex];
        const cleanTitle = opt ? opt.textContent.replace(/\s*\(\d+:\d+\)\s*$/, '') : sel.value;
        syncLockScreenSession(audio, cleanTitle, {
            onSync: syncHubUI,
            onPrev: sel.selectedIndex > 0 ? () => { sel.selectedIndex -= 1; loadSelectedChapter(true); } : () => { audio.currentTime = 0; syncHubUI(); },
            onNext: sel.selectedIndex < sel.options.length - 1 ? () => { sel.selectedIndex += 1; loadSelectedChapter(true); } : null
        });
        updateLockScreenPosition(audio);
    }

    audio.addEventListener('loadedmetadata', () => {
        const savedPos = parseFloat(localStorage.getItem(currentPosKey()) || '0');
        if (savedPos > 3 && isFinite(audio.duration) && savedPos < audio.duration - 8) {
            audio.currentTime = savedPos;
        }
        syncHubUI();
        updateLockScreenPosition(audio);
    });

    audio.addEventListener('loadeddata', () => {
        if (!audio.paused) syncHubLockScreen();
    });

    audio.addEventListener('timeupdate', () => {
        syncHubUI();
        if (!audio.paused && audio.currentTime > 0.25 && audio.__msConfirmedSrc !== audio.currentSrc) {
            audio.__msConfirmedSrc = audio.currentSrc;
            syncHubLockScreen();
        }
        const now = Date.now();
        if (now - lastSave > 3000) {
            lastSave = now;
            localStorage.setItem(currentPosKey(), String(Math.floor(audio.currentTime)));
            updateLockScreenPosition(audio);
        }
    });

    audio.addEventListener('play', () => {
        if (activeChapterAudio && activeChapterAudio !== audio) {
            try { activeChapterAudio.pause(); } catch (_) {}
        }
        activeChapterAudio = audio;
        syncSidebarAudioButtons(sel.value);
        icPlay.style.display = 'none';
        icPause.style.display = '';
        audio.playbackRate = savedSpeed;
        syncHubLockScreen();
    });

    audio.addEventListener('playing', () => {
        syncHubLockScreen();
    });

    audio.addEventListener('pause', () => {
        icPlay.style.display = '';
        icPause.style.display = 'none';
        if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch (_) {} }
        if (activeChapterAudio === audio) {
            syncSidebarAudioButtons(null);
            restoreBaseDocumentTitle();
        }
    });

    audio.addEventListener('ended', () => {
        localStorage.removeItem(currentPosKey());
        if (sel.selectedIndex < sel.options.length - 1) {
            sel.selectedIndex += 1;
            loadSelectedChapter(true);
        } else {
            icPlay.style.display = '';
            icPause.style.display = 'none';
            if (activeChapterAudio === audio) syncSidebarAudioButtons(null);
        }
    });

    sel.addEventListener('change', () => loadSelectedChapter(!audio.paused));
    playBtn.addEventListener('click', () => {
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
    });
    seekEl.addEventListener('input', () => {
        if (isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = (parseFloat(seekEl.value) / 1000) * audio.duration;
            syncHubUI();
        }
    });
    backBtn.addEventListener('click', () => {
        audio.currentTime = Math.max(0, (audio.currentTime || 0) - 15);
        syncHubUI();
    });
    fwdBtn.addEventListener('click', () => {
        if (isFinite(audio.duration)) {
            audio.currentTime = Math.min(audio.duration, (audio.currentTime || 0) + 15);
            syncHubUI();
        }
    });
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (sel.selectedIndex > 0) {
                sel.selectedIndex -= 1;
                loadSelectedChapter(true);
            }
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (sel.selectedIndex < sel.options.length - 1) {
                sel.selectedIndex += 1;
                loadSelectedChapter(true);
            }
        });
    }
    speedBtn.addEventListener('click', () => {
        const idx = (speeds.indexOf(savedSpeed) + 1) % speeds.length;
        savedSpeed = speeds[idx];
        audio.playbackRate = savedSpeed;
        speedBtn.textContent = savedSpeed + '×';
        localStorage.setItem('ab_playback_speed', String(savedSpeed));
    });

    landingHubControl = {
        playOrToggleChapter(chId) {
            if (sel.value === chId && !audio.paused) {
                audio.pause();
                return;
            }
            if (Array.from(sel.options).some(o => o.value === chId)) {
                if (sel.value !== chId) {
                    sel.value = chId;
                    loadSelectedChapter(true);
                } else {
                    audio.play().catch(() => {});
                }
            }
        }
    };

    loadSelectedChapter(false);
}

// ── Non-Intrusive Consultation Toast Functions ──
function initConsultToast() {
    const toast = document.getElementById('consultation-toast');
    if (!toast) return;
    if (localStorage.getItem('consult_toast_closed')) return;

    let views = parseInt(localStorage.getItem('consult_page_views') || '0', 10) + 1;
    localStorage.setItem('consult_page_views', views);

    if (views >= 3) {
        setTimeout(() => {
            if (toast && !localStorage.getItem('consult_toast_closed')) {
                toast.style.display = 'block';
            }
        }, 2000);
    }
}

window.openConsultToast = function() {
    closeSidebar();

    var toast = document.getElementById('consultation-toast');
    if (toast) {
        toast.style.display = 'block';
        toast.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
};

window.closeConsultToast = function() {
    var toast = document.getElementById('consultation-toast');
    if (toast) {
        toast.style.display = 'none';
        localStorage.setItem('consult_toast_closed', '1');
    }
};

// ── New Year Countdown, Sidebar Offer Scroll, Metrika Goals & RU tg:// Direct App Bypass ──
(function initPromoAndTgBypass() {
    function refreshNyTimers() {
        const nyEnd = new Date('2027-01-01T00:00:00').getTime();
        const diffMs = nyEnd - Date.now();
        const daysLeft = Math.max(0, Math.ceil(diffMs / 86400000));
        document.querySelectorAll('[data-ny-timer]').forEach(el => {
            const lg = el.getAttribute('data-ny-timer');
            if (diffMs <= 0) {
                el.textContent = lg === 'en' ? 'Offer extended' : 'Финальный день';
            } else if (daysLeft <= 1) {
                el.textContent = lg === 'en' ? '⏳ Final day!' : '⏳ Последний день до повышения!';
            } else {
                el.textContent = lg === 'en' ? `⏳ ${daysLeft} days left` : `⏳ До повышения: ${daysLeft} дн.`;
            }
        });
    }
    refreshNyTimers();

    function fireGoal(g) {
        try { if (typeof window.ym === 'function') window.ym(109681708, 'reachGoal', g); } catch (_) {}
    }

    const sbBook = document.getElementById('sidebar-buy-book-link');
    if (sbBook && (sbBook.getAttribute('href') || '').startsWith('#')) {
        sbBook.addEventListener('click', (e) => {
            const target = document.querySelector('#chapter .paywall-container')
                || document.getElementById('home-pricing')
                || document.getElementById('article-offer');
            if (target && target.offsetParent !== null) {
                e.preventDefault();
                fireGoal('click_sidebar_book');
                closeSidebar();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    document.addEventListener('click', (e) => {
        refreshNyTimers();
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        const href = a.getAttribute('href') || '';
        if (href.includes('web.tribute.tg')) { fireGoal('click_buy_tribute'); return; }
        if (href.includes('max.ru/')) { fireGoal('click_buy_max'); return; }
        if (!isEn && href.startsWith('https://t.me/Hmjim')) {
            e.preventDefault();
            fireGoal('click_buy_tg');
            const qIdx = href.indexOf('?text=');
            const rawTextParam = qIdx !== -1 ? href.slice(qIdx + 6) : '';
            let decodedMsg = '';
            try { decodedMsg = rawTextParam ? decodeURIComponent(rawTextParam) : ''; } catch (_) {}
            const tgDeep = 'tg://resolve?domain=Hmjim' + (rawTextParam ? ('&text=' + rawTextParam) : '');
            try { window.location.href = tgDeep; } catch (_) {}

            const oldM = document.getElementById('tg-direct-modal-overlay');
            if (oldM) oldM.remove();
            const modal = document.createElement('div');
            modal.id = 'tg-direct-modal-overlay';
            modal.className = 'tg-direct-modal-overlay';
            modal.innerHTML = `
                <div class="tg-direct-modal">
                    <button type="button" class="tg-direct-modal-close" aria-label="Закрыть">✕</button>
                    <h3>⚡ Открываем чат с Максимом (@Hmjim)</h3>
                    <p>Если Telegram не открылся сам (мобильные операторы РФ без VPN часто блокируют браузерные ссылки <code>t.me</code>), выбери удобный способ:</p>
                    <div class="tg-direct-actions">
                        <button type="button" class="tg-direct-btn copy" id="tg-copy-handle-btn">📋 Скопировать ник @Hmjim для поиска в Telegram</button>
                        <a href="https://max.ru/u/f9LHodD0cOK99TnsJAEXE_g24SCeGsQlkAfccI-5wA5uxzDMTHnJ-WOPDw0" target="_blank" rel="noopener" class="tg-direct-btn max">💬 Написать и оплатить в MAX (работает без VPN) →</a>
                        <a href="https://vk.ru/pppd_vertigo" target="_blank" rel="noopener" class="tg-direct-btn alt">Написать ВКонтакте (сообщения группы)</a>
                        <a href="mailto:fhmjim@gmail.com?subject=${encodeURIComponent('Доступ к книге Точка Опоры (акция 5 000 ₽)')}" class="tg-direct-btn alt">Написать на Email (fhmjim@gmail.com)</a>
                        <a href="${href.replace(/"/g, '&quot;')}" target="_blank" rel="noopener" style="margin-top:4px;font-size:0.76rem;color:#8b949e;text-align:center;">Открыть обычную ссылку t.me (если включён VPN) →</a>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.querySelector('.tg-direct-modal-close').addEventListener('click', () => modal.remove());
            modal.addEventListener('click', (ev) => { if (ev.target === modal) modal.remove(); });
            const cpBtn = document.getElementById('tg-copy-handle-btn');
            if (cpBtn) {
                cpBtn.addEventListener('click', () => {
                    const copyStr = '@Hmjim';
                    try { navigator.clipboard.writeText(copyStr); } catch (_) {
                        const ta = document.createElement('textarea');
                        ta.value = copyStr;
                        ta.style.cssText = 'position:fixed;left:-9999px';
                        document.body.appendChild(ta);
                        ta.select();
                        document.execCommand('copy');
                        document.body.removeChild(ta);
                    }
                    cpBtn.textContent = '✅ Ник @Hmjim скопирован — вставь в поиске Telegram!';
                    if (decodedMsg) {
                        const hint = document.createElement('div');
                        hint.style.cssText = 'font-size:0.77rem;color:#9198a1;background:#0d1117;padding:8px 10px;border-radius:7px;border:1px solid #30363d;margin-top:4px;';
                        hint.textContent = 'Текст заявки: ' + decodedMsg;
                        cpBtn.insertAdjacentElement('afterend', hint);
                    }
                });
            }
        }
    });
})();

