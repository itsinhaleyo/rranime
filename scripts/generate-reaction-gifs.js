// Generate the original animated character portraits used by episode reactions.
const fs = require('fs');
const path = require('path');

const output = path.join(__dirname, '..', 'src', 'public', 'reactions');
fs.mkdirSync(output, { recursive: true });
const palette = [
  [0,0,0], [29,25,42], [63,43,73], [109,65,110], [163,88,129],
  [219,130,155], [255,180,177], [255,215,185], [255,235,210],
  [255,248,230], [48,81,119], [67,124,169], [99,191,206],
  [165,230,226], [235,250,239], [159,48,69], [234,69,88],
  [255,112,104], [255,172,92], [255,213,98], [255,238,154],
  [65,55,100], [103,79,154], [155,111,194], [214,169,223],
  [41,107,85], [64,166,117], [135,215,140], [236,249,186],
  [92,67,58], [177,111,79], [244,173,112]
];
const variants = {
  peak: [21,23,19], mid: [10,11,12], crying: [21,22,12],
  sus: [25,26,27], angry: [15,16,19], good: [10,11,27],
  funny: [22,23,19], shocked: [10,12,19], wholesome: [3,4,24]
};
const width = 96, height = 96;

function drawFrame(kind, frame) {
  const pixels = new Uint8Array(width * height);
  const phase = frame * Math.PI / 5;
  const bob = Math.round(Math.sin(phase) * (['angry','shocked','funny'].includes(kind) ? 3 : 2));
  const put = (x,y,c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < width && y < height) pixels[y*width+x] = c; };
  const ellipse = (x,y,rx,ry,c) => { for (let j=Math.floor(y-ry); j<=y+ry; j++) for (let i=Math.floor(x-rx); i<=x+rx; i++) if (((i-x)/rx)**2+((j-y)/ry)**2<=1) put(i,j,c); };
  const poly = (points,c) => {
    const ys=points.map(p=>p[1]);
    for(let y=Math.floor(Math.min(...ys)); y<=Math.max(...ys); y++) {
      const xs=[];
      for(let i=0,j=points.length-1;i<points.length;j=i++) {
        const [ax,ay]=points[i], [bx,by]=points[j];
        if ((ay>y)!==(by>y)) xs.push(ax+(y-ay)*(bx-ax)/(by-ay));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i+1<xs.length;i+=2) for(let x=Math.ceil(xs[i]);x<=xs[i+1];x++) put(x,y,c);
    }
  };
  const line = (x1,y1,x2,y2,c,r=1) => { const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1); for(let i=0;i<=n;i++) ellipse(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,r,r,c); };
  const star = (x,y,r,c) => poly([[x,y-r],[x+r*.28,y-r*.27],[x+r,y],[x+r*.28,y+r*.25],[x,y+r],[x-r*.25,y+r*.25],[x-r,y],[x-r*.25,y-r*.25]],c);
  const heart = (x,y,r,c) => { ellipse(x-r*.4,y-r*.25,r*.55,r*.55,c); ellipse(x+r*.4,y-r*.25,r*.55,r*.55,c); poly([[x-r*.9,y],[x+r*.9,y],[x,y+r]],c); };
  const [hair,light,accent]=variants[kind];
  // Hair silhouette, shoulders, face and layered fringe.
  ellipse(48,43+bob,32,37,1); ellipse(48,43+bob,30,35,hair);
  poly([[15,42+bob],[19,72+bob],[11,88],[31,80],[48,88],[78,79],[85,87],[76,49+bob]],1);
  poly([[18,43+bob],[23,71+bob],[15,83],[33,76],[48,83],[76,75],[81,82],[73,44+bob]],hair);
  ellipse(48,88,32,16,1); ellipse(48,89,29,14,accent);
  poly([[37,72+bob],[59,72+bob],[62,84],[48,92],[34,83]],1);
  poly([[39,71+bob],[57,71+bob],[58,82],[48,88],[38,82]],6);
  ellipse(25,52+bob,5,8,6); ellipse(71,52+bob,5,8,6);
  ellipse(48,49+bob,24,29,1); ellipse(48,48+bob,23,28,7);
  ellipse(48,51+bob,20,24,8);
  poly([[18,43+bob],[20,27+bob],[30,13+bob],[49,8+bob],[65,14+bob],[77,28+bob],[78,43+bob],[68,36+bob],[64,27+bob],[59,39+bob],[51,29+bob],[42,41+bob],[39,29+bob],[28,43+bob],[25,36+bob]],1);
  poly([[20,39+bob],[23,26+bob],[32,15+bob],[49,11+bob],[63,16+bob],[74,29+bob],[76,39+bob],[68,32+bob],[64,23+bob],[58,36+bob],[51,25+bob],[42,37+bob],[39,25+bob],[28,39+bob],[25,32+bob]],hair);
  line(30,25+bob,42,17+bob,light,2); line(44,16+bob,53,15+bob,light,1);
  const blink = frame===8 && !['shocked','peak'].includes(kind);
  const closed = blink || kind==='funny' || kind==='wholesome';
  if (closed) {
    for (const x of [36,60]) { line(x-5,52+bob,x,49+bob,1,1.4); line(x,49+bob,x+5,52+bob,1,1.4); }
  } else {
    const wide = kind==='shocked' || kind==='peak';
    for (const x of [36,60]) {
      ellipse(x,50+bob,6,wide?8:6,1); ellipse(x,51+bob,5,wide?7:5,9);
      ellipse(x+(kind==='sus'?2:0),51+bob,3,wide?6:5,accent);
      ellipse(x+(kind==='sus'?2:0),50+bob,1.5,3,1); ellipse(x-1,48+bob,1.4,1.4,9);
    }
  }
  if(kind==='angry' || kind==='sus') { line(29,42+bob,40,45+bob,1,1.5); line(55,45+bob,66,41+bob,1,1.5); }
  ellipse(31,59+bob,4,2,5); ellipse(65,59+bob,4,2,5);
  if (['peak','funny','good'].includes(kind)) { ellipse(48,62+bob,7,5,1); ellipse(48,64+bob,5,2,16); line(43,60+bob,53,60+bob,9,1); }
  else if(kind==='shocked') { ellipse(48,63+bob,5,7,1); ellipse(48,66+bob,3,3,16); }
  else if(kind==='angry') { poly([[41,65+bob],[44,60+bob],[53,60+bob],[56,65+bob]],1); line(44,63+bob,53,63+bob,9,1); }
  else if(kind==='wholesome') { line(43,61+bob,48,64+bob,1,1); line(48,64+bob,53,61+bob,1,1); }
  else line(43,63+bob,53,62+bob,1,1.2);
  const drift=Math.round(Math.sin(phase)*3);
  if(kind==='peak') { star(13,24+drift,7,19); star(82,18-drift,6,20); star(86,42+drift,3,19); }
  if(kind==='good') { star(15,28+drift,5,19); star(80,30-drift,5,20); }
  if(kind==='crying') for(const x of [35,61]) { ellipse(x,58+bob+((frame*2)%7),2.5,6,11); ellipse(x-1,57+bob+((frame*2)%7),1,3,13); }
  if(kind==='sus') { ellipse(76,40+drift,3,6,11); ellipse(75,38+drift,1.5,3,13); }
  if(kind==='angry') { line(74,22+drift,79,24+drift,16,2); line(79,24+drift,81,19+drift,16,2); line(80,29+drift,85,27+drift,16,2); }
  if(kind==='mid') { line(77,21+drift,84,21+drift,12,1.5); line(79,26+drift,86,26+drift,12,1.5); }
  if(kind==='funny') { star(13,32+drift,4,19); star(82,34-drift,4,19); }
  if(kind==='shocked') { line(78,18+drift,82,10+drift,19,2); line(84,22+drift,91,18+drift,19,2); }
  if(kind==='wholesome') { heart(15,27+drift,6,16); heart(81,23-drift,7,17); heart(87,39+drift,3,16); }
  return pixels;
}

function encodeGif(kind) {
  const out=[]; const byte=n=>out.push(n&255); const word=n=>{byte(n);byte(n>>8);};
  const ascii=s=>{for(const ch of s) byte(ch.charCodeAt(0));};
  ascii('GIF89a'); word(width); word(height); byte(0xf4); byte(0); byte(0);
  for(const rgb of palette) for(const c of rgb) byte(c);
  byte(0x21); byte(0xff); byte(11); ascii('NETSCAPE2.0'); byte(3); byte(1); word(0); byte(0);
  for(let frame=0;frame<10;frame++) {
    byte(0x21); byte(0xf9); byte(4); byte(0x09); word(8); byte(0); byte(0);
    byte(0x2c); word(0); word(0); word(width); word(height); byte(0); byte(5);
    const data=drawFrame(kind,frame), compressed=[]; let bits=0, count=0;
    const code=n=>{bits|=n<<count;count+=6;while(count>=8){compressed.push(bits&255);bits>>>=8;count-=8;}};
    for(let i=0;i<data.length;i++) { if(i%24===0) code(32); code(data[i]); }
    code(33); if(count) compressed.push(bits&255);
    for(let i=0;i<compressed.length;i+=255) { const block=compressed.slice(i,i+255); byte(block.length); out.push(...block); }
    byte(0);
  }
  byte(0x3b); return Buffer.from(out);
}
for(const kind of Object.keys(variants)) fs.writeFileSync(path.join(output, `${kind}.gif`), encodeGif(kind));
