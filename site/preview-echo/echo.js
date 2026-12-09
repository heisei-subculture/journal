'use strict';
const $=s=>document.querySelector(s);
const news=(window.HEISEI_FEED?.posts || []).filter(p=>p.type==='news');
const byTopic=new Map();
for(const post of news){
  for(const tag of new Set(post.tags||[])){
    if(!byTopic.has(tag))byTopic.set(tag,[]);
    byTopic.get(tag).push(post);
  }
}
const mainTopics=['ケイゾク','ロングバケーション','モーニング娘。','M-1グランプリ','バトル・ロワイアル','プレイステーション'];
const index=[...new Set([...mainTopics,...[...byTopic.keys()].sort((a,b)=>byTopic.get(b).length-byTopic.get(a).length)])].filter(t=>byTopic.has(t));
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
let active='',activeId='',shown=5;
function path(topic,id){const p=new URLSearchParams({topic});if(id)p.set('article',id);return '?'+p.toString();}
function topicLink(topic,cls){const a=el('a',cls,topic);a.href=path(topic);a.dataset.topic=topic;return a;}
const featuredShops = new Map([
  ['ドラマの小道具','props'], ['刑事ドラマ','books']
]);
// Neighbors for articles that have only one tag.
const nearbyShelves = new Map([
  ['ゲームキューブ',['NINTENDO 64','プレイステーション']],
  ['Whiteberry',['紅白歌合戦','卒業ソング']],
  ['未満都市',['KinKi Kids','撮影現場']],
  ['ごくせん',['ドラマの小道具','撮影現場']],
  ['ゴスペラーズ',['アカペラ','作曲']],
  ['BUMP OF CHICKEN',['レコーディング','TRICERATOPS']]
]);
// Rectangles follow the printed signs: left, top, width and height in percent.
const shopScenes = new Map([
  ['ケイゾク', {
    featuredArticle:'review-20261130-keizoku-shibata',
    image:'aisle-wide.webp', compactImage:'aisle-compact.webp', ratio:'2.6', compactRatio:'4/3',
    extras:[[54,80,22],[83,80,22]], compactExtras:[[78,78,33],[80,15,31]],
    reading:[29.4,16,30.7,36.5], compactReading:[17,12,42,28.5],
    neighbors:[
      {tag:'中谷美紀', rect:[71,23,20.5,21.5], compact:[71,38,26.8,16.5]},
      {tag:'堤幸彦', rect:[9.3,53,25.3,26], compact:[13,56.3,37.5,27.5]}
    ]
  }],
  ['中谷美紀', {
    extras:[[17,79,23],[75,82,24]], compactExtras:[[17,80,28],[74,86,29]],
    image:'shop-nakatani.webp', reading:[28,11,49,33],
    neighbors:[{tag:'ケイゾク',rect:[9,30,17,16]}, {tag:'撮影現場',rect:[78,46,15,15]}]
  }],
  ['堤幸彦', {
    image:'shop-tsutsumi-complete.webp', reading:[34.4,20,40,29],
    neighbors:[{tag:'ケイゾク',rect:[17,29,17,17]}, {tag:'トリック',rect:[75,33,17,16]},
      {tag:'撮影現場',rect:[13,63.5,19.5,22.3]}, {tag:'SPEC',rect:[72.7,58,16.5,18.5]}]
  }],
  ['モーニング娘。', {
    image:'shop-musume.webp', reading:[26,19,45,25],
    neighbors:[
      {tag:'つんく♂',rect:[6,5,19,18]}, {tag:'保田圭',rect:[5,42,20,18]},
      {tag:'オーディション',rect:[78,7,19,25]}, {tag:'LOVEマシーン',rect:[77,49,21,16]}
    ]
  }],
  ['M-1グランプリ', {
    image:'shop-manzai.webp', reading:[28,16,39,34],
    neighbors:[
      {tag:'中川家',rect:[6,18,20,18]}, {tag:'笑い飯',rect:[3,51,23,20]},
      {tag:'漫才',rect:[76,17,20,20]}, {tag:'敗者復活',rect:[74,49,23,20]}
    ]
  }],
  ['石川梨華', {
    image:'shop-ishikawa.webp', reading:[28,12,41,31],
    neighbors:[
      {tag:'武道館',rect:[6,19,20,20]}, {tag:'オーディション',rect:[72,18,19,17]},
      {tag:'レコーディング',rect:[65,55,27,21]}
    ]
  }],
  ['トリック', {
    extras:[[18,81,24],[76,80,24]],
    image:'shop-trick.webp', reading:[32.3,15.8,35.3,30],
    neighbors:[{tag:'堤幸彦',rect:[8.3,34.3,20.5,21.6]}, {tag:'鬼束ちひろ',rect:[73.2,37,20,20.2]}]
  }],
  ['鬼束ちひろ', {
    extras:[[31,82,24],[66,82,24]], compactExtras:[[28,84,29],[64,85,29]],
    image:'shop-onitsuka.webp', featuredArticle:'review-20261205-t2',
    reading:[32,19,34.7,30],
    neighbors:[{tag:'トリック',rect:[5.3,35.3,22.5,22]}, {tag:'武道館',rect:[80,46,17.4,17.5]}]
  }],
  ['武道館', {
    extras:[[86,28,23]], compactExtras:[[85.5,28,24]],
    image:'shop-budokan.webp', reading:[30.7,4.7,41.2,36],
    neighbors:[
      {tag:'鬼束ちひろ',rect:[8,68.9,25.3,21.5]},
      {tag:'石川梨華',rect:[37.1,69.8,25.4,20.4]},
      {tag:'TRICERATOPS',rect:[64.7,69.7,31,21.6]}
    ]
  }]
]);
function placeSign(link, rect, compact = rect) {
  ['x','y','w','h'].forEach((key,i) => {
    link.style.setProperty('--'+key,rect[i]+'%');
    link.style.setProperty('--compact-'+key,compact[i]+'%');
  });
}
// Each slot is the center x, center y and width, in percent of the scene.
const arrangements = {
  corners:[[50,48,43],[18,82,26],[80,83,26],[21,15,25],[81,15,25]],
  left:[[27,50,42],[77,24,30],[26,84,25],[80,79,26],[24,16,23]],
  right:[[71,47,43],[20,24,26],[75,83,26],[21,78,28],[74,15,24]]
};
const shelfArrangements = new Map([
  ['モーニング娘。','left'], ['M-1グランプリ','corners'], ['SPEED','right']
]);
function arrangementFor(topic, category) {
  const categoryLayout = {
    '音楽':'right','アイドル':'left','ゲーム':'left','ドラマ':'right','ファッション':'left'
  };
  return arrangements[shelfArrangements.get(topic) || categoryLayout[category] || 'corners'];
}
function positionPop(link, slot, compact) {
  const [x,y,w] = slot;
  const [cx,cy,cw] = compact;
  link.style.setProperty('--pop-x',x+'%');
  link.style.setProperty('--pop-y',y+'%');
  link.style.setProperty('--pop-width',w+'%');
  link.style.setProperty('--compact-x',cx+'%');
  link.style.setProperty('--compact-y',cy+'%');
  link.style.setProperty('--compact-width',cw+'%');
  link.style.setProperty('--tilt',x<50?'-2deg':'2deg');
  return link;
}
const letteredPops = new Map([
  ['ケイゾク','keizoku'], ['堤幸彦','tsutsumi'], ['中谷美紀','nakatani'],
  ['トリック','trick'], ['鬼束ちひろ','onitsuka'], ['武道館','budokan']
]);
function makePrintedPop(topic, current) {
  const link = current ? el('a') : topicLink(topic);
  if (current) link.href = '#reading';
  link.className = 'printed-pop' + (current ? ' main-pop' : '');
  link.setAttribute('aria-label',topic+(current?'の棚の記事を読む':'の売り場へ'));
  const lettering = letteredPops.get(topic);
  if (lettering) {
    link.style.setProperty('--pop-art','url(pop-'+lettering+'.webp)');
    link.replaceChildren(el('span','pop-name',topic));
    return link;
  }
  const art = shelfArt.get(topic);
  if (art) link.style.setProperty('--pop-art','url('+art.replace('shelves/','pops/')+')');
  const [centerX,centerY,width] = typeof shelfCards === 'undefined' ? [50,45,66] : shelfCards.get(topic) || [50,45,66];
  const label = el('span','ink-label',topic);
  label.style.left = centerX+'%';
  label.style.top = centerY+'%';
  label.style.width = width+'%';
  const letters = Array.from(topic);
  const units = letters.reduce((sum,ch)=>sum+(/[ -~]/.test(ch)?0.62:1),0);
  const twoLines = units > 9;
  const lineUnits = twoLines ? Math.ceil(units/2)+1 : units;
  link.style.setProperty('--letter-size',Math.min(twoLines?12.5:22,(width-2)/lineUnits)+'cqw');
  link.replaceChildren(label);
  return link;
}
function shopImage(topic) {
  if (shopScenes.has(topic)) return shopScenes.get(topic).image;
  if (shelfArt.has(topic)) return shelfArt.get(topic);
  const posts = byTopic.get(topic);
  const category = posts[0].category;
  const scene = featuredShops.get(topic) || ({
    '音楽':'music', 'アイドル':'music', 'ドラマ':'film', '映画・マンガ':'film',
    'ゲーム':'props'
  })[category] || 'books';
  return 'shop-' + scene + '.webp';
}
function shopCard(topic) {
  const link = topicLink(topic,'shop-card');
  const image = el('img');
  image.src = shopImage(topic);
  image.alt = '';
  const label = el('span','shop-label',topic);
  label.append(el('small','',byTopic.get(topic).length+'本 ↗'));
  link.replaceChildren(image,label);
  return link;
}
function draw(){
  const params=new URLSearchParams(location.search);
  const topic=byTopic.has(params.get('topic'))?params.get('topic'):index[0];
  if(!topic){$('#topic').textContent='記事を準備中';return;}
  if(active!==topic){shown=5;}
  active=topic;const list=byTopic.get(topic);
  const scene = shopScenes.get(topic);
  const preferred = scene?.featuredArticle;
  const post=list.find(p=>p.id===params.get('article'))||list.find(p=>p.id===preferred)||list[0];
  activeId=post.id;
  $('#pick-title').textContent=post.title;
  $('#pick-source').textContent=post.source_name+'　↓';
  shown=Math.max(shown,list.indexOf(post)+1);
  const aisle = $('.aisle');
  aisle.classList.toggle('staged',Boolean(scene));
  $('#topic').textContent = topic;
  if (scene) {
    aisle.style.setProperty('--scene-image','url('+scene.image+')');
    aisle.style.setProperty('--compact-image','url('+(scene.compactImage || scene.image)+')');
    aisle.style.setProperty('--ratio',scene.ratio || '16/9');
    aisle.style.setProperty('--compact-ratio',scene.compactRatio || scene.ratio || '16/9');
  }
  $('.sign').style.backgroundImage = scene ? '' : 'url(' + shopImage(topic) + ')';
  $('#genres').textContent=[...new Set(list.map(p=>p.category))].join(' ／ ');
  $('#quantity').textContent=list.length+'本の記事';$('#position').textContent=(list.indexOf(post)+1)+' / '+list.length;
  const peers=new Map();
  for(const p of list){for(const t of p.tags||[]){if(t!==topic)peers.set(t,(peers.get(t)||0)+1);}}
  if (!peers.size) {
    for (const tag of nearbyShelves.get(topic) || []) {
      if (byTopic.has(tag)) peers.set(tag,0);
    }
  }
  const ranked = [...peers].sort((a,b)=>b[1]-a[1]).map(([tag])=>tag);
  const fixed = scene?.neighbors.filter(n=>byTopic.has(n.tag)) || [];
  const related = [...new Set([...fixed.map(n=>n.tag), ...ranked])].slice(0,4);
  $('#related').replaceChildren(...related.map(shopCard));
  let links;
  if (scene) {
    links = fixed.map(n=>{
      const link = topicLink(n.tag,'scene-link');
      link.replaceChildren(el('span','pop-name',n.tag+'の売り場へ'));
      placeSign(link,n.rect,n.compact);
      return link;
    });
    related.slice(fixed.length).forEach((tag,i)=>{
      const slot = scene.extras?.[i];
      if (!slot) return;
      const compact = scene.compactExtras?.[i] || [slot[0],slot[1],Math.min(31,slot[2]+5)];
      links.push(positionPop(makePrintedPop(tag,false),slot,compact));
    });
  } else {
    const slots = arrangementFor(topic,list[0].category);
    links = [topic,...related].map((tag,i)=>{
      const [x,y,w] = slots[i];
      const compact = [x,y,i===0?Math.min(51,w+8):Math.min(34,w+6)];
      return positionPop(makePrintedPop(tag,i===0),slots[i],compact);
    });
  }
  $('#aisle-links').replaceChildren(...links);
  if (scene) {
    const current = el('a','scene-link');
    current.href = '#reading';
    placeSign(current,scene.reading,scene.compactReading);
    current.setAttribute('aria-label',topic+'の棚の記事を読む');
    $('#aisle-links').append(current);
  }
  $('.branches').hidden=!related.length;
  const panel=$('#focus');const meta=el('div','meta');meta.append(el('b','',post.category),el('span','',post.source_name),el('time','','元記事 '+post.published_at.slice(0,10).replaceAll('-','/')));
  const tags=el('div','tags');tags.append(...(post.tags||[]).filter(t=>t!==topic).map(t=>topicLink(t,'topic-link')));
  const url=new URL(post.source_url);const src=el('a','source','元記事を読む ↗');src.href=url.href;src.target='_blank';src.rel='noopener noreferrer';
  panel.replaceChildren(meta,el('h3','',post.title),el('p','',post.summary),tags,src);
  const rows=list.slice(0,shown).map((p,i)=>{
    const b=el('button','row');b.setAttribute('aria-current',String(p===post));b.append(el('span','idx',String(i+1).padStart(2,'0')),el('span','',p.title),el('span','arrow',p===post?'●':'↗'));
    b.onclick=()=>{if(activeId!==p.id){history.pushState(null,'',path(active,p.id));draw();}if(matchMedia('(max-width:650px)').matches)$('#reading').scrollIntoView();};return b;
  });$('#entries').replaceChildren(...rows);$('#more').hidden=shown>=list.length;
}
function norm(s){return s.normalize('NFKC').toLowerCase();}
function drawIndex(){
  const q=norm($('#find').value.trim());const found=index.filter(t=>norm(t).includes(q)||byTopic.get(t).some(p=>q&&norm(p.title).includes(q)&&t===p.tags[0]));
  $('#themes').replaceChildren(...found.map(t=>{const a=topicLink(t);a.append(el('small','',byTopic.get(t).length+' 本'));return a;}));
  if(!found.length)$('#themes').textContent='該当するテーマがありません。';
}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-topic]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();if($('dialog').open)$('dialog').close();history.pushState(null,'',a.href);draw();$('#topic').focus({preventScroll:true});window.scrollTo(0,0);});
$('#open-index').onclick=()=>{$('#find').value='';drawIndex();$('dialog').showModal();$('#find').focus();};
$('#close').onclick=()=>$('dialog').close();$('#find').oninput=drawIndex;
$('#more').onclick=()=>{shown+=8;draw();};
window.addEventListener('popstate',draw);draw();
