const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

async function buildPDFForLang(lang) {
    const isEn = lang === 'en';
    const langLabel = isEn ? 'EN' : 'RU';
    console.log(`\n🚀 Starting Full Book PDF Generation [${langLabel}]...`);

    const { marked } = await import('marked');

    const CHAPTERS_DIR = path.join(__dirname, isEn ? 'chapters_en' : 'chapters_src');
    const DOCS_DIR = path.join(__dirname, 'docs');
    const OUTPUT_HTML = path.join(__dirname, `full_book_export_${lang}.html`);
    const OUTPUT_PDF = isEn
        ? path.join(DOCS_DIR, 'e_8b3a9c72d1f40e56.pdf')
        : path.join(DOCS_DIR, 'r_015744dc3f28b49e.pdf');

    const destDir = path.dirname(OUTPUT_PDF);
    if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

    const CHAPTER_FILES_RU = [
        { id: '00_introduction', num: '0', title: 'Вступление', module: 'Вводная часть' },
        { id: '41_psychosomatics', num: '0b', title: 'Психосоматика: универсальный ключ', module: 'Модуль 0: База' },
        { id: '01_what_is_pppg', num: '1', title: 'Что такое ПППГ', module: 'Модуль 0: База' },
        { id: '02_medical_checkup', num: '2', title: 'Закрываем дверь в поликлинику', module: 'Модуль 0: База' },
        { id: '03_baseline_tests', num: '3', title: 'Точка А и трекер динамики', module: 'Модуль 0: База' },
        { id: '57_secondary_gains', num: '3b', title: 'Вторичные выгоды: скрытый саботаж', module: 'Модуль 0: База' },
        { id: '61_fear_of_death_insanity', num: '3c', title: 'Страх смерти и безумия при ПППГ', module: 'Модуль 0: База' },
        { id: '04_muscle_armor', num: '4', title: 'Мышечный панцирь', module: 'Модуль 1: Тело' },
        { id: '05_relaxation', num: '5', title: 'Релаксация по Джекобсону', module: 'Модуль 1: Тело' },
        { id: '06_vestibular', num: '6', title: 'Вестибулярная гимнастика', module: 'Модуль 1: Тело' },
        { id: '06b_biofeedback', num: '6b', title: 'Тренажёры: перекалибровка мозга', module: 'Модуль 1: Тело' },
        { id: '07_neurophysiology_basics', num: '7', title: 'Нейрофизиология: базовые настройки', module: 'Модуль 1: Тело' },
        { id: '08_visual_dependence', num: '8', title: 'Зрительная зависимость', module: 'Модуль 1: Тело' },
        { id: '26_sleep', num: '9', title: 'Сон и ПППГ', module: 'Модуль 1: Тело' },
        { id: '49_pppg_lying_down_rocking', num: '9a', title: 'ПППГ лёжа: почему качает в кровати, как на волнах', module: 'Модуль 1: Тело' },
        { id: '44_attention_training', num: '9b', title: 'Фокус внимания при тревоге', module: 'Модуль 1: Тело' },
        { id: '47_meditation', num: '9c', title: 'Медитация при ПППГ и тревоге', module: 'Модуль 1: Тело' },
        { id: '88_quick_anxiety_relief', num: '9d', title: 'Как быстро снять тревогу: аптечка первой помощи', module: 'Модуль 1: Тело' },
        { id: '09_adrenaline_loop', num: '10', title: 'Адреналиновая петля', module: 'Модуль 2: Батарейка' },
        { id: '10_cas_trap', num: '11', title: 'Капкан CAS', module: 'Модуль 2: Батарейка' },
        { id: '11_hypochondria', num: '12', title: 'Ипохондрия', module: 'Модуль 2: Батарейка' },
        { id: '12_exposure', num: '13', title: 'Экспозиция', module: 'Модуль 2: Батарейка' },
        { id: '94_supermarket_metro', num: '13a', title: 'Магазин, метро и ТЦ: как вернуть себе эти места', module: 'Модуль 2: Батарейка' },
        { id: '50_how_to_walk_alone_agoraphobia', num: '13ab', title: 'Агорафобия: как пойти одному (пошаговый протокол)', module: 'Модуль 2: Батарейка' },
        { id: '90_driving_pppd', num: '13ac', title: 'Вождение при ПППГ: возвращение за руль', module: 'Модуль 2: Батарейка' },
        { id: '59_safety_crutches', num: '13b', title: 'Костыли безопасности: скрытое избегание', module: 'Модуль 2: Батарейка' },
        { id: '13_sport', num: '14', title: 'Спорт и перезагрузка', module: 'Модуль 2: Батарейка' },
        { id: '42_vestibular_migraine', num: '14b', title: 'Вестибулярная мигрень', module: 'Модуль 2: Батарейка' },
        { id: '27_depersonalization', num: '15', title: 'Дереализация и деперсонализация', module: 'Модуль 2: Батарейка' },
        { id: '43_ptsd_emdr', num: '15b', title: 'ПТСР и техника ДПДГ (EMDR)', module: 'Модуль 2: Батарейка' },
        { id: '58_symptom_migration', num: '15c', title: 'Миграция симптома: хамелеон вегетатики', module: 'Модуль 2: Батарейка' },
        { id: '89_tinnitus', num: '15d', title: 'Тиннитус (звон в ушах) при ПППГ и тревоге', module: 'Модуль 2: Батарейка' },
        { id: '14_neuroplasticity', num: '16', title: 'Нейропластичность', module: 'Модуль 3: Мышление' },
        { id: '15_metacognition', num: '17', title: 'Метакогнитивная терапия', module: 'Модуль 3: Мышление' },
        { id: '83_obsessive_thoughts', num: '17b', title: 'Навязчивые мысли и ОКР при ПППГ', module: 'Модуль 3: Мышление' },
        { id: '16_cognitive_distortions', num: '18', title: 'Когнитивные искажения', module: 'Модуль 3: Мышление' },
        { id: '17_root_causes', num: '19', title: 'Где мы свернули не туда?', module: 'Модуль 3: Мышление' },
        { id: '18_ego', num: '20', title: 'Эго: ложная личность', module: 'Модуль 3: Мышление' },
        { id: '19_inner_child', num: '21', title: 'Внутренний ребёнок', module: 'Модуль 3: Мышление' },
        { id: '28_suppressed_emotions', num: '22', title: 'Подавленные эмоции', module: 'Модуль 3: Мышление' },
        { id: '80_shame_of_illness', num: '22aa', title: 'Стыд болезни: почему ты прячешь своё головокружение', module: 'Модуль 3: Мышление' },
        { id: '81_grief_healthy_life', num: '22ab', title: 'Горе по здоровой жизни: как оплакать того, кем ты был', module: 'Модуль 3: Мышление' },
        { id: '46_victim_state', num: '22a', title: 'Выход из позиции Жертвы', module: 'Модуль 3: Мышление' },
        { id: '45_shadow_work', num: '22b', title: 'Принятие Тени: интеграция подавленного', module: 'Модуль 3: Мышление' },
        { id: '56_mental_boundaries', num: '22c', title: 'Ментальные границы: почему мозг отрицает проблему', module: 'Модуль 3: Мышление' },
        { id: '60_good_person_syndrome', num: '22d', title: 'Синдром «Хорошего человека» и аутоагрессия', module: 'Модуль 3: Мышление' },
        { id: '95_codependency_pppd', num: '22e', title: 'Созависимость и ПППГ', module: 'Модуль 3: Мышление' },
        { id: '97_forgiveness_resentment', num: '22f', title: 'Хроническая обида и прощение', module: 'Модуль 3: Мышление' },
        { id: '76_daily_protocol', num: '22g', title: 'Твой день от подъёма до сна: собранный протокол', module: 'Модуль 4: Выход' },
        { id: '77_recovery_roadmap', num: '22h', title: 'Маршрут выздоровления: чего ждать на каждом месяце', module: 'Модуль 4: Выход' },
        { id: '20_setback_anatomy', num: '23', title: 'Анатомия отката', module: 'Модуль 4: Выход' },
        { id: '21_storm_strategy', num: '24', title: 'Стратегия «Шторм»', module: 'Модуль 4: Выход' },
        { id: '22_new_identity', num: '25', title: 'Новая личность', module: 'Модуль 4: Выход' },
        { id: '62_recovery_plateau', num: '25b', title: 'Выход на плато: пробитие потолка 80%', module: 'Модуль 4: Выход' },
        { id: '98_sexuality_pppd', num: '25c', title: 'Секс и близость при ПППГ', module: 'Модуль 4: Выход' },
        { id: '99_return_to_work', num: '25d', title: 'Возвращение на работу', module: 'Модуль 4: Выход' },
        { id: '23_farewell', num: '26', title: 'Выход в жизнь', module: 'Модуль 4: Выход' },
        { id: '29_loved_ones', num: '27', title: 'Близкие и ПППГ', module: 'Модуль 4: Выход' },
        { id: '24_case_studies', num: '28', title: 'Истории выздоровления', module: 'Кейсы' },
        { id: '25_appendix', num: '29', title: 'Приложения и материалы', module: 'Приложения' }
    ];

    const CHAPTER_FILES_EN = [
        { id: '00_introduction', num: '0', title: 'Introduction', module: 'Introduction' },
        { id: '41_psychosomatics', num: '0b', title: 'Psychosomatics: The Universal Key', module: 'Module 0: Foundation' },
        { id: '01_what_is_pppg', num: '1', title: 'What is PPPD', module: 'Module 0: Foundation' },
        { id: '02_medical_checkup', num: '2', title: 'Closing the Clinic Door', module: 'Module 0: Foundation' },
        { id: '03_baseline_tests', num: '3', title: 'Point A & Progress Tracker', module: 'Module 0: Foundation' },
        { id: '57_secondary_gains', num: '3b', title: 'Secondary Gains: Subconscious Sabotage', module: 'Module 0: Foundation' },
        { id: '61_fear_of_death_insanity', num: '3c', title: 'Fear of Dying & Going Crazy in PPPD', module: 'Module 0: Foundation' },
        { id: '04_muscle_armor', num: '4', title: 'Muscle Armor', module: 'Module 1: The Body' },
        { id: '05_relaxation', num: '5', title: 'Jacobson Progressive Relaxation', module: 'Module 1: The Body' },
        { id: '06_vestibular', num: '6', title: 'Vestibular Rehabilitation Exercises', module: 'Module 1: The Body' },
        { id: '06b_biofeedback', num: '6b', title: 'Simulators: Recalibrating the Brain', module: 'Module 1: The Body' },
        { id: '07_neurophysiology_basics', num: '7', title: 'Neurophysiology: Factory Settings', module: 'Module 1: The Body' },
        { id: '08_visual_dependence', num: '8', title: 'Visual Dependence', module: 'Module 1: The Body' },
        { id: '26_sleep', num: '9', title: 'Sleep and PPPD', module: 'Module 1: The Body' },
        { id: '49_pppg_lying_down_rocking', num: '9a', title: 'PPPD Lying Down: Why Your Bed Feels Like It\'s Rocking on Waves', module: 'Module 1: The Body' },
        { id: '44_attention_training', num: '9b', title: 'Attentional Focus Training', module: 'Module 1: The Body' },
        { id: '47_meditation', num: '9c', title: 'Meditation & Vagal Protocols', module: 'Module 1: The Body' },
        { id: '88_quick_anxiety_relief', num: '9d', title: 'Quick Anxiety Relief: Your First-Aid Kit for Acute Spikes', module: 'Module 1: The Body' },
        { id: '09_adrenaline_loop', num: '10', title: 'The Adrenaline Loop', module: 'Module 2: The Battery' },
        { id: '10_cas_trap', num: '11', title: 'The CAS Trap', module: 'Module 2: The Battery' },
        { id: '11_hypochondria', num: '12', title: 'Health Anxiety & Hypochondria', module: 'Module 2: The Battery' },
        { id: '12_exposure', num: '13', title: 'Graded Exposure Therapy', module: 'Module 2: The Battery' },
        { id: '94_supermarket_metro', num: '13a', title: 'Supermarkets, Subways, and Malls: How to Reclaim These Places', module: 'Module 2: The Battery' },
        { id: '50_how_to_walk_alone_agoraphobia', num: '13ab', title: 'Agoraphobia: How to Walk Alone (Step-by-Step Protocol)', module: 'Module 2: The Battery' },
        { id: '90_driving_pppd', num: '13ac', title: 'Driving with PPPD: Returning Behind the Wheel', module: 'Module 2: The Battery' },
        { id: '59_safety_crutches', num: '13b', title: 'Safety Crutches & Subtle Avoidance', module: 'Module 2: The Battery' },
        { id: '13_sport', num: '14', title: 'Exercise & Cardiovascular Reset', module: 'Module 2: The Battery' },
        { id: '42_vestibular_migraine', num: '14b', title: 'Vestibular Migraine & PPPD', module: 'Module 2: The Battery' },
        { id: '27_depersonalization', num: '15', title: 'Derealization and Depersonalization', module: 'Module 2: The Battery' },
        { id: '43_ptsd_emdr', num: '15b', title: 'Medical PTSD & EMDR Protocols', module: 'Module 2: The Battery' },
        { id: '58_symptom_migration', num: '15c', title: 'Symptom Migration & Vagal Shifting', module: 'Module 2: The Battery' },
        { id: '89_tinnitus', num: '15d', title: 'Tinnitus (Ringing in the Ears) with PPPD and Anxiety', module: 'Module 2: The Battery' },
        { id: '14_neuroplasticity', num: '16', title: 'Neuroplasticity in Practice', module: 'Module 3: Mindset' },
        { id: '15_metacognition', num: '17', title: 'Metacognitive Therapy', module: 'Module 3: Mindset' },
        { id: '83_obsessive_thoughts', num: '17b', title: 'Obsessive Thoughts and OCD with PPPD', module: 'Module 3: Mindset' },
        { id: '16_cognitive_distortions', num: '18', title: 'Cognitive Distortions', module: 'Module 3: Mindset' },
        { id: '17_root_causes', num: '19', title: 'Root Causes & Perfectionism', module: 'Module 3: Mindset' },
        { id: '18_ego', num: '20', title: 'Ego & The Patient Identity', module: 'Module 3: Mindset' },
        { id: '19_inner_child', num: '21', title: 'The Inner Child & Somatic Safety', module: 'Module 3: Mindset' },
        { id: '28_suppressed_emotions', num: '22', title: 'Suppressed Emotions & TMS', module: 'Module 3: Mindset' },
        { id: '80_shame_of_illness', num: '22aa', title: 'The Shame of Illness: Why You Hide Your Dizziness', module: 'Module 3: Mindset' },
        { id: '81_grief_healthy_life', num: '22ab', title: 'Grieving Your Healthy Life: How to Mourn the Person You Used to Be', module: 'Module 3: Mindset' },
        { id: '46_victim_state', num: '22a', title: 'Exiting the Victim State', module: 'Module 3: Mindset' },
        { id: '45_shadow_work', num: '22b', title: 'Shadow Work & Healthy Boundaries', module: 'Module 3: Mindset' },
        { id: '56_mental_boundaries', num: '22c', title: 'Mental Boundaries of Consciousness', module: 'Module 3: Mindset' },
        { id: '60_good_person_syndrome', num: '22d', title: 'The "Good Person" Syndrome & Boundaries', module: 'Module 3: Mindset' },
        { id: '95_codependency_pppd', num: '22e', title: 'Codependency and PPPD', module: 'Module 3: Mindset' },
        { id: '97_forgiveness_resentment', num: '22f', title: 'Chronic Resentment and Forgiveness', module: 'Module 3: Mindset' },
        { id: '76_daily_protocol', num: '22g', title: 'Your Day from Wake-Up to Sleep: The Complete Protocol', module: 'Module 4: Recovery' },
        { id: '77_recovery_roadmap', num: '22h', title: 'Recovery Roadmap: What to Expect Each Month', module: 'Module 4: Recovery' },
        { id: '20_setback_anatomy', num: '23', title: 'Anatomy of a Setback', module: 'Module 4: Recovery' },
        { id: '21_storm_strategy', num: '24', title: 'The "Storm" Protocol', module: 'Module 4: Recovery' },
        { id: '22_new_identity', num: '25', title: 'The New Identity', module: 'Module 4: Recovery' },
        { id: '62_recovery_plateau', num: '25b', title: 'Breaking the Recovery Plateau', module: 'Module 4: Recovery' },
        { id: '98_sexuality_pppd', num: '25c', title: 'Sex and Intimacy with PPPD', module: 'Module 4: Recovery' },
        { id: '99_return_to_work', num: '25d', title: 'Returning to Work', module: 'Module 4: Recovery' },
        { id: '23_farewell', num: '26', title: 'Stepping Out Into the World', module: 'Module 4: Recovery' },
        { id: '29_loved_ones', num: '27', title: 'Loved Ones & PPPD', module: 'Module 4: Recovery' },
        { id: '24_case_studies', num: '28', title: 'Recovery Case Studies', module: 'Case Studies' },
        { id: '25_appendix', num: '29', title: 'Appendices & Scales', module: 'Appendices' }
    ];

    const CHAPTER_FILES = isEn ? CHAPTER_FILES_EN : CHAPTER_FILES_RU;

    // Pre-group chapters by module so divider pages can show their clean chapter index
    const availableChapters = CHAPTER_FILES.filter(ch => {
        const fp = path.join(CHAPTERS_DIR, `${ch.id}.md`);
        if (!fs.existsSync(fp)) {
            console.warn(`⚠️  Chapter file missing: ${fp}`);
            return false;
        }
        return true;
    });

    const moduleGroups = [];
    availableChapters.forEach((ch, idx) => {
        const seqNum = String(idx + 1).padStart(2, '0');
        const entry = { ...ch, seqNum };
        let grp = moduleGroups.length ? moduleGroups[moduleGroups.length - 1] : null;
        if (!grp || grp.name !== ch.module) {
            grp = { name: ch.module, chapters: [] };
            moduleGroups.push(grp);
        }
        grp.chapters.push(entry);
    });

    function parseModuleHeading(modName) {
        const colonIdx = modName.indexOf(':');
        if (colonIdx !== -1) {
            return {
                eyebrow: modName.slice(0, colonIdx).trim(),
                title: modName.slice(colonIdx + 1).trim()
            };
        }
        if (isEn) {
            if (modName === 'Introduction') return { eyebrow: 'START HERE', title: 'Introduction' };
            if (modName === 'Case Studies') return { eyebrow: 'REAL RECOVERY', title: 'Recovery Case Studies' };
            if (modName === 'Appendices') return { eyebrow: 'REFERENCE', title: 'Appendices & Scales' };
            return { eyebrow: 'SECTION', title: modName };
        } else {
            if (modName === 'Вводная часть') return { eyebrow: 'НАЧАЛО', title: 'Вводная часть' };
            if (modName === 'Кейсы') return { eyebrow: 'РЕАЛЬНЫЕ ИСТОРИИ', title: 'Истории выздоровления' };
            if (modName === 'Приложения') return { eyebrow: 'МАТЕРИАЛЫ', title: 'Приложения и шкалы' };
            return { eyebrow: 'РАЗДЕЛ', title: modName };
        }
    }

    let tocListHTML = '';
    let chaptersHTML = '';
    const chapterCounter = availableChapters.length;

    moduleGroups.forEach((grp) => {
        const { eyebrow, title } = parseModuleHeading(grp.name);
        const modRowsToc = grp.chapters.map(ch =>
            `<div class="toc-item-row"><span class="toc-num">${ch.seqNum}</span><span class="toc-title">${ch.title}</span></div>`
        ).join('\n');

        tocListHTML += `
            <div class="toc-module-block">
                <div class="toc-module-heading">${grp.name}</div>
                ${modRowsToc}
            </div>
        `;

        const dividerListHtml = grp.chapters.length > 1
            ? `<div class="divider-list">${grp.chapters.map(ch =>
                `<div class="divider-list-item"><span class="divider-list-num">${ch.seqNum}</span><span>${ch.title}</span></div>`
            ).join('')}</div>`
            : '';

        chaptersHTML += `
            <section class="module-divider-page">
                <div class="divider-inner">
                    <div class="divider-rule"></div>
                    <div class="divider-eyebrow">${eyebrow}</div>
                    <h2 class="divider-title">${title}</h2>
                    ${dividerListHtml}
                </div>
            </section>
        `;

        grp.chapters.forEach((ch) => {
            const filePath = path.join(CHAPTERS_DIR, `${ch.id}.md`);
            let rawMd = fs.readFileSync(filePath, 'utf8');
            rawMd = rawMd.replace(/МАТЕРИАЛЫ К КУРСУ[\s\S]*?(?=\n#|\n##|$)/gi, '');
            const parsedHTML = marked.parse(rawMd);

            chaptersHTML += `
                <article class="pdf-chapter">
                    <div class="chapter-kicker">${grp.name} &nbsp;·&nbsp; ${isEn ? 'Chapter' : 'Глава'} ${ch.seqNum}</div>
                    ${parsedHTML}
                </article>
            `;
        });
    });

    const docTitle = isEn
        ? 'Point of Support — Comprehensive Guide for Overcoming PPPD'
        : 'Точка Опоры — Полное руководство по выходу из ПППГ';

    const badgeText = isEn ? 'PRACTICAL CLINICAL MANUAL' : 'ПРАКТИЧЕСКОЕ РУКОВОДСТВО';
    const mainTitle = isEn ? 'Point of Support' : 'Точка Опоры';
    const subTitle = isEn
        ? 'A step-by-step neuro-vestibular system for overcoming PPPD (Persistent Postural-Perceptual Dizziness), chronic unsteadiness, and health anxiety.'
        : 'Пошаговая доказательная система выхода из ПППГ (персистирующего постурально-перцептивного головокружения), хронической шаткости и тревоги.';
    const authorLabel = isEn ? 'Author' : 'Автор';
    const authorName = isEn ? 'Maxim' : 'Максим';
    const ruChWord = (chapterCounter % 10 === 1 && chapterCounter % 100 !== 11)
        ? 'глава'
        : ((chapterCounter % 10 >= 2 && chapterCounter % 10 <= 4 && (chapterCounter % 100 < 12 || chapterCounter % 100 > 14)) ? 'главы' : 'глав');
    const tocTitle = isEn ? 'Table of Contents' : 'Оглавление';
    const runningBrand = isEn ? 'Point of Support · pppd.tech/en' : 'Точка Опоры · pppd.tech';

    const fullBookHTML = `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'ru'}">
<head>
    <meta charset="UTF-8">
    <title>${docTitle}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap">
    <style>
        @page {
            size: A4;
            margin: 22mm 20mm 22mm 20mm;
            @bottom-left {
                content: "${runningBrand}";
                font-family: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                font-size: 8pt;
                font-weight: 500;
                color: #7C8D86;
            }
            @bottom-right {
                content: counter(page);
                font-family: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                font-size: 8.5pt;
                font-weight: 600;
                color: #4E5E57;
            }
        }

        @page cover {
            margin: 0;
            @bottom-left { content: none; }
            @bottom-right { content: none; }
        }

        @page divider {
            margin: 22mm 20mm 22mm 20mm;
            @bottom-left { content: none; }
            @bottom-right { content: none; }
        }

        * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }

        body {
            font-family: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            font-size: 11pt;
            line-height: 1.66;
            color: #141C19;
            background: #FFFFFF;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
        }

        /* ── Full-Bleed Architectural Nordic Fjord Cover ── */
        .cover-page {
            page: cover;
            width: 210mm;
            height: 297mm;
            background: #0E1318;
            color: #ECF1F5;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 24mm 22mm 22mm 22mm;
            page-break-after: always;
            position: relative;
            overflow: hidden;
        }

        .cover-page::before {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 3.5px;
            background: #7EB8A6;
        }

        .cover-top-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-bottom: 14px;
            border-bottom: 1px solid rgba(236, 241, 245, 0.10);
            font-size: 8.2pt;
            font-weight: 600;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }

        .cover-kicker {
            color: #7EB8A6;
        }

        .cover-domain {
            color: #6E8090;
        }

        .cover-hero {
            margin: auto 0;
            padding: 8mm 0;
        }

        .cover-emblem {
            width: 112px;
            height: 98px;
            margin-bottom: 26px;
            display: block;
        }

        .cover-title {
            font-size: 42pt;
            font-weight: 700;
            color: #ECF1F5;
            line-height: 1.08;
            letter-spacing: -0.035em;
            margin: 0 0 18px 0;
        }

        .cover-subtitle {
            font-size: 13.5pt;
            font-weight: 400;
            color: #C4D0DB;
            max-width: 148mm;
            line-height: 1.58;
            margin: 0 0 34px 0;
        }

        .cover-stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            border-top: 1px solid rgba(236, 241, 245, 0.11);
            border-bottom: 1px solid rgba(236, 241, 245, 0.11);
            padding: 16px 0;
            max-width: 148mm;
        }

        .cover-stat {
            padding: 0 16px;
            border-right: 1px solid rgba(236, 241, 245, 0.11);
        }

        .cover-stat:first-child {
            padding-left: 0;
        }

        .cover-stat:last-child {
            border-right: none;
            padding-right: 0;
        }

        .cover-stat-num {
            font-size: 18pt;
            font-weight: 700;
            color: #ECF1F5;
            letter-spacing: -0.025em;
            line-height: 1.15;
            margin-bottom: 3px;
            font-variant-numeric: tabular-nums;
        }

        .cover-stat-lbl {
            font-size: 8.5pt;
            color: #9EADB9;
            font-weight: 500;
        }

        .cover-footer {
            padding-top: 16px;
            border-top: 1px solid rgba(236, 241, 245, 0.10);
        }

        .cover-author-row {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            margin-bottom: 14px;
        }

        .cover-author {
            font-size: 11.5pt;
            font-weight: 600;
            color: #ECF1F5;
        }

        .cover-author span {
            color: #9EADB9;
            font-weight: 400;
            margin-right: 6px;
        }

        .cover-edition {
            font-size: 8.5pt;
            color: #7EB8A6;
            font-weight: 600;
            letter-spacing: 0.04em;
        }

        .cover-disclaimer {
            font-size: 8pt;
            color: #6E8090;
            line-height: 1.5;
            border-left: 2px solid rgba(126, 184, 166, 0.35);
            padding-left: 11px;
        }

        /* ── Editorial Table of Contents ── */
        .toc-page {
            page-break-after: always;
        }

        .toc-eyebrow {
            font-size: 8pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.14em;
            color: #1E6355;
            margin-bottom: 6px;
        }

        .toc-heading {
            font-size: 22pt;
            font-weight: 700;
            letter-spacing: -0.03em;
            color: #141C19;
            border-bottom: 1px solid #DCE5DF;
            padding-bottom: 12px;
            margin: 0 0 20px 0;
        }

        .toc-module-block {
            margin-bottom: 16px;
            break-inside: avoid;
        }

        .toc-module-heading {
            font-size: 8.5pt;
            font-weight: 700;
            color: #1E6355;
            margin: 0 0 6px 0;
            text-transform: uppercase;
            letter-spacing: 0.11em;
            padding-bottom: 4px;
            border-bottom: 1px solid #E1EAE4;
        }

        .toc-item-row {
            display: flex;
            align-items: baseline;
            gap: 10px;
            padding: 3.5px 0;
            font-size: 9.6pt;
            line-height: 1.4;
            border-bottom: 1px solid #F1F5F2;
        }

        .toc-item-row:last-child {
            border-bottom: none;
        }

        .toc-num {
            flex-shrink: 0;
            width: 22px;
            font-size: 8.5pt;
            font-weight: 600;
            color: #7C8D86;
            font-variant-numeric: tabular-nums;
        }

        .toc-title {
            color: #141C19;
            font-weight: 500;
            flex: 1;
        }

        /* ── Architectural Module Divider Pages ── */
        .module-divider-page {
            page: divider;
            min-height: 245mm;
            display: flex;
            flex-direction: column;
            justify-content: center;
            page-break-before: always;
            page-break-after: always;
        }

        .divider-inner {
            max-width: 145mm;
        }

        .divider-rule {
            width: 40px;
            height: 2.5px;
            background: #1E6355;
            margin-bottom: 18px;
        }

        .divider-eyebrow {
            font-size: 9pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.16em;
            color: #1E6355;
            margin-bottom: 10px;
        }

        .divider-title {
            font-size: 32pt;
            font-weight: 700;
            letter-spacing: -0.032em;
            color: #141C19;
            line-height: 1.12;
            margin: 0 0 28px 0;
        }

        .divider-list {
            border-top: 1px solid #DCE5DF;
            padding-top: 14px;
            display: flex;
            flex-direction: column;
            gap: 6px;
        }

        .divider-list-item {
            display: flex;
            align-items: baseline;
            gap: 10px;
            font-size: 9.5pt;
            color: #4E5E57;
            line-height: 1.4;
        }

        .divider-list-num {
            flex-shrink: 0;
            width: 22px;
            font-size: 8.5pt;
            font-weight: 600;
            color: #1E6355;
            font-variant-numeric: tabular-nums;
        }

        /* ── Clean Editorial Chapter Pages ── */
        .pdf-chapter {
            page-break-before: always;
        }

        .chapter-kicker {
            font-size: 8pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.12em;
            color: #1E6355;
            margin-bottom: 8px;
            font-variant-numeric: tabular-nums;
        }

        .pdf-chapter h1 {
            font-size: 20pt;
            font-weight: 700;
            letter-spacing: -0.028em;
            color: #141C19;
            line-height: 1.2;
            border-bottom: 1px solid #E1EAE4;
            padding-bottom: 12px;
            margin: 0 0 18px 0;
            break-after: avoid;
        }

        .pdf-chapter h1 + p {
            font-size: 11.4pt;
            color: #36453F;
            line-height: 1.64;
            margin-bottom: 16px;
        }

        .pdf-chapter h1 + p em {
            font-style: normal;
            color: #36453F;
        }

        .pdf-chapter h2 {
            font-size: 14.5pt;
            font-weight: 700;
            letter-spacing: -0.02em;
            color: #141C19;
            margin: 24px 0 10px 0;
            line-height: 1.3;
            break-after: avoid;
        }

        .pdf-chapter h3 {
            font-size: 11.6pt;
            font-weight: 700;
            letter-spacing: -0.012em;
            color: #1E6355;
            margin: 18px 0 7px 0;
            line-height: 1.35;
            break-after: avoid;
        }

        .pdf-chapter p {
            margin: 0 0 12px 0;
            text-align: left;
            orphans: 3;
            widows: 3;
        }

        .pdf-chapter a {
            color: #1E6355;
            text-decoration: underline;
            text-decoration-color: rgba(30, 99, 85, 0.35);
            text-underline-offset: 2px;
        }

        .pdf-chapter ul,
        .pdf-chapter ol {
            margin: 0 0 14px 0;
            padding-left: 20px;
        }

        .pdf-chapter li {
            margin-bottom: 5px;
            line-height: 1.6;
        }

        .pdf-chapter li::marker {
            color: #1E6355;
            font-weight: 600;
        }

        .pdf-chapter blockquote {
            margin: 16px 0;
            padding: 12px 16px;
            background: #F4F8F6;
            border-left: 2.5px solid #1E6355;
            border-radius: 0 6px 6px 0;
            color: #24332E;
            font-style: normal;
            font-size: 9.8pt;
            line-height: 1.6;
            break-inside: avoid;
        }

        .pdf-chapter blockquote p:last-child {
            margin-bottom: 0;
        }

        .pdf-chapter pre {
            background: #F5F8F6;
            border: 1px solid #E1EAE4;
            border-radius: 8px;
            padding: 12px 14px;
            margin: 14px 0;
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 8.5pt;
            line-height: 1.48;
            color: #141C19;
            white-space: pre-wrap;
            word-break: break-word;
            break-inside: avoid;
        }

        .pdf-chapter code {
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 9pt;
            background: #EEF3F0;
            color: #141C19;
            padding: 1px 5px;
            border-radius: 4px;
        }

        .pdf-chapter pre code {
            background: transparent;
            padding: 0;
            font-size: inherit;
        }

        .pdf-chapter table {
            width: 100%;
            border-collapse: collapse;
            margin: 16px 0;
            font-size: 9.2pt;
            line-height: 1.48;
            font-variant-numeric: tabular-nums;
        }

        .pdf-chapter thead {
            display: table-header-group;
        }

        .pdf-chapter tr {
            break-inside: avoid;
        }

        .pdf-chapter th {
            background: #EEF3F0;
            color: #141C19;
            font-weight: 700;
            font-size: 8.5pt;
            padding: 8px 10px;
            text-align: left;
            border-top: 1px solid #C9D7CE;
            border-bottom: 1px solid #C9D7CE;
        }

        .pdf-chapter td {
            padding: 7.5px 10px;
            text-align: left;
            color: #141C19;
            border-bottom: 1px solid #E1EAE4;
            vertical-align: top;
        }

        .pdf-chapter hr {
            border: 0;
            height: 1px;
            background: #E1EAE4;
            margin: 22px 0;
        }

        .pdf-chapter em {
            color: #36453F;
        }

        .pdf-chapter strong {
            color: #141C19;
            font-weight: 700;
        }
    </style>
</head>
<body>
    <!-- Cover -->
    <section class="cover-page">
        <div class="cover-top-bar">
            <span class="cover-kicker">${badgeText}</span>
            <span class="cover-domain">${isEn ? 'PPPD.TECH / EN' : 'PPPD.TECH'}</span>
        </div>

        <div class="cover-hero">
            <svg class="cover-emblem" viewBox="0 0 140 122" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                    <radialGradient id="covSphere" cx="38%" cy="28%" r="68%">
                        <stop offset="0%" stop-color="#FFFFFF"/>
                        <stop offset="68%" stop-color="#E4ECEF"/>
                        <stop offset="100%" stop-color="#AEBFC9"/>
                    </radialGradient>
                    <linearGradient id="covBeam" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stop-color="#879AA8"/>
                        <stop offset="50%" stop-color="#E1E8EE"/>
                        <stop offset="100%" stop-color="#879AA8"/>
                    </linearGradient>
                    <linearGradient id="covTri" x1="0" y1="0" x2="0.15" y2="1">
                        <stop offset="0%" stop-color="#90C7B5"/>
                        <stop offset="100%" stop-color="#65A18E"/>
                    </linearGradient>
                </defs>
                <!-- Balanced Porcelain Sphere -->
                <circle cx="70" cy="31" r="26" fill="url(#covSphere)"/>
                <!-- Brushed Silver-Mist Balance Beam -->
                <rect x="8" y="60" width="124" height="6.5" rx="3.25" fill="url(#covBeam)"/>
                <!-- Satin Sage Fulcrum Triangle -->
                <path d="M70 69 L41 118 A2.5 2.5 0 0 0 43.2 121.5 L96.8 121.5 A2.5 2.5 0 0 0 99 118 Z" fill="url(#covTri)"/>
            </svg>
            <h1 class="cover-title">${mainTitle}</h1>
            <p class="cover-subtitle">${subTitle}</p>

            <div class="cover-stats">
                <div class="cover-stat">
                    <div class="cover-stat-num">${chapterCounter}</div>
                    <div class="cover-stat-lbl">${isEn ? 'book chapters' : `${ruChWord} книги`}</div>
                </div>
                <div class="cover-stat">
                    <div class="cover-stat-num">5</div>
                    <div class="cover-stat-lbl">${isEn ? 'recovery modules' : 'модулей системы'}</div>
                </div>
                <div class="cover-stat">
                    <div class="cover-stat-num">2027</div>
                    <div class="cover-stat-lbl">${isEn ? 'updated edition' : 'актуальная редакция'}</div>
                </div>
            </div>
        </div>

        <div class="cover-footer">
            <div class="cover-author-row">
                <div class="cover-author"><span>${authorLabel}:</span>${authorName}</div>
                <div class="cover-edition">${isEn ? 'VRT · CBT · MCT · Exposure' : 'VRT · КПТ · МКТ · Экспозиция'}</div>
            </div>
            <div class="cover-disclaimer">
                ${isEn
                    ? 'Disclaimer: Informational self-help edition based on personal lived experience — not a medical recommendation or clinical diagnosis. The product is not a medicine or medical service. Consultation with a doctor is necessary before use.'
                    : 'Отказ от ответственности: информационно-ознакомительное издание на основе личного опыта автора — не является медицинской рекомендацией или диагнозом. Продукт не является лекарственным средством или медицинской услугой. Перед применением необходима консультация с врачом.'}
            </div>
        </div>
    </section>

    <!-- TOC -->
    <section class="toc-page">
        <div class="toc-eyebrow">${mainTitle}</div>
        <h2 class="toc-heading">${tocTitle}</h2>
        ${tocListHTML}
    </section>

    <!-- Content -->
    ${chaptersHTML}
</body>
</html>`;

    fs.writeFileSync(OUTPUT_HTML, fullBookHTML, 'utf8');
    console.log(`✅ Compiled full book HTML [${langLabel}]: ${OUTPUT_HTML}`);

    // Convert HTML to PDF using MS Edge Headless (with font load budget)
    const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
    if (!fs.existsSync(edgePath)) {
        throw new Error(`Edge executable not found at ${edgePath}`);
    }

    console.log(`⏳ Rendering PDF via MS Edge [${langLabel}]...`);
    const cmd = `"${edgePath}" --headless=new --disable-gpu --run-all-compositor-stages-before-draw --virtual-time-budget=5000 --no-pdf-header-footer --print-to-pdf="${OUTPUT_PDF}" "file:///${OUTPUT_HTML.replace(/\\/g, '/')}"`;
    execSync(cmd);

    const pdfStats = fs.statSync(OUTPUT_PDF);
    console.log(`🎉 Full Book PDF successfully created [${langLabel}]!`);
    console.log(`   Path: ${OUTPUT_PDF}`);
    console.log(`   Size: ${(pdfStats.size / (1024 * 1024)).toFixed(2)} MB (${pdfStats.size} bytes)`);

    if (fs.existsSync(OUTPUT_HTML)) {
        fs.unlinkSync(OUTPUT_HTML);
    }
}

async function main() {
    await buildPDFForLang('ru');
    await buildPDFForLang('en');
    console.log('\n🌟 Both RU and EN PDF editions compiled successfully!');
}

if (require.main === module) {
    main().catch(err => {
        console.error('❌ Error building PDF:', err);
        process.exit(1);
    });
}

module.exports = { buildPDFForLang, main };
