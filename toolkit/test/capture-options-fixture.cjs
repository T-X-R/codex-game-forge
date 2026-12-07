// Node protocol fixture: validates process/query plumbing, not actual browser/game behavior.
const fs=require('node:fs'),path=require('node:path'),{fileURLToPath}=require('node:url'),{crc32,deflateSync}=require('node:zlib');
const args=process.argv.slice(2),url=new URL(args.at(-1)),q=url.searchParams,source=path.dirname(fileURLToPath(url));
const profile=args.find(arg=>arg.startsWith('--user-data-dir=')).slice(16),shot=args.find(arg=>arg.startsWith('--screenshot=')).slice(13);
if(fs.existsSync(path.join(source,'evidence','private.txt')))throw Error('Copied evidence into replay');
const countFile=path.join(profile,'fixture-count'),count=fs.existsSync(countFile)?Number(fs.readFileSync(countFile,'utf8'))+1:1;fs.writeFileSync(countFile,String(count));
const row=(...cells)=>process.stderr.write('[1:CONSOLE(1)] "RUN|'+cells.join('|')+'", source: fixture\n');
row('parameters',JSON.stringify({query:Object.fromEntries(q),size:args.find(arg=>arg.startsWith('--window-size=')),wait:args.find(arg=>arg.startsWith('--virtual-time-budget=')),profile,count}));
const log=q.get('log')??'';
if(log.includes('Unavailable')){row('not_assessed','fixture no hooks');row('done','0','-','no hooks');process.exit(0);}
function chunk(type,data){const name=Buffer.from(type),head=Buffer.alloc(4),tail=Buffer.alloc(4);head.writeUInt32BE(data.length);tail.writeUInt32BE(crc32(Buffer.concat([name,data])));return Buffer.concat([head,name,data,tail]);}
const header=Buffer.alloc(13);header.writeUInt32BE(1,0);header.writeUInt32BE(1,4);header[8]=8;header[9]=6;
fs.writeFileSync(shot,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(Buffer.from([0,Number(q.get('seed'))%256,0,0,255]))),chunk('IEND',Buffer.alloc(0))]));
row('state','10','play','PRIVATE_STATE');row('screen','10','play','abc','drawn');row('done','10','play','stop','0.16','2');
if(log.includes('Crash'))row('crash','4','fixture crash');if(log.includes('Counted'))row('uncaught','2');
if(q.has('audio'))row('audio',q.get('audio'),'-4','0','-12','10','2');
