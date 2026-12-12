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
