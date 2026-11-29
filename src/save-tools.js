/* Portable, versioned backups. The game and the across-week atlas stay separate. */
const LUMINA_BACKUP_FORMAT='lumina-cafe-backup-v1';
const BACKUP_SCENES=new Set(['town','cafe','school','bakery','shop','park','memory']);
const backupObject=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const backupText=value=>typeof value==='string'&&value.length<=1000;

function createBackup(state,atlas){
 return JSON.stringify({format:LUMINA_BACKUP_FORMAT,exportedAt:new Date().toISOString(),game:state,atlas});
}

function readBackup(text){
 if(typeof text!=='string'||text.length>8_000_000)throw Error('備份檔超過大小限制');
 let bundle;
 try{bundle=JSON.parse(text)}catch{throw Error('備份檔不是有效的 JSON')}
 if(!backupObject(bundle)||bundle.format!==LUMINA_BACKUP_FORMAT)throw Error('備份格式或版本不相符');
 const game=bundle.game;
 if(!backupObject(game)||!Number.isInteger(game.day)||game.day<1||game.day>7||!BACKUP_SCENES.has(game.scene)||typeof game.finished!=='boolean'||!Number.isFinite(game.energy)||game.energy<0||game.energy>100||!Number.isFinite(game.money)||game.money<0||!Number.isInteger(game.eventSerial)||game.eventSerial<0)throw Error('七日進度資料不完整');
 for(const key of ['events','links','journal','principles','helped','met','memoryClues','entries','choiceSeen','cafeSpecialDays','shopFoodDays','shopCareDays','schoolReviewDays','schoolClassDays','parkPathDays','parkGardenDays'])if(!Array.isArray(game[key])||game[key].length>1000)throw Error(`存檔中的 ${key} 資料無效`);
 for(const key of ['storyFlags','arcFlags','arcToday','arcDrafts','weekProjects','npcMemory','npcTalk','npcActionFlags','npcTrust','storyOffer'])if(!backupObject(game[key]))throw Error(`存檔中的 ${key} 資料無效`);
 for(const key of ['jointFlags','jointDrafts'])if(game[key]!==undefined&&!backupObject(game[key]))throw Error(`存檔中的 ${key} 資料無效`);
 for(const key of ['npcMemory','npcTalk'])if(!Object.values(game[key]).every(value=>Array.isArray(value)&&value.length<=1000&&value.every(backupObject)))throw Error(`存檔中的 ${key} 紀錄無效`);
 if(!Object.values(game.arcFlags).every(backupObject)||!game.events.every(backupObject)||!game.links.every(backupObject)||!game.entries.every(backupObject))throw Error('事件與行程紀錄無效');
 if(!Array.isArray(bundle.atlas)||bundle.atlas.length>5000||!bundle.atlas.every(entry=>backupObject(entry)&&backupText(entry.id)&&backupText(entry.title)&&backupText(entry.choice)&&['event','arc','confidence','joint','ending'].includes(entry.kind)&&Number.isInteger(entry.day)&&entry.day>=1&&entry.day<=7))throw Error('已讀圖鑑資料無效');
 const atlas=bundle.atlas.map(entry=>({id:entry.id.slice(0,64),title:entry.title.slice(0,100),scene:backupText(entry.scene)?entry.scene.slice(0,20):'',owner:backupText(entry.owner)?entry.owner.slice(0,20):'',partner:backupText(entry.partner)?entry.partner.slice(0,20):'',choice:entry.choice.slice(0,240),outcome:backupText(entry.outcome)?entry.outcome.slice(0,360):'',success:entry.success===true,day:entry.day,kind:entry.kind}));
 return {game,atlas,exportedAt:backupText(bundle.exportedAt)?bundle.exportedAt:''};
}

function backupSummary(bundle){return `第 ${bundle.game.day} 天${bundle.game.finished?'（已結束）':''}、${bundle.game.events.length} 筆事件、${bundle.atlas.length} 個已讀分支`}
window.LUMINA_SAVE_TOOLS={format:LUMINA_BACKUP_FORMAT,createBackup,readBackup,backupSummary};
