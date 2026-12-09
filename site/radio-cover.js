'use strict';

function radioCover(post, tag = 'div') {
  const {track, artist} = post.radio_song || {};
  if (!track || !artist) return null;

  const sleeve = document.createElement(tag);
  sleeve.className = 'radio-sleeve';
  const colors = ['#fb92ba', '#78dadd', '#ffa971', '#bca3ee', '#b5df70', '#f6cb74'];
  const seed = Array.from(track + artist).reduce((hash, ch) => (hash * 31 + ch.codePointAt(0)) >>> 0, 0);
  sleeve.style.setProperty('--sleeve-color', colors[seed % colors.length]);
  const name = document.createElement('strong');
  name.textContent = track;
  const credit = document.createElement('span');
  credit.textContent = artist;
  sleeve.append(credit, name);
  return sleeve;
}
