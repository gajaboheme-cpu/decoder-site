/* Shared by index.html and card.html: direction data and the oracle card drawing. */
var DIR = {
  connect:{label:'Connect',card:'North',el:'Air',theme:'Belonging',q:'Can you stay connected without leaving yourself?',ghl:'NORTH'},
  shine:{label:'Shine',card:'East',el:'Fire',theme:'Illumination',q:'Can you express what’s true?',ghl:'EAST'},
  nourish:{label:'Nourish',card:'South',el:'Water',theme:'Restoration',q:'Can you receive?',ghl:'SOUTH'},
  release:{label:'Release',card:'West',el:'Earth',theme:'Liberation',q:'Can you let go?',ghl:'WEST'},
  expand:{label:'Expand',card:'Center',el:'Ether',theme:'Becoming',q:'Can you allow yourself to change?',ghl:'CENTER'}
};

function cardFontsReady(){
  var loads = ["120px 'IM Fell English'","italic 50px 'Cormorant Garamond'","500 26px 'Jost'"].map(function(f){ return document.fonts && document.fonts.load ? document.fonts.load(f) : Promise.resolve(); });
  return Promise.race([Promise.all(loads), new Promise(function(r){ setTimeout(r, 2500); })]);
}
function spaced(ctx, text, cx, y, gap){
  var w = 0, i, ws = [];
  for (i = 0; i < text.length; i++){ var m = ctx.measureText(text[i]).width; ws.push(m); w += m + (i < text.length - 1 ? gap : 0); }
  var x = cx - w / 2; ctx.textAlign = 'left';
  for (i = 0; i < text.length; i++){ ctx.fillText(text[i], x, y); x += ws[i] + gap; }
  ctx.textAlign = 'center';
}
function wrapText(ctx, text, cx, y, maxW, lh){
  var words = text.split(' '), line = '', lines = [], i;
  for (i = 0; i < words.length; i++){
    var t = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(t).width > maxW && line){ lines.push(line); line = words[i]; } else { line = t; }
  }
  if (line) lines.push(line);
  lines.forEach(function(l, k){ ctx.fillText(l, cx, y + k * lh); });
  return y + lines.length * lh;
}
function loadPlate(key){
  return new Promise(function(res){
    var im = new Image(); var done = false;
    var fin = function(v){ if (!done){ done = true; res(v); } };
    im.onload = function(){ fin(im); }; im.onerror = function(){ fin(null); };
    setTimeout(function(){ fin(null); }, 4000);
    im.src = '/plates/' + key + '.webp';
  });
}
function buildCard(r, plate){
  var p = DIR[r.primary];
  var W = 1080, H = 1440, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var ctx = cv.getContext('2d');
  var g = ctx.createRadialGradient(W/2, H*0.3, 80, W/2, H*0.4, H*0.85);
  g.addColorStop(0, '#36533F'); g.addColorStop(.55, '#2F4A38'); g.addColorStop(1, '#243B2D');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(187,158,81,.55)'; ctx.lineWidth = 2; ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.strokeStyle = 'rgba(187,158,81,.3)'; ctx.lineWidth = 1.5; ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#BB9E51'; ctx.font = "500 26px 'Jost', Arial, sans-serif";
  spaced(ctx, (p.el + ' · ' + p.card).toUpperCase(), W / 2, 110, 7);

  if (plate){ ctx.drawImage(plate, W/2 - 310, 118, 620, 620); }

  ctx.fillStyle = '#F5F1EA'; ctx.font = "120px 'IM Fell English', Georgia, serif";
  ctx.fillText(p.label, W / 2, 828);

  ctx.fillStyle = '#BB9E51'; ctx.font = "500 23px 'Jost', Arial, sans-serif";
  spaced(ctx, ('The Alchemist at Work · ' + p.theme).toUpperCase(), W / 2, 884, 5);

  ctx.fillStyle = '#D9C7A1'; ctx.font = "italic 50px 'Cormorant Garamond', Georgia, serif";
  var qy = wrapText(ctx, '“' + p.q + '”', W / 2, 950, 800, 58);

  var al = r.alchemizing;
  if (al && al.from && al.to){
    var ly = Math.max(qy + 14, 1030);
    ctx.strokeStyle = 'rgba(187,158,81,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W/2 - 90, ly); ctx.lineTo(W/2 - 12, ly); ctx.moveTo(W/2 + 12, ly); ctx.lineTo(W/2 + 90, ly); ctx.stroke();
    ctx.fillStyle = '#BB9E51'; ctx.beginPath(); ctx.arc(W/2, ly, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#BB9E51'; ctx.font = "500 22px 'Jost', Arial, sans-serif";
    spaced(ctx, 'WHAT YOUR BODY IS ALCHEMIZING', W / 2, ly + 50, 5);
    ctx.fillStyle = 'rgba(245,241,234,.9)'; ctx.font = "italic 42px 'Cormorant Garamond', Georgia, serif";
    var y1 = wrapText(ctx, al.from, W / 2, ly + 112, 800, 50);
    ctx.fillStyle = '#BB9E51'; ctx.font = "500 24px 'Jost', Arial, sans-serif";
    spaced(ctx, 'INTO', W / 2, y1 + 22, 8);
    ctx.fillStyle = '#F5F1EA'; ctx.font = "italic 54px 'Cormorant Garamond', Georgia, serif";
    wrapText(ctx, al.to, W / 2, y1 + 92, 800, 62);
  }

  ctx.fillStyle = 'rgba(217,199,161,.75)'; ctx.font = "500 21px 'Jost', Arial, sans-serif";
  spaced(ctx, 'GAJA BOHÈME · GAJABOHEME.COM', W / 2, H - 76, 5);
  return cv;
}
