const fs=require('node:fs'),path=require('node:path');
const preview=process.argv.includes('--preview'),root=path.join(__dirname,'..');
const metadata=JSON.parse(fs.readFileSync(path.join(root,'events/christmas/content.json')));
const target=path.join(root,'christmas-build','web');fs.mkdirSync(target,{recursive:true});fs.cpSync(path.join(root,'developer-game'),target,{recursive:true});
for(const file of ['christmas-data.js','christmas.js','christmas-gameplay.js','christmas-scenery.js','ashfield-transit.js','winter-favicon.ico','winter-week-2.jpeg','winter-week-3.jpeg'])fs.copyFileSync(path.join(root,'events/christmas',file),path.join(target,file));
fs.writeFileSync(path.join(target,'christmas-config.js'),'window.SPARE_ROOM_CHRISTMAS='+JSON.stringify({enabled:true,snow:true,particleCount:90,startUTC:metadata.launchUTC})+';\n');
let html=fs.readFileSync(path.join(target,'index.html'),'utf8');html=html.replaceAll('v3.0.0','v3.5.0').replaceAll('ALPHA','WINTER DISPATCHES');
fs.copyFileSync(path.join(root,'events/christmas/winter-favicon.svg'),path.join(target,'winter-favicon.svg'));
html=html.replace(/<link\b[^>]*\brel=["'](?:shortcut )?icon["'][^>]*>/gi,'').replace('</head>','<link rel="icon" type="image/svg+xml" href="winter-favicon.svg"></head>');
fs.writeFileSync(path.join(target,'index.html'),html);
fs.writeFileSync(path.join(root,'christmas-build','release.json'),JSON.stringify({version:'3.5.0',tag:'v.3.5.0',prerelease:preview,robloxVersion:'3.7.0',startUTC:metadata.launchUTC,weeks:metadata.weeks.map(({week,title,opensUTC})=>({week,title,opensUTC})),preparedAt:new Date().toISOString()},null,2));
console.log('Built '+(preview?'explicit Christmas prerelease preview':'Christmas release candidate')+'. No publish performed.');

