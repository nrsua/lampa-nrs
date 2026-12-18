(function () {
    'use strict'

    if (window.plugin_epskip_ready) return
    window.plugin_epskip_ready = true

    var VERSION = '0.1.0'
    var META = { name: 'epSkip', author: '@nrsua', logic: '@levende' }
    var COMPONENT = 'epskip'
    var ICON = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">'
        + '<path d="M3.5 6.5l6.5 5.5-6.5 5.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
        + '<path d="M11 6.5l6.5 5.5-6.5 5.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
        + '<path d="M20.5 6v12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'

    var API = {
        skipdb: 'https://api.skipdb.tv/api/segments',
        introdb: 'https://api.introdb.app/segments',
        theintrodb: 'https://api.theintrodb.org/v3/media',
        arm: 'https://arm.haglund.dev/api/v2/imdb',
        aniskip: 'https://api.aniskip.com/v2/skip-times',
        animeskip: 'https://api.anime-skip.com/graphql',
        kodik: 'https://kodik-api.com/get-player'
    }

    var KODIK_TOKEN = '447d179e875efe44217f20d1ee2146be'
    var ANIMESKIP_CLIENT = 'ZGfO0sMF3eCwLYf8yMSCJjlynwNGRXWE'
    var TMDB_KEY = '4ef0d7355d9ffb5151e987764708ce96'
    var PROXY = 'https://apx.lme.isroot.in/destination/'

    var TIMEOUT = 7000
    var STEP_GUARD = 25000
    var EARLY_WAIT = 1500
    var AGREE = 30
    var MIN_VOTES = 2
    var TRUNCATED = 0.25
    var OPEN_END = 99999
    var CUT_MATCH = 5
    var CUT_SHIFT = 18
    var ANIMESKIP_CUT = 60
    var TT_ABS = 100
    var TT_SKIPDB = 200
    var TT_ANIMESKIP = 240
    var TT_ANIME = 250
    var LEAD = 3
    var NOTICE = 5000
    var CREDITS_FRACTION = 0.75
    var END_TOLERANCE = 1.5
    var MAX_FRACTION = 1 / 3
    var SESSION_GAP = 5000
    var PROXY_LIMIT = 4
    var HOUR = 3600000
    var DAY = 24 * HOUR
    var NEG_TTL = 10 * 60000
    var RING = 75.4

    var OFFSETS = [-30, -20, -15, -10, -7, -5, -4, -3, -2, -1, -0.5, 0, 0.5, 1, 2, 3, 4, 5, 7, 10, 15, 20, 30]
    var MODES = ['brief', 'button', 'auto']
    var SESSION_MODES = ['brief', 'button', 'auto', 'off']
    var UNDO = ['all', 'manual', 'auto', 'off']
    var CATS = ['recap', 'intro', 'credits', 'preview']
    var FIELDS = [['intro', 'intro'], ['recap', 'recap'], ['outro', 'credits']]

    var KEY = {
        enabled: 'epskip_enabled',
        intro: 'epskip_intro',
        credits: 'epskip_credits',
        undo: 'epskip_undo',
        countdown: 'epskip_countdown'
    }

    var CACHE_KEY = 'epskip_cache'
    var CACHE_MAX = 250
    var CACHE_BYTES = 400000
    var ENTRY_BYTES = 60000

    var GLYPH = {
        skip: 'M9.5 8.5l8 5.5-8 5.5z M18.5 8.5h2v11h-2z',
        undo: 'M18.5 8.5l-8 5.5 8 5.5z M9.5 8.5h-2v11h2z',
        stay: 'M10.5 8l9 6-9 6z'
    }

    var STYLE = ''
        + '.epskip{position:absolute;right:1.5em;bottom:1.5em;padding:0.8em 1.2em;border-radius:2em;background-color:rgba(255,255,255,0.1);display:flex;align-items:center;transition:bottom 0.3s,opacity 0.2s}'
        + '.epskip.focus{background-color:#fff;color:#000}'
        + '.player--panel-visible .epskip{bottom:12em}'
        + '.epskip .player-skip__text{font-size:1.2em;white-space:nowrap}'
        + '.epskip svg{width:1.4em;height:1.4em;margin:0 0 0 1em;flex-shrink:0}'
        + '.epskip__ring{display:none}'
        + '.epskip--ring .epskip__ring{display:inline}'
        + '.epskip__track,.epskip__bar{fill:none;stroke-width:2.2}'
        + '.epskip__track{stroke:rgba(255,255,255,0.25)}'
        + '.epskip__bar{stroke:#fff;stroke-linecap:round;transition:stroke-dashoffset 0.3s linear}'
        + '.epskip.focus .epskip__track{stroke:rgba(0,0,0,0.2)}'
        + '.epskip.focus .epskip__bar{stroke:#000}'
        + '.epskip__glyph{fill:currentColor;transform-origin:14px 14px;transform:scale(1.45)}'
        + '.epskip--ring .epskip__glyph{transform:none}'
        + '.epskip-mark--weak{opacity:0.5}'

    Lampa.Lang.add({
        epskip_title: { uk: 'Пропуск заставок', ru: 'Пропуск заставок', en: 'Skip intros' },
        epskip_head: { uk: 'Пропуск заставок і титрів', ru: 'Пропуск заставок и титров', en: 'Skip intros and credits' },
        epskip_enabled: { uk: 'Шукати сегменти онлайн', ru: 'Искать сегменты онлайн', en: 'Find segments online' },
        epskip_enabled_descr: { uk: 'Заставки й титри шукаються в онлайн-базах за IMDb і TMDB', ru: 'Заставки и титры ищутся в онлайн-базах по IMDb и TMDB', en: 'Intros and credits are looked up in online databases by IMDb and TMDB' },
        epskip_intro: { uk: 'Заставка і повтор', ru: 'Заставка и повтор', en: 'Intro and recap' },
        epskip_credits: { uk: 'Фінальні титри', ru: 'Финальные титры', en: 'End credits' },
        epskip_mode_brief: { uk: 'Кнопка на 5 секунд', ru: 'Кнопка на 5 секунд', en: 'Skip button for 5 seconds' },
        epskip_mode_button: { uk: 'Кнопка на весь сегмент', ru: 'Кнопка на весь сегмент', en: 'Skip button for the whole segment' },
        epskip_mode_auto: { uk: 'Пропускати автоматично', ru: 'Пропускать автоматически', en: 'Skip automatically' },
        epskip_mode_off: { uk: 'Не пропускати', ru: 'Не пропускать', en: 'Never' },
        epskip_mode_settings: { uk: 'Як у налаштуваннях', ru: 'Как в настройках', en: 'As in settings' },
        epskip_undo: { uk: 'Пропонувати «Повернутися»', ru: 'Предлагать «Вернуться»', en: 'Offer "Go back"' },
        epskip_undo_all: { uk: 'Після кожного пропуску', ru: 'После каждого пропуска', en: 'After every skip' },
        epskip_undo_manual: { uk: 'Лише після мого пропуску', ru: 'Только после моего пропуска', en: 'Only after a skip I made' },
        epskip_undo_auto: { uk: 'Лише після автоматичного', ru: 'Только после автоматического', en: 'Only after an automatic skip' },
        epskip_undo_off: { uk: 'Ніколи', ru: 'Никогда', en: 'Never' },
        epskip_countdown: { uk: 'Показувати відлік', ru: 'Показывать отсчёт', en: 'Show the time left' },
        epskip_countdown_descr: { uk: 'Кільце навколо значка на кнопці пропуску', ru: 'Кольцо вокруг значка на кнопке пропуска', en: 'A ring around the glyph on the skip button' },
        epskip_author: { uk: 'Автор плагіну', ru: 'Автор плагина', en: 'Plugin author' },
        epskip_logic: { uk: 'Автор логіки', ru: 'Автор логики', en: 'Logic author' },
        epskip_skip_intro: { uk: 'Пропустити заставку', ru: 'Пропустить заставку', en: 'Skip intro' },
        epskip_skip_recap: { uk: 'Пропустити повтор', ru: 'Пропустить повтор', en: 'Skip recap' },
        epskip_skip_credits: { uk: 'Пропустити титри', ru: 'Пропустить титры', en: 'Skip credits' },
        epskip_skip_preview: { uk: 'Пропустити анонс', ru: 'Пропустить анонс', en: 'Skip preview' },
        epskip_next: { uk: 'Наступна серія', ru: 'Следующая серия', en: 'Next episode' },
        epskip_back: { uk: 'Повернутися', ru: 'Вернуться', en: 'Go back' },
        epskip_stay: { uk: 'Не пропускати', ru: 'Не пропускать', en: 'Don\'t skip' },
        epskip_skipped: { uk: 'Пропущено', ru: 'Пропущено', en: 'Skipped' },
        epskip_cat_intro: { uk: 'Заставка', ru: 'Заставка', en: 'Intro' },
        epskip_cat_recap: { uk: 'Повтор', ru: 'Повтор', en: 'Recap' },
        epskip_cat_credits: { uk: 'Титри', ru: 'Титры', en: 'Credits' },
        epskip_cat_preview: { uk: 'Анонс', ru: 'Анонс', en: 'Preview' },
        epskip_session: { uk: 'Цей перегляд', ru: 'Этот просмотр', en: 'This session' },
        epskip_session_mode: { uk: 'Як пропускати', ru: 'Как пропускать', en: 'How to skip' },
        epskip_offset: { uk: 'Зсув міток', ru: 'Сдвиг меток', en: 'Skip offset' },
        epskip_reset: { uk: 'Скинути для цього перегляду', ru: 'Сбросить для этого просмотра', en: 'Reset for this session' },
        epskip_found: { uk: 'Знайдено', ru: 'Найдено', en: 'Found' },
        epskip_searching: { uk: 'Шукаю сегменти...', ru: 'Ищу сегменты...', en: 'Looking for segments...' },
        epskip_none: { uk: 'Нічого не знайдено', ru: 'Ничего не найдено', en: 'Nothing found' },
        epskip_noid: { uk: 'Немає IMDb чи TMDB id для пошуку', ru: 'Нет IMDb или TMDB id для поиска', en: 'No IMDb or TMDB id to search by' },
        epskip_noepisode: { uk: 'Невідомо, яка це серія', ru: 'Неизвестно, какая это серия', en: 'Unknown episode' },
        epskip_native: { uk: 'Сегменти прийшли з відео, працює пропуск Lampa', ru: 'Сегменты пришли с видео, работает пропуск Lampa', en: 'Segments came with the video, Lampa skips them' },
        epskip_disabled: { uk: 'Пошук вимкнено', ru: 'Поиск выключен', en: 'Search is off' },
        epskip_confirmed: { uk: 'Підтверджено', ru: 'Подтверждено', en: 'Confirmed' },
        epskip_source: { uk: 'Джерело', ru: 'Источник', en: 'Source' },
        epskip_retry: { uk: 'Шукати ще раз', ru: 'Искать ещё раз', en: 'Search again' },
        epskip_settings: { uk: 'Налаштування', ru: 'Настройки', en: 'Settings' },
        epskip_on: { uk: 'Увімкнено', ru: 'Включено', en: 'On' },
        epskip_off: { uk: 'Вимкнено', ru: 'Выключено', en: 'Off' },
        epskip_sec: { uk: 'с', ru: 'с', en: 's' }
    })

    function t(name) {
        return Lampa.Lang.translate(name)
    }

    function read(name, def) {
        var v = null

        try { v = window.localStorage.getItem(name) } catch (e) {}

        return v === null || v === undefined || v === '' ? def : String(v)
    }

    function flag(name, def) {
        return read(name, def ? 'true' : 'false') === 'true'
    }

    function choice(name, list, def) {
        var v = read(name, def)

        return list.indexOf(v) >= 0 ? v : def
    }

    function write(name, value) {
        Lampa.Storage.set(name, String(value))
    }

    function toInt(v) {
        var x = parseInt(v, 10)

        return isNaN(x) ? 0 : x
    }

    function num(v) {
        return v === null || v === undefined || v === '' ? NaN : Number(v)
    }

    function now() {
        return Date.now()
    }

    function later(fn, value) {
        setTimeout(function () { fn(value) }, 0)
    }

    function safe(fn) {
        return function () {
            try {
                return fn.apply(this, arguments)
            }
            catch (e) {
                console.log('epSkip', 'error', e && e.message)
            }
        }
    }

    function isAndroid() {
        try {
            return Boolean(Lampa.Platform && Lampa.Platform.is && Lampa.Platform.is('android'))
        }
        catch (e) {
            return false
        }
    }

    function clock(sec) {
        sec = Math.max(0, Math.round(sec))

        var h = Math.floor(sec / 3600)
        var m = Math.floor(sec % 3600 / 60)
        var s = sec % 60

        return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s
    }

    function clockSec(text) {
        text = String(text || '').trim()

        if (text.indexOf(':') < 0) return NaN

        var parts = text.split(':')
        var sec = 0

        for (var i = 0; i < parts.length; i++) {
            if (!/^\d+$/.test(parts[i])) return NaN

            sec = sec * 60 + parseInt(parts[i], 10)
        }

        return sec
    }

    function all(tasks, done) {
        var out = new Array(tasks.length)
        var left = tasks.length

        if (!left) return later(done, out)

        tasks.forEach(function (task, i) {
            var called = false

            task(function (value) {
                if (called) return

                called = true
                out[i] = value

                if (--left === 0) done(out)
            })
        })
    }

    var store = (function () {
        var data = null
        var timer = null

        function load() {
            if (data) return data

            try { data = JSON.parse(window.localStorage.getItem(CACHE_KEY) || '{}') } catch (e) { data = null }

            if (!data || typeof data !== 'object' || Array.isArray(data)) data = {}

            return data
        }

        function flush() {
            timer = null

            var d = load()
            var time = now()

            Object.keys(d).forEach(function (k) {
                if (!Array.isArray(d[k]) || d[k][0] < time) delete d[k]
            })

            var keys = Object.keys(d).sort(function (a, b) { return d[a][0] - d[b][0] })

            while (keys.length > CACHE_MAX) delete d[keys.shift()]

            var text = JSON.stringify(d)

            while (text.length > CACHE_BYTES && keys.length) {
                keys.splice(0, Math.max(1, Math.ceil(keys.length / 4))).forEach(function (k) { delete d[k] })

                text = JSON.stringify(d)
            }

            try {
                window.localStorage.setItem(CACHE_KEY, text)
            }
            catch (e) {
                data = {}

                try { window.localStorage.removeItem(CACHE_KEY) } catch (er) {}
            }
        }

        function schedule() {
            if (!timer) timer = setTimeout(flush, 1500)
        }

        return {
            get: function (key) {
                var d = load()
                var e = d[key]

                if (!Array.isArray(e)) return undefined

                if (e[0] < now()) {
                    delete d[key]

                    return undefined
                }

                return e[1]
            },
            set: function (key, value, ttl) {
                var text

                try { text = JSON.stringify(value) } catch (e) { return }

                if (text === undefined || text.length > ENTRY_BYTES) return

                load()[key] = [now() + ttl, value]

                schedule()
            },
            del: function (prefix) {
                var d = load()

                Object.keys(d).forEach(function (k) {
                    if (k.indexOf(prefix) === 0) delete d[k]
                })

                schedule()
            }
        }
    })()

    var mem = {}
    var memCount = 0

    function memGet(key) {
        var e = mem[key]

        if (!e) return undefined

        if (e.exp < now()) {
            delete mem[key]

            return undefined
        }

        return e.value
    }

    function memSet(key, value, ttl) {
        if (memCount > 400) {
            mem = {}
            memCount = 0
        }

        if (!mem[key]) memCount++

        mem[key] = { exp: now() + ttl, value: value }
    }

    var inflight = {}
    var proxyFails = 0

    function proxyTarget(url) {
        if (proxyFails >= PROXY_LIMIT) return ''

        return PROXY + url
    }

    function xhr(url, o, done) {
        var finished = false
        var x

        function end(status, text) {
            if (finished) return

            finished = true

            done(status, text || '')
        }

        try {
            x = new XMLHttpRequest()
            x.open(o.post ? 'POST' : 'GET', url, true)
            x.timeout = TIMEOUT

            if (o.headers) {
                Object.keys(o.headers).forEach(function (h) { x.setRequestHeader(h, o.headers[h]) })
            }

            x.onload = function () { end(x.status, x.responseText) }
            x.onerror = function () { end(0) }
            x.ontimeout = function () { end(0) }
            x.onabort = function () { end(0) }

            x.send(o.post || null)
        }
        catch (e) {
            return end(0)
        }

        setTimeout(function () {
            if (finished) return

            try { x.abort() } catch (e) {}

            end(0)
        }, TIMEOUT + 1500)
    }

    function viaProxy(url, o, done) {
        var target = proxyTarget(url)

        if (!target) return done(0, '')

        xhr(target, o, function (status, text) {
            if (status === 0 || status === 502 || status === 503 || status === 504) proxyFails++
            else proxyFails = 0

            done(status, text)
        })
    }

    function nativeGet(url, done) {
        try {
            var net = new Lampa.Reguest()

            if (net.timeout) net.timeout(TIMEOUT)

            net.native(url, function (data) {
                done(200, typeof data === 'string' ? data : JSON.stringify(data))
            }, function (err) {
                done(err && err.status ? err.status : 0, '')
            }, false, { dataType: 'text' })
        }
        catch (e) {
            done(0, '')
        }
    }

    function transport(url, o, done) {
        if (o.blocked) {
            if (isAndroid()) {
                return nativeGet(url, function (status, text) {
                    if (status) return done(status, text)

                    viaProxy(url, o, done)
                })
            }

            return viaProxy(url, o, done)
        }

        xhr(url, o, function (status, text) {
            if (status === 0 && !o.post) return viaProxy(url, o, done)

            done(status, text)
        })
    }

    function request(url, o, cb) {
        o = o || {}

        var key = url + (o.post ? '#' + o.post : '')
        var hit = o.nomem ? undefined : memGet(key)

        if (hit !== undefined) return later(cb, hit)

        if (o.ttl) {
            hit = store.get('r|' + key)

            if (hit !== undefined) {
                memSet(key, hit, HOUR)

                return later(cb, hit)
            }
        }

        if (inflight[key]) return inflight[key].push(cb)

        inflight[key] = [cb]

        var retries = o.retry || 0

        function go() {
            transport(url, o, function (status, text) {
                if (status >= 500 && retries-- > 0) return setTimeout(go, 700)

                var ok = status >= 200 && status < 300
                var answered = ok || status === 404
                var value = null

                if (ok) {
                    if (o.text) value = text
                    else {
                        try {
                            value = JSON.parse(text)
                        }
                        catch (e) {
                            value = null
                            answered = false
                        }
                    }
                }

                if (answered) {
                    if (!o.nomem) memSet(key, value, HOUR)
                    if (o.ttl) store.set('r|' + key, value, o.ttl)
                }

                var list = inflight[key] || []

                delete inflight[key]

                list.forEach(function (fn) {
                    try { fn(value) } catch (e) { console.log('epSkip', 'callback error', e && e.message) }
                })
            })
        }

        go()
    }

    function tmdbUrl(path) {
        var key = Lampa.TMDB && Lampa.TMDB.key ? Lampa.TMDB.key() : TMDB_KEY
        var full = path + (path.indexOf('?') >= 0 ? '&' : '?') + 'api_key=' + key

        if (Lampa.TMDB && Lampa.TMDB.api) return Lampa.TMDB.api(full)

        return 'https://api.themoviedb.org/3/' + full
    }

    function resolveImdb(ctx, cb) {
        if (ctx.imdb || !ctx.tmdb) return later(cb, ctx.imdb)

        var key = 'imdb|' + (ctx.movie ? 'movie' : 'tv') + '|' + ctx.tmdb
        var hit = store.get(key)

        if (hit !== undefined) return later(cb, hit || '')

        request(tmdbUrl((ctx.movie ? 'movie/' : 'tv/') + ctx.tmdb + '/external_ids'), {}, function (json) {
            var id = json && typeof json.imdb_id === 'string' && /^tt\d+$/.test(json.imdb_id) ? json.imdb_id : ''

            if (json) store.set(key, id, 30 * DAY)

            cb(id)
        })
    }

    function tmdbSeasons(id, cb) {
        id = toInt(id)

        if (id <= 0) return later(cb, null)

        var key = 'seasons|' + id
        var hit = store.get(key)

        if (hit !== undefined) return later(cb, hit)

        request(tmdbUrl('tv/' + id), {}, function (json) {
            var list = json && Array.isArray(json.seasons) ? json.seasons.map(function (s) {
                return [toInt(s && s.season_number), toInt(s && s.episode_count)]
            }) : null

            if (list) store.set(key, list, DAY)

            cb(list)
        })
    }

    function onlySeasonHolds(list, episode) {
        if (!list || episode < 1) return false

        var regular = 0
        var count = 0

        list.forEach(function (s) {
            if (s[0] >= 1) {
                regular++
                count = s[1]
            }
        })

        return regular === 1 && episode <= count
    }

    function absoluteEpisode(list, season, episode) {
        if (!list) return -1

        var before = 0
        var counted = 0

        list.forEach(function (s) {
            if (s[0] >= 1 && s[0] < season) {
                before += s[1]
                counted++
            }
        })

        return counted === season - 1 ? before + episode : -1
    }

    function armId(ctx, field, cb) {
        request(API.arm + '?id=' + encodeURIComponent(ctx.imdb), { ttl: DAY }, function (entries) {
            if (!Array.isArray(entries)) return cb(null)

            var season = ctx.movie ? -1 : ctx.season
            var episode = ctx.movie ? 1 : ctx.episode
            var unseasoned = null
            var seasonOne = null
            var anySeasoned = false

            for (var i = 0; i < entries.length; i++) {
                var e = entries[i]

                if (!e || e[field] === null || e[field] === undefined) continue

                if (season < 1) {
                    if (e.media === 'MOVIE') return cb({ id: e[field], ep: episode })

                    continue
                }

                var es = -1

                if (e['themoviedb-season'] !== null && e['themoviedb-season'] !== undefined) es = toInt(e['themoviedb-season'])
                else if (e['thetvdb-season'] !== null && e['thetvdb-season'] !== undefined) es = toInt(e['thetvdb-season'])
                else if (!unseasoned && e.media !== 'MOVIE') unseasoned = e

                if (es >= 0) anySeasoned = true

                if (es === season) return cb({ id: e[field], ep: episode })

                if (es === 1 && !seasonOne && e.media !== 'MOVIE') seasonOne = e
            }

            function rest() {
                if (!unseasoned || anySeasoned) return cb(null)

                if (season === 1) return cb({ id: unseasoned[field], ep: episode })

                tmdbSeasons(unseasoned.themoviedb, function (list) {
                    var abs = absoluteEpisode(list, season, episode)

                    cb(abs < 1 ? null : { id: unseasoned[field], ep: abs })
                })
            }

            if (season > 1 && seasonOne) {
                return tmdbSeasons(seasonOne.themoviedb, function (list) {
                    if (onlySeasonHolds(list, episode)) return cb({ id: seasonOne[field], ep: episode })

                    rest()
                })
            }

            rest()
        })
    }

    function addSeg(out, start, end, cat, tt) {
        if (!cat) return

        if (isNaN(start) && !isNaN(end) && cat !== 'credits') start = 0

        if (start < 1) start = 1

        if (isNaN(start) || isNaN(end) || end <= start) return

        out.push({ start: start, end: end, cat: cat, tt: tt })
    }

    function srcSkipDb(ctx, dur, done) {
        if (!(dur > 0)) return done(null)

        var url = API.skipdb + '?imdb_id=' + ctx.imdb
            + (ctx.movie ? '' : '&season=' + ctx.season + '&episode=' + ctx.episode)
            + '&duration=' + Math.floor(dur)

        request(url, {}, function (json) {
            var s = json && json.segments

            if (!s) return done(null)

            var out = []
            var sum = 0
            var count = 0

            FIELDS.forEach(function (pair) {
                var o = s[pair[0]]

                if (!o) return

                addSeg(out, num(o.start_ms) / 1000, num(o.end_ms) / 1000, pair[1], TT_SKIPDB)

                sum += isNaN(num(o.confidence)) ? 0.5 : num(o.confidence)
                count++
            })

            done({ segs: out, signal: count ? sum / count : 0.5 })
        })
    }

    function srcIntroDb(ctx, dur, done) {
        var url = API.introdb + '?imdb_id=' + ctx.imdb
            + (ctx.movie ? '&is_movie=true' : '&season=' + ctx.season + '&episode=' + ctx.episode)

        request(url, { blocked: true }, function (json) {
            if (!json || typeof json !== 'object') return done(null)

            var out = []
            var best = 0

            FIELDS.forEach(function (pair) {
                var o = json[pair[0]]

                if (!o || typeof o !== 'object') return

                var start = num(o.start_sec)
                var end = num(o.end_sec)

                if (isNaN(start)) start = num(o.start_ms) / 1000
                if (isNaN(end)) end = num(o.end_ms) / 1000

                addSeg(out, start, end, pair[1], TT_ABS)

                var confidence = isNaN(num(o.confidence)) ? 0.5 : num(o.confidence)
                var subs = isNaN(num(o.submission_count)) ? 1 : num(o.submission_count)

                best = Math.max(best, confidence * Math.min(1, subs / 3))
            })

            done({ segs: out, signal: best })
        })
    }

    function msArray(out, list, cat) {
        if (!Array.isArray(list)) return

        list.forEach(function (o) {
            if (!o) return

            var endMs = num(o.end_ms)
            var open = isNaN(endMs)

            if (open && cat !== 'credits') return

            addSeg(out, num(o.start_ms) / 1000, open ? OPEN_END : endMs / 1000, cat, TT_ABS)
        })
    }

    function srcTheIntroDb(ctx, dur, done) {
        if (!ctx.tmdb) return done(null)

        var url = API.theintrodb + '?tmdb_id=' + ctx.tmdb
            + (ctx.movie ? '' : '&season=' + ctx.season + '&episode=' + ctx.episode)

        request(url, {}, function (json) {
            if (!json || typeof json !== 'object') return done(null)

            var out = []

            msArray(out, json.intro, 'intro')
            msArray(out, json.recap, 'recap')
            msArray(out, json.credits, 'credits')

            done({ segs: out, signal: 0.8 })
        })
    }

    function aniskipCat(type) {
        type = String(type || '').toLowerCase()

        if (type.indexOf('recap') >= 0) return 'recap'
        if (type.indexOf('op') >= 0) return 'intro'
        if (type.indexOf('ed') >= 0) return 'credits'

        return ''
    }

    function cutDelta(r, dur) {
        var length = num(r.episodeLength)

        if (isNaN(length)) length = 0

        return dur > 0 ? Math.abs(length - dur) : 0
    }

    function collectCuts(best, results, dur) {
        if (!Array.isArray(results)) return

        results.forEach(function (r) {
            if (!r || !r.interval) return

            var cat = aniskipCat(r.skipType)

            if (!cat) return

            if (!best[cat] || cutDelta(r, dur) < cutDelta(best[cat], dur)) best[cat] = r
        })
    }

    function aniskipTimes(mal, episode, length, cb) {
        var len = Math.round(Math.max(0, length) * 1000) / 1000
        var url = API.aniskip + '/' + encodeURIComponent(mal) + '/' + episode + '?types=op&types=ed&types=recap&episodeLength=' + len

        request(url, { ttl: DAY }, function (json) {
            cb(json && Array.isArray(json.results) ? json.results : null)
        })
    }

    function srcAniskip(ctx, dur, done) {
        if (!ctx.imdb) return done(null)

        armId(ctx, 'myanimelist', function (arm) {
            if (!arm) return done(null)

            var probes = dur > 0 ? [dur, dur - CUT_SHIFT, 0] : [0]

            all(probes.map(function (length) {
                return function (next) { aniskipTimes(arm.id, arm.ep, length, next) }
            }), function (replies) {
                var best = {}
                var any = replies[replies.length - 1]

                if (dur > 0) {
                    collectCuts(best, replies[0], dur)
                    collectCuts(best, replies[1], dur)
                }

                if (!Object.keys(best).length) collectCuts(best, any, dur)

                var out = []
                var ours = false

                Object.keys(best).forEach(function (cat) {
                    var r = best[cat]
                    var end = num(r.interval.endTime)

                    if (dur > 0 && end > dur + CUT_MATCH) return

                    var match = cutDelta(r, dur) <= CUT_MATCH

                    if (match) ours = true

                    addSeg(out, num(r.interval.startTime), end, cat, match ? TT_ANIME : TT_ABS)
                })

                done({ segs: out, signal: ours ? 0.9 : 0.45 })
            })
        })
    }

    function animeSkipCat(mark) {
        var name = String(mark && mark.type && mark.type.name || '').toLowerCase()

        if (name.indexOf('intro') >= 0) return 'intro'
        if (name.indexOf('recap') >= 0) return 'recap'
        if (name.indexOf('credits') >= 0) return 'credits'
        if (name.indexOf('preview') >= 0) return 'preview'

        return ''
    }

    function animeSkipQuery(query, field, ttl, cb) {
        request(API.animeskip, {
            post: JSON.stringify({ query: '{ ' + query + ' }' }),
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Client-ID': ANIMESKIP_CLIENT
            },
            ttl: ttl
        }, function (json) {
            cb(json && json.data && Array.isArray(json.data[field]) ? json.data[field] : null)
        })
    }

    function animeSkipIs(ep, number) {
        return Boolean(ep) && (String(ep.number) === number || String(ep.name) === number)
    }

    function hasEpisode(shows, number) {
        return Array.isArray(shows) && shows.some(function (show) {
            return show && Array.isArray(show.episodes) && show.episodes.some(function (ep) { return animeSkipIs(ep, number) })
        })
    }

    function animeSkipDelta(ep, dur) {
        var base = num(ep.baseDuration)

        return dur > 0 ? Math.abs((isNaN(base) ? 0 : base) - dur) : 0
    }

    function animeSkipShows(anilist, number, cb) {
        var key = 'as|' + anilist
        var saved = memGet(key)

        if (saved === undefined) saved = store.get(key)

        if (hasEpisode(saved, number)) return later(cb, saved)

        animeSkipQuery('findShowsByExternalId(service: ANILIST, serviceId: "' + anilist + '") { episodes { id number name baseDuration } }', 'findShowsByExternalId', 0, function (shows) {
            if (shows) {
                memSet(key, shows, DAY)
                store.set(key, shows, 30 * DAY)
            }

            cb(shows)
        })
    }

    function animeSkipSegments(ep, marks, shift, delta, dur) {
        var list = marks.filter(Boolean).slice().sort(function (a, b) {
            return (num(a.at) || 0) - (num(b.at) || 0)
        })

        var base = num(ep.baseDuration)
        var fileEnd = isNaN(base) ? dur : base + shift
        var trust = dur > 0 && delta <= CUT_MATCH ? TT_ANIMESKIP : TT_ABS
        var out = []
        var prev = ''
        var prevStart = 0

        for (var i = 0; i <= list.length; i++) {
            var last = i === list.length
            var cat = last ? '' : animeSkipCat(list[i])

            if (!last && cat === prev) continue

            var at = last ? fileEnd : (num(list[i].at) || 0) + shift

            if (prev && !(last && prev !== 'credits' && prev !== 'preview')) addSeg(out, prevStart, at, prev, trust)

            prev = cat
            prevStart = at
        }

        return { segs: out, signal: delta <= CUT_MATCH ? 0.8 : 0.4 }
    }

    function srcAnimeSkip(ctx, dur, done) {
        if (!ctx.imdb) return done(null)

        armId(ctx, 'anilist', function (arm) {
            if (!arm) return done(null)

            var anilist = String(arm.id).replace(/\D/g, '')
            var number = String(arm.ep)

            if (!anilist) return done(null)

            animeSkipShows(anilist, number, function (shows) {
                if (!Array.isArray(shows)) return done(null)

                var candidates = []

                shows.forEach(function (show) {
                    var eps = show && Array.isArray(show.episodes) ? show.episodes : []

                    eps.forEach(function (ep) {
                        var base = num(ep && ep.baseDuration)

                        if (animeSkipIs(ep, number) && (animeSkipDelta(ep, dur) <= ANIMESKIP_CUT || (isNaN(base) ? 0 : base) < dur)) candidates.push(ep)
                    })
                })

                candidates.sort(function (a, b) { return animeSkipDelta(a, dur) - animeSkipDelta(b, dur) })

                function attempt(i) {
                    if (i >= Math.min(2, candidates.length)) return done(null)

                    var ep = candidates[i]
                    var id = String(ep.id || '').replace(/[^A-Za-z0-9-]/g, '')

                    if (!id) return attempt(i + 1)

                    animeSkipQuery('findTimestampsByEpisodeId(episodeId: "' + id + '") { at type { name } }', 'findTimestampsByEpisodeId', DAY, function (marks) {
                        if (!marks || !marks.length) return attempt(i + 1)

                        var first = 0

                        marks.forEach(function (m) {
                            if (m) first = Math.min(first, num(m.at) || 0)
                        })

                        var base = num(ep.baseDuration)
                        var stated = animeSkipDelta(ep, dur)
                        var moved = dur > 0 ? Math.abs((isNaN(base) ? 0 : base) - first - dur) : stated
                        var move = stated > ANIMESKIP_CUT && moved <= CUT_MATCH
                        var delta = move ? moved : stated

                        if (delta > ANIMESKIP_CUT) return attempt(i + 1)

                        done(animeSkipSegments(ep, marks, move ? -first : 0, delta, dur))
                    })
                }

                attempt(0)
            })
        })
    }

    function kodikSegments(ranges, dur) {
        var out = []

        String(ranges || '').split(',').forEach(function (range) {
            var dash = range.indexOf('-')

            if (dash < 0) return

            var start = clockSec(range.slice(0, dash))
            var end = clockSec(range.slice(dash + 1))

            if (isNaN(start) || isNaN(end) || end > dur + CUT_MATCH) return

            addSeg(out, start, end, start < dur / 2 ? 'intro' : 'credits', TT_ABS)
        })

        return { segs: out, signal: 0.4 }
    }

    function srcKodik(ctx, dur, done) {
        if (!(dur > 0) || !ctx.imdb) return done(null)

        armId(ctx, 'myanimelist', function (arm) {
            if (!arm) return done(null)

            var film = ctx.movie
            var key = 'kodik|' + arm.id + (film ? '' : '|' + arm.ep)
            var saved = store.get(key)

            if (typeof saved === 'string') return done(kodikSegments(saved, dur))

            var api = API.kodik + '?token=' + KODIK_TOKEN + '&shikimoriID=' + encodeURIComponent(arm.id) + (film ? '' : '&episode=' + arm.ep)

            request(api, {}, function (found) {
                var link = found && found.found && typeof found.link === 'string' ? found.link : ''

                if (!link) return done(null)

                var page = (link.indexOf('//') === 0 ? 'https:' : '') + link

                if (!film) page += (page.indexOf('?') >= 0 ? '&' : '?') + 'season=1&episode=' + arm.ep

                request(page, { blocked: true, text: true, nomem: true, retry: 1 }, function (html) {
                    if (typeof html !== 'string') return done(null)

                    var match = html.match(/parseSkipButton\("([^"]*)"/)
                    var ranges = match ? match[1] : ''

                    store.set(key, ranges, DAY)

                    done(kodikSegments(ranges, dur))
                })
            })
        })
    }

    function stepsFor(ctx, dur) {
        var full = dur > 0
        var steps = []

        function add(name, run) {
            steps.push({ name: name, run: run })
        }

        if (ctx.movie) {
            if (ctx.imdb && full) add('SkipDB', srcSkipDb)
            if (ctx.tmdb) add('TheIntroDB', srcTheIntroDb)
            if (ctx.imdb) add('IntroDB', srcIntroDb)
            if (ctx.imdb) add('AniSkip', srcAniskip)

            if (ctx.imdb && full) {
                add('Anime Skip', srcAnimeSkip)
                add('Kodik', srcKodik)
            }
        }
        else {
            if (ctx.imdb) {
                add('AniSkip', srcAniskip)
                add('Anime Skip', srcAnimeSkip)
            }

            if (ctx.imdb && full) {
                add('Kodik', srcKodik)
                add('SkipDB', srcSkipDb)
            }

            if (ctx.imdb) add('IntroDB', srcIntroDb)
            if (ctx.tmdb) add('TheIntroDB', srcTheIntroDb)
        }

        return steps
    }

    function bestCluster(votes) {
        if (!votes.length) return null

        votes.sort(function (a, b) { return a.seg.start - b.seg.start })

        var reps = []
        var counts = []
        var i = 0

        while (i < votes.length) {
            var anchor = votes[i].seg.start
            var cluster = []
            var j = i

            while (j < votes.length && votes[j].seg.start - anchor <= AGREE) {
                cluster.push(votes[j])
                j++
            }

            i = j

            var longest = 0

            cluster.forEach(function (v) {
                if (v.seg.end < OPEN_END) longest = Math.max(longest, v.seg.end - v.seg.start)
            })

            var rep = null
            var sources = {}
            var fulls = {}

            cluster.forEach(function (v) {
                sources[v.src] = true

                if (v.seg.end - v.seg.start < longest * TRUNCATED) return

                fulls[v.src] = true

                if (!rep || v.seg.tt > rep.seg.tt || (v.seg.tt === rep.seg.tt && v.signal > rep.signal)) rep = v
            })

            if (!rep) continue

            reps.push(rep)
            counts.push({ names: Object.keys(sources), full: Object.keys(fulls).length })
        }

        if (!reps.length) return null

        var w = 0

        for (var k = 1; k < reps.length; k++) {
            var c = reps[k]
            var b = reps[w]
            var ck = counts[k].names.length
            var cw = counts[w].names.length

            if (ck > cw || (ck === cw && c.seg.tt > b.seg.tt) || (ck === cw && c.seg.tt === b.seg.tt && c.signal > b.signal)) w = k
        }

        var trust = reps[w].seg.tt
        var best = -1

        for (k = 0; k < reps.length; k++) {
            if (reps[k].seg.tt !== trust) continue

            if (best < 0) {
                best = k

                continue
            }

            var fk = counts[k].full
            var fb = counts[best].full
            var nk = counts[k].names.length
            var nb = counts[best].names.length

            if (fk > fb || (fk === fb && nk > nb) || (fk === fb && nk === nb && reps[k].signal > reps[best].signal)) best = k
        }

        var pick = reps[best]

        return {
            start: pick.seg.start,
            end: pick.seg.end,
            cat: pick.seg.cat,
            tt: pick.seg.tt,
            sources: counts[best].names,
            confirmed: counts[best].names.length >= MIN_VOTES,
            by: pick.src
        }
    }

    function vote(results) {
        var byCat = {}

        Object.keys(results).forEach(function (name) {
            var r = results[name]

            if (!r || !Array.isArray(r.segs)) return

            r.segs.forEach(function (seg) {
                if (!byCat[seg.cat]) byCat[seg.cat] = []

                byCat[seg.cat].push({ seg: seg, signal: r.signal || 0, src: name })
            })
        })

        var out = []

        CATS.forEach(function (cat) {
            if (!byCat[cat]) return

            var best = bestCluster(byCat[cat])

            if (best) out.push(best)
        })

        out.sort(function (a, b) { return a.start - b.start })

        return out
    }

    var tokenSeq = 0
    var session = { key: '', mode: null, offset: 0, closedAt: 0 }
    var item = freshItem()

    function freshItem() {
        return {
            token: 0,
            data: null,
            ctx: null,
            status: 'idle',
            ready: false,
            fullStarted: false,
            fromCache: false,
            running: 0,
            earlyTimer: null,
            duration: 0,
            pos: 0,
            results: {},
            voted: [],
            segs: [],
            skippedCats: {},
            undoFrom: null,
            undoTo: null,
            undoneUntil: null,
            undoHideAt: 0,
            headsEnd: null,
            briefFlashedEnd: null,
            flashEnd: 0
        }
    }

    function resetItem() {
        if (item.earlyTimer) clearTimeout(item.earlyTimer)

        item = freshItem()
        item.token = ++tokenSeq
    }

    function cardOf(data) {
        var card = data && data.card

        if (!card) {
            var act = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null

            card = act ? (act.movie || act.card) : null
        }

        return card && typeof card === 'object' ? card : null
    }

    function isTv(card, data) {
        if (toInt(data.season) > 0) return true
        if (card.media_type === 'tv' || card.method === 'tv') return true
        if (card.media_type === 'movie' || card.method === 'movie') return false

        return Boolean(card.original_name || card.first_air_date || card.number_of_seasons)
    }

    function episodeOf(data, card) {
        var season = toInt(data.season)
        var episode = toInt(data.episode)

        if (!episode) {
            var text = String(data.title || '')
            var m = text.match(/s(\d{1,2})\s*e(\d{1,4})/i)

            if (m) {
                season = season || toInt(m[1])
                episode = toInt(m[2])
            }
            else {
                m = text.match(/(\d{1,4})\s*(?:серія|серия|episode|эпизод|епізод)/i) || text.match(/(?:серія|серия|episode|эпизод|епізод|ep\.?)\s*(\d{1,4})/i)

                if (m) episode = toInt(m[1])
            }
        }

        if (episode && !season && toInt(card.number_of_seasons) === 1) season = 1

        return { season: season, episode: episode }
    }

    function buildContext(data) {
        if (!data || data.iptv || data.tv) return { status: 'idle' }

        var url = String(data.url || '')

        if (url.indexOf('youtube.com') >= 0 || url.indexOf('youtu.be') >= 0) return { status: 'idle' }

        var card = cardOf(data)

        if (!card) return { status: 'noid' }

        var tv = isTv(card, data)
        var source = String(card.source || 'tmdb')
        var tmdb = source === 'tmdb' || source === 'cub' ? toInt(card.id) : 0
        var imdb = typeof card.imdb_id === 'string' && /^tt\d+$/.test(card.imdb_id) ? card.imdb_id : ''
        var ctx = { movie: !tv, tmdb: tmdb > 0 ? tmdb : 0, imdb: imdb, season: 0, episode: 0, title: card.title || card.name || '' }

        if (!ctx.tmdb && !ctx.imdb) return { status: 'noid', ctx: ctx }

        if (tv) {
            var se = episodeOf(data, card)

            if (!se.season || !se.episode) return { status: 'noepisode', ctx: ctx }

            ctx.season = se.season
            ctx.episode = se.episode
        }

        return { status: 'active', ctx: ctx }
    }

    function hasNative(data) {
        var s = data && data.segments

        return Boolean(s && typeof s === 'object' && Array.isArray(s.skip) && s.skip.length)
    }

    function segKey(ctx, bucket) {
        return segPrefix(ctx) + bucket
    }

    function segPrefix(ctx) {
        return 'seg|' + (ctx.imdb || '') + '|' + (ctx.tmdb || '') + '|' + (ctx.movie ? 'm' : ctx.season + 'x' + ctx.episode) + '|'
    }

    function startItem(data) {
        item.data = data

        var built = buildContext(data)

        if (built.status === 'idle') return

        if (hasNative(data)) {
            item.status = 'native'

            return
        }

        if (!flag(KEY.enabled, true)) {
            item.status = 'disabled'

            return
        }

        if (built.status !== 'active') {
            item.status = built.status

            return
        }

        item.ctx = built.ctx
        item.status = 'active'

        begin()
    }

    function onStart(data) {
        resetItem()
        hidePill(true)

        data = data || {}

        var built = buildContext(data)
        var key = built.ctx ? String(built.ctx.tmdb || built.ctx.imdb) : ''
        var keep = key && key === session.key && session.closedAt && now() - session.closedAt < SESSION_GAP

        if (!keep) {
            session.mode = null
            session.offset = 0
        }

        session.key = key
        session.closedAt = 0

        startItem(data)
    }

    function onDestroy() {
        session.closedAt = now()

        resetItem()
        hidePill(true)
        clearMarks()
    }

    function restart() {
        var data = item.data
        var duration = item.duration
        var pos = item.pos
        var cats = item.skippedCats

        resetItem()
        hidePill()
        clearMarks()

        if (!data) return

        item.duration = duration
        item.pos = pos
        item.skippedCats = cats

        startItem(data)
    }

    function retry() {
        mem = {}
        memCount = 0
        proxyFails = 0

        if (item.ctx) store.del(segPrefix(item.ctx))

        restart()
    }

    function begin() {
        var token = item.token

        resolveImdb(item.ctx, function (imdb) {
            if (token !== item.token) return

            item.ctx.imdb = imdb || ''

            if (!item.ctx.imdb && !item.ctx.tmdb) {
                item.status = 'noid'

                return
            }

            item.ready = true

            if (item.duration > 0) return wave(item.duration)

            item.earlyTimer = setTimeout(function () {
                item.earlyTimer = null

                if (token === item.token && !item.fullStarted) wave(0)
            }, EARLY_WAIT)
        })
    }

    function onDuration(value) {
        var d = num(value)

        if (!(d > 0) || !isFinite(d)) return

        var changed = Math.abs(d - item.duration) > 1

        item.duration = d

        if (item.status === 'active' && item.ready && !item.fullStarted) {
            if (item.earlyTimer) {
                clearTimeout(item.earlyTimer)
                item.earlyTimer = null
            }

            wave(d)
        }

        if (changed) rebuild()
    }

    function describe(list) {
        return list.length ? list.map(function (s) {
            return s.cat + ' ' + clock(s.start) + '-' + (s.end >= OPEN_END ? 'end' : clock(s.end)) + ' [' + s.sources.join(',') + ']'
        }).join('; ') : 'nothing'
    }

    function wave(dur) {
        var token = item.token
        var ctx = item.ctx
        var full = dur > 0

        if (full) item.fullStarted = true

        var key = segKey(ctx, full ? Math.round(dur) : -1)
        var hit = memGet(key)

        if (hit === undefined && full) hit = store.get(key)

        if (Array.isArray(hit)) {
            if (full) item.fromCache = true

            if (full || hit.length) {
                item.voted = hit
                rebuild()
            }

            return
        }

        var steps = stepsFor(ctx, dur)

        if (!steps.length) return

        item.running++

        var left = steps.length

        function finish() {
            item.running--

            if (full) {
                if (item.voted.length) {
                    memSet(key, item.voted, DAY)
                    store.set(key, item.voted, 3 * DAY)
                }
                else memSet(key, [], NEG_TTL)
            }
            else memSet(key, item.voted, item.voted.length ? HOUR : NEG_TTL)

            console.log('epSkip', (ctx.imdb || ctx.tmdb) + (ctx.movie ? ' film' : ' S' + ctx.season + 'E' + ctx.episode), full ? Math.round(dur) + 's' : 'early', describe(item.voted))
        }

        steps.forEach(function (step) {
            var finished = false
            var guard = setTimeout(function () { arrive(null) }, STEP_GUARD)

            function arrive(result) {
                if (finished) return

                finished = true

                clearTimeout(guard)

                if (token !== item.token) return

                if (result && result.segs && result.segs.length) item.results[step.name] = { segs: result.segs, signal: result.signal || 0 }

                revote()

                left--

                if (left === 0) finish()
            }

            try {
                step.run(ctx, dur, safe(arrive))
            }
            catch (e) {
                console.log('epSkip', step.name, e && e.message)

                arrive(null)
            }
        })
    }

    function revote() {
        if (item.fromCache) return

        var voted = vote(item.results)

        if (JSON.stringify(voted) === JSON.stringify(item.voted)) return

        item.voted = voted

        rebuild()
    }

    function rebuild() {
        var dur = item.duration
        var offset = session.offset
        var list = []

        item.voted.forEach(function (v) {
            var start = v.start + offset
            var end = v.end + offset

            if (start < 0) start = 0

            if (dur > 0) {
                end = Math.min(end, dur)

                if (end <= start || end - start > dur * MAX_FRACTION) return
            }
            else if (isNaN(start) || isNaN(end) || !(end < 86400) || end <= start) return

            list.push({
                start: start,
                end: end,
                cat: v.cat,
                sources: v.sources,
                confirmed: v.confirmed,
                by: v.by,
                credits: dur > 0 && end >= dur * CREDITS_FRACTION,
                reachesEnd: dur > 0 && end >= dur - END_TOLERANCE,
                skipped: Boolean(item.skippedCats[v.cat])
            })
        })

        item.segs = list

        drawMarks()

        if (item.status === 'active') tick(item.pos)
    }

    function state() {
        if (item.status !== 'active') return item.status
        if (item.segs.length) return 'done'
        if (!item.ready || item.running > 0 || item.earlyTimer) return 'search'

        return 'none'
    }

    function statusText(st) {
        var map = {
            search: 'epskip_searching',
            none: 'epskip_none',
            done: 'epskip_found',
            noid: 'epskip_noid',
            noepisode: 'epskip_noepisode',
            native: 'epskip_native',
            disabled: 'epskip_disabled'
        }

        return t(map[st] || 'epskip_none')
    }

    var ui = { wrap: null, pill: null, text: null, bar: null, glyph: null, kind: '', seg: null, label: '', hider: null, lastAct: 0, held: false }

    function buildPill() {
        if (ui.pill) return

        ui.wrap = $('<div class="epskip-wrap"></div>')
        ui.pill = $('<div class="player-skip epskip selector hide">'
            + '<span class="player-skip__text"></span>'
            + '<svg class="epskip__svg" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg">'
            + '<g class="epskip__ring"><circle class="epskip__track" cx="14" cy="14" r="12"></circle>'
            + '<circle class="epskip__bar" cx="14" cy="14" r="12" transform="rotate(-90 14 14)" stroke-dasharray="' + RING + '" stroke-dashoffset="0"></circle></g>'
            + '<path class="epskip__glyph" d="' + GLYPH.skip + '"></path>'
            + '</svg></div>')

        ui.text = ui.pill.find('.player-skip__text')
        ui.bar = ui.pill.find('.epskip__bar')
        ui.glyph = ui.pill.find('.epskip__glyph')

        ui.wrap.append(ui.pill)

        ui.pill.on('hover:enter', safe(act))
        ui.pill.on('hover:long', safe(function () { openMenu('player') }))
        ui.pill.on('click', safe(function (e) {
            if (e && e.stopPropagation) e.stopPropagation()

            act()
        }))
    }

    function attach() {
        buildPill()

        var root = Lampa.Player.render && Lampa.Player.render()

        if (!root || !root.length) return false

        if (!$.contains(root[0], ui.wrap[0])) root.append(ui.wrap)

        return true
    }

    function playerOpen() {
        return Boolean(Lampa.Player.opened && Lampa.Player.opened())
    }

    function panelVisible() {
        return Boolean(Lampa.PlayerPanel.visibleStatus && Lampa.PlayerPanel.visibleStatus())
    }

    function enabledName() {
        var en = Lampa.Controller.enabled && Lampa.Controller.enabled()

        return en ? en.name : ''
    }

    function claimFocus() {
        if (!playerOpen()) return

        if (enabledName() === 'player') Lampa.Controller.toggle('epskip')
    }

    function releaseFocus() {
        if (enabledName() === 'epskip' && playerOpen()) Lampa.Controller.toggle('player')
    }

    function setRemaining(fraction) {
        if (!ui.bar) return

        fraction = isNaN(fraction) ? 1 : Math.max(0, Math.min(1, fraction))

        ui.bar.attr('stroke-dashoffset', (RING * (1 - fraction)).toFixed(2))
    }

    function showPill(kind, label, seg, claim, ring, remaining) {
        attach()

        var fresh = ui.kind !== kind || ui.seg !== seg

        if (fresh) {
            clearTimeout(ui.hider)
            ui.hider = null
        }

        ui.kind = kind
        ui.seg = seg

        if (ui.label !== label) {
            ui.label = label
            ui.text.text(label)
        }

        ui.glyph.attr('d', GLYPH[kind] || GLYPH.skip)
        ui.pill.toggleClass('epskip--ring', Boolean(ring) && flag(KEY.countdown, true))

        setRemaining(remaining)

        ui.pill.removeClass('hide')

        if (fresh && claim) claimFocus()
    }

    function hidePill(silent) {
        clearTimeout(ui.hider)
        ui.hider = null

        if (!ui.pill) return

        var had = ui.kind

        ui.kind = ''
        ui.seg = null
        ui.held = false
        ui.pill.addClass('hide').removeClass('focus')

        if (had && !silent) releaseFocus()
    }

    function hideSkip() {
        if (ui.kind && ui.kind !== 'undo') hidePill()
    }

    function hideHeads() {
        if (ui.kind === 'stay') hidePill()
    }

    function canNext() {
        try {
            return Boolean(Lampa.PlayerPlaylist && Lampa.PlayerPlaylist.canNext && Lampa.PlayerPlaylist.canNext())
        }
        catch (e) {
            return false
        }
    }

    function labelFor(seg) {
        if (seg.reachesEnd && canNext()) return t('epskip_next')

        return t('epskip_skip_' + seg.cat)
    }

    function mode(seg) {
        if (session.mode) return session.mode

        return seg.credits ? choice(KEY.credits, MODES, 'brief') : choice(KEY.intro, MODES, 'brief')
    }

    function activeSeg(pos) {
        for (var i = 0; i < item.segs.length; i++) {
            var s = item.segs[i]

            if (!s.skipped && pos >= s.start && pos < s.end) return s
        }

        return null
    }

    function upcomingSeg(pos, lead) {
        var nearest = null

        item.segs.forEach(function (s) {
            if (s.skipped) return

            if (s.start > pos && s.start <= pos + lead && (!nearest || s.start < nearest.start)) nearest = s
        })

        return nearest
    }

    function undone(pos) {
        if (item.undoneUntil === null) return false

        if (pos >= item.undoneUntil) {
            item.undoneUntil = null

            return false
        }

        return true
    }

    function flashActive() {
        return ui.kind === 'skip' && now() < item.flashEnd
    }

    function seek(sec) {
        var v = Lampa.PlayerVideo.video && Lampa.PlayerVideo.video()

        if (!v) return

        var d = num(v.duration)
        var target = Math.max(0, sec)

        if (d > 0 && isFinite(d)) target = Math.min(target, d)

        try { v.currentTime = target } catch (e) {}
    }

    function bell(text) {
        try {
            if (Lampa.Bell && Lampa.Bell.push) {
                var icon = ''

                try { icon = Lampa.Template.string('icon_viewed') } catch (e) {}

                return Lampa.Bell.push({ text: text, icon: icon })
            }
        }
        catch (e) {}

        try { Lampa.Noty.show(text) } catch (e) {}
    }

    function clearUndo() {
        item.undoFrom = null
        item.undoTo = null
    }

    function notice(automatic) {
        var offer = choice(KEY.undo, UNDO, 'all')
        var offered = offer === 'all' || (automatic ? offer === 'auto' : offer === 'manual')

        if (item.undoFrom === null || !offered) {
            hidePill()
            bell(t('epskip_skipped'))

            return
        }

        item.undoHideAt = now() + NOTICE

        showPill('undo', t('epskip_back'), null, true, true, 1)

        ui.hider = setTimeout(function () {
            if (ui.kind === 'undo') hidePill()
        }, NOTICE)
    }

    function doSkip(seg, automatic) {
        seg.skipped = true
        item.skippedCats[seg.cat] = true

        if (seg.reachesEnd && canNext()) {
            clearUndo()
            hidePill()

            Lampa.PlayerPlaylist.next()

            return
        }

        item.undoFrom = item.pos
        item.undoTo = seg.end

        seek(seg.end)

        item.pos = seg.end

        notice(automatic)
    }

    function undo() {
        if (item.undoFrom === null) return hidePill()

        var back = item.undoFrom

        item.undoneUntil = item.undoTo

        clearUndo()
        seek(back)

        item.pos = back

        hidePill()
    }

    function refuse() {
        item.undoneUntil = item.headsEnd

        hidePill()
    }

    function act() {
        var time = now()

        if (time - ui.lastAct < 400) return

        ui.lastAct = time

        if (ui.kind === 'skip' && ui.seg) doSkip(ui.seg, false)
        else if (ui.kind === 'undo') undo()
        else if (ui.kind === 'stay') refuse()
        else releaseFocus()
    }

    function showSkip(seg, pos) {
        var remaining = pos < seg.start ? 1 : (seg.end - pos) / Math.max(1, seg.end - seg.start)

        showPill('skip', labelFor(seg), seg, true, true, remaining)
    }

    function showHeads(seg, pos) {
        if (ui.kind !== 'stay' || item.headsEnd !== seg.end) {
            item.headsEnd = seg.end

            showPill('stay', t('epskip_stay'), seg, true, true, 1)
        }

        setRemaining((seg.start - pos) / LEAD)
    }

    function flash(seg) {
        item.briefFlashedEnd = seg.end
        item.flashEnd = now() + NOTICE

        showPill('skip', labelFor(seg), seg, true, true, 1)

        clearTimeout(ui.hider)

        ui.hider = setTimeout(function () {
            if (ui.kind === 'skip' && !panelVisible() && !ui.held) hidePill()
        }, NOTICE)
    }

    function ride(seg) {
        if (panelVisible() || ui.held) showPill('skip', labelFor(seg), seg, false, false, 1)
        else if (ui.kind === 'skip') hidePill()
    }

    function briefTick(seg) {
        if (flashActive()) {
            if (!panelVisible()) return

            item.flashEnd = 0
        }

        if (panelVisible()) return ride(seg)

        if (seg.end !== item.briefFlashedEnd) return flash(seg)

        ride(seg)
    }

    function tick(pos) {
        pos = num(pos)

        if (isNaN(pos)) pos = item.pos

        item.pos = pos

        if (ui.kind === 'undo') setRemaining((item.undoHideAt - now()) / NOTICE)
        else if (flashActive()) setRemaining((item.flashEnd - now()) / NOTICE)

        if (item.status !== 'active' || !item.segs.length) {
            hideSkip()

            return
        }

        var seg = activeSeg(pos)

        if (!seg) {
            var up = upcomingSeg(pos, LEAD)
            var upMode = up ? mode(up) : ''

            if (!up || upMode === 'off' || undone(pos)) {
                hideSkip()
                hideHeads()
            }
            else if (upMode === 'auto') {
                if (ui.kind && ui.kind !== 'stay' && ui.kind !== 'undo') hidePill()

                showHeads(up, pos)
            }
            else if (upMode === 'brief') {
                hideHeads()

                if (!flashActive()) hideSkip()
            }
            else {
                hideHeads()
                showSkip(up, pos)
            }

            return
        }

        var m = mode(seg)

        if (m === 'off') {
            hideSkip()

            return
        }

        hideHeads()

        if (m === 'auto' && !undone(pos)) doSkip(seg, true)
        else if (m === 'brief') briefTick(seg)
        else showSkip(seg, pos)
    }

    function marksBox() {
        var panel = Lampa.PlayerPanel && Lampa.PlayerPanel.render ? Lampa.PlayerPanel.render() : null

        return panel && panel.length ? panel.find('.player-panel__timeline-segments') : null
    }

    function clearMarks() {
        var box = marksBox()

        if (box) box.find('.epskip-mark').remove()
    }

    function drawMarks() {
        var box = marksBox()

        if (!box || !box.length) return

        box.find('.epskip-mark').remove()

        var d = item.duration

        if (!(d > 0)) return

        item.segs.forEach(function (s) {
            var a = Math.min(d, s.start)
            var b = Math.min(d, s.end)
            var el = $('<div class="player-panel__timeline-segment player-panel__timeline-segment--skip epskip-mark"></div>')

            if (!s.confirmed) el.addClass('epskip-mark--weak')

            el.css({ left: (a / d * 100) + '%', width: ((b - a) / d * 100) + '%' })

            box.append(el)
        })
    }

    function offsetText(v) {
        return (v > 0 ? '+' : '') + v + ' ' + t('epskip_sec')
    }

    function summary() {
        var text = item.segs.length ? item.segs.map(function (s) { return t('epskip_cat_' + s.cat) }).join(', ') : statusText(state())

        if (session.mode) text += ' · ' + t('epskip_mode_' + session.mode)

        return text
    }

    function openPlayerSettings() {
        var panel = Lampa.PlayerPanel.render && Lampa.PlayerPanel.render()

        if (panel && panel.length) panel.find('.player-panel__settings').trigger('hover:enter')
        else Lampa.Controller.toggle('player')
    }

    function backTo(back) {
        return function () {
            if (back === 'settings' && playerOpen()) openPlayerSettings()
            else if (playerOpen()) Lampa.Controller.toggle('player')
        }
    }

    function pickFrom(title, list, current, apply, back) {
        Lampa.Select.show({
            title: title,
            items: list.map(function (i) {
                return { title: i.title, value: i.value, selected: i.value === current }
            }),
            onBack: back,
            onSelect: safe(function (a) {
                apply(a.value)
                back()
            })
        })
    }

    function modeList(list) {
        return list.map(function (m) { return { title: t('epskip_mode_' + m), value: m } })
    }

    function openMenu(back) {
        var items = []
        var st = state()

        items.push({ title: t('epskip_session'), separator: true })
        items.push({ title: t('epskip_session_mode'), subtitle: session.mode ? t('epskip_mode_' + session.mode) : t('epskip_mode_settings'), act: 'mode' })
        items.push({ title: t('epskip_offset'), subtitle: offsetText(session.offset), act: 'offset' })

        if (session.mode || session.offset) items.push({ title: t('epskip_reset'), act: 'reset' })

        items.push({ title: t('epskip_found'), separator: true })

        item.segs.forEach(function (s) {
            items.push({
                title: t('epskip_cat_' + s.cat) + ' ' + clock(s.start) + ' - ' + clock(s.end),
                subtitle: (s.confirmed ? t('epskip_confirmed') : t('epskip_source')) + ': ' + s.sources.join(', '),
                act: 'seek',
                seg: s
            })
        })

        if (!item.segs.length || st === 'search') items.push({ title: statusText(st === 'done' ? 'search' : st), noenter: true, ghost: true })

        if (item.status === 'active' && item.ready && st !== 'search') items.push({ title: t('epskip_retry'), act: 'retry' })

        items.push({ title: t('epskip_settings'), separator: true })
        items.push({ title: t('epskip_intro'), subtitle: t('epskip_mode_' + choice(KEY.intro, MODES, 'brief')), act: 'intro' })
        items.push({ title: t('epskip_credits'), subtitle: t('epskip_mode_' + choice(KEY.credits, MODES, 'brief')), act: 'credits' })
        items.push({ title: t('epskip_undo'), subtitle: t('epskip_undo_' + choice(KEY.undo, UNDO, 'all')), act: 'undo' })
        items.push({ title: t('epskip_enabled'), subtitle: t(flag(KEY.enabled, true) ? 'epskip_on' : 'epskip_off'), act: 'enabled' })

        Lampa.Select.show({
            title: t('epskip_title'),
            items: items,
            onBack: backTo(back),
            onSelect: safe(function (a) { handle(a, back) })
        })
    }

    function handle(a, back) {
        var reopen = function () { openMenu(back) }

        if (a.act === 'mode') {
            var list = [{ title: t('epskip_mode_settings'), value: '' }].concat(modeList(SESSION_MODES))

            return pickFrom(t('epskip_session_mode'), list, session.mode || '', function (v) {
                session.mode = v || null

                tick(item.pos)
            }, reopen)
        }

        if (a.act === 'offset') {
            return pickFrom(t('epskip_offset'), OFFSETS.map(function (v) { return { title: offsetText(v), value: v } }), session.offset, function (v) {
                session.offset = v

                rebuild()
            }, reopen)
        }

        if (a.act === 'reset') {
            session.mode = null
            session.offset = 0

            rebuild()

            return reopen()
        }

        if (a.act === 'seek' && a.seg) {
            delete item.skippedCats[a.seg.cat]

            item.undoneUntil = null
            item.briefFlashedEnd = null
            item.headsEnd = null
            item.pos = Math.max(0, a.seg.start - 2)

            rebuild()
            seek(item.pos)

            if (playerOpen()) Lampa.Controller.toggle('player')

            return
        }

        if (a.act === 'retry') {
            retry()

            return reopen()
        }

        if (a.act === 'intro' || a.act === 'credits') {
            var key = a.act === 'intro' ? KEY.intro : KEY.credits

            return pickFrom(t('epskip_' + a.act), modeList(MODES), choice(key, MODES, 'brief'), function (v) {
                write(key, v)

                tick(item.pos)
            }, reopen)
        }

        if (a.act === 'undo') {
            return pickFrom(t('epskip_undo'), UNDO.map(function (v) { return { title: t('epskip_undo_' + v), value: v } }), choice(KEY.undo, UNDO, 'all'), function (v) {
                write(KEY.undo, v)
            }, reopen)
        }

        if (a.act === 'enabled') {
            write(KEY.enabled, flag(KEY.enabled, true) ? 'false' : 'true')

            restart()

            return reopen()
        }

        reopen()
    }

    function isPlayerSettings(active) {
        if (!active || !active.nomark || !Array.isArray(active.items) || !active.items.length) return false

        if (!playerOpen()) return false

        return active.items.some(function (i) { return i && (i.method === 'size' || i.method === 'speed') })
    }

    function injectItem(active) {
        if (item.status === 'idle') return

        if (active.items.some(function (i) { return i && i.epskip })) return

        var entry = {
            epskip: true,
            title: t('epskip_title'),
            subtitle: summary(),
            onSelect: safe(function () { openMenu('settings') })
        }

        var index = -1

        active.items.forEach(function (i, n) {
            if (i && (i.method === 'segments' || i.method === 'speed' || i.voboost)) index = n
        })

        if (index >= 0) active.items.splice(index + 1, 0, entry)
        else active.items.push(entry)
    }

    var UP_FROM = { player: true, player_rewind: true, player_panel: true }

    function upLeavesPanel(name) {
        if (name !== 'player_panel') return true

        var panel = Lampa.PlayerPanel.render && Lampa.PlayerPanel.render()

        return Boolean(panel && panel.hasClass && panel.hasClass('panel--norewind'))
    }

    function focusPill() {
        if (!ui.pill || !playerOpen()) return false

        if (!ui.kind || ui.pill.hasClass('hide')) {
            var seg = item.status === 'active' ? activeSeg(item.pos) : null

            if (!seg || mode(seg) !== 'brief') return false

            showPill('skip', labelFor(seg), seg, false, false, 1)
        }

        if (ui.kind === 'skip' && ui.seg) {
            item.briefFlashedEnd = ui.seg.end
            item.flashEnd = 0
        }

        ui.held = true

        Lampa.Controller.toggle('epskip')

        return true
    }

    function wrapUp(e) {
        if (!e || !UP_FROM[e.name]) return

        var en = Lampa.Controller.enabled()
        var c = en && en.name === e.name && en.controller

        if (!c || c.epskip_wrapped) return

        var name = e.name
        var up = c.up

        c.up = function () {
            if (upLeavesPanel(name) && focusPill()) return

            if (typeof up === 'function') return up.apply(this, arguments)

            if (typeof up === 'string' && typeof c[up] === 'function') return c[up].apply(c, arguments)
        }

        c.epskip_wrapped = true
    }

    function panelUp() {
        var panel = Lampa.PlayerPanel

        if (panelVisible()) {
            if (panel.hide) panel.hide()
        }
        else if (panel.reveal) panel.reveal()
        else panel.toggle()
    }

    function addController() {
        Lampa.Controller.add('epskip', {
            toggle: function () {
                if (!ui.wrap) return

                Lampa.Controller.collectionSet(ui.wrap)
                Lampa.Controller.collectionFocus(ui.pill[0], ui.wrap)

                ui.pill.addClass('focus')
            },
            enter: function () { act() },
            long: function () { openMenu('player') },
            up: panelUp,
            down: function () { Lampa.PlayerPanel.toggle() },
            left: function () { Lampa.Controller.toggle('player') },
            right: function () { Lampa.Controller.toggle('player') },
            gone: function (to) {
                if (to === 'epskip') return

                ui.held = false

                if (ui.pill) ui.pill.removeClass('focus')
            },
            playpause: function () { Lampa.PlayerVideo.playpause() },
            back: function () { Lampa.Player.close() }
        })
    }

    function addSettings() {
        var api = Lampa.SettingsApi

        if (!api || !api.addParam) return

        var modes = {}

        MODES.forEach(function (m) { modes[m] = t('epskip_mode_' + m) })

        var undoValues = {}

        UNDO.forEach(function (v) { undoValues[v] = t('epskip_undo_' + v) })

        var comp = api.addComponent ? COMPONENT : 'player'

        if (api.addComponent) api.addComponent({ component: COMPONENT, name: META.name, icon: ICON })

        api.addParam({
            component: comp,
            param: { name: 'epskip_about', type: 'static' },
            field: {
                name: META.name + ' · v' + VERSION,
                description: t('epskip_head') + '. ' + t('epskip_author') + ': ' + META.author + ', ' + t('epskip_logic').toLowerCase() + ': ' + META.logic
            },
            onRender: function (row) {
                try {
                    row.find('.settings-param__name').css({ 'font-weight': '600' })
                    row.find('.settings-param__descr').css({ opacity: '0.75' })
                }
                catch (e) {}
            }
        })

        api.addParam({ component: comp, param: { name: KEY.enabled, type: 'trigger', default: true }, field: { name: t('epskip_enabled'), description: t('epskip_enabled_descr') } })
        api.addParam({ component: comp, param: { name: KEY.intro, type: 'select', values: modes, default: 'brief' }, field: { name: t('epskip_intro') } })
        api.addParam({ component: comp, param: { name: KEY.credits, type: 'select', values: modes, default: 'brief' }, field: { name: t('epskip_credits') } })
        api.addParam({ component: comp, param: { name: KEY.undo, type: 'select', values: undoValues, default: 'all' }, field: { name: t('epskip_undo') } })
        api.addParam({ component: comp, param: { name: KEY.countdown, type: 'trigger', default: true }, field: { name: t('epskip_countdown'), description: t('epskip_countdown_descr') } })    }

    function startPlugin() {
        $('<style id="epskip-style">' + STYLE + '</style>').appendTo('head')

        attach()
        addController()

        if (Lampa.Controller.listener) Lampa.Controller.listener.follow('toggle', safe(wrapUp))

        Lampa.Player.listener.follow('start', safe(onStart))
        Lampa.Player.listener.follow('destroy', safe(onDestroy))

        Lampa.PlayerVideo.listener.follow('timeupdate', safe(function (e) {
            if (!e) return

            onDuration(e.duration)

            tick(e.current)
        }))

        Lampa.PlayerVideo.listener.follow('loadeddata', safe(function (e) {
            if (e) onDuration(e.duration)

            drawMarks()
        }))

        Lampa.PlayerPanel.listener.follow('visible', safe(function () {
            if (item.segs.length) tick(item.pos)
        }))

        Lampa.Select.listener.follow('preshow', safe(function (e) {
            if (e && isPlayerSettings(e.active)) injectItem(e.active)
        }))
    }

    window.epskip = {
        version: VERSION,
        item: function () { return item },
        session: function () { return session },
        vote: vote,
        menu: function () { openMenu('player') }
    }

    addSettings()

    if (window.appready) startPlugin()
    else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin()
        })
    }
})()