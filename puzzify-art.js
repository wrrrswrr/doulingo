const puzzifyFont='"Noto Sans TC",Nunito,"Microsoft JhengHei","PingFang TC",system-ui,sans-serif';

let puzzifyPaper;
function puzzifyGrain(){
 if(puzzifyPaper)return puzzifyPaper;
 puzzifyPaper=document.createElement("canvas");
 puzzifyPaper.width=puzzifyPaper.height=140;
 const ctx=puzzifyPaper.getContext("2d"),texture=ctx.createImageData(140,140);
 let seed=18791;
 for(let i=0;i<texture.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const ink=seed&128?255:0;
  texture.data[i]=texture.data[i+1]=texture.data[i+2]=ink;
  texture.data[i+3]=(seed>>>24)%23;
 }
 ctx.putImageData(texture,0,0);
 return puzzifyPaper;
}

function puzzifyArt(ctx,index,x,y,width,height,{banner=false}={}) {
 const [a,b]=puzzifyPeople[index].colors;
 const ink="#161426",paper="#fff3db";
 const scaleY=height/(banner?275:320),scaleX=banner?scaleY:width/360;
 const left=(360-width/scaleX)/2,right=360-left,span=right-left;
 ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();
 ctx.translate(x-left*scaleX,y-(banner?22.5*scaleY:0));ctx.scale(scaleX,scaleY);
 const rect=(x,y,w,h,color,r=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()};
 const backdrop=color=>rect(left,0,span,320,color);
 const oval=(x,y,rx,ry,color,rotation=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,2*Math.PI);ctx.fill()};
 const path=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()};
 const line=(x1,y1,x2,y2,color,weight=2)=>{ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
 const type=(value,x,y,size,color=ink)=>{ctx.font=`900 ${size}px ${puzzifyFont}`;ctx.fillStyle=color;ctx.fillText(value,x,y)};
 const token=(x,y,r,color)=>{oval(x,y,r,r,color);oval(x,y,r*.67,r*.67,ink);oval(x,y,r*.56,r*.56,color)};
 const paperPage=(x,y,w,h,color=paper)=>{rect(x,y,w,h,color,4);for(let n=1;n<6;n++)line(x+12,y+14*n,x+w-(n%2?15:25),y+14*n,ink+"60",2)};
 backdrop(a);
 path([[left,0],[right,0],[right,238-right*102/360],[left,238-left*102/360]],b);
 switch(index){
  case 0:
   for(let i=0;i<12;i++)token((i*61)%350,19+(i*83)%205,7+i%4*2,b);
   path([[46,105],[106,76],[315,85],[276,130]],paper);
   path([[46,105],[276,130],[272,245],[48,223]],a);
   path([[276,130],[315,85],[317,208],[272,245]],"#624833");
   path([[46,105],[109,80],[128,129],[18,146]],"#d1ab76");
   oval(169,235,84,22,ink);oval(169,223,79,19,"#d7ded9");oval(169,223,64,11,"#849085");token(180,222,8,b);
   break;
  case 1:
   rect(22,38,316,240,"#194d41",36);rect(58,91,244,133,a,16);rect(157,61,63,29,ink,10);rect(171,68,35,12,a,5);
   for(let i=0;i<14;i++){const x=69+i%7*32,y=119+Math.floor(i/7)*70;oval(x,y,13,10,"#bc6950",i);oval(x,y,4,4,paper)}
   rect(82,91,13,134,"#7d5029");rect(265,91,13,134,"#7d5029");rect(201,191,124,39,paper,6);type("ONE WAY",215,217,15);type("資產已轉移",28,263,19,paper);
   break;
  case 2:
   backdrop("#182a46");oval(183,232,150,52,a+"77");oval(183,232,113,31,a+"40");
   for(let i=0;i<32;i++)line(i*47%365,9+i*31%232,i*47%365-8,33+i*31%232,a+"75",2);
   path([[87,203],[118,160],[154,170],[189,123],[214,149],[250,158],[276,203],[237,228],[189,219],[157,242],[127,217]],b);
   path([[123,207],[153,179],[168,203],[194,161],[238,183],[217,218],[187,204],[150,226]],"#babede");
   path([[120,184],[154,170],[189,123],[201,138],[171,191]],"#fff9ea");
   break;
  case 3:
   backdrop("#26273a");for(let r=112;r>=36;r-=19){ctx.strokeStyle=a+"85";ctx.lineWidth=2;ctx.beginPath();ctx.arc(173,145,r,0,7);ctx.stroke()}
   for(let i=0;i<7;i++)oval(70+i*35,216-Math.abs(3-i)*5,21,57,i%2?a:"#fff0a5",(i-3)*.27);
   rect(82,242,182,22,b,8);paperPage(254,50,80,123);type("待確認",266,153,15,"#aa3746");
   break;
  case 4:
   backdrop("#231d2a");for(let stripe=Math.floor(left/35)*35;stripe<right;stripe+=35)rect(stripe,0,4,320,"#69455b");
   rect(108,32,143,232,"#e6aa65");rect(117,40,126,218,ink);
   path([[117,40],[201,65],[201,237],[117,258]],"#7f313b");rect(153,99,30,72,"#a44a4e",2);token(189,170,6,paper);
   path([[202,237],[243,258],[306,289],[162,289]],"#eca45b");rect(243,200,84,45,"#152431",7);oval(264,223,10,10,b);oval(310,223,10,10,b);
   break;
  case 5:
   backdrop("#1b1528");path([[45,0],[230,270],[130,265],[119,0]],a+"88");path([[330,0],[146,256],[251,267],[250,0]],b+"77");
   oval(175,177,79,79,"#a48bd9");for(let y=116;y<243;y+=17)for(let x=110;x<247;x+=17)if((x-175)**2+(y-177)**2<73**2)rect(x-6,y-6,13,13,(x+y)%5<2?"#eae9ff":"#6555ae",2);
   rect(240,24,100,39,b,6);type("EXIT ↗",249,51,21);path([[24,228],[335,271],[335,285],[24,244]],"#f9dc54");
   break;
  case 6:
   backdrop("#442139");path([[150,0],[220,0],[340,320],[33,320]],"#a7435c");
   for(let i=0;i<6;i++){rect(35+i*58,213+(i%2)*39,5,52,"#dcac62");oval(37+i*58,213+(i%2)*39,9,9,"#f8ce76")}
   ctx.save();ctx.translate(171,141);ctx.rotate(-.09);rect(-125,-77,250,154,paper,9);rect(-113,-65,226,130,a,8);line(-105,-54,105,-54,"#ae8051");type("NOT INVITED",-96,10,26,b);ctx.restore();
   break;
  case 7:
   rect(18,48,323,242,"#243a57",20);path([[26,202],[87,137],[300,138],[340,229],[35,230]],a);
   oval(126,162,57,27,paper,-.1);oval(126,159,41,22,"#fffaf3",-.1);paperPage(214,105,87,116);type("✓",229,195,37,"#2b776e");
   oval(75,86,21,21,b);line(75,86,75,72,ink,2);line(75,86,87,93,ink,2);rect(51,213,266,14,"#345274");
   break;
  case 8:
   backdrop("#3b3732");rect(31,76,287,184,a,15);rect(37,57,115,37,a,9);paperPage(49,96,198,137,"#e4d7bf");
   token(218,146,34,b);token(287,174,33,b);line(246,159,265,167,"#95b4ac",8);rect(70,153,133,54,"#a74f72",6);type("被告",108,190,32,"#fff0de");
   for(let i=0;i<7;i++)type("✦",39+i*42,49+i*23%45,22,"#ff92ae");
   break;
  case 9:
   rect(15,20,331,278,"#fcf8dd",24);oval(147,150,101,93,"#507341");
   for(let i=0;i<12;i++){const angle=i*2.4;oval(146+Math.cos(angle)*27,151+Math.sin(angle)*29,70-i*2,24+i%3*3,i%2?a:"#79aa4f",angle)}
   rect(213,169,116,92,b,6);type("品質合格",222,188,15);for(let i=0;i<21;i++)rect(223+i*4,200,i%3?2:3,43,ink);
   break;
  case 10:
   backdrop("#39414d");ctx.save();ctx.rotate(-.39);
   for(let i=Math.floor(left/40)-2;i<Math.ceil(right/40)+6;i++)rect(i*40,banner?left-80:10,18,banner?490-left*2:400,a);
   ctx.restore();
   rect(42,45,276,232,"#343b42",19);oval(175,147,52,51,"#858f99");oval(156,130,12,12,"#afb6bd");rect(211,118,55,19,b,9);line(253,124,273,94,a,5);
   rect(112,221,135,35,a,6);type("禁止移動",130,246,22);break;
  case 11:
   backdrop("#372e50");for(let i=0;i<10;i++)rect(i*36,67+i*11%130,32,180,a+"55");path([[151,204],[212,204],[352,320],[12,320]],"#514163");
   oval(177,171,49,79,"#b8be67",.12);for(let i=0;i<22;i++)oval(145+i*37%62,114+i*13%106,3+i%3,5,a);
   path([[116,231],[132,201],[147,218],[187,221],[222,203],[230,244],[190,267],[143,262]],"#c8c68d");token(47,270,27,b);line(32,271,64,271,paper);line(46,251,46,287,paper);break;
  case 12:
   backdrop("#353e67");paperPage(34,80,94,164,"#f8e3d7");paperPage(234,57,93,158,"#d8dced");
   ctx.fillStyle=a;
   ctx.fill(new Path2D("M180 229C174 229 165 221 150 209C124 188 101 170 101 141C101 112 120 95 143 95C160 95 173 105 180 117C187 105 200 95 217 95C240 95 259 112 259 141C259 170 236 188 210 209C195 221 186 229 180 229Z"));
   ctx.save();ctx.strokeStyle="#f3c8dc";ctx.lineWidth=5;ctx.lineCap="round";
   ctx.stroke(new Path2D("M117 132Q124 111 144 111"));ctx.restore();
   line(32,262,321,262,"#d0b6c8",2);[[39,245],[105,222],[156,247],[202,228],[253,205],[311,222]].forEach(([x,y],i,arr)=>{if(i)line(...arr[i-1],x,y,"#f8cdea",4);oval(x,y,5,5,"#f8cdea")});
   break;
  case 13:
   backdrop("#2d4e99");rect(31,26,298,151,"#9dd2e9",12);oval(249,102,29,29,"#ffe4a2");oval(85,79,42,12,"#e6eff4");oval(149,121,55,11,"#e6eff4");
   line(181,26,181,174,b,8);rect(left,237,span,83,"#b59d8c");rect(80,155,181,94,a,13);rect(103,175,142,25,"#222d4d",7);rect(111,186,58,8,"#80c6b6",2);paperPage(131,208,79,71);type("3%",183,194,14,paper);
   break;
  case 14:
   ["#f883b8","#ffb843","#f0eb63","#7de0ac","#81b5f6",a].forEach((color,i)=>{ctx.strokeStyle=color;ctx.lineWidth=12;ctx.beginPath();ctx.arc(180,221,143-i*13,Math.PI,2*Math.PI);ctx.stroke()});
   path([[94,140],[172,119],[263,143],[179,181]],"#dac6ff");path([[94,140],[179,181],[179,269],[94,240]],"#7d57cb");path([[179,181],[263,143],[263,235],[179,269]],b);type("?",200,230,61,"#fff4c2");type("✦",60,97,38,paper);type("✦",282,110,31,paper);
   break;
 }
 ctx.save();
 if(!banner){
  ctx.strokeStyle=(index===4||index===5||index===11||index===12)?"#fff5e76a":"#17162951";
  ctx.lineWidth=1;
  ctx.setLineDash([1,3]);
  ctx.strokeRect(11.5,11.5,337,297);
 }
 ctx.globalAlpha=.5;ctx.fillStyle=ctx.createPattern(puzzifyGrain(),"repeat");ctx.fillRect(left,0,span,320);
 ctx.restore();ctx.restore();
}

function puzzifySymbol(ctx,kind,x,y,size,light,dark) {
 ctx.save();ctx.translate(x,y);ctx.scale(size/200,size/200);ctx.fillStyle=light;
 if(kind==="cover"){
  const puzzle=new Path2D("M25 37 H81 C69 3 131 3 119 37 H175 V92 C209 80 209 142 175 130 V180 H118 C128 144 72 144 83 180 H25 Z");
  const piece=(left,top,scale,angle,color,outline)=>{
   ctx.save();ctx.translate(left,top);ctx.rotate(angle);ctx.scale(scale,scale);
   if(outline){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke(puzzle)}
   else{ctx.fillStyle=color;ctx.fill(puzzle)}
   ctx.restore();
  };
  ctx.save();ctx.translate(100,100);ctx.rotate(-.28);ctx.fillStyle=dark;
  for(let i=-4;i<=4;i++)ctx.fillRect(-79,i*12,158,1.25);
  ctx.restore();
  piece(81,50,.59,.17,dark,true);
  piece(13,22,.88,.05,dark,false);
  piece(18,15,.88,.05,light,false);
  piece(0,113,.39,-.27,"#f38c9c",false);
  ctx.fillStyle=dark;ctx.beginPath();ctx.arc(149,33,4,0,2*Math.PI);ctx.arc(157,24,3,0,2*Math.PI);ctx.fill();
 }else if(kind==="aura"){
  ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(79,100,68,0,7);ctx.fill();ctx.fillStyle=dark;ctx.beginPath();ctx.arc(122,102,66,0,7);ctx.fill();
 }else if(kind==="favorite"){
  ctx.translate(100,100);ctx.rotate(-.3);
  ctx.beginPath();ctx.arc(0,0,90,0,Math.PI*2);ctx.fillStyle="#1f1740";ctx.fill();
  for(const radius of [83,76,66,57,48]){
   ctx.strokeStyle=light+"70";ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,radius,.1,5.7);ctx.stroke();
  }
  ctx.fillStyle=light;ctx.beginPath();ctx.arc(0,0,37,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#ff89b0";ctx.beginPath();ctx.roundRect(40,-77,72,28,5);ctx.fill();
 }else if(kind==="genre"){
  ctx.translate(100,100);ctx.rotate(-.18);
  for(const [i,height] of [55,92,144,119,176,122,83,63].entries()){
   ctx.fillStyle=i%2?light:dark;
   ctx.beginPath();ctx.roundRect(i*22-83,-height/2,15,height,7.5);ctx.fill();
  }
 }else if(kind==="love"){
  ctx.translate(100,92);ctx.rotate(-.2);
  const heart=new Path2D("M0 79C-31 51-89 11-85 -25-80 -63-32-76 0 -43 31-76 80-63 85-25 89 11 30 51 0 79Z");
  ctx.fillStyle=light+"30";ctx.fill(heart);
  ctx.strokeStyle=light;ctx.lineWidth=6;ctx.stroke(heart);
  ctx.strokeStyle="#f5ddd0";ctx.lineWidth=5;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-43,2);ctx.lineTo(-14,2);ctx.lineTo(0,-18);ctx.lineTo(16,22);ctx.lineTo(29,2);ctx.lineTo(45,2);ctx.stroke();
 }else if(kind==="special"){
  ctx.translate(100,100);ctx.rotate(.26);
  ctx.strokeStyle=light;ctx.lineWidth=3;
  for(const radius of [36,57,77]){ctx.beginPath();ctx.arc(0,0,radius,-.15,Math.PI*1.75);ctx.stroke()}
  ctx.fillStyle="#f5d392";ctx.beginPath();ctx.roundRect(-12,-12,24,24,5);ctx.fill();
  ctx.fillStyle=light;ctx.beginPath();ctx.arc(63,-49,9,0,Math.PI*2);ctx.fill();
 }else{
  ctx.translate(100,100);for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.fillRect(22,-4,70-i%3*12,8)}ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,0,20,0,7);ctx.fill();
 }
 ctx.restore();
}
