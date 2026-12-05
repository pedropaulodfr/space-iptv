/* Normalização de metadados de filme/série (classificação, gênero e nota).
 *
 * Módulo puro (sem DOM): é carregado antes de xtream/catalog/tmdb/details e
 * também exportado via `module.exports` para os testes em Node.
 *
 * Regras:
 *   - nunca inventa dado: campo ausente/“0”/“N/A” vira string vazia;
 *   - nota: preferência pela escala 10; `rating_5based` aparece como “4,0/5”;
 *   - gênero: aceita lista (“Ação, Aventura”), limita a 2 e só usa a categoria
 *     da lista M3U quando ela parece um gênero (não “Filmes”, “Lançamentos”…);
 *   - classificação: “L/0/Livre” vira “Livre”; números e siglas (12, 16, PG-13,
 *     TV-MA) são mantidos, mas lixo (N/A, -, null) é descartado.
 */
(function (g) {
  'use strict';

  var GENERIC_CAT = /^(filmes?|s[ée]ries?|lan[cç]amentos?|todos|sem categoria|tv|canais|outros|conte[uú]dos?|adultos?)$/i;

  var TMDB_GENRES = {
    28: 'Ação', 12: 'Aventura', 16: 'Animação', 35: 'Comédia', 80: 'Crime',
    99: 'Documentário', 18: 'Drama', 10751: 'Família', 14: 'Fantasia',
    36: 'História', 27: 'Terror', 10402: 'Música', 9648: 'Mistério',
    10749: 'Romance', 878: 'Ficção científica', 10770: 'Cinema TV',
    53: 'Suspense', 10752: 'Guerra', 37: 'Faroeste',
    /* TV */
    10759: 'Ação & Aventura', 10762: 'Infantil', 10763: 'Notícias',
    10764: 'Reality', 10765: 'Ficção', 10766: 'Novela', 10767: 'Talk show',
    10768: 'Guerra & Política'
  };

  function clean(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  }

  /* classificação indicativa -> rótulo curto, ou '' quando não há dado */
  function age(value) {
    var raw = clean(value);
    if (!raw) return '';
    var up = raw.toUpperCase().replace(/\s+/g, '');
    if (up === 'L' || up === 'LIVRE' || up === '0' || up === 'G' || up === 'FREE') return 'Livre';
    if (/^\d{1,2}$/.test(raw)) {
      var n = Number(raw);
      if (n <= 0) return 'Livre';
      if (n > 21) return '';
      return String(n);
    }
    if (up === 'N/A' || up === 'NA' || up === '-' || up === 'NULL' || up === 'UNDEFINED') return '';
    return raw;                       /* PG-13, R, TV-MA, 12A… */
  }

  /* duração -> "1 h 50 min" | "45 min" | "45 min/ep" | '' */
  function duration(value, unit) {
    if (value == null) return '';
    var mins = 0;
    if (typeof value === 'number') {
      if (!isFinite(value) || value <= 0) return '';
      mins = unit === 'seconds' ? value / 60 : value;
    } else {
      var raw = clean(value);
      if (!raw) return '';
      if (/^-?\d+(?:\.\d+)?$/.test(raw)) {
        mins = Number(raw);
        if (unit === 'seconds') mins = mins / 60;
      } else {
        var m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
        if (!m) return raw;
        /* HH:MM:SS quando tem 3 partes; MM:SS quando tem 2 */
        mins = m[3]
          ? Number(m[1]) * 60 + Number(m[2]) + Number(m[3]) / 60
          : Number(m[1]) + Number(m[2]) / 60;
      }
    }
    if (!isFinite(mins) || mins <= 0) return '';
    mins = Math.round(mins);
    var h = Math.floor(mins / 60), mm = mins % 60;
    if (h > 0) return h + ' h' + (mm ? ' ' + (mm < 10 ? '0' + mm : mm) + ' min' : '');
    return mins + ' min';
  }

  /* nota -> { text, value, max } | null */
  function rating(value, scale) {
    var raw = clean(value).replace(',', '.');
    if (!raw || !/^\d+(?:\.\d+)?$/.test(raw)) return null;
    var n = Number(raw);
    if (!isFinite(n) || n <= 0) return null;
    var max = Number(scale) === 5 ? 5 : 10;
    if (max === 5 && n > 5) max = 10;  /* provedor mandou escala 10 no campo 5 */
    if (n > max) return null;
    var text = n.toFixed(1).replace('.', ',');
    return { text: max === 5 ? text + '/5' : text, value: n, max: max };
  }

  function genreList(value) {
    var seen = {}, out = [];
    clean(value).split(/[,;|]/).forEach(function (part) {
      var x = clean(part);
      if (!x || GENERIC_CAT.test(x) || seen[x.toLowerCase()]) return;
      seen[x.toLowerCase()] = true;
      out.push(x);
    });
    return out.slice(0, 2);
  }

  /* categoria M3U -> gênero, somente quando é plausível */
  function categoryGenre(category) {
    var parts = clean(category).split('|');
    var last = clean(parts[parts.length - 1]);
    last = last.replace(/^(filmes?|s[ée]ries?|lan[cç]amentos?|tv|canais?)\s*[-–—:]?\s*/i, '').trim();
    if (!last || last.length > 40 || GENERIC_CAT.test(last)) return '';
    return last;
  }

  function genres(value, category) {
    var list = genreList(value);
    if (!list.length) {
      var cg = categoryGenre(category);
      if (cg) list = [cg];
    }
    return list.slice(0, 2).join(', ');
  }

  function tmdbGenres(ids) {
    var seen = {}, out = [];
    (Array.isArray(ids) ? ids : []).forEach(function (id) {
      var name = TMDB_GENRES[Number(id)];
      if (!name || seen[name]) return;
      seen[name] = true;
      out.push(name);
    });
    return out.slice(0, 2).join(', ');
  }

  /* resposta `get_vod_info`/`get_series_info` do Xtream */
  function fromXtreamInfo(info) {
    var i = info || {};
    var r = rating(i.rating, 10) || rating(i.rating_5based, 5);
    return {
      age: age(i.mpaa_rating || i.age || i.rating_mpaa),
      g: genres(i.genre),
      r: r ? r.text : '',
      rMax: r ? r.max : 10
    };
  }

  /* resultado de busca do TMDb */
  function fromTmdb(o) {
    o = o || {};
    var r = rating(o.vote_average, 10);
    return {
      id: o.id,
      genres: tmdbGenres(o.genre_ids),
      rating: r ? r.text : '',
      ratingMax: r ? r.max : 10,
      year: String(o.release_date || o.first_air_date || '').slice(0, 4)
    };
  }

  /* provedor > TMDb > categoria (gênero), sem sobrescrever com vazio */
  function merge(provider, tmdb, category) {
    var p = provider || {}, t = tmdb || {};
    var g = p.g || t.genres || genres('', category);
    var r = p.r || t.rating || '';
    return {
      age: p.age || t.certification || '',
      g: g,
      r: r,
      rMax: p.r ? (p.rMax || 10) : (t.ratingMax || 10)
    };
  }

  var api = {
    clean: clean,
    age: age,
    rating: rating,
    genres: genres,
    duration: duration,
    genreList: genreList,
    categoryGenre: categoryGenre,
    tmdbGenres: tmdbGenres,
    fromXtreamInfo: fromXtreamInfo,
    fromTmdb: fromTmdb,
    merge: merge,
    TMDB_GENRES: TMDB_GENRES
  };

  g.App = g.App || {};
  g.App.meta = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
