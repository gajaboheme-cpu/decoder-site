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
function wrapLines(ctx, text, maxW){
  var words = text.split(' '), line = '', lines = [], i;
  for (i = 0; i < words.length; i++){
    var t = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(t).width > maxW && line){ lines.push(line); line = words[i]; } else { line = t; }
  }
  if (line) lines.push(line);
  return lines;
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
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#BB9E51'; ctx.font = "500 26px 'Jost', Arial, sans-serif";
  spaced(ctx, (p.el + ' · ' + p.card).toUpperCase(), W / 2, 110, 7);

  var q = '“' + p.q + '”', al = r.alchemizing, hasAl = !!(al && al.from && al.to);
  var QLH = 58, TLH = 62, MAXW = 820, LIMIT = H - 140;
  var fromSizes = [42, 38, 34, 30], fSize = fromSizes[0], fLines = [], toLines = [], qLines = [], plateS = 620, last;
  ctx.font = "italic 50px 'Cormorant Garamond', Georgia, serif"; qLines = wrapLines(ctx, q, MAXW);
  if (hasAl){
    ctx.font = "italic 54px 'Cormorant Garamond', Georgia, serif"; toLines = wrapLines(ctx, al.to, MAXW);
    for (var fi = 0; fi < fromSizes.length; fi++){
      fSize = fromSizes[fi]; ctx.font = 'italic ' + fSize + "px 'Cormorant Garamond', Georgia, serif";
      fLines = wrapLines(ctx, al.from, MAXW); if (fLines.length <= 2) break;
    }
  }
  var fLH = Math.round(fSize * 1.2);
  function lastBaseline(ps){
    var qStart = 118 + ps + 212, qy = qStart + qLines.length * QLH;
    if (!hasAl) return qy;
    var ly = Math.max(qy + 14, qStart + 80), y1 = ly + 112 + fLines.length * fLH;
    return y1 + 92 + (toLines.length - 1) * TLH;
  }
  for (plateS = 620; plateS > 340; plateS -= 10){ if (lastBaseline(plateS) <= LIMIT) break; }
  var top = 118, pb = top + plateS;

  if (plate){ ctx.drawImage(plate, W/2 - plateS/2, top, plateS, plateS); }

  ctx.fillStyle = '#F5F1EA'; ctx.font = "120px 'IM Fell English', Georgia, serif";
  ctx.fillText(p.label, W / 2, pb + 90);

  ctx.fillStyle = '#BB9E51'; ctx.font = "500 23px 'Jost', Arial, sans-serif";
  spaced(ctx, ('The Alchemist at Work · ' + p.theme).toUpperCase(), W / 2, pb + 146, 5);

  ctx.fillStyle = '#D9C7A1'; ctx.font = "italic 50px 'Cormorant Garamond', Georgia, serif";
  var qStart = pb + 212;
  qLines.forEach(function(l, k){ ctx.fillText(l, W / 2, qStart + k * QLH); });
  var qy = qStart + qLines.length * QLH;

  if (hasAl){
    var ly = Math.max(qy + 14, qStart + 80);
    ctx.strokeStyle = 'rgba(187,158,81,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W/2 - 90, ly); ctx.lineTo(W/2 - 12, ly); ctx.moveTo(W/2 + 12, ly); ctx.lineTo(W/2 + 90, ly); ctx.stroke();
    ctx.fillStyle = '#BB9E51'; ctx.beginPath(); ctx.arc(W/2, ly, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#BB9E51'; ctx.font = "500 22px 'Jost', Arial, sans-serif";
    spaced(ctx, 'WHAT YOUR BODY IS ALCHEMIZING', W / 2, ly + 50, 5);
    ctx.fillStyle = 'rgba(245,241,234,.9)'; ctx.font = 'italic ' + fSize + "px 'Cormorant Garamond', Georgia, serif";
    fLines.forEach(function(l, k){ ctx.fillText(l, W / 2, ly + 112 + k * fLH); });
    var y1 = ly + 112 + fLines.length * fLH;
    ctx.fillStyle = '#BB9E51'; ctx.font = "500 24px 'Jost', Arial, sans-serif";
    spaced(ctx, 'INTO', W / 2, y1 + 22, 8);
    ctx.fillStyle = '#F5F1EA'; ctx.font = "italic 54px 'Cormorant Garamond', Georgia, serif";
    toLines.forEach(function(l, k){ ctx.fillText(l, W / 2, y1 + 92 + k * TLH); });
  }

  ctx.fillStyle = 'rgba(217,199,161,.75)'; ctx.font = "500 21px 'Jost', Arial, sans-serif";
  spaced(ctx, 'GAJA BOHÈME · GAJABOHEME.COM', W / 2, H - 76, 5);
  return cv;
}
