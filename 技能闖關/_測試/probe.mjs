// 快速看一頁：node probe.mjs A1 practice 2500
import { serve, launch, sleep, SHOTS } from './lib.mjs';
const [code = 'A1', mode = 'practice', ms = '2500'] = process.argv.slice(2);
const server = await serve(); const B = await launch();
try {
  const p = await B.page(`http://127.0.0.1:8802/${code}/#${mode}`);
  await sleep(+ms);
  await p.shot(`probe_${code}_${mode}`);
  console.log(await p.eval('JSON.stringify(window.KQLevel?{mode:KQLevel.mode,idx:KQLevel.idx,pos:KQLevel.pos,steps:KQLevel.steps()}:null)'));
} finally { console.log(B.errors.join('\n')); await B.close(); server.close(); console.log(SHOTS); }
