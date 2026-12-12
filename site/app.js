'use strict';
const feed = window.HEISEI_FEED || {posts:[],updated_at:null};
let category = 'すべて', kind = 'all', query = '';
const selectedTag = new URLSearchParams(location.search).get('tag') || '';
const shelfTags = new Set(feed.posts.filter(post => post.type === 'news').flatMap(post => post.tags || []));
// A new visit deals a new order. Restore the previous one on browser Back.
function shuffled(items) {
  const result = Array.from(items);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
const previousVisit = returning ? history.state?.journalVisit : null;
const discoveryPosts = shuffled(feed.posts);
if (previousVisit) {
  const rank = new Map(previousVisit.posts.map((id, i) => [id, i]));
  discoveryPosts.sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity));
}
const visit = {posts: discoveryPosts.map(p => p.id), shelves: [], topic: null};
function rememberVisit() {
  history.replaceState({...history.state, journalVisit: visit}, '');
}
// Fragment links create a new history entry on the same page.
window.addEventListener('hashchange', rememberVisit);

function tagLink(tag) {
  const link = node('a', 'topic-link', '#' + tag);
  if (shelfTags.has(tag)) {
    link.href = 'preview-echo/?' + new URLSearchParams({topic: tag});
    link.setAttribute('aria-label', tag + 'の記事を見る');
  } else {
    link.href = '?' + new URLSearchParams({tag}) + '#feed-title';
    link.setAttribute('aria-label', tag + 'の記事一覧');
  }
  return link;
}
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('heisei-saved') || '[]')); } catch (_) {}
const $ = s => document.querySelector(s);
const node = (tag, cls, text) => {const e = document.createElement(tag); if(cls)e.className=cls; if(text!==undefined)e.textContent=text; return e;};
const date = value => new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Tokyo'}).format(new Date(value));
const safeUrl = value => {try {const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null;}catch(_){return null;}};
function sourceLink(p) {const a = node('a','source',`${p.source_name}で読む ↗`);const url=safeUrl(p.source_url);if(url){a.href=url;a.target='_blank';a.rel='noopener noreferrer';}return a;}
// Compare the full feed so filtering cannot turn a shared preview back on.
const previewOwners = new Map();
const repeatedPreviews = new Set();
function previewKey(post) {
  const image = safeUrl(post.image_url);
  const source = safeUrl(post.source_url);
  if (!image || !source) return null;
  return new URL(source).hostname + ' ' + image;
}
for (const post of feed.posts) {
  if (post.type !== 'news') continue;
  const key = previewKey(post);
  if (!key) continue;
  if (previewOwners.has(key) && previewOwners.get(key) !== post.source_url) repeatedPreviews.add(key);
  previewOwners.set(key, post.source_url);
}

function article(p, index) {
  const a = node('article','entry'+(index===0?' featured':'')); a.id=p.id; a.dataset.category=p.category;
  const cover=node('div','cover');cover.setAttribute('aria-hidden','true');
  const words={'音楽':['J-POP','MUSIC'],'アイドル':['アイドル','IDOL'],'ドラマ':['ドラマ','TV DRAMA'],'映画':['映画','CINEMA'],'マンガ':['マンガ','COMICS'],'本・雑誌':['本・雑誌','BOOKS'],'テレビ・バラエティ':['テレビ','TV'],'お笑い':['お笑い','COMEDY'],'ゲーム':['ゲーム','GAME'],'ファッション':['ファッション','FASHION'],'グッズ・ガジェット':['グッズ','GADGET'],'CM・広告':['CM','広告'],'雑記':['日々の','メモ']};
  const topics={
    'tsunku-2007':['LOVE\nマシーン','つんく♂ / 2007'],
    'sasaji-2026':['スピッツ\nユニコーン\nプリプリ','笹路正徳 / 2026'],
    'nakagawake-2021':['M-1の\nその後。','中川家 / 2021'],
    'battle-royale-2025':['バトル・\nロワイアル','藤原竜也 / 深作欣二'],
    'ytv-2026':['次の\n漫才師。','ytv漫才新人賞 / 2026']
  };
  const label=topics[p.id]||words[p.category]||[p.category,'JOURNAL'];
  cover.append(node('span','cover-index',String(index+1).padStart(2,'0')),node('strong','cover-word',label[0]),node('span','cover-sub',label[1]));
  a.append(cover);
  const body=node('div','card-body');
  const meta=node('div','meta');meta.append(node('span','tag'+(p.type==='thought'?' thought':''),p.category));
  const archive = p.type==='news' && new Date(p.created_at)-new Date(p.published_at)>7*86400000;
  meta.append(node('span','',p.type==='thought'?'つぶやき':archive?'再発見':'ニュース'));
  meta.append(node('time','',`紹介 ${date(p.created_at)}`));
  if(p.type==='news')meta.append(node('time','',`元記事 ${date(p.published_at)}`));
  body.append(meta);
  const heading=node('h3');
  if(p.type==='news' && safeUrl(p.source_url)){const link=node('a','',p.title);link.href=safeUrl(p.source_url);link.target='_blank';link.rel='noopener noreferrer';heading.append(link);}else heading.textContent=p.title;
  body.append(heading);
  function showTitleCover() {
    a.classList.remove('has-image', 'small-image');
    cover.removeAttribute('aria-hidden');
    const sleeve = radioCover(p, 'a');
    if (sleeve && safeUrl(p.source_url)) {
      sleeve.href = safeUrl(p.source_url);
      sleeve.target = '_blank';
      sleeve.rel = 'noopener noreferrer';
      sleeve.setAttribute('aria-label', p.title + '（元記事）');
      cover.classList.add('song-cover');
      cover.replaceChildren(sleeve);
      return;
    }
    cover.classList.add('headline-cover');
    cover.replaceChildren(node('span', 'headline-credit', p.source_name), heading);
  }
  const key = p.type === 'news' && previewKey(p);
  if (key && !repeatedPreviews.has(key)) {
    cover.removeAttribute('aria-hidden');
    const imageLink=node('a','article-image');imageLink.href=safeUrl(p.source_url);imageLink.target='_blank';imageLink.rel='noopener noreferrer';imageLink.setAttribute('aria-label',p.title+'（元記事）');
    const img=node('img');img.alt='';img.loading=index===0?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';
    img.onload=()=>{a.classList.add('has-image');if(img.naturalWidth<300)a.classList.add('small-image');};img.onerror=showTitleCover;img.src=safeUrl(p.image_url);
    imageLink.append(img);cover.append(imageLink);
  } else if (p.type === 'news') {
    showTitleCover();
  }
  if(p.summary)body.append(node('p','summary',p.summary));
  if (p.tags?.length) {
    const topics = node('div', 'article-topics');
    topics.append(...p.tags.map(tagLink));
    body.append(topics);
  }
  if(p.comment){const box=node('div','comment');box.append(node('span','comment-label',p.type==='thought'?'ひとりごと / EDITOR’S NOTE':'ひとこと / EDITOR’S COMMENT'),node('p','',p.comment));body.append(box);}

  const actions=node('div','entry-actions');
  if(p.type==='news')actions.append(sourceLink(p));else actions.append(node('span','',date(p.created_at)));
  const b=node('button','save',saved.has(p.id)?'★ 保存済み':'☆ あとで読む');b.type='button';b.setAttribute('aria-pressed',String(saved.has(p.id)));b.setAttribute('aria-label',`${p.title}を${saved.has(p.id)?'保存から外す':'保存する'}`);
  b.onclick=()=>{if(saved.has(p.id))saved.delete(p.id);else saved.add(p.id);try{localStorage.setItem('heisei-saved',JSON.stringify([...saved]));}catch(_){}render();};actions.append(b);body.append(actions);
  a.append(body);
  return a;
}
const filterToggle = $('.filter-toggle');
filterToggle.addEventListener('click', () => {
  const opening = filterToggle.getAttribute('aria-expanded') === 'false';
  filterToggle.setAttribute('aria-expanded', String(opening));
  $('#filter-panel').classList.toggle('is-open', opening);
});
function render(){
  const activeFilters = Number(category !== 'すべて') + Number(kind !== 'all') + Number(Boolean(query));
  filterToggle.textContent = activeFilters ? `絞り込み（${activeFilters}）` : '絞り込み';
  const posts=discoveryPosts.filter(p=>(!selectedTag || p.tags?.includes(selectedTag))&&(category==='すべて'||p.category===category)&&(kind==='all'||(kind==='saved'?saved.has(p.id):p.type===kind))&&[p.title,p.summary,p.comment,p.category,...(p.tags || []).map(tag=>'#'+tag)].join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  $('#feed').replaceChildren(...posts.map(article));$('#count').textContent=`${posts.length}件の投稿`;
  if(!posts.length){const e=node('div','empty');e.append(node('strong','',kind==='saved'?'保存した記事はありません。':kind==='thought'?'つぶやきはまだありません。':'該当する投稿はまだありません。'),node('p','',kind==='saved'?'記事の「☆ あとで読む」で、このブラウザに保存できます。':'別のジャンルや検索語でも探してみてください。'));$('#feed').append(e);}
}
const miscFilter = document.querySelector('.filters [data-category="雑記"]');
if (!feed.posts.some(post => post.category === '雑記')) miscFilter.remove();
const genreButtons = document.querySelectorAll('.filters [data-category]');
genreButtons.forEach(b=>b.onclick=()=>{category=b.dataset.category;genreButtons.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});render();});
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;document.querySelectorAll('[data-kind]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});render();});
$('#search').addEventListener('input',e=>{query=e.target.value;render();});
if (selectedTag) {
  $('#tag-selection').hidden = false;
  $('#clear-tag').textContent = '#' + selectedTag + '　×';
  $('#clear-tag').setAttribute('aria-label', 'タグ「' + selectedTag + '」の絞り込みを解除');
}
$('#updated').textContent=feed.updated_at?`更新 ${date(feed.updated_at)}`:'最初の配信を準備中';
if(['127.0.0.1','localhost'].includes(location.hostname))$('#editor-link').hidden=false;
render();

function openStorefront() {
  const available = [...shopScenes.keys()].filter(topic => shelfTags.has(topic));
  const priorShelves = (previousVisit?.shelves || []).filter(topic => available.includes(topic));
  const topics = [...priorShelves, ...shuffled(available.filter(topic => !priorShelves.includes(topic)))].slice(0, 4);
  if (selectedTag || !topics.length) {
    rememberVisit();
    return;
  }
  visit.shelves = topics;

  function displayShelf(topic) {
    const scene = shopScenes.get(topic);
    visit.topic = topic;
    rememberVisit();
    const posts = discoveryPosts.filter(p => p.type === 'news' && p.tags?.includes(topic));
    const url = 'preview-echo/?' + new URLSearchParams({topic});
    const stage = $('#front-scene');
    const picture = node('picture');
    if (scene.compactImage) {
      const source = node('source');
      source.media = '(max-width: 600px)';
      source.srcset = 'preview-echo/' + scene.compactImage;
      picture.append(source);
    }
    const image = node('img');
    image.alt = '';
    image.src = 'preview-echo/' + scene.image;
    picture.append(image);
    stage.style.setProperty('--ratio', scene.ratio || '16/9');
    stage.style.setProperty('--compact-ratio', scene.compactRatio || scene.ratio || '16/9');
    stage.replaceChildren(picture);
    const signs = [{tag: topic, rect: scene.reading, compact: scene.compactReading}, ...scene.neighbors];
    for (const sign of signs.filter(s => shelfTags.has(s.tag))) {
      const link = tagLink(sign.tag);
      link.className = 'front-sign';
      placeSign(link, sign.rect, sign.compact);
      stage.append(link);
    }

    $('#front-name').textContent = topic;
    const picks = posts.slice(0, 2).map(p => {
      const li = node('li');
      const link = node('a', '', p.title);
      link.href = 'preview-echo/?' + new URLSearchParams({topic, article: p.id}) + '#reading';
      li.append(node('small', '', p.source_name), link);
      return li;
    });
    $('#front-picks').replaceChildren(...picks);
    const enter = $('#front-enter');
    enter.textContent = '記事' + posts.length + '本を見る →';
    enter.href = url;
    for (const button of $('#shelf-switch').children) {
      button.setAttribute('aria-pressed', String(button.textContent === topic));
    }
  }
  for (const topic of topics) {
    const button = node('button', '', topic);
    button.type = 'button';
    button.addEventListener('click', () => displayShelf(topic));
    $('#shelf-switch').append(button);
  }
  displayShelf(topics.includes(previousVisit?.topic) ? previousVisit.topic : topics[0]);
  $('#storefront').hidden = false;
}
openStorefront();
