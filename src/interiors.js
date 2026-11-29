/* Walkable floor plans use the same percentage coordinates as scene markers. */
(function(root){
 const rooms={
  cafe:[[23,35,37,45],[77,19,96,34]],
  school:[[43,21,60,30],[20,48,34,56]],
  bakery:[[47,27,72,39],[70,53,88,62]],
  shop:[[35,25,57,36],[72,30,92,40]],
  park:[[76,50,87,57],[15,26,31,34]],
  memory:[]
 };
 function canWalk(scene,x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<6||x>94||y<13||y>88)return false;
  return !(rooms[scene]||[]).some(([left,top,right,bottom])=>x>=left&&x<=right&&y>=top&&y<=bottom);
 }
 function move(scene,x,y,dx,dy,seconds){
  const distance=34*Math.min(Math.max(seconds,0),.05)/(Math.hypot(dx,dy)||1),nx=x+dx*distance,ny=y+dy*distance;
  if(canWalk(scene,nx,y))x=nx;
  if(canWalk(scene,x,ny))y=ny;
  return [x,y];
 }
 root.LUMINA_INTERIORS={rooms,canWalk,move};
})(typeof window==='undefined'?globalThis:window);
