const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

let minifiedCss = '';

async function main() {
    const { marked } = await import('marked');

    const SITE_URL = 'https://pppd.tech';
    const DOCS_DIR = path.join(__dirname, 'docs');
    const SRC_RU_DIR = path.join(__dirname, 'chapters_src');
    const SRC_EN_DIR = path.join(__dirname, 'chapters_en');

    // Generate complete book PDFs for both RU and EN
    try {
        console.log('Generating complete book PDFs (RU + EN)...');
        execSync('node build_full_pdf.js', { stdio: 'inherit' });
    } catch (e) {
        console.error('Failed to generate PDFs:', e.message);
    }

    // Run encryption pipeline for both languages
    try {
        console.log('Running encryption pipeline...');
        execSync('node encrypt.js', { stdio: 'inherit' });
    } catch (e) {
        console.error('Failed to run encryption:', e.message);
    }

    // Keep PDFs only in DOCS_DIR root (avoid 24 MB duplicate copies across subdirectories)
    ['chapters', 'en', path.join('en', 'chapters')].forEach(sub => {
        ['r_015744dc3f28b49e.pdf', 'e_8b3a9c72d1f40e56.pdf'].forEach(pdfName => {
            const dup = path.join(DOCS_DIR, sub, pdfName);
            if (fs.existsSync(dup)) fs.unlinkSync(dup);
        });
    });

    const pdfVersion = Date.now();

    // Load Audiobook manifests (if built) so free chapters display exact MM:SS audio duration with zero CLS
    const FREE_AUDIOBOOK_SET_RU = new Set([
        '00_introduction', '41_psychosomatics', '01_what_is_pppg', '02_medical_checkup',
        '03_baseline_tests', '57_secondary_gains', '61_fear_of_death_insanity',
        '04_muscle_armor', '05_relaxation', '06_vestibular', '06b_biofeedback',
        '07_neurophysiology_basics', '08_visual_dependence', '26_sleep',
        '49_pppg_lying_down_rocking', '44_attention_training', '47_meditation',
        '88_quick_anxiety_relief', '24_case_studies'
    ]);
    const FREE_AUDIOBOOK_SET_EN = new Set([
        '00_introduction', '41_psychosomatics', '01_what_is_pppg', '02_medical_checkup',
        '03_baseline_tests', '57_secondary_gains', '61_fear_of_death_insanity',
        '04_muscle_armor', '05_relaxation', '06_vestibular', '06b_biofeedback',
        '07_neurophysiology_basics', '08_visual_dependence', '26_sleep',
        '49_pppg_lying_down_rocking', '44_attention_training', '47_meditation',
        '88_quick_anxiety_relief', '24_case_studies'
    ]);
    function getFreeAudioSet(isEnPage) { return isEnPage ? FREE_AUDIOBOOK_SET_EN : FREE_AUDIOBOOK_SET_RU; }
    const audioDurMap = { ru: {}, en: {} };
    const audioSecMap = { ru: {}, en: {} };
    ['ru', 'en'].forEach(lg => {
        [
            path.join(__dirname, 'audiobook', lg, `audiobook_manifest_${lg}.json`),
            path.join(__dirname, 'audiobook', `${lg}_paid`, `audiobook_paid_manifest_${lg}.json`)
        ].forEach(mp => {
            if (fs.existsSync(mp)) {
                try {
                    const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
                    (m.chapters || []).forEach(c => {
                        audioDurMap[lg][c.id] = c.dur_mmss;
                        if (typeof c.dur_s === 'number') audioSecMap[lg][c.id] = c.dur_s;
                    });
                } catch (_) {}
            }
        });
    });
    function sumDurSecs(lg, ids) {
        return ids.reduce((acc, id) => acc + (audioSecMap[lg][id] || 0), 0);
    }
    function fmtHoursMins(sec, isEnPage) {
        const totalMin = Math.floor(sec / 60);
        const h = Math.floor(totalMin / 60);
        const m = totalMin % 60;
        return isEnPage ? `${h}h ${m}m` : `${h} ч ${m} мин`;
    }
    function fmtHoursMinsLong(sec, isEnPage) {
        const totalMin = Math.floor(sec / 60);
        const h = Math.floor(totalMin / 60);
        const m = totalMin % 60;
        if (isEnPage) return `${h} hours ${m} minutes`;
        const hWord = (h % 10 === 1 && h % 100 !== 11) ? 'час' : ((h % 10 >= 2 && h % 10 <= 4 && (h % 100 < 12 || h % 100 > 14)) ? 'часа' : 'часов');
        const mWord = (m % 10 === 1 && m % 100 !== 11) ? 'минута' : ((m % 10 >= 2 && m % 10 <= 4 && (m % 100 < 12 || m % 100 > 14)) ? 'минуты' : 'минут');
        return `${h} ${hWord} ${m} ${mWord}`;
    }
    function ruGlav(n) {
        const m10 = n % 10, m100 = n % 100;
        if (m10 === 1 && m100 !== 11) return 'глава';
        if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'главы';
        return 'глав';
    }
    function fmtHoursDec(sec) {
        return (sec / 3600).toFixed(1);
    }
    function mmssToIsoDur(mmss) {
        const parts = String(mmss || '').split(':').map(x => parseInt(x, 10));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) return `PT${parts[0]}M${parts[1]}S`;
        return null;
    }
    const ENC_M4B_RU = 'QY15FfedwfRtGCCg.NDa6uBBtqJizaoNlmvaxrHSwEPey1b5+Vzh85ddTudWjYfoyAYEXm9UH+BVxXA98QRRJQxRVYAjGp1GUgZilYrwu1/s64rnBRrYrFkxEiWeIYXvm/2H9cveNsSFKktDQsoJewUWffowSoQ==';
    const ENC_M4B_EN = 'X8FGBLAoy8fo8aih.nPXBl8/11PTrdjHbGn9T4MGWcvB0iA4V52GOBzUyQkU//EpadlBan3DfEGOL7tEuryOmHPfbJqZvWTc46CfGwWatDGJkdctZ0gZzxK0xSAPB6thPNiPKbSCVKafmM2e1thDvQ0qPPD2+lVN/TLE=';

    function injectAudiobookPlayerHTML(html, chapter, isEnPage) {
        const freeSet = getFreeAudioSet(isEnPage);
        if (!freeSet.has(chapter.id)) return html;
        const lg = isEnPage ? 'en' : 'ru';
        const audioRel = isEnPage ? `https://audio-en.pppd.tech/en-free/${chapter.id}.mp3?v=7` : `https://audio-ru.pppd.tech/ru-free/${chapter.id}.mp3?v=7`;
        const mmss = audioDurMap[lg][chapter.id] || '--:--';
        const freeCount = freeSet.size;
        const playerCard = `
            <div class="ab-player" data-chapter-id="${chapter.id}" data-audio-src="${audioRel}" data-duration-mmss="${mmss}" data-chapter-title="${String(chapter.title).replace(/"/g, '&quot;')}">
                <button type="button" class="ab-play-btn" aria-label="${isEnPage ? 'Play chapter audio' : 'Слушать главу'}">
                    <svg class="ab-icon-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                    <svg class="ab-icon-pause" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                </button>
                <div class="ab-main">
                    <div class="ab-top-row">
                        <span class="ab-label">
                            <span class="ab-label-badge">${isEnPage ? 'Audiobook' : 'Аудиокнига'}</span>
                            <span>${isEnPage ? 'Listen to this chapter' : 'Слушать эту главу'}</span>
                            <a href="audiobook.html" class="ab-all-link">${isEnPage ? `All ${freeCount} chapters →` : `Все ${freeCount} глав →`}</a>
                        </span>
                        <span class="ab-time">00:00 / ${mmss}</span>
                    </div>
                    <input type="range" class="ab-seek" min="0" max="1000" value="0" aria-label="${isEnPage ? 'Seek audio' : 'Перемотка'}">
                </div>
                <div class="ab-controls">
                    <button type="button" class="ab-ctrl-btn ab-back15" title="-15s">-15${isEnPage ? 's' : 'с'}</button>
                    <button type="button" class="ab-ctrl-btn ab-fwd15" title="+15s">+15${isEnPage ? 's' : 'с'}</button>
                    <button type="button" class="ab-ctrl-btn ab-speed" title="${isEnPage ? 'Playback speed' : 'Скорость'}">1×</button>
                </div>
            </div>`;
        const epigraphRe = /(<h1[^>]*>[\s\S]*?<\/h1>\s*<p><em>[\s\S]*?<\/em><\/p>)/i;
        if (epigraphRe.test(html)) {
            return html.replace(epigraphRe, `$1\n${playerCard}`);
        }
        return html.replace(/(<h1[^>]*>[\s\S]*?<\/h1>)/i, `$1\n${playerCard}`);
    }

    const TOC_HEADPHONE_SVG = `<svg class="toc-ic-hp" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`;
    const TOC_PAUSE_SVG = `<svg class="toc-ic-ps" width="11" height="11" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
    const TOC_LOCK_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

    function renderTocItemHTML(ch, chUrl, isActive, isEnToc) {
        const lg = isEnToc ? 'en' : 'ru';
        const isPaid = !!ch.paid;
        const isPaidAudio = isPaid && !!audioDurMap[lg][ch.id];
        const hasAudio = getFreeAudioSet(isEnToc).has(ch.id) || isPaidAudio;
        const dur = audioDurMap[lg][ch.id] || '';
        const cleanTitle = String(ch.title || '').replace(/"/g, '&quot;');
        const tip = isEnToc
            ? `Play chapter audio${dur ? ' (' + dur + ')' : ''}`
            : `Включить озвучку главы${dur ? ' (' + dur + ')' : ''}`;
        const lockTip = isEnToc ? 'Full access chapter (unlock with key)' : 'Закрытая глава (доступ по ключу)';
        const lockIcon = isPaid
            ? `<span class="toc-lock-ic" aria-hidden="true" title="${lockTip}">${TOC_LOCK_SVG}</span>`
            : '';
        const btn = hasAudio
            ? `<span role="button" tabindex="0" class="toc-audio-btn" data-audio-ch="${ch.id}" data-audio-title="${cleanTitle}" data-audio-dur="${dur}"${isPaidAudio ? ' data-paid-audio="1"' : ''} title="${tip}" aria-label="${tip}">${TOC_HEADPHONE_SVG}${TOC_PAUSE_SVG}</span>`
            : '';
        return `<a class="toc-item${isActive ? ' active' : ''}${isPaid ? ' toc-item-locked' : ''}" href="${chUrl}"><span class="toc-item-title">${ch.title}</span>${lockIcon}${btn}</a>`;
    }

    function buildArticlesHubHTML(isEnPage, chaptersList) {
        const seoArticles = chaptersList.filter(c => c.hidden && c.id !== 'audiobook' && c.id !== 'articles' && c.id !== '52_dhi_hads_niigata_tests');
        const cards = seoArticles.map(art => `
            <a href="${art.id}.html" class="art-hub-card" data-search="${escAttr((art.title + ' ' + (art.description || '') + ' ' + (art.keywords || '')).toLowerCase())}">
                <div class="art-hub-title">${art.title}</div>
                <div class="art-hub-desc">${art.description || ''}</div>
                <span class="art-hub-more">${isEnPage ? 'Read article →' : 'Читать статью →'}</span>
            </a>`).join('\n');
        return `
            <h1>${isEnPage ? 'PPPD & Psychosomatics Articles' : 'Статьи о ПППГ и психосоматике'}</h1>
            <p><em>${isEnPage
                ? `${seoArticles.length} free clinical guides covering dizziness symptoms, psychosomatics, diagnostics, and recovery questions — curated separately from the core book chapters.`
                : `${seoArticles.length} ${(seoArticles.length % 10 === 1 && seoArticles.length % 100 !== 11) ? 'бесплатный разбор' : ((seoArticles.length % 10 >= 2 && seoArticles.length % 10 <= 4 && (seoArticles.length % 100 < 12 || seoArticles.length % 100 > 14)) ? 'бесплатных разбора' : 'бесплатных разборов')} по симптомам, психосоматике, диагностике и частым вопросам о ПППГ — отдельно от основного оглавления книги.`}</em></p>
            <div style="margin:18px 0 22px;">
                <input type="search" id="art-hub-filter" placeholder="${isEnPage ? 'Filter articles by symptom or topic...' : 'Поиск по статьям (симптом, тема)...'}" style="width:100%;padding:11px 14px;border-radius:8px;border:1px solid var(--border);background:var(--bg-card);color:var(--text-primary);font-size:0.95rem;outline:none;">
            </div>
            <div class="art-hub-grid" id="art-hub-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px;margin-bottom:28px;">
                ${cards}
            </div>
            <style>
                .art-hub-card { display:flex; flex-direction:column; gap:8px; padding:16px 18px; border-radius:10px; border:1px solid var(--border); background:var(--bg-card); text-decoration:none !important; transition:border-color 0.2s, transform 0.2s; }
                .art-hub-card:hover { border-color:var(--accent); transform:translateY(-2px); }
                .art-hub-title { font-weight:600; font-size:1rem; color:var(--text-primary); line-height:1.35; }
                .art-hub-desc { font-size:0.86rem; color:var(--text-secondary); line-height:1.5; flex:1; }
                .art-hub-more { font-size:0.84rem; color:var(--accent); font-weight:500; }
            </style>
            <script>
            (function(){
                var inp = document.getElementById('art-hub-filter');
                if (!inp) return;
                var cards = Array.prototype.slice.call(document.querySelectorAll('.art-hub-card'));
                inp.addEventListener('input', function() {
                    var q = (inp.value || '').trim().toLowerCase();
                    cards.forEach(function(c) {
                        c.style.display = (!q || (c.dataset.search || '').indexOf(q) !== -1) ? '' : 'none';
                    });
                });
            })();
            <\/script>`;
    }

    function buildAudiobookStudioHTML(isEnPage, chaptersList) {
        const lg = isEnPage ? 'en' : 'ru';
        const freeSet = getFreeAudioSet(isEnPage);
        const freeList = chaptersList.filter(c => !c.hidden && freeSet.has(c.id));
        const paidList = chaptersList.filter(c => !c.hidden && c.paid && audioDurMap[lg][c.id]);
        const coverSrc = isEnPage ? '../../cover_en.png' : '../cover.png';
        const audioBase = isEnPage ? 'https://audio-en.pppd.tech/en-free/' : 'https://audio-ru.pppd.tech/ru-free/';
        const freeSec = sumDurSecs(lg, freeList.map(c => c.id));
        const paidSec = sumDurSecs(lg, paidList.map(c => c.id));
        const fullSec = freeSec + paidSec;
        const totalDurText = isEnPage ? `${freeList.length} chapters · ${fmtHoursMins(freeSec, true)}` : `${freeList.length} глав · ${fmtHoursMins(freeSec, false)}`;
        const firstCh = freeList[0] || { id: '00_introduction', title: isEnPage ? 'Introduction' : 'Вступление' };
        const firstDur = audioDurMap[lg][firstCh.id] || '10:38';

        let lastMod = '__INIT__';
        const tracksHTML = freeList.map((ch, idx) => {
            const dur = audioDurMap[lg][ch.id] || '--:--';
            const modLabel = ch.module || (isEnPage ? 'Introduction' : 'Вступление');
            let groupHeader = '';
            if (modLabel !== lastMod) {
                lastMod = modLabel;
                groupHeader = `<div class="ab-tracklist-group">${modLabel}</div>`;
            }
            const safeTitle = String(ch.title).replace(/"/g, '&quot;');
            return `${groupHeader}
                <div class="ab-track${idx === 0 ? ' is-selected' : ''}" role="button" tabindex="0" data-idx="${idx}" data-ch-id="${ch.id}" data-title="${safeTitle}" data-src="${audioBase}${ch.id}.mp3?v=7" data-dur="${dur}">
                    <span class="ab-track-idx">
                        <span class="ab-trk-num">•</span>
                        <svg class="ab-trk-play" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                        <svg class="ab-trk-pause" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>
                    </span>
                    <div class="ab-track-info">
                        <span class="ab-track-title">${ch.title}</span>
                        <span class="ab-track-sub" data-default-sub="${isEnPage ? 'Click to play' : 'Нажми, чтобы слушать'}">${isEnPage ? 'Click to play' : 'Нажми, чтобы слушать'}</span>
                    </div>
                    <div class="ab-track-right">
                        <span class="ab-track-dur">${dur}</span>
                        <a href="${ch.id}.html" class="ab-track-read" onclick="event.stopPropagation()" title="${isEnPage ? 'Read chapter text' : 'Открыть текст главы'}">${isEnPage ? 'Text →' : 'Текст →'}</a>
                    </div>
                </div>`;
        }).join('\n');

        let paidTracksHTML = '';
        if (paidList.length > 0) {
            let lastPaidMod = '__INIT__';
            const baseIdx = freeList.length;
            const fullCount = freeList.length + paidList.length;
            paidTracksHTML = `<div id="ab-unlock-bar" class="ab-howto-note" style="margin:18px 0 8px;flex-direction:column;align-items:stretch;gap:10px;border:1px solid var(--border);background:var(--bg-card);padding:14px 16px;border-radius:10px;">
                <div style="display:flex;align-items:center;gap:8px;font-weight:600;color:var(--text-primary);">
                    <span>🔒</span>
                    <span>${isEnPage
                        ? `Modules 2–4 (+${fmtHoursMins(paidSec, true)}) & full M4B audiobook (${fmtHoursMins(fullSec, true)}) unlock with your access key:`
                        : `Модули 2–4 (+${fmtHoursMins(paidSec, false)}) и полная аудиокнига M4B (${fmtHoursMins(fullSec, false)}) открываются ключом доступа:`}</span>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <input type="text" id="ab-unlock-input" class="paywall-input-compact" placeholder="${isEnPage ? 'Enter access key...' : 'Ввести ключ доступа...'}" style="flex:1;min-width:180px;">
                    <button type="button" id="ab-unlock-btn" class="paywall-btn-compact">${isEnPage ? `Unlock All ${fullCount} Chapters →` : `Открыть всю книгу (${fullCount} ${ruGlav(fullCount)}) →`}</button>
                </div>
                <div id="ab-unlock-err" style="display:none;color:#ff6b6b;font-size:0.82rem;"></div>
            </div>
            <div id="ab-paid-tracks" style="display:none;">` + paidList.map((ch, pIdx) => {
                const idx = baseIdx + pIdx;
                const dur = audioDurMap[lg][ch.id] || '--:--';
                const modLabel = ch.module || (isEnPage ? 'Full Access' : 'Полный доступ');
                let groupHeader = '';
                if (modLabel !== lastPaidMod) {
                    lastPaidMod = modLabel;
                    groupHeader = `<div class="ab-tracklist-group">${modLabel}</div>`;
                }
                const safeTitle = String(ch.title).replace(/"/g, '&quot;');
                return `${groupHeader}
                <div class="ab-track" role="button" tabindex="0" data-idx="${idx}" data-ch-id="${ch.id}" data-title="${safeTitle}" data-enc-src="https://${isEnPage ? 'audio-en' : 'audio-ru'}.pppd.tech/${lg}/${ch.id}.bin" data-paid="1" data-dur="${dur}">
                    <span class="ab-track-idx">
                        <span class="ab-trk-num">•</span>
                        <svg class="ab-trk-play" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                        <svg class="ab-trk-pause" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>
                    </span>
                    <div class="ab-track-info">
                        <span class="ab-track-title">${ch.title}</span>
                        <span class="ab-track-sub" data-default-sub="${isEnPage ? 'Click to play' : 'Нажми, чтобы слушать'}">${isEnPage ? 'Click to play' : 'Нажми, чтобы слушать'}</span>
                    </div>
                    <div class="ab-track-right">
                        <span class="ab-track-dur">${dur}</span>
                        <a href="${ch.id}.html" class="ab-track-read" onclick="event.stopPropagation()" title="${isEnPage ? 'Read chapter text' : 'Открыть текст главы'}">${isEnPage ? 'Text →' : 'Текст →'}</a>
                    </div>
                </div>`;
            }).join('\n') + `</div>`;
        }

        return `
            <h1>${isEnPage ? '“Point of Support” — Free Audiobook' : 'Аудиокнига «Точка Опоры»'}</h1>
            <p><em>${isEnPage
                ? `All ${freeList.length} free foundational chapters narrated in studio quality (${fmtHoursMinsLong(freeSec, true)}). Auto-advances across chapters and remembers where you left off.`
                : `Все ${freeList.length} бесплатных глав книги в студийной озвучке (${fmtHoursMinsLong(freeSec, false)}). Главы переключаются автоматически, позиция прослушивания запоминается.`}</em></p>

            <div class="ab-studio" id="ab-studio">
                <div class="ab-hero">
                    <img src="${coverSrc}" alt="${isEnPage ? 'Point of Support Audiobook Cover' : 'Обложка аудиокниги Точка Опоры'}" class="ab-hero-cover" width="96" height="136">
                    <div class="ab-hero-body">
                        <div class="ab-hero-badges">
                            <span class="ab-label-badge">${isEnPage ? 'Free Stream' : 'Бесплатно онлайн'}</span>
                            <span class="ab-hub-meta">${totalDurText}</span>
                        </div>
                        <h2 class="ab-hero-now-title" id="ab-st-title">${firstCh.title}</h2>
                        <div class="ab-hero-links">
                            <a id="ab-st-read" href="${firstCh.id}.html" class="ab-hero-link">📖 ${isEnPage ? 'Read chapter text →' : 'Читать текст этой главы →'}</a>
                            <a id="ab-st-dl" href="${audioBase}${firstCh.id}.mp3?v=7" download="${firstCh.id}.mp3" class="ab-hero-link">⬇ ${isEnPage ? 'Download MP3' : 'Скачать MP3 главы'}</a>
                            <a id="ab-st-m4b" href="#" class="ab-hero-link" style="display:none;" download="${isEnPage ? `Point_of_Support_Full_${freeList.length + paidList.length}_EN.m4b` : `Tochka_Opory_Full_${freeList.length + paidList.length}_RU.m4b`}">🎧 ${isEnPage ? 'Download Full Audiobook (M4B)' : 'Скачать всю книгу (M4B)'}</a>
                        </div>
                        <div class="ab-hero-transport">
                            <button type="button" id="ab-st-play" class="ab-hero-play-pill">
                                <svg id="ab-st-ic-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                                <svg id="ab-st-ic-pause" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                                <span id="ab-st-play-label">${isEnPage ? 'Play Chapter' : 'Слушать'}</span>
                            </button>
                            <div class="ab-hero-progress">
                                <input type="range" id="ab-st-seek" class="ab-seek" min="0" max="1000" value="0" aria-label="${isEnPage ? 'Seek audio' : 'Перемотка'}">
                                <div class="ab-hero-time-row">
                                    <span id="ab-st-cur">00:00</span>
                                    <span id="ab-st-dur">${firstDur}</span>
                                </div>
                            </div>
                        </div>
                        <div class="ab-hero-btns">
                            <button type="button" id="ab-st-prev" class="ab-ctrl-btn" title="${isEnPage ? 'Previous chapter' : 'Предыдущая глава'}">⏮ ${isEnPage ? 'Prev' : 'Пред.'}</button>
                            <button type="button" id="ab-st-b15" class="ab-ctrl-btn">-15${isEnPage ? 's' : 'с'}</button>
                            <button type="button" id="ab-st-f15" class="ab-ctrl-btn">+15${isEnPage ? 's' : 'с'}</button>
                            <button type="button" id="ab-st-next" class="ab-ctrl-btn" title="${isEnPage ? 'Next chapter' : 'Следующая глава'}">${isEnPage ? 'Next' : 'След.'} ⏭</button>
                            <button type="button" id="ab-st-spd" class="ab-ctrl-btn" title="${isEnPage ? 'Playback speed' : 'Скорость воспроизведения'}">1×</button>
                        </div>
                    </div>
                </div>

                <div class="ab-howto-note">
                    <span>🎧</span>
                    <span>${isEnPage
                        ? 'Works with your phone screen locked & Bluetooth / AirPods controls. Click any chapter below to stream — chapters auto-advance in the background.'
                        : 'Работает с выключенным экраном телефона и с кнопок наушников. Нажми на любую главу ниже — следующие главы переключаются в фоне автоматически.'}</span>
                </div>
                <div class="ab-tg-webview-tip" id="ab-tg-tip">
                    <span>📱</span>
                    <span>${isEnPage
                        ? 'Listening with your screen off? Tap <strong>⋯ → Open in Safari / Chrome</strong> so Telegram does not pause audio when locked.'
                        : 'Слушаешь с выключенным экраном? Нажми <strong>⋯ → Открыть в браузере (Safari / Chrome)</strong>, чтобы Telegram не ставил звук на паузу при блокировке.'}</span>
                </div>

                <div class="ab-tracklist" id="ab-tracklist">
                    ${tracksHTML}
                    ${paidTracksHTML}
                </div>
            </div>`;
    }

    // Read and minify CSS
    const cssPath = path.join(DOCS_DIR, 'css', 'style.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    minifiedCss = cssContent
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s+/g, ' ')
        .trim();

    // ── CHAPTERS RU ──
    const CHAPTERS_RU = [
        {
            id: '00_introduction',
            title: 'Вступление',
            seoTitle: 'ПППГ — Полное руководство по выходу | Точка Опоры',
            description: 'Книга «Точка Опоры» — пошаговая система выхода из ПППГ (персистирующего постурально-перцептивного головокружения). История выздоровления Максима после ДППГ. Бесплатные главы.',
            keywords: 'ПППГ, PPPD, головокружение, лечение ПППГ, персистирующее постуральное перцептивное головокружение, ДППГ, вестибулярное головокружение, шаткость, невроз, пппг форум, пппг симптомы',
            module: null,
        },
        {
            id: '41_psychosomatics',
            title: 'Психосоматика: универсальный ключ',
            seoTitle: 'Психосоматика — почему все симптомы лечатся одинаково | Точка Опоры',
            description: 'Психосоматика: почему головокружение, ком в горле, боль в спине, СРК, тремор и тахикардия — симптомы одной перегруженной нервной системы. Центральная сенситизация, доказательная база КПТ, универсальный протокол лечения.',
            keywords: 'психосоматика, психосоматические симптомы, функциональное расстройство, центральная сенситизация, ком в горле, СРК психосоматика, боль в спине психосоматика, тремор от нервов, тахикардия тревога, КПТ психосоматика, лечение психосоматики',
            module: 'Модуль 0: База',
        },
        {
            id: '01_what_is_pppg',
            title: 'Что такое ПППГ',
            seoTitle: 'Что такое ПППГ — симптомы, причины, лечение | Точка Опоры',
            description: 'ПППГ (персистирующее постурально-перцептивное головокружение): полный список симптомов, причины, механизм возникновения, отличие от ДППГ. Шаткость, туман в голове, неустойчивость — почему это обратимо.',
            keywords: 'что такое ПППГ, ПППГ симптомы, ПППГ причины, ПППГ лечение, PPPD, головокружение причины, функциональное головокружение, шаткость при ходьбе, туман в голове, постоянное головокружение',
            module: 'Модуль 0: База',
        },
        {
            id: '02_medical_checkup',
            title: 'Закрываем дверь в поликлинику',
            seoTitle: 'Какие обследования пройти при головокружении и ПППГ | Точка Опоры',
            description: 'Полный чек-лист обследований при постоянном головокружении: МРТ, УЗДГ, отоневролог, невролог. Почему ВСД и остеохондроз — не причины головокружения. Когда пора перестать ходить по врачам.',
            keywords: 'обследования при головокружении, ПППГ обследования, ПППГ какой врач, отоневролог, ВСД головокружение, остеохондроз головокружение, МРТ при головокружении, какие анализы сдать',
            module: 'Модуль 0: База',
        },
        {
            id: '03_baseline_tests',
            title: 'Точка А и трекер динамики',
            seoTitle: 'Точка А и динамика при ПППГ — шкала Холмса-Раэ и трекер | Точка Опоры',
            description: 'Как отслеживать прогресс при ПППГ: почему мозг обесценивает улучшения, интерактивная шкала стресса Холмса–Раэ за 12 месяцев и дневник динамики на 90 дней.',
            keywords: 'ПППГ динамика, точка А невроз, шкала стресса Холмса Раэ онлайн, трекер выздоровления ПППГ, оценка тяжести головокружения',
            module: 'Модуль 0: База',
        },
        {
            id: '57_secondary_gains',
            title: 'Вторичные выгоды болезни',
            seoTitle: 'Вторичные выгоды при ПППГ и неврозе — почему мозг саботирует выздоровление | Точка Опоры',
            description: 'Вторичные выгоды головокружения и ПППГ: почему подсознание держится за болезнь, как мозг рассчитывает ROI невроза, 5 скрытых выгод и пошаговый протокол демонтажа саботажа.',
            keywords: 'вторичные выгоды невроза, вторичные выгоды головокружение, почему не проходит ПППГ, саботаж выздоровления, психосоматика выгоды, психогенное головокружение причины',
            module: 'Модуль 0: База',
        },
        {
            id: '61_fear_of_death_insanity',
            title: 'Страх смерти и безумия',
            seoTitle: 'Страх смерти, обморока и сойти с ума при ПППГ и панике | Точка Опоры',
            description: 'Почему при ПППГ и тревоге кажется, что сейчас упадёшь в обморок, случится инсульт или сойдёшь с ума. Физиология давления при панике, отличие невроза от шизофрении и протокол разминирования страха.',
            keywords: 'страх упасть в обморок, страх сойти с ума при неврозе, танатофобия, лиссофобия, обморок при панической атаке, невроз или шизофрения, страх смерти при головокружении, ПППГ обморок',
            module: 'Модуль 0: База',
        },
        {
            id: '30_treatment_overview',
            title: 'Лечение ПППГ',
            seoTitle: 'Лечение ПППГ — как лечить психогенное головокружение | Точка Опоры',
            description: 'Как лечить ПППГ и психогенное головокружение: 5 доказательных методов (вестибулярная гимнастика, КПТ, экспозиция, спорт, СИОЗС). Сроки и пошаговый план выздоровления.',
            keywords: 'лечение ПППГ, как лечить ПППГ, ПППГ лечение, лечение пппг головокружение, пппг психогенное головокружение лечение, можно ли вылечить ПППГ, PPPD лечение, методы лечения головокружения, вестибулярная реабилитация, как избавиться от пппг',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '31_chronic_dizziness',
            title: 'Постоянное головокружение',
            seoTitle: 'Постоянное головокружение — причины, когда это ПППГ | Точка Опоры',
            description: 'Постоянное головокружение: причины, виды, когда это ПППГ. Шаткость при ходьбе, туман в голове, ватные ноги — что делать и как лечить.',
            keywords: 'постоянное головокружение, причины головокружения, шатает при ходьбе, туман в голове, ватные ноги, хроническое головокружение, функциональное головокружение',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '32_unsteadiness',
            title: 'Шатает при ходьбе',
            seoTitle: 'Шатает при ходьбе — причины, почему ноги ватные | Точка Опоры',
            description: 'Почему шатает и заносит при ходьбе, ноги как вата, земля уходит из-под ног. Причины неустойчивости при ПППГ и как от этого избавиться.',
            keywords: 'шатает при ходьбе, ноги как вата, ватные ноги причины, заносит при ходьбе, земля уходит из под ног, неустойчивость при ходьбе, шаткость ПППГ',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '33_brain_fog',
            title: 'Туман в голове',
            seoTitle: 'Туман в голове — причины, тяжесть в голове и головокружение | Точка Опоры',
            description: 'Почему возникают туман в голове, тяжесть, заторможенность и ватная голова при тревоге и ПППГ. Как убрать когнитивный туман.',
            keywords: 'туман в голове, тяжесть в голове, ватная голова, заторможенность, brain fog причины, психогенный туман в голове, туман и головокружение',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '34_cbt_for_dizziness',
            title: 'КПТ при головокружении',
            seoTitle: 'КПТ при головокружении и ПППГ — как работает метод | Точка Опоры',
            description: 'Когнитивно-поведенческая терапия (КПТ) при головокружении и ПППГ. Как работа с тревогой, катастрофизацией и избеганием помогает выздороветь.',
            keywords: 'КПТ при головокружении, когнитивно поведенческая терапия ПППГ, психотерапия головокружение, лечение тревожного головокружения',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '35_psychosomatic_dizziness',
            title: 'Психосоматическое головокружение',
            seoTitle: 'Психогенное головокружение (ПППГ) — симптомы, причины и лечение | Точка Опоры',
            description: 'Психогенное и психосоматическое головокружение: причины сбоя, симптомы при неврозе и тревоге, отличие от соматических болезней. Как вылечить головокружение от нервов.',
            keywords: 'пппг психогенное головокружение, психогенное головокружение, психосоматическое головокружение, пппг психогенное головокружение симптомы, пппг психогенное головокружение лечение, пппг психогенное головокружение симптомы и лечение, головокружение от нервов, головокружение на нервной почве, психосоматика головокружение',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '36_pppg_symptoms',
            title: 'Симптомы ПППГ',
            seoTitle: 'Симптомы и лечение ПППГ — признаки психогенного головокружения | Точка Опоры',
            description: 'Все симптомы ПППГ и психогенного головокружения: шаткость, туман в голове, ватные ноги, дереализация, тревога. Диагностические критерии Bárány Society и методы снятия симптомов.',
            keywords: 'ПППГ симптомы, симптомы ПППГ, ПППГ симптомы и лечение, пппг психогенное головокружение симптомы, пппг психогенное головокружение симптомы и лечение, признаки ПППГ, PPPD симптомы, шаткость симптомы, постоянное головокружение симптомы, функциональное головокружение признаки',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '37_pppg_dizziness',
            title: 'ПППГ головокружение',
            seoTitle: 'Головокружение ПППГ — почему постоянно кружится голова и как лечить | Точка Опоры',
            description: 'ПППГ и постоянное головокружение: почему кружится голова при нормальных анализах, механизм сбоя, отличие от ДППГ. Методы снятия шаткости и неустойчивости.',
            keywords: 'головокружение ПППГ, ПППГ головокружение, лечение ПППГ головокружение, постоянно кружится голова, функциональное головокружение, хроническое головокружение ПППГ, шатает при ходьбе',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '38_pppg_mkb',
            title: 'ПППГ МКБ-10 и МКБ-11',
            seoTitle: 'ПППГ код МКБ-10 и МКБ-11 — классификация диагноза | Точка Опоры',
            description: 'Код ПППГ в МКБ-11 (AB32.0) и ближайшие аналоги в МКБ-10. Почему в МКБ-10 нет отдельного кода ПППГ и какие диагнозы ставят вместо него.',
            keywords: 'ПППГ МКБ 10, ПППГ МКБ 11, код ПППГ, PPPD МКБ, AB32.0, диагноз ПППГ, классификация ПППГ, ПППГ код диагноза',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '39_pppg_what_is',
            title: 'Что такое ПППГ простыми словами',
            seoTitle: 'ПППГ — что это такое простыми словами, причины и лечение | Точка Опоры',
            description: 'Что такое ПППГ (PPPD) простым языком: почему возникает, как проявляется, чем отличается от других видов головокружения. Можно ли вылечить ПППГ и сколько это займёт.',
            keywords: 'ПППГ что это, что такое ПППГ, ПППГ это, PPPD что это, персистирующее постуральное перцептивное головокружение что это, ПППГ простыми словами',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '40_derealization_pppg',
            title: 'Дереализация при ПППГ',
            seoTitle: 'Дереализация при ПППГ — почему мир кажется нереальным | Точка Опоры',
            description: 'Дереализация и деперсонализация при ПППГ: почему мир «как за стеклом», туман перед глазами, ощущение нереальности. Это защитная реакция мозга, а не психоз.',
            keywords: 'дереализация ПППГ, при ПППГ бывает дереализация, деперсонализация головокружение, мир нереальный, туман перед глазами, дереализация лечение',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '48_can_pppg_be_cured_alone',
            title: 'Можно ли вылечить ПППГ самому',
            seoTitle: 'Можно ли вылечить ПППГ самому и проходит ли оно само | Точка Опоры',
            description: 'Можно ли вылечить ПППГ самостоятельно без врачей и проходит ли оно само. Сроки восстановления, обратимость и пошаговый протокол домашней реабилитации.',
            keywords: 'пппг можно ли самому вылечится, как избавиться от пппг, может ли пппг пройти само, можно ли вылечить пппг без врача, пппг это излечимо, как жить с пппг',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '51_medications_for_pppg',
            title: 'Таблетки и лекарства при ПППГ',
            seoTitle: 'Таблетки при ПППГ — помогают ли Фенибут, Мексидол, Феназепам и СИОЗС | Точка Опоры',
            description: 'Фармакотерапия при ПППГ: почему ноотропы и сосудистые капельницы не работают, опасность Феназепама, доказанный эффект антидепрессантов СИОЗС/СИОЗСиН.',
            keywords: 'фазенепам усьраняет пппг, совокупность мексидола фенибута и тералиджена поможет при пппг, эльтацин помогает при пппг, таблетки от пппг, сиозс пппг',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '52_dhi_hads_niigata_tests',
            title: 'Тест DHI, HADS и опросник Ниигаты',
            seoTitle: 'Тест DHI, HADS и опросник Ниигаты при ПППГ — онлайн шкала | Точка Опоры',
            description: 'Опросники и шкалы для оценки выраженности ПППГ: индекс инвалидизации DHI, госпитальная шкала тревоги HADS, японский опросник Ниигаты NPQ.',
            keywords: 'dhi тест, тест dhi онлайн, опросник для оценки выраженности пппг, hads тест, dhi балл, опросник пппг ниигаты бесплатно, опросник dhi распечатать',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '53_cawthorne_cooksey_exercises',
            title: 'Гимнастика Кавторна-Кукси при ПППГ',
            seoTitle: 'Гимнастика Кавторна-Кукси при ПППГ — упражнения, этапы и сроки | Точка Опоры',
            description: 'Вестибулярная гимнастика Кавторна-Кукси и упражнения для глаз при ПППГ: этапы тренировок (сидя, стоя, в движении), сроки адаптации, тренировка саккад.',
            keywords: 'гимнастика кавторна кукси, самое эффективное упражнение вестибулярной гимнастики при пппг, через сколько начинает помогать вестибулярная гимнастика, саккады тренировка',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '54_dppg_vs_pppg_difference',
            title: 'ДППГ и ПППГ: отличия и переход',
            seoTitle: 'ДППГ и ПППГ — в чем разница и почему после ДППГ начинается ПППГ | Точка Опоры',
            description: 'Отличия ДППГ (отолитов) от ПППГ (функционального головокружения): симптомы, диагностика, почему после вправления отолитов остаётся хроническая шаткость.',
            keywords: 'дппг и пппг, отличие дппг от пппг, после дппг шатает, вестибулярный нейронит и пппг, отолиты и пппг',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '55_pppg_work_disability_army',
            title: 'ПППГ: работа, больничный и армия',
            seoTitle: 'ПППГ и качество жизни — работа, больничный лист, вождение и армия | Точка Опоры',
            description: 'Жизнь с ПППГ: работа за компьютером и экраном, оформление больничного листа, вождение автомобиля и правила прохождения военной медкомиссии призывников.',
            keywords: 'люди с пппг иногда бросают работу, пппг и больничный лист, пппг и призыв, при пппг сложно наслаждаться жизнью, пппг вождение авто',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '64_lump_in_throat',
            title: 'Ком в горле от нервов',
            seoTitle: 'Ком в горле от нервов — психосоматика, причины и как убрать | Точка Опоры',
            description: 'Ком в горле при тревоге и стрессе: почему давит в горле при неврозе, механизм мышечного спазма гортани, связь с подавленными эмоциями и ПППГ. Как убрать ощущение кома.',
            keywords: 'ком в горле психосоматика, ком в горле от нервов, ком в горле при тревоге, globus sensation, ком в горле причины, давит в горле при неврозе, ком в горле при стрессе, психосоматика горло',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '68_panic_attacks',
            title: 'Панические атаки',
            seoTitle: 'Панические атаки — симптомы, причины и как остановить приступ | Точка Опоры',
            description: 'Панические атаки: что происходит в теле, посекундная хронология приступа, почему от паники невозможно умереть. Как остановить атаку за 5 минут и связь с ПППГ.',
            keywords: 'панические атаки, панические атаки симптомы, паническая атака что делать, паническая атака лечение, паническая атака причины, как остановить паническую атаку, паника и головокружение, панические атаки и ПППГ',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '67_heart_anxiety',
            title: 'Тахикардия и экстрасистолы от нервов',
            seoTitle: 'Тахикардия от нервов — экстрасистолы, кардиофобия и тревога | Точка Опоры',
            description: 'Тахикардия и экстрасистолы от тревоги: почему сердце колотится при стрессе, что делает адреналин с ритмом, почему кардиолог прав и как убрать страх за сердце.',
            keywords: 'тахикардия от нервов, экстрасистолы от тревоги, сердце колотится от нервов, кардиофобия, тахикардия при панической атаке, экстрасистолы психосоматика, сердцебиение от стресса',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '63_psychosomatics_symptoms',
            title: 'Психосоматика: список симптомов',
            seoTitle: 'Психосоматика — симптомы, полный список болезней от нервов | Точка Опоры',
            description: 'Полный список психосоматических симптомов: головокружение, ком в горле, тахикардия, СРК, тремор, онемение, головная боль, боль в спине. Почему все анализы в норме, а тебе плохо.',
            keywords: 'психосоматика симптомы, психосоматика список, болезни от нервов, психосоматические заболевания список, соматоформное расстройство, центральная сенситизация, функциональные расстройства',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '65_ibs_psychosomatics',
            title: 'СРК от нервов',
            seoTitle: 'СРК психосоматика — синдром раздражённого кишечника от нервов | Точка Опоры',
            description: 'Синдром раздражённого кишечника (СРК) и психосоматика: почему живот болит от стресса, связь с ПППГ и тревогой, лечение СРК через работу с нервной системой.',
            keywords: 'СРК психосоматика, синдром раздраженного кишечника от нервов, боль в животе от стресса, психосоматика живот, нервный кишечник, СРК тревога, СРК лечение',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '66_back_pain_psychosomatics',
            title: 'Боль в спине от нервов',
            seoTitle: 'Боль в спине психосоматика — почему болит шея и спина от стресса | Точка Опоры',
            description: 'Боль в спине и шее от стресса: почему остеохондроз — не причина, механизм мышечного спазма, связь с ПППГ и мышечным панцирем. Как убрать хроническую боль в спине.',
            keywords: 'боль в спине психосоматика, психосоматика шея, боль в спине от нервов, остеохондроз психосоматика, боль между лопаток от стресса, мышечный спазм спина, психосоматика боль',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '69_how_to_cure_psychosomatics',
            title: 'Как лечить психосоматику',
            seoTitle: 'Как лечить психосоматику — пошаговый план выздоровления | Точка Опоры',
            description: 'Как вылечить психосоматику самостоятельно: 5-шаговый протокол — снятие CAS-ловушки, релаксация, экспозиция, спорт, работа с причинами. Сроки и реальные результаты.',
            keywords: 'как лечить психосоматику, лечение психосоматики, как избавиться от психосоматики, психосоматика лечение самостоятельно, можно ли вылечить психосоматику, план лечения невроза',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '70_headache_psychosomatics',
            title: 'Головная боль от нервов',
            seoTitle: 'Головная боль напряжения — психосоматика, причины и лечение | Точка Опоры',
            description: 'Головная боль напряжения от стресса: давящая боль в висках и затылке при нормальном МРТ. Механизм мышечного спазма, связь с ПППГ, бруксизм и что реально помогает.',
            keywords: 'головная боль психосоматика, головная боль напряжения, головная боль от нервов, давит голову, головная боль от стресса, бруксизм, обруч на голове',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '71_tremor_numbness',
            title: 'Тремор и онемение от нервов',
            seoTitle: 'Тремор от нервов — онемение рук, дрожь, покалывание при тревоге | Точка Опоры',
            description: 'Тремор и онемение от тревоги: почему дрожат руки, немеют пальцы и покалывает тело при стрессе. Фасцикуляции, гипервентиляция и отличие от РС и БАС.',
            keywords: 'тремор от нервов, онемение рук психосоматика, дрожь в руках от тревоги, покалывание в руках, тремор при тревоге, фасцикуляции, внутренняя дрожь',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '72_anxiety_physical_symptoms',
            title: 'ВСД — это невроз',
            seoTitle: 'ВСД не существует — тревожность и физические симптомы при неврозе | Точка Опоры',
            description: 'Почему ВСД — это не диагноз, а симптомы хронической тревоги. Полный список «ВСД»-симптомов с нейрофизиологическим объяснением. Почему Глицин и Тенотен не работают.',
            keywords: 'ВСД это невроз, вегетососудистая дистония, ВСД не существует, тревожность физические симптомы, ВСД симптомы, ВСД лечение, невроз симптомы, панические атаки ВСД',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '73_pppd_after_covid',
            title: 'ПППГ после ковида',
            seoTitle: 'ПППГ после ковида — почему после COVID не проходит головокружение | Точка Опоры',
            description: 'Головокружение после ковида не проходит? Три механизма развития ПППГ после COVID-19: вестибулярный нерв, тревога и дисавтономия. Что делать и как лечить.',
            keywords: 'ПППГ после ковида, головокружение после ковида, головокружение после ковида не проходит, PPPD COVID, постковидный синдром головокружение, шаткость после ковида, дисавтономия после ковида, тахикардия после ковида',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '74_vsd_is_pppd',
            title: 'ВСД — это на самом деле ПППГ',
            seoTitle: 'ВСД — диагноз которого нет: что скрывается за вегетососудистой дистонией | Точка Опоры',
            description: 'Вегетососудистая дистония (ВСД) — диагноз которого нет в МКБ. Что на самом деле скрывается: ПППГ, ГТР, паническое расстройство. Почему мексидол не работает и что делать.',
            keywords: 'ВСД, вегетососудистая дистония, ВСД не существует, ВСД это невроз, ВСД или ПППГ, ВСД симптомы, ВСД лечение, нейроциркуляторная дистония, мексидол не помогает, ВСД что это',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '75_day_zero',
            title: 'День ноль: первые 24 часа',
            seoTitle: 'Что делать при ПППГ — первые 24 часа после диагноза | Точка Опоры',
            description: 'Тебе только что сказали ПППГ. Что делать прямо сейчас: три действия, три запрета и протокол экстренной стабилизации. Скорая помощь для первого дня.',
            keywords: 'что делать при ПППГ, ПППГ первые шаги, диагноз ПППГ что делать, ПППГ скорая помощь, первый день ПППГ, как справиться с ПППГ',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '78_shortness_of_breath',
            title: 'Одышка от нервов',
            seoTitle: 'Одышка от нервов — нехватка воздуха при тревоге и гипервентиляция | Точка Опоры',
            description: 'Нехватка воздуха при тревоге: почему не получается вдохнуть глубоко, механизм гипервентиляции, связь одышки с ПППГ и головокружением. Дыхательные техники.',
            keywords: 'одышка от нервов, нехватка воздуха психосоматика, одышка при тревоге, гипервентиляция, не могу вдохнуть глубоко, одышка невроз, дыхательный невроз, нехватка воздуха при стрессе',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '79_blood_pressure_anxiety',
            title: 'Давление скачет от нервов',
            seoTitle: 'Давление скачет от нервов — почему тонометр врёт при тревоге | Точка Опоры',
            description: 'Скачки давления при тревоге: почему давление поднимается от стресса, гипертония белого халата, адреналиновая петля и тонометр. Когда это не гипертония и что делать.',
            keywords: 'давление от нервов, скачки давления стресс, давление при тревоге, гипертония белого халата, давление при панической атаке, давление от стресса, ВСД давление',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '82_anger_at_doctors',
            title: 'Злость на врачей',
            seoTitle: 'Злость на врачей при ПППГ — как простить медицину и выздороветь | Точка Опоры',
            description: 'Злость на врачей при ПППГ: годы неправильных диагнозов, бесполезные лекарства, фраза «вы здоровы». Почему прощение врачей необходимо для выздоровления.',
            keywords: 'злость на врачей, врачи не помогают, неправильный диагноз, ВСД неправильный диагноз, ПППГ врачи, мексидол не помогает, обида на медицину',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '84_stomach_neurosis',
            title: 'Невроз желудка и СРК',
            seoTitle: 'Невроз желудка и СРК от тревоги — почему гастроэнтеролог ничего не находит | Точка Опоры',
            description: 'Невроз желудка (функциональная диспепсия) и СРК как симптомы тревоги. Ось кишечник-мозг, блуждающий нерв, серотонин. Тот же программный сбой, что и ПППГ.',
            keywords: 'невроз желудка, СРК психосоматика, СРК тревога, функциональная диспепсия, живот от нервов, понос от стресса, ось кишечник мозг, тошнота от тревоги',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '85_asthenia',
            title: 'Астения и хроническая усталость',
            seoTitle: 'Астения и хроническая усталость при неврозе — почему отдых не помогает | Точка Опоры',
            description: 'Хроническая усталость при тревожном расстройстве и ПППГ: дисрегуляция оси HPA, плоский кортизол. Почему невозможно «отлежаться» и что делать.',
            keywords: 'астения, хроническая усталость невроз, усталость от тревоги, нет сил невроз, астения лечение, постоянная усталость, СХУ тревога, слабость от нервов',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '86_skin_neurosis',
            title: 'Зуд и кожа от нервов',
            seoTitle: 'Зуд от нервов — кожные проявления стресса и тревоги | Точка Опоры',
            description: 'Психосоматический зуд, крапивница, экзема от стресса: выброс гистамина, тучные клетки, связь расчёсывания и тревоги. Когда дерматолог прав, что «это нервы».',
            keywords: 'зуд от нервов, кожа от стресса, крапивница от нервов, экзема стресс, психосоматика кожа, чешется от нервов, нейродермит тревога',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '87_chest_pain_anxiety',
            title: 'Боль в груди от нервов',
            seoTitle: 'Боль в груди от нервов — почему сердце в порядке, а грудь болит | Точка Опоры',
            description: 'Боль в груди от тревоги: спазм межрёберных мышц, прекордиальный синдром. Почему ЭКГ в норме, а ты думаешь, что умираешь. Красные флаги vs тревога.',
            keywords: 'боль в груди от нервов, боль в сердце тревога, межрёберная невралгия, кардионевроз, давит в груди от стресса, прекордиальный синдром, ЭКГ в норме болит грудь',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '91_children_teens_pppd',
            title: 'ПППГ у детей и подростков',
            seoTitle: 'ПППГ у детей и подростков — симптомы, диагностика и лечение | Точка Опоры',
            description: 'ПППГ у детей и подростков: почему головокружение бывает у школьников, связь с буллингом, тревогой и экзаменами. Адаптированный протокол лечения для юных пациентов.',
            keywords: 'ПППГ у детей, головокружение у подростка, функциональное головокружение ребёнок, ПППГ школьник, тревога у подростков',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '92_hormones_pregnancy',
            title: 'Гормоны, беременность и ПППГ',
            seoTitle: 'ПППГ и гормоны — беременность, менопауза, менструальный цикл | Точка Опоры',
            description: 'Как гормональные колебания (ПМС, беременность, менопауза) влияют на ПППГ и головокружение. Эстроген, прогестерон и вестибулярная система.',
            keywords: 'ПППГ и гормоны, головокружение при беременности, головокружение при месячных, менопауза головокружение, гормональное головокружение',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '93_osteochondrosis_myth',
            title: '«Остеохондроз» — миф, который калечит',
            seoTitle: 'Остеохондроз не вызывает головокружение — почему диагноз фиктивный | Точка Опоры',
            description: 'Почему шейный остеохондроз НЕ является причиной головокружения. Доказательная разборка мифа: что показывает МРТ, откуда реальная боль и что делать.',
            keywords: 'остеохондроз миф, остеохондроз головокружение, шейный остеохондроз, остеохондроз не существует, остеохондроз и ПППГ, боль в шее причины',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '100_flying_mdds_pppd',
            title: 'Головокружение после самолёта и перелётов (MdDS и ПППГ)',
            seoTitle: 'Головокружение после самолёта и перелёта: синдром схода на берег (MdDS) и ПППГ | Точка Опоры',
            description: 'Почему качает после самолёта, поезда или корабля, можно ли летать при ПППГ, отличия синдрома схода на берег (MdDS) от ПППГ и пошаговый протокол перелёта: до, в салоне и первые 72 часа после посадки.',
            keywords: 'головокружение после самолёта, почему шатает после перелёта, можно ли летать при ПППГ, синдром схода на берег, MdDS, Mal de Debarquement, качает после поезда и корабля, заложило уши после самолёта головокружение, перелёт при ПППГ протокол',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '101_pppd_mimics',
            title: 'Двойники ПППГ: MdDS, POTS и BVD — как отличить без паники',
            seoTitle: 'Двойники ПППГ: MdDS, POTS и BVD — как отличить без паники | Точка Опоры',
            description: 'MdDS (синдром высадки на берег), POTS и бинокулярная дисфункция зрения (BVD): чем они реально отличаются от ПППГ, почему тревожники находят у себя все три и как трезво отсечь ложные диагнозы.',
            keywords: 'двойники ПППГ, MdDS или ПППГ, POTS головокружение, бинокулярная дисфункция зрения BVD, скрытая гетерофория головокружение, пульс стоя 110 головокружение, синдром высадки на берег, призматические очки ПППГ, почему шатает при чистом МРТ, отличие POTS от тревоги',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: '04_muscle_armor',
            title: 'Мышечный панцирь',
            seoTitle: 'Мышечный панцирь при ПППГ — зажимы в теле и головокружение | Точка Опоры',
            description: 'Мышечный панцирь при ПППГ: почему тело зажато, как хроническое напряжение усиливает головокружение. Зажимы в шее, плечах, челюсти при тревоге. Техники расслабления.',
            keywords: 'мышечный панцирь, зажимы в теле, мышечное напряжение при тревоге, ПППГ напряжение мышц, шея головокружение, психосоматика мышцы, спазм мышц шеи',
            module: 'Модуль 1: Тело',
        },
        {
            id: '05_relaxation',
            title: 'Релаксация по Джекобсону',
            seoTitle: 'Прогрессивная мышечная релаксация по Джекобсону — пошаговая техника | Точка Опоры',
            description: 'Прогрессивная мышечная релаксация по Джекобсону: пошаговая инструкция для снятия мышечного напряжения при тревоге и ПППГ. Как научить тело расслабляться за 20 минут.',
            keywords: 'релаксация Джекобсон, прогрессивная мышечная релаксация, как снять напряжение в теле, ПППГ релаксация, расслабление мышц, техника расслабления при тревоге',
            module: 'Модуль 1: Тело',
        },
        {
            id: '06_vestibular',
            title: 'Вестибулярная гимнастика',
            seoTitle: 'Вестибулярная гимнастика при ПППГ — упражнения для переобучения мозга | Точка Опоры',
            description: 'Комплекс вестибулярной гимнастики при ПППГ и головокружении: упражнения для глаз, головы, равновесия. Пошаговая программа вестибулярной реабилитации на 6 месяцев.',
            keywords: 'вестибулярная гимнастика, упражнения при головокружении, ПППГ упражнения, вестибулярная реабилитация, тренировка вестибулярного аппарата, упражнения от шаткости',
            module: 'Модуль 1: Тело',
        },
        {
            id: '06b_biofeedback',
            title: 'Тренажёры: перекалибровка мозга',
            seoTitle: 'Тренажёры и VOR при ПППГ — оптокинетика, саккады, ВРС | Точка Опоры',
            description: 'Продвинутые техники при ПППГ: VOR-тренировка, оптокинетическая десенситизация, саккады, ВРС-дыхание. Как дать мозгу нужную нагрузку для перекалибровки сенсорных систем.',
            keywords: 'VOR тренировка ПППГ, оптокинетическая тренировка, саккады головокружение, ВРС дыхание, тренажёры вестибулярный ПППГ',
            module: 'Модуль 1: Тело',
        },
        {
            id: '07_neurophysiology_basics',
            title: 'Нейрофизиология: базовые настройки',
            seoTitle: 'Нейрофизиология ПППГ — как мозг создаёт головокружение | Точка Опоры',
            description: 'Нейрофизиология ПППГ простым языком: как мозг обрабатывает сигналы равновесия, почему возникают «ошибки», роль стресса и тревоги в головокружении.',
            keywords: 'нейрофизиология головокружение, ПППГ мозг, вестибулярный аппарат, обработка сигналов мозг, стресс головокружение',
            module: 'Модуль 1: Тело',
        },
        {
            id: '08_visual_dependence',
            title: 'Зрительная зависимость',
            seoTitle: 'Зрительная зависимость при ПППГ — почему кружится в магазине | Точка Опоры',
            description: 'Зрительная зависимость при ПППГ: почему кружится голова в супермаркете, торговом центре, при скроллинге. Как переучить мозг не опираться только на зрение.',
            keywords: 'зрительная зависимость, ПППГ магазин, головокружение супермаркет, визуальная зависимость, visual dependence PPPD',
            module: 'Модуль 1: Тело',
        },
        {
            id: '26_sleep',
            title: 'Сон и ПППГ',
            seoTitle: 'Сон и ПППГ — бессонница, утренняя шаткость, гигиена сна | Точка Опоры',
            description: 'Сон при ПППГ: почему мучает бессонница, почему утром шаткость сильнее, как кортизол разрушает сон. Гигиена сна, парадоксальная интенция, мелатонин и магний.',
            keywords: 'сон ПППГ, бессонница головокружение, утренняя шаткость, кортизол сон, гигиена сна тревога, инсомния невроз',
            module: 'Модуль 1: Тело',
        },
        {
            id: '49_pppg_lying_down_rocking',
            title: 'ПППГ лёжа: почему качает в кровати',
            seoTitle: 'ПППГ лёжа: почему качает в кровати на волнах | Точка Опоры',
            description: 'Почему при ПППГ качает лёжа в кровати с закрытыми глазами. Механика трёх датчиков, отличие от ДППГ и 5 шагов протокола «Якорь в кровати» без костылей.',
            keywords: 'пппг лёжа, пппг лежа качает как на волнах, головокружение лежа с закрытыми глазами, качает в кровати перед сном, ощущение проваливания перед сном, отличие пппг от дппг лежа',
            module: 'Модуль 1: Тело',
        },
        {
            id: '44_attention_training',
            title: 'Фокус внимания при тревоге',
            seoTitle: 'Фокус внимания и концентрация при тревоге и ПППГ — 7 техник без эзотерики | Точка Опоры',
            description: 'Как вернуть концентрацию и перестать прислушиваться к телу? Нейробиология внимания (DMN/CEN, остаточный след, 3 сети Познера) и 7 доказательных техник: ATT Уэллса, Open Focus, NSDR, циклы 90/20, Радар 360°.',
            keywords: 'фокус внимания тревога, тренировка внимания при тревоге, ATT тренировка внимания, Open Focus, ПППГ внимание',
            module: 'Модуль 1: Тело',
        },
        {
            id: '47_meditation',
            title: 'Медитация при ПППГ и тревоге',
            seoTitle: 'Медитация при ПППГ и тревоге — почему кружится голова, техники | Точка Опоры',
            description: 'Медитация при ПППГ, головокружении и тревоге: почему классический mindfulness вызывает панику, как альфа-ритмы и NSDR снимают спазм сосудов.',
            keywords: 'медитация при ПППГ, медитация от головокружения, медитация при тревоге, NSDR протокол',
            module: 'Модуль 1: Тело',
        },
        {
            id: '88_quick_anxiety_relief',
            title: 'Как быстро снять тревогу: аптечка первой помощи',
            seoTitle: 'Как быстро снять тревогу без таблеток: аптечка | Точка Опоры',
            description: '4 физиологические техники, как быстро снять тревогу и панику за 2–3 минуты при ПППГ: дыхание, холод, заземление, Джекобсон и граница с костылями.',
            keywords: 'как быстро снять тревогу, снять тревогу без таблеток, экстренная помощь при тревоге, паническая атака что делать, физиологический вздох, заземление 5-4-3-2-1, нырятельный рефлекс, релаксация по Джекобсону, тревога при ПППГ',
            module: 'Модуль 1: Тело',
        },
        // Paid chapters
        {
            id: '09_adrenaline_loop',
            title: 'Адреналиновая петля',
            seoTitle: 'Адреналиновая петля при ПППГ — порочный круг тревоги | Точка Опоры',
            description: 'Адреналиновая петля при ПППГ: как тревога запускает выброс адреналина, усиливает головокружение, и как разорвать этот порочный круг.',
            keywords: 'адреналин головокружение, ПППГ тревога, порочный круг тревоги, адреналиновый цикл, паника головокружение',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '10_cas_trap',
            title: 'Капкан CAS',
            seoTitle: 'Синдром когнитивного внимания (CAS) при ПППГ | Точка Опоры',
            description: 'CAS (Cognitive Attentional Syndrome) при ПППГ: как мониторинг симптомов, руминация и избегание удерживают вас в болезни. Метакогнитивный подход.',
            keywords: 'CAS синдром, когнитивное внимание, ПППГ руминация, мониторинг симптомов, метакогнитивная ловушка',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '11_hypochondria',
            title: 'Ипохондрия',
            seoTitle: 'Ипохондрия и ПППГ — страх болезни усиливает головокружение | Точка Опоры',
            description: 'Ипохондрия при ПППГ: почему страх серьёзной болезни поддерживает симптомы, как перестать гуглить диагнозы и выйти из цикла тревоги о здоровье.',
            keywords: 'ипохондрия, ПППГ страх болезни, тревога о здоровье, киберхондрия, страх диагноза',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '12_exposure',
            title: 'Экспозиция',
            seoTitle: 'Экспозиционная терапия при ПППГ — преодоление избегания | Точка Опоры',
            description: 'Экспозиция при ПППГ: как постепенно возвращаться в пугающие ситуации (магазины, транспорт, толпа), снижать тревогу и восстанавливать нормальную жизнь.',
            keywords: 'экспозиция ПППГ, экспозиционная терапия, преодоление избегания, ПППГ магазин, ПППГ транспорт',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '94_supermarket_metro',
            title: 'Магазин, метро и ТЦ: как вернуть себе эти места',
            seoTitle: 'Головокружение в супермаркете, метро и ТЦ при ПППГ — протокол выхода | Точка Опоры',
            description: 'Почему при ПППГ шатает в супермаркете, на кассе, на эскалаторе метро и в торговом центре. Парадокс лесной тропы, протокол «3 минуты в магазине» и 3 бытовые лестницы экспозиции.',
            keywords: 'головокружение в супермаркете, головокружение в метро, головокружение в магазине, ПППГ в торговом центре, шатает на кассе ПППГ, страх эскалатора метро, визуальная зависимость, оптокинетическая нагрузка',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '50_how_to_walk_alone_agoraphobia',
            title: 'Агорафобия: как пойти одному (пошаговый протокол)',
            seoTitle: 'Агорафобия при ПППГ: как пойти одному на улицу — протокол | Точка Опоры',
            description: 'Как преодолеть агорафобию при ПППГ и снова ходить одному без паники. Ловушка «пойду, когда перестанет качать», протокол «Резинка», лестница прогулок и правила после выхода.',
            keywords: 'агорафобия при ПППГ, страх выходить одному на улицу, как пойти одному при головокружении, агорафобия лечение самостоятельно, шатает на улице одному, протокол экспозиции прогулки',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '90_driving_pppd',
            title: 'Вождение при ПППГ: возвращение за руль',
            seoTitle: 'Вождение при ПППГ: как вернуться за руль без страха — протокол | Точка Опоры',
            description: 'Пошаговый протокол возвращения за руль при ПППГ: почему накрывает на светофоре и мосту, 4 действия прямо в потоке, 6-ступенчатая лестница от парковки до трассы и отказ от водительских костылей.',
            keywords: 'вождение при ПППГ, головокружение за рулём, страх вождения при неврозе, накрывает на светофоре ПППГ, иллюзия отката машины, возвращение за руль протокол, оптический поток ПППГ',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '59_safety_crutches',
            title: 'Костыли безопасности',
            seoTitle: 'Костыли безопасности при ПППГ — охранительное поведение и скрытое избегание | Точка Опоры',
            description: 'Почему таблетка в кармане, бутылка воды, тёмные очки и опора на тележку в супермаркете блокируют полное выздоровление от ПППГ. Эксперимент Салковскиса и 14-дневный протокол отказа от костылей.',
            keywords: 'охранительное поведение, костыли безопасности невроз, почему не проходит шаткость до конца, избегающее поведение КПТ, таблетка на всякий случай, ПППГ 80 процентов',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '13_sport',
            title: 'Спорт и перезагрузка',
            seoTitle: 'Спорт при ПППГ — физическая активность как лекарство | Точка Опоры',
            description: 'Спорт при ПППГ: какие упражнения безопасны, как начать при головокружении, почему физическая нагрузка — ключевой фактор выздоровления.',
            keywords: 'спорт ПППГ, физическая активность головокружение, упражнения при головокружении, бег ПППГ',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '42_vestibular_migraine',
            title: 'Вестибулярная мигрень',
            seoTitle: 'Вестибулярная мигрень и ПППГ — тревога, лечение | Точка Опоры',
            description: 'Вестибулярная мигрень и ПППГ: как тревога снижает мигренозный порог. 7 техник снижения стресса, 8-недельный протокол, релаксация.',
            keywords: 'вестибулярная мигрень, вестибулярная мигрень лечение, мигрень головокружение, мигрень ПППГ, мигрень тревога',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '27_depersonalization',
            title: 'Дереализация и деперсонализация',
            seoTitle: 'Дереализация и деперсонализация при ПППГ — мир за стеклом | Точка Опоры',
            description: 'Дереализация и деперсонализация при ПППГ: почему мир кажется нереальным, нейрофизиология защитного механизма мозга, как вернуть ощущение реальности.',
            keywords: 'дереализация, деперсонализация, ПППГ нереальность, мир за стеклом, дереализация лечение, деперсонализация тревога',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '43_ptsd_emdr',
            title: 'ПТСР и техника ДПДГ (EMDR)',
            seoTitle: 'ПТСР при ПППГ — техника ДПДГ (EMDR) для переработки травмы | Точка Опоры',
            description: 'ПТСР при ПППГ: почему первый приступ головокружения становится травмой. Техника ДПДГ (EMDR) — пошаговый протокол билатеральной стимуляции.',
            keywords: 'ПТСР ПППГ, ДПДГ, EMDR, ДПДГ головокружение, EMDR тревога, посттравматический стресс',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '58_symptom_migration',
            title: 'Миграция симптома',
            seoTitle: 'Миграция симптома при неврозе и ПППГ — ком в горле, экстрасистолы, СРК | Точка Опоры',
            description: 'Почему когда проходит головокружение и шаткость, появляется ком в горле, экстрасистолы в сердце, нехватка воздуха, звон в ушах или СРК. Нейробиология блуждающего нерва и протокол обнуления маски.',
            keywords: 'миграция симптома невроз, ком в горле и головокружение, экстрасистолы при неврозе, нехватка воздуха ВСД, блуждающий нерв симптомы, прошли головокружения началось другое',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '89_tinnitus',
            title: 'Тиннитус (звон в ушах) при ПППГ и тревоге',
            seoTitle: 'Тиннитус при ПППГ и тревоге: почему звенит в ушах и протокол габитуации | Точка Опоры',
            description: 'Почему звенит в ушах при чистой аудиограмме и ПППГ: центральное усиление слуховой коры, мышечный панцирь челюсти и шеи, точка смешивания и 4-недельный протокол десенсибилизации к шуму.',
            keywords: 'тиннитус при ПППГ, звон в ушах от нервов, писк в ушах тревога, шум в ушах при нормальном слухе, габитуация тиннитус, соматосенсорный тиннитус шея челюсть, протокол десенсибилизации шум в ушах',
            module: 'Модуль 2: Батарейка',
            paid: true,
        },
        {
            id: '14_neuroplasticity',
            title: 'Нейропластичность',
            seoTitle: 'Нейропластичность при ПППГ — перепрошивка мозга | Точка Опоры',
            description: 'Нейропластичность при ПППГ: как мозг формирует и разрушает нейронные связи, почему головокружение — это привычка мозга, и как её переписать.',
            keywords: 'нейропластичность, ПППГ мозг, нейронные связи, перепрошивка мозга, привычка головокружение',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '15_metacognition',
            title: 'Метакогнитивная терапия',
            seoTitle: 'Метакогнитивная терапия при ПППГ — думать о мышлении | Точка Опоры',
            description: 'Метакогнитивная терапия (MCT) при ПППГ: как перестать бороться с мыслями, отпустить контроль над симптомами и выйти из режима тревожного мониторинга.',
            keywords: 'метакогнитивная терапия, MCT, ПППГ мышление, отпустить контроль, Адриан Уэллс',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '83_obsessive_thoughts',
            title: 'Навязчивые мысли и ОКР при ПППГ',
            seoTitle: 'Навязчивые мысли и ОКР при ПППГ — как разорвать петлю руминаций | Точка Опоры',
            description: 'Тревожная руминация, сенсомоторное ОКР и 5 скрытых ментальных компульсий при ПППГ: почему «не думай об этом» усиливает шум и 4-шаговый протокол МКТ + ERP для выхода.',
            keywords: 'навязчивые мысли при ПППГ, сенсомоторное ОКР, соматическое ОКР, ОКР здоровье, руминация и компульсии, ментальные ритуалы тревога, МКТ ERP протокол',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '16_cognitive_distortions',
            title: 'Когнитивные искажения',
            seoTitle: 'Когнитивные искажения при ПППГ — ловушки мышления | Точка Опоры',
            description: 'Когнитивные искажения при ПППГ: катастрофизация, чёрно-белое мышление, чтение мыслей. Как распознать и обезвредить автоматические негативные мысли.',
            keywords: 'когнитивные искажения, ПППГ мышление, катастрофизация, КПТ, автоматические мысли',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '17_root_causes',
            title: 'Где мы свернули не туда?',
            seoTitle: 'Корневые причины ПППГ — что стоит за головокружением | Точка Опоры',
            description: 'Глубинные причины ПППГ: перфекционизм, контроль, подавленные эмоции, детские травмы. Почему именно вы попали в эту ловушку и как выйти.',
            keywords: 'причины ПППГ, перфекционизм головокружение, контроль тревога, психосоматика причины',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '18_ego',
            title: 'Эго: ложная личность',
            seoTitle: 'Эго и ПППГ — как ложная личность удерживает в болезни | Точка Опоры',
            description: 'Эго при ПППГ: как привычная идентичность «больного» мешает выздоровлению, почему мозг сопротивляется переменам и как отпустить роль жертвы.',
            keywords: 'эго болезнь, идентичность больного, ПППГ психология, роль жертвы, самоидентификация',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '19_inner_child',
            title: 'Внутренний ребёнок',
            seoTitle: 'Внутренний ребёнок и ПППГ — исцеление детских травм | Точка Опоры',
            description: 'Работа с внутренним ребёнком при ПППГ: как детские травмы и незакрытые потребности проявляются через телесные симптомы во взрослом возрасте.',
            keywords: 'внутренний ребёнок, детские травмы, ПППГ психотерапия, исцеление травм, психосоматика детство',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '28_suppressed_emotions',
            title: 'Подавленные эмоции',
            seoTitle: 'Подавленные эмоции и ПППГ — гнев, который стал головокружением | Точка Опоры',
            description: 'Как подавленный гнев, обида и стыд превращаются в мышечный спазм и головокружение при ПППГ. Техники безопасного сброса эмоций.',
            keywords: 'подавленные эмоции ПППГ, гнев головокружение, психосоматика гнев, мышечный спазм эмоции',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '80_shame_of_illness',
            title: 'Стыд болезни: почему ты прячешь своё головокружение',
            seoTitle: 'Стыд болезни при ПППГ — почему ты прячешь головокружение | Точка Опоры',
            description: 'Стыд болезни при ПППГ: почему невидимое головокружение при чистых анализах заставляет носить маску, как стыд усиливает шаткость через кортизол, 4 ловушки и 3 скрипта честного разговора.',
            keywords: 'стыд болезни, стыдно быть больным, ПППГ стыд, невидимая болезнь, психосоматика стыд, скрывать симптомы, стыд невроз',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '81_grief_healthy_life',
            title: 'Горе по здоровой жизни: как оплакать того, кем ты был',
            seoTitle: 'Горе по здоровой жизни — как оплакать прошлое при ПППГ | Точка Опоры',
            description: 'Горе по прошлой здоровой жизни при ПППГ: 5 стадий проживания потери, ловушка идеализации прошлого, отличие здорового горя от застрявшей жалости и письмо «до и после».',
            keywords: 'горе болезнь, потеря здоровья, принятие болезни, 5 стадий горя, ПППГ принятие, траур здоровье, горевание невроз, принятие ПППГ',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '46_victim_state',
            title: 'Выход из позиции Жертвы',
            seoTitle: 'Синдром жертвы при неврозе и тревоге — как выйти из выученной беспомощности | Точка Опоры',
            description: 'Как позиция Жертвы поддерживает хроническую тревогу, шаткость и ПППГ: нейробиология выученной беспомощности по Селигману, дорсальный вагус, 5 шагов возврата контроля.',
            keywords: 'синдром жертвы, позиция жертвы психология, выученная беспомощность, вторичные выгоды болезни',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '45_shadow_work',
            title: 'Принятие Тени',
            seoTitle: 'Принятие Тени при тревоге и неврозе — интеграция по Юнгу | Точка Опоры',
            description: 'Принятие Тени при тревоге, неврозе и ПППГ: как подавленная агрессия, страх и слабость разрушают тело и вызывают головокружение. 5 практических шагов интеграции по Юнгу.',
            keywords: 'принятие тени, интеграция тени, тень по юнгу, подавленная агрессия, тревога и тень',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '56_mental_boundaries',
            title: 'Ментальные границы',
            seoTitle: 'Ментальные границы и слепые зоны при неврозе — почему мозг отрицает проблему | Точка Опоры',
            description: 'Ментальные границы сознания при ПППГ и тревоге: почему мозг упорно ищет органическую поломку, защитные барьеры Эго, анозогнозия невроза, соматическое алиби и 5 шагов выхода из отрицания.',
            keywords: 'ментальные границы, отрицание болезни, слепая зона сознания, невроз отрицание, почему не верю в невроз, соматизация, психосоматика отрицание, защита эго невроз, ПППГ причины',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '60_good_person_syndrome',
            title: 'Синдром «Хорошего человека»',
            seoTitle: 'Синдром хорошего человека при ПППГ — угодничество, вина и неумение говорить Нет | Точка Опоры',
            description: 'Как хроническое угодничество (реакция Fawn), страх обидеть, гиперответственность и подавленная аутоагрессия вызывают спазм шеи и головокружение при ПППГ. Протокол выстраивания личных границ.',
            keywords: 'синдром хорошего человека, неумение говорить нет психосоматика, угодничество невроз, чувство вины тревога, аутоагрессия головокружение, личные границы ПППГ',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '95_codependency_pppd',
            title: 'Созависимость и ПППГ',
            seoTitle: 'Созависимость при ПППГ — когда близкий становится костылём безопасности | Точка Опоры',
            description: 'Созависимость и ПППГ: как гиперопека партнёра, тревожное слияние и привычка опираться на близкого как на «живой костыль» тормозят восстановление.',
            keywords: 'созависимость, созависимость и ПППГ, созависимые отношения, гиперопека при неврозе, костыли безопасности ПППГ',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '97_forgiveness_resentment',
            title: 'Хроническая обида и прощение',
            seoTitle: 'Хроническая обида при неврозе — как непрощённая боль питает ПППГ | Точка Опоры',
            description: 'Хроническая обида и ПППГ: как непрощённые обиды запускают кортизоловую петлю, блокируют выздоровление и что такое прощение на самом деле.',
            keywords: 'хроническая обида, обида и невроз, прощение психосоматика, обида головокружение, как простить и выздороветь',
            module: 'Модуль 3: Мышление',
            paid: true,
        },
        {
            id: '76_daily_protocol',
            title: 'Твой день от подъёма до сна: собранный протокол',
            seoTitle: 'Ежедневный протокол при ПППГ — распорядок дня от подъёма до сна | Точка Опоры',
            description: 'Собранный протокол дня при ПППГ: утренняя релаксация по Джейкобсону, прогулка-экспозиция, вестибулярная гимнастика, тренировка, вечерний сброс и минимальный день на 15 минут.',
            keywords: 'протокол ПППГ, распорядок дня ПППГ, что делать каждый день при ПППГ, режим дня при головокружении, ежедневные упражнения ПППГ',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '77_recovery_roadmap',
            title: 'Маршрут выздоровления: чего ждать на каждом месяце',
            seoTitle: 'Маршрут выздоровления ПППГ — чего ждать на каждом месяце | Точка Опоры',
            description: 'Дорожная карта выздоровления от ПППГ по месяцам: от хаоса первого месяца и первых окон к откату третьего месяца, новой норме и полному выходу. Три честные метрики динамики.',
            keywords: 'ПППГ сколько длится, сроки выздоровления ПППГ, когда пройдёт ПППГ, ПППГ прогноз, этапы выздоровления ПППГ, откат ПППГ, ПППГ выздоровление',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '20_setback_anatomy',
            title: 'Анатомия отката',
            seoTitle: 'Откат при ПППГ — почему симптомы возвращаются | Точка Опоры',
            description: 'Откат (сетбэк) при ПППГ: почему симптомы возвращаются после улучшения, как не паниковать, стратегия поведения при откате.',
            keywords: 'откат ПППГ, сетбэк, возврат симптомов, ПППГ ухудшение, рецидив головокружение',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '21_storm_strategy',
            title: 'Стратегия «Шторм»',
            seoTitle: 'Стратегия Шторм при ПППГ — что делать в кризис | Точка Опоры',
            description: 'Стратегия «Шторм» при ПППГ: пошаговый алгоритм действий при остром приступе тревоги и головокружения. Как пережить худшие моменты.',
            keywords: 'ПППГ кризис, приступ головокружения, стратегия шторм, паническая атака, что делать головокружение',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '22_new_identity',
            title: 'Новая личность',
            seoTitle: 'Новая личность после ПППГ — кем вы станете | Точка Опоры',
            description: 'Новая личность после ПППГ: как болезнь меняет человека, обретение внутренней силы, новые ценности и жизнь без страха головокружения.',
            keywords: 'жизнь после ПППГ, выздоровление ПППГ, новая личность, трансформация, психологический рост',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '62_recovery_plateau',
            title: 'Выход на плато',
            seoTitle: 'Плато при выздоровлении от ПППГ — как убрать последние 20% шаткости | Точка Опоры',
            description: 'Почему выздоровление от ПППГ застревает на уровне «плюс-минус терпимо» (80%). Феномен хрустальной вазы, страх усталости, кофе, недосыпа и поездок. Протокол антихрупкости для выхода на 100%.',
            keywords: 'плато при неврозе, остаточная шаткость ПППГ, страх усталости, страх летать при ПППГ, антихрупкость нервной системы, как вылечить ПППГ до конца',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '98_sexuality_pppd',
            title: 'Секс и близость при ПППГ',
            seoTitle: 'Секс при ПППГ — как головокружение убивает близость и что делать | Точка Опоры',
            description: 'Секс и близость при ПППГ: почему либидо падает, как тревога блокирует возбуждение, связь с антидепрессантами и пошаговый протокол возврата интимности.',
            keywords: 'секс при ПППГ, либидо тревога, интимность и невроз, СИОЗС либидо, секс и головокружение',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '99_return_to_work',
            title: 'Возвращение на работу',
            seoTitle: 'Возвращение на работу при ПППГ — пошаговый план | Точка Опоры',
            description: 'Как вернуться на работу при ПППГ: пошаговый план адаптации, работа за монитором и в опенспейсе, переговоры с руководством без выгорания.',
            keywords: 'возвращение на работу ПППГ, ПППГ и работа, работа за компьютером ПППГ, больничный ПППГ, как работать с головокружением',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '23_farewell',
            title: 'Выход в жизнь',
            seoTitle: 'Выход в жизнь — заключение книги «Точка Опоры» | Точка Опоры',
            description: 'Заключительная глава: напутствие автора, закрепление результатов, жизнь без головокружения. Вы справились.',
            keywords: 'выздоровление ПППГ, финал книги, жизнь без головокружения, победа над ПППГ, заключение',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '29_loved_ones',
            title: 'Близкие и ПППГ',
            seoTitle: 'Близкие и ПППГ — как объяснить семье, что с вами происходит | Точка Опоры',
            description: 'Как объяснить близким, что такое ПППГ: почему фразы «не придумывай» ранят, как выстроить границы, памятка для родственников и партнёров.',
            keywords: 'близкие ПППГ, семья головокружение, как объяснить ПППГ, поддержка при неврозе, родственники тревога',
            module: 'Модуль 4: Выход',
            paid: true,
        },
        {
            id: '24_case_studies',
            title: 'Истории выздоровления',
            seoTitle: 'Истории выздоровления от ПППГ — 14 реальных кейсов с YouTube | Точка Опоры',
            description: '14 реальных историй людей, победивших ПППГ и хроническую шаткость (10 интервью + 4 хроники год спустя с канала @_PPPD): триггеры, переломные моменты, ссылки на видео и бесплатное аудио.',
            keywords: 'истории выздоровления ПППГ, кейсы ПППГ, победа над головокружением, отзывы ПППГ, кто вылечил ПППГ',
            module: 'Кейсы',
        },
        {
            id: '25_appendix',
            title: 'Приложения и материалы',
            seoTitle: 'Приложения к книге «Точка Опоры» — чек-листы, шкалы, материалы | Точка Опоры',
            description: 'Все материалы книги в одном месте: опросники HADS и DHI, трекер упражнений, памятка при приступе, ссылки на исследования.',
            keywords: 'материалы ПППГ, чек-листы головокружение, тесты ПППГ скачать, памятка ПППГ',
            module: 'Приложения',
            paid: true,
        },
        {
            id: 'audiobook',
            title: 'Аудиокнига «Точка Опоры»',
            seoTitle: 'Аудиокнига ПППГ «Точка Опоры» — слушать бесплатно онлайн',
            description: 'Слушать аудиокнигу «Точка Опоры» бесплатно онлайн: базовые главы в студийной озвучке о выходе из ПППГ, шаткости, невроза и психосоматики с удобным плейлистом.',
            keywords: 'аудиокнига ПППГ, слушать книгу Точка Опоры, аудиокнига психосоматика, аудиокнига невроз и головокружение, ПППГ слушать онлайн',
            module: 'Модуль 0: База',
            hidden: true,
        },
        {
            id: 'articles',
            title: 'Статьи о ПППГ и психосоматике',
            seoTitle: 'Статьи о ПППГ, головокружении и психосоматике — База знаний | Точка Опоры',
            description: 'Полная база бесплатных статей о ПППГ, психосоматике, симптомах невроза, диагностике и восстановлении нервной системы.',
            keywords: 'статьи ПППГ, база знаний ПППГ, психосоматика статьи, головокружение от нервов статьи, ВСД невроз разбор',
            module: 'Модуль 0: База',
            hidden: true,
        }
    ];

    // ── CHAPTERS EN ──
    const CHAPTERS_EN = [
        {
            id: '00_introduction',
            title: 'Introduction',
            seoTitle: 'PPPD Recovery Guide — Point of Support | Full Manual',
            description: 'Point of Support — a step-by-step evidence-based system for overcoming PPPD (Persistent Postural-Perceptual Dizziness). Maxim\'s story of 100% full recovery after BPPV. Free chapters.',
            keywords: 'PPPD, PPPD recovery, Persistent Postural-Perceptual Dizziness, chronic dizziness treatment, BPPV, visual vertigo, health anxiety, vestibular rehab',
            module: null,
        },
        {
            id: '41_psychosomatics',
            title: 'Psychosomatics: The Universal Key',
            seoTitle: 'Psychosomatics & Central Sensitization in PPPD | Point of Support',
            description: 'Psychosomatics in PPPD: why dizziness, throat tightness, neck pain, IBS, and tremors are all symptoms of a single overloaded autonomic nervous system. Central sensitization and evidence-based CBT protocols.',
            keywords: 'psychosomatics, central sensitization, PPPD psychosomatic, globus pharyngeus, autonomic dysregulation, CBT for dizziness, somatic symptom disorder',
            module: 'Module 0: Foundation',
        },
        {
            id: '01_what_is_pppg',
            title: 'What is PPPD',
            seoTitle: 'What is PPPD — Symptoms, Causes & Neurobiology | Point of Support',
            description: 'PPPD (Persistent Postural-Perceptual Dizziness, ICD-11: AB32.0): comprehensive symptom checklist, etiology, neuro-sensory mechanisms, difference from BPPV. Why unsteadiness is fully reversible.',
            keywords: 'what is PPPD, PPPD symptoms, PPPD causes, PPPD treatment, 3PD, functional dizziness, unsteadiness walking, brain fog, chronic dizziness',
            module: 'Module 0: Foundation',
        },
        {
            id: '02_medical_checkup',
            title: 'Closing the Clinic Door',
            seoTitle: 'Essential Diagnostic Checklist for PPPD & Dizziness | Point of Support',
            description: 'Complete medical workup checklist for chronic dizziness: MRI, vHIT, VNG, neurotologist evaluation. Why cervicogenic dizziness is usually a misdiagnosis and when to stop doctor shopping.',
            keywords: 'PPPD diagnostic tests, dizziness medical checkup, neurotologist, cervical dizziness myth, MRI for dizziness, doctor shopping anxiety',
            module: 'Module 0: Foundation',
        },
        {
            id: '03_baseline_tests',
            title: 'Point A & Progress Tracker',
            seoTitle: 'Point A & PPPD Progress Tracker — Holmes-Rahe Scale | Point of Support',
            description: 'Objective PPPD recovery tracking: why baseline shifting hides progress, interactive 12-month Holmes–Rahe stress inventory, and 90-day recovery log.',
            keywords: 'PPPD progress tracker, Holmes Rahe stress scale online, PPPD recovery milestones, dizziness baseline tracking',
            module: 'Module 0: Foundation',
        },
        {
            id: '57_secondary_gains',
            title: 'Secondary Gains of Illness',
            seoTitle: 'Secondary Gains in PPPD & Neurosis — Why the Brain Sabotages Recovery | Point of Support',
            description: 'Secondary gains in chronic dizziness and PPPD: how the subconscious uses illness as a protective shield, calculating the ROI of sickness, 5 psychological masks and recovery protocol.',
            keywords: 'secondary gains PPPD, why dizziness won\'t go away, subconscious sabotage recovery, psychosomatic secondary gain, functional dizziness psychology',
            module: 'Module 0: Foundation',
        },
        {
            id: '61_fear_of_death_insanity',
            title: 'Fear of Death & Insanity',
            seoTitle: 'Fear of Fainting, Dying & Going Crazy in PPPD & Panic | Point of Support',
            description: 'Why PPPD and panic trigger terrifying fears of fainting, stroke, or losing your mind. Hemodynamics of syncope vs panic, neurosis vs psychosis, and real-time defusal protocols.',
            keywords: 'fear of fainting dizziness, fear of going crazy anxiety, thanatophobia, lyssophobia, syncope vs panic attack, neurosis vs psychosis, PPPD fainting fear',
            module: 'Module 0: Foundation',
        },
        {
            id: '30_treatment_overview',
            title: 'PPPD Treatment Overview',
            seoTitle: 'Evidence-Based PPPD Treatment: The 5 Pillars | Point of Support',
            description: 'How to treat PPPD: 5 evidence-based modalities (Vestibular Rehabilitation, CBT/MCT, Graded Exposure, Exercise, SSRIs). What works, timeline, comprehensive guide.',
            keywords: 'PPPD treatment, how to cure PPPD, can PPPD be cured, vestibular rehabilitation therapy, CBT for dizziness, PPPD recovery timeline',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '31_chronic_dizziness',
            title: 'Chronic Non-Spinning Dizziness',
            seoTitle: 'Chronic Dizziness Causes: When It Is PPPD | Point of Support',
            description: 'Persistent non-spinning dizziness: causes, subtypes, when it indicates PPPD. Floating sensations, brain fog, rubber legs—how to reverse chronic disequilibrium.',
            keywords: 'chronic dizziness, constant unsteadiness, floating feeling, rubber legs, functional dizziness, chronic subjective dizziness',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '32_unsteadiness',
            title: 'Unsteadiness & Rubber Legs',
            seoTitle: 'Unsteadiness While Walking — Why Legs Feel Weak | Point of Support',
            description: 'Why you feel off-balance and unsteady while walking, why legs feel like jelly, floor feels unstable. Muscle stiffness mechanisms and how to regain stability.',
            keywords: 'unsteadiness walking, rubber legs, cotton wool legs, off balance walking, PPPD unsteadiness, balance anxiety',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '33_brain_fog',
            title: 'Brain Fog & Cognitive Drag',
            seoTitle: 'Brain Fog in PPPD — Causes & Cognitive Clarity | Point of Support',
            description: 'Why brain fog, heavy head pressure, and sluggish thinking occur in vestibular anxiety and PPPD. How cerebellar computational load creates cognitive fatigue.',
            keywords: 'brain fog dizziness, heavy head pressure, cognitive drag anxiety, vestibular brain fog, how to clear brain fog',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '34_cbt_for_dizziness',
            title: 'CBT for Chronic Dizziness',
            seoTitle: 'CBT for PPPD — Cognitive Behavioral Therapy Protocol | Point of Support',
            description: 'Cognitive Behavioral Therapy (CBT) and Metacognitive Therapy for dizziness and PPPD. How reframing catastrophic thoughts and eliminating avoidance cures symptoms.',
            keywords: 'CBT for PPPD, cognitive behavioral therapy dizziness, psychotherapy for vertigo, dizziness anxiety treatment',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '35_psychosomatic_dizziness',
            title: 'Psychogenic & Functional Dizziness',
            seoTitle: 'Psychosomatic Dizziness — Symptoms & Proven Cure | Point of Support',
            description: 'Psychosomatic (functional) dizziness: causes, symptoms, differential diagnosis from organic neurological disease. How to resolve stress-induced balance disorders.',
            keywords: 'psychogenic dizziness, functional dizziness, stress dizziness, anxiety vertigo, psychosomatic balance disorder',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '36_pppg_symptoms',
            title: 'PPPD Symptoms Checklist',
            seoTitle: 'PPPD Symptoms List — Full Diagnostic Checklist | Point of Support',
            description: 'All primary and secondary symptoms of PPPD: unsteadiness, brain fog, visual vertigo, derealization, muscle tension. Bárány Society diagnostic criteria.',
            keywords: 'PPPD symptoms checklist, 3PD signs, persistent dizziness symptoms, visual motion sensitivity, Barany society criteria',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '37_pppg_dizziness',
            title: 'PPPD vs. Vestibular Neuritis & BPPV',
            seoTitle: 'PPPD vs BPPV vs Vestibular Neuritis Explained | Point of Support',
            description: 'How acute vestibular triggers (BPPV, labyrinthitis, vestibular neuritis) transition into chronic PPPD. The neural compensation failure mechanism.',
            keywords: 'PPPD vs BPPV, vestibular neuritis PPPD, post vertigo unsteadiness, acute vestibular syndrome transition',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '38_pppg_mkb',
            title: 'PPPD in ICD-11 (AB32.0)',
            seoTitle: 'PPPD ICD-11 Code AB32.0 — Official Medical Classification | Point of Support',
            description: 'Official WHO classification of PPPD under ICD-11 code AB32.0. Historical taxonomy from Phobic Postural Vertigo to validated neuro-otology diagnosis.',
            keywords: 'PPPD ICD-11, AB32.0, PPPD diagnostic code, WHO vestibular classification, chronic subjective dizziness',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '39_pppg_what_is',
            title: 'PPPD Explained Simply',
            seoTitle: 'What is PPPD in Simple Terms — Plain English Guide | Point of Support',
            description: 'PPPD explained without confusing medical jargon: why it starts, how sensory weighting fails, why you will not fall, and how long recovery takes.',
            keywords: 'PPPD in simple terms, what is 3PD, persistent postural perceptual dizziness explained, plain English dizziness guide',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '40_derealization_pppg',
            title: 'Derealization in PPPD',
            seoTitle: 'Derealization in PPPD — Why Reality Feels Unreal | Point of Support',
            description: 'Derealization and depersonalization in PPPD: why the world looks two-dimensional or behind glass. Why it is a protective nervous system reflex, not psychosis.',
            keywords: 'derealization PPPD, depersonalization dizziness, brain fog derealization, world behind glass, dissociation anxiety',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '48_can_pppg_be_cured_alone',
            title: 'Can PPPD Be Cured on Your Own?',
            seoTitle: 'Can PPPD Be Cured on Your Own and Does It Go Away? | Point of Support',
            description: 'Can PPPD be cured independently, and does it resolve spontaneously? Recovery timeline, neuroplastic reversibility, and home rehabilitation protocols.',
            keywords: 'can PPPD be cured alone, does PPPD go away, how to recover from PPPD, PPPD prognosis, home vestibular rehabilitation',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '51_medications_for_pppg',
            title: 'Medications for PPPD',
            seoTitle: 'Medications for PPPD — What Actually Works (SSRIs vs Suppressants) | Point of Support',
            description: 'Evidence-based pharmacotherapy for PPPD: why nootropics fail, hazards of long-term benzodiazepine suppressants, and proven clinical benefits of SSRIs/SNRIs.',
            keywords: 'PPPD medications, SSRI for PPPD, phenazepam dizziness, best medication for 3PD, vestibular suppressants',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '52_dhi_hads_niigata_tests',
            title: 'DHI, HADS & Niigata Questionnaires',
            seoTitle: 'DHI, HADS & Niigata Questionnaires for PPPD — Diagnostic Scoring | Point of Support',
            description: 'Validated diagnostic scales for quantifying PPPD: Dizziness Handicap Inventory (DHI), Hospital Anxiety and Depression Scale (HADS), and Niigata PPPD questionnaire.',
            keywords: 'DHI questionnaire, DHI test online, PPPD severity questionnaire, HADS test, DHI score interpretation, Niigata questionnaire',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '53_cawthorne_cooksey_exercises',
            title: 'Cawthorne-Cooksey Vestibular Exercises',
            seoTitle: 'Cawthorne-Cooksey Exercises for PPPD — Protocol, Stages & Timeline | Point of Support',
            description: 'Cawthorne-Cooksey vestibular exercise protocol for PPPD: progression stages (seated, standing, moving), saccadic eye drills, and neural compensation timeline.',
            keywords: 'Cawthorne Cooksey exercises, VRT exercises PPPD, most effective vestibular exercise, saccade training, gaze stability drills',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '54_dppg_vs_pppg_difference',
            title: 'BPPV vs. PPPD Differences',
            seoTitle: 'BPPV vs PPPD — Differences and Why BPPV Triggers Chronic PPPD | Point of Support',
            description: 'Clinical distinctions between BPPV (otolith crystals) and PPPD (functional unsteadiness): symptoms, diagnostics, and why chronic dizziness persists post-Epley.',
            keywords: 'BPPV vs PPPD, difference between BPPV and 3PD, dizziness after BPPV, otoliths vs PPPD, post vertigo anxiety',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '55_pppg_work_disability_army',
            title: 'PPPD: Work, Disability & Driving',
            seoTitle: 'PPPD and Quality of Life — Work, Sick Leave, Driving & Disability | Point of Support',
            description: 'Navigating life with PPPD: computer screen visual fatigue, sick leave documentation, safe driving guidelines, and medical evaluations.',
            keywords: 'PPPD and work, PPPD sick leave, driving with PPPD, PPPD disability, living with chronic dizziness',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '63_psychosomatics_symptoms',
            title: 'Psychosomatic Symptoms: Full List',
            seoTitle: 'Psychosomatic Symptoms — Full List of Stress-Related Conditions | Point of Support',
            description: 'Complete list of psychosomatic symptoms: dizziness, lump in throat, heart palpitations, IBS, tremor, numbness, headache, back pain. Why all tests come back normal.',
            keywords: 'psychosomatic symptoms, psychosomatic illness, stress related symptoms, functional disorders list, central sensitization symptoms, somatic symptom disorder',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '64_lump_in_throat',
            title: 'Lump in the Throat from Anxiety',
            seoTitle: 'Lump in Throat from Anxiety — Globus Sensation Causes & Relief | Point of Support',
            description: 'Lump in the throat from anxiety and stress: why it feels like something is stuck, the globus sensation mechanism, connection to suppressed emotions and PPPD.',
            keywords: 'lump in throat psychosomatics, lump in throat anxiety, globus sensation, throat tightness anxiety, lump in throat stress, nervous lump throat',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '65_ibs_psychosomatics',
            title: 'IBS and Psychosomatics',
            seoTitle: 'IBS Psychosomatics — Irritable Bowel Syndrome from Stress | Point of Support',
            description: 'Irritable Bowel Syndrome (IBS) and psychosomatics: why stress causes abdominal pain, the gut-brain axis, vagus nerve connection, and evidence-based treatment.',
            keywords: 'IBS psychosomatics, irritable bowel syndrome stress, gut brain axis, nervous stomach, IBS anxiety, IBS treatment CBT',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '66_back_pain_psychosomatics',
            title: 'Back Pain from Stress',
            seoTitle: 'Back Pain Psychosomatics — Why Spine Is Not the Problem | Point of Support',
            description: 'Psychosomatic back and neck pain: why "osteochondrosis" is not the cause, chronic muscle spasm mechanism, connection to PPPD, and what actually helps.',
            keywords: 'back pain psychosomatics, neck pain from stress, psychosomatic back pain, tension myositis, muscle spasm stress, back pain anxiety',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '67_heart_anxiety',
            title: 'Nervous Tachycardia and Ectopic Beats',
            seoTitle: 'Nervous Tachycardia — Ectopic Beats, Cardiophobia and Anxiety | Point of Support',
            description: 'Tachycardia and ectopic beats from anxiety: why the heart pounds under stress, what adrenaline does to rhythm, why the cardiologist is right, and how to stop fearing your heart.',
            keywords: 'nervous tachycardia, ectopic beats anxiety, heart palpitations stress, cardiophobia, heart racing anxiety, palpitations psychosomatic, heart skipping beats anxiety',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '68_panic_attacks',
            title: 'Panic Attacks',
            seoTitle: 'Panic Attacks — Symptoms, Causes and How to Stop an Episode | Point of Support',
            description: 'Panic attacks: what happens in the body, second-by-second episode timeline, why panic cannot kill you. How to stop an attack in 5 minutes and the PPPD connection.',
            keywords: 'panic attacks, panic attack symptoms, what to do panic attack, panic attack treatment, panic attack causes, how to stop panic attack, panic attack dizziness, panic attacks PPPD',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '69_how_to_cure_psychosomatics',
            title: 'How to Cure Psychosomatics',
            seoTitle: 'How to Cure Psychosomatic Symptoms — Step-by-Step Recovery Plan | Point of Support',
            description: 'How to cure psychosomatic symptoms: 5-step protocol — stopping body scanning, muscle relaxation, breaking the adrenaline loop, exercise, and root cause work.',
            keywords: 'how to cure psychosomatics, psychosomatic treatment, functional disorder recovery, anxiety physical symptoms treatment, somatic symptom disorder cure',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '70_headache_psychosomatics',
            title: 'Tension Headache from Stress',
            seoTitle: 'Tension Headache from Stress — Psychosomatics and Treatment | Point of Support',
            description: 'Tension-type headache from stress: pressing pain in temples and occiput with normal MRI. Muscle spasm mechanism, PPPD connection, bruxism, and effective treatment.',
            keywords: 'tension headache, headache from stress, psychosomatic headache, pressure headache, headache anxiety, bruxism headache, muscle tension headache',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '71_tremor_numbness',
            title: 'Tremor and Numbness from Anxiety',
            seoTitle: 'Tremor and Numbness from Anxiety — Why Hands Shake and Go Numb | Point of Support',
            description: 'Tremor and numbness from anxiety: why hands shake, fingers go numb, and body tingles under stress. Fasciculations, hyperventilation, and difference from MS and ALS.',
            keywords: 'tremor from anxiety, numbness hands anxiety, tingling hands stress, internal tremor, fasciculations anxiety, hand shaking nervous, numbness psychosomatic',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '72_anxiety_physical_symptoms',
            title: 'Anxiety and Physical Symptoms',
            seoTitle: 'Anxiety Physical Symptoms — Why Your Body Reacts to Stress | Point of Support',
            description: 'Why anxiety causes real physical symptoms: palpitations, dizziness, numbness, chest pain, breathlessness. The neurophysiology of stress response and how to recover.',
            keywords: 'anxiety physical symptoms, physical symptoms of anxiety, somatic anxiety, autonomic dysfunction, stress physical symptoms, anxiety body symptoms',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '73_pppd_after_covid',
            title: 'PPPD After COVID',
            seoTitle: 'PPPD After COVID — Why Dizziness Persists After Coronavirus | Point of Support',
            description: 'Dizziness after COVID that won\'t go away? Three mechanisms of post-COVID PPPD: vestibular nerve, anxiety, and dysautonomia. What to do and how to recover.',
            keywords: 'PPPD after COVID, dizziness after COVID, post-COVID dizziness, long COVID dizziness, post-COVID PPPD, dysautonomia after COVID, chronic dizziness coronavirus',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '74_vsd_is_pppd',
            title: 'VSD Is Not a Real Diagnosis',
            seoTitle: 'VSD (Vegetovascular Dystonia) — The Diagnosis That Doesn\'t Exist | Point of Support',
            description: 'Vegetovascular dystonia (VSD) is not in the ICD. What it actually is: PPPD, GAD, panic disorder, or somatic symptom disorder. Why nootropics don\'t work.',
            keywords: 'VSD, vegetovascular dystonia, VSD not real diagnosis, VSD Russia, autonomic dysfunction anxiety, functional dizziness misdiagnosis',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '75_day_zero',
            title: 'Day Zero: First 24 Hours',
            seoTitle: 'What to Do When Diagnosed with PPPD — First 24 Hours | Point of Support',
            description: 'Just diagnosed with PPPD? What to do right now: three actions, three prohibitions, and an emergency stabilization protocol. First aid for your first day.',
            keywords: 'what to do PPPD, PPPD first steps, just diagnosed PPPD, PPPD emergency help, new PPPD diagnosis, how to cope PPPD',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '78_shortness_of_breath',
            title: 'Shortness of Breath from Anxiety',
            seoTitle: 'Shortness of Breath from Anxiety — Hyperventilation and Air Hunger | Point of Support',
            description: 'Can\'t take a deep breath? Hyperventilation syndrome from anxiety: why you feel air-starved with healthy lungs, CO2 mechanism, connection to PPPD and dizziness.',
            keywords: 'shortness of breath anxiety, air hunger, hyperventilation syndrome, can\'t breathe deeply anxiety, breathing difficulty stress, dyspnea psychosomatic, respiratory neurosis',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '79_blood_pressure_anxiety',
            title: 'Blood Pressure Spikes from Anxiety',
            seoTitle: 'Blood Pressure Spikes from Anxiety — White Coat Hypertension | Point of Support',
            description: 'Blood pressure spikes from stress and anxiety: why the monitor lies, white coat hypertension, the adrenaline loop and your blood pressure cuff. When it\'s not real hypertension.',
            keywords: 'blood pressure anxiety, blood pressure spikes stress, white coat hypertension, high blood pressure anxiety, blood pressure panic attack, blood pressure from stress',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '82_anger_at_doctors',
            title: 'Anger at Doctors',
            seoTitle: 'Anger at Doctors in PPPD — How to Forgive Medicine and Recover | Point of Support',
            description: 'Anger at doctors in PPPD: years of misdiagnosis, useless medications, "you are fine." Why forgiving doctors is necessary for your own recovery.',
            keywords: 'anger at doctors, doctors don\'t help, misdiagnosis, PPPD doctors, medical gaslighting, doctor dismissed symptoms, wrong diagnosis dizziness',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '84_stomach_neurosis',
            title: 'Stomach Neurosis and IBS from Anxiety',
            seoTitle: 'Nervous Stomach and IBS from Anxiety — Why the GI Doctor Finds Nothing | Point of Support',
            description: 'Functional dyspepsia and IBS as anxiety symptoms. The gut-brain axis, vagus nerve, serotonin. The same software bug as PPPD, just in a different organ.',
            keywords: 'nervous stomach, IBS anxiety, functional dyspepsia, gut brain axis, stomach from nerves, nausea anxiety, IBS stress, stomach neurosis',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '85_asthenia',
            title: 'Chronic Fatigue in Anxiety',
            seoTitle: 'Chronic Fatigue in Anxiety — Why Rest Doesn\'t Help | Point of Support',
            description: 'Chronic fatigue in anxiety disorders and PPPD: HPA axis dysregulation, cortisol flatline. Why you can\'t rest your way out of it and what to do instead.',
            keywords: 'chronic fatigue anxiety, fatigue neurosis, anxiety exhaustion, HPA axis fatigue, no energy anxiety, asthenia treatment, chronic fatigue stress',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '86_skin_neurosis',
            title: 'Itching and Skin Symptoms from Stress',
            seoTitle: 'Stress Itching and Skin Rashes from Anxiety — Psychosomatic Dermatology | Point of Support',
            description: 'Psychosomatic itching, hives, eczema from stress: histamine release, mast cell activation. When the dermatologist is right that "it\'s your nerves."',
            keywords: 'itching from stress, skin rash anxiety, hives stress, eczema anxiety, psychosomatic skin, nervous itching, neurodermatitis anxiety',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '87_chest_pain_anxiety',
            title: 'Chest Pain from Anxiety',
            seoTitle: 'Chest Pain from Anxiety — Why Your Heart Is Fine but Your Chest Hurts | Point of Support',
            description: 'Chest pain from anxiety: intercostal muscle spasm, precordial catch syndrome. Why the ECG is normal but you think you\'re dying. Red flags vs anxiety.',
            keywords: 'chest pain anxiety, heart pain anxiety, intercostal neuralgia, cardiac neurosis, chest tightness stress, precordial catch, ECG normal chest pain',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '91_children_teens_pppd',
            title: 'PPPD in Children and Teenagers',
            seoTitle: 'PPPD in Children and Teenagers — Symptoms and Treatment | Point of Support',
            description: 'PPPD in children and teenagers: why dizziness happens in schoolchildren, connection to bullying, exam anxiety, and social stress. Adapted treatment protocol for young patients.',
            keywords: 'PPPD in children, teenager dizziness, functional dizziness child, PPPD school, anxiety in teenagers dizziness',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '92_hormones_pregnancy',
            title: 'Hormones, Pregnancy and PPPD',
            seoTitle: 'PPPD and Hormones — Pregnancy, Menopause, Menstrual Cycle | Point of Support',
            description: 'How hormonal fluctuations (PMS, pregnancy, menopause) affect PPPD and dizziness. Estrogen, progesterone, and the vestibular system.',
            keywords: 'PPPD hormones, dizziness pregnancy, dizziness menstrual cycle, menopause dizziness, hormonal dizziness PPPD',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '93_osteochondrosis_myth',
            title: 'The Osteochondrosis Myth',
            seoTitle: 'Osteochondrosis Does Not Cause Dizziness — Debunking the Myth | Point of Support',
            description: 'Why cervical osteochondrosis is NOT a cause of dizziness. Evidence-based debunking: what MRI actually shows, where the real pain comes from, and what to do.',
            keywords: 'osteochondrosis myth, cervical osteochondrosis dizziness, osteochondrosis not real, neck pain and dizziness, cervical dizziness debunked',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '100_flying_mdds_pppd',
            title: 'Dizziness After Flying & Travel (MdDS vs. PPPD)',
            seoTitle: 'Dizziness After Flying, Trains & Boats: MdDS vs. PPPD Flight Protocol | Point of Support',
            description: 'Why the floor still rocks after a flight, train, or boat, whether flying with PPPD is safe, Mal de Débarquement Syndrome (MdDS) vs. PPPD comparison, and a step-by-step flight recovery protocol.',
            keywords: 'dizziness after flying, flying with PPPD, Mal de Debarquement Syndrome MdDS, rocking sensation after flight, land sickness after plane train boat, airplane ear pressure dizziness, how to fly with PPPD, post-flight unsteadiness',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '101_pppd_mimics',
            title: 'PPPD Mimics: MdDS, POTS & BVD — How to Tell Apart Without Panic',
            seoTitle: 'PPPD Mimics: MdDS, POTS & BVD — How to Tell Apart Without Panic | Point of Support',
            description: 'PPPD vs. MdDS, POTS, and Binocular Vision Dysfunction (BVD): why health anxiety mimics all three, why home self-tests mislead, and strict filter criteria without spiraling.',
            keywords: 'PPPD mimics, PPPD vs POTS, PPPD vs BVD, PPPD vs MdDS, binocular vision dysfunction dizziness, POTS vs anxiety heart rate standing, mal de debarquement vs PPPD, prism glasses PPPD, normal MRI still dizzy',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: '04_muscle_armor',
            title: 'Muscle Armor',
            seoTitle: 'Suboccipital Muscle Armor & Cervical Tension in PPPD | Point of Support',
            description: 'Muscle armor in PPPD: why the neck, shoulders, and jaw lock in chronic spasm. How altered proprioception distorts balance feedback and how to release tension.',
            keywords: 'muscle armor, suboccipital neck tension, cervical proprioception dizziness, neck spasms anxiety, somatic release',
            module: 'Module 1: The Body',
        },
        {
            id: '05_relaxation',
            title: 'Jacobson Progressive Relaxation',
            seoTitle: 'Jacobson Progressive Muscle Relaxation (PMR) Protocol | Point of Support',
            description: 'Step-by-step 16-muscle group Jacobson PMR protocol for discharging chronic neuromuscular tension in PPPD and anxiety. Resetting baseline tone in 20 minutes.',
            keywords: 'Jacobson relaxation, progressive muscle relaxation, PMR for anxiety, somatic down-regulation, muscle tension release',
            module: 'Module 1: The Body',
        },
        {
            id: '06_vestibular',
            title: 'Vestibular Rehabilitation Exercises',
            seoTitle: 'Vestibular Rehabilitation Therapy (VRT) for PPPD | Point of Support',
            description: 'Complete daily Vestibular Rehabilitation Therapy protocol: VOR x1/x2 gaze stabilization, saccades, smooth pursuit, and tandem balance drills.',
            keywords: 'vestibular rehabilitation exercises, VRT for PPPD, VOR x1 exercise, gaze stabilization, balance retraining drills',
            module: 'Module 1: The Body',
        },
        {
            id: '06b_biofeedback',
            title: 'Simulators: Recalibrating the Brain',
            seoTitle: 'Optokinetic Stimulation & Biofeedback in PPPD | Point of Support',
            description: 'Advanced VRT techniques: optokinetic stripe desensitization, saccadic trainers, HRV resonant breathing. Retraining sensory integration.',
            keywords: 'optokinetic stimulation, OKN desensitization, visual vertigo exercises, HRV breathing, biofeedback PPPD',
            module: 'Module 1: The Body',
        },
        {
            id: '07_neurophysiology_basics',
            title: 'Neurophysiology: Factory Settings',
            seoTitle: 'Neurophysiology of PPPD — How the Brain Creates Dizziness | Point of Support',
            description: 'How the vestibular nuclei, cerebellum, visual cortex, and proprioceptive sensors interact. Why the amygdala corrupts internal forward balance models.',
            keywords: 'neurophysiology of dizziness, vestibular nuclei, cerebellum forward model, sensory mismatch, PPPD brain mechanism',
            module: 'Module 1: The Body',
        },
        {
            id: '08_visual_dependence',
            title: 'Visual Dependence',
            seoTitle: 'Visual Dependence in PPPD — Overcoming Visual Vertigo | Point of Support',
            description: 'Visual dependence in PPPD: why grocery stores, shopping malls, and scrolling screens trigger disequilibrium. How to re-weight balance onto proprioception.',
            keywords: 'visual dependence PPPD, visual vertigo, supermarket dizziness, screen dizziness, sensory reweighting',
            module: 'Module 1: The Body',
        },
        {
            id: '26_sleep',
            title: 'Sleep and PPPD',
            seoTitle: 'Sleep Architecture & Morning Unsteadiness in PPPD | Point of Support',
            description: 'Sleep in PPPD: why insomnia strikes, why morning dizziness is at its worst, Cortisol Awakening Response (CAR), and evidence-based sleep hygiene.',
            keywords: 'sleep PPPD, morning dizziness, cortisol awakening response, insomnia anxiety, sleep hygiene vestibular',
            module: 'Module 1: The Body',
        },
        {
            id: '49_pppg_lying_down_rocking',
            title: 'PPPD Lying Down: Rocking Sensations in Bed',
            seoTitle: 'PPPD Lying Down: Why Your Bed Feels Like Waves | Point of Support',
            description: 'Why PPPD causes rocking or boat-like swaying in bed with eyes closed. Three-sensor mechanics, PPPD vs BPPV table, and the 5-step Bed Anchor night protocol.',
            keywords: 'PPPD lying down, rocking sensation in bed, dizziness lying down eyes closed, feeling like on a boat in bed, PPPD vs BPPV in bed, how to stop rocking sensation before sleep',
            module: 'Module 1: The Body',
        },
        {
            id: '44_attention_training',
            title: 'Attentional Focus Training',
            seoTitle: 'Attentional Focus & Concentration for PPPD & Anxiety — 7 Protocols | Point of Support',
            description: 'Rebuild concentration and stop body-scanning dizziness: Posner attention networks, Attention Residue, DMN vs CEN, plus 7 evidence-based protocols (Wells ATT, Open Focus, 60s Visual Anchor, 90/20 NSDR, 360° Radar).',
            keywords: 'attention training technique, ATT Wells, hyperfocus on symptoms, body scanning anxiety, metacognitive therapy attention',
            module: 'Module 1: The Body',
        },
        {
            id: '47_meditation',
            title: 'Meditation & Vagal Protocols',
            seoTitle: 'Somatic Meditation & Vagal Protocols for PPPD | Point of Support',
            description: 'Meditation in PPPD: why traditional mindfulness can trigger panic (Relaxation-Induced Anxiety), how Open-Focus and NSDR calm the nervous system.',
            keywords: 'meditation for PPPD, NSDR protocol, relaxation induced anxiety, vagus nerve regulation, open focus meditation',
            module: 'Module 1: The Body',
        },
        {
            id: '88_quick_anxiety_relief',
            title: 'Quick Anxiety Relief: First-Aid Kit',
            seoTitle: 'Quick Anxiety Relief: 3-Minute First-Aid Kit | Point of Support',
            description: '4 physiology-based tools to calm acute anxiety and PPPD spikes in 2–3 minutes: physiological sigh, cold water, grounding, Jacobson reset & safety limits.',
            keywords: 'quick anxiety relief, how to stop anxiety fast, calm panic attack without pills, physiological sigh, 5-4-3-2-1 grounding PPPD, mammalian dive reflex, express Jacobson relaxation, anxiety first aid kit',
            module: 'Module 1: The Body',
        },
        // Paid chapters
        {
            id: '09_adrenaline_loop',
            title: 'The Adrenaline Loop',
            seoTitle: 'The Adrenaline Loop in PPPD — Breaking the Vicious Cycle | Point of Support',
            description: 'The adrenaline feedback loop in PPPD: how catastrophic thoughts trigger epinephrine spikes, amplify dizziness, and how neutral appraisal breaks the cycle.',
            keywords: 'adrenaline loop, anxiety dizziness cycle, epinephrine surge, panic vertigo loop, neutral appraisal',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '10_cas_trap',
            title: 'The CAS Trap',
            seoTitle: 'Cognitive Attentional Syndrome (CAS) in PPPD | Point of Support',
            description: 'Cognitive Attentional Syndrome (CAS) in PPPD: how rumination, threat monitoring, and safety behaviors sustain chronic symptoms. Metacognitive approach.',
            keywords: 'CAS syndrome, cognitive attentional syndrome, PPPD rumination, symptom monitoring, safety behaviors',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '11_hypochondria',
            title: 'Health Anxiety & Hypochondria',
            seoTitle: 'Health Anxiety & Hypochondria in Chronic Dizziness | Point of Support',
            description: 'Health anxiety in PPPD: why fear of serious neurological disease fuels symptoms, how to stop Googling diagnoses, and tolerate somatic uncertainty.',
            keywords: 'health anxiety PPPD, hypochondria dizziness, cyberchondria, fear of neurological disease, reassurance addiction',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '12_exposure',
            title: 'Graded Exposure Therapy',
            seoTitle: 'Graded In-Vivo Exposure Therapy for PPPD | Point of Support',
            description: 'Graded exposure in PPPD: systematically returning to feared environments (supermarkets, public transit, crowds) to eliminate agoraphobia and avoidance.',
            keywords: 'graded exposure PPPD, in vivo exposure, overcoming avoidance, agoraphobia dizziness, SUDS scale exposure',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '94_supermarket_metro',
            title: 'Supermarkets, Subways, and Malls: How to Reclaim These Places',
            seoTitle: 'Dizziness in Supermarkets, Subways & Malls with PPPD — Recovery Protocol | Point of Support',
            description: 'Why PPPD dizziness flares in grocery stores, checkout lines, subway escalators, and shopping malls. The Forest Trail Paradox, 3-Minute Store Protocol, and 3 everyday exposure ladders.',
            keywords: 'dizziness in supermarket PPPD, supermarket vertigo, subway dizziness escalator, shopping mall dizziness, checkout line swaying PPPD, visual dependence, optokinetic overload, graded exposure supermarket',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '50_how_to_walk_alone_agoraphobia',
            title: 'Agoraphobia: How to Walk Alone (Step-by-Step Protocol)',
            seoTitle: 'Agoraphobia with PPPD: How to Walk Alone Again (Protocol) | Point of Support',
            description: 'How to overcome agoraphobia and fear of walking alone with PPPD. The Invisible Leash effect, Rubber Band Protocol (+30 calm steps), 6-rung solo walking ladder, and 14-day companion detachment.',
            keywords: 'agoraphobia PPPD, how to walk alone with PPPD, fear of walking alone dizziness, PPPD agoraphobia protocol, walking alone anxiety dizziness, rubber band turnaround exposure, safe person detachment',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '90_driving_pppd',
            title: 'Driving with PPPD: Returning Behind the Wheel',
            seoTitle: 'Driving with PPPD: Step-by-Step Protocol to Drive Again | Point of Support',
            description: 'How to return to driving with PPPD: why optic flow and red lights trigger waves, the 4-step in-traffic protocol, 6-rung driving ladder from parking lot to highway, and dropping driving crutches.',
            keywords: 'driving with PPPD, dizziness while driving anxiety, red light illusion PPPD, optic flow vertigo driving, fear of driving bridges highway, graded driving exposure ladder, PPPD behind the wheel',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '59_safety_crutches',
            title: 'Safety Crutches',
            seoTitle: 'Safety Behaviors & Crutches in PPPD — Why the Final 20% Lingers | Point of Support',
            description: 'How emergency pills in your pocket, water bottles, sunglasses, and gripping shopping carts block amygdala inhibitory learning in PPPD. Paul Salkovskis\' model and 14-day disarmament protocol.',
            keywords: 'safety behaviors PPPD, subtle avoidance anxiety, pocket pills panic, inhibitory learning exposure, why PPPD plateaus at 80 percent',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '13_sport',
            title: 'Exercise & Cardiovascular Reset',
            seoTitle: 'Exercise & Physical Activity for PPPD Recovery | Point of Support',
            description: 'Physical exercise in PPPD: safe movement progressions, walking protocols, and cardiovascular reloading as essential neuroplastic medicine.',
            keywords: 'exercise PPPD, physical activity dizziness, walking for vestibular recovery, aerobic reset balance',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '42_vestibular_migraine',
            title: 'Vestibular Migraine & PPPD',
            seoTitle: 'Vestibular Migraine & PPPD Continuum — Treatment Guide | Point of Support',
            description: 'Vestibular Migraine and PPPD: how stress lowers migraine thresholds, silent migraines without headache, SEEDS lifestyle protocol.',
            keywords: 'vestibular migraine, silent migraine dizziness, PPPD migraine overlap, CGRP, migraine lifestyle protocol',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '27_depersonalization',
            title: 'Derealization and Depersonalization',
            seoTitle: 'Derealization & Depersonalization in Vestibular Trauma | Point of Support',
            description: 'Derealization and depersonalization in PPPD: why reality feels disconnected, the dorsal vagal shutdown reflex, and 5-4-3-2-1 grounding protocols.',
            keywords: 'derealization depersonalization, DPDR dizziness, dissociation anxiety, 54321 grounding technique, dorsal vagus',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '43_ptsd_emdr',
            title: 'Medical PTSD & EMDR Protocols',
            seoTitle: 'Medical PTSD & Bilateral EMDR Protocols in PPPD | Point of Support',
            description: 'PTSD from the initial vertigo attack: how traumatic vestibular memories become trapped in the amygdala. Bilateral stimulation (EMDR) protocol.',
            keywords: 'PTSD PPPD, EMDR dizziness, vertigo trauma, bilateral stimulation, butterfly hug technique, medical PTSD',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '58_symptom_migration',
            title: 'Symptom Migration',
            seoTitle: 'Symptom Migration in PPPD — Throat Tightness, Palpitations & IBS | Point of Support',
            description: 'Why receding dizziness gets replaced by skipped heartbeats, globus pharyngeus (lump in throat), air hunger, tinnitus, or IBS. Insular cortex, vagus nerve neurobiology, and the Mask Reset protocol.',
            keywords: 'symptom migration anxiety, somatic shifting PPPD, lump in throat dizziness, ectopic heartbeats anxiety, vagus nerve symptoms, air hunger',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '89_tinnitus',
            title: 'Tinnitus (Ringing in the Ears) with PPPD and Anxiety',
            seoTitle: 'Tinnitus with PPPD & Anxiety: Phantom Signal & Habituation | Point of Support',
            description: 'Why your ears ring despite a clean audiogram in PPPD: central auditory gain, somatosensory jaw/neck muscle armor, sound mixing point, and the 4-week tinnitus desensitization protocol.',
            keywords: 'tinnitus PPPD, ringing in ears anxiety, tinnitus normal audiogram, central auditory gain, somatosensory tinnitus jaw neck, tinnitus habituation protocol, mixing point sound therapy',
            module: 'Module 2: The Battery',
            paid: true,
        },
        {
            id: '14_neuroplasticity',
            title: 'Neuroplasticity in Practice',
            seoTitle: 'Applied Neuroplasticity in PPPD — Rewiring the Brain | Point of Support',
            description: 'Neuroplasticity in PPPD: Hebb\'s law, how the brain creates and dissolves balance pathways, paving new neural highways of stability.',
            keywords: 'neuroplasticity PPPD, rewiring the brain, Hebbs law balance, synaptic plasticity dizziness, neural pathways',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '15_metacognition',
            title: 'Metacognitive Therapy',
            seoTitle: 'Metacognitive Therapy (MCT) for PPPD — Detached Mindfulness | Point of Support',
            description: 'Metacognitive Therapy for PPPD: how to stop debating thoughts, release conscious balance control, and master detached mindfulness (Passing Trains).',
            keywords: 'metacognitive therapy PPPD, MCT Adrian Wells, detached mindfulness, letting go of control, passing trains metaphor',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '83_obsessive_thoughts',
            title: 'Obsessive Thoughts and OCD with PPPD',
            seoTitle: 'Obsessive Thoughts & Sensorimotor OCD with PPPD — Breaking the Loop | Point of Support',
            description: 'Health anxiety rumination, sensorimotor OCD, and 5 hidden mental compulsions in PPPD: why thought suppression backfires and the 4-step MCT + ERP protocol to shut down the loop.',
            keywords: 'obsessive thoughts PPPD, sensorimotor OCD dizziness, somatic OCD balance, health OCD intrusive thoughts, mental compulsions reassurance, MCT ERP protocol PPPD',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '16_cognitive_distortions',
            title: 'Cognitive Distortions',
            seoTitle: 'Cognitive Distortions in Chronic Illness & Dizziness | Point of Support',
            description: 'Cognitive traps in PPPD: catastrophizing, emotional reasoning, black-and-white thinking. How to execute the ABCDE cognitive audit.',
            keywords: 'cognitive distortions dizziness, catastrophizing PPPD, emotional reasoning, ABCDE cognitive audit, CBT thinking errors',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '17_root_causes',
            title: 'Root Causes & Perfectionism',
            seoTitle: 'Root Causes of PPPD — Perfectionism & Chronic Stress | Point of Support',
            description: 'Underlying psychological drivers of PPPD: perfectionism, hyper-responsibility, conflict avoidance, and the neurosis of control.',
            keywords: 'root causes PPPD, perfectionism dizziness, hyper responsibility anxiety, somatic burnout, why did I get PPPD',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '18_ego',
            title: 'Ego & The Patient Identity',
            seoTitle: 'Ego & The Patient Identity in Chronic Vestibular Illness | Point of Support',
            description: 'The ego in PPPD: how the false identity of a "sick person" prevents full healing, and how to step into the sovereign recovered self.',
            keywords: 'patient identity, ego chronic illness, secondary gains illness, overcoming sick role, psychological recovery',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '19_inner_child',
            title: 'The Inner Child & Somatic Safety',
            seoTitle: 'The Inner Child & Somatic Safety in Vestibular Healing | Point of Support',
            description: 'Internal Family Systems (IFS) and the terrified inner child driving amygdala panic. The Reliable Adult protocol for emotional regulation.',
            keywords: 'inner child healing, IFS somatic therapy, emotional safety anxiety, reliable adult protocol, self compassion',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '28_suppressed_emotions',
            title: 'Suppressed Emotions & TMS',
            seoTitle: 'Suppressed Emotions & Sarno\'s TMS in PPPD | Point of Support',
            description: 'How suppressed anger, grief, and shame convert into neuromuscular spasm and dizziness. Dr. John Sarno\'s TMS framework and uncensored writing.',
            keywords: 'suppressed emotions PPPD, John Sarno TMS, psychosomatic anger, somatic symptom release, emotional writing',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '80_shame_of_illness',
            title: 'The Shame of Illness: Why You Hide Your Dizziness',
            seoTitle: 'The Shame of Illness in PPPD — Why You Hide Your Dizziness | Point of Support',
            description: 'Shame in PPPD: why invisible dizziness alongside clean labs traps you in acting healthy, how shame amplifies swaying via cortisol, 4 traps, and 3 honest scripts.',
            keywords: 'shame of illness, invisible illness shame, PPPD shame, hiding symptoms, psychosomatic shame, chronic illness shame',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '81_grief_healthy_life',
            title: 'Grieving Your Healthy Life: How to Mourn the Person You Used to Be',
            seoTitle: 'Grieving Your Healthy Life — Processing Loss in PPPD | Point of Support',
            description: 'Grief in PPPD: the 5 stages of processing loss, why the past feels idealized, healthy grief vs. stuck self-pity, and the "Before and After" letter.',
            keywords: 'grief chronic illness, loss of health, accepting illness, 5 stages grief PPPD, mourning health, chronic illness grief, PPPD acceptance',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '46_victim_state',
            title: 'Exiting the Victim State',
            seoTitle: 'Overcoming Learned Helplessness & The Victim State | Point of Support',
            description: 'How the victim position sustains chronic dizziness: Seligman\'s learned helplessness, dorsal vagal freeze, secondary gains, and radical ownership.',
            keywords: 'victim mindset, learned helplessness, radical ownership PPPD, Karpman triangle, locus of control',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '45_shadow_work',
            title: 'Shadow Work & Healthy Boundaries',
            seoTitle: 'Shadow Work & Healthy Boundaries in Somatic Healing | Point of Support',
            description: 'Integrating the shadow: how suppressed assertiveness, people-pleasing, and inability to say "no" lock the body in autonomic tension.',
            keywords: 'shadow work Jung, healthy boundaries anxiety, people pleasing burnout, somatic assertiveness, say no without guilt',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '56_mental_boundaries',
            title: 'Mental Boundaries of Consciousness',
            seoTitle: 'Mental Boundaries & Blind Spots in PPPD & Neurosis | Point of Support',
            description: 'Mental boundaries of consciousness in PPPD and anxiety: why the brain seeks physical damage, ego defense barriers, functional anosognosia, somatic alibis, and 5 steps to break through denial.',
            keywords: 'mental boundaries, denial in illness, cognitive blind spot, neurosis denial, why I dont believe its anxiety, somatization, somatic alibi, ego defense, PPPD causes',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '60_good_person_syndrome',
            title: 'The "Good Person" Syndrome',
            seoTitle: 'The "Good Person" Syndrome in PPPD — People-Pleasing, Guilt & Boundaries | Point of Support',
            description: 'How chronic people-pleasing (the Fawn response), fear of conflict, and suppressed auto-aggression lock the suboccipital neck muscles and fuel PPPD dizziness. Assertiveness & boundary protocol.',
            keywords: 'people pleasing dizziness, fawn response anxiety, inability to say no psychosomatic, auto aggression neurosis, healthy boundaries PPPD',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '95_codependency_pppd',
            title: 'Codependency and PPPD',
            seoTitle: 'Codependency in PPPD — When a Partner Becomes a Safety Crutch | Point of Support',
            description: 'Codependency and PPPD: how partner overprotection, anxious enabling, and using a loved one as a living safety crutch stall vestibular recovery.',
            keywords: 'codependency PPPD, codependent relationships dizziness, partner safety crutch, overprotection anxiety, codependency recovery',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '97_forgiveness_resentment',
            title: 'Chronic Resentment and Forgiveness',
            seoTitle: 'Chronic Resentment — How Unforgiven Pain Fuels PPPD | Point of Support',
            description: 'Chronic resentment and PPPD: how unforgiven grudges trigger cortisol loops, block recovery, and what forgiveness actually means neurologically.',
            keywords: 'chronic resentment, resentment neurosis, forgiveness psychosomatics, resentment dizziness, how to forgive and heal',
            module: 'Module 3: Mindset',
            paid: true,
        },
        {
            id: '76_daily_protocol',
            title: 'Your Day from Wake-Up to Sleep: The Complete Protocol',
            seoTitle: 'Daily PPPD Protocol — From Morning to Night Routine | Point of Support',
            description: 'Assembled daily protocol for PPPD: morning Jacobson release, exposure walk, vestibular drills, cardio, evening downshift, and the 15-minute Minimum Day.',
            keywords: 'PPPD daily protocol, PPPD daily routine, what to do every day PPPD, PPPD schedule, daily exercises PPPD, PPPD recovery routine',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '77_recovery_roadmap',
            title: 'Recovery Roadmap: What to Expect Each Month',
            seoTitle: 'PPPD Recovery Timeline — What to Expect Each Month | Point of Support',
            description: 'PPPD recovery roadmap by month: from month-one chaos and month-two windows through the month-three setback, new normal, and full exit, with three honest progress metrics.',
            keywords: 'PPPD recovery timeline, how long PPPD lasts, PPPD prognosis, PPPD recovery stages, PPPD setback, PPPD recovery time, when does PPPD go away',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '20_setback_anatomy',
            title: 'Anatomy of a Setback',
            seoTitle: 'Anatomy of a Setback in PPPD — Why Flare-ups Happen | Point of Support',
            description: 'Setbacks in PPPD: why symptoms flare after improvement, extinction bursts, why it is NOT a reset, and the 4-step setback protocol.',
            keywords: 'PPPD setback, dizziness flare up, extinction burst, symptom regression, recovery non linear',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '21_storm_strategy',
            title: 'The "Storm" Protocol',
            seoTitle: 'The "Storm" Protocol — Frankl\'s Paradoxical Intention | Point of Support',
            description: 'Step-by-step emergency protocol during acute symptom surges. Viktor Frankl\'s paradoxical intention: welcoming dizziness to extinguish panic.',
            keywords: 'storm strategy PPPD, acute dizziness protocol, paradoxical intention, panic surrender technique, vertigo emergency',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '22_new_identity',
            title: 'The New Identity',
            seoTitle: 'The New Identity After PPPD — Life Beyond Dizziness | Point of Support',
            description: 'Life after recovery: how enduring and conquering PPPD transforms resilience, emotional boundaries, and lifelong biological health.',
            keywords: 'life after PPPD, full recovery dizziness, post traumatic growth, upgraded identity, emotional freedom',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '62_recovery_plateau',
            title: 'Breaking the Recovery Plateau',
            seoTitle: 'Breaking the PPPD Recovery Plateau — From 80% to 100% Remission | Point of Support',
            description: 'Why PPPD recovery stalls in the "good enough" 80% plateau. Overcoming the porcelain vase mindset, fear of fatigue, caffeine, poor sleep, and travel through nervous system antifragility.',
            keywords: 'PPPD recovery plateau, residual dizziness 80 percent, fear of fatigue anxiety, antifragility nervous system, full remission PPPD',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '98_sexuality_pppd',
            title: 'Sex and Intimacy with PPPD',
            seoTitle: 'Sex with PPPD — How Dizziness Kills Intimacy and What to Do | Point of Support',
            description: 'Sex and intimacy with PPPD: why libido drops, how anxiety blocks arousal, SSRI side effects, and a step-by-step protocol for restoring closeness.',
            keywords: 'sex with PPPD, libido anxiety, intimacy neurosis, SSRI libido, sex and dizziness, intimacy recovery',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '99_return_to_work',
            title: 'Returning to Work with PPPD',
            seoTitle: 'Returning to Work with PPPD — Step-by-Step Plan | Point of Support',
            description: 'How to return to work with PPPD: step-by-step reintegration plan, handling screens and open-plan offices, and pacing your workday without crashing.',
            keywords: 'returning to work PPPD, PPPD and work, computer work PPPD, back to work dizziness, work reintegration plan',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '23_farewell',
            title: 'Stepping Out Into the World',
            seoTitle: 'Stepping Out Into the World — Author\'s Final Chapter | Point of Support',
            description: 'Final chapter: author\'s message, lifelong principles of biological stability, and reclaiming your life. You have made it.',
            keywords: 'PPPD recovery conclusion, final message, living without dizziness, reclaimed life, author conclusion',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '29_loved_ones',
            title: 'Loved Ones & PPPD',
            seoTitle: 'Explaining PPPD to Family & Loved Ones | Point of Support',
            description: 'How to explain invisible vestibular illness to partners and friends. Why "just relax" hurts, establishing healthy boundaries and communication cues.',
            keywords: 'PPPD family guide, explaining invisible illness, dizziness support partner, communication boundaries',
            module: 'Module 4: Recovery',
            paid: true,
        },
        {
            id: '24_case_studies',
            title: 'Recovery Case Studies',
            seoTitle: 'Real PPPD Recovery Stories — 14 Documented Case Studies | Point of Support',
            description: '14 real recovery stories from the @_PPPD YouTube channel (10 full interviews + 4 one-year-later follow-ups): triggers, turning points, video links, and 34 min of free audio.',
            keywords: 'PPPD recovery stories, case studies dizziness, success stories PPPD, full recovery reviews, recovered from PPPD',
            module: 'Case Studies',
        },
        {
            id: '25_appendix',
            title: 'Appendices & Scales',
            seoTitle: 'Appendices, Printable Worksheets & DHI/HADS Forms | Point of Support',
            description: 'All companion materials in one place: printable DHI and HADS forms, daily habit trackers, and emergency wallet cards.',
            keywords: 'PPPD worksheets, DHI PDF form, HADS PDF form, dizziness habit tracker, emergency wallet card',
            module: 'Appendices',
            paid: true,
        },
        {
            id: 'audiobook',
            title: 'Free Audiobook',
            seoTitle: 'PPPD Audiobook “Point of Support” — Stream Free Chapters Online',
            description: 'Stream the free “Point of Support” PPPD recovery audiobook online (19 free chapters, 5 hours 11 minutes, including real recovery stories). Evidence-based guide to overcoming chronic dizziness and anxiety.',
            keywords: 'PPPD audiobook, Point of Support audiobook, chronic dizziness audiobook free, psychosomatic recovery audio, vestibular rehab audiobook',
            module: 'Module 0: Foundation',
            hidden: true,
        },
        {
            id: 'articles',
            title: 'PPPD & Psychosomatics Articles',
            seoTitle: 'PPPD & Psychosomatic Dizziness Articles — Knowledge Base | Point of Support',
            description: 'Complete library of free evidence-based articles covering PPPD symptoms, psychosomatic signs, diagnostics, and recovery answers.',
            keywords: 'PPPD articles, dizziness guides, psychosomatic symptoms library, chronic unsteadiness FAQ',
            module: 'Module 0: Foundation',
            hidden: true,
        }
    ];

    const dateISO = new Date().toISOString().split('T')[0];

    // Escape HTML attribute quotes safely & trim overlong SEO titles (>68 chars) without losing keywords
    function escAttr(str) {
        return String(str || '').replace(/&(?!(?:amp|quot|apos|lt|gt|#\d+);)/g, '&amp;').replace(/"/g, '&quot;');
    }

    function fitSeoTitle(rawTitle) {
        let t = String(rawTitle || '').trim();
        if (t.length <= 68) return t;
        t = t.replace(/\s*\|\s*(?:Точка Опоры|Point of Support)$/i, '').trim();
        if (t.length <= 68) return t;
        // Trim cleanly at word boundary if still > 68
        const cut = t.slice(0, 66);
        const lastSpace = cut.lastIndexOf(' ');
        return (lastSpace > 40 ? cut.slice(0, lastSpace).replace(/[—–:,;-]+$/, '') : cut) + '…';
    }

    function fitMetaDesc(rawDesc, chapterTitle, isEn) {
        let d = String(rawDesc || '').trim();
        if (d.length < 70) {
            d += isEn
                ? ` Evidence-based PPPD recovery protocol from "Point of Support" (${chapterTitle}).`
                : ` Доказательный протокол выхода из ПППГ и невроза из книги «Точка Опоры» (${chapterTitle}).`;
        }
        if (d.length > 168) {
            const cut = d.slice(0, 165);
            const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
            if (lastDot > 95) return cut.slice(0, lastDot + 1);
            const lastSpace = cut.lastIndexOf(' ');
            return (lastSpace > 110 ? cut.slice(0, lastSpace).replace(/[,;:-]+$/, '') : cut) + '…';
        }
        return d;
    }

    function wrapTables(html) {
        return String(html || '')
            .replace(/<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>|\n)?/gi, function(_, tag) {
                var labels = { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution' };
                var u = tag.toUpperCase();
                return '<p><strong>' + (labels[u] || u) + ':</strong> ';
            })
            .replace(/<table[\s>]/gi, '<div class="table-wrap">$&')
            .replace(/<\/table>/gi, '</table></div>');
    }

    // Direct browser card checkout URLs for EN (https://web.tribute.tg/p/...); falls back to direct contact until pasted
    const EN_CHECKOUT_URLS = {
        book: 'https://web.tribute.tg/p/NNi',
        bundle: '',
        call: ''
    };

    // Helper to build checkout / contact URLs (non-medical educational compliance on EN)
    function getContactLinks(isEn, contextTitle) {
        const ctx = contextTitle ? ` (${contextTitle})` : '';
        if (isEn) {
            return {
                bookTg: EN_CHECKOUT_URLS.book || `https://t.me/Hmjim?text=${encodeURIComponent(`Hi Maxim! I want a lifetime license key to the "Point of Support" digital e-book ($99)${ctx}.`)}`,
                bookBtnLabel: EN_CHECKOUT_URLS.book ? 'Pay by Card / Crypto ($99) →' : 'Get Access Key via Telegram →',
                bundleTg: EN_CHECKOUT_URLS.bundle || `https://t.me/Hmjim?text=${encodeURIComponent(`Hi Maxim! I want to purchase the Year-End VIP "Full E-Book + 60-Min 1-on-1 Mentoring" bundle ($199 instead of $299)${ctx}.`)}`,
                bundleBtnLabel: EN_CHECKOUT_URLS.bundle ? 'Buy Book + 1-on-1 Call ($199) →' : 'Get Book + 1-on-1 Bundle ($199) →',
                consultTg: EN_CHECKOUT_URLS.call || `https://t.me/Hmjim?text=${encodeURIComponent(`Hi Maxim! I want to book a 60-min 1-on-1 personal mentoring call at the Year-End price ($150 instead of $200)${ctx}.`)}`,
                consultMail: `mailto:fhmjim@gmail.com?subject=${encodeURIComponent('Point of Support — Access Key ($99) / 1-on-1 Call ($150)')}&body=${encodeURIComponent(`Hi Maxim,\n\nI am writing from pppd.tech${ctx}. I would like to get: `)}`
            };
        }
        return {
            bookTg: `https://t.me/Hmjim?text=${encodeURIComponent(`Привет, Максим! Хочу забрать бессрочный доступ к книге «Точка Опоры» + PDF по новогодней цене 5 000 ₽ (вместо 7 500 ₽)${ctx}. Пришли реквизиты СБП.`)}`,
            bundleTg: `https://t.me/Hmjim?text=${encodeURIComponent(`Привет, Максим! Хочу забрать новогодний VIP-пакет «Полная книга + Личный разбор 1 час» за 9 900 ₽ (вместо 14 900 ₽)${ctx}. Пришли реквизиты СБП.`)}`,
            consultTg: `https://t.me/Hmjim?text=${encodeURIComponent(`Привет, Максим! Хочу записаться на ПЛАТНУЮ личную консультацию по новогодней цене 7 500 ₽ / час (вместо 10 000 ₽)${ctx}.`)}`,
            maxUrl: 'https://max.ru/u/f9LHodD0cOK99TnsJAEXE_g24SCeGsQlkAfccI-5wA5uxzDMTHnJ-WOPDw0',
            consultMail: `mailto:fhmjim@gmail.com?subject=${encodeURIComponent('Точка Опоры — книга (5 000 ₽) / пакет (9 900 ₽) / консультация (7 500 ₽)')}&body=${encodeURIComponent(`Привет, Максим!\n\nПишу с сайта pppd.tech${ctx}. Хочу оплатить: `)}`
        };
    }

    // Premium 4-Tab Clinical Diagnostic Suite (DHI 25q + HADS 14q + Niigata NPQ 12q + Paid-Explicit Summary)
    function injectClinicalTestsSuite(htmlContent, isEn) {
        const dhiItems = isEn ? [
            [0, '1. Does looking up increase your dizziness or unsteadiness?'],
            [1, '2. Because of your problem, do you feel frustrated?'],
            [2, '3. Because of your problem, do you restrict your business or recreational travel?'],
            [0, '4. Does walking down the aisle of a supermarket increase your problem?'],
            [2, '5. Because of your problem, do you have difficulty getting into or out of bed?'],
            [2, '6. Does your problem significantly restrict your participation in social activities (dinner, movies, parties)?'],
            [2, '7. Because of your problem, do you have difficulty reading?'],
            [0, '8. Does performing more ambitious activities such as sports, dancing, or household chores increase your problem?'],
            [1, '9. Because of your problem, are you afraid to leave your home without having someone accompany you?'],
            [1, '10. Because of your problem, have you been embarrassed in front of others?'],
            [0, '11. Do quick movements of your head increase your problem?'],
            [2, '12. Because of your problem, do you avoid heights or stairs?'],
            [0, '13. Does turning over in bed increase your problem?'],
            [2, '14. Because of your problem, is it difficult for you to do strenuous housework or yard work?'],
            [1, '15. Because of your problem, are you afraid people may think you are intoxicated?'],
            [2, '16. Because of your problem, is it difficult for you to go for a walk by yourself?'],
            [0, '17. Does walking down a sidewalk increase your problem?'],
            [1, '18. Because of your problem, is it difficult for you to concentrate?'],
            [2, '19. Because of your problem, is it difficult for you to walk around your house in the dark?'],
            [1, '20. Because of your problem, are you afraid to stay home alone?'],
            [1, '21. Because of your problem, do you feel handicapped or broken?'],
            [1, '22. Has your problem placed stress on your relationships with family or friends?'],
            [1, '23. Because of your problem, do you feel depressed or down?'],
            [2, '24. Does your problem interfere with your job or household responsibilities?'],
            [0, '25. Does bending over increase your problem?']
        ] : [
            [0, '1. Усиливается ли головокружение или шаткость, когда ты смотришь вверх?'],
            [1, '2. Чувствуешь ли ты разочарование и досаду из-за своего состояния?'],
            [2, '3. Ограничиваешь ли ты поездки по делам или на отдых из-за головокружения?'],
            [0, '4. Усиливается ли шаткость при проходе вдоль рядов в супермаркете?'],
            [2, '5. Трудно ли тебе ложиться в кровать или вставать с неё из-за этого состояния?'],
            [2, '6. Ограничивает ли головокружение твоё общение (походы в гости, кафе, встречи с друзьями)?'],
            [2, '7. Трудно ли тебе читать с листа или с экрана из-за головокружения?'],
            [0, '8. Усиливают ли симптомы активные движения, спорт или уборка по дому?'],
            [1, '9. Боишься ли ты выходить из дома в одиночку без сопровождающего?'],
            [1, '10. Бывало ли тебе неловко или стыдно перед другими людьми из-за шаткости?'],
            [0, '11. Усиливают ли головокружение быстрые повороты головы?'],
            [2, '12. Избегаешь ли ты высоты или лестниц из-за своего состояния?'],
            [0, '13. Усиливается ли головокружение, когда ты переворачиваешься в кровати?'],
            [2, '14. Трудно ли тебе выполнять тяжёлую работу по дому или на участке?'],
            [1, '15. Боишься ли ты, что прохожие подумают, будто ты пьян(а)?'],
            [2, '16. Трудно ли тебе выйти на прогулку на улицу совсем одному?'],
            [0, '17. Усиливается ли шаткость при обычной ходьбе по тротуару?'],
            [1, '18. Трудно ли тебе концентрировать внимание из-за этого состояния?'],
            [2, '19. Трудно ли тебе ходить по квартире в темноте?'],
            [1, '20. Страшно ли тебе оставаться дома в полном одиночестве?'],
            [1, '21. Чувствуешь ли ты себя неполноценным или «сломанным» из-за болезни?'],
            [1, '22. Создало ли твоё состояние напряжение в отношениях с семьёй или друзьями?'],
            [1, '23. Чувствуешь ли ты подавленность и угнетённость из-за головокружения?'],
            [2, '24. Мешает ли это состояние полноценно работать или вести быт?'],
            [0, '25. Усиливается ли головокружение при наклоне туловища вперёд?']
        ];

        const hadsItems = isEn ? [
            { cat: 0, q: '1. I feel tense or "wound up"', opts: [[3,'Most of the time'],[2,'A lot of the time'],[1,'From time to time'],[0,'Not at all']] },
            { cat: 1, q: '2. I still enjoy the things I used to enjoy', opts: [[0,'Definitely as much'],[1,'Not quite so much'],[2,'Only a little'],[3,'Hardly at all']] },
            { cat: 0, q: '3. I get a frightened feeling as if something awful is about to happen', opts: [[3,'Very definitely and badly'],[2,'Yes, but not too badly'],[1,'A little, doesn\'t worry me'],[0,'Not at all']] },
            { cat: 1, q: '4. I can laugh and see the funny side of things', opts: [[0,'As much as I always could'],[1,'Not quite so much now'],[2,'Definitely not so much'],[3,'Not at all']] },
            { cat: 0, q: '5. Worrying thoughts go through my mind', opts: [[3,'A great deal of the time'],[2,'A lot of the time'],[1,'From time to time'],[0,'Only occasionally']] },
            { cat: 1, q: '6. I feel cheerful', opts: [[3,'Not at all'],[2,'Not often'],[1,'Sometimes'],[0,'Most of the time']] },
            { cat: 0, q: '7. I can sit at ease and feel relaxed', opts: [[0,'Definitely'],[1,'Usually'],[2,'Not often'],[3,'Not at all']] },
            { cat: 1, q: '8. I feel as if I am slowed down', opts: [[3,'Nearly all the time'],[2,'Very often'],[1,'Sometimes'],[0,'Not at all']] },
            { cat: 0, q: '9. I get a frightened feeling like "butterflies" or tremor inside', opts: [[0,'Not at all'],[1,'Occasionally'],[2,'Quite often'],[3,'Very often']] },
            { cat: 1, q: '10. I have lost interest in my appearance', opts: [[3,'Definitely'],[2,'Don\'t take as much care'],[1,'May not take quite as much care'],[0,'Take just as much care as ever']] },
            { cat: 0, q: '11. I feel restless as if I have to be on the move', opts: [[3,'Very much indeed'],[2,'Quite a lot'],[1,'Not very much'],[0,'Not at all']] },
            { cat: 1, q: '12. I look forward with enjoyment to things', opts: [[0,'As much as I ever did'],[1,'Rather less than I used to'],[2,'Definitely less than I used to'],[3,'Hardly at all']] },
            { cat: 0, q: '13. I get sudden feelings of panic', opts: [[3,'Very often indeed'],[2,'Quite often'],[1,'Not very often'],[0,'Not at all']] },
            { cat: 1, q: '14. I can enjoy a good book, movie, or music', opts: [[0,'Often'],[1,'Sometimes'],[2,'Not often'],[3,'Very seldom']] }
        ] : [
            { cat: 0, q: '1. Я испытываю внутреннее напряжение, мне не по себе', opts: [[3,'Всё время'],[2,'Часто'],[1,'Время от времени'],[0,'Совсем не испытываю']] },
            { cat: 1, q: '2. То, что приносило мне удовольствие раньше, и сейчас вызывает такое же чувство', opts: [[0,'Определённо это так'],[1,'Наверное, это так'],[2,'Лишь в очень малой степени'],[3,'Это совсем не так']] },
            { cat: 0, q: '3. Я испытываю страх — кажется, что вот-вот может случиться что-то ужасное', opts: [[3,'Определённо да, и страх очень сильный'],[2,'Да, но страх не очень сильный'],[1,'Иногда, но это не беспокоит'],[0,'Совсем не испытываю']] },
            { cat: 1, q: '4. Я способен рассмеяться и увидеть в том или ином событии смешное', opts: [[0,'Определённо это так'],[1,'Наверное, чуть меньше'],[2,'Лишь в очень малой степени'],[3,'Совсем не способен']] },
            { cat: 0, q: '5. Беспокойные и тревожные мысли крутятся у меня в голове', opts: [[3,'Постоянно'],[2,'Большую часть времени'],[1,'Время от времени'],[0,'Только изредка']] },
            { cat: 1, q: '6. Я чувствую бодрость и хорошее настроение', opts: [[3,'Совсем не чувствую'],[2,'Очень редко'],[1,'Иногда'],[0,'Практически всё время']] },
            { cat: 0, q: '7. Я легко могу сесть и спокойно расслабиться', opts: [[0,'Определённо это так'],[1,'Наверное, это так'],[2,'Лишь изредка'],[3,'Совсем не могу']] },
            { cat: 1, q: '8. Мне кажется, что я стал всё делать очень медленно (заторможенность)', opts: [[3,'Практически всё время'],[2,'Часто'],[1,'Иногда'],[0,'Совсем нет']] },
            { cat: 0, q: '9. Я ощущаю внутреннюю дрожь, «ком» или холодок под ложечкой', opts: [[0,'Совсем не испытываю'],[1,'Иногда'],[2,'Часто'],[3,'Очень часто']] },
            { cat: 1, q: '10. Я перестал следить за своей внешностью', opts: [[3,'Определённо это так'],[2,'Не уделяю столько времени, сколько нужно'],[1,'Может быть, стал уделять чуть меньше'],[0,'Слежу так же, как и раньше']] },
            { cat: 0, q: '11. Я испытываю неусидчивость, словно мне постоянно нужно двигаться', opts: [[3,'Определённо это так'],[2,'Наверное, это так'],[1,'Лишь в некоторой степени'],[0,'Совсем не испытываю']] },
            { cat: 1, q: '12. Я с удовольствием жду предстоящих дел и событий', opts: [[0,'Так же, как и всегда'],[1,'Чуть меньше, чем раньше'],[2,'Заметно меньше, чем раньше'],[3,'Почти совсем не жду']] },
            { cat: 0, q: '13. У меня бывает внезапное чувство паники', opts: [[3,'Очень часто'],[2,'Довольно часто'],[1,'Не так уж часто'],[0,'Совсем не бывает']] },
            { cat: 1, q: '14. Я могу получить удовольствие от хорошей книги, фильма или музыки', opts: [[0,'Часто'],[1,'Иногда'],[2,'Редко'],[3,'Очень редко']] }
        ];

        const npqItems = isEn ? [
            [0, '1. Standing upright for a long time (in line, in the kitchen, at a stop)'],
            [0, '2. Walking at your normal pace on a flat surface'],
            [0, '3. Walking fast or over uneven ground / stairs'],
            [0, '4. Standing or walking without holding onto anything'],
            [1, '5. Quick head turns or nodding while sitting or standing'],
            [1, '6. Bending forward, standing up from a chair or bed'],
            [1, '7. Riding in a car, bus, subway, or elevator'],
            [1, '8. Changing body posture during daily activities'],
            [2, '9. Walking past supermarket aisles or bright shelves'],
            [2, '10. Watching moving crowds, traffic, or action scenes'],
            [2, '11. Scrolling on a phone or working at a computer monitor'],
            [2, '12. Looking at striped patterns, tiles, or flickering light']
        ] : [
            [0, '1. Долго стоять на месте (в очереди, у плиты, на остановке)'],
            [0, '2. Идти обычным шагом по ровной поверхности'],
            [0, '3. Идти быстро или по неровной дороге / лестнице'],
            [0, '4. Стоять или идти без опоры и возможности за что-то взяться'],
            [1, '5. Поворачивать голову или кивать сидя / стоя'],
            [1, '6. Наклоняться вперёд, вставать со стула или с кровати'],
            [1, '7. Ехать в машине, автобусе, метро или в лифте'],
            [1, '8. Менять положение тела при бытовых делах'],
            [2, '9. Находиться в супермаркете среди пёстрых полок и света'],
            [2, '10. Смотреть на толпу людей, поток машин или экшен-сцены'],
            [2, '11. Скроллить ленту в телефоне или работать за монитором'],
            [2, '12. Смотреть на плитку, полосатые узоры, эскалатор']
        ];

        const cLinks = getContactLinks(isEn, isEn ? 'Diagnostic Tests' : 'Тесты ПППГ');

        const appHTML = `
        <div id="pppd-quiz" class="diag-app">
            <div class="diag-tabs" role="tablist" aria-label="${isEn ? 'Clinical Diagnostic Scales' : 'Клинические диагностические шкалы'}">
                <button type="button" class="diag-tab active" role="tab" aria-selected="true" data-tab="dhi">
                    <span class="diag-tab-top">${isEn ? 'SCALE 1 · 25 ITEMS' : 'ТЕСТ 1 · 25 ВОПРОСОВ'}</span>
                    <span class="diag-tab-name">${isEn ? 'DHI · Dizziness' : 'DHI · Шаткость'}</span>
                    <span id="pill-dhi" class="diag-tab-pill">0 / 25</span>
                </button>
                <button type="button" class="diag-tab" role="tab" aria-selected="false" data-tab="hads">
                    <span class="diag-tab-top">${isEn ? 'SCALE 2 · 14 ITEMS' : 'ТЕСТ 2 · 14 ВОПРОСОВ'}</span>
                    <span class="diag-tab-name">${isEn ? 'HADS · Anxiety' : 'HADS · Тревога'}</span>
                    <span id="pill-hads" class="diag-tab-pill">0 / 14</span>
                </button>
                <button type="button" class="diag-tab" role="tab" aria-selected="false" data-tab="npq">
                    <span class="diag-tab-top">${isEn ? 'SCALE 3 · 12 ITEMS' : 'ТЕСТ 3 · 12 ВОПРОСОВ'}</span>
                    <span class="diag-tab-name">${isEn ? 'NPQ · Niigata PPPD' : 'NPQ · Ниигата ПППГ'}</span>
                    <span id="pill-npq" class="diag-tab-pill">0 / 12</span>
                </button>
                <button type="button" class="diag-tab" role="tab" aria-selected="false" data-tab="summary">
                    <span class="diag-tab-top">${isEn ? 'RESULTS' : 'ИТОГ ЗАМЕРА'}</span>
                    <span class="diag-tab-name">${isEn ? 'Scorecard (Point A)' : 'Сводка («Точка А»)'}</span>
                    <span id="pill-sum" class="diag-tab-pill">${isEn ? 'Profile' : 'Профиль'}</span>
                </button>
            </div>

            <!-- TAB 1: DHI -->
            <section id="dhi-quiz" class="diag-panel active" role="tabpanel" data-panel="dhi">
                <div class="diag-panel-head">
                    <div>
                        <div class="article-offer-eyebrow">${isEn ? 'SCALE 1 OF 3 · DIZZINESS HANDICAP INVENTORY' : 'ШКАЛА 1 ИЗ 3 · ИНДЕКС ГОЛОВОКРУЖЕНИЯ DHI'}</div>
                        <h3>${isEn ? 'DHI — How Much Dizziness Limits Your Life' : 'Шкала DHI — Индекс инвалидизации при головокружении'}</h3>
                        <p class="pppd-quiz-legend">${isEn
                            ? 'Rate based on the past 7 days: Yes (4 pts), Sometimes (2 pts), No (0 pts).'
                            : 'Отвечай по ощущениям за последние 7 дней: «Да» (4 балла), «Иногда» (2 балла), «Нет» (0 баллов).'}</p>
                    </div>
                    <button type="button" class="diag-reset-btn" data-reset="dhi">${isEn ? 'Reset DHI' : 'Сбросить'}</button>
                </div>
                <div class="diag-prog-wrap">
                    <div class="diag-prog-meta"><span>${isEn ? 'Progress' : 'Отвечено вопросов'}</span><span id="prog-txt-dhi">0 / 25</span></div>
                    <div class="quiz-bar-track"><div id="prog-bar-dhi" class="quiz-bar-fill" style="width:0%"></div></div>
                </div>
                <div id="dhi-questions">
                    ${dhiItems.map((it, i) => `
                    <div class="quiz-q-item" data-quiz="dhi" data-q="${i}" data-cat="${it[0]}">
                        <div class="quiz-q-label">${it[1]}</div>
                        <div class="quiz-scale-3" role="group" aria-label="${escAttr(it[1])}">
                            <button type="button" class="quiz-opt-btn" data-val="4">${isEn ? 'Yes · 4' : 'Да · 4'}</button>
                            <button type="button" class="quiz-opt-btn" data-val="2">${isEn ? 'Sometimes · 2' : 'Иногда · 2'}</button>
                            <button type="button" class="quiz-opt-btn" data-val="0">${isEn ? 'No · 0' : 'Нет · 0'}</button>
                        </div>
                    </div>`).join('')}
                </div>
                <div id="dhi-result" class="quiz-result-box" style="display:none;">
                    <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                        <div>
                            <span style="font-size:0.8rem;color:var(--text-secondary);display:block;">${isEn ? 'Your DHI Score:' : 'Твой индекс DHI:'}</span>
                            <span id="dhi-total" class="quiz-score-big">0 / 100</span>
                        </div>
                        <span id="dhi-stage" class="paywall-tier-badge" style="font-size:0.78rem;padding:4px 10px;"></span>
                    </div>
                    <p id="dhi-summary" style="font-size:0.9rem;line-height:1.6;margin-bottom:14px;"></p>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Physical Subscale (P)' : 'Физическая шкала (P — движения, позы)'}</span><strong id="dhi-c0">0 / 28</strong></div>
                        <div class="quiz-bar-track"><div id="dhi-b0" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Emotional Subscale (E)' : 'Эмоциональная шкала (E — страх, подавленность)'}</span><strong id="dhi-c1">0 / 36</strong></div>
                        <div class="quiz-bar-track"><div id="dhi-b1" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Functional Subscale (F)' : 'Функциональная шкала (F — работа, улица, быт)'}</span><strong id="dhi-c2">0 / 36</strong></div>
                        <div class="quiz-bar-track"><div id="dhi-b2" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                </div>
                <div style="margin-top:16px;">
                    <button type="button" class="paywall-tier-btn accent" data-goto-tab="hads">${isEn ? 'Step 2: Take HADS Anxiety & Depression Scale (14 items) →' : 'Шаг 2: Перейти к шкале тревоги и депрессии HADS (14 вопросов) →'}</button>
                </div>
            </section>

            <!-- TAB 2: HADS -->
            <section id="hads-quiz" class="diag-panel" role="tabpanel" data-panel="hads">
                <div class="diag-panel-head">
                    <div>
                        <div class="article-offer-eyebrow">${isEn ? 'SCALE 2 OF 3 · HOSPITAL ANXIETY & DEPRESSION SCALE' : 'ШКАЛА 2 ИЗ 3 · ГОСПИТАЛЬНАЯ ШКАЛА ТРЕВОГИ И ДЕПРЕССИИ'}</div>
                        <h3>${isEn ? 'HADS — Autonomic Anxiety & Nervous Exhaustion' : 'Шкала HADS — Уровень тревоги и нервного истощения'}</h3>
                        <p class="pppd-quiz-legend">${isEn
                            ? 'Pick your immediate reaction based on the past 7 days — do not overthink.'
                            : 'Выбирай первый пришедший в голову ответ по состоянию за последние 7 дней.'}</p>
                    </div>
                    <button type="button" class="diag-reset-btn" data-reset="hads">${isEn ? 'Reset HADS' : 'Сбросить'}</button>
                </div>
                <div class="diag-prog-wrap">
                    <div class="diag-prog-meta"><span>${isEn ? 'Progress' : 'Отвечено вопросов'}</span><span id="prog-txt-hads">0 / 14</span></div>
                    <div class="quiz-bar-track"><div id="prog-bar-hads" class="quiz-bar-fill" style="width:0%"></div></div>
                </div>
                <div id="hads-questions">
                    ${hadsItems.map((it, i) => `
                    <div class="quiz-q-item" data-quiz="hads" data-q="${i}" data-cat="${it.cat}">
                        <div class="quiz-q-label">${it.q}</div>
                        <div class="quiz-scale-hads" role="group" aria-label="${escAttr(it.q)}">
                            ${it.opts.map(o => `<button type="button" class="quiz-opt-btn hads-opt" data-val="${o[0]}">${o[1]}</button>`).join('')}
                        </div>
                    </div>`).join('')}
                </div>
                <div id="hads-result" class="quiz-result-box" style="display:none;">
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:14px;">
                        <div>
                            <span style="font-size:0.8rem;color:var(--text-secondary);display:block;">${isEn ? 'Anxiety (HADS-A):' : 'Шкала тревоги (HADS-A):'}</span>
                            <span id="hads-a-score" class="quiz-score-big">0 / 21</span>
                            <div id="hads-a-badge" style="font-size:0.8rem;font-weight:700;margin-top:4px;"></div>
                        </div>
                        <div>
                            <span style="font-size:0.8rem;color:var(--text-secondary);display:block;">${isEn ? 'Burnout / Depression (HADS-D):' : 'Истощение / депрессия (HADS-D):'}</span>
                            <span id="hads-d-score" class="quiz-score-big">0 / 21</span>
                            <div id="hads-d-badge" style="font-size:0.8rem;font-weight:700;margin-top:4px;"></div>
                        </div>
                    </div>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Anxiety Fuel (HADS-A)' : 'Уровень тревоги (HADS-A)'}</span><strong id="hads-c0">0 / 21</strong></div>
                        <div class="quiz-bar-track"><div id="hads-b0" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Depressive Burnout (HADS-D)' : 'Уровень истощения / депрессии (HADS-D)'}</span><strong id="hads-c1">0 / 21</strong></div>
                        <div class="quiz-bar-track"><div id="hads-b1" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                    <p id="hads-summary" style="font-size:0.9rem;line-height:1.6;margin:12px 0 0;"></p>
                </div>
                <div style="margin-top:16px;">
                    <button type="button" class="paywall-tier-btn accent" data-goto-tab="npq">${isEn ? 'Step 3: Take Niigata PPPD Trigger Scale (12 items) →' : 'Шаг 3: Перейти к опроснику Ниигаты ПППГ (12 вопросов) →'}</button>
                </div>
            </section>

            <!-- TAB 3: NPQ -->
            <section id="npq-quiz" class="diag-panel" role="tabpanel" data-panel="npq">
                <div class="diag-panel-head">
                    <div>
                        <div class="article-offer-eyebrow">${isEn ? 'SCALE 3 OF 3 · NIIGATA PPPD QUESTIONNAIRE' : 'ШКАЛА 3 ИЗ 3 · ЯПОНСКИЙ ОПРОСНИК НИИГАТЫ NPQ'}</div>
                        <h3>${isEn ? 'NPQ — Dominant PPPD Trigger Profile' : 'NPQ — Специализированный опросник триггеров ПППГ'}</h3>
                        <p class="pppd-quiz-legend">${isEn
                            ? 'Rate from 0 (no difficulty) to 6 (unbearable). Clinical PPPD cutoff is ≥ 27 points.'
                            : 'Оцени от 0 (совсем не мешает) до 6 (невыносимо). Клинический порог ПППГ — от 27 баллов.'}</p>
                    </div>
                    <button type="button" class="diag-reset-btn" data-reset="npq">${isEn ? 'Reset NPQ' : 'Сбросить'}</button>
                </div>
                <div class="diag-prog-wrap">
                    <div class="diag-prog-meta"><span>${isEn ? 'Progress' : 'Отвечено вопросов'}</span><span id="prog-txt-npq">0 / 12</span></div>
                    <div class="quiz-bar-track"><div id="prog-bar-npq" class="quiz-bar-fill" style="width:0%"></div></div>
                </div>
                <div id="npq-questions">
                    ${npqItems.map((it, i) => `
                    <div class="quiz-q-item" data-quiz="npq" data-q="${i}" data-cat="${it[0]}">
                        <div class="quiz-q-label">${it[1]}</div>
                        <div class="quiz-scale" role="group" aria-label="${escAttr(it[1])}">
                            ${[0,1,2,3,4,5,6].map(v => `<button type="button" class="quiz-opt-btn" data-val="${v}">${v}</button>`).join('')}
                        </div>
                        <div class="quiz-scale-hints">
                            <span>${isEn ? '0 — None' : '0 — Нет'}</span>
                            <span>${isEn ? '3 — Moderate' : '3 — Умеренно'}</span>
                            <span>${isEn ? '6 — Unbearable' : '6 — Невыносимо'}</span>
                        </div>
                    </div>`).join('')}
                </div>
                <div id="npq-result" class="quiz-result-box" style="display:none;">
                    <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                        <div>
                            <span style="font-size:0.8rem;color:var(--text-secondary);display:block;">${isEn ? 'Your Total NPQ Score:' : 'Твой общий балл NPQ:'}</span>
                            <span id="npq-total" class="quiz-score-big">0 / 72</span>
                        </div>
                        <span id="npq-stage" class="paywall-tier-badge" style="font-size:0.78rem;padding:4px 10px;"></span>
                    </div>
                    <p id="npq-summary" style="font-size:0.9rem;line-height:1.6;margin-bottom:14px;"></p>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Upright Posture & Walking' : 'Вертикальная поза и ходьба'}</span><strong id="npq-c0">0 / 24</strong></div>
                        <div class="quiz-bar-track"><div id="npq-b0" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Active & Passive Motion' : 'Движение головы и транспорт'}</span><strong id="npq-c1">0 / 24</strong></div>
                        <div class="quiz-bar-track"><div id="npq-b1" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                    <div class="quiz-bar-row">
                        <div class="quiz-bar-label"><span>${isEn ? 'Visual Dependence (Stores / Screens)' : 'Зрительная перегрузка (магазины / экраны)'}</span><strong id="npq-c2">0 / 24</strong></div>
                        <div class="quiz-bar-track"><div id="npq-b2" class="quiz-bar-fill" style="width:0%"></div></div>
                    </div>
                    <p id="npq-advice" style="font-size:0.88rem;color:var(--text-secondary);margin:14px 0 0;"></p>
                </div>
                <div style="margin-top:16px;">
                    <button type="button" class="paywall-tier-btn primary" data-goto-tab="summary">${isEn ? 'Open Complete Diagnostic Scorecard (Point A) →' : 'Открыть сводную карту результатов («Точка А») →'}</button>
                </div>
            </section>

            <!-- TAB 4: MASTER SCORECARD & EXPLICIT PAID OPTIONS -->
            <section id="tests-summary-card" class="diag-panel" role="tabpanel" data-panel="summary">
                <div class="diag-panel-head">
                    <div>
                        <div class="article-offer-eyebrow">${isEn ? 'YOUR BASELINE SCORECARD (POINT A)' : 'СВОДНАЯ КАРТА РЕЗУЛЬТАТОВ («ТОЧКА А»)'}</div>
                        <h3>${isEn ? 'Combined Diagnostic Profile' : 'Все твои показатели в одном месте'}</h3>
                        <p class="pppd-quiz-legend">${isEn
                            ? 'Your scores save automatically in your browser and sync with the 90-Day Tracker.'
                            : 'Результаты автоматически сохраняются в твоём браузере и синхронизируются с 90-дневным трекером в Главе 3.'}</p>
                    </div>
                    <button type="button" class="diag-reset-btn" data-reset="all">${isEn ? 'Reset All' : 'Сбросить всё'}</button>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:16px 0;">
                    <div style="background:var(--bg-primary);border:1px solid var(--border);border-radius:10px;padding:14px;">
                        <div style="font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">DHI (${isEn ? 'Handicap' : 'Шаткость'})</div>
                        <div id="sum-dhi" style="font-size:1.45rem;font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums;">— / 100</div>
                    </div>
                    <div style="background:var(--bg-primary);border:1px solid var(--border);border-radius:10px;padding:14px;">
                        <div style="font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">HADS-A (${isEn ? 'Anxiety' : 'Тревога'})</div>
                        <div id="sum-hads-a" style="font-size:1.45rem;font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums;">— / 21</div>
                    </div>
                    <div style="background:var(--bg-primary);border:1px solid var(--border);border-radius:10px;padding:14px;">
                        <div style="font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">HADS-D (${isEn ? 'Burnout' : 'Истощение'})</div>
                        <div id="sum-hads-d" style="font-size:1.45rem;font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums;">— / 21</div>
                    </div>
                    <div style="background:var(--bg-primary);border:1px solid var(--border);border-radius:10px;padding:14px;">
                        <div style="font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">NPQ (${isEn ? 'Niigata' : 'Ниигата'})</div>
                        <div id="sum-npq" style="font-size:1.45rem;font-weight:800;color:var(--accent);font-variant-numeric:tabular-nums;">— / 72</div>
                    </div>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:20px;">
                    <button type="button" id="copy-scores-btn" class="paywall-tier-btn secondary">${isEn ? '📋 Copy My Scores to Notes' : '📋 Скопировать мои баллы в заметки'}</button>
                    <a href="03_baseline_tests.html#point-a-tracker" class="paywall-tier-btn secondary">${isEn ? '📈 Open 90-Day Tracker & Stress Audit →' : '📈 Открыть 90-дневный трекер →'}</a>
                </div>

                ${isEn ? `
                <div class="paywall-tiers" style="margin:0 auto;grid-template-columns:1fr;max-width:480px;">
                    <div class="paywall-tier featured">
                        <div>
                            <span class="paywall-tier-badge">YEAR-END PROMO · SAVE $50</span>
                            <div class="paywall-tier-name">Full Book + Live PDF + ${fmtHoursDec(sumDurSecs('en', CHAPTERS_EN.filter(c => !c.hidden).map(c => c.id)))}h Audiobook</div>
                            <div class="paywall-tier-price-row">
                                <span class="paywall-tier-price">$99</span>
                                <span class="paywall-tier-old">$149</span>
                            </div>
                            <div class="paywall-tier-note">✓ Until Dec 31 (Jan 1: $149) · All ${CHAPTERS_EN.filter(c => !c.hidden).length} chapters + PDF + M4B</div>
                            <p class="paywall-tier-desc">Step-by-step self-help guide for dismantling the Adrenaline Loop, CAS trap, visual dependence, and supermarket exposure — plus always-updated PDF and the complete studio audiobook (online + M4B).</p>
                        </div>
                        <div class="paywall-tier-actions">
                            <a href="${cLinks.bookTg}" target="_blank" rel="noopener" class="paywall-tier-btn primary">${cLinks.bookBtnLabel}</a>
                        </div>
                    </div>
                </div>

                <div class="diag-paid-notice">
                    <strong>Note:</strong> Educational self-help guide based on personal lived experience — not medical advice, diagnosis, or clinical treatment.
                </div>` : `
                <div class="paywall-tiers" style="margin:0;">
                    <div class="paywall-tier">
                        <div>
                            <div class="paywall-tier-name">Самостоятельный выход (Книга + PDF + Аудио)</div>
                            <div class="paywall-tier-price-row">
                                <span class="paywall-tier-price">5 000 ₽</span>
                                <span class="paywall-tier-old">7 500 ₽</span>
                            </div>
                            <div class="paywall-tier-note">✓ До 31 декабря (с 1 янв — 7 500 ₽) · ${CHAPTERS_RU.filter(c => !c.hidden).length} ${ruGlav(CHAPTERS_RU.filter(c => !c.hidden).length)} + PDF + ${fmtHoursDec(sumDurSecs('ru', CHAPTERS_RU.filter(c => !c.hidden).map(c => c.id)))} ч аудио</div>
                            <p class="paywall-tier-desc">Полная пошаговая система (Модули 0–4): разрыв адреналиновой петли, выход из капкана CAS, актуальный PDF, таблицы экспозиции и полная студийная аудиокнига (${CHAPTERS_RU.filter(c => !c.hidden).length} ${ruGlav(CHAPTERS_RU.filter(c => !c.hidden).length)}, онлайн + M4B).</p>
                        </div>
                        <div class="paywall-tier-actions">
                            <a href="${cLinks.bookTg}" target="_blank" rel="noopener" class="paywall-tier-btn primary">Забрать книгу за 5 000 ₽ до НГ →</a>
                        </div>
                    </div>
                    <div class="paywall-tier featured">
                        <div>
                            <span class="paywall-tier-badge">ДО 31 ДЕКАБРЯ · ПЛАТНЫЙ РАЗБОР</span>
                            <div class="paywall-tier-name">Платный личный разбор с Максимом</div>
                            <div class="paywall-tier-price-row">
                                <span class="paywall-tier-price">7 500 ₽</span>
                                <span class="paywall-tier-old">10 000 ₽</span>
                                <span style="font-size:0.82rem;color:var(--text-secondary);">/ 60 минут</span>
                            </div>
                            <div class="paywall-tier-note">✓ Или VIP-пакет «Книга + Аудио + Разбор» за 9 900 ₽ вместо 14 900 ₽</div>
                            <p class="paywall-tier-desc">Часовой личный созвон: разбор твоих баллов, МРТ/обследований, ошибок в практике и персональный маршрут выхода (с 1 января — 10 000 ₽).</p>
                        </div>
                        <div class="paywall-tier-actions">
                            <a id="all-tg-bundle" href="${cLinks.bundleTg}" target="_blank" rel="noopener" class="paywall-tier-btn accent">Пакет «Книга + Разбор» (9 900 ₽) →</a>
                            <a id="all-tg-consult" href="${cLinks.consultTg}" target="_blank" rel="noopener" class="paywall-tier-btn secondary">Только консультация — 7 500 ₽</a>
                        </div>
                    </div>
                </div>

                <div class="diag-paid-notice">
                    <strong>Важно:</strong> Индивидуальный разбор результатов тестов, обследований и составление личного плана проводятся строго платно (до 31 декабря: 7 500 ₽ / час вместо 10 000 ₽, или пакет с книгой и аудиокнигой за 9 900 ₽ вместо 14 900 ₽). Бесплатных разборов в личке нет.
                </div>`}
            </section>
        </div>
        <script>
        (function(){
            var isEn = ${isEn ? 'true' : 'false'};
            var STORAGE_KEY = 'pppd_diag_v1';
            var state = { dhi: {}, hads: {}, npq: {} };
            var totals = { dhi: null, hadsA: null, hadsD: null, npq: null };

            function switchTab(tabName, scroll) {
                document.querySelectorAll('.diag-tab').forEach(function(t){
                    var active = t.getAttribute('data-tab') === tabName;
                    t.classList.toggle('active', active);
                    t.setAttribute('aria-selected', active ? 'true' : 'false');
                });
                document.querySelectorAll('.diag-panel').forEach(function(p){
                    p.classList.toggle('active', p.getAttribute('data-panel') === tabName);
                });
                if (scroll) {
                    var box = document.getElementById('pppd-quiz');
                    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }

            function saveStorage() {
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify({
                        state: state,
                        totals: totals,
                        updatedAt: new Date().toISOString().split('T')[0]
                    }));
                } catch(e) {}
            }

            function restoreStorage() {
                try {
                    var raw = localStorage.getItem(STORAGE_KEY);
                    if (!raw) return;
                    var parsed = JSON.parse(raw);
                    if (!parsed || !parsed.state) return;
                    ['dhi', 'hads', 'npq'].forEach(function(qType){
                        if (!parsed.state[qType]) return;
                        state[qType] = parsed.state[qType];
                        Object.keys(state[qType]).forEach(function(qIdx){
                            var entry = state[qType][qIdx];
                            var row = document.querySelector('.quiz-q-item[data-quiz="' + qType + '"][data-q="' + qIdx + '"]');
                            if (!row) return;
                            row.classList.add('answered');
                            var btn = row.querySelector('.quiz-opt-btn[data-val="' + entry.val + '"]');
                            if (btn) btn.classList.add('selected');
                        });
                    });
                    calcDHI();
                    calcHADS();
                    calcNPQ();
                    syncMasterSummary();
                } catch(e) {}
            }

            document.addEventListener('click', function(e){
                var tabBtn = e.target.closest('.diag-tab');
                if (tabBtn) {
                    switchTab(tabBtn.getAttribute('data-tab'), false);
                    return;
                }
                var gotoBtn = e.target.closest('[data-goto-tab]');
                if (gotoBtn) {
                    switchTab(gotoBtn.getAttribute('data-goto-tab'), true);
                    return;
                }
                var resetBtn = e.target.closest('[data-reset]');
                if (resetBtn) {
                    var target = resetBtn.getAttribute('data-reset');
                    var list = target === 'all' ? ['dhi', 'hads', 'npq'] : [target];
                    list.forEach(function(qType){
                        state[qType] = {};
                        document.querySelectorAll('.quiz-q-item[data-quiz="' + qType + '"]').forEach(function(r){
                            r.classList.remove('answered');
                            r.querySelectorAll('.quiz-opt-btn').forEach(function(b){ b.classList.remove('selected'); });
                        });
                    });
                    if (list.indexOf('dhi') !== -1) { totals.dhi = null; document.getElementById('dhi-result').style.display = 'none'; document.getElementById('prog-txt-dhi').textContent = '0 / 25'; document.getElementById('prog-bar-dhi').style.width = '0%'; var pd = document.getElementById('pill-dhi'); pd.textContent = '0 / 25'; pd.classList.remove('done'); }
                    if (list.indexOf('hads') !== -1) { totals.hadsA = null; totals.hadsD = null; document.getElementById('hads-result').style.display = 'none'; document.getElementById('prog-txt-hads').textContent = '0 / 14'; document.getElementById('prog-bar-hads').style.width = '0%'; var ph = document.getElementById('pill-hads'); ph.textContent = '0 / 14'; ph.classList.remove('done'); }
                    if (list.indexOf('npq') !== -1) { totals.npq = null; document.getElementById('npq-result').style.display = 'none'; document.getElementById('prog-txt-npq').textContent = '0 / 12'; document.getElementById('prog-bar-npq').style.width = '0%'; var pn = document.getElementById('pill-npq'); pn.textContent = '0 / 12'; pn.classList.remove('done'); }
                    syncMasterSummary();
                    saveStorage();
                    return;
                }
                var btn = e.target.closest('.quiz-opt-btn');
                if (!btn) return;
                var row = btn.closest('.quiz-q-item');
                if (!row) return;
                var qType = row.getAttribute('data-quiz');
                if (!qType || !state[qType]) return;
                var qIdx = row.getAttribute('data-q');
                row.querySelectorAll('.quiz-opt-btn').forEach(function(b){ b.classList.remove('selected'); });
                btn.classList.add('selected');
                row.classList.add('answered');
                state[qType][qIdx] = { val: parseInt(btn.getAttribute('data-val'), 10), cat: parseInt(row.getAttribute('data-cat'), 10) };
                if (qType === 'dhi') calcDHI();
                if (qType === 'hads') calcHADS();
                if (qType === 'npq') calcNPQ();
                syncMasterSummary();
                saveStorage();
            });

            function calcDHI() {
                var keys = Object.keys(state.dhi);
                document.getElementById('prog-txt-dhi').textContent = keys.length + ' / 25';
                document.getElementById('prog-bar-dhi').style.width = Math.round((keys.length / 25) * 100) + '%';
                if (!keys.length) { totals.dhi = null; return; }
                var c = [0, 0, 0], total = 0, maxes = [28, 36, 36];
                keys.forEach(function(k){ c[state.dhi[k].cat] += state.dhi[k].val; total += state.dhi[k].val; });
                totals.dhi = keys.length === 25 ? total : null;
                document.getElementById('dhi-result').style.display = 'block';
                document.getElementById('dhi-total').textContent = total + ' / 100' + (keys.length < 25 ? ' (' + keys.length + '/25)' : '');
                for (var i = 0; i < 3; i++) {
                    document.getElementById('dhi-c' + i).textContent = c[i] + ' / ' + maxes[i];
                    document.getElementById('dhi-b' + i).style.width = Math.round((c[i] / maxes[i]) * 100) + '%';
                }
                var st = document.getElementById('dhi-stage');
                var sm = document.getElementById('dhi-summary');
                if (keys.length < 25) {
                    st.textContent = isEn ? 'In Progress (' + keys.length + ' / 25)' : 'Заполнено ' + keys.length + ' из 25';
                    sm.textContent = isEn
                        ? 'Answer all 25 questions to calculate your validated clinical DHI severity and save it to Point A.'
                        : 'Ответь на все 25 вопросов, чтобы получить точную клиническую оценку DHI и сохранить результат в Точку А.';
                } else if (total >= 61) {
                    st.textContent = isEn ? 'Severe Handicap (61–100)' : 'Тяжёлая степень (61–100)';
                    sm.textContent = isEn
                        ? 'Dizziness significantly restricts mobility and triggers avoidance. Structured VRT + graded exposure + breaking the adrenaline loop is essential.'
                        : 'Головокружение сильно сузило жизнь и запустило избегание. С высоких цифр балл падает быстрее всего при связке ВРТ + экспозиция + работа с тревогой.';
                } else if (total >= 31) {
                    st.textContent = isEn ? 'Moderate Handicap (31–60)' : 'Умеренная степень (31–60)';
                    sm.textContent = isEn
                        ? 'Moderate restriction. You function with effort and avoid triggers. Systematic daily rehabilitation brings this below 20.'
                        : 'Жизнь ограничена, но ты функционируешь через усилие. Главная ловушка — застрять на «терпимом» уровне. Нужна системная экспозиция и снятие костылей.';
                } else {
                    st.textContent = isEn ? 'Mild Handicap (0–30)' : 'Лёгкая степень (0–30)';
                    sm.textContent = isEn
                        ? 'Mild impact. Keep up consistent vestibular hygiene and eliminate subtle safety behaviors.'
                        : 'Лёгкая степень. Жизнь почти не ограничена — ты либо в начале, либо уже на финишной прямой.';
                }
                var pill = document.getElementById('pill-dhi');
                pill.textContent = (keys.length === 25 ? '✓ ' + total + ' / 100' : keys.length + ' / 25');
                pill.classList.toggle('done', keys.length === 25);
            }

            function calcHADS() {
                var keys = Object.keys(state.hads);
                document.getElementById('prog-txt-hads').textContent = keys.length + ' / 14';
                document.getElementById('prog-bar-hads').style.width = Math.round((keys.length / 14) * 100) + '%';
                if (!keys.length) { totals.hadsA = null; totals.hadsD = null; return; }
                var c = [0, 0];
                keys.forEach(function(k){ c[state.hads[k].cat] += state.hads[k].val; });
                totals.hadsA = keys.length === 14 ? c[0] : null;
                totals.hadsD = keys.length === 14 ? c[1] : null;
                document.getElementById('hads-result').style.display = 'block';
                document.getElementById('hads-a-score').textContent = c[0] + ' / 21';
                document.getElementById('hads-d-score').textContent = c[1] + ' / 21';
                document.getElementById('hads-c0').textContent = c[0] + ' / 21';
                document.getElementById('hads-c1').textContent = c[1] + ' / 21';
                document.getElementById('hads-b0').style.width = Math.round((c[0] / 21) * 100) + '%';
                document.getElementById('hads-b1').style.width = Math.round((c[1] / 21) * 100) + '%';

                function labelLevel(v) {
                    if (v >= 11) return { txt: isEn ? 'Clinically Significant (11+)' : 'Клинически выраженный уровень (11+)', col: '#f85149' };
                    if (v >= 8) return { txt: isEn ? 'Subclinical / Borderline (8–10)' : 'Субклинический уровень (8–10)', col: '#d29922' };
                    return { txt: isEn ? 'Normal Range (0–7)' : 'Норма (0–7)', col: '#3fb950' };
                }
                var ba = document.getElementById('hads-a-badge'), bd = document.getElementById('hads-d-badge');
                if (keys.length < 14) {
                    var progTxt = isEn ? 'In Progress (' + keys.length + '/14)' : 'Заполнено ' + keys.length + '/14';
                    ba.textContent = progTxt; ba.style.color = 'var(--text-secondary)';
                    bd.textContent = progTxt; bd.style.color = 'var(--text-secondary)';
                    document.getElementById('hads-summary').textContent = isEn
                        ? 'Answer all 14 questions to receive your complete HADS-A / HADS-D interpretation.'
                        : 'Ответь на все 14 вопросов, чтобы получить точную клиническую расшифровку HADS-A и HADS-D.';
                } else {
                    var la = labelLevel(c[0]), ld = labelLevel(c[1]);
                    ba.textContent = la.txt; ba.style.color = la.col;
                    bd.textContent = ld.txt; bd.style.color = ld.col;

                    var msg = c[0] >= 11
                        ? (isEn ? 'Anxiety (A=' + c[0] + ') is fueling balance hyper-vigilance. Start with Jacobson PMR (Module 1) and dismantling the Adrenaline Loop (Module 2).' : 'Тревога (A=' + c[0] + ') выступает главным топливом шаткости. Начинай с релаксации по Джекобсону (Модуль 1) и разрыва Адреналиновой петли (Модуль 2).')
                        : (isEn ? 'Anxiety is in a manageable range — solid ground for VRT and active exposure.' : 'Тревога в рабочей зоне — отличная база для вестибулярной гимнастики и активной экспозиции.');
                    if (c[1] >= 11) {
                        msg += isEn
                            ? ' Clinically elevated HADS-D (' + c[1] + '/21) signals significant nervous exhaustion or depressive symptoms — consider discussing medical support (such as SSRIs) and psychotherapy with a physician.'
                            : ' Клинически повышенный балл HADS-D (' + c[1] + '/21) указывает на выраженное истощение или депрессивную симптоматику — стоит обсудить с врачом психотерапию и медикаментозную поддержку (СИОЗС).';
                    }
                    document.getElementById('hads-summary').textContent = msg;
                }
                var pill = document.getElementById('pill-hads');
                pill.textContent = (keys.length === 14 ? '✓ A:' + c[0] + ' D:' + c[1] : keys.length + ' / 14');
                pill.classList.toggle('done', keys.length === 14);
            }

            function calcNPQ() {
                var keys = Object.keys(state.npq);
                document.getElementById('prog-txt-npq').textContent = keys.length + ' / 12';
                document.getElementById('prog-bar-npq').style.width = Math.round((keys.length / 12) * 100) + '%';
                if (!keys.length) { totals.npq = null; return; }
                var c = [0, 0, 0], total = 0;
                keys.forEach(function(k){ c[state.npq[k].cat] += state.npq[k].val; total += state.npq[k].val; });
                totals.npq = keys.length === 12 ? total : null;
                document.getElementById('npq-result').style.display = 'block';
                document.getElementById('npq-total').textContent = total + ' / 72' + (keys.length < 12 ? ' (' + keys.length + '/12)' : '');
                for (var i = 0; i < 3; i++) {
                    document.getElementById('npq-c' + i).textContent = c[i] + ' / 24';
                    document.getElementById('npq-b' + i).style.width = Math.round((c[i] / 24) * 100) + '%';
                }
                var stageEl = document.getElementById('npq-stage');
                var sumEl = document.getElementById('npq-summary');
                if (keys.length < 12) {
                    stageEl.textContent = isEn ? 'In Progress (' + keys.length + ' / 12)' : 'Заполнено ' + keys.length + ' из 12';
                    sumEl.textContent = isEn
                        ? 'Rate all 12 items to compare against the clinical Niigata PPPD threshold (27 pts).'
                        : 'Оцени все 12 ситуаций, чтобы сравнить результат с клиническим порогом опросника Ниигаты (27 баллов).';
                    document.getElementById('npq-advice').textContent = '';
                } else {
                    if (total >= 45) {
                        stageEl.textContent = isEn ? 'Severe PPPD Pattern (≥45)' : 'Выраженная стадия ПППГ (≥45)';
                        sumEl.textContent = isEn ? 'Strong central sensitization across triggers. Daily VRT + graded exposure + somatic reset (Modules 1–3) is required.' : 'Сильная центральная сенситизация. Нужна связка: снятие мышечного панциря + ВРТ + выход из адреналиновой петли и экспозиция (Модули 1–3).';
                    } else if (total >= 27) {
                        stageEl.textContent = isEn ? 'Clinical PPPD Threshold (≥27)' : 'Клинический порог ПППГ (≥27)';
                        sumEl.textContent = isEn ? 'Crosses the clinical Niigata PPPD cutoff (27 pts). Hardware is healthy; software filter is stuck on manual threat control.' : 'Балл выше клинического порога Ниигаты (27 баллов). Железо здорово, но мозг застрял на ручном контроле равновесия.';
                    } else {
                        stageEl.textContent = isEn ? 'Below Cutoff (<27)' : 'Ниже клинического порога (<27)';
                        sumEl.textContent = isEn ? 'Mild sensitization or recovery plateau. Removing safety crutches and consistent VRT will finish the job.' : 'Умеренная сенситизация или выход на плато. Отказ от костылей безопасности и регулярная практика доведут балл до нуля.';
                    }
                    if (total === 0) {
                        document.getElementById('npq-advice').textContent = isEn
                            ? 'No active PPPD triggers reported (0 / 72).'
                            : 'Активных триггеров ПППГ не отмечено (0 / 72).';
                    } else {
                        var maxCat = c[2] >= c[0] && c[2] >= c[1] ? 2 : (c[0] >= c[1] ? 0 : 1);
                        var adviceMap = isEn ? [
                            'Dominant trigger: Upright Posture → Focus on Muscle Armor, Vestibular Rehabilitation (Module 1), and Safety Crutches (Module 2).',
                            'Dominant trigger: Motion Sensitivity → Focus on VOR drills & Simulators (Module 1) and breaking the Adrenaline Loop (Module 2).',
                            'Dominant trigger: Visual Dependence → Focus on Visual Dependence & Simulators (Module 1) and Graded Supermarket Exposure (Module 2).'
                        ] : [
                            'Ведущий триггер: Поза и опора → Упор на главы «Мышечный панцирь», «Вестибулярная гимнастика» (Модуль 1) и «Костыли безопасности» (Модуль 2).',
                            'Ведущий триггер: Движение → Перекалибровка VOR и тренажёры (Модуль 1) + разрыв Адреналиновой петли (Модуль 2).',
                            'Ведущий триггер: Зрительная нагрузка → Главы «Зрительная зависимость», «Тренажёры» (Модуль 1) и «Экспозиция» (Модуль 2).'
                        ];
                        document.getElementById('npq-advice').textContent = adviceMap[maxCat];
                    }
                }
                var pill = document.getElementById('pill-npq');
                pill.textContent = (keys.length === 12 ? '✓ ' + total + ' / 72' : keys.length + ' / 12');
                pill.classList.toggle('done', keys.length === 12);
            }

            function syncMasterSummary() {
                document.getElementById('sum-dhi').textContent = (totals.dhi !== null ? totals.dhi : '—') + ' / 100';
                document.getElementById('sum-hads-a').textContent = (totals.hadsA !== null ? totals.hadsA : '—') + ' / 21';
                document.getElementById('sum-hads-d').textContent = (totals.hadsD !== null ? totals.hadsD : '—') + ' / 21';
                document.getElementById('sum-npq').textContent = (totals.npq !== null ? totals.npq : '—') + ' / 72';

                var parts = [];
                if (totals.dhi !== null) parts.push('DHI=' + totals.dhi + '/100');
                if (totals.hadsA !== null) parts.push('HADS-A=' + totals.hadsA + '/21, HADS-D=' + totals.hadsD + '/21');
                if (totals.npq !== null) parts.push('NPQ=' + totals.npq + '/72');
                var pillSum = document.getElementById('pill-sum');
                pillSum.classList.toggle('done', parts.length === 3);
                pillSum.textContent = parts.length ? (parts.length + '/3 ✓') : (isEn ? 'Profile' : 'Профиль');

                if (parts.length) {
                    var msgConsult = isEn
                        ? 'Hi Maxim! I want to book a 60-min 1-on-1 personal mentoring session ($150 instead of $200). My self-check scores: ' + parts.join('; ') + '.'
                        : 'Привет, Максим! Хочу записаться на ПЛАТНУЮ личную консультацию по новогодней цене (7 500 ₽ вместо 10 000 ₽ / час). Мои баллы: ' + parts.join('; ') + '.';
                    var msgBundle = isEn
                        ? 'Hi Maxim! I want to purchase the Year-End VIP Bundle: Full Book + 1h Mentoring Call ($199 instead of $299). My self-check scores: ' + parts.join('; ') + '.'
                        : 'Привет, Максим! Хочу забрать новогодний VIP-пакет «Полная книга + Платный разбор 1 час» (9 900 ₽ вместо 14 900 ₽). Мои баллы: ' + parts.join('; ') + '.';
                    var elC = document.getElementById('all-tg-consult');
                    var elB = document.getElementById('all-tg-bundle');
                    if (elC && elC.href.indexOf('t.me/Hmjim') !== -1) elC.href = 'https://t.me/Hmjim?text=' + encodeURIComponent(msgConsult);
                    if (elB && elB.href.indexOf('t.me/Hmjim') !== -1) elB.href = 'https://t.me/Hmjim?text=' + encodeURIComponent(msgBundle);
                }
            }

            var copyBtn = document.getElementById('copy-scores-btn');
            if (copyBtn) {
                copyBtn.addEventListener('click', function(){
                    var today = new Date().toISOString().split('T')[0];
                    var nl = String.fromCharCode(10);
                    var txt = [
                        (isEn ? 'PPPD Baseline (' + today + '):' : 'Точка замера ПППГ (' + today + '):'),
                        'DHI: ' + (totals.dhi !== null ? totals.dhi : '—') + ' / 100',
                        'HADS-A: ' + (totals.hadsA !== null ? totals.hadsA : '—') + ' / 21',
                        'HADS-D: ' + (totals.hadsD !== null ? totals.hadsD : '—') + ' / 21',
                        'NPQ: ' + (totals.npq !== null ? totals.npq : '—') + ' / 72',
                        (isEn ? 'https://pppd.tech/en/' : 'https://pppd.tech/')
                    ].join(nl);
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(txt);
                    }
                    copyBtn.textContent = isEn ? '✓ Copied!' : '✓ Скопировано!';
                    setTimeout(function(){
                        copyBtn.textContent = isEn ? '📋 Copy My Scores to Notes' : '📋 Скопировать мои баллы в заметки';
                    }, 2200);
                });
            }

            // Hash deep-linking (#dhi-quiz, #hads-quiz, #npq-quiz, #tests-summary-card)
            function checkHash() {
                var h = (location.hash || '').toLowerCase();
                if (h.indexOf('hads') !== -1) switchTab('hads', false);
                else if (h.indexOf('npq') !== -1) switchTab('npq', false);
                else if (h.indexOf('summary') !== -1) switchTab('summary', false);
                else if (h.indexOf('dhi') !== -1) switchTab('dhi', false);
            }
            restoreStorage();
            checkHash();
            window.addEventListener('hashchange', checkHash);
        })();
        <\/script>`;

        const firstH2 = htmlContent.search(/<h2[\s>]/i);
        if (firstH2 !== -1) {
            return htmlContent.slice(0, firstH2) + appHTML + htmlContent.slice(firstH2);
        }
        return appHTML + htmlContent;
    }

    // Interactive Holmes–Rahe 12-Month Stress Calculator + Synced 90-Day Baseline Tracker for Chapter 3
    function injectBaselineTrackerSuite(htmlContent, isEn) {
        const hrEvents = isEn ? [
            [73, 'Divorce or painful breakup of a major relationship'],
            [63, 'Death or severe illness of a close family member'],
            [53, 'Acute illness, injury, surgery, or violent BPPV episode'],
            [50, 'Marriage or moving in with a partner'],
            [47, 'Job loss, layoff, or business failure'],
            [39, 'Career change, new job, or birth of a child'],
            [38, 'Major financial stress, mortgage, or large debt'],
            [35, 'Ongoing family or marital conflict'],
            [30, 'Legal disputes, audits, or high-stakes deadlines'],
            [29, 'Sharp increase in work responsibility / burnout'],
            [29, 'Close family member leaving home or relocating'],
            [26, 'Months of working without vacation or rest'],
            [25, 'Moving to a new city, house, or apartment'],
            [24, 'Chronic sleep disruption or night shifts'],
            [22, 'Major home renovation or living in chaos'],
            [20, 'High-pressure exams, certification, or thesis']
        ] : [
            [73, 'Развод или тяжёлый разрыв значимых отношений'],
            [63, 'Утрата или тяжёлая болезнь близкого человека'],
            [53, 'Острая болезнь, операция, травма или приступ ДППГ'],
            [50, 'Свадьба или начало совместной жизни'],
            [47, 'Увольнение, потеря дохода или закрытие дела'],
            [39, 'Смена работы / профессии или рождение ребёнка'],
            [38, 'Крупный кредит, ипотека или финансовая яма'],
            [35, 'Затяжной семейный конфликт и напряжение дома'],
            [30, 'Судебные споры, проверки, жёсткие дедлайны'],
            [29, 'Резкий рост ответственности и работа на износ'],
            [29, 'Отъезд близкого члена семьи или эмиграция'],
            [26, 'Полгода-год работы вообще без полноценного отпуска'],
            [25, 'Переезд в другую квартиру, город или страну'],
            [24, 'Хронический недосып, сбитый режим или ночные смены'],
            [22, 'Затяжной ремонт или стройка'],
            [20, 'Тяжёлые экзамены, защита проекта или аккредитация']
        ];

        const hrWidgetHTML = `
        <section id="hr-calculator" class="pppd-quiz-box">
            <div class="pppd-quiz-header">
                <div class="article-offer-eyebrow">${isEn ? 'INTERACTIVE AUDIT · PAST 12 MONTHS' : 'ИНТЕРАКТИВНЫЙ РАСЧЁТ · ПОСЛЕДНИЕ 12 МЕСЯЦЕВ'}</div>
                <h3>${isEn ? 'Calculate Your Holmes–Rahe Stress Score' : 'Посчитай свой балл стресса Холмса–Раэ'}</h3>
                <p class="pppd-quiz-legend">${isEn
                    ? 'Tap every life event that happened to you over the past 12 months before or during PPPD onset:'
                    : 'Отметь события, которые происходили в твоей жизни за последние 12 месяцев до начала или на фоне ПППГ:'}</p>
            </div>
            <div class="hr-grid" id="hr-items-grid">
                ${hrEvents.map((ev, idx) => `
                <div class="hr-item" data-hr-idx="${idx}" data-pts="${ev[0]}" role="checkbox" aria-checked="false" tabindex="0">
                    <span>${ev[1]}</span>
                    <span class="hr-pts">+${ev[0]}</span>
                </div>`).join('')}
            </div>
            <div class="quiz-result-box" style="margin-top:8px;">
                <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                    <div>
                        <span style="font-size:0.8rem;color:var(--text-secondary);display:block;">${isEn ? '12-Month Cumulative Stress:' : 'Накопленная нагрузка за 12 месяцев:'}</span>
                        <span id="hr-total-val" class="quiz-score-big">0</span>
                    </div>
                    <span id="hr-risk-badge" class="paywall-tier-badge" style="font-size:0.78rem;padding:4px 10px;">${isEn ? 'Low Load (<150)' : 'Низкая нагрузка (<150)'}</span>
                </div>
                <p id="hr-risk-desc" style="font-size:0.88rem;color:var(--text-secondary);margin:10px 0 0;">${isEn
                    ? 'Select events above to see your nervous system load.'
                    : 'Отметь события выше, чтобы увидеть реальный износ твоей вегетативной системы.'}</p>
            </div>
        </section>`;

        const trackerRows = isEn
            ? ['Point A (Start)', '+30 Days', '+60 Days', '+90 Days']
            : ['Точка А (Старт)', '+30 дней', '+60 дней', '+90 дней'];

        const trackerWidgetHTML = `
        <section id="point-a-tracker" class="pppd-quiz-box" style="border-color:var(--accent);">
            <div class="pppd-quiz-header">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                    <div>
                        <div class="article-offer-eyebrow">${isEn ? 'AUTO-SAVED IN YOUR BROWSER' : 'АВТОСОХРАНЕНИЕ В ТВОЁМ БРАУЗЕРЕ'}</div>
                        <h3>${isEn ? 'Interactive 90-Day Recovery Tracker' : 'Интерактивный 90-дневный трекер динамики'}</h3>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" id="import-diag-btn" class="diag-reset-btn" style="border-color:var(--accent);color:var(--accent);">${isEn ? '↓ Import Scores from Tests' : '↓ Подтянуть баллы из тестов'}</button>
                        <a href="52_dhi_hads_niigata_tests.html" class="diag-reset-btn" style="text-decoration:none;">${isEn ? 'Open Tests →' : 'Пройти тесты →'}</a>
                    </div>
                </div>
                <p id="tracker-delta-banner" class="pppd-quiz-legend" style="margin-top:6px !important;">${isEn
                    ? 'Fill in your starting scores today and revisit every 30 days. Everything stays saved locally on your device.'
                    : 'Заполни стартовую строку сегодня и возвращайся раз в 30 дней. Все цифры сохраняются прямо на твоём устройстве.'}</p>
            </div>
            <div class="table-wrap" style="margin:0 0 14px 0;">
                <table>
                    <thead>
                        <tr>
                            <th>${isEn ? 'Checkpoint' : 'Этап'}</th>
                            <th>${isEn ? 'Date' : 'Дата'}</th>
                            <th>DHI</th>
                            <th>HADS-A</th>
                            <th>HADS-D</th>
                            <th>NPQ</th>
                            <th>${isEn ? 'Key Win / Note' : 'Главная победа'}</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${trackerRows.map((label, r) => `
                        <tr>
                            <td><strong>${label}</strong></td>
                            <td><input type="text" class="tracker-input" data-tr="${r}" data-col="date" placeholder="${isEn ? 'YYYY-MM-DD' : 'ДД.ММ.ГГ'}"></td>
                            <td><input type="number" min="0" max="100" class="tracker-input" data-tr="${r}" data-col="dhi" placeholder="0–100"></td>
                            <td><input type="number" min="0" max="21" class="tracker-input" data-tr="${r}" data-col="ha" placeholder="0–21"></td>
                            <td><input type="number" min="0" max="21" class="tracker-input" data-tr="${r}" data-col="hd" placeholder="0–21"></td>
                            <td><input type="number" min="0" max="72" class="tracker-input" data-tr="${r}" data-col="npq" placeholder="0–72"></td>
                            <td><input type="text" class="tracker-input" style="min-width:130px;" data-tr="${r}" data-col="note" placeholder="${r === 0 ? (isEn ? 'Baseline' : 'Точка старта') : '...'}"></td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>
            <button type="button" id="copy-tracker-btn" class="paywall-tier-btn secondary" style="max-width:300px;">${isEn ? '📋 Copy 90-Day Log to Notes' : '📋 Скопировать дневник в заметки'}</button>
        </section>
        <script>
        (function(){
            var isEn = ${isEn ? 'true' : 'false'};
            var HR_KEY = 'pppd_hr_v1';
            var TR_KEY = 'pppd_tracker_v1';
            var DIAG_KEY = 'pppd_diag_v1';
            var hrChecked = {};
            var trData = [{},{},{},{}];

            function renderHR() {
                var sum = 0;
                document.querySelectorAll('.hr-item').forEach(function(el){
                    var idx = el.getAttribute('data-hr-idx');
                    var on = !!hrChecked[idx];
                    el.classList.toggle('checked', on);
                    el.setAttribute('aria-checked', on ? 'true' : 'false');
                    if (on) sum += parseInt(el.getAttribute('data-pts'), 10);
                });
                document.getElementById('hr-total-val').textContent = sum + (isEn ? ' pts' : ' б.');
                var b = document.getElementById('hr-risk-badge');
                var d = document.getElementById('hr-risk-desc');
                if (sum >= 300) {
                    b.textContent = isEn ? 'High Overload (300+)' : 'Критическая перегрузка (300+)';
                    d.textContent = isEn
                        ? 'Your nervous system absorbed massive cumulative stress over 12 months. PPPD was a predictable overload fuse — not a mysterious disease.'
                        : 'За год твоя нервная система выдержала колоссальный износ. ПППГ стало предсказуемым срабатыванием предохранителя, а не «загадочной поломкой».';
                } else if (sum >= 150) {
                    b.textContent = isEn ? 'Moderate Overload (150–299)' : 'Умеренная перегрузка (150–299)';
                    d.textContent = isEn
                        ? 'Substantial background load depleted your autonomic reserve before symptoms started.'
                        : 'Накопленный фон заметно истощил вегетативный ресурс ещё до появления шаткости.';
                } else {
                    b.textContent = isEn ? 'Low Load (<150)' : 'Низкая нагрузка (<150)';
                    d.textContent = isEn
                        ? 'Low life-event score — your PPPD is likely driven primarily by an acute vestibular scare (BPPV/panic) and anxious scanning.'
                        : 'Фоновый стресс умеренный — скорее всего, ПППГ запустилось острым испугом (ДППГ / панической атакой) и привычкой сканировать тело.';
                }
            }

            try {
                var savedHR = JSON.parse(localStorage.getItem(HR_KEY) || '{}');
                if (savedHR && typeof savedHR === 'object') hrChecked = savedHR;
            } catch(e) {}
            renderHR();

            document.querySelectorAll('.hr-item').forEach(function(el){
                el.addEventListener('click', function(){
                    var idx = el.getAttribute('data-hr-idx');
                    hrChecked[idx] = !hrChecked[idx];
                    try { localStorage.setItem(HR_KEY, JSON.stringify(hrChecked)); } catch(e) {}
                    renderHR();
                });
            });

            function updateDeltaBanner() {
                var el = document.getElementById('tracker-delta-banner');
                var defaultTxt = isEn
                    ? 'Fill in your starting scores today and revisit every 30 days. Everything stays saved locally on your device.'
                    : 'Заполни стартовую строку сегодня и возвращайся раз в 30 дней. Все цифры сохраняются прямо на твоём устройстве.';
                var startDhi = parseInt(trData[0] && trData[0].dhi, 10);
                var latestDhi = null;
                for (var i = 3; i >= 1; i--) {
                    var v = parseInt(trData[i] && trData[i].dhi, 10);
                    if (!isNaN(v)) { latestDhi = v; break; }
                }
                if (!isNaN(startDhi) && latestDhi !== null && (startDhi - latestDhi) > 0) {
                    var diff = startDhi - latestDhi;
                    el.textContent = isEn
                        ? '✓ Verified Progress: Your DHI dropped by ' + diff + ' points (from ' + startDhi + ' to ' + latestDhi + ')' + (diff >= 18 ? ' — Clinically Significant Recovery!' : '!')
                        : '✓ Подтверждённый прогресс: твой DHI снизился на ' + diff + ' б. (с ' + startDhi + ' до ' + latestDhi + ')' + (diff >= 18 ? ' — клинически значимый прорыв!' : '!');
                    el.style.color = '#3fb950';
                } else if (el) {
                    el.textContent = defaultTxt;
                    el.style.color = '';
                }
            }

            function syncInputsFromData() {
                document.querySelectorAll('.tracker-input').forEach(function(inp){
                    var r = parseInt(inp.getAttribute('data-tr'), 10);
                    var c = inp.getAttribute('data-col');
                    inp.value = (trData[r] && trData[r][c] !== undefined) ? trData[r][c] : '';
                });
                updateDeltaBanner();
            }

            function importFromDiag(onlyIfEmpty) {
                try {
                    var raw = JSON.parse(localStorage.getItem(DIAG_KEY) || 'null');
                    if (!raw || !raw.totals) return false;
                    var t = raw.totals;
                    if (t.dhi === null && t.hadsA === null && t.npq === null) return false;
                    if (onlyIfEmpty && (trData[0].dhi || trData[0].ha || trData[0].npq)) return false;
                    trData[0].date = raw.updatedAt || new Date().toISOString().split('T')[0];
                    if (t.dhi !== null) trData[0].dhi = String(t.dhi);
                    if (t.hadsA !== null) trData[0].ha = String(t.hadsA);
                    if (t.hadsD !== null) trData[0].hd = String(t.hadsD);
                    if (t.npq !== null) trData[0].npq = String(t.npq);
                    if (!trData[0].note) trData[0].note = isEn ? 'Baseline imported' : 'Точка старта';
                    localStorage.setItem(TR_KEY, JSON.stringify(trData));
                    syncInputsFromData();
                    return true;
                } catch(e) { return false; }
            }

            try {
                var savedTR = JSON.parse(localStorage.getItem(TR_KEY) || 'null');
                if (Array.isArray(savedTR) && savedTR.length === 4) trData = savedTR;
            } catch(e) {}
            if (!importFromDiag(true)) syncInputsFromData();

            document.querySelectorAll('.tracker-input').forEach(function(inp){
                inp.addEventListener('input', function(){
                    var r = parseInt(inp.getAttribute('data-tr'), 10);
                    var c = inp.getAttribute('data-col');
                    if (!trData[r]) trData[r] = {};
                    trData[r][c] = inp.value;
                    try { localStorage.setItem(TR_KEY, JSON.stringify(trData)); } catch(e) {}
                    updateDeltaBanner();
                });
            });

            var impBtn = document.getElementById('import-diag-btn');
            if (impBtn) {
                impBtn.addEventListener('click', function(){
                    var ok = importFromDiag(false);
                    impBtn.textContent = ok
                        ? (isEn ? '✓ Imported into Point A!' : '✓ Баллы подтянуты в Точку А!')
                        : (isEn ? 'Take the tests first →' : 'Сначала пройди онлайн-тесты →');
                    if (!ok) setTimeout(function(){ location.href = '52_dhi_hads_niigata_tests.html'; }, 700);
                });
            }

            var cpBtn = document.getElementById('copy-tracker-btn');
            if (cpBtn) {
                cpBtn.addEventListener('click', function(){
                    var nl = String.fromCharCode(10);
                    var labels = isEn ? ['Point A', '+30d', '+60d', '+90d'] : ['Точка А', '+30 дн.', '+60 дн.', '+90 дн.'];
                    var lines = [isEn ? 'PPPD 90-Day Recovery Log:' : 'Дневник динамики ПППГ (90 дней):'];
                    trData.forEach(function(row, i){
                        lines.push(labels[i] + ' (' + (row.date || '—') + '): DHI=' + (row.dhi || '—') + ', HADS-A=' + (row.ha || '—') + ', HADS-D=' + (row.hd || '—') + ', NPQ=' + (row.npq || '—') + (row.note ? ' — ' + row.note : ''));
                    });
                    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lines.join(nl));
                    cpBtn.textContent = isEn ? '✓ Copied!' : '✓ Скопировано!';
                    setTimeout(function(){ cpBtn.textContent = isEn ? '📋 Copy 90-Day Log to Notes' : '📋 Скопировать дневник в заметки'; }, 2000);
                });
            }
        })();
        <\/script>`;

        const h2List = [...htmlContent.matchAll(/<h2[\s>]/gi)].map(m => m.index);
        // h2[0]=Habituation, h2[1]=Tactical Key, h2[2]=Holmes-Rahe, h2[3]=90-Day Tracker
        if (h2List.length >= 4) {
            const hrPos = htmlContent.lastIndexOf('<hr');
            const afterTrackerSection = hrPos > h2List[3] ? hrPos : htmlContent.length;
            // Replace the static placeholder table inside section 4 with our interactive tracker
            const sec4Clean = htmlContent.slice(h2List[3], afterTrackerSection).replace(/<div class="table-wrap">[\s\S]*?<\/div>|<table[\s\S]*?<\/table>/i, trackerWidgetHTML);
            return (
                htmlContent.slice(0, h2List[3]) +
                hrWidgetHTML +
                sec4Clean +
                htmlContent.slice(afterTrackerSection)
            );
        }
        return htmlContent + hrWidgetHTML + trackerWidgetHTML;
    }

    // Mid-article New Year promo hook for free SEO articles & chapters
    function injectMidArticlePromoHTML(html, chapter, isEn) {
        if (!html || chapter.id === '52_dhi_hads_niigata_tests' || chapter.id === '03_baseline_tests') return html;
        const h2Matches = [...html.matchAll(/<h2[\s>]/gi)];
        if (h2Matches.length < 3) return html;
        const targetIdx = h2Matches[Math.min(2, Math.floor(h2Matches.length / 2))].index;
        const box = isEn
            ? `<div class="mid-article-promo">
                <div class="mid-article-promo-text">🎄 <strong>Year-End Price until Dec 31:</strong> Unlock all ${CHAPTERS_EN.filter(c => !c.hidden).length} structured chapters (Modules 0–4) + always-updated PDF for <strong>$99</strong> instead of <s>$149</s> (price increases Jan 1).</div>
                <a href="#article-offer" class="mid-article-promo-btn">Unlock Full Book ($99) →</a>
               </div>\n`
            : `<div class="mid-article-promo">
                <div class="mid-article-promo-text">🎄 <strong>До 31 декабря — 5 000 ₽ вместо <s>7 500 ₽</s>:</strong> с 1 января плановое повышение цены. Забери полную книгу «Точка Опоры» (${CHAPTERS_RU.filter(c => !c.hidden).length} ${ruGlav(CHAPTERS_RU.filter(c => !c.hidden).length)}) + актуальный PDF и таблицы экспозиции навсегда (дешевле одного приёма невролога).</div>
                <a href="#article-offer" class="mid-article-promo-btn">Забрать за 5 000 ₽ до НГ →</a>
               </div>\n`;
        return html.slice(0, targetIdx) + box + html.slice(targetIdx);
    }

    // Conversion block appended to all free chapters & SEO articles
    function buildFreeArticleOfferHTML(chapter, isEn) {
        const links = getContactLinks(isEn, chapter.title);
        const showQuizLink = chapter.id !== '52_dhi_hads_niigata_tests';
        const lg = isEn ? 'en' : 'ru';
        const chaptersList = isEn ? CHAPTERS_EN : CHAPTERS_RU;
        const visibleBook = chaptersList.filter(c => !c.hidden);
        const bookCount = visibleBook.length;
        const freeCount = getFreeAudioSet(isEn).size;
        const fullHoursDec = fmtHoursDec(sumDurSecs(lg, visibleBook.map(c => c.id)));
        const isAudiobookHub = chapter.id === 'audiobook';
        const isArticlesHub = chapter.id === 'articles';
        const isCaseStudies = chapter.id === '24_case_studies';
        const isBookChapter = !chapter.hidden;
        if (isEn) {
            const offerTitle = isAudiobookHub
                ? `Unlock All ${bookCount} Audiobook Chapters (${fullHoursDec}h + M4B)`
                : (isCaseStudies
                    ? 'All 14 People Followed One System — Unlock the Full Protocol'
                    : (isBookChapter
                        ? 'Ready for Modules 2–4? Unlock the Complete System'
                        : 'Stop Piecing Articles Together — Follow the Step-by-Step Book'));
            const offerLead = isAudiobookHub
                ? `You have free access to ${freeCount} chapters (Modules 0–1 + Real Recovery Case Studies). Unlock <strong>Modules 2–4</strong> to stream all ${bookCount} studio audiobook chapters online with screen-off playback or download the complete ${fullHoursDec}-hour M4B file — plus the full online book and always-updated PDF.`
                : (isCaseStudies
                    ? `You just read 14 real recovery stories from our YouTube channel — this chapter is completely free. In <strong>Modules 2–4</strong> of “Point of Support”, you get the exact protocols they used to recover: breaking the Adrenaline Loop, dismantling CAS &amp; health anxiety, step-by-step exposure ladders for supermarkets, agoraphobia, and driving, derealization reset, and setback defense.`
                    : (isBookChapter
                        ? `This chapter is part of your ${freeCount} free chapters (Modules 0–1 + Recovery Case Studies). In <strong>Modules 2–4</strong> of “Point of Support”, you get the complete practical self-help roadmap: breaking the Adrenaline Loop, dismantling CAS &amp; health anxiety, Supermarket Exposure ladders, Derealization reset, and Setback defense.`
                        : (isArticlesHub
                            ? `These articles answer individual symptom questions. In <strong>Modules 2–4</strong> of “Point of Support”, everything comes together into one structured self-help roadmap: breaking the Adrenaline Loop, dismantling CAS &amp; health anxiety, Supermarket Exposure ladders, Derealization reset, and Setback defense.`
                            : `This article covers one piece of the puzzle. In <strong>Modules 2–4</strong> of “Point of Support”, you get the complete practical self-help roadmap: breaking the Adrenaline Loop, dismantling CAS &amp; health anxiety, Supermarket Exposure ladders, Derealization reset, and Setback defense.`)));
            return `
            <section id="article-offer" class="article-offer-box">
                <div class="ny-promo-banner">
                    <span class="ny-promo-banner-left">
                        <span class="ny-promo-pill">🎄 Year-End Promo</span>
                        <span>Through Dec 31: Full Book Access Key is <strong>$99</strong> instead of <s>$149</s> — planned price increase on Jan 1</span>
                    </span>
                    <span class="ny-promo-timer" data-ny-timer="en">Until Dec 31</span>
                </div>
                <div class="article-offer-eyebrow">COMPLETE SELF-HELP E-BOOK</div>
                <div class="article-offer-title">${offerTitle}</div>
                <p class="article-offer-lead">${offerLead}</p>
                ${showQuizLink ? `<a href="52_dhi_hads_niigata_tests.html#pppd-quiz" class="article-offer-quiz-link">📊 Take the Interactive Self-Check Questionnaires →</a>` : ''}
                <div class="paywall-tiers" style="margin:0 auto 8px;grid-template-columns:1fr;max-width:480px;">
                    <div class="paywall-tier featured">
                        <div>
                            <span class="paywall-tier-badge">Year-End Promo · Save $50</span>
                            <div class="paywall-tier-name">Full Book + Live PDF + ${fullHoursDec}h Audiobook</div>
                            <div class="paywall-tier-price-row">
                                <span class="paywall-tier-price">$99</span>
                                <span class="paywall-tier-old">$149</span>
                            </div>
                            <div class="paywall-tier-note">✓ Save $50 until Dec 31 · Lifetime key + all updates</div>
                            <p class="paywall-tier-desc">Instant key to unlock all ${bookCount} chapters (Modules 0–4) online, download the always-updated full PDF edition, and stream or download the complete ${fullHoursDec}-hour studio audiobook (${bookCount} chapters + M4B) directly on pppd.tech.</p>
                        </div>
                        <div class="paywall-tier-actions">
                            <a href="${links.bookTg}" target="_blank" rel="noopener" class="paywall-tier-btn primary">${links.bookBtnLabel}</a>
                            <a href="09_adrenaline_loop.html" class="paywall-tier-btn secondary">Preview Locked Modules (Free Teaser)</a>
                        </div>
                    </div>
                </div>
                <div class="paywall-disclaimer">
                    Educational self-help book &amp; audiobook based on personal lived experience. Not medical advice, clinical diagnosis, or medical treatment.
                </div>
            </section>`;
        }
        const ruOfferTitle = isAudiobookHub
            ? `Открой полную аудиокнигу (${bookCount} ${ruGlav(bookCount)}, ${fullHoursDec} ч + M4B)`
            : (isCaseStudies
                ? 'Все эти люди прошли одну систему — забери её целиком'
                : (isBookChapter
                    ? 'Готов к Модулям 2–4? Забери полную систему до повышения цены'
                    : 'Хватит собирать пазл по кускам — забери всю систему до повышения цены'));
        const ruOfferLead = isAudiobookHub
            ? `${freeCount} глав (Модули 0–1 + реальные истории выздоровления) доступны бесплатно прямо на сайте. Открой <strong>Модули 2–4</strong>, чтобы слушать полную аудиокнигу (${bookCount} ${ruGlav(bookCount)}) с выключенным экраном или скачать единый файл M4B (${fullHoursDec} ч) — вместе с полной книгой и актуальным PDF.`
            : (isCaseStudies
                ? `Ты только что прочитал 14 реальных историй выхода с нашего YouTube-канала — эта глава открыта бесплатно. В закрытых <strong>Модулях 2–4</strong> книги «Точка Опоры» собраны те самые протоколы, по которым они выходили: разрыв адреналиновой петли, снятие ипохондрии и капкана CAS, лестницы экспозиции для ТЦ, агорафобии и руля, выход из дереализации и защита от откатов.`
                : (isBookChapter
                    ? `Эта глава входит в ${freeCount} бесплатных глав (Модули 0–1 + Истории выздоровления). В закрытых <strong>Модулях 2–4</strong> книги «Точка Опоры» собрана вся основная работа: разрыв адреналиновой петли, выход из ипохондрии и капкана CAS, таблицы экспозиции для магазинов и улиц, снятие дереализации и защита от откатов.`
                    : (isArticlesHub
                        ? `Статьи закрывают отдельные вопросы по симптомам. В закрытых <strong>Модулях 2–4</strong> книги «Точка Опоры» всё собрано в единую пошаговую систему: разрыв адреналиновой петли, выход из ипохондрии и капкана CAS, таблицы экспозиции, снятие дереализации и защита от откатов.`
                        : `Эта статья — только один элемент. В закрытых <strong>Модулях 2–4</strong> книги «Точка Опоры» собрана полная пошаговая система: разрыв адреналиновой петли, выход из ипохондрии и капкана CAS, таблицы экспозиции для магазинов и улиц, снятие дереализации и защита от откатов.`)));
        return `
        <section id="article-offer" class="article-offer-box">
            <div class="ny-promo-banner">
                <span class="ny-promo-banner-left">
                    <span class="ny-promo-pill">🎄 Акция до 31 декабря</span>
                    <span>До Нового года цена полной книги <strong>5 000 ₽</strong> вместо <s>7 500 ₽</s> — с 1 января плановое повышение цен</span>
                </span>
                <span class="ny-promo-timer" data-ny-timer="ru">до 31 декабря</span>
            </div>
            <div class="article-offer-eyebrow">СЛЕДУЮЩИЙ ШАГ К ВЫЗДОРОВЛЕНИЮ</div>
            <div class="article-offer-title">${ruOfferTitle}</div>
            <p class="article-offer-lead">${ruOfferLead}</p>
            ${showQuizLink ? `<a href="52_dhi_hads_niigata_tests.html#pppd-quiz" class="article-offer-quiz-link">📊 Пройти онлайн-тесты DHI, HADS и опросник Ниигаты →</a>` : ''}
            <div class="paywall-tiers" style="margin-bottom:8px;">
                <div class="paywall-tier">
                    <div>
                        <div class="paywall-tier-name">Полная система (Книга + PDF + Аудио)</div>
                        <div class="paywall-tier-price-row">
                            <span class="paywall-tier-price">5 000 ₽</span>
                            <span class="paywall-tier-old">7 500 ₽</span>
                        </div>
                        <div class="paywall-tier-note">✓ Цена до 31 декабря · Навсегда + ${fullHoursDec} ч аудио (M4B)</div>
                        <p class="paywall-tier-desc">Полная книга (${bookCount} ${ruGlav(bookCount)}, Модули 0–4), актуальный PDF, рабочие таблицы СМЭР и студийная аудиокнига целиком (${fullHoursDec} ч — слушать онлайн с выключенным экраном или скачать M4B). С 1 января — 7 500 ₽.</p>
                    </div>
                    <div class="paywall-tier-actions">
                        <a href="${links.bookTg}" target="_blank" rel="noopener" class="paywall-tier-btn primary">Забрать за 5 000 ₽ до НГ (Telegram) →</a>
                        <a href="${links.maxUrl}" target="_blank" rel="noopener" class="paywall-tier-btn secondary">Оплатить через MAX (без VPN) →</a>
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
                        <p class="paywall-tier-desc">Бессрочный доступ ко всей книге, PDF и полной ${fullHoursDec}-часовой аудиокниге + 60 минут созвона с Максимом: разбор обследований, затыков и твой персональный план выхода.</p>
                    </div>
                    <div class="paywall-tier-actions">
                        <a href="${links.bundleTg}" target="_blank" rel="noopener" class="paywall-tier-btn accent">Забрать пакет (9 900 ₽) →</a>
                        <a href="${links.consultTg}" target="_blank" rel="noopener" class="paywall-tier-btn secondary">Только консультация — 7 500 ₽ <s style="opacity:0.65;margin-left:3px;">10 000 ₽</s></a>
                    </div>
                </div>
            </div>
        </section>`;
    }

    // Helper to extract ~25-30% teaser from Markdown for paid chapters (Google & Yandex indexing)
    function extractTeaserMarkdown(rawMd) {
        const match = rawMd.search(/^##\s+(?:3|4)\./m);
        if (match !== -1) {
            return rawMd.substring(0, match).trim();
        }
        const paragraphs = rawMd.split(/\n\n+/);
        let teaser = '';
        for (const p of paragraphs) {
            if ((teaser + p).length > 2800 && teaser.length > 1200) break;
            teaser += (teaser ? '\n\n' : '') + p;
        }
        return teaser || rawMd;
    }

    function extractFaqItems(rawMd) {
        const norm = String(rawMd || '').replace(/\r\n/g, '\n');
        const m = norm.match(/(?:^|\n)##\s+(?:Частые вопросы|Frequently Asked Questions|FAQ)[^\n]*\n([\s\S]*?)(?=\n##\s+|$)/i);
        if (!m) return [];
        const section = m[1];
        const parts = section.split(/(?:^|\n)###\s+/).slice(1);
        const items = [];
        parts.forEach(p => {
            const lines = p.trim().split('\n');
            const q = (lines[0] || '').trim();
            const a = lines.slice(1).join(' ')
                .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                .replace(/\*\*|__|`/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (q && a) items.push({ q, a });
        });
        return items;
    }

    // Helper to build HTML page
    function buildHTML(chapter, bodyContent, lang, isIndex = false, faqItems = []) {
        const isEn = lang === 'en';
        const chaptersList = isEn ? CHAPTERS_EN : CHAPTERS_RU;
        const visibleBookCount = chaptersList.filter(c => !c.hidden).length;
        const freeAudioCount = getFreeAudioSet(isEn).size;
        const fullBookAudioSec = sumDurSecs(lang, chaptersList.filter(c => !c.hidden).map(c => c.id));
        const fullBookHm = fmtHoursMins(fullBookAudioSec, isEn);
        const fullBookHmLong = fmtHoursMinsLong(fullBookAudioSec, isEn);
        const articlesCount = chaptersList.filter(c => c.hidden && c.id !== 'audiobook' && c.id !== 'articles' && c.id !== '52_dhi_hads_niigata_tests').length;
        const currentLangPrefix = isEn ? '/en' : '';
        const otherLangPrefix = isEn ? '' : '/en';

        const pageUrl = isIndex
            ? `${SITE_URL}${currentLangPrefix}/`
            : `${SITE_URL}${currentLangPrefix}/chapters/${chapter.id}.html`;

        const canonicalUrl = pageUrl;
        const ruUrl = isIndex
            ? `${SITE_URL}/`
            : `${SITE_URL}/chapters/${chapter.id}.html`;
        const enUrl = isIndex
            ? `${SITE_URL}/en/`
            : `${SITE_URL}/en/chapters/${chapter.id}.html`;

        const siteTitle = isEn ? 'Point of Support — Overcoming PPPD' : 'Точка Опоры — Выход из ПППГ';
        const authorName = isEn ? 'Maxim' : 'Максим';
        const rootPath = isIndex ? (isEn ? '..' : '.') : (isEn ? '../..' : '..');
        const cleanSeoTitle = fitSeoTitle(chapter.seoTitle);
        const cleanDesc = fitMetaDesc(chapter.description, chapter.title, isEn);
        const contactLinks = getContactLinks(isEn, chapter.title);

        // Schema.org JSON-LD
        // Schema.org 2026 Connected Knowledge Graph (for Google, Gemini, AI Overviews & Yandex)
        const lgCode = isEn ? 'en' : 'ru';
        const hasFreeAudio = getFreeAudioSet(isEn).has(chapter.id);
        const audioIsoDur = hasFreeAudio ? mmssToIsoDur(audioDurMap[lgCode][chapter.id]) : null;
        const audioContentUrl = hasFreeAudio
            ? (isEn ? `https://audio-en.pppd.tech/en-free/${chapter.id}.mp3?v=7` : `https://audio-ru.pppd.tech/ru-free/${chapter.id}.mp3?v=7`)
            : null;
        const isCollectionHub = chapter.id === 'articles' || chapter.id === 'audiobook';
        const hubBaseUrl = isEn ? `${SITE_URL}/en/chapters/` : `${SITE_URL}/chapters/`;
        const collectionItems = chapter.id === 'articles'
            ? chaptersList.filter(c => c.hidden && c.id !== 'articles' && c.id !== 'audiobook' && c.id !== '52_dhi_hads_niigata_tests')
            : (chapter.id === 'audiobook'
                ? chaptersList.filter(c => !c.hidden && getFreeAudioSet(isEn).has(c.id))
                : []);

        const schemaGraph = JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "WebSite",
                    "@id": `${SITE_URL}/#website`,
                    "url": `${SITE_URL}/`,
                    "name": isEn ? "Point of Support — Overcoming PPPD" : "Точка Опоры — Выход из ПППГ",
                    "description": isEn
                        ? "A step-by-step evidence-based system for overcoming PPPD (Persistent Postural-Perceptual Dizziness), health anxiety, and vestibular dysfunction."
                        : "Пошаговая система выхода из ПППГ (персистирующего постурально-перцептивного головокружения), невроза и тревожных расстройств.",
                    "inLanguage": isEn ? "en-US" : "ru",
                    "publisher": { "@id": `${SITE_URL}/#author` }
                },
                {
                    "@type": "Person",
                    "@id": `${SITE_URL}/#author`,
                    "name": authorName,
                    "url": isEn ? `${SITE_URL}/en/` : `${SITE_URL}/`,
                    "sameAs": [
                        "https://www.youtube.com/@_PPPD",
                        "https://t.me/pppd_vertigo",
                        "https://www.instagram.com/max_pppd"
                    ],
                    "description": isEn 
                        ? "Author of the 'Point of Support' guide, researcher with personal lived experience of overcoming PPPD." 
                        : "Автор руководства «Точка Опоры», исследователь с личным опытом полного преодоления ПППГ."
                },
                {
                    "@type": "MedicalCondition",
                    "@id": `${SITE_URL}/#condition-pppd`,
                    "name": isEn ? "Persistent Postural-Perceptual Dizziness (PPPD)" : "Персистирующее постурально-перцептивное головокружение (ПППГ)",
                    "alternateName": isEn 
                        ? ["PPPD", "3PD", "Persistent Postural-Perceptual Dizziness", "Chronic Subjective Dizziness"] 
                        : ["ПППГ", "PPPD", "3PD", "Персистирующее постуральное перцептивное головокружение", "Хроническое субъективное головокружение"],
                    "code": {
                        "@type": "MedicalCode",
                        "code": "AB32.0",
                        "codingSystem": "ICD-11"
                    }
                },
                {
                    "@type": isCollectionHub ? ["CollectionPage", "MedicalWebPage"] : "MedicalWebPage",
                    "@id": `${pageUrl}#webpage`,
                    "url": pageUrl,
                    "headline": cleanSeoTitle,
                    "description": cleanDesc,
                    "inLanguage": isEn ? "en-US" : "ru",
                    "isAccessibleForFree": chapter.paid ? "False" : "True",
                    ...(chapter.paid ? {
                        "hasPart": {
                            "@type": "WebPageElement",
                            "isAccessibleForFree": "False",
                            "cssSelector": "#paywall-container"
                        }
                    } : {}),
                    ...(hasFreeAudio ? { "associatedMedia": { "@id": `${pageUrl}#audio` } } : {}),
                    ...(isCollectionHub ? { "mainEntity": { "@id": `${pageUrl}#itemlist` } } : {}),
                    "datePublished": "2026-06-01",
                    "dateModified": dateISO,
                    "isPartOf": { "@id": `${SITE_URL}/#website` },
                    "author": { "@id": `${SITE_URL}/#author` },
                    "publisher": { "@id": `${SITE_URL}/#author` },
                    "about": { "@id": `${SITE_URL}/#condition-pppd` },
                    "breadcrumb": { "@id": `${pageUrl}#breadcrumb` },
                    "mainEntityOfPage": pageUrl
                },
                ...(hasFreeAudio ? [{
                    "@type": "AudioObject",
                    "@id": `${pageUrl}#audio`,
                    "name": isEn ? `${chapter.title} — Audiobook Chapter` : `${chapter.title} — аудиоверсия главы`,
                    "description": cleanDesc,
                    "contentUrl": audioContentUrl,
                    "encodingFormat": "audio/mpeg",
                    ...(audioIsoDur ? { "duration": audioIsoDur } : {}),
                    "inLanguage": isEn ? "en-US" : "ru",
                    "isAccessibleForFree": true,
                    "author": { "@id": `${SITE_URL}/#author` }
                }] : []),
                ...(isCollectionHub ? [{
                    "@type": "ItemList",
                    "@id": `${pageUrl}#itemlist`,
                    "name": chapter.title,
                    "numberOfItems": collectionItems.length,
                    "itemListElement": collectionItems.map((it, idx) => ({
                        "@type": "ListItem",
                        "position": idx + 1,
                        "name": it.title,
                        "url": `${hubBaseUrl}${it.id}.html`
                    }))
                }] : []),
                {
                    "@type": "BreadcrumbList",
                    "@id": `${pageUrl}#breadcrumb`,
                    "itemListElement": [
                        { "@type": "ListItem", "position": 1, "name": isEn ? "Point of Support" : "Точка Опоры", "item": isEn ? `${SITE_URL}/en/` : `${SITE_URL}/` },
                        ...(isIndex ? [] : [{ "@type": "ListItem", "position": 2, "name": chapter.title, "item": pageUrl }]),
                    ]
                },
                ...(faqItems && faqItems.length > 0 ? [{
                    "@type": "FAQPage",
                    "@id": `${pageUrl}#faq`,
                    "mainEntity": faqItems.map(it => ({
                        "@type": "Question",
                        "name": it.q,
                        "acceptedAnswer": { "@type": "Answer", "text": it.a }
                    }))
                }] : [])
            ]
        });

        // Build TOC nav for sidebar
        const visibleChapters = chaptersList.filter(ch => !ch.hidden);
        const tocHTML = visibleChapters.map((ch, i) => {
            const chUrl = `${ch.id}.html`;
            const isActive = ch.id === chapter.id;
            const moduleHeader = (ch.module && (i === 0 || visibleChapters[i - 1].module !== ch.module))
                ? `<div class="toc-module">${ch.module}</div>` : '';
            return `${moduleHeader}${renderTocItemHTML(ch, chUrl, isActive, isEn)}`;
        }).join('\n');

        // Language Switcher Buttons with SVG flags (Icons only)
        const flagRuSVG = `<svg class="lang-flag-svg" width="18" height="12" viewBox="0 0 640 480" aria-hidden="true"><g fill-rule="evenodd" stroke-width="1pt"><path fill="#ffffff" d="M0 0h640v480H0z"/><path fill="#0039a6" d="M0 160h640v320H0z"/><path fill="#d52b1e" d="M0 320h640v160H0z"/></g></svg>`;
        const flagEnSVG = `<svg class="lang-flag-svg" width="18" height="12" viewBox="0 0 60 30" aria-hidden="true"><path fill="#012169" d="M0 0h60v30H0z"/><path stroke="#ffffff" stroke-width="6" d="M0 0l60 30M60 0L0 30"/><path stroke="#C8102E" stroke-width="4" d="M0 0l60 30M60 0L0 30"/><path stroke="#ffffff" stroke-width="10" d="M30 0v30M0 15h60"/><path stroke="#C8102E" stroke-width="6" d="M30 0v30M0 15h60"/></svg>`;
        const ruHref = isIndex ? (isEn ? '../../' : '../') : (isEn ? `../../chapters/${chapter.id}.html` : '#');
        const enHref = isIndex ? (isEn ? '#' : 'en/') : (isEn ? '#' : `../en/chapters/${chapter.id}.html`);

        const langSwitcherHTML = `
            <div class="lang-switch-container">
                ${isEn 
                    ? `<a href="${ruHref}" class="lang-badge-link" title="Русская версия">${flagRuSVG}</a><span class="lang-badge-active" title="English version">${flagEnSVG}</span>` 
                    : `<span class="lang-badge-active" title="Русская версия">${flagRuSVG}</span><a href="${enHref}" class="lang-badge-link" title="English version">${flagEnSVG}</a>`
                }
            </div>
        `;

        // Related chapters (Keyword-scored semantic clustering, excluding hub pages)
        const myWords = new Set(String(chapter.keywords || '').toLowerCase().split(/[,;\s]+/).filter(w => w.length > 3));
        const scoredCandidates = chaptersList
            .filter(c => c.id !== chapter.id && c.id !== 'articles' && c.id !== 'audiobook')
            .map((c, idx) => {
                const words = String(c.keywords || '').toLowerCase().split(/[,;\s]+/).filter(w => w.length > 3);
                let score = 0;
                words.forEach(w => { if (myWords.has(w)) score += 3; });
                if (c.module && c.module === chapter.module && !c.hidden && !chapter.hidden) score += 4;
                // Deterministic tie-breaker so links distribute evenly across all pages
                score += ((idx + chapter.id.charCodeAt(0)) % 5) * 0.1;
                return { ch: c, score };
            })
            .sort((a, b) => b.score - a.score);

        const related = scoredCandidates.slice(0, 4).map(x => x.ch);
        const relatedHTML = related.map(ch => `
            <a href="${ch.id}.html" style="display:block;padding:12px 18px;background:var(--bg-card);border:1px solid var(--border);border-radius:8px;color:var(--text-primary);text-decoration:none;font-size:0.92rem;transition:all 0.25s;"
            onmouseover="this.style.borderColor='var(--accent)';this.style.transform='translateX(4px)'"
            onmouseout="this.style.borderColor='var(--border)';this.style.transform='none'">${ch.title}${ch.paid ? ' 🔒' : ''}</a>
        `).join('\n');

        // Separate navigation sequences: Book chapters navigate strictly through book chapters; SEO guides through SEO guides; hub pages have no prev/next
        const isHubPage = chapter.id === 'articles' || chapter.id === 'audiobook';
        const navPool = isHubPage ? [] : (chapter.hidden ? chaptersList.filter(c => c.hidden && c.id !== 'articles' && c.id !== 'audiobook') : visibleChapters);
        const navIdx = navPool.findIndex(c => c.id === chapter.id);
        const prevChapter = navIdx > 0 ? navPool[navIdx - 1] : null;
        const nextChapter = (navIdx !== -1 && navIdx < navPool.length - 1) ? navPool[navIdx + 1] : null;

        const prevHTML = prevChapter 
            ? `<a href="${prevChapter.id}.html" class="chapter-nav-btn prev">← ${isEn ? 'Previous: ' : 'Назад: '}${prevChapter.title}</a>` 
            : '<span></span>';
        const nextHTML = nextChapter 
            ? `<a href="${nextChapter.id}.html" class="chapter-nav-btn next">${isEn ? 'Next: ' : 'Далее: '}${nextChapter.title}${nextChapter.paid ? ' 🔒' : ''} →</a>` 
            : '<span></span>';

        const pdfDownloadName = isEn ? 'Point_of_Support_PPPD_Guide.pdf' : 'Точка_Опоры_Выход_из_ПППГ.pdf';
        const pdfFileSrc = isEn ? '/e_8b3a9c72d1f40e56.pdf' : '/r_015744dc3f28b49e.pdf';

        return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'ru'}">
<head>
    <!-- Google Tag Manager (deferred) -->
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-6Z4JVYQE1S');
      setTimeout(function(){
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(w,d,'script','dataLayer','GTM-K4QD4CK8');
        var gs=d.createElement('script');gs.async=true;gs.src='https://www.googletagmanager.com/gtag/js?id=G-6Z4JVYQE1S';d.head.appendChild(gs);
      }.bind(null,window,document), 2500);
    </script>
    <!-- End Google Tag Manager -->
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0a0e1a">
    <meta name="color-scheme" content="dark light">
    <link rel="icon" href="${rootPath}/favicon.ico" sizes="any">
    <link rel="icon" href="${rootPath}/favicon.svg" type="image/svg+xml">
    <link rel="icon" href="${rootPath}/favicon-32x32.png" type="image/png" sizes="32x32">
    <link rel="icon" href="${rootPath}/favicon-16x16.png" type="image/png" sizes="16x16">
    <link rel="apple-touch-icon" href="${rootPath}/apple-touch-icon.png">

    <!-- SEO Meta -->
    <title>${escAttr(cleanSeoTitle)}</title>
    <meta name="description" content="${escAttr(cleanDesc)}">
    <meta name="keywords" content="${escAttr(chapter.keywords)}">
    <meta name="author" content="${authorName}">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
    <link rel="canonical" href="${canonicalUrl}">
    <link rel="alternate" hreflang="ru" href="${ruUrl}" />
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="x-default" href="${enUrl}" />

    <!-- Open Graph -->
    <meta property="og:type" content="article">
    <meta property="og:title" content="${escAttr(cleanSeoTitle)}">
    <meta property="og:description" content="${escAttr(cleanDesc)}">
    <meta property="og:url" content="${pageUrl}">
    <meta property="og:image" content="${SITE_URL}/${isEn ? 'og-cover-en.jpg' : 'og-cover.jpg'}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:site_name" content="${siteTitle}">
    <meta property="og:locale" content="${isEn ? 'en_US' : 'ru_RU'}">
    <meta property="og:locale:alternate" content="${isEn ? 'ru_RU' : 'en_US'}">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escAttr(cleanSeoTitle)}">
    <meta name="twitter:description" content="${escAttr(cleanDesc)}">
    <meta name="twitter:image" content="${SITE_URL}/${isEn ? 'og-cover-en.jpg' : 'og-cover.jpg'}">

    <!-- Schema.org 2026 Connected Graph -->
    <script type="application/ld+json">${schemaGraph}</script>

    <!-- Fonts & Styles -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,400&family=Inter:wght@400;500;600&display=swap" media="print" onload="this.media='all'">
    <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,400&family=Inter:wght@400;500;600&display=swap">
    </noscript>
    <style>${minifiedCss}</style>
    <script>try{if(localStorage.getItem('${isEn ? 'point-of-support-license-key' : 'tochka-opory-license-key'}'))document.documentElement.classList.add('is-licensed');}catch(e){}<\/script>
</head>
<body>
    <!-- Google Tag Manager (noscript) -->
    <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-K4QD4CK8"
    height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
    <!-- End Google Tag Manager (noscript) -->
    <!-- Reading progress bar -->
    <div id="progress-bar" class="progress-bar">
        <div id="progress-fill" class="progress-fill"></div>
    </div>

    <!-- Mobile menu toggle -->
    <button id="menu-toggle" class="menu-toggle" aria-label="${isEn ? 'Open navigation menu' : 'Открыть меню'}">
        <span></span><span></span><span></span>
    </button>
    <div id="sidebar-overlay" class="sidebar-overlay"></div>
    ${!isEn ? `<div id="en-detect-banner" class="en-detect-banner" role="region" aria-label="English language switch"><span>Reading in English?</span><a href="${enHref}" class="en-detect-btn">English Edition →</a><button type="button" class="en-detect-close" aria-label="Dismiss" onclick="document.getElementById('en-detect-banner').style.display='none';try{localStorage.setItem('en_banner_dismissed','1')}catch(e){}">✕</button></div>` : ''}

    <!-- Sidebar / Table of Contents -->
    <aside id="sidebar" class="sidebar">
        <div class="sidebar-header">
            <div class="sidebar-title-row">
                <div class="sidebar-title"><a href="../" style="text-decoration:none;color:inherit;">${isEn ? 'Point of Support' : 'Точка Опоры'}</a></div>
                <span class="ny-season-chip" title="${isEn ? 'Happy New Year 2027!' : 'С наступающим 2027 годом!'}">❄ ’27</span>
            </div>
            <p class="sidebar-subtitle">${isEn ? 'Overcoming PPPD' : 'Выход из ПППГ'}</p>
            ${langSwitcherHTML}
        </div>
        <div class="sidebar-tests-bar">
            <a href="${isIndex ? 'chapters/52_dhi_hads_niigata_tests.html' : '52_dhi_hads_niigata_tests.html'}" class="sidebar-tests-btn${chapter.id === '52_dhi_hads_niigata_tests' ? ' active' : ''}" title="${isEn ? 'Take Interactive DHI, HADS & Niigata PPPD Tests' : 'Пройти клинические онлайн-тесты DHI, HADS и NPQ'}">
                <span class="sidebar-tests-left">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                    <span>${isEn ? 'PPPD Online Tests' : 'Онлайн-тесты ПППГ'}</span>
                </span>
                <span class="sidebar-tests-badge">${isEn ? '3 scales' : '3 шкалы'}</span>
            </a>
            <a href="${isIndex ? 'chapters/audiobook.html' : 'audiobook.html'}" class="sidebar-tests-btn sidebar-audio-btn${chapter.id === 'audiobook' ? ' active' : ''}" title="${isEn ? `Open ${freeAudioCount}-Chapter Free Audiobook Playlist` : `Открыть плеер и список всех ${freeAudioCount} бесплатных глав аудиокниги`}">
                <span class="sidebar-tests-left">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
                    <span>${isEn ? 'Free Audiobook' : 'Аудиокнига'}</span>
                </span>
                <span class="sidebar-tests-badge">${isEn ? `${freeAudioCount} ch` : `${freeAudioCount} глав`}</span>
            </a>
            <a href="${isIndex ? 'chapters/articles.html' : 'articles.html'}" class="sidebar-tests-btn${chapter.id === 'articles' ? ' active' : ''}" title="${isEn ? 'Browse all PPPD & psychosomatics articles' : 'Открыть все статьи о ПППГ и психосоматике'}">
                <span class="sidebar-tests-left">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                    <span>${isEn ? 'Articles' : 'Статьи'}</span>
                </span>
                <span class="sidebar-tests-badge">${articlesCount}</span>
            </a>
        </div>
        <nav id="toc" class="toc" aria-label="${isEn ? 'Table of Contents' : 'Оглавление'}">
            ${tocHTML}
        </nav>
        <div class="sidebar-footer">
            <a id="sidebar-buy-book-link" href="${isEn ? EN_CHECKOUT_URLS.book : (chapter.paid ? '#paywall-container' : '#article-offer')}" ${isEn ? 'target="_blank" rel="noopener"' : ''} class="sidebar-buy-book-btn" title="${isEn ? 'Year-End Offer until Dec 31: Full Book + Live PDF ($99 instead of $149)' : `Новогодняя цена до 31 декабря: 5 000 ₽ вместо 7 500 ₽ (полная книга: ${visibleBookCount} ${ruGlav(visibleBookCount)} + PDF)`}">
                <span class="sidebar-buy-book-left">
                    <span>🎄</span>
                    <span>${isEn ? `Full Book (${visibleBookCount} ch)` : 'Полная книга'}</span>
                </span>
                <span class="sidebar-buy-book-price">${isEn ? '$99' : '5 000 ₽'} <span class="sidebar-buy-book-old">${isEn ? '$149' : '7 500'}</span></span>
            </a>
            <button type="button" onclick="openConsultToast()" id="sidebar-consult-btn" class="sidebar-consult-btn" title="${isEn ? 'Year-End Price until Dec 31: $150/h instead of $200' : 'Новогодняя цена до 31 декабря: 7 500 ₽/ч вместо 10 000 ₽'}">
                <span class="sidebar-consult-label">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    <span>${isEn ? '1-on-1 Call' : 'Консультация'}</span>
                </span>
                <span class="sidebar-consult-price">${isEn ? '$150' : '7 500 ₽'} <span class="sidebar-buy-book-old">${isEn ? '$200' : '10 000'}</span></span>
            </button>
            <a id="sidebar-pdf-link" class="sidebar-pdf" title="${isEn ? 'Download Book PDF' : 'Скачать всю книгу в PDF'}" style="display:none">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                ${isEn ? 'Download PDF Book' : 'Скачать книгу (PDF)'}
            </a>
            <div class="sidebar-socials">
                <a href="https://t.me/pppd_vertigo" target="_blank" rel="noopener" class="sidebar-social-btn tg" title="${isEn ? 'Telegram Community' : 'Telegram-чат ПППГ'}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
                    <span>TG</span>
                </a>
                <a href="https://www.youtube.com/@_PPPD" target="_blank" rel="noopener" class="sidebar-social-btn yt" title="${isEn ? 'YouTube Channel @_PPPD' : 'YouTube-канал @_PPPD'}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                    <span>YT</span>
                </a>
                <a href="https://vk.ru/pppd_vertigo" target="_blank" rel="noopener" class="sidebar-social-btn vk" title="${isEn ? 'VK Community' : 'Сообщество ВКонтакте'}">
                    <svg width="16" height="16" viewBox="0 0 576 512" fill="currentColor"><path d="M545 117.7c3.7-12.5 0-21.7-17.8-21.7h-58.9c-15 0-21.9 7.9-25.6 16.7 0 0-30 73.1-72.4 120.5-13.7 13.7-20 18.1-27.5 18.1-3.7 0-9.2-4.4-9.2-16.9V117.7c0-15-4.4-21.7-16.9-21.7H227.6c-9.4 0-15 7-15 13.5 0 14.2 21.2 17.5 23.4 57.5v86.8c0 19-3.4 22.5-10.9 22.5-20 0-68.6-73.4-97.4-157.4-5.8-16.3-11.5-22.9-26.6-22.9H42.2c-16.8 0-20.2 7.9-20.2 16.7 0 15.6 20 93.1 93.1 195.5C163.8 416 233 448 295.9 448c37.7 0 42.4-8.5 42.4-23.1v-52.9c0-16.9 3.6-20.2 15.5-20.2 8.8 0 23.9 4.4 59.1 38.3 40.2 40.2 46.8 57.9 69.5 57.9h58.9c16.8 0 25.3-8.5 20.4-25.1-5.3-16.4-24.3-40.2-49.6-68.6-13.7-16.3-34.3-33.8-40.5-42.5-8.8-11.3-6.3-16.3 0-26.6.1 0 71.3-100.5 78.6-134.5z"/></svg>
                    <span>VK</span>
                </a>
                <a href="https://www.instagram.com/max_pppd" target="_blank" rel="noopener" class="sidebar-social-btn ig" title="Instagram @max_pppd">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                    <span>IG</span>
                </a>
            </div>
            <button id="theme-toggle" class="theme-toggle" aria-label="${isEn ? 'Toggle Theme' : 'Переключить тему'}">
                <span class="theme-icon">🌙</span>
            </button>
            <div class="book-progress">
                <span id="progress-text">0%</span> ${isEn ? 'completed' : 'прочитано'}
            </div>
        </div>
    </aside>

    <!-- Main content area -->
    <main id="content" class="content">
        <!-- Breadcrumb -->
        <nav class="breadcrumb" aria-label="Navigation" itemscope itemtype="https://schema.org/BreadcrumbList">
            <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
                <a itemprop="item" href="../">
                    <span itemprop="name">${isEn ? 'Point of Support' : 'Точка Опоры'}</span>
                </a>
                <meta itemprop="position" content="1" />
            </span>
            <span class="breadcrumb-separator">→</span>
            <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
                <span itemprop="name" style="color:var(--text-secondary);">${chapter.title}</span>
                <link itemprop="item" href="${pageUrl}" />
                <meta itemprop="position" content="2" />
            </span>
        </nav>

        <aside class="medical-disclaimer-top" role="note">
            ${isEn
                ? '⚠️ <strong>Disclaimer:</strong> Informational self-help material based on personal lived experience — <strong>this is not a medical recommendation</strong> or clinical diagnosis. <strong>The product is not a medicine</strong> or medical service; where medications or exercises are mentioned, <strong>consultation with a doctor is necessary before use</strong>.'
                : '⚠️ <strong>Отказ от ответственности:</strong> Информационный материал (личный опыт автора) — <strong>не является медицинской рекомендацией</strong> или диагнозом. <strong>Продукт не является лекарственным средством</strong> или медуслугой; в связи с наличием справочной информации о медикаментах и упражнениях <strong>перед применением необходима консультация с врачом</strong>.'}
        </aside>

        <article class="chapter" itemscope itemtype="https://schema.org/Article">
            <meta itemprop="headline" content="${escAttr(cleanSeoTitle)}">
            <meta itemprop="author" content="${authorName}">
            ${bodyContent}
        </article>

        <!-- Related chapters -->
        <div style="max-width:var(--content-max);width:100%;margin-top:48px;padding-top:32px;border-top:1px solid var(--border);">
            <h3 style="font-family:var(--font-heading);margin-bottom:16px;color:var(--text-primary);">${isEn ? 'Related Chapters' : 'Читайте также'}</h3>
            <div style="display:grid;gap:8px;">
                ${relatedHTML}
            </div>
            <p style="margin-top:20px;text-align:center;">
                <a href="../" style="color:var(--accent);text-decoration:none;font-weight:500;">← ${isEn ? 'All Chapters of Point of Support' : 'Все главы книги «Точка Опоры»'}</a>
            </p>
        </div>

        <!-- Chapter navigation -->
        <nav class="chapter-nav" aria-label="Chapter navigation">
            ${prevHTML}
            ${nextHTML}
        </nav>
    </main>

    <script>
    // Theme toggle & Mobile menu
    (function() {
        const saved = localStorage.getItem('tochka-opory-theme');
        if (saved === 'light') {
            document.body.classList.add('light');
            document.querySelector('.theme-icon').textContent = '☀️';
        }
        document.getElementById('theme-toggle').addEventListener('click', function() {
            document.body.classList.toggle('light');
            const isLight = document.body.classList.contains('light');
            document.querySelector('.theme-icon').textContent = isLight ? '☀️' : '🌙';
            localStorage.setItem('tochka-opory-theme', isLight ? 'light' : 'dark');
        });
        const toggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');

        function closeSidebar() {
            if (sidebar) sidebar.classList.remove('open');
            if (toggle) toggle.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
            document.body.classList.remove('sidebar-open');
        }

        function openSidebar() {
            if (sidebar) sidebar.classList.add('open');
            if (toggle) toggle.classList.add('active');
            if (overlay) overlay.classList.add('active');
            document.body.classList.add('sidebar-open');
        }

        if (toggle && sidebar) {
            toggle.addEventListener('click', function(e) {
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

            var content = document.getElementById('content');
            if (content) {
                content.addEventListener('click', function() {
                    if (sidebar.classList.contains('open')) closeSidebar();
                });
            }

            document.querySelectorAll('.toc-item, .sidebar a').forEach(function(link) {
                link.addEventListener('click', function() {
                    closeSidebar();
                });
            });
            window.addEventListener('pageshow', closeSidebar);
        }

        // Show English switch banner for non-RU/CIS human browsers on Russian pages
        ${!isEn ? `try {
            if (!localStorage.getItem('en_banner_dismissed')) {
                var ua = navigator.userAgent || '';
                var langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).join(',').toLowerCase();
                if (langs && !/\\b(ru|uk|be|kk)\\b/.test(langs) && !/bot|crawl|spider|slurp|lighthouse|google|yandex|bing/i.test(ua)) {
                    var eb = document.getElementById('en-detect-banner');
                    if (eb) eb.style.display = 'flex';
                }
            }
        } catch(e) {}` : ''}

        // Show PDF download for licensed users, hide free-article offer card, & support 1-click #unlock=<KEY>
        var licenseKeyName = '${isEn ? 'point-of-support-license-key' : 'tochka-opory-license-key'}';
        function revealStaticLicensedUI() {
            document.documentElement.classList.add('is-licensed');
            var pdfLink = document.getElementById('sidebar-pdf-link');
            if (pdfLink) {
                pdfLink.href = '${pdfFileSrc}?v=' + Date.now();
                pdfLink.download = '${pdfDownloadName}';
                pdfLink.style.display = '';
            }
            var sbBuy = document.getElementById('sidebar-buy-book-link');
            if (sbBuy) sbBuy.style.display = 'none';
            var offerBox = document.getElementById('article-offer');
            if (offerBox) offerBox.style.display = 'none';
            document.querySelectorAll('.mid-article-promo').forEach(function(el) { el.style.display = 'none'; });
            var abBadge = document.querySelector('.sidebar-audio-btn .sidebar-tests-badge');
            if (abBadge) abBadge.textContent = '${isEn ? `${visibleBookCount} ch` : `${visibleBookCount} ${ruGlav(visibleBookCount)}`}';
            var abBtn = document.querySelector('.sidebar-audio-btn');
            if (abBtn) {
                abBtn.title = '${isEn ? `Open Full ${visibleBookCount}-Chapter Audiobook Playlist` : `Открыть плеер и список полной аудиокниги (${visibleBookCount} ${ruGlav(visibleBookCount)})`}';
                var abLbl = abBtn.querySelector('.sidebar-tests-left span');
                if (abLbl && ${isEn ? 'true' : 'false'}) abLbl.textContent = 'Full Audiobook';
            }
            document.querySelectorAll('.ab-all-link').forEach(function(el) { el.textContent = '${isEn ? `All ${visibleBookCount} chapters →` : `Вся книга (${visibleBookCount} ${ruGlav(visibleBookCount)}) →`}'; });
        }
        window.__revealStaticLicensedUI = revealStaticLicensedUI;
        window.__triggerFullBookPdfDownload = function(keyOverride) {
            var ua = navigator.userAgent || '';
            var isTgWv = /Telegram/i.test(ua) || (typeof window.TelegramWebviewProxy !== 'undefined');
            if (!isTgWv) {
                var a = document.createElement('a');
                a.href = '${pdfFileSrc}?v=' + Date.now();
                a.download = '${pdfDownloadName}';
                a.rel = 'noopener';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                return;
            }
            var k = encodeURIComponent(keyOverride || localStorage.getItem(licenseKeyName) || '');
            var dlUrl = location.origin + location.pathname + '#unlock=' + k + '&dl=1';
            try { navigator.clipboard.writeText(dlUrl); } catch(_) {
                var ta = document.createElement('textarea');
                ta.value = dlUrl; ta.style.cssText = 'position:fixed;left:-9999px';
                document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
            }
            var ov = document.createElement('div');
            ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;';
            ov.innerHTML = '<div style="background:#1a1a2e;border-radius:16px;padding:28px 24px;max-width:340px;text-align:center;color:#fff;font-family:Inter,sans-serif;">' +
                '<div style="font-size:40px;margin-bottom:12px;">✅</div>' +
                '<div style="font-size:17px;font-weight:600;margin-bottom:16px;">${isEn ? 'Link Copied!' : 'Ссылка скопирована!'}</div>' +
                '<div style="font-size:14px;line-height:1.6;color:#aab;margin-bottom:20px;">${isEn ? 'Telegram browser blocks PDF downloads.<br><br><strong style="color:#fff;">Open Safari / Chrome</strong> and paste the copied link — the latest full PDF book will download automatically.' : 'Встроенный браузер Telegram блокирует скачивание PDF.<br><br><strong style="color:#fff;">Открой Safari / Chrome</strong> и вставь ссылку — актуальный PDF книги скачается автоматически.'}</div>' +
                '<button onclick="this.parentElement.parentElement.remove()" style="background:#4a6adf;color:#fff;border:none;border-radius:10px;padding:12px 32px;font-size:15px;font-weight:600;cursor:pointer;">OK</button></div>';
            document.body.appendChild(ov);
            ov.addEventListener('click', function(e) { if (e.target === ov) ov.remove(); });
        };

        if (localStorage.getItem(licenseKeyName)) {
            revealStaticLicensedUI();
        }

        // Handle #unlock=<KEY> on any non-paywall static page (paywall pages handle & render immediately in their own block)
        if (!document.getElementById('paywall-screen') && location.hash && /^#unlock=/i.test(location.hash)) {
            var um = location.hash.match(/^#unlock=([^&]+)(?:&dl=(\d+))?/i);
            if (um) {
                var cand = decodeURIComponent(um[1]).trim();
                var autoDl = um[2] === '1';
                history.replaceState(null, '', location.pathname + location.search);
                if (cand && window.crypto && crypto.subtle) {
                    fetch('09_adrenaline_loop.md').then(function(r) { return r.text(); }).then(function(payload) {
                        var pts = payload.split('.');
                        var ivB = Uint8Array.from(atob(pts[0]), function(c) { return c.charCodeAt(0); }).buffer;
                        var ctB = Uint8Array.from(atob(pts[1]), function(c) { return c.charCodeAt(0); }).buffer;
                        return crypto.subtle.digest('SHA-256', new TextEncoder().encode(cand)).then(function(h) {
                            return crypto.subtle.importKey('raw', h, { name: 'AES-GCM' }, false, ['decrypt']);
                        }).then(function(k) {
                            return crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivB }, k, ctB);
                        });
                    }).then(function() {
                        localStorage.setItem(licenseKeyName, cand);
                        revealStaticLicensedUI();
                        if (autoDl) window.__triggerFullBookPdfDownload(cand);
                    }).catch(function() {});
                }
            }
        }

        // Unified Screen-Off / Lock-Screen Audio Engine + Inline Player + Studio Playlist + Sidebar Headphone Dock
        var LG = '${isEn ? 'en' : 'ru'}';
        var AUDIO_BASE = '${isEn ? 'https://audio-en.pppd.tech/en-free/' : 'https://audio-ru.pppd.tech/ru-free/'}';
        var ORIGIN_ABS = (location.origin && location.origin !== 'null') ? location.origin : 'https://pppd.tech';
        var COVER_ARTWORK = [
            { src: ORIGIN_ABS + '${isEn ? '/cover_en_256.jpg?v=2' : '/cover_256.jpg?v=2'}', sizes: '256x256', type: 'image/jpeg' },
            { src: ORIGIN_ABS + '${isEn ? '/cover_en_512.jpg?v=2' : '/cover_512.jpg?v=2'}', sizes: '512x512', type: 'image/jpeg' },
            { src: ORIGIN_ABS + '${isEn ? '/cover_en.png?v=2' : '/cover.png?v=2'}', sizes: '1024x1024', type: 'image/png' }
        ];
        var BASE_DOC_TITLE = document.title;
        var FREE_ORDER = ${JSON.stringify(Array.from(getFreeAudioSet(isEn)))};
        var SPEEDS = [1, 1.25, 1.5, 1.75, 2];
        var isTgBrowser = /Telegram/i.test(navigator.userAgent || '') || (typeof window.TelegramWebviewProxy !== 'undefined');
        var tgTipEl = document.getElementById('ab-tg-tip');
        if (isTgBrowser && tgTipEl) tgTipEl.style.display = 'flex';

        function makeMountedAudio(domId) {
            var el = document.getElementById(domId);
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
        function getChTitleFromToc(cid) {
            var btn = document.querySelector('.toc-audio-btn[data-audio-ch="' + cid + '"]');
            return btn ? (btn.dataset.audioTitle || cid) : cid;
        }
        function updateMediaPos(aud) {
            if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState || !aud) return;
            var d = aud.duration;
            if (!isFinite(d) || d <= 0) return;
            try {
                navigator.mediaSession.setPositionState({
                    duration: d,
                    playbackRate: aud.playbackRate || 1,
                    position: Math.min(d, Math.max(0, aud.currentTime || 0))
                });
            } catch(_) {}
        }
        function bindLockScreen(aud, titleStr, handlers) {
            var cleanT = String(titleStr || BASE_DOC_TITLE || '').trim();
            var artistLabel = '${isEn ? 'Maxim · Point of Support' : 'Максим · Точка Опоры'}';
            var albumLabel = '${isEn ? 'Point of Support (Audiobook)' : 'Точка Опоры (Аудиокнига)'}';
            var attrTitle = cleanT ? (cleanT + ' — ' + artistLabel) : albumLabel;
            if (aud) {
                aud.title = attrTitle;
                aud.setAttribute('title', attrTitle);
                aud.setAttribute('aria-label', attrTitle);
            }
            if (cleanT && aud && !aud.paused) {
                document.title = cleanT + ' — ' + '${isEn ? 'Point of Support' : 'Точка Опоры'}';
            }
            if (!('mediaSession' in navigator)) return;
            try {
                if (typeof MediaMetadata !== 'undefined') {
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: cleanT || albumLabel,
                        artist: artistLabel,
                        album: albumLabel,
                        artwork: COVER_ARTWORK
                    });
                }
                navigator.mediaSession.playbackState = (aud && !aud.paused) ? 'playing' : 'paused';
            } catch(_) {}
            function setH(act, fn) { try { navigator.mediaSession.setActionHandler(act, fn || null); } catch(_) {} }
            setH('play', function() { if (aud) aud.play().catch(function(){}); });
            setH('pause', function() { if (aud) aud.pause(); });
            setH('seekbackward', function(d) {
                if (!aud) return;
                var off = (d && d.seekOffset) ? d.seekOffset : 15;
                aud.currentTime = Math.max(0, (aud.currentTime || 0) - off);
                if (handlers && handlers.onSync) handlers.onSync();
                updateMediaPos(aud);
            });
            setH('seekforward', function(d) {
                if (!aud || !isFinite(aud.duration)) return;
                var off = (d && d.seekOffset) ? d.seekOffset : 15;
                aud.currentTime = Math.min(aud.duration, (aud.currentTime || 0) + off);
                if (handlers && handlers.onSync) handlers.onSync();
                updateMediaPos(aud);
            });
            setH('seekto', function(d) {
                if (!aud || !d || !isFinite(d.seekTime)) return;
                aud.currentTime = d.seekTime;
                if (handlers && handlers.onSync) handlers.onSync();
                updateMediaPos(aud);
            });
            setH('previoustrack', handlers && handlers.onPrev ? handlers.onPrev : null);
            setH('nexttrack', handlers && handlers.onNext ? handlers.onNext : null);
        }

        function getSavedSpd() {
            var s = parseFloat(localStorage.getItem('ab_playback_speed') || '1');
            return SPEEDS.indexOf(s) !== -1 ? s : 1;
        }
        function fmtT(sec) {
            if (!isFinite(sec) || sec < 0) return '00:00';
            var s = Math.floor(sec), m = Math.floor(s / 60), r = s % 60;
            return (m < 10 ? '0' + m : '' + m) + ':' + (r < 10 ? '0' + r : '' + r);
        }
        var currentPlayingAudio = null;
        var currentPlayingChId = null;
        function syncTocButtons(playingChId) {
            document.querySelectorAll('.toc-audio-btn').forEach(function(btn) {
                var active = !!(playingChId && btn.dataset.audioCh === playingChId);
                btn.classList.toggle('is-playing', active);
                var hp = btn.querySelector('.toc-ic-hp');
                var ps = btn.querySelector('.toc-ic-ps');
                if (hp) hp.style.display = active ? 'none' : '';
                if (ps) ps.style.display = active ? '' : 'none';
            });
        }
        function claimAudio(aud, chId) {
            if (currentPlayingAudio && currentPlayingAudio !== aud) {
                try { currentPlayingAudio.pause(); } catch(_) {}
            }
            currentPlayingAudio = aud;
            currentPlayingChId = chId;
            syncTocButtons(chId);
        }
        function releaseAudio(aud) {
            if (currentPlayingAudio === aud) {
                currentPlayingChId = null;
                syncTocButtons(null);
                document.title = BASE_DOC_TITLE;
            }
        }

        // ── Encrypted Paid Audio Helpers (RU + EN, AES-256-GCM via WebCrypto) ──
        var ENC_M4B_PAYLOAD = '${isEn ? ENC_M4B_EN : ENC_M4B_RU}';
        var M4B_DL_FILENAME = '${isEn ? `Point_of_Support_Full_${visibleBookCount}_EN.m4b` : `Tochka_Opory_Full_${visibleBookCount}_RU.m4b`}';
        var SILENT_WAV_PRIME = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        window.__abBlobCache = window.__abBlobCache || {};
        window.__decryptTextWithKey = async function(payload, password) {
            var parts = String(payload || '').split('.');
            if (parts.length !== 2) throw new Error('Invalid format');
            var ivBuf = Uint8Array.from(atob(parts[0]), function(c) { return c.charCodeAt(0); }).buffer;
            var combined = Uint8Array.from(atob(parts[1]), function(c) { return c.charCodeAt(0); }).buffer;
            var hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(password || '').trim()));
            var key = await crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['decrypt']);
            var dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBuf }, key, combined);
            return new TextDecoder().decode(dec);
        };
        window.__decryptAudioBlob = async function(encUrl, password) {
            if (window.__abBlobCache[encUrl]) return window.__abBlobCache[encUrl];
            var res = await fetch(encUrl, { mode: 'cors' });
            if (!res.ok) throw new Error('Audio fetch failed: ' + res.status);
            var buf = await res.arrayBuffer();
            if (buf.byteLength <= 28) throw new Error('Audio payload too short');
            var iv = new Uint8Array(buf, 0, 12);
            var data = new Uint8Array(buf, 12);
            var hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(password || '').trim()));
            var key = await crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['decrypt']);
            var dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, data);
            var blobUrl = URL.createObjectURL(new Blob([dec], { type: 'audio/mpeg' }));
            window.__abBlobCache[encUrl] = blobUrl;
            return blobUrl;
        };
        window.__triggerFullM4bDownload = async function(password) {
            try {
                var url = await window.__decryptTextWithKey(ENC_M4B_PAYLOAD, password);
                var a = document.createElement('a');
                a.href = url;
                a.download = M4B_DL_FILENAME;
                a.rel = 'noopener';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            } catch(_) {}
        };
        window.__triggerFullRuM4bDownload = window.__triggerFullM4bDownload;
        window.__mountPaidAudioPlayer = function(containerEl, chId, chTitle, chDur, password) {
            if (!containerEl || !chId || !password) return;
            if (containerEl.querySelector('.ab-player')) return;
            var encUrl = 'https://${isEn ? 'audio-en' : 'audio-ru'}.pppd.tech/' + LG + '/' + chId + '.bin';
            var preDur = chDur || '--:--';
            var card = document.createElement('div');
            card.className = 'ab-player';
            card.dataset.chapterId = chId;
            card.dataset.durationMmss = preDur;
            card.dataset.chapterTitle = chTitle || BASE_DOC_TITLE;
            card.innerHTML =
                '<button type="button" class="ab-play-btn" aria-label="${isEn ? 'Play chapter audio' : 'Слушать главу'}">' +
                    '<svg class="ab-icon-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>' +
                    '<svg class="ab-icon-pause" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>' +
                '</button>' +
                '<div class="ab-main">' +
                    '<div class="ab-top-row">' +
                        '<span class="ab-label">' +
                            '<span class="ab-label-badge">${isEn ? 'Audiobook' : 'Аудиокнига'}</span>' +
                            '<span>${isEn ? 'Listen to this chapter' : 'Слушать эту главу'}</span>' +
                            '<a href="audiobook.html" class="ab-all-link">${isEn ? `All ${visibleBookCount} chapters →` : `Вся книга (${visibleBookCount} ${ruGlav(visibleBookCount)}) →`}</a>' +
                        '</span>' +
                        '<span class="ab-time">00:00 / ' + preDur + '</span>' +
                    '</div>' +
                    '<input type="range" class="ab-seek" min="0" max="1000" value="0" aria-label="${isEn ? 'Seek audio' : 'Перемотка'}">' +
                '</div>' +
                '<div class="ab-controls">' +
                    '<button type="button" class="ab-ctrl-btn ab-back15" title="-15${isEn ? 's' : 'с'}">-15${isEn ? 's' : 'с'}</button>' +
                    '<button type="button" class="ab-ctrl-btn ab-fwd15" title="+15${isEn ? 's' : 'с'}">+15${isEn ? 's' : 'с'}</button>' +
                    '<button type="button" class="ab-ctrl-btn ab-speed" title="${isEn ? 'Playback speed' : 'Скорость'}">1×</button>' +
                '</div>';
            var h1 = containerEl.querySelector('h1');
            if (h1 && h1.nextElementSibling && h1.nextElementSibling.tagName === 'P' && h1.nextElementSibling.querySelector('em')) {
                h1.nextElementSibling.insertAdjacentElement('afterend', card);
            } else if (h1) {
                h1.insertAdjacentElement('afterend', card);
            } else {
                containerEl.prepend(card);
            }
            var playBtn = card.querySelector('.ab-play-btn');
            var icPlay = card.querySelector('.ab-icon-play');
            var icPause = card.querySelector('.ab-icon-pause');
            var timeEl = card.querySelector('.ab-time');
            var seekEl = card.querySelector('.ab-seek');
            var backBtn = card.querySelector('.ab-back15');
            var fwdBtn = card.querySelector('.ab-fwd15');
            var speedBtn = card.querySelector('.ab-speed');
            var savedSpeed = getSavedSpd();
            if (speedBtn) speedBtn.textContent = savedSpeed + '×';
            var posKey = 'ab_pos_' + LG + '_' + chId;
            var audio = makeMountedAudio('ab-mounted-paid-audio');
            var loadedBlobUrl = null;
            var isLoading = false;
            var lastSave = 0;
            function syncPaidAb() {
                var dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
                var cur = audio.currentTime || 0;
                var pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
                seekEl.value = Math.round(pct * 10);
                seekEl.style.setProperty('--ab-pct', pct.toFixed(2) + '%');
                timeEl.textContent = fmtT(cur) + ' / ' + (dur > 0 ? fmtT(dur) : preDur);
            }
            function syncPaidLockScreen() {
                bindLockScreen(audio, chTitle || BASE_DOC_TITLE, {
                    onSync: syncPaidAb,
                    onPrev: function() { audio.currentTime = 0; syncPaidAb(); },
                    onNext: null
                });
                updateMediaPos(audio);
            }
            audio.onloadedmetadata = function() {
                var sp = parseFloat(localStorage.getItem(posKey) || '0');
                if (sp > 3 && isFinite(audio.duration) && sp < audio.duration - 8) audio.currentTime = sp;
                syncPaidAb();
                updateMediaPos(audio);
            };
            audio.onloadeddata = function() { if (!audio.paused) syncPaidLockScreen(); };
            audio.ontimeupdate = function() {
                syncPaidAb();
                if (!audio.paused && audio.currentTime > 0.25 && audio.__msConfirmedSrc !== audio.currentSrc) {
                    audio.__msConfirmedSrc = audio.currentSrc;
                    syncPaidLockScreen();
                }
                var now = Date.now();
                if (now - lastSave > 3000) {
                    lastSave = now;
                    localStorage.setItem(posKey, String(Math.floor(audio.currentTime)));
                    updateMediaPos(audio);
                }
            };
            audio.onplay = function() {
                claimAudio(audio, chId);
                icPlay.style.display = 'none'; icPause.style.display = '';
                savedSpeed = getSavedSpd();
                audio.playbackRate = savedSpeed;
                if (speedBtn) speedBtn.textContent = savedSpeed + '×';
                syncPaidLockScreen();
            };
            audio.onplaying = function() { syncPaidLockScreen(); };
            audio.onpause = function() {
                icPlay.style.display = ''; icPause.style.display = 'none';
                if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch(_) {} }
                releaseAudio(audio);
            };
            audio.onended = function() {
                icPlay.style.display = ''; icPause.style.display = 'none';
                localStorage.removeItem(posKey);
                releaseAudio(audio);
            };
            playBtn.addEventListener('click', async function() {
                if (isLoading) return;
                if (!loadedBlobUrl) {
                    isLoading = true;
                    timeEl.textContent = '${isEn ? 'Loading...' : 'Загрузка...'}';
                    audio.src = SILENT_WAV_PRIME;
                    try { audio.play().then(function(){ if (audio.src === SILENT_WAV_PRIME) audio.pause(); }).catch(function(){}); } catch(_) {}
                    try {
                        loadedBlobUrl = await window.__decryptAudioBlob(encUrl, password);
                        audio.src = loadedBlobUrl;
                        audio.playbackRate = getSavedSpd();
                        await audio.play();
                    } catch(err) {
                        timeEl.textContent = '${isEn ? 'Load error' : 'Ошибка загрузки'}';
                    } finally {
                        isLoading = false;
                    }
                    return;
                }
                if (audio.paused) audio.play().catch(function(){}); else audio.pause();
            });
            seekEl.addEventListener('input', function() {
                if (isFinite(audio.duration) && audio.duration > 0) { audio.currentTime = (parseFloat(seekEl.value) / 1000) * audio.duration; syncPaidAb(); }
            });
            backBtn.addEventListener('click', function() { audio.currentTime = Math.max(0, (audio.currentTime || 0) - 15); syncPaidAb(); });
            fwdBtn.addEventListener('click', function() { if (isFinite(audio.duration)) { audio.currentTime = Math.min(audio.duration, (audio.currentTime || 0) + 15); syncPaidAb(); } });
            speedBtn.addEventListener('click', function() {
                savedSpeed = SPEEDS[(SPEEDS.indexOf(savedSpeed) + 1) % SPEEDS.length];
                audio.playbackRate = savedSpeed;
                speedBtn.textContent = savedSpeed + '×';
                localStorage.setItem('ab_playback_speed', String(savedSpeed));
            });
        };
        if (window.__pendingPaidAudioMount) {
            var _pm = window.__pendingPaidAudioMount;
            window.__pendingPaidAudioMount = null;
            window.__mountPaidAudioPlayer(_pm[0], _pm[1], _pm[2], _pm[3], _pm[4]);
        }

        // 1) Hydrate Inline Chapter Player (.ab-player)
        var abCard = document.querySelector('.ab-player');
        var inlineToggleFn = null;
        var inlineChId = null;
        if (abCard && abCard.dataset.audioSrc) {
            var chId = abCard.dataset.chapterId || 'ch';
            inlineChId = chId;
            var playBtn = abCard.querySelector('.ab-play-btn');
            var icPlay = abCard.querySelector('.ab-icon-play');
            var icPause = abCard.querySelector('.ab-icon-pause');
            var timeEl = abCard.querySelector('.ab-time');
            var seekEl = abCard.querySelector('.ab-seek');
            var backBtn = abCard.querySelector('.ab-back15');
            var fwdBtn = abCard.querySelector('.ab-fwd15');
            var speedBtn = abCard.querySelector('.ab-speed');
            var preDur = abCard.dataset.durationMmss || '--:--';
            var savedSpeed = getSavedSpd();
            if (speedBtn) speedBtn.textContent = savedSpeed + '×';
            var posKey = 'ab_pos_' + LG + '_' + chId;
            var audio = makeMountedAudio('ab-mounted-inline-audio');
            audio.src = abCard.dataset.audioSrc;
            audio.playbackRate = savedSpeed;
            if (isTgBrowser && !abCard.parentElement.querySelector('.ab-tg-webview-tip')) {
                var iTip = document.createElement('div');
                iTip.className = 'ab-tg-webview-tip';
                iTip.style.display = 'flex';
                iTip.innerHTML = '<span>📱</span><span>${isEn ? 'Listening with your screen off? Tap <strong>⋯ → Open in Safari / Chrome</strong> for uninterrupted background audio.' : 'Слушаешь с выключенным экраном? Нажми <strong>⋯ → Открыть в браузере (Safari / Chrome)</strong>, чтобы звук не прерывался при блокировке.'}</span>';
                abCard.insertAdjacentElement('afterend', iTip);
            }
            var lastSave = 0;
            function syncAb() {
                var dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
                var cur = audio.currentTime || 0;
                var pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
                seekEl.value = Math.round(pct * 10);
                seekEl.style.setProperty('--ab-pct', pct.toFixed(2) + '%');
                timeEl.textContent = fmtT(cur) + ' / ' + (dur > 0 ? fmtT(dur) : preDur);
            }
            var inlineOrd = FREE_ORDER.indexOf(chId);
            function syncInlineLockScreen() {
                bindLockScreen(audio, abCard.dataset.chapterTitle || BASE_DOC_TITLE, {
                    onSync: syncAb,
                    onPrev: inlineOrd > 0 ? function() {
                        var pid = FREE_ORDER[inlineOrd - 1];
                        openOrToggleDock(pid, getChTitleFromToc(pid), '--:--');
                    } : function() { audio.currentTime = 0; syncAb(); },
                    onNext: (inlineOrd !== -1 && inlineOrd < FREE_ORDER.length - 1) ? function() {
                        var nid = FREE_ORDER[inlineOrd + 1];
                        openOrToggleDock(nid, getChTitleFromToc(nid), '--:--');
                    } : null
                });
                updateMediaPos(audio);
            }
            audio.addEventListener('loadedmetadata', function() {
                var sp = parseFloat(localStorage.getItem(posKey) || '0');
                if (sp > 3 && isFinite(audio.duration) && sp < audio.duration - 8) audio.currentTime = sp;
                syncAb();
                updateMediaPos(audio);
            });
            audio.addEventListener('loadeddata', function() {
                if (!audio.paused) syncInlineLockScreen();
            });
            audio.addEventListener('timeupdate', function() {
                syncAb();
                if (!audio.paused && audio.currentTime > 0.25 && audio.__msConfirmedSrc !== audio.currentSrc) {
                    audio.__msConfirmedSrc = audio.currentSrc;
                    syncInlineLockScreen();
                }
                var now = Date.now();
                if (now - lastSave > 3000) {
                    lastSave = now;
                    localStorage.setItem(posKey, String(Math.floor(audio.currentTime)));
                    updateMediaPos(audio);
                }
            });
            audio.addEventListener('play', function() {
                claimAudio(audio, chId);
                icPlay.style.display = 'none'; icPause.style.display = '';
                savedSpeed = getSavedSpd();
                audio.playbackRate = savedSpeed;
                if (speedBtn) speedBtn.textContent = savedSpeed + '×';
                syncInlineLockScreen();
            });
            audio.addEventListener('playing', function() {
                syncInlineLockScreen();
            });
            audio.addEventListener('pause', function() {
                icPlay.style.display = ''; icPause.style.display = 'none';
                if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch(_) {} }
                releaseAudio(audio);
            });
            audio.addEventListener('ended', function() {
                icPlay.style.display = ''; icPause.style.display = 'none';
                localStorage.removeItem(posKey);
                if (inlineOrd !== -1 && inlineOrd < FREE_ORDER.length - 1) {
                    var nid = FREE_ORDER[inlineOrd + 1];
                    openOrToggleDock(nid, getChTitleFromToc(nid), '--:--');
                } else {
                    releaseAudio(audio);
                }
            });
            inlineToggleFn = function() { if (audio.paused) audio.play().catch(function(){}); else audio.pause(); };
            playBtn.addEventListener('click', inlineToggleFn);
            seekEl.addEventListener('input', function() {
                if (isFinite(audio.duration) && audio.duration > 0) { audio.currentTime = (parseFloat(seekEl.value) / 1000) * audio.duration; syncAb(); }
            });
            backBtn.addEventListener('click', function() { audio.currentTime = Math.max(0, (audio.currentTime || 0) - 15); syncAb(); });
            fwdBtn.addEventListener('click', function() { if (isFinite(audio.duration)) { audio.currentTime = Math.min(audio.duration, (audio.currentTime || 0) + 15); syncAb(); } });
            speedBtn.addEventListener('click', function() {
                savedSpeed = SPEEDS[(SPEEDS.indexOf(savedSpeed) + 1) % SPEEDS.length];
                audio.playbackRate = savedSpeed;
                speedBtn.textContent = savedSpeed + '×';
                localStorage.setItem('ab_playback_speed', String(savedSpeed));
            });
        }

        // 2) Hydrate Dedicated Audiobook Studio Playlist (#ab-studio on audiobook.html)
        var studioEl = document.getElementById('ab-studio');
        var studioPlayByChId = null;
        if (studioEl) {
            var rows = Array.prototype.slice.call(studioEl.querySelectorAll('#ab-tracklist > .ab-track'));
            var paidLicenseKey = null;
            var stTitle = document.getElementById('ab-st-title');
            var stRead = document.getElementById('ab-st-read');
            var stDl = document.getElementById('ab-st-dl');
            var stPlay = document.getElementById('ab-st-play');
            var stIcPlay = document.getElementById('ab-st-ic-play');
            var stIcPause = document.getElementById('ab-st-ic-pause');
            var stPlayLbl = document.getElementById('ab-st-play-label');
            var stSeek = document.getElementById('ab-st-seek');
            var stCur = document.getElementById('ab-st-cur');
            var stDur = document.getElementById('ab-st-dur');
            var stPrev = document.getElementById('ab-st-prev');
            var stNext = document.getElementById('ab-st-next');
            var stB15 = document.getElementById('ab-st-b15');
            var stF15 = document.getElementById('ab-st-f15');
            var stSpd = document.getElementById('ab-st-spd');

            var stAudio = makeMountedAudio('ab-mounted-studio-audio');
            var stIdx = 0;
            var stLoadingSeq = 0;
            var stSpdVal = getSavedSpd();
            if (stSpd) stSpd.textContent = stSpdVal + '×';
            var stLastSave = 0;
            var lastChKey = 'ab_hub_ch_' + LG;

            function refreshTrackBadges() {
                rows.forEach(function(r, idx) {
                    var cid = r.dataset.chId;
                    var isSel = idx === stIdx;
                    var isPl = isSel && !stAudio.paused;
                    r.classList.toggle('is-selected', isSel);
                    r.classList.toggle('is-playing', isPl);
                    var sub = r.querySelector('.ab-track-sub');
                    if (!sub) return;
                    if (isPl) {
                        sub.textContent = '${isEn ? 'Now playing' : 'Сейчас играет'}';
                    } else {
                        var sv = parseFloat(localStorage.getItem('ab_pos_' + LG + '_' + cid) || '0');
                        sub.textContent = sv > 5 ? ('${isEn ? 'Saved at ' : 'Остановились на '}' + fmtT(sv)) : (sub.dataset.defaultSub || '');
                    }
                });
            }
            function syncStudioUI() {
                var row = rows[stIdx];
                var pre = row ? (row.dataset.dur || '--:--') : '--:--';
                var dur = isFinite(stAudio.duration) && stAudio.duration > 0 ? stAudio.duration : 0;
                var cur = stAudio.currentTime || 0;
                var pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
                stSeek.value = Math.round(pct * 10);
                stSeek.style.setProperty('--ab-pct', pct.toFixed(2) + '%');
                stCur.textContent = fmtT(cur);
                stDur.textContent = dur > 0 ? fmtT(dur) : pre;
            }
            function selectTrack(idx, autoPlay) {
                if (idx < 0 || idx >= rows.length) return;
                stIdx = idx;
                var seq = ++stLoadingSeq;
                var row = rows[idx];
                var cid = row.dataset.chId;
                stTitle.textContent = row.dataset.title;
                stRead.href = cid + '.html';
                localStorage.setItem(lastChKey, cid);
                stSpdVal = getSavedSpd();
                if (row.dataset.encSrc && paidLicenseKey) {
                    stDl.style.display = 'none';
                    stAudio.removeAttribute('src');
                    stAudio.load();
                    syncStudioUI();
                    refreshTrackBadges();
                    if (autoPlay) {
                        stDur.textContent = 'Загрузка...';
                        stAudio.src = SILENT_WAV_PRIME;
                        try { stAudio.play().then(function(){ if (stAudio.src === SILENT_WAV_PRIME) stAudio.pause(); }).catch(function(){}); } catch(_) {}
                        window.__decryptAudioBlob(row.dataset.encSrc, paidLicenseKey).then(function(blobUrl) {
                            if (seq !== stLoadingSeq) return;
                            stAudio.src = blobUrl;
                            stAudio.playbackRate = stSpdVal;
                            stAudio.play().catch(function(){});
                        }).catch(function() {
                            if (seq === stLoadingSeq) stDur.textContent = 'Ошибка';
                        });
                    }
                    return;
                }
                stDl.style.display = '';
                stDl.href = row.dataset.src;
                stDl.setAttribute('download', cid + '.mp3');
                stAudio.src = row.dataset.src;
                stAudio.playbackRate = stSpdVal;
                syncStudioUI();
                refreshTrackBadges();
                if (autoPlay) stAudio.play().catch(function(){});
            }
            function syncStudioLockScreen() {
                var row = rows[stIdx];
                bindLockScreen(stAudio, row ? ((stIdx + 1) + '. ' + row.dataset.title) : BASE_DOC_TITLE, {
                    onSync: syncStudioUI,
                    onPrev: stIdx > 0 ? function() { selectTrack(stIdx - 1, true); } : function() { stAudio.currentTime = 0; syncStudioUI(); },
                    onNext: stIdx < rows.length - 1 ? function() { selectTrack(stIdx + 1, true); } : null
                });
                updateMediaPos(stAudio);
            }
            stAudio.addEventListener('loadedmetadata', function() {
                var cid = rows[stIdx] ? rows[stIdx].dataset.chId : '';
                var sp = parseFloat(localStorage.getItem('ab_pos_' + LG + '_' + cid) || '0');
                if (sp > 3 && isFinite(stAudio.duration) && sp < stAudio.duration - 8) stAudio.currentTime = sp;
                syncStudioUI();
                updateMediaPos(stAudio);
            });
            stAudio.addEventListener('loadeddata', function() {
                if (!stAudio.paused) syncStudioLockScreen();
            });
            stAudio.addEventListener('timeupdate', function() {
                syncStudioUI();
                if (!stAudio.paused && stAudio.currentTime > 0.25 && stAudio.__msConfirmedSrc !== stAudio.currentSrc) {
                    stAudio.__msConfirmedSrc = stAudio.currentSrc;
                    syncStudioLockScreen();
                }
                var now = Date.now();
                if (now - stLastSave > 3000 && rows[stIdx]) {
                    stLastSave = now;
                    localStorage.setItem('ab_pos_' + LG + '_' + rows[stIdx].dataset.chId, String(Math.floor(stAudio.currentTime)));
                    updateMediaPos(stAudio);
                }
            });
            stAudio.addEventListener('play', function() {
                var row = rows[stIdx];
                var cid = row ? row.dataset.chId : null;
                claimAudio(stAudio, cid);
                stPlay.classList.add('is-playing');
                stIcPlay.style.display = 'none';
                stIcPause.style.display = '';
                stPlayLbl.textContent = '${isEn ? 'Pause' : 'Пауза'}';
                stAudio.playbackRate = stSpdVal;
                refreshTrackBadges();
                syncStudioLockScreen();
            });
            stAudio.addEventListener('playing', function() {
                syncStudioLockScreen();
            });
            stAudio.addEventListener('pause', function() {
                stPlay.classList.remove('is-playing');
                stIcPlay.style.display = '';
                stIcPause.style.display = 'none';
                stPlayLbl.textContent = '${isEn ? 'Play Chapter' : 'Слушать'}';
                if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch(_) {} }
                releaseAudio(stAudio);
                refreshTrackBadges();
            });
            stAudio.addEventListener('ended', function() {
                if (rows[stIdx]) localStorage.removeItem('ab_pos_' + LG + '_' + rows[stIdx].dataset.chId);
                if (stIdx < rows.length - 1) {
                    selectTrack(stIdx + 1, true);
                } else {
                    releaseAudio(stAudio);
                    refreshTrackBadges();
                }
            });
            stPlay.addEventListener('click', function() {
                var curRow = rows[stIdx];
                if (curRow && curRow.dataset.encSrc && paidLicenseKey && (!stAudio.src || stAudio.src.indexOf('blob:') !== 0)) {
                    selectTrack(stIdx, true);
                    return;
                }
                if (stAudio.paused) stAudio.play().catch(function(){}); else stAudio.pause();
            });
            stSeek.addEventListener('input', function() {
                if (isFinite(stAudio.duration) && stAudio.duration > 0) {
                    stAudio.currentTime = (parseFloat(stSeek.value) / 1000) * stAudio.duration;
                    syncStudioUI();
                }
            });
            stB15.addEventListener('click', function() { stAudio.currentTime = Math.max(0, (stAudio.currentTime || 0) - 15); syncStudioUI(); });
            stF15.addEventListener('click', function() { if (isFinite(stAudio.duration)) { stAudio.currentTime = Math.min(stAudio.duration, (stAudio.currentTime || 0) + 15); syncStudioUI(); } });
            stPrev.addEventListener('click', function() { if (stIdx > 0) selectTrack(stIdx - 1, true); });
            stNext.addEventListener('click', function() { if (stIdx < rows.length - 1) selectTrack(stIdx + 1, true); });
            stSpd.addEventListener('click', function() {
                stSpdVal = SPEEDS[(SPEEDS.indexOf(stSpdVal) + 1) % SPEEDS.length];
                stAudio.playbackRate = stSpdVal;
                stSpd.textContent = stSpdVal + '×';
                localStorage.setItem('ab_playback_speed', String(stSpdVal));
            });
            function bindStudioRow(r, idx) {
                r.addEventListener('click', function() {
                    if (stIdx === idx) {
                        if (r.dataset.encSrc && paidLicenseKey && (!stAudio.src || stAudio.src.indexOf('blob:') !== 0)) {
                            selectTrack(idx, true);
                        } else if (stAudio.paused) {
                            stAudio.play().catch(function(){});
                        } else {
                            stAudio.pause();
                        }
                    } else {
                        selectTrack(idx, true);
                    }
                });
                r.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.click(); }
                });
            }
            rows.forEach(bindStudioRow);
            studioPlayByChId = function(targetId) {
                var found = -1;
                rows.forEach(function(r, i) { if (r.dataset.chId === targetId) found = i; });
                if (found === -1) return;
                if (stIdx === found && !stAudio.paused) stAudio.pause();
                else if (stIdx === found && stAudio.paused) {
                    if (rows[found].dataset.encSrc && paidLicenseKey && (!stAudio.src || stAudio.src.indexOf('blob:') !== 0)) selectTrack(found, true);
                    else stAudio.play().catch(function(){});
                }
                else selectTrack(found, true);
            };
            var urlPlay = (location.search.match(/[?&]play=([^&]+)/) || [])[1];
            var initCh = urlPlay ? decodeURIComponent(urlPlay) : localStorage.getItem(lastChKey);
            var initIdx = 0;
            if (initCh) {
                rows.forEach(function(r, i) { if (r.dataset.chId === initCh) initIdx = i; });
            }
            selectTrack(initIdx, !!urlPlay);
            // Unlock full 60-chapter audiobook in studio if valid license key is saved (RU or EN)
            var licStorageKey = '${isEn ? 'point-of-support-license-key' : 'tochka-opory-license-key'}';
            var paidWrap = document.getElementById('ab-paid-tracks');
            var unlockBar = document.getElementById('ab-unlock-bar');
            var paidUnlockedDone = false;
            function applyStudioUnlock(validKey, m4bUrl) {
                if (paidUnlockedDone) return;
                paidUnlockedDone = true;
                paidLicenseKey = validKey;
                if (unlockBar) unlockBar.style.display = 'none';
                if (paidWrap) {
                    paidWrap.style.display = '';
                    var paidRows = Array.prototype.slice.call(paidWrap.querySelectorAll('.ab-track'));
                    paidRows.forEach(function(pr) {
                        var newIdx = rows.length;
                        rows.push(pr);
                        bindStudioRow(pr, newIdx);
                    });
                }
                var badgeEl = studioEl.querySelector('.ab-label-badge');
                if (badgeEl) badgeEl.textContent = '${isEn ? 'Full Audiobook' : 'Полная аудиокнига'}';
                var metaEl = studioEl.querySelector('.ab-hub-meta');
                if (metaEl) metaEl.textContent = '${isEn ? `${visibleBookCount} chapters · ${fullBookHm}` : `${visibleBookCount} ${ruGlav(visibleBookCount)} · ${fullBookHm}`}';
                var m4bBtn = document.getElementById('ab-st-m4b');
                if (m4bBtn) { m4bBtn.href = m4bUrl; m4bBtn.style.display = ''; }
                var leadEm = studioEl.previousElementSibling && studioEl.previousElementSibling.querySelector ? studioEl.previousElementSibling.querySelector('em') : null;
                if (leadEm) leadEm.textContent = '${isEn ? `All ${visibleBookCount} chapters narrated in studio quality (${fullBookHmLong}). Auto-advances across chapters and remembers where you left off.` : `Полная книга (${visibleBookCount} ${ruGlav(visibleBookCount)}) в студийной озвучке (${fullBookHmLong}). Главы переключаются автоматически, позиция прослушивания запоминается.`}';
                var h1El = document.querySelector('.chapter h1');
                if (h1El && ${isEn ? 'true' : 'false'}) h1El.textContent = '“Point of Support” — Full Audiobook';
                if (window.__revealStaticLicensedUI) window.__revealStaticLicensedUI();
                refreshTrackBadges();
                if (initCh) {
                    rows.forEach(function(r, i) {
                        if (r.dataset.chId === initCh && i >= ${freeAudioCount}) selectTrack(i, !!urlPlay);
                    });
                }
            }
            var savedLicKey = localStorage.getItem(licStorageKey);
            if (savedLicKey && paidWrap) {
                window.__decryptTextWithKey(ENC_M4B_PAYLOAD, savedLicKey).then(function(m4bUrl) {
                    applyStudioUnlock(savedLicKey, m4bUrl);
                }).catch(function() {});
            }
            var abUnlockBtn = document.getElementById('ab-unlock-btn');
            var abUnlockInput = document.getElementById('ab-unlock-input');
            var abUnlockErr = document.getElementById('ab-unlock-err');
            if (abUnlockBtn && abUnlockInput) {
                var doAbUnlock = function() {
                    var k = abUnlockInput.value.trim();
                    if (!k) {
                        if (abUnlockErr) { abUnlockErr.textContent = '${isEn ? 'Please enter your access key' : 'Введите ключ доступа'}'; abUnlockErr.style.display = ''; }
                        return;
                    }
                    abUnlockBtn.disabled = true;
                    if (abUnlockErr) abUnlockErr.style.display = 'none';
                    window.__decryptTextWithKey(ENC_M4B_PAYLOAD, k).then(function(m4bUrl) {
                        localStorage.setItem(licStorageKey, k);
                        applyStudioUnlock(k, m4bUrl);
                    }).catch(function() {
                        abUnlockBtn.disabled = false;
                        if (abUnlockErr) { abUnlockErr.textContent = '${isEn ? 'Invalid access key. Please check and try again.' : 'Неверный ключ доступа. Проверьте правильность ввода.'}'; abUnlockErr.style.display = ''; }
                    });
                };
                abUnlockBtn.addEventListener('click', doAbUnlock);
                abUnlockInput.addEventListener('keydown', function(e) { if (e.key === 'Enter') doAbUnlock(); });
            }
        }

        // 3) Sidebar Headphone Buttons (.toc-audio-btn) -> Instant Play via Studio, Inline, or Floating Bottom Dock
        var dockEl = null, dockAudio = null, dockChId = null, dockLastSave = 0, dockLoadSeq = 0;
        var ALL_TOC_AUDIO_ORDER = Array.prototype.slice.call(document.querySelectorAll('.toc-audio-btn')).map(function(b) { return b.dataset.audioCh; }).filter(Boolean);
        function getActiveDockOrder() {
            return localStorage.getItem(licenseKeyName) && ALL_TOC_AUDIO_ORDER.length > FREE_ORDER.length ? ALL_TOC_AUDIO_ORDER : FREE_ORDER;
        }
        function openOrToggleDock(targetChId, targetTitle, targetDur, isPaidFlag) {
            if (dockAudio && dockChId === targetChId) {
                if (dockAudio.paused) dockAudio.play().catch(function(){});
                else dockAudio.pause();
                return;
            }
            var paidBtn = document.querySelector('.toc-audio-btn[data-audio-ch="' + targetChId + '"]');
            var isPaidTrack = (typeof isPaidFlag === 'boolean') ? isPaidFlag : !!(paidBtn && paidBtn.dataset.paidAudio === '1');
            var licKey = localStorage.getItem(licenseKeyName);
            if (isPaidTrack && !licKey) {
                window.location.href = targetChId + '.html';
                return;
            }
            if (!dockEl) {
                var hasKeyNow = !!licKey;
                dockEl = document.createElement('div');
                dockEl.className = 'ab-dock';
                dockEl.innerHTML =
                    '<button type="button" class="ab-play-btn ab-dk-play" aria-label="Play">' +
                        '<svg class="ab-dk-ic-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:none"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>' +
                        '<svg class="ab-dk-ic-pause" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>' +
                    '</button>' +
                    '<div class="ab-main">' +
                        '<div class="ab-top-row">' +
                            '<span class="ab-label"><span class="ab-label-badge">🎧</span><span class="ab-dk-title"></span></span>' +
                            '<span class="ab-time ab-dk-time">00:00 / --:--</span>' +
                        '</div>' +
                        '<input type="range" class="ab-seek ab-dk-seek" min="0" max="1000" value="0">' +
                    '</div>' +
                    '<div class="ab-controls">' +
                        '<button type="button" class="ab-ctrl-btn ab-dk-b15">-15${isEn ? 's' : 'с'}</button>' +
                        '<button type="button" class="ab-ctrl-btn ab-dk-f15">+15${isEn ? 's' : 'с'}</button>' +
                        '<button type="button" class="ab-ctrl-btn ab-dk-spd">1×</button>' +
                        '<a class="ab-ctrl-btn ab-dk-read" style="display:inline-flex;align-items:center;text-decoration:none;">${isEn ? 'Text' : 'Текст'}</a>' +
                        '<a href="audiobook.html" class="ab-ctrl-btn ab-dk-all" style="display:inline-flex;align-items:center;text-decoration:none;" title="${isEn ? 'All chapters' : 'Все главы'}">☰ ' + (hasKeyNow ? '49' : '16') + '</a>' +
                        '<button type="button" class="ab-dock-close ab-dk-close" title="${isEn ? 'Close player' : 'Закрыть плеер'}">✕</button>' +
                    '</div>';
                document.body.appendChild(dockEl);
                dockAudio = makeMountedAudio('ab-mounted-dock-audio');

                var dkPlay = dockEl.querySelector('.ab-dk-play');
                var dkIcP = dockEl.querySelector('.ab-dk-ic-play');
                var dkIcS = dockEl.querySelector('.ab-dk-ic-pause');
                var dkTime = dockEl.querySelector('.ab-dk-time');
                var dkSeek = dockEl.querySelector('.ab-dk-seek');
                var dkB15 = dockEl.querySelector('.ab-dk-b15');
                var dkF15 = dockEl.querySelector('.ab-dk-f15');
                var dkSpd = dockEl.querySelector('.ab-dk-spd');
                var dkClose = dockEl.querySelector('.ab-dk-close');

                function syncDk() {
                    var dur = isFinite(dockAudio.duration) && dockAudio.duration > 0 ? dockAudio.duration : 0;
                    var cur = dockAudio.currentTime || 0;
                    var pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
                    dkSeek.value = Math.round(pct * 10);
                    dkSeek.style.setProperty('--ab-pct', pct.toFixed(2) + '%');
                    dkTime.textContent = fmtT(cur) + ' / ' + (dur > 0 ? fmtT(dur) : (dockEl.dataset.preDur || '--:--'));
                }
                function stepStaticDock(delta) {
                    var list = getActiveDockOrder();
                    var ord = list.indexOf(dockChId);
                    if (ord === -1) return;
                    var nxt = list[ord + delta];
                    if (!nxt) return;
                    openOrToggleDock(nxt, getChTitleFromToc(nxt), '--:--');
                }
                function syncDockLockScreen() {
                    var list = getActiveDockOrder();
                    var ord = list.indexOf(dockChId);
                    bindLockScreen(dockAudio, dockEl.querySelector('.ab-dk-title').textContent, {
                        onSync: syncDk,
                        onPrev: ord > 0 ? function() { stepStaticDock(-1); } : function() { dockAudio.currentTime = 0; syncDk(); },
                        onNext: (ord !== -1 && ord < list.length - 1) ? function() { stepStaticDock(1); } : null
                    });
                    updateMediaPos(dockAudio);
                }
                dockAudio.addEventListener('loadedmetadata', function() {
                    var sp = parseFloat(localStorage.getItem('ab_pos_' + LG + '_' + dockChId) || '0');
                    if (sp > 3 && isFinite(dockAudio.duration) && sp < dockAudio.duration - 8) dockAudio.currentTime = sp;
                    syncDk();
                    updateMediaPos(dockAudio);
                });
                dockAudio.addEventListener('loadeddata', function() {
                    if (!dockAudio.paused) syncDockLockScreen();
                });
                dockAudio.addEventListener('timeupdate', function() {
                    syncDk();
                    if (!dockAudio.paused && dockAudio.currentTime > 0.25 && dockAudio.__msConfirmedSrc !== dockAudio.currentSrc) {
                        dockAudio.__msConfirmedSrc = dockAudio.currentSrc;
                        syncDockLockScreen();
                    }
                    var now = Date.now();
                    if (now - dockLastSave > 3000 && dockChId) {
                        dockLastSave = now;
                        localStorage.setItem('ab_pos_' + LG + '_' + dockChId, String(Math.floor(dockAudio.currentTime)));
                        updateMediaPos(dockAudio);
                    }
                });
                dockAudio.addEventListener('play', function() {
                    dockEl.style.display = 'flex';
                    claimAudio(dockAudio, dockChId);
                    dkIcP.style.display = 'none'; dkIcS.style.display = '';
                    var s = getSavedSpd();
                    dockAudio.playbackRate = s;
                    dkSpd.textContent = s + '×';
                    syncDockLockScreen();
                });
                dockAudio.addEventListener('playing', function() {
                    syncDockLockScreen();
                });
                dockAudio.addEventListener('pause', function() {
                    dkIcP.style.display = ''; dkIcS.style.display = 'none';
                    if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch(_) {} }
                    releaseAudio(dockAudio);
                });
                dockAudio.addEventListener('ended', function() {
                    dkIcP.style.display = ''; dkIcS.style.display = 'none';
                    if (dockChId) localStorage.removeItem('ab_pos_' + LG + '_' + dockChId);
                    var list = getActiveDockOrder();
                    var ord = list.indexOf(dockChId);
                    if (ord !== -1 && ord < list.length - 1) {
                        stepStaticDock(1);
                    } else {
                        releaseAudio(dockAudio);
                    }
                });
                dkPlay.addEventListener('click', function() {
                    if (dockAudio.paused) dockAudio.play().catch(function(){}); else dockAudio.pause();
                });
                dkSeek.addEventListener('input', function() {
                    if (isFinite(dockAudio.duration) && dockAudio.duration > 0) {
                        dockAudio.currentTime = (parseFloat(dkSeek.value) / 1000) * dockAudio.duration;
                        syncDk();
                    }
                });
                dkB15.addEventListener('click', function() { dockAudio.currentTime = Math.max(0, (dockAudio.currentTime || 0) - 15); syncDk(); });
                dkF15.addEventListener('click', function() { if (isFinite(dockAudio.duration)) { dockAudio.currentTime = Math.min(dockAudio.duration, (dockAudio.currentTime || 0) + 15); syncDk(); } });
                dkSpd.addEventListener('click', function() {
                    var nxt = SPEEDS[(SPEEDS.indexOf(getSavedSpd()) + 1) % SPEEDS.length];
                    dockAudio.playbackRate = nxt;
                    dkSpd.textContent = nxt + '×';
                    localStorage.setItem('ab_playback_speed', String(nxt));
                });
                dkClose.addEventListener('click', function() {
                    try { dockAudio.pause(); } catch(_) {}
                    releaseAudio(dockAudio);
                    dockEl.style.display = 'none';
                });
            }
            dockChId = targetChId;
            var mySeq = ++dockLoadSeq;
            dockEl.dataset.preDur = targetDur || '--:--';
            dockEl.style.display = 'flex';
            dockEl.querySelector('.ab-dk-title').textContent = targetTitle || targetChId;
            dockEl.querySelector('.ab-dk-read').href = targetChId + '.html';
            dockEl.querySelector('.ab-dk-spd').textContent = getSavedSpd() + '×';
            var dkAll = dockEl.querySelector('.ab-dk-all');
            if (dkAll) dkAll.textContent = '☰ ' + (licKey ? '${visibleBookCount}' : '${freeAudioCount}');
            if (isPaidTrack && licKey) {
                var encUrl = 'https://${isEn ? 'audio-en' : 'audio-ru'}.pppd.tech/' + LG + '/' + targetChId + '.bin';
                dockEl.querySelector('.ab-dk-time').textContent = '${isEn ? 'Loading...' : 'Загрузка...'}';
                dockAudio.src = SILENT_WAV_PRIME;
                try { dockAudio.play().then(function(){ if (dockAudio.src === SILENT_WAV_PRIME) dockAudio.pause(); }).catch(function(){}); } catch(_) {}
                window.__decryptAudioBlob(encUrl, licKey).then(function(blobUrl) {
                    if (mySeq !== dockLoadSeq) return;
                    dockAudio.src = blobUrl;
                    dockAudio.playbackRate = getSavedSpd();
                    dockAudio.play().catch(function(){});
                }).catch(function() {
                    if (mySeq === dockLoadSeq) dockEl.querySelector('.ab-dk-time').textContent = '${isEn ? 'Load error' : 'Ошибка'}';
                });
                return;
            }
            dockAudio.src = AUDIO_BASE + targetChId + '.mp3?v=7';
            dockAudio.playbackRate = getSavedSpd();
            dockAudio.play().catch(function(){});
        }

        document.querySelectorAll('.toc-audio-btn').forEach(function(btn) {
            function trigger(e) {
                e.preventDefault();
                e.stopPropagation();
                var cid = btn.dataset.audioCh;
                if (!cid) return;
                var isPaidBtn = btn.dataset.paidAudio === '1';
                if (window.innerWidth <= 900) closeSidebar();
                if (isPaidBtn && !localStorage.getItem(licenseKeyName)) {
                    window.location.href = cid + '.html';
                    return;
                }
                if (studioPlayByChId) {
                    studioPlayByChId(cid);
                } else if (inlineToggleFn && inlineChId === cid) {
                    inlineToggleFn();
                } else {
                    openOrToggleDock(cid, btn.dataset.audioTitle, btn.dataset.audioDur, isPaidBtn);
                }
            }
            btn.addEventListener('click', trigger);
            btn.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') trigger(e);
            });
        });
    })();
    </script>

    <!-- Yandex.Metrika counter -->
    <script type="text/javascript">
        (function () {
            if (window.navigator.userAgent.indexOf('Lighthouse') !== -1) return;
            let loaded = false;
            function initYM() {
                if (loaded) return;
                loaded = true;
                (function (m, e, t, r, i, k, a) {
                    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments) };
                    m[i].l = 1 * new Date();
                    for (var j = 0; j < document.scripts.length; j++) { if (document.scripts[j].src === r) { return; } }
                    k = e.createElement(t), a = e.getElementsByTagName(t)[0], k.async = 1, k.src = r, a.parentNode.insertBefore(k, a)
                })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=109681708', 'ym');
                var ymRef = document.referrer;
                try {
                    var storedRef = sessionStorage.getItem('ym_orig_ref');
                    if (storedRef) {
                        ymRef = storedRef;
                        sessionStorage.removeItem('ym_orig_ref');
                    }
                } catch (e) { }
                try {
                    if ((!ymRef || ymRef.indexOf('yandex.') !== -1) && location.search.indexOf('text=') !== -1) {
                        var qMatch = location.search.match(/[?&]text=([^&]+)/);
                        if (qMatch && qMatch[1]) {
                            ymRef = 'https://yandex.ru/search/touch/?text=' + qMatch[1];
                        }
                    }
                } catch(e) {}
                try {
                    if (location.search.indexOf('text=') !== -1 && window.history && history.replaceState) {
                        var cleanSearch = location.search.replace(/[?&]text=[^&]+/, '');
                        if (cleanSearch.startsWith('&') || cleanSearch.startsWith('?')) cleanSearch = cleanSearch.slice(1);
                        var cleanUrl = location.pathname + (cleanSearch ? ('?' + cleanSearch) : '') + location.hash;
                        history.replaceState(null, document.title, cleanUrl);
                    }
                } catch(e) {}
                ym(109681708, 'init', { ssr: true, webvisor: true, clickmap: true, ecommerce: "dataLayer", referrer: ymRef, url: location.href, accurateTrackBounce: true, trackLinks: true });
            }
            const triggerEvents = ['mouseover', 'keydown', 'touchstart', 'scroll'];
            triggerEvents.forEach(function (event) {
                window.addEventListener(event, initYM, { once: true, passive: true });
            });
            setTimeout(initYM, 3500);
        })();
    </script>
    <!-- Non-Intrusive Floating Consultation Toast -->
    <div id="consultation-toast" class="consult-toast" style="display:none;">
        <button class="consult-toast-close" onclick="closeConsultToast()" aria-label="${isEn ? 'Close' : 'Закрыть'}">✕</button>
        <div class="consult-toast-header">
            <div class="consult-toast-icon-wrap">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </div>
            <div class="consult-toast-title-row">
                <span class="consult-toast-title">${isEn ? 'Author Consultation' : 'Консультация с автором'}</span>
                <span class="consult-toast-badge">${isEn ? '$150 <s style="opacity:0.65;margin:0 3px;font-weight:400;">$200</s> / hr' : '7 500 ₽ <s style="opacity:0.65;margin:0 3px;font-weight:400;">10 000</s> / ч'}</span>
            </div>
        </div>
        <p class="consult-toast-text">
            ${isEn ? 'Year-End rate until Dec 31: $150/hr (Jan 1: $200). Book a session:' : 'Цена до 31 декабря: 7 500 ₽/час (с 1 января 10 000 ₽), или пакет с книгой и аудиокнигой за 9 900 ₽. Запись:'}
        </p>
        <div class="consult-toast-links ${isEn ? 'en' : ''}">
            <a href="${contactLinks.consultTg}" target="_blank" rel="noopener" class="consult-toast-btn tg">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.75-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .37z"/></svg>
                <span>Telegram</span>
            </a>
            ${!isEn ? `<a href="${contactLinks.maxUrl}" target="_blank" rel="noopener" class="consult-toast-btn max"><span>MAX</span></a>` : ''}
            <a href="${contactLinks.consultMail}" class="consult-toast-btn email">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <span>Email</span>
            </a>
        </div>
    </div>

    <script>
    (function() {
        var toast = document.getElementById('consultation-toast');
        if (!toast) return;
        if (localStorage.getItem('consult_toast_closed')) return;
        var views = parseInt(localStorage.getItem('consult_page_views') || '0', 10) + 1;
        localStorage.setItem('consult_page_views', views);
        if (views >= 3) {
            setTimeout(function() {
                if (toast && !localStorage.getItem('consult_toast_closed')) {
                    toast.style.display = 'block';
                }
            }, 2000);
        }
    })();
    window.openConsultToast = function() {
        var sidebar = document.getElementById('sidebar');
        var overlay = document.getElementById('sidebar-overlay');
        var toggle = document.getElementById('menu-toggle');
        if (sidebar && sidebar.classList.contains('open')) {
            sidebar.classList.remove('open');
            if (overlay) overlay.classList.remove('active');
            if (toggle) toggle.classList.remove('active');
            document.body.classList.remove('sidebar-open');
        }
        var toast = document.getElementById('consultation-toast');
        if (toast) { toast.style.display = 'block'; toast.scrollIntoView({ behavior: 'smooth', block: 'end' }); }
    };
    window.closeConsultToast = function() {
        var toast = document.getElementById('consultation-toast');
        if (toast) { toast.style.display = 'none'; localStorage.setItem('consult_toast_closed', '1'); }
    };
    // Live New Year countdown, smooth sidebar offer scroll, Metrika goals & RU tg:// direct app bypass (avoids blocked t.me in Russia)
    (function() {
        var nyEnd = new Date('2027-01-01T00:00:00').getTime();
        var diffMs = nyEnd - Date.now();
        var daysLeft = Math.max(0, Math.ceil(diffMs / 86400000));
        document.querySelectorAll('[data-ny-timer]').forEach(function(el) {
            var lg = el.getAttribute('data-ny-timer');
            if (diffMs <= 0) {
                el.textContent = lg === 'en' ? 'Offer extended' : 'Финальный день';
            } else if (daysLeft <= 1) {
                el.textContent = lg === 'en' ? '⏳ Final day!' : '⏳ Последний день до повышения!';
            } else {
                el.textContent = lg === 'en' ? ('⏳ ' + daysLeft + ' days left') : ('⏳ До повышения: ' + daysLeft + ' дн.');
            }
        });
        function fireGoal(g) { try { if (typeof window.ym === 'function') window.ym(109681708, 'reachGoal', g); } catch(_) {} }
        var sbBook = document.getElementById('sidebar-buy-book-link');
        if (sbBook && sbBook.getAttribute('href') === '#article-offer') {
            sbBook.addEventListener('click', function(e) {
                var target = document.getElementById('paywall-container') || document.getElementById('article-offer') || document.getElementById('home-pricing');
                if (target) {
                    e.preventDefault();
                    fireGoal('click_sidebar_book');
                    var sb = document.getElementById('sidebar'), ov = document.getElementById('sidebar-overlay'), tg = document.getElementById('menu-toggle');
                    if (sb && sb.classList.contains('open')) {
                        sb.classList.remove('open');
                        if (ov) ov.classList.remove('active');
                        if (tg) tg.classList.remove('active');
                        document.body.classList.remove('sidebar-open');
                    }
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        }
        document.addEventListener('click', function(e) {
            var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (!a) return;
            var href = a.getAttribute('href') || '';
            if (href.indexOf('web.tribute.tg') !== -1) { fireGoal('click_buy_tribute'); return; }
            if (href.indexOf('max.ru/') !== -1) { fireGoal('click_buy_max'); return; }${isEn ? '' : `
            if (href.indexOf('https://t.me/Hmjim') === 0) {
                e.preventDefault();
                fireGoal('click_buy_tg');
                var qIdx = href.indexOf('?text=');
                var rawTextParam = qIdx !== -1 ? href.slice(qIdx + 6) : '';
                var decodedMsg = '';
                try { decodedMsg = rawTextParam ? decodeURIComponent(rawTextParam) : ''; } catch(_) {}
                var tgDeep = 'tg://resolve?domain=Hmjim' + (rawTextParam ? ('&text=' + rawTextParam) : '');
                try { window.location.href = tgDeep; } catch(_) {}
                var oldM = document.getElementById('tg-direct-modal-overlay');
                if (oldM) oldM.remove();
                var modal = document.createElement('div');
                modal.id = 'tg-direct-modal-overlay';
                modal.className = 'tg-direct-modal-overlay';
                modal.innerHTML =
                    '<div class="tg-direct-modal">' +
                        '<button type="button" class="tg-direct-modal-close" aria-label="Закрыть">✕</button>' +
                        '<h3>⚡ Открываем чат с Максимом (@Hmjim)</h3>' +
                        '<p>Если Telegram не открылся сам (мобильные операторы РФ без VPN часто блокируют ссылки <code>t.me</code>), используй любой мгновенный способ:</p>' +
                        '<div class="tg-direct-actions">' +
                            '<button type="button" class="tg-direct-btn copy" id="tg-copy-handle-btn">📋 Скопировать @Hmjim и текст заявки</button>' +
                            '<a href="https://max.ru/u/f9LHodD0cOK99TnsJAEXE_g24SCeGsQlkAfccI-5wA5uxzDMTHnJ-WOPDw0" target="_blank" rel="noopener" class="tg-direct-btn max">💬 Написать и оплатить в MAX (работает без VPN) →</a>' +
                            '<a href="https://vk.ru/pppd_vertigo" target="_blank" rel="noopener" class="tg-direct-btn alt">Написать ВКонтакте (сообщения группы)</a>' +
                            '<a href="mailto:fhmjim@gmail.com?subject=' + encodeURIComponent('Доступ к книге Точка Опоры (акция 5 000 ₽)') + '" class="tg-direct-btn alt">Написать на Email (fhmjim@gmail.com)</a>' +
                            '<a href="' + href.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener" style="margin-top:4px;font-size:0.76rem;color:#8b949e;text-align:center;">Открыть обычную ссылку t.me (если включён VPN) →</a>' +
                        '</div>' +
                    '</div>';
                document.body.appendChild(modal);
                modal.querySelector('.tg-direct-modal-close').addEventListener('click', function() { modal.remove(); });
                modal.addEventListener('click', function(ev) { if (ev.target === modal) modal.remove(); });
                var cpBtn = document.getElementById('tg-copy-handle-btn');
                if (cpBtn) {
                    cpBtn.addEventListener('click', function() {
                        var copyStr = '@Hmjim';
                        try { navigator.clipboard.writeText(copyStr); } catch(_) {
                            var ta = document.createElement('textarea'); ta.value = copyStr; ta.style.cssText = 'position:fixed;left:-9999px';
                            document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
                        }
                        cpBtn.textContent = '✅ Ник @Hmjim скопирован — вставь в поиске Telegram!';
                        if (decodedMsg) {
                            var hint = document.createElement('div');
                            hint.style.cssText = 'font-size:0.77rem;color:#9198a1;background:#0d1117;padding:8px 10px;border-radius:7px;border:1px solid #30363d;margin-top:4px;';
                            hint.textContent = 'Текст заявки: ' + decodedMsg;
                            cpBtn.insertAdjacentElement('afterend', hint);
                        }
                    });
                }
            }`}
        });
    })();
    </script>
</body>
</html>`;
    }

    // ── Generate Russian Chapter Pages ──
    console.log('Generating RU static chapter pages...');
    const visibleBookCountRu = CHAPTERS_RU.filter(c => !c.hidden).length;
    const visibleBookCountEn = CHAPTERS_EN.filter(c => !c.hidden).length;
    const ruFullHoursDec = fmtHoursDec(sumDurSecs('ru', CHAPTERS_RU.filter(c => !c.hidden).map(c => c.id)));
    CHAPTERS_RU.forEach(chapter => {
        let htmlContent;
        if (chapter.paid) {
            const srcPath = path.join(SRC_RU_DIR, `${chapter.id}.md`);
            let teaserHtml = '';
            if (fs.existsSync(srcPath)) {
                const rawMd = fs.readFileSync(srcPath, 'utf8');
                const teaserMd = extractTeaserMarkdown(rawMd);
                teaserHtml = wrapTables(marked.parse(teaserMd));
            }
            htmlContent = `
            <div id="paywall-screen">
                <div id="teaser-wrapper" class="teaser-wrapper">
                    <div class="teaser-content">
                        ${teaserHtml}
                        <div class="teaser-fade-overlay"></div>
                    </div>
                </div>
                <div id="paywall-container" class="paywall-container" style="position:relative;z-index:5;margin-top:-60px;">
                    <div class="paywall-badge-pill">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        ПОЛНЫЙ ДОСТУП К СИСТЕМЕ
                    </div>
                    <div class="paywall-icon-glow">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                    </div>
                    <h2 class="paywall-title">Открыть полную систему выздоровления</h2>
                    <p class="paywall-text">Глава «${chapter.title}» входит в ${chapter.module}. ${FREE_AUDIOBOOK_SET_RU.size} глав (Модули 0–1 + Истории выздоровления) доступны <strong>бесплатно</strong>. Получи <strong>бессрочный доступ</strong> ко всем ${visibleBookCountRu} главам, PDF-версии и полной ${ruFullHoursDec}-часовой студийной аудиокниге (онлайн + M4B).</p>
                    
                    <div class="paywall-benefits">
                        <div class="paywall-benefit-item">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                            <span>${visibleBookCountRu} ${ruGlav(visibleBookCountRu)} книги (Модули 0–4)</span>
                        </div>
                        <div class="paywall-benefit-item">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                            <span>Полная аудиокнига (${visibleBookCountRu} ${ruGlav(visibleBookCountRu)}, ~${ruFullHoursDec} ч + M4B)</span>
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
                                <div class="paywall-tier-note">✓ Цена до 31 декабря · Навсегда + ${ruFullHoursDec} ч аудио</div>
                                <p class="paywall-tier-desc">Мгновенная выдача ключа ко всем ${visibleBookCountRu} главам, актуальному PDF и полной ${ruFullHoursDec}-часовой аудиокниге (онлайн с выключенным экраном + M4B). С 1 января — 7 500 ₽.</p>
                            </div>
                            <div class="paywall-tier-actions">
                                <a href="${getContactLinks(false, chapter.title).bookTg}" target="_blank" rel="noopener" class="paywall-tier-btn primary">
                                    <span>Забрать за 5 000 ₽ до НГ (TG)</span>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
                                </a>
                                <a href="${getContactLinks(false, chapter.title).maxUrl}" target="_blank" rel="noopener" class="paywall-tier-btn secondary">Оплатить через MAX (без VPN)</a>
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
                                <p class="paywall-tier-desc">Полный доступ к книге, PDF и полной ${ruFullHoursDec}-часовой аудиокниге + 60 минут созвона с Максимом: разбор обследований, ошибок и твой персональный план.</p>
                            </div>
                            <div class="paywall-tier-actions">
                                <a href="${getContactLinks(false, chapter.title).bundleTg}" target="_blank" rel="noopener" class="paywall-tier-btn accent">Забрать пакет (9 900 ₽) →</a>
                                <a href="${getContactLinks(false, chapter.title).consultTg}" target="_blank" rel="noopener" class="paywall-tier-btn secondary">Только консультация — 7 500 ₽ <s style="opacity:0.65;margin-left:3px;">10 000 ₽</s></a>
                            </div>
                        </div>
                    </div>
                    <div class="paywall-methods-row" style="margin-bottom:16px;">
                        <span class="paywall-method-badge" title="СБП"><span style="color:#000;font-size:0.75rem;font-weight:800;">СБП</span></span>
                        <span class="paywall-method-badge" title="МИР"><span style="color:#008b45;font-size:0.75rem;font-weight:800;">МИР</span></span>
                        <span class="paywall-method-badge" title="Банковская карта"><span style="color:#1a1a2e;font-size:0.72rem;">Карты РФ</span></span>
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
                <h3 style="margin-top:32px;">Бесплатные главы книги</h3>
                <ul style="line-height:2;">
                    <li><a href="00_introduction.html" style="color:var(--accent);">Вступление — история выздоровления</a></li>
                    <li><a href="01_what_is_pppg.html" style="color:var(--accent);">Что такое ПППГ — симптомы, причины</a></li>
                    <li><a href="02_medical_checkup.html" style="color:var(--accent);">Какие обследования пройти</a></li>
                    <li><a href="06_vestibular.html" style="color:var(--accent);">Вестибулярная гимнастика — упражнения</a></li>
                    <li><a href="07_neurophysiology_basics.html" style="color:var(--accent);">Нейрофизиология головокружения</a></li>
                </ul>
            </div>
            <div id="chapter-content" style="display:none;"></div>
            <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"><\/script>
            <script>
            (function() {
                var CHAPTER_ID = '${chapter.id}';
                var CHAPTER_TITLE = ${JSON.stringify(chapter.title)};
                var CHAPTER_DUR = ${JSON.stringify(audioDurMap.ru[chapter.id] || '--:--')};
                async function decryptContent(payload, password) {
                    var parts = payload.split('.');
                    if (parts.length !== 2) throw new Error('Invalid format');
                    var ivBuf = Uint8Array.from(atob(parts[0]), function(c) { return c.charCodeAt(0); }).buffer;
                    var combined = Uint8Array.from(atob(parts[1]), function(c) { return c.charCodeAt(0); }).buffer;
                    var enc = new TextEncoder();
                    var hash = await crypto.subtle.digest('SHA-256', enc.encode(password.trim()));
                    var key = await crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['decrypt']);
                    var dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBuf }, key, combined);
                    return new TextDecoder().decode(dec);
                }
                async function tryUnlock(password) {
                    var res = await fetch(CHAPTER_ID + '.md');
                    if (!res.ok) throw new Error('Fetch failed');
                    var encrypted = await res.text();
                    return await decryptContent(encrypted, password);
                }
                function renderUnlockedRu(md, usedKey, autoDl) {
                    if (window.__revealStaticLicensedUI) window.__revealStaticLicensedUI();
                    document.getElementById('paywall-screen').style.display = 'none';
                    var el = document.getElementById('chapter-content');
                    el.style.display = '';
                    el.innerHTML = marked.parse(md);
                    el.querySelectorAll('table').forEach(function(t){ var w = document.createElement('div'); w.className = 'table-wrap'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
                    if (window.__mountPaidAudioPlayer) window.__mountPaidAudioPlayer(el, CHAPTER_ID, CHAPTER_TITLE, CHAPTER_DUR, usedKey);
                    else window.__pendingPaidAudioMount = [el, CHAPTER_ID, CHAPTER_TITLE, CHAPTER_DUR, usedKey];
                    var bar = document.createElement('div');
                    bar.className = 'unlocked-book-bar';
                    bar.innerHTML = '<span class="unlocked-book-status"><span class="unlocked-book-status-dot"></span><span>Полный доступ активен · Актуальная редакция</span></span>' +
                        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                        '<button type="button" class="pdf-download-btn" data-dl-pdf="1"><span class="pdf-icon">📄</span> Скачать PDF</button>' +
                        '<button type="button" class="pdf-download-btn" data-dl-m4b="1"><span class="pdf-icon">🎧</span> Аудиокнига (M4B)</button>' +
                        '</div>';
                    bar.querySelector('[data-dl-pdf]').addEventListener('click', function() {
                        if (window.__triggerFullBookPdfDownload) window.__triggerFullBookPdfDownload(usedKey);
                    });
                    bar.querySelector('[data-dl-m4b]').addEventListener('click', function() {
                        if (window.__triggerFullRuM4bDownload) window.__triggerFullRuM4bDownload(usedKey);
                    });
                    el.insertBefore(bar, el.firstChild);
                    if (autoDl && window.__triggerFullBookPdfDownload) window.__triggerFullBookPdfDownload(usedKey);
                }
                var hashUmRu = (location.hash || '').match(/^#unlock=([^&]+)(?:&dl=(\d+))?/i);
                var autoDlRu = false;
                if (hashUmRu) {
                    var hKeyRu = decodeURIComponent(hashUmRu[1]).trim();
                    autoDlRu = hashUmRu[2] === '1';
                    history.replaceState(null, '', location.pathname + location.search);
                    if (hKeyRu) {
                        tryUnlock(hKeyRu).then(function(md) {
                            localStorage.setItem('tochka-opory-license-key', hKeyRu);
                            renderUnlockedRu(md, hKeyRu, autoDlRu);
                        }).catch(function() {});
                    }
                }
                var savedKey = localStorage.getItem('tochka-opory-license-key');
                if (savedKey && !hashUmRu) {
                    tryUnlock(savedKey).then(function(md) {
                        renderUnlockedRu(md, savedKey, false);
                    }).catch(function() {
                        localStorage.removeItem('tochka-opory-license-key');
                        document.documentElement.classList.remove('is-licensed');
                    });
                }
                document.getElementById('paywall-submit').addEventListener('click', async function() {
                    var input = document.getElementById('paywall-key');
                    var key = input.value.trim();
                    var errEl = document.getElementById('paywall-error');
                    var btn = document.getElementById('paywall-submit');
                    if (!key) { errEl.textContent = 'Введите ключ'; errEl.style.display = ''; return; }
                    btn.textContent = 'Проверка...'; btn.disabled = true; errEl.style.display = 'none';
                    try {
                        var md = await tryUnlock(key);
                        localStorage.setItem('tochka-opory-license-key', key);
                        renderUnlockedRu(md, key, false);
                    } catch(e) {
                        errEl.textContent = 'Неверный ключ. Проверьте правильность ввода.';
                        errEl.style.display = '';
                        btn.textContent = 'Активировать →'; btn.disabled = false;
                    }
                });
                document.getElementById('paywall-key').addEventListener('keydown', function(e) {
                    if (e.key === 'Enter') document.getElementById('paywall-submit').click();
                });
            })();
            <\/script>`;
        } else if (chapter.id === 'audiobook') {
            htmlContent = buildAudiobookStudioHTML(false, CHAPTERS_RU) + buildFreeArticleOfferHTML(chapter, false);
        } else if (chapter.id === 'articles') {
            htmlContent = buildArticlesHubHTML(false, CHAPTERS_RU) + buildFreeArticleOfferHTML(chapter, false);
        } else {
            const srcPath = path.join(SRC_RU_DIR, `${chapter.id}.md`);
            if (fs.existsSync(srcPath)) {
                const md = fs.readFileSync(srcPath, 'utf8');
                chapter._faqItems = extractFaqItems(md);
                htmlContent = injectMidArticlePromoHTML(injectAudiobookPlayerHTML(wrapTables(marked.parse(md)), chapter, false), chapter, false);
                if (chapter.id === '52_dhi_hads_niigata_tests') {
                    htmlContent = injectClinicalTestsSuite(htmlContent, false);
                } else if (chapter.id === '03_baseline_tests') {
                    htmlContent = injectBaselineTrackerSuite(htmlContent, false);
                }
                htmlContent += buildFreeArticleOfferHTML(chapter, false);
            } else {
                htmlContent = `<p>Chapter content not found.</p>`;
            }
        }

        const fullHTML = buildHTML(chapter, htmlContent, 'ru', false, chapter._faqItems || []);
        fs.writeFileSync(path.join(DOCS_DIR, 'chapters', `${chapter.id}.html`), fullHTML, 'utf8');
    });

    // ── Generate English Chapter Pages ──
    console.log('Generating EN static chapter pages...');
    const EN_CHAPTERS_DOCS = path.join(DOCS_DIR, 'en', 'chapters');
    if (!fs.existsSync(EN_CHAPTERS_DOCS)) fs.mkdirSync(EN_CHAPTERS_DOCS, { recursive: true });

    CHAPTERS_EN.forEach(chapter => {
        let htmlContent;
        if (chapter.paid) {
            const srcPath = path.join(SRC_EN_DIR, `${chapter.id}.md`);
            let teaserHtml = '';
            if (fs.existsSync(srcPath)) {
                const rawMd = fs.readFileSync(srcPath, 'utf8');
                const teaserMd = extractTeaserMarkdown(rawMd);
                teaserHtml = wrapTables(marked.parse(teaserMd));
            }
            htmlContent = `
            <div id="paywall-screen">
                <div id="teaser-wrapper" class="teaser-wrapper">
                    <div class="teaser-content">
                        ${teaserHtml}
                        <div class="teaser-fade-overlay"></div>
                    </div>
                </div>
                <div id="paywall-container" class="paywall-container" style="position:relative;z-index:5;margin-top:-60px;">
                    <div class="paywall-badge-pill">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        FULL E-BOOK ACCESS
                    </div>
                    <div class="paywall-icon-glow">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                    </div>
                    <h2 class="paywall-title">Unlock the Complete “Point of Support” Book</h2>
                    <p class="paywall-text">The chapter “${chapter.title}” is part of ${chapter.module}. ${FREE_AUDIOBOOK_SET_EN.size} chapters (Modules 0–1 + Recovery Case Studies) &amp; audiobook are <strong>completely free</strong>. Get your <strong>lifetime license key</strong> to unlock all ${visibleBookCountEn} online chapters, the always-updated full PDF edition, and the complete ${fmtHoursDec(sumDurSecs('en', CHAPTERS_EN.filter(c => !c.hidden).map(c => c.id)))}-hour studio audiobook (${visibleBookCountEn} chapters + M4B).</p>
                    
                    <div class="paywall-benefits">
                        <div class="paywall-benefit-item">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                            <span>${visibleBookCountEn} Self-Help Chapters (Modules 0–4)</span>
                        </div>
                        <div class="paywall-benefit-item">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                            <span>Complete ${fmtHoursDec(sumDurSecs('en', CHAPTERS_EN.filter(c => !c.hidden).map(c => c.id)))}h Audiobook (${visibleBookCountEn} ch + M4B)</span>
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
                                <div class="paywall-tier-name">Full Book + Live PDF + ${fmtHoursDec(sumDurSecs('en', CHAPTERS_EN.filter(c => !c.hidden).map(c => c.id)))}h Audiobook</div>
                                <div class="paywall-tier-price-row">
                                    <span class="paywall-tier-price">$99</span>
                                    <span class="paywall-tier-old">$149</span>
                                </div>
                                <div class="paywall-tier-note">✓ Save $50 until Dec 31 · Lifetime key + PDF + M4B</div>
                                <p class="paywall-tier-desc">Personal access key to unlock all ${visibleBookCountEn} chapters online on any device, download every updated PDF edition, and listen to the complete ${fmtHoursDec(sumDurSecs('en', CHAPTERS_EN.filter(c => !c.hidden).map(c => c.id)))}-hour studio audiobook (screen-off playback + M4B download).</p>
                            </div>
                            <div class="paywall-tier-actions">
                                <a href="${getContactLinks(true, chapter.title).bookTg}" target="_blank" rel="noopener" class="paywall-tier-btn primary">
                                    <span>${getContactLinks(true, chapter.title).bookBtnLabel.replace(' →', '')}</span>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
                                </a>
                                <a href="${getContactLinks(true, chapter.title).consultMail}" class="paywall-tier-btn secondary">Questions? Contact via Email</a>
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
                <h3 style="margin-top:32px;">Free Chapters</h3>
                <ul style="line-height:2;">
                    <li><a href="00_introduction.html" style="color:var(--accent);">Introduction — Maxim's Recovery Story</a></li>
                    <li><a href="01_what_is_pppg.html" style="color:var(--accent);">What is PPPD — Diagnostic Criteria & Causes</a></li>
                    <li><a href="02_medical_checkup.html" style="color:var(--accent);">Closing the Clinic Door — Medical Checklist</a></li>
                    <li><a href="06_vestibular.html" style="color:var(--accent);">Vestibular Rehabilitation — Exercise Complex</a></li>
                    <li><a href="07_neurophysiology_basics.html" style="color:var(--accent);">Neurophysiology of Dizziness</a></li>
                </ul>
            </div>
            <div id="chapter-content" style="display:none;"></div>
            <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"><\/script>
            <script>
            (function() {
                var CHAPTER_ID = '${chapter.id}';
                var CHAPTER_TITLE = ${JSON.stringify(chapter.title)};
                var CHAPTER_DUR = ${JSON.stringify(audioDurMap.en[chapter.id] || '--:--')};
                async function decryptContent(payload, password) {
                    var parts = payload.split('.');
                    if (parts.length !== 2) throw new Error('Invalid format');
                    var ivBuf = Uint8Array.from(atob(parts[0]), function(c) { return c.charCodeAt(0); }).buffer;
                    var combined = Uint8Array.from(atob(parts[1]), function(c) { return c.charCodeAt(0); }).buffer;
                    var enc = new TextEncoder();
                    var hash = await crypto.subtle.digest('SHA-256', enc.encode(password.trim()));
                    var key = await crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['decrypt']);
                    var dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBuf }, key, combined);
                    return new TextDecoder().decode(dec);
                }
                async function tryUnlock(password) {
                    var res = await fetch(CHAPTER_ID + '.md');
                    if (!res.ok) throw new Error('Fetch failed');
                    var encrypted = await res.text();
                    return await decryptContent(encrypted, password);
                }
                function renderUnlockedEn(md, usedKey, autoDl) {
                    if (window.__revealStaticLicensedUI) window.__revealStaticLicensedUI();
                    document.getElementById('paywall-screen').style.display = 'none';
                    var el = document.getElementById('chapter-content');
                    el.style.display = '';
                    el.innerHTML = marked.parse(md);
                    el.querySelectorAll('table').forEach(function(t){ var w = document.createElement('div'); w.className = 'table-wrap'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
                    if (window.__mountPaidAudioPlayer) window.__mountPaidAudioPlayer(el, CHAPTER_ID, CHAPTER_TITLE, CHAPTER_DUR, usedKey);
                    else window.__pendingPaidAudioMount = [el, CHAPTER_ID, CHAPTER_TITLE, CHAPTER_DUR, usedKey];
                    var bar = document.createElement('div');
                    bar.className = 'unlocked-book-bar';
                    bar.innerHTML = '<span class="unlocked-book-status"><span class="unlocked-book-status-dot"></span><span>Full Book Unlocked · Live Updated Edition</span></span>' +
                        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                        '<button type="button" class="pdf-download-btn" data-dl-pdf="1"><span class="pdf-icon">📄</span> Download Full PDF</button>' +
                        '<button type="button" class="pdf-download-btn" data-dl-m4b="1"><span class="pdf-icon">🎧</span> Audiobook (M4B)</button>' +
                        '</div>';
                    bar.querySelector('[data-dl-pdf]').addEventListener('click', function() {
                        if (window.__triggerFullBookPdfDownload) window.__triggerFullBookPdfDownload(usedKey);
                    });
                    bar.querySelector('[data-dl-m4b]').addEventListener('click', function() {
                        if (window.__triggerFullM4bDownload) window.__triggerFullM4bDownload(usedKey);
                    });
                    el.insertBefore(bar, el.firstChild);
                    if (autoDl && window.__triggerFullBookPdfDownload) window.__triggerFullBookPdfDownload(usedKey);
                }
                var hashUmEn = (location.hash || '').match(/^#unlock=([^&]+)(?:&dl=(\d+))?/i);
                var autoDlEn = false;
                if (hashUmEn) {
                    var hKeyEn = decodeURIComponent(hashUmEn[1]).trim();
                    autoDlEn = hashUmEn[2] === '1';
                    history.replaceState(null, '', location.pathname + location.search);
                    if (hKeyEn) {
                        tryUnlock(hKeyEn).then(function(md) {
                            localStorage.setItem('point-of-support-license-key', hKeyEn);
                            renderUnlockedEn(md, hKeyEn, autoDlEn);
                        }).catch(function() {});
                    }
                }
                var savedKey = localStorage.getItem('point-of-support-license-key');
                if (savedKey && !hashUmEn) {
                    tryUnlock(savedKey).then(function(md) {
                        renderUnlockedEn(md, savedKey, false);
                    }).catch(function() {
                        localStorage.removeItem('point-of-support-license-key');
                        document.documentElement.classList.remove('is-licensed');
                    });
                }
                document.getElementById('paywall-submit').addEventListener('click', async function() {
                    var input = document.getElementById('paywall-key');
                    var key = input.value.trim();
                    var errEl = document.getElementById('paywall-error');
                    var btn = document.getElementById('paywall-submit');
                    if (!key) { errEl.textContent = 'Please enter key'; errEl.style.display = ''; return; }
                    btn.textContent = 'Verifying...'; btn.disabled = true; errEl.style.display = 'none';
                    try {
                        var md = await tryUnlock(key);
                        localStorage.setItem('point-of-support-license-key', key);
                        renderUnlockedEn(md, key, false);
                    } catch(e) {
                        errEl.textContent = 'Invalid access key. Please check spelling.';
                        errEl.style.display = '';
                        btn.textContent = 'Unlock →'; btn.disabled = false;
                    }
                });
                document.getElementById('paywall-key').addEventListener('keydown', function(e) {
                    if (e.key === 'Enter') document.getElementById('paywall-submit').click();
                });
            })();
            <\/script>`;
        } else if (chapter.id === 'audiobook') {
            htmlContent = buildAudiobookStudioHTML(true, CHAPTERS_EN) + buildFreeArticleOfferHTML(chapter, true);
        } else if (chapter.id === 'articles') {
            htmlContent = buildArticlesHubHTML(true, CHAPTERS_EN) + buildFreeArticleOfferHTML(chapter, true);
        } else {
            const srcPath = path.join(SRC_EN_DIR, `${chapter.id}.md`);
            if (fs.existsSync(srcPath)) {
                const md = fs.readFileSync(srcPath, 'utf8');
                chapter._faqItems = extractFaqItems(md);
                htmlContent = injectMidArticlePromoHTML(injectAudiobookPlayerHTML(wrapTables(marked.parse(md)), chapter, true), chapter, true);
                if (chapter.id === '52_dhi_hads_niigata_tests') {
                    htmlContent = injectClinicalTestsSuite(htmlContent, true);
                } else if (chapter.id === '03_baseline_tests') {
                    htmlContent = injectBaselineTrackerSuite(htmlContent, true);
                }
                htmlContent += buildFreeArticleOfferHTML(chapter, true);
            } else {
                htmlContent = `<p>Chapter content not found.</p>`;
            }
        }

        const fullHTML = buildHTML(chapter, htmlContent, 'en', false, chapter._faqItems || []);
        fs.writeFileSync(path.join(EN_CHAPTERS_DOCS, `${chapter.id}.html`), fullHTML, 'utf8');
    });

    // ── Compile RU index.html ──
    const ruTemplatePath = path.join(DOCS_DIR, 'index_template.html');
    if (fs.existsSync(ruTemplatePath)) {
        const templateHtml = fs.readFileSync(ruTemplatePath, 'utf8');
        const visibleRu = CHAPTERS_RU.filter(ch => !ch.hidden);
        const indexTocHTML = visibleRu.map((ch, i) => {
            const chUrl = `chapters/${ch.id}.html`;
            const moduleHeader = (ch.module && (i === 0 || visibleRu[i - 1].module !== ch.module))
                ? `<div class="toc-module">${ch.module}</div>` : '';
            return `${moduleHeader}${renderTocItemHTML(ch, chUrl, false, false)}`;
        }).join('\n');

        const updatedHtml = templateHtml
            .replace(/<style>\*,\s*\*::before[\s\S]*?<\/style>/, `<style>${minifiedCss}</style>`)
            .replace(/<nav id="toc" class="toc" aria-label="Оглавление"><\/nav>/g, `<nav id="toc" class="toc" aria-label="Оглавление">${indexTocHTML}</nav>`)
            .replace(/r_015744dc3f28b49e\.pdf(?!\?)/g, `r_015744dc3f28b49e.pdf?v=${pdfVersion}`);

        fs.writeFileSync(path.join(DOCS_DIR, 'index.html'), updatedHtml, 'utf8');
    }

    // ── Compile EN index.html ──
    const enTemplatePath = path.join(DOCS_DIR, 'en', 'index_template.html');
    if (fs.existsSync(enTemplatePath)) {
        const templateHtml = fs.readFileSync(enTemplatePath, 'utf8');
        const visibleEn = CHAPTERS_EN.filter(ch => !ch.hidden);
        const indexTocHTML = visibleEn.map((ch, i) => {
            const chUrl = `chapters/${ch.id}.html`;
            const moduleHeader = (ch.module && (i === 0 || visibleEn[i - 1].module !== ch.module))
                ? `<div class="toc-module">${ch.module}</div>` : '';
            return `${moduleHeader}${renderTocItemHTML(ch, chUrl, false, true)}`;
        }).join('\n');

        const updatedHtml = templateHtml
            .replace(/<style>\*,\s*\*::before[\s\S]*?<\/style>/, `<style>${minifiedCss}</style>`)
            .replace(/<nav id="toc" class="toc" aria-label="Table of Contents"><\/nav>/g, `<nav id="toc" class="toc" aria-label="Table of Contents">${indexTocHTML}</nav>`)
            .replace(/e_8b3a9c72d1f40e56\.pdf(?!\?)/g, `e_8b3a9c72d1f40e56.pdf?v=${pdfVersion}`);

        fs.writeFileSync(path.join(DOCS_DIR, 'en', 'index.html'), updatedHtml, 'utf8');
    }

    // ── Generate Multilingual sitemap.xml ──
    const sitemapEntries = [
        {
            ruUrl: `${SITE_URL}/`,
            enUrl: `${SITE_URL}/en/`,
            priority: '1.0',
            changefreq: 'weekly',
        },
        ...CHAPTERS_RU.map(ch => ({
            ruUrl: `${SITE_URL}/chapters/${ch.id}.html`,
            enUrl: `${SITE_URL}/en/chapters/${ch.id}.html`,
            priority: ch.id === '00_introduction' ? '0.9' : ((ch.id === 'articles' || ch.id === 'audiobook') ? '0.85' : (ch.hidden ? '0.7' : '0.8')),
            changefreq: ch.hidden ? 'weekly' : 'monthly',
        })),
    ];

    let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
`;

    // Add RU and EN entries with cross-language alternates
    sitemapEntries.forEach(entry => {
        // Russian URL entry
        sitemapXml += `  <url>
    <loc>${entry.ruUrl}</loc>
    <xhtml:link rel="alternate" hreflang="ru" href="${entry.ruUrl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${entry.enUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${entry.enUrl}"/>
    <lastmod>${dateISO}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>\n`;

        // English URL entry
        sitemapXml += `  <url>
    <loc>${entry.enUrl}</loc>
    <xhtml:link rel="alternate" hreflang="ru" href="${entry.ruUrl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${entry.enUrl}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${entry.enUrl}"/>
    <lastmod>${dateISO}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>\n`;
    });

    sitemapXml += `</urlset>\n`;
    fs.writeFileSync(path.join(DOCS_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

    // ── Generate robots.txt ──
    const robotsTxt = `User-agent: *
Allow: /
Disallow: /*.pdf
Disallow: /*.pdf$
Disallow: /*.pdf*
Disallow: /*.md
Disallow: /*.md$
Disallow: /*.md*
Disallow: /*?*text=
Disallow: /point_of_support.pdf
Disallow: /r_015744dc3f28b49e.pdf
Disallow: /e_8b3a9c72d1f40e56.pdf
Disallow: /chapters/*.pdf
Disallow: /en/*.pdf
Disallow: /en/chapters/*.pdf
Disallow: /materials/*.pdf
Disallow: /en/materials/*.pdf

User-agent: Googlebot
Allow: /
Disallow: /*.pdf
Disallow: /*.pdf*
Disallow: /*.md

User-agent: Yandex
Allow: /
Disallow: /*.pdf
Disallow: /*.pdf$
Disallow: /*.pdf*
Disallow: /*.md
Clean-param: text /

User-agent: Bingbot
Allow: /
Disallow: /*.pdf
Disallow: /*.pdf*
Disallow: /*.md

User-agent: GPTBot
Disallow: /*.pdf
Disallow: /*.md

User-agent: PerplexityBot
Disallow: /*.pdf
Disallow: /*.md

User-agent: ClaudeBot
Disallow: /*.pdf
Disallow: /*.md

User-agent: CCBot
Disallow: /*.pdf
Disallow: /*.md

User-agent: Applebot
Allow: /
Disallow: /*.pdf
Disallow: /*.md

Sitemap: ${SITE_URL}/sitemap.xml
`;
    fs.writeFileSync(path.join(DOCS_DIR, 'robots.txt'), robotsTxt, 'utf8');

    console.log('🎉 Full bilingual build successfully completed!');
}

main().catch(console.error);
