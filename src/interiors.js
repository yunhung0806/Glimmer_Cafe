/* Pixel rooms: furniture footprints paint the map and define collision. */
(function (root) {
 const cols=32,rows=18,tile=32,width=cols*tile,height=rows*tile;
 const colors={
  cafe:{floor:'#a77d59',light:'#b18963',joint:'#865f45',wall:'#edcda8',edge:'#71503f',accent:'#b95352'},
  school:{floor:'#bdb996',light:'#c8c4a4',joint:'#989679',wall:'#dce5d1',edge:'#63816e',accent:'#6b9f87'},
  bakery:{floor:'#e1c99d',light:'#ecd5aa',joint:'#c5aa80',wall:'#f5e2b9',edge:'#ab704c',accent:'#d68c52'},
  shop:{floor:'#b8bb9e',light:'#c7c9ad',joint:'#929b7e',wall:'#dce2bd',edge:'#577d61',accent:'#83a76c'},
  park:{floor:'#80b071',light:'#8cbd7c',joint:'#699760',wall:'#a5ce90',edge:'#497a59',accent:'#d9ca9f'},
  memory:{floor:'#88829e',light:'#9790aa',joint:'#6b6681',wall:'#c2bad0',edge:'#625d7e',accent:'#c4a0bb'}
 };
 // All entries are [kind, column, row, width, height]. Every painted object occupies these tiles.
 const layouts={
  cafe:[['window',4,3,7,1],['table',7,5,3,2],['chair',6,5,1,1],['chair',10,5,1,1],['table',16,4,3,2],['chair',19,4,1,1],['counter',24,4,7,3],['machine',27,3,2,1],['shelf',27,11,4,4],['plant',3,5,2,2],['plant',23,13,2,2]],
  school:[['board',23,3,7,3],['teacher',24,7,5,2],['desk',8,7,3,2],['desk',14,7,3,2],['desk',8,11,3,2],['desk',15,11,3,2],['books',27,11,3,4],['notes',10,14,3,1],['plant',3,4,2,2]],
  bakery:[['bread',8,5,6,2],['bread',8,10,5,2],['oven',24,3,6,5],['prep',17,12,5,2],['shelf',27,10,3,4],['plant',3,4,2,2]],
  shop:[['shelf',8,4,4,3],['shelf',8,10,4,3],['produce',24,5,6,3],['checkout',24,12,6,2],['fridge',18,3,4,3],['notice',13,3,3,1],['plant',3,4,2,2]],
  park:[['tree',2,2,3,3],['tree',27,2,3,3],['tree',2,9,2,2],['pond',15,5,4,3],['bench',24,9,4,2],['flowers',7,10,3,2],['flowers',20,4,2,2],['tools',18,14,3,1]],
  memory:[['window',4,3,6,1],['table',12,5,4,2],['photo',25,4,3,2],['books',27,11,3,3],['plant',4,5,2,2]]
 };
 const rooms=Object.fromEntries(Object.keys(layouts).map(scene=>{
  const solid=Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>(x===0&&!(y>=13&&y<=15))||x===cols-1||y===rows-1||(scene!=='park'&&y<3)));
  for(const [,x,y,w,h] of layouts[scene])for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++)solid[row][col]=true;
  return [scene,{solid,furniture:layouts[scene],colors:colors[scene],door:[0,13,1,3]}];
 }));
 function canWalk(scene,x,y){
  const room=rooms[scene];if(!room||!Number.isFinite(x)||!Number.isFinite(y))return false;
  const px=x*width/100,py=y*height/100;
  for(const ox of [-6,6])for(const oy of [-5,0]){
   const col=Math.floor((px+ox)/tile),row=Math.floor((py+oy)/tile);
   if(col<0||row<0||col>=cols||row>=rows||room.solid[row][col])return false;
  }
  return true;
 }
 function nearestWalkable(scene,x,y){
  if(canWalk(scene,x,y))return [x,y];
  let nearest=[15,75],distance=Infinity;
  for(let row=3;row<rows-1;row++)for(let col=1;col<cols-1;col++){
   const point=[(col+.5)/cols*100,(row+.65)/rows*100];
   if(!canWalk(scene,...point))continue;
   const d=Math.hypot(point[0]-x,point[1]-y);
   if(d<distance){nearest=point;distance=d}
  }
  return nearest;
 }
 function move(scene,x,y,dx,dy,seconds){
  const distance=118*Math.min(Math.max(seconds,0),.05)/(Math.hypot(dx,dy)||1);
  const nx=x+dx*distance/width*100,ny=y+dy*distance/height*100;
  if(canWalk(scene,nx,y))x=nx;
  if(canWalk(scene,x,ny))y=ny;
  return [x,y];
 }
 const rect=(ctx,color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const dark='#463c37',wood='#8c6549',woodLight='#d2a77b',glass='#a5cdd0';
 function furniture(ctx,item,room){
  const [kind,col,row,spanX,spanY]=item,x=col*tile,y=row*tile,w=spanX*tile,h=spanY*tile;
  rect(ctx,'#34373555',x+6,y+8,w-4,h-4);
  rect(ctx,room.colors.edge,x,y,w-4,h-6);
  rect(ctx,wood,x+4,y+4,w-12,h-14);
  if(['table','counter','teacher','desk','prep','checkout','bench'].includes(kind)){
   rect(ctx,woodLight,x+5,y+5,w-14,8);rect(ctx,dark,x+7,y+h-14,w-18,4);
  }
  if(kind==='table'){
   rect(ctx,'#e8dac0',x+12,y+18,17,17);rect(ctx,'#6a4535',x+16,y+22,9,9);
   rect(ctx,'#e8dac0',x+w-32,y+23,16,16);rect(ctx,'#6a4535',x+w-28,y+27,8,8);
   rect(ctx,'#ead5ab',x+w/2-7,y+h-19,14,5);
  }
  if(kind==='chair'){
   rect(ctx,'#d9b58a',x+4,y+4,w-12,h-11);
   rect(ctx,dark,x+7,y+8,w-18,5);
  }
  if(kind==='counter'){
   rect(ctx,'#e6cfab',x+12,y+20,71,37);
   rect(ctx,'#b7774b',x+17,y+24,60,18);
   for(let c=0;c<3;c++){rect(ctx,'#f3dfbd',x+20+c*17,y+28,13,9);rect(ctx,'#90593d',x+23+c*17,y+31,7,5)}
   rect(ctx,'#45525a',x+w-72,y+16,49,45);
   rect(ctx,'#c6cfca',x+w-64,y+21,35,28);
   rect(ctx,'#39423f',x+w-57,y+28,8,5);
   rect(ctx,'#f0dbc1',x+w-49,y+45,18,8);
   rect(ctx,'#795546',x+91,y+h-33,w-119,6);
  }
  if(kind==='teacher'||kind==='desk'){
   rect(ctx,'#f5e8c9',x+15,y+18,28,23);rect(ctx,'#bc876a',x+19,y+23,18,3);
   rect(ctx,'#4d6470',x+w-28,y+19,6,28);
  }
  if(kind==='prep'){
   rect(ctx,'#e8d3ad',x+17,y+17,52,25);
   rect(ctx,'#aa7248',x+23,y+23,40,10);
   rect(ctx,'#eee1b5',x+w-46,y+26,20,15);
  }
  if(kind==='checkout'){
   rect(ctx,'#485b55',x+18,y+17,39,30);rect(ctx,'#d9d8af',x+22,y+20,27,12);
   rect(ctx,'#e6ceb0',x+w-55,y+22,34,22);
  }
  if(kind==='bench')for(let r=17;r<h-12;r+=12)rect(ctx,'#c39560',x+9,y+r,w-24,6);
  if(['shelf','books','bread','produce'].includes(kind)){
   for(let r=13;r<h-6;r+=19){rect(ctx,dark,x+7,y+r,w-19,4);for(let c=14;c<w-16;c+=18)
    rect(ctx,kind==='bread'?'#efc572':kind==='produce'?'#dca55f':kind==='books'?'#bd8892':'#b1b67b',x+c,y+r-9,11,8)}
  }
  if(kind==='window'){rect(ctx,glass,x+8,y+5,w-22,h-16);rect(ctx,'#f0dfb9',x+w/2-3,y+4,6,h-15)}
  if(kind==='board'){rect(ctx,'#28483d',x+9,y+8,w-24,h-27);rect(ctx,'#e5ddab',x+22,y+24,w-54,3)}
  if(kind==='machine'){rect(ctx,'#b8c2c5',x+10,y+5,w-25,h-17);rect(ctx,'#423b39',x+17,y+10,8,6)}
  if(kind==='oven'){rect(ctx,'#ada69a',x+10,y+12,w-27,h-27);rect(ctx,'#414447',x+20,y+26,w-48,h-60);rect(ctx,'#dc9a62',x+28,y+42,w-68,8)}
  if(kind==='fridge'){rect(ctx,'#c5d9cf',x+12,y+9,w-30,h-24);rect(ctx,'#f0ebd4',x+19,y+18,4,23)}
  if(kind==='pond'){rect(ctx,'#a7c6af',x+8,y+8,w-21,h-22);rect(ctx,'#508c9e',x+15,y+15,w-35,h-36)}
  if(['plant','tree','flowers'].includes(kind)){
   rect(ctx,'#75583f',x+w/2-6,y+h-20,12,14);
   for(const [dx,dy] of [[-17,13],[3,8],[15,19],[-4,26]])rect(ctx,kind==='flowers'?'#eaba78':'#519862',x+w/2+dx,y+dy,14,13);
  }
  if(['notice','notes','photo'].includes(kind)){rect(ctx,'#eee4bf',x+9,y+7,w-25,h-19);rect(ctx,'#bf8370',x+19,y+15,w-47,3)}
 }
 const residentColors={hao:'#607c9b',ning:'#8d7898',yu:'#d99667',an:'#6d976b',mei:'#a07856',gran:'#a59b91'};
 function resident(ctx,object){
  const x=Math.round(object.x*width/100),y=Math.round(object.y*height/100);
  rect(ctx,'#29373077',x-10,y-3,20,5);
  rect(ctx,'#354258',x-7,y-10,6,10);rect(ctx,'#354258',x+2,y-10,6,10);
  rect(ctx,residentColors[object.id]||'#748579',x-10,y-27,20,18);
  rect(ctx,'#eac29c',x-8,y-40,16,14);
  rect(ctx,object.id==='gran'?'#c6c5bb':'#353340',x-9,y-43,18,7);
  rect(ctx,dark,x-4,y-33,2,2);rect(ctx,dark,x+3,y-33,2,2);
 }
 function draw(canvas,scene,x,y,direction,frame,objects=[]){
  const room=rooms[scene],ctx=canvas.getContext?.('2d');if(!room||!ctx)return;
  ctx.imageSmoothingEnabled=false;
  const p=room.colors;
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const px=col*tile,py=row*tile;
   if(scene!=='park'&&row<3){rect(ctx,row%2?p.wall:p.edge,px,py,tile,tile);if(row===2)rect(ctx,p.edge,px,py+26,tile,6)}
   else{rect(ctx,(row+col)%2?p.floor:p.light,px,py,tile,tile);rect(ctx,p.joint,px,py+30,tile,2);if(col%3===0)rect(ctx,p.joint,px,py+3,2,12)}
  }
  if(scene==='park'){
   rect(ctx,p.accent,0,13*tile,30*tile,2*tile);rect(ctx,p.accent,13*tile,3*tile,3*tile,12*tile);
   rect(ctx,p.edge,0,height-tile,width,tile);
  }else{
   rect(ctx,p.edge,0,0,tile,height);rect(ctx,p.edge,width-tile,0,tile,height);
   rect(ctx,p.edge,0,height-tile,width,tile);rect(ctx,p.accent,tile,13*tile,5*tile,3*tile);
  }
  rect(ctx,'#473e3a',0,13*tile,tile,3*tile);
  rect(ctx,scene==='park'?'#c5a277':'#a57856',6,13*tile+6,tile-8,3*tile-12);
  rect(ctx,'#f1ddb4',tile-11,14*tile+6,4,4);
  if(scene==='cafe'){
   rect(ctx,'#604438',12*tile,19,8*tile,55);rect(ctx,'#d5ac77',12*tile+6,25,8*tile-12,6);
   rect(ctx,'#eee1c2',15*tile+18,32,38,25);rect(ctx,'#895b45',15*tile+23,36,27,16);
   rect(ctx,'#eee1c2',15*tile+55,37,7,12);
   for(const col of [7,17,26]){rect(ctx,'#594139',col*tile+13,80,5,30);rect(ctx,'#f2d28a',col*tile+3,108,26,7)}
  }
  if(scene==='school'){
   rect(ctx,'#f3e9c9',14*tile,26,64,52);rect(ctx,'#668978',14*tile+9,34,46,36);
   rect(ctx,'#f3e9c9',16*tile+27,42,12,12);
   for(const col of [5,9,19]){rect(ctx,'#709886',col*tile,27,45,48);rect(ctx,'#d4e5d1',col*tile+6,33,33,34)}
  }
  if(scene==='bakery'){
   rect(ctx,'#9b674d',13*tile,26,8*tile,52);rect(ctx,'#f8e3b2',13*tile+12,37,8*tile-24,22);
   for(const col of [16,18]){rect(ctx,'#d9985b',col*tile,38,38,20);rect(ctx,'#f0c478',col*tile+5,34,28,12)}
  }
  if(scene==='shop'){
   rect(ctx,'#4b7965',11*tile,23,9*tile,56);
   for(let i=0;i<5;i++){rect(ctx,'#f4e5c0',11*tile+13+i*52,34,37,32);rect(ctx,'#a7b77d',11*tile+20+i*52,44,23,10)}
  }
  for(const item of room.furniture)furniture(ctx,item,room);
  for(const object of objects)if(object.type==='npc')resident(ctx,object);
  root.LUMINA_TILEMAP?.drawActor?.(ctx,x*width/100,y*height/100,direction,frame);
 }
 root.LUMINA_INTERIORS={cols,rows,tile,width,height,rooms,canWalk,nearestWalkable,move,draw};
})(typeof window==='undefined'?globalThis:window);
