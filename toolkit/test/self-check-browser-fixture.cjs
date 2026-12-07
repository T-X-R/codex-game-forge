// A deterministic subprocess protocol fixture, not a browser or gameplay acceptance.
const fs=require('node:fs');const path=require('node:path');const {fileURLToPath}=require('node:url');
const args=process.argv.slice(2),url=new URL(args.at(-1)),png=args.find(arg=>arg.startsWith('--screenshot=')).slice(13);
if(url.searchParams.has('bot')){
 const html=fs.readFileSync(fileURLToPath(url),'utf8'),bot=path.join(path.dirname(fileURLToPath(url)),'__studio_check_bot.js');
 if(!html.includes('__studio_check_bot.js')||!fs.readFileSync(bot,'utf8').includes('fixture bot'))process.exit(3);
}
const {crc32,deflateSync}=require('node:zlib');
function chunk(type,data){const name=Buffer.from(type),head=Buffer.alloc(4),tail=Buffer.alloc(4);head.writeUInt32BE(data.length);tail.writeUInt32BE(crc32(Buffer.concat([name,data])));return Buffer.concat([head,name,data,tail]);}
const header=Buffer.alloc(13);header.writeUInt32BE(1,0);header.writeUInt32BE(1,4);header[8]=8;header[9]=6;
fs.writeFileSync(png,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(Buffer.from([0,255,0,0,255]))),chunk('IEND',Buffer.alloc(0))]));
const input=url.searchParams.get('log')??'';
const crash=input.includes('ResponseCrash')?url.searchParams.has('trace'):input.includes('Crash');
const rows=[['ua','fixture subprocess'],['scene','0','play'],['playinput','2','ArrowRight'],['query',url.searchParams.get('stop')||'',url.searchParams.get('trace')||'',url.searchParams.get('quiet')||'',url.searchParams.get('bot')||''],['steptime','10','1','2'],['screen','10','play',url.searchParams.has('quiet')?'quiet':'action','drawn'],['done','10','play','stop','0.16','2']];
if(crash)rows.push(['crash','4','fixture crash']);
for(const row of rows)process.stderr.write('[1:CONSOLE(1)] "RUN|'+row.join('|')+'", source: fixture\n');
