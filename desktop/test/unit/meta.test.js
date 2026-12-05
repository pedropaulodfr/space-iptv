'use strict';
/* Normalização de classificação indicativa, gênero e nota (helper compartilhado). */
const test = require('node:test');
const assert = require('node:assert');
const meta = require('../../../tv/js/core/meta.js');

test('classificação: Livre, números e siglas; lixo vira vazio', () => {
  assert.equal(meta.age('L'), 'Livre');
  assert.equal(meta.age('Livre'), 'Livre');
  assert.equal(meta.age('0'), 'Livre');
  assert.equal(meta.age('12'), '12');
  assert.equal(meta.age(16), '16');
  assert.equal(meta.age('PG-13'), 'PG-13');
  assert.equal(meta.age('TV-MA'), 'TV-MA');
  assert.equal(meta.age('N/A'), '');
  assert.equal(meta.age('-'), '');
  assert.equal(meta.age(''), '');
  assert.equal(meta.age(null), '');
});

test('nota: escala 10, escala 5 e inválidos', () => {
  assert.deepEqual(meta.rating('7.8', 10), { text: '7,8', value: 7.8, max: 10 });
  assert.deepEqual(meta.rating('7,8', 10), { text: '7,8', value: 7.8, max: 10 });
  assert.deepEqual(meta.rating(8, 10), { text: '8,0', value: 8, max: 10 });
  assert.deepEqual(meta.rating('4', 5), { text: '4,0/5', value: 4, max: 5 });
  assert.equal(meta.rating('0', 10), null);
  assert.equal(meta.rating('N/A', 10), null);
  assert.equal(meta.rating('', 10), null);
});

test('duração: segundos, HH:MM:SS e minutos', () => {
  assert.equal(meta.duration('1:50:00'), '1 h 50 min');
  assert.equal(meta.duration('45:30'), '46 min');
  assert.equal(meta.duration(6600, 'seconds'), '1 h 50 min');
  assert.equal(meta.duration(45), '45 min');
  assert.equal(meta.duration('110'), '1 h 50 min');
  assert.equal(meta.duration('-1', 'seconds'), '');
  assert.equal(meta.duration(''), '');
});

test('gênero: lista, limite de 2 e categoria M3U plausível', () => {
  assert.equal(meta.genres('Ação, Aventura, Drama'), 'Ação, Aventura');
  assert.equal(meta.genres('Ação;Ação;Comédia'), 'Ação, Comédia');
  assert.equal(meta.genres('', 'Filmes | Ação'), 'Ação');
  assert.equal(meta.genres('', 'Séries | Drama'), 'Drama');
  assert.equal(meta.genres('', 'Filmes'), '');
  assert.equal(meta.genres('', 'Lançamentos'), '');
  assert.equal(meta.genres('', 'Sem categoria'), '');
});

test('gêneros TMDb: ids conhecidos e limite', () => {
  assert.equal(meta.tmdbGenres([28, 12, 35]), 'Ação, Aventura');
  assert.equal(meta.tmdbGenres([878]), 'Ficção científica');
  assert.equal(meta.tmdbGenres([]), '');
});

test('fromXtreamInfo: mpaa_rating, genre e rating', () => {
  const info = meta.fromXtreamInfo({ mpaa_rating: '12', genre: 'Ação, Aventura', rating: '7.8' });
  assert.deepEqual(info, { age: '12', g: 'Ação, Aventura', r: '7,8', rMax: 10 });
  const alt = meta.fromXtreamInfo({ rating_5based: 4, genre: 'Drama' });
  assert.equal(alt.r, '4,0/5');
  assert.equal(alt.rMax, 5);
});

test('merge: provedor > TMDb > categoria', () => {
  const provider = { age: '16', g: 'Ação', r: '7,0', rMax: 10 };
  const tmdb = { certification: '14', genres: 'Drama', rating: '8,0', ratingMax: 10 };
  assert.deepEqual(meta.merge(provider, tmdb, 'Comédia'), { age: '16', g: 'Ação', r: '7,0', rMax: 10 });
  assert.deepEqual(meta.merge({}, tmdb, 'Comédia'), { age: '14', g: 'Drama', r: '8,0', rMax: 10 });
  assert.deepEqual(meta.merge({}, {}, 'Filmes | Comédia'), { age: '', g: 'Comédia', r: '', rMax: 10 });
  assert.deepEqual(meta.merge({}, {}, 'Filmes'), { age: '', g: '', r: '', rMax: 10 });
});
