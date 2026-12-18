(function () {
    'use strict';

    if (window.epdownload_ready) return;
    window.epdownload_ready = true;

    var META = { name: 'EpDownload', version: '0.1.0', author: 'nrsua' };
    var COMP = 'epdownload';
    var KB = 1024, MB = KB * 1024, GB = MB * 1024;
    var MIN = 60000, HOUR = 60 * MIN;

    var CFG = {
        chunk_size: 32 * MB,
        seg_parallel: 4,
        resolve_parallel: 3,
        retries: 6,
        head_timeout: 20000,
        req_timeout: 45000,
        stall_timeout: 60000,
        bal_timeout: 30000,
        events_timeout: 40000,
        events_ttl: 10 * MIN,
        relink_age: 20 * MIN,
        stale_temp: 6 * HOUR,
        ui_tick: 500
    };

    var QUALITIES = [2160, 1440, 1080, 720, 480, 360];

    var DICT = {
        epd_button:               { uk: 'Завантажити', en: 'Download', ru: 'Скачать' },
        epd_title:                { uk: 'EpDownload: завантаження', en: 'EpDownload: download', ru: 'EpDownload: скачивание' },
        epd_current:              { uk: '⏬ Поточне завантаження', en: '⏬ Current download', ru: '⏬ Текущая загрузка' },
        epd_plugins_head:         { uk: 'Оберіть онлайн-плагін', en: 'Pick an online plugin', ru: 'Выберите онлайн-плагин' },
        epd_no_plugins:           { uk: 'Немає сумісних онлайн-плагінів', en: 'No compatible online plugins', ru: 'Нет совместимых онлайн-плагинов' },
        epd_no_plugins_sub:       { uk: 'Потрібен онлайн-плагін на протоколі Lampac', en: 'A Lampac-protocol online plugin is required', ru: 'Нужен онлайн-плагин на протоколе Lampac' },
        epd_sources_head:         { uk: 'Оберіть джерело', en: 'Pick a source', ru: 'Выберите источник' },
        epd_source_absent:        { uk: 'зараз не знаходить цю картку', en: 'does not find this title yet', ru: 'пока не находит эту карточку' },
        epd_no_sources:           { uk: 'Немає доступних джерел', en: 'No sources available', ru: 'Нет доступных источников' },
        epd_source_unsupported:   { uk: 'Це джерело не підтримується ({0})', en: 'This source is not supported ({0})', ru: 'Этот источник не поддерживается ({0})' },
        epd_pick_show:            { uk: 'Оберіть потрібний серіал', en: 'Pick the right show', ru: 'Выберите нужный сериал' },
        epd_pick_movie:           { uk: 'Оберіть потрібний фільм', en: 'Pick the right movie', ru: 'Выберите нужный фильм' },
        epd_cand_ref:             { uk: 'Картка, з якої завантажуєте (TMDB)', en: 'The card you download from (TMDB)', ru: 'Карточка, с которой скачиваете (TMDB)' },
        epd_pick_voice:           { uk: 'Оберіть озвучення', en: 'Pick a voice-over', ru: 'Выберите озвучку' },
        epd_pick_variant:         { uk: 'Оберіть варіант', en: 'Pick a variant', ru: 'Выберите вариант' },
        epd_nothing:              { uk: 'Джерело нічого не віддало', en: 'The source returned nothing', ru: 'Источник ничего не вернул' },
        epd_start:                { uk: '⏬ Завантажити', en: '⏬ Download', ru: '⏬ Скачать' },
        epd_start_count:          { uk: '{0} сер.', en: '{0} ep.', ru: '{0} сер.' },
        epd_quality:              { uk: 'Якість', en: 'Quality', ru: 'Качество' },
        epd_voice:                { uk: 'Озвучення', en: 'Voice-over', ru: 'Озвучка' },
        epd_voice_default:        { uk: 'як на джерелі', en: 'source default', ru: 'как на источнике' },
        epd_seasons_head:         { uk: 'Сезони', en: 'Seasons', ru: 'Сезоны' },
        epd_sel_none:             { uk: 'не обрано', en: 'none selected', ru: 'не выбрано' },
        epd_sel_count:            { uk: 'обрано {0} з {1}', en: '{0} of {1} selected', ru: 'выбрано {0} из {1}' },
        epd_sel_some:             { uk: 'обрано {0}', en: '{0} selected', ru: 'выбрано {0}' },
        epd_select_all:           { uk: '☑ Обрати всі', en: '☑ Select all', ru: '☑ Выбрать все' },
        epd_select_none:          { uk: '☐ Зняти всі', en: '☐ Clear all', ru: '☐ Снять все' },
        epd_done:                 { uk: '✔ Готово', en: '✔ Done', ru: '✔ Готово' },
        epd_voice_missing:        { uk: 'У цьому сезоні немає «{0}»', en: '"{0}" is not available in this season', ru: 'В этом сезоне нет «{0}»' },
        epd_voice_season:         { uk: '🎙 Озвучення сезону: {0}', en: '🎙 Season voice-over: {0}', ru: '🎙 Озвучка сезона: {0}' },
        epd_no_episodes:          { uk: 'Серій не знайдено', en: 'No episodes found', ru: 'Серий не найдено' },
        epd_nothing_selected:     { uk: 'Оберіть хоча б одну серію', en: 'Select at least one episode', ru: 'Выберите хотя бы одну серию' },
        epd_started:              { uk: 'Завантаження почалося', en: 'Download started', ru: 'Загрузка началась' },
        epd_queued:               { uk: 'Додано в чергу', en: 'Added to the queue', ru: 'Добавлено в очередь' },
        epd_quality_lampa:        { uk: 'Як у Lampa ({0})', en: 'As in Lampa ({0})', ru: 'Как в Lampa ({0})' },
        epd_f_season:             { uk: 'Сезон {0}', en: 'Season {0}', ru: 'Сезон {0}' },
        epd_f_episode:            { uk: 'Серія {0}', en: 'Episode {0}', ru: 'Серия {0}' },
        epd_prep:                 { uk: 'Підготовка: {0} з {1}', en: 'Preparing: {0} of {1}', ru: 'Подготовка: {0} из {1}' },
        epd_ep_of:                { uk: 'Серія {0} з {1}', en: 'Episode {0} of {1}', ru: 'Серия {0} из {1}' },
        epd_movie:                { uk: 'Фільм', en: 'Movie', ru: 'Фильм' },
        epd_left:                 { uk: 'залишилось ≈ {0}', en: '≈ {0} left', ru: 'осталось ≈ {0}' },
        epd_of:                   { uk: '{0} з {1}', en: '{0} of {1}', ru: '{0} из {1}' },
        epd_speed:                { uk: '{0}/с', en: '{0}/s', ru: '{0}/с' },
        epd_finishing:            { uk: 'Збираю архів…', en: 'Building the archive…', ru: 'Собираю архив…' },
        epd_saved:                { uk: 'Готово, збереження запущено', en: 'Done, saving started', ru: 'Готово, сохранение запущено' },
        epd_saved_hint:           { uk: 'Якщо файл не з’явився - «Зберегти ще раз»', en: 'If the file did not appear - "Save again"', ru: 'Если файл не появился - «Сохранить ещё раз»' },
        epd_review:               { uk: 'Частину серій не вдалося завантажити', en: 'Some episodes failed to download', ru: 'Часть серий не удалось скачать' },
        epd_retry_failed:         { uk: '🔁 Повторити невдалі', en: '🔁 Retry failed', ru: '🔁 Повторить неудачные' },
        epd_save_without:         { uk: '💾 Зберегти без них', en: '💾 Save without them', ru: '💾 Сохранить без них' },
        epd_save_again:           { uk: '💾 Зберегти ще раз', en: '💾 Save again', ru: '💾 Сохранить ещё раз' },
        epd_cancel:               { uk: '✖ Скасувати', en: '✖ Cancel', ru: '✖ Отменить' },
        epd_cancelled:            { uk: 'Завантаження скасовано', en: 'Download cancelled', ru: 'Загрузка отменена' },
        epd_clear_job:            { uk: '🧹 Очистити тимчасові файли', en: '🧹 Clear temporary files', ru: '🧹 Очистить временные файлы' },
        epd_keep_tab:             { uk: 'Не закривайте вкладку', en: 'Keep this tab open', ru: 'Не закрывайте вкладку' },
        epd_queue:                { uk: 'у черзі: {0}', en: 'queued: {0}', ru: 'в очереди: {0}' },
        epd_failed:               { uk: 'Не вдалося', en: 'Failed', ru: 'Не удалось' },
        epd_hide_panel:           { uk: 'Сховати панель прогресу', en: 'Hide the progress panel', ru: 'Скрыть панель прогресса' },
        epd_show_panel:           { uk: 'Показати панель прогресу', en: 'Show the progress panel', ru: 'Показать панель прогресса' },
        epd_st_wait:              { uk: 'очікує', en: 'waiting', ru: 'ожидает' },
        epd_st_done:              { uk: 'готово', en: 'done', ru: 'готово' },
        epd_err_quota:            { uk: 'Не вистачає місця у сховищі браузера', en: 'Not enough browser storage', ru: 'Не хватает места в хранилище браузера' },
        epd_err_cors:             { uk: 'Джерело не дозволяє завантаження з браузера', en: 'The source does not allow browser downloads', ru: 'Источник не разрешает скачивание из браузера' },
        epd_err_network:          { uk: 'Мережева помилка', en: 'Network error', ru: 'Сетевая ошибка' },
        epd_err_http:             { uk: 'Помилка сервера ({0})', en: 'Server error ({0})', ru: 'Ошибка сервера ({0})' },
        epd_err_aes:              { uk: 'Зашифрований потік не підтримується', en: 'Encrypted stream is not supported', ru: 'Зашифрованный поток не поддерживается' },
        epd_err_audio:            { uk: 'Окрема аудіодоріжка не підтримується', en: 'A separate audio track is not supported', ru: 'Отдельная аудиодорожка не поддерживается' },
        epd_err_link:             { uk: 'Не вдалося отримати посилання', en: 'Could not get the link', ru: 'Не удалось получить ссылку' },
        epd_err_tmdb:             { uk: 'Не вдалося отримати дані TMDB', en: 'Could not load TMDB data', ru: 'Не удалось получить данные TMDB' },
        epd_err_access:           { uk: 'Сервер плагіна відмовив у доступі', en: 'The plugin server denied access', ru: 'Сервер плагина отказал в доступе' },
        epd_err_storage:          { uk: 'Сховище браузера недоступне', en: 'Browser storage is unavailable', ru: 'Хранилище браузера недоступно' },
        epd_err_empty:            { uk: 'Нічого не завантажилось', en: 'Nothing was downloaded', ru: 'Ничего не скачалось' },
        epd_err_unknown:          { uk: 'Помилка', en: 'Error', ru: 'Ошибка' },
        epd_unload:               { uk: 'Йде завантаження. Закрити вкладку?', en: 'A download is running. Close the tab?', ru: 'Идёт загрузка. Закрыть вкладку?' },
        epd_nothing_running:      { uk: 'Немає активних завантажень', en: 'No active downloads', ru: 'Нет активных загрузок' },
        epd_ready_noty:           { uk: 'Архів готовий: {0}', en: 'Archive ready: {0}', ru: 'Архив готов: {0}' },
        epd_settings_author:      { uk: 'Автор', en: 'Author', ru: 'Автор' },
        epd_settings_lang:        { uk: 'Мова', en: 'Language', ru: 'Язык' },
        epd_settings_lang_desc:   { uk: 'Мова інтерфейсу та назв файлів. «Авто» - як у Lampa.', en: 'Interface and file name language. "Auto" follows Lampa.', ru: 'Язык интерфейса и имён файлов. «Авто» - как в Lampa.' },
        epd_settings_lang_auto:   { uk: 'Авто (як у Lampa)', en: 'Auto (as in Lampa)', ru: 'Авто (как в Lampa)' },
        epd_settings_quality:     { uk: 'Якість за замовчуванням', en: 'Default quality', ru: 'Качество по умолчанию' },
        epd_settings_quality_desc:{ uk: 'Якщо такої немає - береться найближча нижча', en: 'If unavailable, the nearest lower one is used', ru: 'Если такого нет - берётся ближайшее ниже' },
        epd_settings_subs:        { uk: 'Субтитри', en: 'Subtitles', ru: 'Субтитры' },
        epd_settings_subs_desc:   { uk: 'Додавати субтитри поруч із серією, якщо джерело їх дає', en: 'Add subtitles next to the episode when the source provides them', ru: 'Добавлять субтитры рядом с серией, если источник их даёт' },
        epd_settings_current:     { uk: 'Поточне завантаження', en: 'Current download', ru: 'Текущая загрузка' },
        epd_settings_clear:       { uk: 'Очистити тимчасові файли', en: 'Clear temporary files', ru: 'Очистить временные файлы' },
        epd_settings_clear_desc:  { uk: 'Підготовлені архіви у сховищі браузера', en: 'Prepared archives in browser storage', ru: 'Подготовленные архивы в хранилище браузера' },
        epd_cleared:              { uk: 'Тимчасові файли видалено', en: 'Temporary files removed', ru: 'Временные файлы удалены' },
        epd_settings_plugins:     { uk: 'Сумісні плагіни', en: 'Compatible plugins', ru: 'Совместимые плагины' },
        epd_settings_plugins_desc:{ uk: 'Які з встановлених плагінів можна використати як джерело', en: 'Which installed plugins can be used as a source', ru: 'Какие из установленных плагинов можно использовать как источник' },
        epd_plugin_ok:            { uk: 'підтримується', en: 'supported', ru: 'поддерживается' },
        epd_plugin_bad:           { uk: 'не підтримується', en: 'not supported', ru: 'не поддерживается' },
        epd_plugin_unknown:       { uk: 'не вдалося прочитати', en: 'could not be read', ru: 'не удалось прочитать' },
        epd_plugins_none:         { uk: 'Встановлених плагінів не знайдено', en: 'No installed plugins found', ru: 'Установленных плагинов не найдено' },
        epd_unit_b:               { uk: 'Б', en: 'B', ru: 'Б' },
        epd_unit_kb:              { uk: 'КБ', en: 'KB', ru: 'КБ' },
        epd_unit_mb:              { uk: 'МБ', en: 'MB', ru: 'МБ' },
        epd_unit_gb:              { uk: 'ГБ', en: 'GB', ru: 'ГБ' },
        epd_t_h:                  { uk: 'год', en: 'h', ru: 'ч' },
        epd_t_m:                  { uk: 'хв', en: 'min', ru: 'мин' },
        epd_t_s:                  { uk: 'с', en: 's', ru: 'с' }
    };

    function resolveLang() {
        var pick = '';
        try { pick = '' + (Lampa.Storage.get('epd_lang', 'auto') || 'auto'); } catch (e) {}
        if (pick === 'uk' || pick === 'en' || pick === 'ru') return pick;
        var l = '';
        try { l = ('' + (Lampa.Storage.get('language', '') || '')).toLowerCase(); } catch (e) {}
        if (l.indexOf('uk') === 0) return 'uk';
        if (l.indexOf('ru') === 0) return 'ru';
        return 'en';
    }

    function L(key) {
        var l = resolveLang(), d = DICT[key];
        var s = d ? (d[l] || d.en) : key;
        for (var i = 1; i < arguments.length; i++) s = s.split('{' + (i - 1) + '}').join(arguments[i]);
        return s;
    }

    function tmdbLocale() {
        var l = resolveLang();
        return l === 'uk' ? 'uk-UA' : l === 'ru' ? 'ru-RU' : 'en-US';
    }

    function first(arr, fn) {
        arr = arr || [];
        for (var i = 0; i < arr.length; i++) if (fn(arr[i], i)) return arr[i];
        return null;
    }

    function copyOwn(o) {
        var x = {};
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) x[k] = o[k];
        return x;
    }

    function trim(s) { return ('' + (s == null ? '' : s)).replace(/^\s+|\s+$/g, ''); }

    function lc(s) { return trim(s).toLowerCase(); }

    function esc(s) {
        return ('' + (s == null ? '' : s)).replace(/[&<>"]/g, function (c) {
            return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;';
        });
    }

    function pad(n, w) {
        var s = '' + n;
        while (s.length < (w || 2)) s = '0' + s;
        return s;
    }

    function se(s, e) { return 'S' + pad(s) + 'E' + pad(e); }

    function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    function appendQs(url, qs) {
        if (!qs) return url;
        return url + (url.indexOf('?') >= 0 ? '&' : '?') + qs;
    }

    function hasParam(url, name) { return new RegExp('[?&]' + name + '=').test(url); }

    function originOf(url) {
        var m = /^(https?:\/\/[^\/?#]+)/i.exec(url || '');
        return m ? m[1] : '';
    }

    function hostLabel(url) { return originOf(url).replace(/^https?:\/\//i, '') || url; }

    function absUrl(u, base) {
        u = trim(u);
        if (!u) return '';
        if (/^https?:\/\//i.test(u)) return u;
        if (u.indexOf('//') === 0) return (location.protocol === 'https:' ? 'https:' : 'http:') + u;
        if (u.charAt(0) === '/' && originOf(base)) return originOf(base) + u;
        return '';
    }

    function resolveUrl(u, base) {
        try { return new URL(u, base).href; } catch (e) { return absUrl(u, base) || u; }
    }

    function seq(items, fn) {
        var p = Promise.resolve();
        items.forEach(function (it, i) { p = p.then(function () { return fn(it, i); }); });
        return p;
    }

    function mapLimit(items, limit, fn) {
        var out = new Array(items.length), i = 0;
        function worker() {
            if (i >= items.length) return Promise.resolve();
            var k = i++;
            return Promise.resolve().then(function () { return fn(items[k], k); }).then(function (r) { out[k] = r; }, function () { out[k] = null; }).then(worker);
        }
        var w = [];
        for (var n = 0; n < Math.min(limit, items.length); n++) w.push(worker());
        return Promise.all(w).then(function () { return out; });
    }

    function noty(text) { try { Lampa.Noty.show(text); } catch (e) {} }

    function loading(on, onBack) {
        try {
            if (on) Lampa.Loading.start(function () { Lampa.Loading.stop(); if (onBack) onBack(); });
            else Lampa.Loading.stop();
        } catch (e) {}
    }

    function storeGet(key, def) {
        var v;
        try { v = Lampa.Storage.get(key, def); } catch (e) { v = def; }
        if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = def; } }
        return v == null ? def : v;
    }

    function fmtBytes(n) {
        n = Math.max(0, n || 0);
        if (n < KB) return Math.round(n) + ' ' + L('epd_unit_b');
        if (n < MB) return Math.round(n / KB) + ' ' + L('epd_unit_kb');
        if (n < GB) { var m = n / MB; return (m < 10 ? m.toFixed(1) : Math.round(m)) + ' ' + L('epd_unit_mb'); }
        var g = n / GB;
        return (g < 10 ? g.toFixed(2) : g.toFixed(1)) + ' ' + L('epd_unit_gb');
    }

    function fmtTime(sec) {
        sec = Math.max(0, Math.round(sec || 0));
        if (sec >= 3600) return Math.floor(sec / 3600) + ' ' + L('epd_t_h') + ' ' + Math.round((sec % 3600) / 60) + ' ' + L('epd_t_m');
        if (sec >= 90) return Math.round(sec / 60) + ' ' + L('epd_t_m');
        return Math.max(5, Math.round(sec / 5) * 5) + ' ' + L('epd_t_s');
    }

    function http(url, timeout, headers) {
        return new Promise(function (resolve) {
            var done = false;
            function fin(r) { if (!done) { done = true; resolve(r); } }
            try {
                var n = new Lampa.Reguest();
                n.timeout(timeout || 15000);
                var params = { dataType: 'text' };
                if (headers) params.headers = headers;
                n['native'](url, function (data) {
                    fin({ ok: true, status: 200, text: typeof data === 'string' ? data : (data == null ? '' : JSON.stringify(data)) });
                }, function (xhr) {
                    fin({ ok: false, status: (xhr && xhr.status) || 0, text: (xhr && typeof xhr.responseText === 'string') ? xhr.responseText : '' });
                }, false, params);
            } catch (e) { fin({ ok: false, status: 0, text: '' }); }
        });
    }

    function parseJson(text) {
        if (!text || typeof text !== 'string') return null;
        try { return JSON.parse(text); } catch (e) { return null; }
    }

    var memo = {};

    function memoGet(k) {
        var m = memo[k];
        if (m && m.exp > Date.now()) return m.v;
        delete memo[k];
        return undefined;
    }

    function memoSet(k, v, ttl) {
        memo[k] = { v: v, exp: Date.now() + ttl };
        return v;
    }

    function tmdbKey() {
        try { return Lampa.TMDB.key(); } catch (e) { return '4ef0d7355d9ffb5151e987764708ce96'; }
    }

    function tmdbUrl(path) {
        var q = appendQs(path, 'api_key=' + tmdbKey() + '&language=' + tmdbLocale());
        try { return Lampa.TMDB.api(q); } catch (e) { return 'https://api.themoviedb.org/3/' + q; }
    }

    function tmdbImg(size, path) {
        if (!path) return '';
        if (/^https?:\/\//i.test(path)) return path;
        try { return Lampa.TMDB.image('t/p/' + size + path); } catch (e) {}
        return 'https://image.tmdb.org/t/p/' + size + path;
    }

    function tmdbJson(path) {
        return http(tmdbUrl(path), 15000).then(function (r) { return r.ok ? parseJson(r.text) : null; });
    }

    function getSeasonNames(id, s) {
        var k = 'season:' + id + ':' + s + ':' + tmdbLocale(), hit = memoGet(k);
        if (hit) return Promise.resolve(hit);
        return tmdbJson('tv/' + id + '/season/' + s).then(function (jo) {
            var map = {};
            ((jo && jo.episodes) || []).forEach(function (e) { if (e && e.episode_number) map[e.episode_number] = trim(e.name); });
            return memoSet(k, map, HOUR);
        }, function () { return {}; });
    }

    function getMeta(id, kind) {
        var k = 'meta:' + kind + ':' + id + ':' + tmdbLocale(), hit = memoGet(k);
        if (hit) return Promise.resolve(hit);
        return tmdbJson(kind + '/' + id + '?append_to_response=external_ids').then(function (jo) {
            if (!jo || !jo.id) return null;
            var date = kind === 'tv' ? jo.first_air_date : jo.release_date;
            return memoSet(k, {
                id: id,
                kind: kind,
                name: (kind === 'tv' ? jo.name : jo.title) || '',
                original_name: (kind === 'tv' ? jo.original_name : jo.original_title) || '',
                original_language: jo.original_language || '',
                poster_path: jo.poster_path || '',
                imdb_id: jo.imdb_id || (jo.external_ids && jo.external_ids.imdb_id) || '',
                year: parseInt(('' + (date || '')).slice(0, 4), 10) || 0,
                seasons: (jo.seasons || []).filter(function (s) { return s && s.season_number > 0; }).map(function (s) {
                    return { n: s.season_number, name: s.name || '', count: s.episode_count || 0 };
                })
            }, 6 * HOUR);
        });
    }

    function spOf(meta) {
        return {
            tmdb_id: meta.id,
            title: meta.name || '',
            original_title: meta.original_name || '',
            original_language: meta.original_language || '',
            imdb_id: meta.imdb_id || '',
            year: meta.year || 0
        };
    }

    var descMemo = {};

    function installedPlugins() {
        var out = [], seen = {};
        function add(url, name) {
            url = trim(url);
            if (!url || seen[url] || /modification\.js/i.test(url)) return;
            seen[url] = 1;
            out.push({ url: url, name: trim(name) });
        }
        try {
            (Lampa.Plugins.get() || []).forEach(function (p) {
                if (typeof p === 'string') add(p);
                else if (p && p.url && p.status !== 0) add(p.url, p.name);
            });
        } catch (e) {}
        try { (Lampa.Plugins.loaded() || []).forEach(function (u) { add(u); }); } catch (e) {}
        try { (Lampa.Plugins.awaits() || []).forEach(function (u) { add(u); }); } catch (e) {}
        if (!out.length) {
            var raw = storeGet('plugins', []);
            (Array.isArray(raw) ? raw : []).forEach(function (p) {
                if (typeof p === 'string') add(p);
                else if (p && p.url && p.status !== 0) add(p.url, p.name);
            });
        }
        return out;
    }

    function pluginSource(url) {
        return new Promise(function (resolve) {
            var done = false;
            function fin(t) { if (!done) { done = true; resolve(typeof t === 'string' ? t : ''); } }
            function net() { http(url, 15000).then(function (r) { fin(r.ok ? r.text : ''); }); }
            try {
                if (Lampa.Cache && Lampa.Cache.getData) {
                    Lampa.Cache.getData('plugins', url).then(function (code) {
                        if (typeof code === 'string' && code.length > 100) fin(code);
                        else net();
                    })['catch'](net);
                    return;
                }
            } catch (e) {}
            net();
        });
    }

    function parseLampac(src) {
        if (!src || src.indexOf('epdownload_ready') >= 0 || src.indexOf('epwatchlite_ready') >= 0) return null;
        if (src.indexOf('lite/events') < 0) return null;
        var m = /\blocalhost\s*:\s*['"](https?:\/\/[^'"\s{}]+)['"]/.exec(src);
        if (!m) return null;
        var t = /\bvar\s+token\s*=\s*['"]([^'"{}\s]+)['"]/.exec(src) || /['"]token=([^'"{}&\s]+)['"]/.exec(src);
        var a = /Storage\.get\(\s*['"]((?:kit_)?aesgcmkey)['"]/.exec(src);
        return { host: m[1].replace(/\/+$/, ''), token: t ? t[1] : '', aes: a ? a[1] : '' };
    }

    function describePlugin(p) {
        if (descMemo[p.url]) return Promise.resolve(descMemo[p.url]);
        return pluginSource(p.url).then(function (src) {
            var stored = storeGet('epd_plugins', {});
            if (!stored || typeof stored !== 'object' || Array.isArray(stored)) stored = {};
            var d = null;
            if (src && (src.indexOf('epdownload_ready') >= 0 || src.indexOf('epwatchlite_ready') >= 0)) d = { url: p.url, kind: 'self', name: p.name };
            else if (src) {
                var info = parseLampac(src);
                if (info) {
                    d = { url: p.url, kind: 'ok', key: info.host + '|' + info.token, label: hostLabel(info.host), name: p.name || hostLabel(info.host), host: info.host, token: info.token, aes: info.aes };
                    try { stored[p.url] = JSON.parse(JSON.stringify(d)); Lampa.Storage.set('epd_plugins', stored); } catch (e) {}
                }
                else d = { url: p.url, kind: 'unsupported', name: p.name || hostLabel(p.url) };
            }
            else if (stored[p.url] && stored[p.url].kind === 'ok') d = stored[p.url];
            else d = { url: p.url, kind: 'unknown', name: p.name || hostLabel(p.url) };
            if (d.kind !== 'unknown') descMemo[p.url] = d;
            return d;
        });
    }

    function allPlugins() {
        return Promise.all(installedPlugins().map(describePlugin)).then(function (list) {
            return list.filter(function (d) { return d && d.kind !== 'self'; });
        });
    }

    function compatiblePlugins() {
        return allPlugins().then(function (list) {
            var out = [], seen = {};
            list.forEach(function (d) {
                if (!d || d.kind !== 'ok' || seen[d.key]) return;
                seen[d.key] = 1;
                out.push(d);
            });
            return out;
        });
    }

    var CLARIFY = ['filmix', 'filmixtv', 'fxapi', 'kinoukr', 'rezka', 'rhsprem', 'kinopub', 'alloha',
        'fancdn', 'kinotochka', 'remux', 'kinogo', 'kinobase', 'getstv', 'leproduction'];

    var SIDE = ['ova', 'ona', 'movie', 'special', 'recap', 'spin',
        'фільм', 'фильм', 'спешл', 'спэшл', 'спецвипуск', 'спецвыпуск', 'пілот', 'пилот'];

    var LINK_DROP = ['token', 'account_email', 'uid', 'box_mac', 'nws_id', 's', 't', 'rjson'];

    function lpAuth(d, url) {
        var add = [];
        try {
            var email = Lampa.Storage.get('account_email', '');
            if (email && !hasParam(url, 'account_email')) add.push('account_email=' + encodeURIComponent(email));
            var uid = Lampa.Storage.get('lampac_unic_id', '');
            if (uid && !hasParam(url, 'uid')) add.push('uid=' + encodeURIComponent(uid));
            if (d.token && !hasParam(url, 'token')) add.push('token=' + encodeURIComponent(d.token));
            var nws = Lampa.Storage.get('lampac_nws_id', '');
            if (nws && !hasParam(url, 'nws_id')) add.push('nws_id=' + encodeURIComponent(nws));
        } catch (e) {}
        return appendQs(url, add.join('&'));
    }

    function lpHeaders(d) {
        if (!d.aes) return null;
        var v = '';
        try { v = Lampa.Storage.get(d.aes, ''); } catch (e) {}
        return v ? { 'X-Kit-AesGcm': v } : null;
    }

    function showQs(sp, balanser, serial) {
        var q = ['serial=' + serial, 'source=tmdb'];
        if (sp.tmdb_id) { q.push('tmdb_id=' + sp.tmdb_id); q.push('id=' + sp.tmdb_id); }
        if (sp.title) q.push('title=' + encodeURIComponent(sp.title));
        if (sp.original_title) q.push('original_title=' + encodeURIComponent(sp.original_title));
        if (sp.original_language) q.push('original_language=' + encodeURIComponent(sp.original_language));
        if (sp.imdb_id) q.push('imdb_id=' + encodeURIComponent(sp.imdb_id));
        if (sp.year) q.push('year=' + sp.year);
        if (balanser && CLARIFY.indexOf(lc(balanser)) >= 0 && /^(ru|ja|ko|zh|cn)$/.test(lc(sp.original_language)))
            q.push('clarification=1');
        return q.join('&');
    }

    function guessBalanser(url) {
        var m = /\/lite\/([a-z0-9_\-]+)/i.exec(url || '');
        return m ? m[1].toLowerCase() : '';
    }

    function lpFetch(d, url, timeout) {
        if (!url) return Promise.resolve({ jo: null, status: 0, rch: false });
        if (!/[?&]rjson=true/i.test(url)) url = appendQs(url, 'rjson=true');
        url = lpAuth(d, url);
        return http(url, timeout || CFG.bal_timeout, lpHeaders(d)).then(function (r) {
            var res = { jo: null, status: r.ok ? 200 : r.status, rch: false, accsdb: false, msg: '' };
            var jo = parseJson(r.text);
            if (!jo || typeof jo !== 'object' || Array.isArray(jo)) return res;
            if (jo.rch) { res.rch = true; return res; }
            if (jo.accsdb) { res.accsdb = true; res.msg = jo.msg || ''; return res; }
            if (r.ok) res.jo = jo;
            return res;
        });
    }

    function lpEvents(d, sp, serial) {
        var k = 'ev:' + d.host + '|' + d.token + '|' + sp.tmdb_id + '|' + serial, hit = memoGet(k);
        if (hit) return Promise.resolve(hit);
        var url = lpAuth(d, d.host + '/lite/events?' + showQs(sp, '', serial));
        return http(url, CFG.events_timeout, lpHeaders(d)).then(function (r) {
            var jo = r.ok ? parseJson(r.text) : null;
            var arr = Array.isArray(jo) ? jo : (jo && Array.isArray(jo.online) ? jo.online : null);
            if (!arr) return { ok: false, accsdb: !!(jo && jo.accsdb), msg: (jo && jo.msg) || '', list: [] };
            var list = [];
            arr.forEach(function (e) {
                if (!e || typeof e !== 'object' || !e.url) return;
                var u = absUrl(('' + e.url).replace('{localhost}', d.host), d.host + '/');
                var bal = trim(e.balanser || e.plugin || guessBalanser(u));
                if (!u || !bal) return;
                list.push({ name: trim(e.name) || bal, balanser: bal, url: u, rch: e.rch === true, show: e.show !== false });
            });
            return memoSet(k, { ok: true, list: list }, CFG.events_ttl);
        });
    }

    function pickSimilar(data, sp) {
        var best = null, bestScore = -1e9;
        (data || []).forEach(function (d) {
            if (!d || typeof d !== 'object') return;
            var tl = lc(d.title), year = parseInt(d.year, 10) || 0, score = 0;
            if (sp.year > 0 && year > 0) {
                if (year === sp.year) score += 10;
                else if (Math.abs(year - sp.year) <= 1) score += 3;
                else score -= Math.min(6, Math.abs(year - sp.year));
            }
            if (sp.original_title && tl.indexOf(lc(sp.original_title)) >= 0) score += 6;
            if (sp.title && tl.indexOf(lc(sp.title)) >= 0) score += 3;
            for (var i = 0; i < SIDE.length; i++) if (tl.indexOf(SIDE[i]) >= 0) { score -= 8; break; }
            if (score > bestScore) { bestScore = score; best = d; }
        });
        return best;
    }

    function cleanLink(link, base) {
        var u = absUrl(('' + (link || '')).replace('{localhost}', ''), base);
        if (!u || u.length > 2048) return '';
        var qi = u.indexOf('?');
        if (qi < 0) return u;
        var kept = u.slice(qi + 1).split('&').filter(function (p) {
            return p && LINK_DROP.indexOf(p.split('=')[0].toLowerCase()) < 0;
        });
        return u.slice(0, qi) + (kept.length ? '?' + kept.join('&') : '');
    }

    function pageUrl(d, u, base) {
        return absUrl(('' + (u || '')).replace('{localhost}', d.host), base || (d.host + '/'));
    }

    function isPlayable(it) {
        return !!it && typeof it === 'object' && !!it.url && (it.method === 'play' || it.method === 'call');
    }

    function hasEpisodes(jo) {
        return Array.isArray(jo.data) && jo.data.some(isPlayable);
    }

    function voicesOf(jo) {
        var out = [], seen = {};
        (Array.isArray(jo.voice) ? jo.voice : []).forEach(function (v) {
            var name = trim(v && v.name);
            if (!name || seen[lc(name)]) return;
            seen[lc(name)] = 1;
            out.push({ name: name, url: (v && v.url) || '', active: !!(v && v.active) });
        });
        if (out.length) return out;
        (Array.isArray(jo.data) ? jo.data : []).forEach(function (it) {
            var name = trim(it && it.voice_name);
            if (!isPlayable(it) || !name || seen[lc(name)]) return;
            seen[lc(name)] = 1;
            out.push({ name: name, url: '', inline: true });
        });
        return out.length > 1 ? out : [];
    }

    function seasonTree(jo) {
        var tree = {};
        (Array.isArray(jo.data) ? jo.data : []).forEach(function (d) {
            if (!d) return;
            var u = d.url || d.playlist || '';
            if (!u || d.e != null || isPlayable(d)) return;
            var n = parseInt(d.season_number != null ? d.season_number : d.season, 10) || 0;
            var m;
            if (n <= 0 && (m = /[?&]season=(\d+)/.exec(u))) n = parseInt(m[1], 10) || 0;
            if (n <= 0 && (m = /[?&]s=(\d+)(?!\d)/.exec(u))) n = parseInt(m[1], 10) || 0;
            if (n <= 0 && d.method === 'link') {
                var id = parseInt(d.id, 10) || 0;
                if (id > 0 && id < 100) n = id;
            }
            if (n <= 0 && (m = /(\d+)/.exec(d.name || ''))) n = parseInt(m[1], 10) || 0;
            if (n > 0 && !tree[n]) tree[n] = u;
        });
        return tree;
    }

    function episodesOf(jo, season) {
        var list = (Array.isArray(jo.data) ? jo.data : []).filter(isPlayable).map(function (it) {
            return {
                s: parseInt(it.s, 10) || 0,
                e: parseInt(it.e != null ? it.e : it.episode, 10) || 0,
                name: trim(it.name || it.title),
                voice_name: trim(it.voice_name),
                raw: it
            };
        });
        if (season > 0 && list.some(function (x) { return x.s === season; })) list = list.filter(function (x) { return !x.s || x.s === season; });
        var n = 0;
        list.forEach(function (x) { if (x.e <= 0) x.e = ++n; else n = x.e; });
        return list;
    }

    function lpSearch(d, entry, sp, movie) {
        var url = appendQs(entry.url, showQs(sp, entry.balanser, movie ? 0 : 1));
        return lpFetch(d, url).then(function (r) {
            var res = { candidates: [], jo: null, url: url, rch: r.rch, accsdb: r.accsdb };
            if (!r.jo) return res;
            if (r.jo.type !== 'similar') { res.jo = r.jo; return res; }
            var data = Array.isArray(r.jo.data) ? r.jo.data : [];
            var best = pickSimilar(data, sp);
            data.forEach(function (it) {
                if (!it || typeof it !== 'object') return;
                var link = cleanLink(it.url, entry.url);
                if (!link) return;
                var c = {
                    title: it.title || '',
                    year: parseInt(it.year, 10) || 0,
                    details: it.details || '',
                    img: absUrl(('' + (it.img || '')).replace('{localhost}', ''), entry.url),
                    link: link,
                    recommended: it === best
                };
                if (c.recommended) res.candidates.unshift(c);
                else res.candidates.push(c);
            });
            return res;
        });
    }

    function buildIndex(d, jo, url) {
        var res = { seasons: [], voices: voicesOf(jo), url: url };
        if (hasEpisodes(jo)) {
            var seen = {};
            episodesOf(jo, 0).forEach(function (x) {
                var s = x.s || 1;
                if (!seen[s]) { seen[s] = 1; res.seasons.push({ n: s, url: url }); }
            });
        }
        else {
            var tree = seasonTree(jo);
            Object.keys(tree).forEach(function (k) { res.seasons.push({ n: parseInt(k, 10), url: pageUrl(d, tree[k], url) }); });
        }
        res.seasons.sort(function (a, b) { return a.n - b.n; });
        return res;
    }

    function showIndex(d, entry, sp, link) {
        if (!link) {
            return lpSearch(d, entry, sp, false).then(function (sr) {
                if (sr.candidates.length) return { candidates: sr.candidates };
                if (!sr.jo) return { error: sr.rch ? 'rch' : sr.accsdb ? 'access' : 'empty' };
                return buildIndex(d, sr.jo, sr.url);
            });
        }
        return lpFetch(d, link).then(function (r) {
            if (!r.jo || r.jo.type === 'similar') return { error: r.rch ? 'rch' : r.accsdb ? 'access' : 'empty' };
            return buildIndex(d, r.jo, link);
        });
    }

    function seasonEpisodes(d, season, voice) {
        var visited = {}, followed = false;
        function load(url) {
            visited[url] = 1;
            return lpFetch(d, url).then(function (r) { return r.jo ? step(r.jo, url, 0) : { eps: [], voices: [], found: false, error: true }; });
        }
        function step(jo, url, depth) {
            if (depth > 4) return { eps: [], voices: [], found: false };
            if (!hasEpisodes(jo)) {
                var tree = seasonTree(jo), u = tree[season.n] ? pageUrl(d, tree[season.n], url) : '';
                if (!u || visited[u]) return { eps: [], voices: voicesOf(jo), found: !voice };
                visited[u] = 1;
                return lpFetch(d, u).then(function (r) { return r.jo ? step(r.jo, u, depth + 1) : { eps: [], voices: [], found: false, error: true }; });
            }
            var vs = voicesOf(jo), eps = episodesOf(jo, season.n);
            if (!voice) return { eps: eps, voices: vs, found: true, url: url };
            var v = first(vs, function (x) { return lc(x.name) === lc(voice); });
            if (!v) return { eps: [], voices: vs, found: false, url: url };
            if (v.inline) return { eps: eps.filter(function (x) { return lc(x.voice_name) === lc(voice); }), voices: vs, found: true, url: url };
            var vu = v.url ? pageUrl(d, v.url, url) : '';
            if (v.active || followed || !vu || visited[vu]) return { eps: eps, voices: vs, found: true, url: url };
            followed = true;
            visited[vu] = 1;
            return lpFetch(d, vu).then(function (r) { return r.jo ? step(r.jo, vu, depth + 1) : { eps: [], voices: vs, found: false, error: true }; });
        }
        return load(season.url);
    }

    function moviePage(d, entry, sp, link, voiceUrl) {
        var url = voiceUrl || link || appendQs(entry.url, showQs(sp, entry.balanser, 0));
        return lpFetch(d, url).then(function (r) {
            if (!r.jo) return { error: r.rch ? 'rch' : r.accsdb ? 'access' : 'empty' };
            var data = Array.isArray(r.jo.data) ? r.jo.data : [];
            var items = data.filter(isPlayable).map(function (it) {
                return { label: trim(it.translate || it.voice_name || it.name || it.title || it.details), quality: trim(it.maxquality), raw: it };
            });
            return { items: items, voices: voicesOf(r.jo), url: url };
        });
    }

    function qualityMap(src) {
        var q = {};
        if (src && typeof src === 'object') {
            Object.keys(src).forEach(function (k) {
                var v = src[k], u = typeof v === 'string' ? v : (v && v.url) || '';
                if (u) q[k] = u;
            });
        }
        return q;
    }

    function subsList(src) {
        return (Array.isArray(src) ? src : []).map(function (s) {
            return { label: trim(s && (s.label || s.lang || s.name)), url: trim(s && s.url) };
        }).filter(function (s) { return s.url; });
    }

    function resolvePlay(d, it) {
        function out(jo) {
            var q = qualityMap(jo.quality);
            var url = trim(jo.url) || trim(it.url);
            if (!Object.keys(q).length && url) q.auto = url;
            return { url: url, quality: q, subtitles: subsList(jo.subtitles || it.subtitles) };
        }
        if (it.method !== 'call') return Promise.resolve(out(it));
        return lpFetch(d, it.url, CFG.bal_timeout).then(function (r) {
            if (!r.jo || !(r.jo.url || r.jo.quality)) { var e = new Error('link'); e.code = 'link'; throw e; }
            return out(r.jo);
        });
    }

    function qHeight(k) {
        var s = lc(k), m = /(\d{3,4})/.exec(s);
        if (m) return parseInt(m[1], 10);
        if (/4k|uhd/.test(s)) return 2160;
        if (/2k|qhd/.test(s)) return 1440;
        if (/fhd|full/.test(s)) return 1080;
        if (/hd/.test(s)) return 720;
        if (/sd/.test(s)) return 480;
        return 0;
    }

    function pickQuality(q, target) {
        var list = Object.keys(q || {}).map(function (k) { return { label: k, h: qHeight(k), url: q[k] }; });
        if (!list.length) return null;
        var known = list.filter(function (x) { return x.h > 0; });
        if (!known.length) return list[0];
        var below = known.filter(function (x) { return x.h <= target; }).sort(function (a, b) { return b.h - a.h; });
        if (below.length) return below[0];
        return known.sort(function (a, b) { return a.h - b.h; })[0];
    }

    function targetQuality() {
        var v = '';
        try { v = '' + Lampa.Storage.get('epd_quality', 'lampa'); } catch (e) {}
        var n = parseInt(v, 10);
        if (n > 0) return n;
        try { n = parseInt(Lampa.Storage.field('video_quality_default'), 10); } catch (e) {}
        return n > 0 ? n : 1080;
    }

    var CRC_T = (function () {
        var t = new Int32Array(256);
        for (var n = 0; n < 256; n++) {
            var c = n;
            for (var k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
            t[n] = c;
        }
        return t;
    })();

    function crc32(u8, crc) {
        var c = (crc || 0) ^ -1, t = CRC_T;
        for (var i = 0, n = u8.length; i < n; i++) c = t[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
        return (c ^ -1) >>> 0;
    }

    function gf2Times(mat, vec) {
        var sum = 0, i = 0;
        vec = vec >>> 0;
        while (vec) {
            if (vec & 1) sum ^= mat[i];
            vec >>>= 1;
            i++;
        }
        return sum >>> 0;
    }

    function gf2Square(sq, mat) {
        for (var n = 0; n < 32; n++) sq[n] = gf2Times(mat, mat[n]);
    }

    function crc32Combine(crc1, crc2, len2) {
        if (len2 <= 0) return crc1 >>> 0;
        var even = new Array(32), odd = new Array(32), row = 1;
        odd[0] = 0xedb88320;
        for (var n = 1; n < 32; n++) { odd[n] = row >>> 0; row = (row << 1) >>> 0; }
        gf2Square(even, odd);
        gf2Square(odd, even);
        crc1 = crc1 >>> 0;
        do {
            gf2Square(even, odd);
            if (len2 % 2) crc1 = gf2Times(even, crc1);
            len2 = Math.floor(len2 / 2);
            if (!len2) break;
            gf2Square(odd, even);
            if (len2 % 2) crc1 = gf2Times(odd, crc1);
            len2 = Math.floor(len2 / 2);
        } while (len2);
        return (crc1 ^ crc2) >>> 0;
    }

    function mkErr(code, extra) {
        var e = new Error(code);
        e.code = code;
        if (extra) for (var k in extra) e[k] = extra[k];
        return e;
    }

    function loop(step) {
        return new Promise(function (resolve, reject) {
            function go() {
                Promise.resolve().then(step).then(function (more) { if (more) go(); else resolve(); }, reject);
            }
            go();
        });
    }

    var dbp = null;

    function idb() {
        if (dbp) return dbp;
        dbp = new Promise(function (resolve, reject) {
            var rq;
            try { rq = indexedDB.open('epdownload', 1); } catch (e) { return reject(mkErr('storage')); }
            rq.onupgradeneeded = function () {
                var x = rq.result;
                if (!x.objectStoreNames.contains('chunks')) x.createObjectStore('chunks');
                if (!x.objectStoreNames.contains('jobs')) x.createObjectStore('jobs');
            };
            rq.onsuccess = function () { resolve(rq.result); };
            rq.onerror = function () { reject(mkErr('storage')); };
        });
        dbp['catch'](function () { dbp = null; });
        return dbp;
    }

    function idbTx(store, mode, fn) {
        return idb().then(function (db) {
            return new Promise(function (resolve, reject) {
                var tx, box = {};
                try { tx = db.transaction(store, mode); } catch (e) { return reject(mkErr('storage')); }
                fn(tx.objectStore(store), box);
                tx.oncomplete = function () { resolve(box.v); };
                tx.onerror = tx.onabort = function () {
                    var er = tx.error;
                    reject(er && er.name === 'QuotaExceededError' ? mkErr('quota') : mkErr('storage'));
                };
            });
        });
    }

    function idbPut(store, key, val) {
        return idbTx(store, 'readwrite', function (st) { st.put(val, key); });
    }

    function idbGet(store, key) {
        return idbTx(store, 'readonly', function (st, box) {
            st.get(key).onsuccess = function (e) { box.v = e.target.result; };
        });
    }

    function idbGetMany(store, keys) {
        return idbTx(store, 'readonly', function (st, box) {
            box.v = new Array(keys.length);
            keys.forEach(function (k, i) { st.get(k).onsuccess = function (e) { box.v[i] = e.target.result; }; });
        });
    }

    function idbDelMany(store, keys) {
        if (!keys || !keys.length) return Promise.resolve();
        return idbTx(store, 'readwrite', function (st) { keys.forEach(function (k) { st['delete'](k); }); });
    }

    function idbDelPrefix(store, prefix) {
        return idbTx(store, 'readwrite', function (st) { st['delete'](IDBKeyRange.bound(prefix, prefix + '￿')); });
    }

    function idbAll(store) {
        return idbTx(store, 'readonly', function (st, box) {
            box.v = [];
            var rq = st.openCursor();
            rq.onsuccess = function () {
                var c = rq.result;
                if (!c) return;
                box.v.push({ key: c.key, value: c.value });
                c['continue']();
            };
        });
    }

    function Writer(prefix) {
        this.prefix = prefix;
        this.keys = [];
        this.buf = [];
        this.len = 0;
        this.size = 0;
        this.crc = 0;
    }

    Writer.prototype.add = function (u8) {
        if (!u8 || !u8.length) return;
        this.crc = crc32(u8, this.crc);
        this.buf.push(u8);
        this.len += u8.length;
        this.size += u8.length;
    };

    Writer.prototype.write = function (data) {
        if (data instanceof Uint8Array) this.add(data);
        else if (data) for (var i = 0; i < data.length; i++) this.add(data[i]);
        return this.len >= CFG.chunk_size ? this.flush() : Promise.resolve();
    };

    Writer.prototype.flush = function () {
        if (!this.len) return Promise.resolve();
        var blob = new Blob(this.buf), key = this.prefix + pad(this.keys.length, 6);
        this.buf = [];
        this.len = 0;
        this.keys.push(key);
        return idbPut('chunks', key, blob);
    };

    Writer.prototype.prepend = function (u8) {
        var key = this.prefix + 'h';
        this.crc = crc32Combine(crc32(u8, 0), this.crc, this.size);
        this.size += u8.length;
        this.keys.unshift(key);
        return idbPut('chunks', key, new Blob([u8]));
    };

    Writer.prototype.close = function () {
        var self = this;
        return this.flush().then(function () { return { keys: self.keys.slice(), size: self.size, crc: self.crc >>> 0 }; });
    };

    Writer.prototype.discard = function () {
        var keys = this.keys;
        this.keys = [];
        this.buf = [];
        this.len = 0;
        this.size = 0;
        this.crc = 0;
        return idbDelMany('chunks', keys)['catch'](function () {});
    };

    function jfetch(job, url, opts) {
        opts = opts || {};
        var ctrl = window.AbortController ? new AbortController() : null, timer = null, killed = false;
        if (ctrl) job.ctrls.push(ctrl);
        function arm(ms) {
            clearTimeout(timer);
            timer = setTimeout(function () { killed = true; if (ctrl) ctrl.abort(); }, ms);
        }
        function done() {
            clearTimeout(timer);
            if (ctrl) { var i = job.ctrls.indexOf(ctrl); if (i >= 0) job.ctrls.splice(i, 1); }
        }
        arm(opts.timeout || CFG.req_timeout);
        var init = { method: opts.method || 'GET', credentials: 'omit', cache: 'no-store', redirect: 'follow' };
        if (opts.headers) init.headers = opts.headers;
        if (ctrl) init.signal = ctrl.signal;
        return fetch(url, init).then(function (res) {
            return { res: res, arm: arm, done: done, killed: function () { return killed; } };
        }, function () {
            done();
            throw job.cancelled ? mkErr('cancel') : killed ? mkErr('timeout') : mkErr('net');
        });
    }

    function pump(job, h, onChunk) {
        var res = h.res;
        if (!res.body || !res.body.getReader) {
            h.arm(CFG.stall_timeout * 5);
            return res.arrayBuffer().then(function (ab) {
                h.done();
                return onChunk(new Uint8Array(ab));
            }, function () {
                h.done();
                throw job.cancelled ? mkErr('cancel') : h.killed() ? mkErr('timeout') : mkErr('net');
            });
        }
        var reader = res.body.getReader();
        return loop(function () {
            if (job.cancelled) {
                try { reader.cancel(); } catch (e) {}
                h.done();
                throw mkErr('cancel');
            }
            h.arm(CFG.stall_timeout);
            return reader.read().then(function (r) {
                if (r.done) { h.done(); return false; }
                return Promise.resolve(onChunk(r.value)).then(function () { return true; }, function (e) {
                    try { reader.cancel(); } catch (x) {}
                    h.done();
                    throw e;
                });
            }, function () {
                h.done();
                throw job.cancelled ? mkErr('cancel') : h.killed() ? mkErr('timeout') : mkErr('net');
            });
        });
    }

    function fetchBytes(job, url, range, timeout) {
        var headers = range ? { Range: 'bytes=' + range[0] + '-' + range[1] } : null;
        return jfetch(job, url, { headers: headers, timeout: timeout || CFG.req_timeout }).then(function (h) {
            if (!h.res.ok) { h.done(); throw mkErr('http', { status: h.res.status }); }
            var parts = [], total = 0;
            return pump(job, h, function (u8) { parts.push(u8); total += u8.length; }).then(function () {
                return { u8: concatU8(parts, total), url: h.res.url || url, type: h.res.headers.get('content-type') || '' };
            });
        });
    }

    function fetchText(job, url) {
        return fetchBytes(job, url, null, CFG.req_timeout).then(function (r) {
            var text = '';
            if (window.TextDecoder) text = new TextDecoder('utf-8').decode(r.u8);
            else for (var i = 0; i < r.u8.length; i++) text += String.fromCharCode(r.u8[i]);
            return { text: text, url: r.url };
        });
    }

    function retriable(e) {
        if (!e || e.fatal) return false;
        if (e.code === 'cancel' || e.code === 'quota' || e.code === 'aes' || e.code === 'audio' || e.code === 'storage' || e.code === 'switch') return false;
        if (e.code === 'http') return e.status === 0 || e.status === 408 || e.status === 425 || e.status === 429 || e.status >= 500;
        return true;
    }

    function retry(job, fn) {
        var attempt = 0;
        function run() {
            if (job.cancelled) return Promise.reject(mkErr('cancel'));
            return Promise.resolve().then(function () { return fn(attempt); })['catch'](function (e) {
                if (job.cancelled) throw mkErr('cancel');
                if (!retriable(e) || ++attempt >= CFG.retries) throw e;
                return delay(Math.min(30000, 1000 * Math.pow(2, attempt))).then(run);
            });
        }
        return run();
    }

    function extOf(url, def) {
        var m = /\.([a-z0-9]{2,4})(?:[?#:]|$)/i.exec(('' + url).replace(/^https?:\/\/[^\/]+/i, ''));
        var e = m ? m[1].toLowerCase() : '';
        return ['mp4', 'mkv', 'webm', 'avi', 'mov', 'm4v', 'ts'].indexOf(e) >= 0 ? e : def;
    }

    function isHlsUrl(url) { return /\.m3u8?(?:[?#:]|$)/i.test(url) || /[?&]type=hls\b/i.test(url); }

    function attrs(s) {
        var out = {}, re = /([A-Z0-9-]+)=("[^"]*"|[^,]*)/g, m;
        while ((m = re.exec(s))) out[m[1]] = m[2].charAt(0) === '"' ? m[2].slice(1, -1) : m[2];
        return out;
    }

    function parseM3u8(text, base) {
        var res = { master: false, variants: [], media: [], segments: [], duration: 0 };
        var dur = 0, key = null, map = null, seqNo = 0, inf = null, br = null, disc = false, nextOff = 0;
        ('' + text).split(/\r?\n/).forEach(function (raw) {
            var line = trim(raw);
            if (!line) return;
            if (line.charAt(0) === '#') {
                var i = line.indexOf(':'), tag = i > 0 ? line.slice(0, i) : line, val = i > 0 ? line.slice(i + 1) : '';
                if (tag === '#EXT-X-STREAM-INF') { res.master = true; inf = attrs(val); }
                else if (tag === '#EXT-X-MEDIA') { var a = attrs(val); if (a.URI) a.URI = resolveUrl(a.URI, base); res.media.push(a); }
                else if (tag === '#EXTINF') dur = parseFloat(val) || 0;
                else if (tag === '#EXT-X-KEY') {
                    var k = attrs(val);
                    key = k.METHOD && k.METHOD !== 'NONE' ? { method: k.METHOD, uri: k.URI ? resolveUrl(k.URI, base) : '', iv: k.IV || '' } : null;
                }
                else if (tag === '#EXT-X-MAP') { var mp = attrs(val); map = { uri: resolveUrl(mp.URI || '', base), range: mp.BYTERANGE || '' }; }
                else if (tag === '#EXT-X-MEDIA-SEQUENCE') seqNo = parseInt(val, 10) || 0;
                else if (tag === '#EXT-X-BYTERANGE') br = val;
                else if (tag === '#EXT-X-DISCONTINUITY') disc = true;
                return;
            }
            var url = resolveUrl(line, base);
            if (inf) {
                var r = /(\d+)x(\d+)/.exec(inf.RESOLUTION || '');
                res.variants.push({ url: url, bw: parseInt(inf['AVERAGE-BANDWIDTH'] || inf.BANDWIDTH, 10) || 0, w: r ? +r[1] : 0, h: r ? +r[2] : 0, audio: inf.AUDIO || '' });
                inf = null;
                return;
            }
            var seg = { url: url, dur: dur, key: key, map: map, seq: seqNo++, disc: disc, range: null };
            if (br) {
                var bm = /^(\d+)(?:@(\d+))?/.exec(br);
                if (bm) { var len = +bm[1], off = bm[2] != null ? +bm[2] : nextOff; seg.range = [off, off + len - 1]; nextOff = off + len; }
                br = null;
            }
            res.segments.push(seg);
            res.duration += dur;
            dur = 0;
            disc = false;
        });
        return res;
    }

    function pickVariant(list, target) {
        var known = list.filter(function (v) { return v.h > 0; });
        if (!known.length) return list.slice().sort(function (a, b) { return b.bw - a.bw; })[0];
        var below = known.filter(function (v) { return v.h <= target; }).sort(function (a, b) { return b.h - a.h || b.bw - a.bw; });
        return below.length ? below[0] : known.sort(function (a, b) { return a.h - b.h; })[0];
    }

    function loadHls(job, url, target) {
        return retry(job, function () { return fetchText(job, url); }).then(function (r) {
            if (r.text.indexOf('#EXTM3U') < 0) throw mkErr('empty');
            var pl = parseM3u8(r.text, r.url);
            if (!pl.master) return { pl: pl, bw: 0 };
            if (!pl.variants.length) throw mkErr('empty');
            var v = pickVariant(pl.variants, target);
            if (v.audio && pl.media.some(function (m) { return m.TYPE === 'AUDIO' && m['GROUP-ID'] === v.audio && m.URI; })) throw mkErr('audio');
            return retry(job, function () { return fetchText(job, v.url); }).then(function (r2) {
                var pl2 = parseM3u8(r2.text, r2.url);
                if (pl2.master || !pl2.segments.length) throw mkErr('empty');
                return { pl: pl2, bw: v.bw };
            });
        }).then(function (x) {
            if (!x.pl.segments.length) throw mkErr('empty');
            var bad = x.pl.segments.some(function (s) { return s.key && (s.key.method !== 'AES-128' || !(window.crypto && crypto.subtle)); });
            if (bad) throw mkErr('aes');
            return { segments: x.pl.segments, duration: x.pl.duration, bw: x.bw, at: Date.now() };
        });
    }

    function hexBytes(s) {
        s = ('' + s).replace(/^0x/i, '');
        while (s.length < 32) s = '0' + s;
        var out = new Uint8Array(16);
        for (var i = 0; i < 16; i++) out[i] = parseInt(s.substr(i * 2, 2), 16) || 0;
        return out;
    }

    function decryptSeg(job, seg, u8) {
        if (!seg.key) return Promise.resolve(u8);
        job.keys = job.keys || {};
        if (!job.keys[seg.key.uri]) {
            job.keys[seg.key.uri] = retry(job, function () { return fetchBytes(job, seg.key.uri, null, CFG.req_timeout); }).then(function (r) {
                return crypto.subtle.importKey('raw', r.u8, { name: 'AES-CBC' }, false, ['decrypt']);
            });
        }
        var iv = seg.key.iv ? hexBytes(seg.key.iv) : (function () {
            var b = new Uint8Array(16), n = seg.seq;
            for (var i = 15; i >= 12; i--) { b[i] = n & 255; n = Math.floor(n / 256); }
            return b;
        })();
        return job.keys[seg.key.uri].then(function (k) {
            return crypto.subtle.decrypt({ name: 'AES-CBC', iv: iv }, k, u8);
        }).then(function (ab) { return new Uint8Array(ab); }, function (e) {
            if (e && e.code) throw e;
            throw mkErr('aes');
        });
    }

    function concatU8(parts, total) {
        if (parts.length === 1) return parts[0];
        if (total == null) { total = 0; for (var i = 0; i < parts.length; i++) total += parts[i].length; }
        var out = new Uint8Array(total), o = 0;
        for (var j = 0; j < parts.length; j++) { out.set(parts[j], o); o += parts[j].length; }
        return out;
    }

    var AAC_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
    var SAR = [[1, 1], [1, 1], [12, 11], [10, 11], [16, 11], [40, 33], [24, 11], [20, 11], [32, 11], [80, 33], [18, 11], [15, 11], [64, 33], [160, 99], [4, 3], [3, 2], [2, 1]];
    var WRAP = 8589934592, HALF = 4294967296;

    function readPts(b, o) {
        return (b[o] & 0x0e) * 536870912 + b[o + 1] * 4194304 + (b[o + 2] & 0xfe) * 16384 + b[o + 3] * 128 + (b[o + 4] >> 1);
    }

    function trimZeros(b, s, e) {
        while (e > s && b[e - 1] === 0) e--;
        return b.subarray(s, e);
    }

    function splitNal(b) {
        var out = [], n = b.length, i = 0, start = -1;
        while (i + 2 < n) {
            var c = b[i + 2];
            if (c > 1) { i += 3; continue; }
            if (c === 1 && b[i + 1] === 0 && b[i] === 0) {
                if (start >= 0) out.push(trimZeros(b, start, i));
                i += 3;
                start = i;
                continue;
            }
            i++;
        }
        if (start >= 0 && start < n) out.push(trimZeros(b, start, n));
        return out.filter(function (x) { return x.length > 0; });
    }

    function rbsp(nal) {
        var out = new Uint8Array(nal.length), n = 0, z = 0;
        for (var i = 0; i < nal.length; i++) {
            var b = nal[i];
            if (z >= 2 && b === 3) { z = 0; continue; }
            out[n++] = b;
            z = b === 0 ? z + 1 : 0;
        }
        return out.subarray(0, n);
    }

    function Bits(u8) { this.b = u8; this.p = 0; }

    Bits.prototype.u = function (n) {
        var v = 0;
        for (var i = 0; i < n; i++) {
            var byte = this.b[this.p >> 3];
            v = v * 2 + (byte === undefined ? 0 : (byte >> (7 - (this.p & 7))) & 1);
            this.p++;
        }
        return v;
    };

    Bits.prototype.ue = function () {
        var z = 0;
        while (z < 32 && this.u(1) === 0) z++;
        return Math.pow(2, z) - 1 + this.u(z);
    };

    Bits.prototype.se = function () {
        var k = this.ue();
        return k % 2 ? (k + 1) / 2 : -k / 2;
    };

    function parseSps(nal) {
        var r = new Bits(rbsp(nal.subarray(1)));
        var info = { profile: r.u(8), compat: r.u(8), level: r.u(8), chroma: 1, bdl: 0, bdc: 0, sarW: 1, sarH: 1 };
        r.ue();
        if ([100, 110, 122, 244, 44, 83, 86, 118, 128, 138, 139, 134, 135].indexOf(info.profile) >= 0) {
            info.chroma = r.ue();
            if (info.chroma === 3) r.u(1);
            info.bdl = r.ue();
            info.bdc = r.ue();
            r.u(1);
            if (r.u(1)) {
                for (var i = 0; i < (info.chroma !== 3 ? 8 : 12); i++) {
                    if (!r.u(1)) continue;
                    var size = i < 6 ? 16 : 64, last = 8, next = 8;
                    for (var j = 0; j < size; j++) {
                        if (next !== 0) next = (last + r.se() + 256) % 256;
                        last = next === 0 ? last : next;
                    }
                }
            }
        }
        r.ue();
        var poc = r.ue();
        if (poc === 0) r.ue();
        else if (poc === 1) {
            r.u(1);
            r.se();
            r.se();
            var cnt = r.ue();
            for (var k = 0; k < cnt; k++) r.se();
        }
        r.ue();
        r.u(1);
        var wm = r.ue(), hm = r.ue(), fmo = r.u(1);
        if (!fmo) r.u(1);
        r.u(1);
        var cl = 0, cr = 0, ct = 0, cb = 0;
        if (r.u(1)) { cl = r.ue(); cr = r.ue(); ct = r.ue(); cb = r.ue(); }
        var cx = info.chroma === 1 || info.chroma === 2 ? 2 : 1;
        var cy = (info.chroma === 1 ? 2 : 1) * (2 - fmo);
        info.width = (wm + 1) * 16 - cx * (cl + cr);
        info.height = (2 - fmo) * (hm + 1) * 16 - cy * (ct + cb);
        if (r.u(1) && r.u(1)) {
            var idc = r.u(8);
            if (idc === 255) { info.sarW = r.u(16); info.sarH = r.u(16); }
            else if (idc > 0 && idc < SAR.length) { info.sarW = SAR[idc][0]; info.sarH = SAR[idc][1]; }
        }
        if (!info.sarW || !info.sarH) { info.sarW = 1; info.sarH = 1; }
        return info;
    }

    function be16(v) { return [(v >>> 8) & 255, v & 255]; }

    function be32(v) { return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]; }

    function be64(v) { var hi = Math.floor(v / 4294967296); return be32(hi).concat(be32(v - hi * 4294967296)); }

    function str4(s) { return [s.charCodeAt(0), s.charCodeAt(1), s.charCodeAt(2), s.charCodeAt(3)]; }

    function toU8(p) { return p instanceof Uint8Array ? p : new Uint8Array(p); }

    function box(type, parts) {
        var list = parts.map(toU8), size = 8, o = 8;
        for (var i = 0; i < list.length; i++) size += list[i].length;
        var out = new Uint8Array(size);
        out.set(be32(size), 0);
        out.set(str4(type), 4);
        for (var j = 0; j < list.length; j++) { out.set(list[j], o); o += list[j].length; }
        return out;
    }

    function full(type, ver, flags, parts) {
        return box(type, [[ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255]].concat(parts));
    }

    function tbl(type, head, rows, wide) {
        var size = 12 + head.length * 4 + rows.length * (wide ? 8 : 4);
        var out = new Uint8Array(size), dv = new DataView(out.buffer), o = 12;
        dv.setUint32(0, size);
        out.set(str4(type), 4);
        for (var i = 0; i < head.length; i++) { dv.setUint32(o, head[i] >>> 0); o += 4; }
        for (var j = 0; j < rows.length; j++) {
            var v = rows[j];
            if (wide) { dv.setUint32(o, Math.floor(v / 4294967296)); dv.setUint32(o + 4, v >>> 0); o += 8; }
            else { dv.setUint32(o, v >>> 0); o += 4; }
        }
        return out;
    }

    var MATRIX = [].concat(be32(0x00010000), be32(0), be32(0), be32(0), be32(0x00010000), be32(0), be32(0), be32(0), be32(0x40000000));

    function runs(values) {
        var out = [];
        for (var i = 0; i < values.length; i++) {
            var n = out.length;
            if (n && out[n - 1] === values[i]) out[n - 2]++;
            else out.push(1, values[i]);
        }
        return out;
    }

    function stscOf(chunks) {
        var rows = [], last = -1;
        for (var i = 0; i < chunks.length; i++) {
            if (chunks[i][1] !== last) { rows.push(i + 1, chunks[i][1], 1); last = chunks[i][1]; }
        }
        return tbl('stsc', [rows.length / 3], rows);
    }

    function stcoOf(chunks, base, wide) {
        var offs = new Array(chunks.length);
        for (var i = 0; i < chunks.length; i++) offs[i] = base + chunks[i][0];
        return tbl(wide ? 'co64' : 'stco', [offs.length], offs, wide);
    }

    function handler(type, name) {
        var nb = [];
        for (var i = 0; i < name.length; i++) nb.push(name.charCodeAt(i));
        nb.push(0);
        return full('hdlr', 0, 0, [be32(0), str4(type), new Uint8Array(12), nb]);
    }

    function dinf() { return box('dinf', [full('dref', 0, 0, [be32(1), full('url ', 0, 1, [])])]); }

    function edts(empty, dur, mediaTime) {
        var rows = [];
        if (empty > 0) rows.push([].concat(be32(empty), be32(0xffffffff), be16(1), be16(0)));
        rows.push([].concat(be32(dur), be32(mediaTime >>> 0), be16(1), be16(0)));
        return box('edts', [full('elst', 0, 0, [be32(rows.length)].concat(rows))]);
    }

    function sum(arr) { var s = 0; for (var i = 0; i < arr.length; i++) s += arr[i]; return s; }

    function avcC(v) {
        var s0 = v.sps[0], out = [1, s0[1], s0[2], s0[3], 0xff, 0xe0 | v.sps.length];
        v.sps.forEach(function (s) { out = out.concat(be16(s.length), Array.prototype.slice.call(s)); });
        out.push(v.pps.length);
        v.pps.forEach(function (p) { out = out.concat(be16(p.length), Array.prototype.slice.call(p)); });
        if ([100, 110, 122, 144].indexOf(v.info.profile) >= 0) out.push(0xfc | (v.info.chroma & 3), 0xf8 | (v.info.bdl & 7), 0xf8 | (v.info.bdc & 7), 0);
        return box('avcC', [out]);
    }

    function trakVideo(v, id, base, wide) {
        var mediaDur = sum(v.durs);
        var editDur = Math.max(0, Math.round((mediaDur - v.mediaTime) / 90));
        var total = v.empty + editDur;
        var w = v.info.width, h = v.info.height, dw = Math.round(w * v.info.sarW / v.info.sarH);
        var tkhd = full('tkhd', 0, 3, [be32(0), be32(0), be32(id), be32(0), be32(total), new Uint8Array(8), be16(0), be16(0), be16(0), be16(0), MATRIX, be32(dw * 65536), be32(h * 65536)]);
        var mdhd = full('mdhd', 0, 0, [be32(0), be32(0), be32(90000), be32(mediaDur), be16(0x55c4), be16(0)]);
        var entry = [new Uint8Array(6), be16(1), new Uint8Array(16), be16(w), be16(h), be32(0x00480000), be32(0x00480000), be32(0), be16(1), new Uint8Array(32), be16(0x18), be16(0xffff), avcC(v)];
        if (v.info.sarW !== v.info.sarH) entry.push(box('pasp', [be32(v.info.sarW), be32(v.info.sarH)]));
        var vr = runs(v.durs);
        var stbl = [full('stsd', 0, 0, [be32(1), box('avc1', entry)]), tbl('stts', [vr.length / 2], vr)];
        if (v.cts.some(function (x) { return x !== 0; })) { var cr = runs(v.cts); stbl.push(tbl('ctts', [cr.length / 2], cr)); }
        if (v.keys.length && v.keys.length < v.sizes.length) stbl.push(tbl('stss', [v.keys.length], v.keys));
        stbl.push(stscOf(v.chunks), tbl('stsz', [0, v.sizes.length], v.sizes), stcoOf(v.chunks, base, wide));
        var minf = box('minf', [full('vmhd', 0, 1, [new Uint8Array(8)]), dinf(), box('stbl', stbl)]);
        return { box: box('trak', [tkhd, edts(v.empty, editDur, v.mediaTime), box('mdia', [mdhd, handler('vide', 'VideoHandler'), minf])]), dur: total };
    }

    function trakAudio(a, id, base, wide) {
        var mediaDur = sum(a.durs);
        var editDur = Math.round(mediaDur / a.rate * 1000);
        var total = a.empty + editDur;
        var tkhd = full('tkhd', 0, 3, [be32(0), be32(0), be32(id), be32(0), be32(total), new Uint8Array(8), be16(0), be16(1), be16(0x0100), be16(0), MATRIX, be32(0), be32(0)]);
        var mdhd = full('mdhd', 0, 0, [be32(0), be32(0), be32(a.rate), be32(mediaDur), be16(0x55c4), be16(0)]);
        var dsi = [0x05, a.asc.length].concat(Array.prototype.slice.call(a.asc));
        var br = a.bitrate || 128000;
        var dcd = [0x04, 13 + dsi.length, 0x40, 0x15, 0, 0, 0].concat(be32(br), be32(br), dsi);
        var es = [0x03, 3 + dcd.length + 3].concat(be16(id), [0], dcd, [0x06, 0x01, 0x02]);
        var mp4a = box('mp4a', [new Uint8Array(6), be16(1), new Uint8Array(8), be16(a.ch || 2), be16(16), be16(0), be16(0), be32(a.rate < 65536 ? a.rate * 65536 : 0), full('esds', 0, 0, [es])]);
        var dr = runs(a.durs);
        var stbl = box('stbl', [full('stsd', 0, 0, [be32(1), mp4a]), tbl('stts', [dr.length / 2], dr), stscOf(a.chunks), tbl('stsz', [0, a.sizes.length], a.sizes), stcoOf(a.chunks, base, wide)]);
        var minf = box('minf', [full('smhd', 0, 0, [new Uint8Array(4)]), dinf(), stbl]);
        return { box: box('trak', [tkhd, edts(a.empty, editDur, 0), box('mdia', [mdhd, handler('soun', 'SoundHandler'), minf])]), dur: total };
    }

    function buildMoov(m, base, wide) {
        var traks = [], maxDur = 0, id = 1;
        if (m.video) { var tv = trakVideo(m.video, id++, base, wide); traks.push(tv.box); maxDur = Math.max(maxDur, tv.dur); }
        if (m.audio) { var ta = trakAudio(m.audio, id++, base, wide); traks.push(ta.box); maxDur = Math.max(maxDur, ta.dur); }
        var mvhd = full('mvhd', 0, 0, [be32(0), be32(0), be32(1000), be32(maxDur), be32(0x00010000), be16(0x0100), new Uint8Array(10), MATRIX, new Uint8Array(24), be32(id)]);
        return box('moov', [mvhd].concat(traks));
    }

    function buildMp4Header(m) {
        var ftyp = box('ftyp', [str4('isom'), be32(512), str4('isom'), str4('iso2'), str4('avc1'), str4('mp41')]);
        var wide = m.payload + 64 * MB > 0xffffffff;
        var mdat = m.payload + 8 > 0xffffffff
            ? new Uint8Array([].concat(be32(1), str4('mdat'), be64(m.payload + 16)))
            : new Uint8Array([].concat(be32(m.payload + 8), str4('mdat')));
        var moov = buildMoov(m, 0, wide);
        moov = buildMoov(m, ftyp.length + moov.length + mdat.length, wide);
        return concatU8([ftyp, moov, mdat]);
    }

    function createRemux() {
        var pmt = -1, vPid = -1, aPid = -1, vType = 0, aType = 0, pes = {}, tail = null;
        var spsList = [], ppsList = [], info = null;
        var V = { sizes: [], durs: [], cts: [], keys: [], chunks: [], pending: null, lastDur: 0, firstDts: null, minPts: null, ref: null, off: 0, disc: false, bytes: 0 };
        var A = { sizes: [], durs: [], chunks: [], samples: 0, rate: 0, ch: 2, asc: null, rem: null, firstPts: null, base: 0, ref: null, disc: false, drop: 0, bytes: 0 };
        var segV = [], segVLen = 0, segVN = 0, segA = [], segALen = 0, segAN = 0, payload = 0;

        function same(a, b) {
            if (a.length !== b.length) return false;
            for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
            return true;
        }

        function addParam(list, nal) {
            for (var i = 0; i < list.length; i++) if (same(list[i], nal)) return;
            if (list.length < 8) list.push(nal.slice());
        }

        function unwrap(v, ref) {
            if (ref == null) return v;
            while (v - ref > HALF) v -= WRAP;
            while (ref - v > HALF) v += WRAP;
            return v;
        }

        function pat(b, p, end) {
            if (p + 8 > end || b[p] !== 0) return;
            var sl = ((b[p + 1] & 0x0f) << 8) | b[p + 2], e = Math.min(end, p + 3 + sl - 4);
            for (var i = p + 8; i + 4 <= e; i += 4) {
                if (((b[i] << 8) | b[i + 1]) !== 0) { pmt = ((b[i + 2] & 0x1f) << 8) | b[i + 3]; return; }
            }
        }

        function pmtParse(b, p, end) {
            if (p + 12 > end || b[p] !== 2) return;
            var sl = ((b[p + 1] & 0x0f) << 8) | b[p + 2], e = Math.min(end, p + 3 + sl - 4);
            var i = p + 12 + (((b[p + 10] & 0x0f) << 8) | b[p + 11]);
            while (i + 5 <= e) {
                var t = b[i], pid = ((b[i + 1] & 0x1f) << 8) | b[i + 2];
                if (vPid < 0 && (t === 0x1b || t === 0x24 || t === 0x02 || t === 0x10)) { vPid = pid; vType = t; }
                else if (aPid < 0 && (t === 0x0f || t === 0x11 || t === 0x03 || t === 0x04 || t === 0x81 || t === 0x87)) { aPid = pid; aType = t; }
                i += 5 + (((b[i + 3] & 0x0f) << 8) | b[i + 4]);
            }
        }

        function packet(b, o) {
            var pid = ((b[o + 1] & 0x1f) << 8) | b[o + 2], pusi = (b[o + 1] & 0x40) !== 0, afc = (b[o + 3] >> 4) & 3;
            if (!(afc & 1)) return;
            var p = o + 4, end = o + 188;
            if (afc === 3) p += 1 + b[o + 4];
            if (p >= end) return;
            if (pid === 0) { if (pusi) pat(b, p + 1 + b[p], end); return; }
            if (pid === pmt) { if (pusi) pmtParse(b, p + 1 + b[p], end); return; }
            if (pid !== vPid && pid !== aPid) return;
            if (pusi) { flush(pid); pes[pid] = { parts: [], len: 0 }; }
            var pb = pes[pid];
            if (!pb) return;
            pb.parts.push(b.subarray(p, end));
            pb.len += end - p;
        }

        function flush(pid) {
            var pb = pes[pid];
            pes[pid] = null;
            if (!pb || !pb.len) return;
            var d = concatU8(pb.parts, pb.len);
            if (d.length < 9 || d[0] !== 0 || d[1] !== 0 || d[2] !== 1) return;
            var plen = (d[4] << 8) | d[5];
            if (plen && 6 + plen < d.length) d = d.subarray(0, 6 + plen);
            var flags = d[7] >> 6, hl = d[8], pts = null, dts = null;
            if (9 + hl > d.length) return;
            if (flags & 2) pts = readPts(d, 9);
            if (flags === 3) dts = readPts(d, 14);
            var data = d.subarray(9 + hl);
            if (pid === vPid) video(data, pts, dts == null ? pts : dts);
            else audio(data, pts);
        }

        function video(data, pts, dts) {
            if (vType !== 0x1b) return;
            if (pts == null) {
                if (V.pending) V.pending.parts.push(data);
                return;
            }
            pts = unwrap(pts, V.ref);
            dts = unwrap(dts, V.ref);
            V.ref = dts;
            if (V.disc) {
                V.disc = false;
                if (V.pending) V.off = V.pending.dts + (V.lastDur || 3600) - dts;
            }
            pts += V.off;
            dts += V.off;
            if (V.pending) finishV(V.pending, dts);
            V.pending = { parts: [data], pts: pts, dts: dts };
        }

        function finishV(smp, nextDts) {
            var nals = splitNal(concatU8(smp.parts)), keep = [], size = 0, key = false;
            for (var i = 0; i < nals.length; i++) {
                var nal = nals[i], t = nal[0] & 0x1f;
                if (t === 7) {
                    addParam(spsList, nal);
                    if (!info) { try { info = parseSps(nal); } catch (e) { info = null; } }
                    continue;
                }
                if (t === 8) { addParam(ppsList, nal); continue; }
                if (t === 9 || t === 12) continue;
                if (t === 5) key = true;
                keep.push(nal);
                size += 4 + nal.length;
            }
            if (!size) return;
            var out = new Uint8Array(size), o = 0;
            for (var k = 0; k < keep.length; k++) {
                var n = keep[k].length;
                out[o] = (n >>> 24) & 255;
                out[o + 1] = (n >>> 16) & 255;
                out[o + 2] = (n >>> 8) & 255;
                out[o + 3] = n & 255;
                out.set(keep[k], o + 4);
                o += 4 + n;
            }
            var dur = nextDts - smp.dts;
            if (!(dur > 0) || dur > 900000) dur = V.lastDur || 3600;
            V.lastDur = dur;
            if (V.firstDts == null) V.firstDts = smp.dts;
            if (V.minPts == null || smp.pts < V.minPts) V.minPts = smp.pts;
            V.sizes.push(size);
            V.durs.push(dur);
            V.cts.push(Math.max(0, Math.round(smp.pts - smp.dts)));
            if (key) V.keys.push(V.sizes.length);
            V.bytes += size;
            segV.push(out);
            segVLen += size;
            segVN++;
        }

        function audio(data, pts) {
            if (aType !== 0x0f) return;
            var buf = data, had = !!A.rem;
            if (A.rem) { buf = concatU8([A.rem, data]); A.rem = null; }
            if (pts != null) {
                pts = unwrap(pts, A.ref);
                A.ref = pts;
                if (A.firstPts == null) { A.firstPts = pts; A.base = pts; }
                else if (A.disc && A.rate) A.base = pts - A.samples * 90000 / A.rate;
                else if (!had && A.rate) {
                    var gap = pts - (A.base + A.samples * 90000 / A.rate), frame = 1024 * 90000 / A.rate;
                    if (gap > 2 * frame && A.durs.length) {
                        var add = Math.round(gap * A.rate / 90000);
                        A.durs[A.durs.length - 1] += add;
                        A.samples += add;
                    }
                    else if (gap < -2 * frame) A.drop = Math.round(-gap * A.rate / 90000);
                }
                A.disc = false;
            }
            var i = 0, n = buf.length;
            while (i + 7 <= n) {
                if (buf[i] !== 0xff || (buf[i + 1] & 0xf6) !== 0xf0) { i++; continue; }
                var prot = buf[i + 1] & 1, prof = (buf[i + 2] >> 6) & 3, sfi = (buf[i + 2] >> 2) & 0x0f;
                var ch = ((buf[i + 2] & 1) << 2) | (buf[i + 3] >> 6);
                var flen = ((buf[i + 3] & 3) << 11) | (buf[i + 4] << 3) | (buf[i + 5] >> 5);
                var hlen = prot ? 7 : 9;
                if (flen < hlen || sfi >= AAC_RATES.length) { i++; continue; }
                if (i + flen > n) break;
                if (!A.asc) {
                    A.rate = AAC_RATES[sfi];
                    A.ch = ch || 2;
                    A.asc = new Uint8Array([((prof + 1) << 3) | (sfi >> 1), ((sfi & 1) << 7) | (ch << 3)]);
                    if (A.firstPts != null) A.base = A.firstPts;
                }
                var spf = 1024 * ((buf[i + 6] & 3) + 1);
                if (A.drop >= spf / 2) { A.drop -= spf; i += flen; continue; }
                var frameData = buf.subarray(i + hlen, i + flen);
                A.sizes.push(frameData.length);
                A.durs.push(spf);
                A.samples += spf;
                A.bytes += frameData.length;
                segA.push(frameData);
                segALen += frameData.length;
                segAN++;
                i += flen;
            }
            if (i < n) A.rem = buf.slice(i);
        }

        function take() {
            var out = [];
            if (segVN) {
                V.chunks.push([payload, segVN]);
                payload += segVLen;
                out = out.concat(segV);
                segV = []; segVLen = 0; segVN = 0;
            }
            if (segAN) {
                A.chunks.push([payload, segAN]);
                payload += segALen;
                out = out.concat(segA);
                segA = []; segALen = 0; segAN = 0;
            }
            return out;
        }

        function push(u8) {
            var data = u8, i = 0, n;
            if (tail) { data = concatU8([tail, u8]); tail = null; }
            n = data.length;
            while (i + 188 <= n) {
                if (data[i] !== 0x47) {
                    var j = i + 1;
                    while (j + 188 <= n && !(data[j] === 0x47 && (j + 188 === n || data[j + 188] === 0x47))) j++;
                    i = j;
                    continue;
                }
                packet(data, i);
                i += 188;
            }
            if (i < n) tail = data.slice(i);
        }

        function ready() {
            var vOk = vPid < 0 || (vType === 0x1b && !!info && spsList.length > 0 && ppsList.length > 0);
            var aOk = aPid < 0 || (aType === 0x0f && !!A.asc);
            return (vPid >= 0 || aPid >= 0) && vOk && aOk;
        }

        function finish() {
            if (vPid >= 0 && pes[vPid]) flush(vPid);
            if (aPid >= 0 && pes[aPid]) flush(aPid);
            if (V.pending) { finishV(V.pending, V.pending.dts + (V.lastDur || 3600)); V.pending = null; }
            return take();
        }

        function header() {
            var hasV = V.sizes.length > 0 && !!info && spsList.length > 0 && ppsList.length > 0;
            var hasA = A.sizes.length > 0 && !!A.asc;
            if (!hasV && !hasA) throw mkErr('empty');
            var vStart = hasV ? V.minPts : Infinity, aStart = hasA ? A.firstPts : Infinity, base = Math.min(vStart, aStart);
            var m = { payload: payload, video: null, audio: null };
            if (hasV) {
                m.video = { info: info, sps: spsList, pps: ppsList, sizes: V.sizes, durs: V.durs, cts: V.cts, keys: V.keys, chunks: V.chunks,
                    mediaTime: Math.max(0, Math.round(V.minPts - V.firstDts)), empty: Math.max(0, Math.round((vStart - base) / 90)) };
            }
            if (hasA) {
                var secs = A.samples / A.rate;
                m.audio = { rate: A.rate, ch: A.ch, asc: A.asc, sizes: A.sizes, durs: A.durs, chunks: A.chunks,
                    bitrate: secs > 0 ? Math.round(A.bytes * 8 / secs) : 128000, empty: Math.max(0, Math.round((aStart - base) / 90)) };
            }
            return buildMp4Header(m);
        }

        return {
            push: push,
            take: take,
            ready: ready,
            finish: finish,
            header: header,
            discontinuity: function () { V.disc = true; A.disc = true; V.ref = null; A.ref = null; },
            stats: function () { return { video: V.sizes.length, audio: A.sizes.length, payload: payload, vType: vType, aType: aType, info: info }; }
        };
    }

    function utf8(s) {
        if (window.TextEncoder) return new TextEncoder().encode(s);
        var b = unescape(encodeURIComponent(s)), out = new Uint8Array(b.length);
        for (var i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
        return out;
    }

    function dosTime(d) {
        return {
            time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
            date: ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
        };
    }

    function le64(dv, o, v) {
        dv.setUint32(o, v >>> 0, true);
        dv.setUint32(o + 4, Math.floor(v / 4294967296), true);
    }

    var M32 = 0xffffffff;

    function zipParts(entries) {
        var out = [], cd = [], off = 0, t = dosTime(new Date());
        entries.forEach(function (e) {
            var name = utf8(e.name), big = e.size >= M32, xl = big ? 20 : 0;
            var h = new Uint8Array(30 + name.length + xl), dv = new DataView(h.buffer);
            dv.setUint32(0, 0x04034b50, true);
            dv.setUint16(4, big ? 45 : 20, true);
            dv.setUint16(6, 0x0800, true);
            dv.setUint16(8, 0, true);
            dv.setUint16(10, t.time, true);
            dv.setUint16(12, t.date, true);
            dv.setUint32(14, e.crc >>> 0, true);
            dv.setUint32(18, big ? M32 : e.size, true);
            dv.setUint32(22, big ? M32 : e.size, true);
            dv.setUint16(26, name.length, true);
            dv.setUint16(28, xl, true);
            h.set(name, 30);
            if (big) {
                var x = 30 + name.length;
                dv.setUint16(x, 1, true);
                dv.setUint16(x + 2, 16, true);
                le64(dv, x + 4, e.size);
                le64(dv, x + 12, e.size);
            }
            e._off = off;
            e._name = name;
            e._big = big;
            out.push(h);
            e.data.forEach(function (p) { out.push(p); });
            off += h.length + e.size;
        });
        var cdStart = off;
        entries.forEach(function (e) {
            var far = e._off >= M32, fields = (e._big ? 2 : 0) + (far ? 1 : 0), xl = fields ? 4 + fields * 8 : 0, name = e._name;
            var c = new Uint8Array(46 + name.length + xl), dv = new DataView(c.buffer);
            dv.setUint32(0, 0x02014b50, true);
            dv.setUint16(4, 45, true);
            dv.setUint16(6, fields ? 45 : 20, true);
            dv.setUint16(8, 0x0800, true);
            dv.setUint16(10, 0, true);
            dv.setUint16(12, t.time, true);
            dv.setUint16(14, t.date, true);
            dv.setUint32(16, e.crc >>> 0, true);
            dv.setUint32(20, e._big ? M32 : e.size, true);
            dv.setUint32(24, e._big ? M32 : e.size, true);
            dv.setUint16(28, name.length, true);
            dv.setUint16(30, xl, true);
            dv.setUint32(42, far ? M32 : e._off, true);
            c.set(name, 46);
            if (fields) {
                var x = 46 + name.length;
                dv.setUint16(x, 1, true);
                dv.setUint16(x + 2, fields * 8, true);
                x += 4;
                if (e._big) { le64(dv, x, e.size); le64(dv, x + 8, e.size); x += 16; }
                if (far) le64(dv, x, e._off);
            }
            cd.push(c);
            off += c.length;
        });
        var cdSize = off - cdStart, n = entries.length, tail = [];
        if (n >= 0xffff || cdStart >= M32 || cdSize >= M32) {
            var r = new Uint8Array(56), d1 = new DataView(r.buffer);
            d1.setUint32(0, 0x06064b50, true);
            le64(d1, 4, 44);
            d1.setUint16(12, 45, true);
            d1.setUint16(14, 45, true);
            le64(d1, 24, n);
            le64(d1, 32, n);
            le64(d1, 40, cdSize);
            le64(d1, 48, cdStart);
            var loc = new Uint8Array(20), d2 = new DataView(loc.buffer);
            d2.setUint32(0, 0x07064b50, true);
            le64(d2, 8, off);
            d2.setUint32(16, 1, true);
            tail.push(r, loc);
        }
        var eo = new Uint8Array(22), d3 = new DataView(eo.buffer);
        d3.setUint32(0, 0x06054b50, true);
        d3.setUint16(8, Math.min(n, 0xffff), true);
        d3.setUint16(10, Math.min(n, 0xffff), true);
        d3.setUint32(12, cdSize >= M32 ? M32 : cdSize, true);
        d3.setUint32(16, cdStart >= M32 ? M32 : cdStart, true);
        tail.push(eo);
        return out.concat(cd, tail);
    }

    function safeName(s) {
        s = trim(('' + (s == null ? '' : s)).replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ')).replace(/[. ]+$/, '');
        if (!s) s = '_';
        if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(s)) s = '_' + s;
        return s.slice(0, 120);
    }

    function subExt(url, type, u8) {
        var m = /\.(vtt|srt|ass|ssa)(?:[?#]|$)/i.exec(url || '');
        if (m) return m[1].toLowerCase();
        if (/vtt/i.test(type || '')) return 'vtt';
        var head = '';
        for (var i = 0; i < Math.min(32, u8.length); i++) head += String.fromCharCode(u8[i]);
        return /WEBVTT/.test(head) ? 'vtt' : /\[Script Info\]/i.test(head) ? 'ass' : 'srt';
    }

    function mimeOf(name) {
        var e = (/\.([a-z0-9]+)$/i.exec(name) || [])[1] || '';
        return { mp4: 'video/mp4', m4v: 'video/mp4', mkv: 'video/x-matroska', webm: 'video/webm', ts: 'video/mp2t', avi: 'video/x-msvideo', mov: 'video/quicktime' }[lc(e)] || 'application/octet-stream';
    }

    function errText(e) {
        var c = e && e.code;
        if (c === 'quota') return L('epd_err_quota');
        if (c === 'storage') return L('epd_err_storage');
        if (c === 'aes') return L('epd_err_aes');
        if (c === 'audio') return L('epd_err_audio');
        if (c === 'link' || c === 'empty') return L('epd_err_link');
        if (c === 'http') return L('epd_err_http', e.status);
        if (c === 'net') return L('epd_err_network') + ' / ' + L('epd_err_cors');
        if (c === 'timeout' || c === 'short') return L('epd_err_network');
        return L('epd_err_unknown');
    }

    var JOBS = [];
    var URLS = {};
    var panel = null, uiTimer = null, panelHidden = false;

    function isRunning(j) { return j.status === 'prep' || j.status === 'run' || j.status === 'finish'; }

    function activeJob() { return first(JOBS, isRunning); }

    function busy() { return !!first(JOBS, function (j) { return j.status === 'queued' || isRunning(j); }); }

    function queuedCount() { return JOBS.filter(function (j) { return j.status === 'queued'; }).length; }

    function panelJob() {
        var a = activeJob();
        if (a) return a;
        for (var i = JOBS.length - 1; i >= 0; i--) {
            var j = JOBS[i];
            if (j.dismissed) continue;
            if (j.status === 'saved' && j.savedAt && Date.now() - j.savedAt > 90000) continue;
            return j;
        }
        return null;
    }

    function newJob(opt) {
        var job = {
            id: 'j' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
            title: opt.title || '',
            fileName: opt.fileName || 'download.zip',
            movie: !!opt.movie,
            d: opt.d || null,
            quality: opt.quality || 1080,
            subs: opt.subs !== false,
            items: (opt.items || []).map(function (it, i) {
                var x = copyOwn(it);
                x.idx = i;
                x.state = 'wait';
                x.done = 0;
                x.total = 0;
                x.files = [];
                x.err = '';
                return x;
            }),
            status: 'queued',
            ctrls: [],
            cancelled: false,
            created: Date.now(),
            prepDone: 0,
            speedLog: [],
            err: ''
        };
        job.tick = function (n) {
            var now = Date.now();
            job.speedLog.push([now, n]);
            while (job.speedLog.length && now - job.speedLog[0][0] > 12000) job.speedLog.shift();
        };
        return job;
    }

    function speedOf(job) {
        var log = job.speedLog, now = Date.now();
        while (log.length && now - log[0][0] > 12000) log.shift();
        if (!log.length) return 0;
        var bytes = 0;
        for (var i = 0; i < log.length; i++) bytes += log[i][1];
        return bytes / Math.max(3000, now - log[0][0]) * 1000;
    }

    function progress(job) {
        var done = 0, known = 0, knownN = 0, unknownN = 0, cur = null, idx = 0, doneN = 0, failN = 0;
        (job.items || []).forEach(function (it, i) {
            if (it.state === 'fail') { failN++; return; }
            if (it.state === 'done') { doneN++; done += it.done; known += it.done; knownN++; return; }
            if (it.total > 0) { known += Math.max(it.total, it.done); knownN++; }
            else unknownN++;
            done += it.done || 0;
            if (it.state === 'active') { cur = it; idx = i + 1; }
        });
        var total = known + (knownN ? unknownN * known / knownN : 0);
        var speed = speedOf(job), eta = speed > 0 && total > done ? (total - done) / speed : 0;
        return { done: done, total: total, pct: total > 0 ? Math.min(100, done / total * 100) : 0, speed: speed, eta: eta, cur: cur, idx: idx, n: (job.items || []).length, doneN: doneN, failN: failN, exact: unknownN === 0 };
    }

    function enqueue(job) {
        JOBS.push(job);
        ensureUi();
        runNext();
        return job;
    }

    function runNext() {
        if (activeJob()) return;
        var job = first(JOBS, function (j) { return j.status === 'queued'; });
        if (!job) return;
        runJob(job).then(runNext, runNext);
    }

    function runJob(job) {
        job.status = 'prep';
        job.err = '';
        return idb().then(function () {
            return prepare(job);
        }).then(function () {
            job.status = 'run';
            return seq(job.items, function (it) { return it.state === 'done' ? null : downloadItem(job, it); });
        }).then(function () {
            return finishJob(job);
        })['catch'](function (e) {
            if (job.cancelled || (e && e.code === 'cancel')) return;
            job.status = 'failed';
            job.err = errText(e);
            noty(L('epd_failed') + ': ' + job.err);
        });
    }

    function prepare(job) {
        job.prepDone = 0;
        var todo = job.items.filter(function (it) { return it.state !== 'done'; });
        job.prepTotal = todo.length;
        return mapLimit(todo, CFG.resolve_parallel, function (it) {
            if (job.cancelled) return null;
            return probeItem(job, it).then(null, function (e) { it.prepErr = e || mkErr('link'); }).then(function () { job.prepDone++; });
        }).then(function () { if (job.cancelled) throw mkErr('cancel'); });
    }

    function probeHls(job, it) {
        it.kind = 'hls';
        return loadHls(job, it.q.url, job.quality).then(function (h) {
            it.hls = h;
            if (!it.done) it.total = h.bw ? Math.round(h.bw / 8 * h.duration) : 0;
        });
    }

    function probeItem(job, it) {
        it.prepErr = null;
        return retry(job, function () { return resolvePlay(job.d, it.src); }).then(function (play) {
            it.play = play;
            it.playAt = Date.now();
            var q = pickQuality(play.quality, job.quality);
            if (!q || !q.url) throw mkErr('link');
            it.q = q;
            if (isHlsUrl(q.url)) return probeHls(job, it);
            return jfetch(job, q.url, { method: 'HEAD', timeout: CFG.head_timeout }).then(function (h) {
                h.done();
                if (/mpegurl/i.test(h.res.headers.get('content-type') || '')) return probeHls(job, it);
                it.kind = 'file';
                if (h.res.ok) it.total = parseInt(h.res.headers.get('content-length'), 10) || 0;
            }, function (e) {
                if (e && e.code === 'cancel') throw e;
                it.kind = 'file';
            });
        });
    }

    function downloadFile(job, it, w) {
        var got = 0;
        return retry(job, function () {
            var headers = got > 0 ? { Range: 'bytes=' + got + '-' } : null;
            return jfetch(job, it.q.url, { headers: headers }).then(function (h) {
                var res = h.res;
                if (!res.ok) { h.done(); throw mkErr('http', { status: res.status }); }
                if (/mpegurl/i.test(res.headers.get('content-type') || '')) {
                    h.done();
                    try { if (res.body) res.body.cancel(); } catch (e) {}
                    throw mkErr('switch');
                }
                var p = Promise.resolve();
                if (got > 0 && res.status !== 206) { got = 0; it.done = 0; p = w.discard(); }
                var len = parseInt(res.headers.get('content-length'), 10) || 0;
                if (len) it.total = len + got;
                return p.then(function () {
                    return pump(job, h, function (u8) {
                        got += u8.length;
                        it.done = got;
                        job.tick(u8.length);
                        return w.write(u8);
                    });
                });
            }).then(function () {
                if (it.total && got < it.total) throw mkErr('short');
                if (!got) throw mkErr('empty');
            });
        }).then(function () { return extOf(it.q.url, 'mp4'); });
    }

    function downloadHls(job, it, w) {
        var segs = it.hls.segments, n = segs.length, mode = '', mux = null, i = 0, inflight = {}, bytes = 0;
        it.segTotal = n;
        it.segDone = 0;
        function fetchSeg(k) {
            if (!inflight[k]) {
                inflight[k] = retry(job, function () {
                    return fetchBytes(job, segs[k].url, segs[k].range).then(function (r) { return decryptSeg(job, segs[k], r.u8); });
                });
                inflight[k]['catch'](function () {});
            }
            return inflight[k];
        }
        function handle(u8, seg, k) {
            if (mode === 'fmp4' || mode === 'ts') return w.write(u8);
            if (!mode) {
                mux = createRemux();
                mux.push(u8);
                mode = mux.ready() ? 'remux' : 'ts';
                if (mode === 'ts') { mux = null; return w.write(u8); }
                return w.write(mux.take());
            }
            if (seg.disc && k > 0) mux.discontinuity();
            mux.push(u8);
            return w.write(mux.take());
        }
        var map = segs[0].map;
        var start = map ? retry(job, function () {
            var rg = null, m = /^(\d+)(?:@(\d+))?/.exec(map.range || '');
            if (m) rg = [+(m[2] || 0), +(m[2] || 0) + +m[1] - 1];
            return fetchBytes(job, map.uri, rg);
        }).then(function (r) { mode = 'fmp4'; return w.write(r.u8); }) : Promise.resolve();
        return start.then(function () {
            return loop(function () {
                if (i >= n) return false;
                for (var j = i; j < Math.min(n, i + CFG.seg_parallel); j++) fetchSeg(j);
                var k = i;
                return fetchSeg(k).then(function (u8) {
                    delete inflight[k];
                    i = k + 1;
                    bytes += u8.length;
                    it.segDone = i;
                    it.done = bytes;
                    it.total = Math.round(bytes / i * n);
                    job.tick(u8.length);
                    return handle(u8, segs[k], k);
                }).then(function () { return true; });
            });
        }).then(function () {
            if (mode !== 'remux') return mode === 'fmp4' ? 'mp4' : 'ts';
            var rest = mux.finish();
            return w.write(rest).then(function () { return w.prepend(mux.header()); }).then(function () { return 'mp4'; });
        });
    }

    function downloadSubs(job, it) {
        var subs = ((it.play && it.play.subtitles) || []).slice(0, 12), used = {};
        return seq(subs, function (s, i) {
            return retry(job, function () { return fetchBytes(job, s.url, null, CFG.req_timeout); }).then(function (r) {
                if (!r.u8.length) return;
                var lab = safeName(s.label || ('' + (i + 1))).slice(0, 40), name = lab, k = 2;
                while (used[lc(name)]) name = lab + ' ' + (k++);
                used[lc(name)] = 1;
                var w = new Writer(job.id + '|' + pad(it.idx, 4) + '|s' + pad(i, 2) + '|');
                return w.write(r.u8).then(function () { return w.close(); }).then(function (f) {
                    f.name = it.path + '.' + name + '.' + subExt(s.url, r.type, r.u8);
                    it.files.push(f);
                });
            }).then(null, function (e) { if (e && (e.code === 'cancel' || e.code === 'quota' || e.code === 'storage')) throw e; });
        });
    }

    function downloadItem(job, it) {
        var relinks = 0;
        it.state = 'active';
        it.err = '';
        it.files = [];
        function ensure() {
            if (it.play && it.q && !it.prepErr && Date.now() - it.playAt < CFG.relink_age) {
                if (it.kind === 'hls' && (!it.hls || Date.now() - it.hls.at > CFG.relink_age)) return probeHls(job, it);
                return Promise.resolve();
            }
            return probeItem(job, it);
        }
        function attempt() {
            return ensure().then(function () {
                var w = new Writer(job.id + '|' + pad(it.idx, 4) + '|v|');
                it.done = 0;
                var run = it.kind === 'hls' ? downloadHls(job, it, w) : downloadFile(job, it, w);
                return run.then(function (ext) {
                    return w.close().then(function (f) { f.name = it.path + '.' + ext; it.files.push(f); });
                }, function (e) { return w.discard().then(function () { throw e; }); });
            }).then(null, function (e) {
                if (job.cancelled || (e && e.code === 'cancel')) throw mkErr('cancel');
                if (e && e.code === 'switch' && !it.switched) { it.switched = true; return probeHls(job, it).then(attempt); }
                var cap = e && ['http', 'empty', 'short'].indexOf(e.code) >= 0 ? 2 : e && ['link', 'net', 'timeout'].indexOf(e.code) >= 0 ? 1 : 0;
                if (relinks < cap) {
                    relinks++;
                    it.play = null;
                    it.hls = null;
                    return delay(3000).then(attempt);
                }
                throw e;
            });
        }
        return attempt().then(function () {
            return job.subs ? downloadSubs(job, it) : null;
        }).then(function () {
            it.state = 'done';
            it.done = it.files.reduce(function (s, f) { return s + f.size; }, 0);
            it.total = it.done;
        }, function (e) {
            if (e && (e.code === 'cancel' || e.code === 'quota' || e.code === 'storage')) throw e;
            it.state = 'fail';
            it.err = errText(e);
        });
    }

    function finishJob(job) {
        var failed = job.items.filter(function (it) { return it.state === 'fail'; });
        if (failed.length && !job.force) {
            job.status = 'review';
            noty(L('epd_review'));
            return Promise.resolve();
        }
        job.status = 'finish';
        var entries = [], size = 0;
        job.items.forEach(function (it) {
            if (it.state !== 'done') return;
            it.files.forEach(function (f) { entries.push({ name: f.name, size: f.size, crc: f.crc, keys: f.keys }); size += f.size; });
        });
        if (!entries.length) {
            job.status = 'failed';
            job.err = L('epd_err_empty');
            return Promise.resolve();
        }
        var single = job.movie && entries.length === 1;
        var man = {
            id: job.id,
            title: job.title,
            fileName: single ? entries[0].name.split('/').pop() : job.fileName,
            single: single,
            entries: entries,
            size: size,
            created: job.created,
            finished: Date.now()
        };
        return idbPut('jobs', job.id, man).then(function () {
            job.man = man;
            return saveManifest(man);
        }).then(function () {
            job.status = 'saved';
            job.savedAt = Date.now();
            noty(L('epd_ready_noty', man.fileName));
        });
    }

    function saveManifest(man) {
        var keys = [];
        man.entries.forEach(function (e) { keys = keys.concat(e.keys); });
        return idbGetMany('chunks', keys).then(function (blobs) {
            if (blobs.some(function (b) { return !b; })) throw mkErr('storage');
            var k = 0;
            var entries = man.entries.map(function (e) {
                var data = blobs.slice(k, k + e.keys.length);
                k += e.keys.length;
                return { name: e.name, size: e.size, crc: e.crc, data: data };
            });
            var blob = man.single
                ? new Blob(entries[0].data, { type: mimeOf(man.fileName) })
                : new Blob(zipParts(entries), { type: 'application/zip' });
            saveBlob(blob, man.fileName, man.id);
        });
    }

    function saveBlob(blob, name, id) {
        if (URLS[id]) { try { URL.revokeObjectURL(URLS[id]); } catch (e) {} }
        var url = URL.createObjectURL(blob);
        URLS[id] = url;
        var a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { try { document.body.removeChild(a); } catch (e) {} }, 3000);
    }

    function dropJobData(id) {
        if (URLS[id]) { try { URL.revokeObjectURL(URLS[id]); } catch (e) {} delete URLS[id]; }
        return idbDelPrefix('chunks', id + '|').then(function () {
            return idbDelMany('jobs', [id]);
        })['catch'](function () {});
    }

    function removeJob(job) {
        var i = JOBS.indexOf(job);
        if (i >= 0) JOBS.splice(i, 1);
        return dropJobData(job.id);
    }

    function cancelJob(job) {
        job.cancelled = true;
        job.ctrls.slice().forEach(function (c) { try { c.abort(); } catch (e) {} });
        job.status = 'cancelled';
        removeJob(job).then(function () { setTimeout(function () { dropJobData(job.id); }, 5000); });
        noty(L('epd_cancelled'));
        runNext();
    }

    function retryFailed(job) {
        job.items.forEach(function (it) {
            if (it.state !== 'fail') return;
            it.state = 'wait';
            it.err = '';
            it.done = 0;
            it.play = null;
            it.hls = null;
            it.prepErr = null;
        });
        job.status = 'queued';
        job.dismissed = false;
        runNext();
    }

    function saveWithout(job) {
        job.force = true;
        job.dismissed = false;
        finishJob(job).then(null, function (e) {
            job.status = 'failed';
            job.err = errText(e);
        });
    }

    function chunkJobIds() {
        return idbTx('chunks', 'readonly', function (st, box) {
            box.v = {};
            var rq = st.openKeyCursor ? st.openKeyCursor() : st.openCursor();
            rq.onsuccess = function () {
                var c = rq.result;
                if (!c) return;
                box.v[('' + c.key).split('|')[0]] = 1;
                c['continue']();
            };
        }).then(function (m) { return Object.keys(m || {}); });
    }

    function clearTemp() {
        var keep = {};
        JOBS.forEach(function (j) { if (j.status === 'queued' || isRunning(j)) keep[j.id] = 1; });
        JOBS.filter(function (j) { return !keep[j.id]; }).forEach(function (j) {
            var i = JOBS.indexOf(j);
            if (i >= 0) JOBS.splice(i, 1);
        });
        return chunkJobIds().then(function (ids) {
            return seq(ids.filter(function (id) { return !keep[id]; }), function (id) { return dropJobData(id); });
        }).then(function () {
            return idbAll('jobs');
        }).then(function (list) {
            return idbDelMany('jobs', list.map(function (x) { return x.key; }).filter(function (k) { return !keep[k]; }));
        });
    }

    function storedSize() {
        return idbAll('jobs').then(function (list) {
            return list.reduce(function (s, x) { return s + ((x.value && x.value.size) || 0); }, 0);
        }, function () { return 0; });
    }

    function restore() {
        return idbAll('jobs').then(function (list) {
            var now = Date.now(), stale = [], keep = [];
            list.forEach(function (x) {
                var m = x.value;
                if (!m || !m.finished || now - m.finished > CFG.stale_temp) stale.push(x.key);
                else keep.push(m);
            });
            return seq(stale, function (id) { return dropJobData(id); }).then(function () {
                keep.forEach(function (m) {
                    if (first(JOBS, function (j) { return j.id === m.id; })) return;
                    var j = newJob({ title: m.title, fileName: m.fileName, movie: m.single });
                    j.id = m.id;
                    j.status = 'saved';
                    j.man = m;
                    j.items = null;
                    j.dismissed = true;
                    j.restored = true;
                    JOBS.push(j);
                });
                return chunkJobIds();
            }).then(function (ids) {
                var known = {};
                JOBS.forEach(function (j) { known[j.id] = 1; });
                return seq(ids.filter(function (id) { return !known[id]; }), function (id) { return dropJobData(id); });
            });
        })['catch'](function () {});
    }

    function statusText(job, pr) {
        pr = pr || progress(job);
        if (job.status === 'queued') return L('epd_queue', 1).replace(/:\s*1$/, '');
        if (job.status === 'prep') return L('epd_prep', job.prepDone, job.prepTotal || pr.n);
        if (job.status === 'run') {
            var parts = [Math.floor(pr.pct) + '%', pr.total <= 0 ? fmtBytes(pr.done) : pr.exact ? L('epd_of', fmtBytes(pr.done), fmtBytes(pr.total)) : fmtBytes(pr.done) + ' / ≈' + fmtBytes(pr.total)];
            if (pr.speed > 0) parts.push(L('epd_speed', fmtBytes(pr.speed)));
            if (pr.eta > 0) parts.push(L('epd_left', fmtTime(pr.eta)));
            return parts.join(' · ');
        }
        if (job.status === 'finish') return L('epd_finishing');
        if (job.status === 'review') return L('epd_review') + ' (' + pr.failN + ')';
        if (job.status === 'saved') return L('epd_saved') + ' · ' + fmtBytes(job.man ? job.man.size : 0);
        if (job.status === 'failed') return L('epd_failed') + ': ' + job.err;
        return '';
    }

    function injectStyles() {
        if (document.getElementById('epdownload-styles')) return;
        var css =
            '.epd-panel{position:fixed;right:1.2em;bottom:1.2em;z-index:50;width:24em;max-width:calc(100vw - 2.4em);background:rgba(22,22,22,0.95);color:#fff;border-radius:0.7em;padding:0.8em 1em;font-size:0.85em;line-height:1.35;box-shadow:0 0.4em 1.6em rgba(0,0,0,0.55);cursor:pointer;display:none}' +
            '.epd-panel__head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.45em;font-weight:600}' +
            '.epd-panel__title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-right:0.8em}' +
            '.epd-panel__pct{flex:0 0 auto}' +
            '.epd-panel__bar{height:0.4em;background:rgba(255,255,255,0.15);border-radius:0.2em;overflow:hidden;margin-bottom:0.5em}' +
            '.epd-panel__bar>div{height:100%;width:0;background:#4caf50;transition:width 0.4s}' +
            '.epd-panel--warn .epd-panel__bar>div{background:#ffb74d}' +
            '.epd-panel--err .epd-panel__bar>div{background:#e57373}' +
            '.epd-panel__l1,.epd-panel__l2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0.92}' +
            '.epd-panel__hint{font-size:0.85em;opacity:0.55;margin-top:0.35em}' +
            '.selectbox-item__icon > .epd-poster{width:3em;height:4.5em;object-fit:cover;border-radius:0.3em;background:rgba(255,255,255,0.08)}' +
            '.epd-cand > div:last-child{min-width:0;flex:1 1 auto}' +
            '.epd-cand .selectbox-item__title{white-space:normal;word-break:break-word}';
        var style = document.createElement('style');
        style.id = 'epdownload-styles';
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    function ensureUi() {
        injectStyles();
        if (!panel) {
            panel = $('<div class="epd-panel"><div class="epd-panel__head"><span class="epd-panel__title"></span><span class="epd-panel__pct"></span></div>' +
                '<div class="epd-panel__bar"><div></div></div><div class="epd-panel__l1"></div><div class="epd-panel__l2"></div><div class="epd-panel__hint"></div></div>');
            panel.on('click', function () { openDetails(panelJob()); });
            $('body').append(panel);
        }
        if (!uiTimer) uiTimer = setInterval(renderPanel, CFG.ui_tick);
        renderPanel();
    }

    function renderPanel() {
        if (!panel) return;
        var job = panelJob(), playing = false;
        try { playing = !!Lampa.Player.opened(); } catch (e) {}
        if (!job) {
            panel.hide();
            if (!busy() && uiTimer) { clearInterval(uiTimer); uiTimer = null; }
            return;
        }
        if (panelHidden || playing) { panel.hide(); return; }
        var pr = progress(job), pct = 0, l1 = '', l2 = '', hint = '', cls = '';
        if (job.status === 'queued') { l1 = statusText(job, pr); }
        else if (job.status === 'prep') {
            pct = (job.prepTotal ? job.prepDone / job.prepTotal : 0) * 100;
            l1 = statusText(job, pr);
            hint = L('epd_keep_tab');
        }
        else if (job.status === 'run') {
            pct = pr.pct;
            var cur = pr.cur;
            l1 = job.movie ? L('epd_movie') : L('epd_ep_of', pr.idx || (pr.doneN + 1), pr.n);
            if (cur && !job.movie) l1 += ' · ' + cur.label;
            if (cur && cur.q && cur.q.label && cur.q.label !== 'auto') l1 += ' · ' + cur.q.label;
            l2 = statusText(job, pr).replace(/^\d+%\s·\s/, '');
            hint = L('epd_keep_tab');
        }
        else if (job.status === 'finish') { pct = 100; l1 = L('epd_finishing'); hint = L('epd_keep_tab'); }
        else if (job.status === 'review') { pct = pr.pct; cls = 'epd-panel--warn'; l1 = statusText(job, pr); }
        else if (job.status === 'saved') { pct = 100; l1 = statusText(job, pr); hint = L('epd_saved_hint'); }
        else if (job.status === 'failed') { cls = 'epd-panel--err'; l1 = statusText(job, pr); }
        var q = queuedCount();
        if (q && job.status !== 'queued') hint = (hint ? hint + ' · ' : '') + L('epd_queue', q);
        panel.removeClass('epd-panel--warn epd-panel--err').addClass(cls);
        panel.find('.epd-panel__title').text(job.title);
        panel.find('.epd-panel__pct').text(job.status === 'prep' || job.status === 'run' ? Math.floor(pct) + '%' : '');
        panel.find('.epd-panel__bar > div').css('width', Math.max(0, Math.min(100, pct)).toFixed(1) + '%');
        panel.find('.epd-panel__l1').text(l1);
        panel.find('.epd-panel__l2').text(l2).toggle(!!l2);
        panel.find('.epd-panel__hint').text(hint).toggle(!!hint);
        panel.show();
    }

    function toContent() { try { Lampa.Controller.toggle('content'); } catch (e) {} }

    function itemLine(it) {
        if (it.state === 'done') return '✅ ' + L('epd_st_done') + ' · ' + fmtBytes(it.done);
        if (it.state === 'fail') return '❌ ' + esc(it.err);
        if (it.state === 'active') {
            var t = it.total ? Math.floor(Math.min(100, it.done / it.total * 100)) + '% · ' : '';
            return '⬇ ' + t + fmtBytes(it.done) + (it.total ? ' / ' + fmtBytes(it.total) : '');
        }
        return '⏳ ' + L('epd_st_wait');
    }

    function openJobs(back) {
        back = back || toContent;
        var list = JOBS.filter(function (j) { return j.status !== 'cancelled'; });
        if (!list.length) { noty(L('epd_nothing_running')); return back(); }
        if (list.length === 1) return openDetails(list[0], back);
        Lampa.Select.show({
            title: META.name,
            items: list.map(function (j) { return { title: esc(j.title), subtitle: esc(statusText(j)), job: j }; }),
            onSelect: function (a) { openDetails(a.job, function () { openJobs(back); }); },
            onBack: back
        });
    }

    function openDetails(job, back) {
        back = back || toContent;
        if (!job) { noty(L('epd_nothing_running')); return back(); }
        var items = [{ title: esc(job.title), subtitle: esc(statusText(job)), noenter: true }];
        if (job.status === 'queued' || isRunning(job)) items.push({ title: L('epd_cancel'), act: 'cancel' });
        if (job.status === 'review') {
            items.push({ title: L('epd_retry_failed'), act: 'retry' });
            items.push({ title: L('epd_save_without'), act: 'force' });
            items.push({ title: L('epd_cancel'), act: 'cancel' });
        }
        if (job.status === 'saved') {
            items.push({ title: L('epd_save_again'), subtitle: esc(job.man ? job.man.fileName : ''), act: 'save' });
            items.push({ title: L('epd_clear_job'), act: 'clear' });
        }
        if (job.status === 'failed') items.push({ title: L('epd_clear_job'), act: 'clear' });
        items.push({ title: panelHidden ? L('epd_show_panel') : L('epd_hide_panel'), act: 'panel' });
        if (job.items && job.items.length) {
            items.push({ title: '', separator: true });
            job.items.forEach(function (it) { items.push({ title: esc(job.movie ? L('epd_movie') : it.label), subtitle: itemLine(it), noenter: true }); });
        }
        Lampa.Select.show({
            title: META.name,
            items: items,
            onSelect: function (a) {
                if (a.act === 'cancel') cancelJob(job);
                else if (a.act === 'retry') retryFailed(job);
                else if (a.act === 'force') saveWithout(job);
                else if (a.act === 'save' && job.man) saveManifest(job.man).then(null, function (e) { noty(errText(e)); });
                else if (a.act === 'clear') { removeJob(job); noty(L('epd_cleared')); }
                else if (a.act === 'panel') { panelHidden = !panelHidden; if (!panelHidden) job.dismissed = false; }
                ensureUi();
                back();
            },
            onBack: back
        });
    }

    var ICON = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M12 3.5v11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M7.5 10.5L12 15l4.5-4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M4.5 19.5h15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

    function cardKind(card) {
        if (!card || !card.id) return '';
        var src = lc(card.source || 'tmdb');
        if (src !== 'tmdb' && src !== 'cub') return '';
        return (card.name || card.original_name || card.number_of_seasons || card.first_air_date) ? 'tv' : 'movie';
    }

    function placeButton(render, $btn) {
        var $lite = render.find('.button--epwlite').first();
        if ($lite.length) return $lite.after($btn);
        var $sub = render.find('.button--subscribe').first();
        if ($sub.length) return $sub.after($btn);
        var $opt = render.find('.full-start-new__buttons .button--options').first();
        if ($opt.length) return $opt.before($btn);
        var $row = render.find('.full-start-new__buttons, .full-start__buttons').first();
        if ($row.length) return $row.append($btn);
        render.find('.view--torrent').first().after($btn);
    }

    function addCardButton(render, card) {
        var kind = cardKind(card);
        if (!render || !render.length || !kind || render.find('.button--epdownload').length) return;
        var $btn = $('<div class="full-start__button selector button--epdownload">' + ICON + '<span>' + L('epd_button') + '</span></div>');
        $btn.on('hover:enter', function () { openMenu({ card: card, kind: kind }); });
        placeButton(render, $btn);
    }

    function bindFull() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            try { addCardButton(e.object.activity.render(), (e.data && e.data.movie) || e.object.card); } catch (err) {}
        });
        try {
            var act = Lampa.Activity.active();
            if (act && act.component === 'full') addCardButton(act.activity.render(), act.card);
        } catch (e) {}
    }

    function openMenu(ctx) {
        ctx.cancelled = false;
        loading(true, function () { ctx.cancelled = true; });
        Promise.all([
            compatiblePlugins()['catch'](function () { return []; }),
            getMeta(ctx.card.id, ctx.kind)['catch'](function () { return null; })
        ]).then(function (r) {
            loading(false);
            if (ctx.cancelled) return;
            ctx.plugins = r[0] || [];
            if (r[1]) { ctx.meta = r[1]; ctx.sp = spOf(r[1]); }
            if (!JOBS.length && ctx.plugins.length === 1 && ctx.meta) {
                ctx.back = toContent;
                return sourcesMenu(ctx, ctx.plugins[0]);
            }
            ctx.back = function () { rootMenu(ctx); };
            rootMenu(ctx);
        });
    }

    function rootMenu(ctx) {
        var items = [];
        if (JOBS.length) {
            var pj = panelJob() || JOBS[JOBS.length - 1];
            items.push({ title: L('epd_current'), subtitle: esc(pj.title) + ' · ' + esc(statusText(pj)), jobs: true });
        }
        if (!ctx.plugins.length) items.push({ title: L('epd_no_plugins'), subtitle: L('epd_no_plugins_sub'), noenter: true });
        else {
            items.push({ title: L('epd_plugins_head'), separator: true });
            ctx.plugins.forEach(function (p) { items.push({ title: '🧩 ' + esc(p.name), subtitle: esc(p.label), plugin: p }); });
        }
        Lampa.Select.show({
            title: L('epd_title'),
            items: items,
            onSelect: function (a) {
                if (a.jobs) return openJobs(function () { rootMenu(ctx); });
                toContent();
                if (!ctx.meta) return noty(L('epd_err_tmdb'));
                if (a.plugin) sourcesMenu(ctx, a.plugin);
            },
            onBack: toContent
        });
    }

    function sourcesMenu(ctx, plugin) {
        ctx.plugin = plugin;
        ctx.cancelled = false;
        loading(true, function () { ctx.cancelled = true; });
        lpEvents(plugin, ctx.sp, ctx.kind === 'tv' ? 1 : 0).then(function (ev) {
            loading(false);
            if (ctx.cancelled) return;
            if (!ev.ok) { noty(ev.accsdb ? (ev.msg || L('epd_err_access')) : L('epd_err_network')); return ctx.back(); }
            var list = ev.list.filter(function (e) { return !e.rch; });
            if (!list.length) { noty(ev.list.length ? L('epd_source_unsupported', 'RCH') : L('epd_no_sources')); return ctx.back(); }
            list = list.filter(function (e) { return e.show; }).concat(list.filter(function (e) { return !e.show; }));
            ctx.backSources = function () { sourcesMenu(ctx, plugin); };
            Lampa.Select.show({
                title: L('epd_sources_head') + ' · ' + esc(plugin.name),
                items: list.map(function (e) { return { title: '🌐 ' + esc(e.name), subtitle: e.show ? '' : L('epd_source_absent'), entry: e }; }),
                onSelect: function (a) {
                    toContent();
                    if (ctx.kind === 'movie') movieSource(ctx, a.entry, '', '');
                    else tvSource(ctx, a.entry, '');
                },
                onBack: ctx.back
            });
        }, function () { loading(false); noty(L('epd_err_network')); ctx.back(); });
    }

    function posterItem(item, src) {
        if (src) item.thumbnail = src.replace(/"/g, '%22');
        else {
            item.template = 'selectbox_icon';
            item.icon = '<div class="epd-poster"></div>';
        }
        return item;
    }

    function pickCandidate(ctx, sourceName, list, onPick) {
        var card = ctx.card;
        var refYear = ('' + (card.first_air_date || card.release_date || '')).slice(0, 4);
        var items = [posterItem({
            title: esc(card.name || card.title || '') + (refYear ? ' (' + refYear + ')' : ''),
            subtitle: L('epd_cand_ref'),
            noenter: true
        }, tmdbImg('w300', card.poster_path))];
        items.push({ title: '🌐 ' + esc(sourceName), separator: true });
        list.forEach(function (c, i) {
            items.push(posterItem({
                title: (c.recommended ? '★ ' : '') + esc(c.title || '?') + (c.year ? ' (' + c.year + ')' : ''),
                subtitle: esc(c.details || ''),
                link: c.link,
                selected: i === 0
            }, c.img));
        });
        Lampa.Select.show({
            title: L(ctx.kind === 'tv' ? 'epd_pick_show' : 'epd_pick_movie') + ' · ' + esc(sourceName),
            items: items,
            nomark: true,
            onDraw: function (item) {
                item.addClass('epd-cand');
                var img = item.find('.selectbox-item__icon img');
                if (!img.length) return;
                img.removeClass('size-youtube').addClass('epd-poster').attr('alt', '');
                img.on('error', function () { $(this).css('opacity', 0); });
            },
            onSelect: function (a) {
                if (!a.link) return;
                toContent();
                onPick(a.link);
            },
            onBack: ctx.backSources || ctx.back
        });
    }

    function pickVoice(voices, current, onPick, onBack) {
        var cur = lc(current), act = first(voices, function (v) { return cur ? lc(v.name) === cur : v.active; });
        Lampa.Select.show({
            title: L('epd_pick_voice'),
            items: voices.map(function (v) { return { title: '🎙 ' + esc(v.name), voice: v.name, selected: v === act }; }),
            onSelect: function (a) { toContent(); onPick(a.voice); },
            onBack: onBack
        });
    }

    function pickQualityMenu(current, onPick, onBack) {
        Lampa.Select.show({
            title: L('epd_quality'),
            items: QUALITIES.map(function (q) { return { title: q + 'p', q: q, selected: q === current }; }),
            onSelect: function (a) { toContent(); onPick(a.q); },
            onBack: onBack
        });
    }

    function subsOn() {
        var v = true;
        try { v = Lampa.Storage.get('epd_subs', true); } catch (e) {}
        return !(v === false || v === 'false');
    }

    function rootName(ctx) {
        var m = ctx.meta || {}, c = ctx.card || {};
        var name = safeName(m.name || c.name || c.title || c.original_name || c.original_title || 'video');
        var year = m.year || parseInt(('' + (c.first_air_date || c.release_date || '')).slice(0, 4), 10) || 0;
        return year ? safeName(name + ' (' + year + ')') : name;
    }

    function seasonsLabel(nums) {
        if (nums.length === 1) return 'S' + pad(nums[0]);
        var contiguous = nums.every(function (n, i) { return !i || n === nums[i - 1] + 1; });
        return contiguous ? 'S' + pad(nums[0]) + '-S' + pad(nums[nums.length - 1]) : nums.map(function (n) { return 'S' + pad(n); }).join(',');
    }

    function seasonVoice(dl, s) { return s.voice != null ? s.voice : dl.voice; }

    function selCount(s) { return Object.keys(s.sel).length; }

    function sortedSeasons(dl) {
        return Object.keys(dl.seasons).map(function (k) { return dl.seasons[k]; }).sort(function (a, b) { return a.n - b.n; });
    }

    function loadSeason(ctx, s) {
        var voice = seasonVoice(ctx.dl, s);
        if (s.eps && s.loadedFor === voice) return Promise.resolve(s);
        return Promise.all([
            seasonEpisodes(ctx.plugin, s, voice),
            getSeasonNames(ctx.card.id, s.n)['catch'](function () { return {}; })
        ]).then(function (r) {
            s.eps = r[0].eps;
            s.voices = r[0].voices;
            s.found = r[0].found;
            s.error = !!r[0].error && !r[0].eps.length;
            s.loadedFor = voice;
            s.names = r[1] || {};
            return s;
        });
    }

    function tvSource(ctx, entry, link) {
        var d = ctx.plugin;
        ctx.cancelled = false;
        loading(true, function () { ctx.cancelled = true; });
        showIndex(d, entry, ctx.sp, link).then(function (ix) {
            if (ctx.cancelled) return loading(false);
            if (ix.candidates) {
                loading(false);
                if (ix.candidates.length === 1) return tvSource(ctx, entry, ix.candidates[0].link);
                return pickCandidate(ctx, entry.name, ix.candidates, function (lnk) { tvSource(ctx, entry, lnk); });
            }
            if (ix.error || !ix.seasons.length) {
                loading(false);
                noty(ix.error === 'rch' ? L('epd_source_unsupported', 'RCH') : ix.error === 'access' ? L('epd_err_access') : L('epd_nothing'));
                return ctx.backSources();
            }
            var dl = { entry: entry, voice: '', voices: ix.voices, quality: targetQuality(), seasons: {} };
            ix.seasons.forEach(function (s) { dl.seasons[s.n] = { n: s.n, url: s.url, eps: null, sel: {}, voice: null, voices: [], found: true, names: {} }; });
            ctx.dl = dl;
            ctx.focusSeason = 0;
            var s0 = dl.seasons[ix.seasons[0].n];
            return (dl.voices.length ? Promise.resolve() : loadSeason(ctx, s0).then(function () { dl.voices = s0.voices; })).then(function () {
                loading(false);
                if (ctx.cancelled) return;
                if (!dl.voices.length) return builder(ctx);
                var act = first(dl.voices, function (v) { return v.active; });
                pickVoice(dl.voices, act ? act.name : '', function (name) {
                    dl.voice = name;
                    if (s0.loadedFor !== name) s0.eps = null;
                    builder(ctx);
                }, ctx.backSources);
            });
        }).then(null, function () { loading(false); noty(L('epd_err_network')); });
    }

    function builder(ctx) {
        var dl = ctx.dl, meta = ctx.meta, seasons = sortedSeasons(dl), total = 0, parts = [], items = [];
        seasons.forEach(function (s) {
            var c = selCount(s);
            if (c) { total += c; parts.push('S' + pad(s.n) + ': ' + c); }
        });
        items.push({ title: L('epd_start') + (total ? ' · ' + L('epd_start_count', total) : ''), subtitle: parts.join(', ') || L('epd_sel_none'), act: 'start' });
        items.push({ title: '🎞 ' + L('epd_quality') + ': ' + dl.quality + 'p', act: 'quality' });
        if (dl.voices.length) items.push({ title: '🎙 ' + L('epd_voice') + ': ' + esc(dl.voice || L('epd_voice_default')), act: 'voice' });
        items.push({ title: L('epd_seasons_head'), separator: true });
        seasons.forEach(function (s) {
            var c = selCount(s), tm = first(meta.seasons, function (x) { return x.n === s.n; });
            var sub = s.eps ? (c ? L('epd_sel_count', c, s.eps.length) : L('epd_sel_none') + ' · ' + s.eps.length) : (c ? L('epd_sel_some', c) : L('epd_sel_none'));
            if (s.voice != null) sub += ' · 🎙 ' + esc(s.voice || L('epd_voice_default'));
            var nm = tm && tm.name && !/^(season|сезон)\s*\d+$/i.test(trim(tm.name)) ? ' · ' + esc(tm.name) : '';
            items.push({ title: L('epd_f_season', s.n) + nm, subtitle: sub, season: s.n, selected: ctx.focusSeason === s.n });
        });
        Lampa.Select.show({
            title: esc(meta.name) + ' · ' + esc(dl.entry.name),
            items: items,
            onSelect: function (a) {
                toContent();
                if (a.act === 'start') return startTv(ctx);
                if (a.act === 'quality') return pickQualityMenu(dl.quality, function (q) { dl.quality = q; builder(ctx); }, function () { builder(ctx); });
                if (a.act === 'voice') {
                    return pickVoice(dl.voices, dl.voice, function (v) {
                        dl.voice = v;
                        seasons.forEach(function (s) { if (s.voice == null) s.eps = null; });
                        builder(ctx);
                    }, function () { builder(ctx); });
                }
                if (a.season) { ctx.focusSeason = a.season; seasonMenu(ctx, dl.seasons[a.season]); }
            },
            onBack: ctx.backSources
        });
    }

    function seasonMenu(ctx, s) {
        ctx.cancelled = false;
        loading(true, function () { ctx.cancelled = true; });
        loadSeason(ctx, s).then(function () {
            loading(false);
            if (ctx.cancelled) return;
            if (s.error) { s.eps = null; noty(L('epd_err_network')); return builder(ctx); }
            showSeason(ctx, s, '');
        }, function () { loading(false); noty(L('epd_err_network')); builder(ctx); });
    }

    function showSeason(ctx, s, focus) {
        var dl = ctx.dl, voice = seasonVoice(dl, s), items = [];
        var all = s.eps.length > 0 && s.eps.every(function (x) { return s.sel[x.e]; });
        if (!s.found && voice) items.push({ title: '⚠ ' + L('epd_voice_missing', esc(voice)), noenter: true });
        if (s.voices.length) items.push({ title: L('epd_voice_season', esc(voice || L('epd_voice_default'))), act: 'voice', selected: focus === 'voice' || (!s.found && !focus) });
        if (s.eps.length) items.push({ title: all ? L('epd_select_none') : L('epd_select_all'), act: 'all', selected: focus === 'all' || (s.found && !focus) });
        items.push({ title: L('epd_done'), act: 'done' });
        if (!s.eps.length) items.push({ title: L('epd_no_episodes'), noenter: true });
        s.eps.forEach(function (x) {
            var nm = s.names[x.e] || '';
            if (/^(episode|серія|серия|эпизод)\s*\d+$/i.test(trim(nm))) nm = '';
            items.push({ title: L('epd_f_episode', x.e), subtitle: esc(nm), checkbox: true, checked: !!s.sel[x.e], ep: x.e });
        });
        Lampa.Select.show({
            title: L('epd_f_season', s.n) + (voice ? ' · ' + esc(voice) : ''),
            items: items,
            onCheck: function (a) {
                if (a.checked) s.sel[a.ep] = 1;
                else delete s.sel[a.ep];
            },
            onSelect: function (a) {
                toContent();
                if (a.act === 'all') {
                    s.eps.forEach(function (x) { if (!all) s.sel[x.e] = 1; else delete s.sel[x.e]; });
                    return showSeason(ctx, s, 'all');
                }
                if (a.act === 'voice') {
                    return pickVoice(s.voices, voice, function (v) {
                        s.voice = lc(v) === lc(dl.voice) ? null : v;
                        s.eps = null;
                        seasonMenu(ctx, s);
                    }, function () { showSeason(ctx, s, 'voice'); });
                }
                builder(ctx);
            },
            onBack: function () { builder(ctx); }
        });
    }

    function startTv(ctx) {
        var dl = ctx.dl, picked = sortedSeasons(dl).filter(function (s) { return selCount(s) > 0; });
        if (!picked.length) { noty(L('epd_nothing_selected')); return builder(ctx); }
        ctx.cancelled = false;
        loading(true, function () { ctx.cancelled = true; });
        seq(picked, function (s) { return loadSeason(ctx, s); }).then(function () {
            loading(false);
            if (ctx.cancelled) return;
            var root = rootName(ctx), maxS = picked[picked.length - 1].n, sw = maxS >= 10 ? 2 : 1, items = [], nums = [];
            picked.forEach(function (s) {
                var eps = s.eps.filter(function (x) { return s.sel[x.e]; }).sort(function (a, b) { return a.e - b.e; });
                if (!eps.length) return;
                nums.push(s.n);
                var ew = eps[eps.length - 1].e >= 100 ? 3 : 2;
                var dir = root + '/' + safeName(L('epd_f_season', pad(s.n, sw)));
                eps.forEach(function (x) {
                    items.push({ s: s.n, e: x.e, label: se(s.n, x.e), path: dir + '/' + safeName(L('epd_f_episode', pad(x.e, ew))), src: x.raw });
                });
            });
            if (!items.length) { noty(L('epd_nothing_selected')); return builder(ctx); }
            var lab = seasonsLabel(nums), was = busy();
            enqueue(newJob({
                title: (ctx.meta.name || root) + ' · ' + lab,
                fileName: root + ' ' + lab + '.zip',
                d: ctx.plugin,
                quality: dl.quality,
                subs: subsOn(),
                items: items
            }));
            noty(was ? L('epd_queued') : L('epd_started'));
        }, function () { loading(false); noty(L('epd_err_network')); builder(ctx); });
    }

    function movieFromJo(jo, url) {
        var data = Array.isArray(jo.data) ? jo.data : [];
        return {
            items: data.filter(isPlayable).map(function (it) {
                return { label: trim(it.translate || it.voice_name || it.name || it.title || it.details), quality: trim(it.maxquality), raw: it };
            }),
            voices: voicesOf(jo).filter(function (v) { return !v.inline && v.url; }),
            url: url
        };
    }

    function movieSource(ctx, entry, link, voiceUrl) {
        var d = ctx.plugin;
        ctx.cancelled = false;
        loading(true, function () { ctx.cancelled = true; });
        var step = (link || voiceUrl)
            ? lpFetch(d, voiceUrl || link).then(function (r) { return { candidates: [], jo: r.jo && r.jo.type !== 'similar' ? r.jo : null, url: voiceUrl || link, rch: r.rch, accsdb: r.accsdb }; })
            : lpSearch(d, entry, ctx.sp, true);
        step.then(function (sr) {
            loading(false);
            if (ctx.cancelled) return;
            if (sr.candidates.length) {
                if (sr.candidates.length === 1) return movieSource(ctx, entry, sr.candidates[0].link, '');
                return pickCandidate(ctx, entry.name, sr.candidates, function (lnk) { movieSource(ctx, entry, lnk, ''); });
            }
            if (!sr.jo) {
                noty(sr.rch ? L('epd_source_unsupported', 'RCH') : sr.accsdb ? L('epd_err_access') : L('epd_nothing'));
                return ctx.backSources();
            }
            var pg = movieFromJo(sr.jo, sr.url);
            if (!pg.items.length && !pg.voices.length) { noty(L('epd_nothing')); return ctx.backSources(); }
            var items = [];
            if (pg.voices.length > 1) {
                pg.voices.forEach(function (v) { items.push({ title: (v.active ? '✔ ' : '🎙 ') + esc(v.name), vurl: v.active ? '' : pageUrl(d, v.url, sr.url) }); });
                if (pg.items.length) items.push({ title: L('epd_pick_variant'), separator: true });
            }
            pg.items.forEach(function (it, i) {
                items.push({ title: '⏬ ' + esc(it.label || (L('epd_movie') + ' ' + (i + 1))), subtitle: esc(it.quality), item: it, selected: i === 0 });
            });
            var again = function () { movieSource(ctx, entry, link, voiceUrl); };
            Lampa.Select.show({
                title: esc(ctx.meta.name) + ' · ' + esc(entry.name),
                items: items,
                onSelect: function (a) {
                    toContent();
                    if (a.vurl) return movieSource(ctx, entry, link, a.vurl);
                    if (a.item) return pickQualityMenu(targetQuality(), function (q) { startMovie(ctx, a.item, q); }, again);
                    again();
                },
                onBack: ctx.backSources
            });
        }, function () { loading(false); noty(L('epd_err_network')); });
    }

    function startMovie(ctx, it, quality) {
        var root = rootName(ctx), was = busy();
        enqueue(newJob({
            title: ctx.meta.name || root,
            fileName: root + '.zip',
            movie: true,
            d: ctx.plugin,
            quality: quality,
            subs: subsOn(),
            items: [{ s: 0, e: 0, label: L('epd_movie'), path: root, src: it.raw }]
        }));
        noty(was ? L('epd_queued') : L('epd_started'));
    }

    function showPluginsInfo() {
        loading(true);
        allPlugins().then(function (list) {
            loading(false);
            list = list.filter(function (d) { return d.kind === 'ok'; }).concat(list.filter(function (d) { return d.kind !== 'ok'; }));
            var items = list.map(function (d) {
                var ok = d.kind === 'ok';
                return {
                    title: (ok ? '✅ ' : '⛔ ') + esc(d.name),
                    subtitle: ok ? esc(d.label) + ' · ' + L('epd_plugin_ok') : esc(d.url) + ' · ' + L(d.kind === 'unknown' ? 'epd_plugin_unknown' : 'epd_plugin_bad'),
                    noenter: true
                };
            });
            if (!items.length) items.push({ title: L('epd_plugins_none'), noenter: true });
            Lampa.Select.show({
                title: L('epd_settings_plugins'),
                items: items,
                onSelect: function () {},
                onBack: function () { Lampa.Controller.toggle('settings_component'); }
            });
        });
    }

    function addSettings() {
        if (!Lampa.SettingsApi) return;
        var toSettings = function () { Lampa.Controller.toggle('settings_component'); };
        var qv = { lampa: L('epd_quality_lampa', (function () { try { return Lampa.Storage.field('video_quality_default') + 'p'; } catch (e) { return '1080p'; } })()) };
        QUALITIES.forEach(function (q) { qv['' + q] = q + 'p'; });

        Lampa.SettingsApi.addComponent({ component: COMP, name: META.name, icon: ICON });

        Lampa.SettingsApi.addParam({
            component: COMP,
            param: { name: 'epd_about', type: 'static' },
            field: { name: META.name + ' · v' + META.version, description: L('epd_settings_author') + ': ' + META.author },
            onRender: function (item) {
                try {
                    item.find('.settings-param__name').css({ 'font-weight': '600' });
                    item.find('.settings-param__descr').css({ 'opacity': '0.75' });
                } catch (e) {}
            }
        });

        Lampa.SettingsApi.addParam({
            component: COMP,
            param: { name: 'epd_lang', type: 'select', values: { auto: L('epd_settings_lang_auto'), uk: 'Українська', en: 'English', ru: 'Русский' }, 'default': 'auto' },
            field: { name: L('epd_settings_lang'), description: L('epd_settings_lang_desc') },
            onChange: function () {}
        });

        Lampa.SettingsApi.addParam({
            component: COMP,
            param: { name: 'epd_quality', type: 'select', values: qv, 'default': 'lampa' },
            field: { name: L('epd_settings_quality'), description: L('epd_settings_quality_desc') },
            onChange: function () {}
        });

        Lampa.SettingsApi.addParam({
            component: COMP,
            param: { name: 'epd_subs', type: 'trigger', 'default': true },
            field: { name: L('epd_settings_subs'), description: L('epd_settings_subs_desc') },
            onChange: function () {}
        });

        Lampa.SettingsApi.addParam({
            component: COMP,
            param: { name: 'epd_current_btn', type: 'button' },
            field: { name: L('epd_settings_current') },
            onChange: function () { openJobs(toSettings); }
        });

        Lampa.SettingsApi.addParam({
            component: COMP,
            param: { name: 'epd_clear_btn', type: 'button' },
            field: { name: L('epd_settings_clear'), description: L('epd_settings_clear_desc') },
            onRender: function (item) {
                storedSize().then(function (n) {
                    try { item.find('.settings-param__descr').text(L('epd_settings_clear_desc') + ': ' + fmtBytes(n)); } catch (e) {}
                });
            },
            onChange: function () {
                clearTemp().then(function () { noty(L('epd_cleared')); }, function () { noty(L('epd_err_storage')); });
            }
        });

        Lampa.SettingsApi.addParam({
            component: COMP,
            param: { name: 'epd_plugins_btn', type: 'button' },
            field: { name: L('epd_settings_plugins'), description: L('epd_settings_plugins_desc') },
            onChange: function () { showPluginsInfo(); }
        });
    }

    function supported() {
        return !!(window.fetch && window.indexedDB && window.Blob && window.URL && URL.createObjectURL && window.Promise && window.Uint8Array && window.DataView);
    }

    function platformOk() {
        var p = '';
        try { p = Lampa.Platform.get(); } catch (e) {}
        if (['tizen', 'webos', 'android', 'orsay', 'netcast', 'philips', 'apple_tv', 'apple'].indexOf(p) >= 0) return false;
        try { if (Lampa.Platform.tv()) return false; } catch (e) {}
        return true;
    }

    window.EpDownload = {
        version: META.version,
        engine: {
            crc32: crc32,
            crc32Combine: crc32Combine,
            parseM3u8: parseM3u8,
            createRemux: createRemux,
            zipParts: zipParts,
            parseSps: parseSps,
            splitNal: splitNal,
            pickQuality: pickQuality,
            safeName: safeName,
            Writer: Writer,
            idbGetMany: idbGetMany,
            newJob: newJob,
            downloadItem: downloadItem,
            prepare: prepare,
            progress: progress,
            seasonEpisodes: seasonEpisodes,
            showIndex: showIndex,
            resolvePlay: resolvePlay,
            lpSearch: lpSearch,
            movieFromJo: movieFromJo,
            finishJob: finishJob,
            jobs: function () { return JOBS; }
        }
    };

    function init() {
        if (!supported() || !platformOk()) return;
        try { Lampa.Lang.add(DICT); } catch (e) {}
        injectStyles();
        addSettings();
        bindFull();
        restore();
        window.addEventListener('beforeunload', function (e) {
            if (!busy()) return;
            e.preventDefault();
            e.returnValue = L('epd_unload');
            return e.returnValue;
        });
    }

    if (window.appready) init();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init(); });
})();