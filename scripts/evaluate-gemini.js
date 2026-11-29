import {readFileSync} from 'node:fs';
import {dialogueMode, resolveDialogue} from '../src/dialogue.js';

if(dialogueMode()!=='Gemini'){
  console.error('請先在伺服器環境設定 GEMINI_API_KEY。未發送任何請求。');
  process.exit(1);
}

const cases=JSON.parse(readFileSync(new URL('../tests/gemini-cases.json',import.meta.url),'utf8'));
const scenes={hao:'cafe',ning:'school',yu:'bakery',an:'park',mei:'shop',gran:'town'};
let passed=0;
for(const item of cases){
  const result=await resolveDialogue({person:item.person,input:item.input,context:{scene:scenes[item.person],day:1,energy:100}});
  if(result.mode!=='Gemini'){
    console.error(`${item.id}: Gemini 未回應，評估已停止。請檢查模型、連線及配額。`);
    process.exitCode=1;
    break;
  }
  const {tags,evidence}=result.assessment;
  const correct=result.intent===item.intent && (item.require||[]).every(tag=>tags.includes(tag))
    && (!item.noTags||!tags.length) && (!item.requireEvidence||(evidence.length>=2&&item.input.includes(evidence)));
  if(correct)passed++;
  console.log(`${correct?'PASS':'FAIL'} ${item.id} | ${result.intent} | ${tags.join('、')||'無標籤'}`);
}
console.log(`通過 ${passed}/${cases.length} 題`);
if(passed!==cases.length)process.exitCode=1;
