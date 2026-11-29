import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={};context.window=context;
vm.runInNewContext(fs.readFileSync(new URL('../src/save-tools.js',import.meta.url),'utf8'),context);
const tools=context.LUMINA_SAVE_TOOLS;
const sample=()=>({day:3,scene:'cafe',finished:false,energy:80,money:65,eventSerial:2,
 events:[{id:'event-1',day:1,title:'雨天借傘',choice:'借傘',owner:'hao',success:true}],links:[],journal:[],principles:[],helped:[],met:[],memoryClues:[],entries:[],choiceSeen:[],
 cafeSpecialDays:[],shopFoodDays:[],shopCareDays:[],schoolReviewDays:[],schoolClassDays:[],parkPathDays:[],parkGardenDays:[],
 storyFlags:{rain:{day:1,choice:'借傘',success:true}},arcFlags:{},arcToday:{},arcDrafts:{},weekProjects:{},npcMemory:{},npcTalk:{},npcActionFlags:{},npcTrust:{},storyOffer:{}});

test('a portable backup preserves the current week and observed branches',()=>{
 const game=sample(),atlas=[{id:'rain',title:'雨天借傘',scene:'cafe',owner:'hao',choice:'借傘',outcome:'許浩走到車站。',success:true,day:1,kind:'event'}];
 const restored=tools.readBackup(tools.createBackup(game,atlas));
 assert.equal(restored.game.storyFlags.rain.choice,'借傘');
 assert.equal(restored.atlas[0].outcome,'許浩走到車站。');
 assert.match(tools.backupSummary(restored),/第 3 天.*1 筆事件.*1 個已讀分支/);
});
test('damaged or incompatible backups cannot replace a game',()=>{
 const valid=JSON.parse(tools.createBackup(sample(),[]));
 for(const bad of ['{',JSON.stringify({...valid,format:'unknown'}),JSON.stringify({...valid,game:{...valid.game,day:99}}),JSON.stringify({...valid,game:{...valid.game,npcMemory:{hao:'broken'}}}),JSON.stringify({...valid,atlas:[{id:'rain',title:'x',choice:'x',day:99,kind:'event'}]})])assert.throws(()=>tools.readBackup(bad));
});
test('portable backups retain a shared story and accept earlier files without shared fields',()=>{
 const game=sample();game.day=4;game.jointFlags={'hao-ning':{day:4,title:'窗邊的第一步',people:['hao','ning'],first:'先問子寧',choice:'陪兩人寫',outcome:'留下一張紙。',success:true,acted:true}};
 const atlas=[{id:'joint-hao-ning',title:'窗邊的第一步',scene:'cafe',owner:'hao',partner:'ning',choice:'陪兩人寫',outcome:'留下一張紙。',success:true,day:4,kind:'joint'}];
 const loaded=tools.readBackup(tools.createBackup(game,atlas));assert.equal(loaded.atlas[0].partner,'ning');assert.equal(loaded.game.jointFlags['hao-ning'].success,true);
 assert.equal(tools.readBackup(tools.createBackup(sample(),[])).game.jointFlags,undefined);
});
test('portable backups retain unlocked ending entries',()=>{
 const game=sample();game.day=7;game.finished=true;game.ending={id:'dawn',title:'下一個清晨'};
 const atlas=[{id:'ending-dawn',title:'下一個清晨',scene:'',owner:'',choice:'完成七日故事',outcome:'小鎮迎來新的一天。',success:true,day:7,kind:'ending'}];
 const restored=tools.readBackup(tools.createBackup(game,atlas));
 assert.equal(restored.atlas[0].kind,'ending');
 assert.equal(restored.atlas[0].outcome,'小鎮迎來新的一天。');
});
