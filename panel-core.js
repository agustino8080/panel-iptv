/* panel-core.js — Lógica compartida para todas las páginas de categoría */
(function(){
  var SEED     = window.SEED     || [];
  var CAT      = window.CAT      || 'general';
  var TITLE    = window.PAGE_TITLE || 'Panel';
  var NEED_PIN = window.NEED_PIN || false;
  var SEED_VER = window.SEED_VER || 1;

  var KEY   = 'embed_' + CAT + '_items';
  var VKEY  = 'embed_' + CAT + '_v';
  var PKEY  = 'tino_adult_until';
  var XKEY  = 'tino_proxy';
  var COKEY = 'tino_proxy_custom';
  var PIN   = '123456';
  var TTL   = 24 * 60 * 60 * 1000;

  var HLS_CDN    = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
  var MPEGTS_CDN = 'https://cdn.jsdelivr.net/npm/mpegts.js@1.7.3/dist/mpegts.js';
  var VERCEL     = 'https://proxy-sage-nine-88.vercel.app/api/proxy?url=';
  var JTAMAYO    = 'https://proxyjtamayo.vercel.app/api/proxy?url=';
  var PROXY09    = 'https://proxy09-azure.vercel.app/api/proxy?url=';
  var TV661918   = 'https://tv.661918.xyz/proxy?url=';

  /* ---------- CSS ---------- */
  var css = document.createElement('style');
  css.textContent = [
    ':root{--bg:#0a0f14;--panel:#121a22;--line:#22303c;--text:#e6eef5;--muted:#8aa0b2;--accent:#00f2ff;--danger:#ff5d6c;--ok:#39d98a;--warn:#ffb74d;color-scheme:dark}',
    '*{box-sizing:border-box}',
    'body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:20px}',
    '.wrap{max-width:1100px;margin:0 auto}',
    '.back{display:inline-block;margin-bottom:12px;color:var(--accent);text-decoration:none;font-size:14px;font-weight:600}',
    '.back:hover{text-decoration:underline}',
    'h1{font-size:1.5rem;margin:0 0 4px}',
    'p.sub{margin:0 0 18px;color:var(--muted)}',
    '.box{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px}',
    'label{display:block;font-weight:600;margin-bottom:6px}',
    'input[type=text],input[type=password],select,textarea{width:100%;background:#0b1218;color:var(--text);border:1px solid var(--line);border-radius:8px;padding:10px;font:13px/1.4 ui-monospace,Menlo,Consolas,monospace}',
    'input[type=text],input[type=password],select{font-family:inherit;font-size:15px;margin-bottom:12px}',
    'textarea{min-height:120px;resize:vertical}',
    'input:focus,textarea:focus,select:focus,button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}',
    '.row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;align-items:center}',
    'button{background:var(--accent);color:#001316;border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer;font-size:14px}',
    'button.sec{background:transparent;color:var(--text);border:1px solid var(--line)}',
    'button.del{background:transparent;color:var(--danger);border:1px solid var(--danger);padding:6px 10px;font-size:12px}',
    'button.copy{background:transparent;color:var(--accent);border:1px solid var(--accent);padding:6px 10px;font-size:12px}',
    '.url-display{font-size:11px;color:var(--muted);word-break:break-all;margin-top:8px;padding:6px 8px;background:rgba(0,0,0,0.25);border-radius:6px;font-family:monospace;max-height:60px;overflow-y:auto;user-select:text}',
    'button:hover{filter:brightness(1.1)}',
    '#msg{margin-top:10px;color:var(--muted);min-height:1.4em}',
    '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:18px;margin-top:14px}',
    '.item{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px}',
    '.head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}',
    '.head strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.head div{display:flex;gap:6px}',
    '.empty{color:var(--muted);text-align:center;padding:30px 0}',
    '.tino{position:relative;background:#000;border-radius:10px;overflow:hidden}',
    '.tino video{display:block;width:100%;aspect-ratio:16/9;background:#000}',
    '.tino .url-overlay{position:absolute;top:0;left:0;right:0;background:rgba(0,0,0,0.75);color:var(--accent);font-size:10px;padding:4px 8px;font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all;max-height:48px;overflow-y:auto;z-index:5;user-select:text;cursor:text;border-bottom:1px solid rgba(0,242,255,0.2)}',
    '.st{font-size:12px;color:var(--muted);padding:6px 8px;border-top:1px solid var(--line);background:#0d141b}',
    '.st.bad{color:var(--danger)}',
    '.lock{background:var(--panel);border:1px dashed var(--line);border-radius:12px;padding:18px;margin-top:14px;max-width:520px}',
    '.lock strong{display:block;font-size:1rem;margin-bottom:6px}',
    '.lock p{margin:0 0 14px;color:var(--muted);font-size:13.5px}',
    '.lock .row{margin-top:0}',
    '.lock input{margin-bottom:0}',
    '#pinMsg{margin-top:10px;font-size:13.5px;color:var(--muted);min-height:1.3em}',
    '#pinMsg.bad{color:var(--danger)}',
    '#pinMsg.ok{color:var(--ok)}',
    '.proxybox{margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}',
    '.note{font-size:12.5px;color:var(--muted);margin:6px 0 0}',
    'h2.section{font-size:1.15rem;margin:24px 0 0;padding-bottom:8px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:12px}',
    'h2.section span.count{font-size:12.5px;color:var(--muted);font-weight:400}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- HTML structure ---------- */
  var pinHTML = NEED_PIN ? [
    '<div id="lock" class="lock">',
    '<strong>Zona restringida</strong>',
    '<p>Introduce la clave para ver este panel. Válida 24 horas.</p>',
    '<div class="row"><input type="password" id="pin" inputmode="numeric" placeholder="Clave" autocomplete="off" style="max-width:200px"><button id="unlock">Desbloquear</button></div>',
    '<div id="pinMsg"></div>',
    '</div>'
  ].join('') : '';

  document.body.innerHTML = [
    '<div class="wrap">',
    '<a href="index.html" class="back">← Volver al inicio</a>',
    '<h1>' + TITLE + '</h1>',
    '<p class="sub">Pega el código de un canal o reproductor y se agrega al panel. Se guardan en este navegador.</p>',
    '<div class="box">',
    '<label for="name">Nombre (opcional)</label>',
    '<input type="text" id="name" placeholder="Si lo dejas vacío se toma del comentario INICIO CANAL">',
    '<label for="code">Código embed</label>',
    '<textarea id="code" placeholder="Pega aquí el HTML, iframe o script..." spellcheck="false"></textarea>',
    '<div class="row">',
    '<button id="add">Agregar canal</button>',
    '<button class="sec" id="clear">Limpiar</button>',
    '<button class="sec" id="export">Exportar todo</button>',
    '<button class="sec" id="reseed">Restaurar ' + SEED.length + ' canales</button>',
    '<button class="sec" id="wipe">Borrar todos</button>',
    '</div>',
    '<div id="msg"></div>',
    '<div class="proxybox">',
    '<label for="proxy">Proxy de salida</label>',
    '<select id="proxy">',
    '<option value="none">Directo (sin proxy)</option>',
    '<option value="jtamayo">Proxy jtamayo (Vercel)</option>',
    '<option value="proxy09">Proxy azure09 (Vercel)</option>',
    '<option value="tv661918">Proxy tv.661918.xyz</option>',
    '<option value="vercel">Vercel Edge (antiguo)</option>',
    '<option value="corsproxy">corsproxy.io</option>',
    '<option value="custom">Personalizado</option>',
    '</select>',
    '<input type="text" id="proxyCustom" placeholder="https://mi-proxy/?url={url}" style="display:none">',
    '<p class="note">Casi todos los enlaces son HTTP. Si abres desde HTTPS, usa proxy. Desde disco o http:// funciona directo.</p>',
    '</div>',
    '</div>',
    pinHTML,
    '<h2 class="section">' + TITLE + ' <span class="count" id="count"></span></h2>',
    '<div id="grid" class="grid"></div>',
    '</div>'
  ].join('\n');

  /* ---------- Element refs ---------- */
  var items = [];
  var grid       = document.getElementById('grid');
  var msg        = document.getElementById('msg');
  var countEl    = document.getElementById('count');
  var proxySel   = document.getElementById('proxy');
  var proxyCustom= document.getElementById('proxyCustom');
  var lock       = document.getElementById('lock');
  var pinMsg     = document.getElementById('pinMsg');

  /* ---------- Utilidades ---------- */
  function say(t){ msg.textContent = t; }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); say('URL copiada.'); }catch(e){ say('No se pudo copiar.'); }
    document.body.removeChild(ta);
  }

  function makeCode(name, url){
    return '<!-- INICIO CANAL: ' + name + ' -->\n<div class="tino" data-url="' + esc(url) + '"></div>\n<!-- FIN CANAL: ' + name + ' -->';
  }

  function seedItems(){
    return SEED.map(function(r){ return {name:r[0], code:makeCode(r[0], r[1])}; });
  }

  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify(items)); localStorage.setItem(VKEY, String(SEED_VER)); }catch(e){}
  }

  function load(){
    try{
      var sv = parseInt(localStorage.getItem(VKEY)||'0',10);
      if(sv !== SEED_VER){ localStorage.removeItem(KEY); localStorage.setItem(VKEY,String(SEED_VER)); return null; }
      var raw = JSON.parse(localStorage.getItem(KEY)||'null');
      if(Array.isArray(raw)&&raw.length) return raw.map(function(it){return{name:it.name||'Canal',code:it.code||''};});
    }catch(e){}
    return null;
  }

  /* ---------- Proxy ---------- */
  var proxyMode = localStorage.getItem(XKEY)||(location.protocol==='https:'?'jtamayo':'none');
  var proxyTpl  = localStorage.getItem(COKEY)||'';
  function proxied(url){
    if(proxyMode==='jtamayo') return JTAMAYO+encodeURIComponent(url);
    if(proxyMode==='proxy09') return PROXY09+encodeURIComponent(url);
    if(proxyMode==='tv661918') return TV661918+encodeURIComponent(url);
    if(proxyMode==='vercel') return VERCEL+encodeURIComponent(url);
    if(proxyMode==='corsproxy') return 'https://corsproxy.io/?url='+encodeURIComponent(url);
    if(proxyMode==='custom'){ if(!proxyTpl) return url; return proxyTpl.indexOf('{url}')>-1?proxyTpl.replace('{url}',encodeURIComponent(url)):proxyTpl+encodeURIComponent(url); }
    return url;
  }

  /* ---------- Carga de librerías ---------- */
  var scripts={};
  function loadScript(src,cb){
    if(scripts[src]){ if(scripts[src].ready) return cb(); scripts[src].cbs.push(cb); return; }
    var rec=scripts[src]={ready:false,cbs:[cb]};
    var s=document.createElement('script'); s.src=src; s.async=false;
    s.onload=function(){rec.ready=true;rec.cbs.forEach(function(f){f();});rec.cbs=[];};
    s.onerror=function(){rec.cbs.forEach(function(f){f(new Error('cdn'));});rec.cbs=[];};
    document.head.appendChild(s);
  }

  /* ---------- Reproductores ---------- */
  function detectKind(url){
    if(/\.m3u8(\?|$)/i.test(url)) return 'hls';
    if(/\.(mp4|webm|m4v|mkv)(\?|$)/i.test(url)) return 'mp4';
    if(/\.(ts|m2ts)(\?|$)/i.test(url)) return 'ts';
    return 'hls';
  }

  function normalizeUrl(url){
    if(/\.(m3u8|m3u|mp4|webm|m4v|ts|m2ts|php|mkv|flv|mpd)(\?|#|$)/i.test(url)) return url;
    // IPTV: NO añadir extensión. El servidor publica la URL SIN extensión
    // (formato /<user>/<pass>/<id> o con /live/ /movie/ /series/); añadir .m3u8 da 404.
    var clean=url.split(/[?#]/)[0].replace(/\/+$/,'');
    if(/\/(live|movie|series)\//i.test(clean)) return url;
    if(/\/\d+$/.test(clean)) return url;
    var query='',hash='',base=url;
    var qi=base.indexOf('?'),hi=base.indexOf('#');
    if(hi>-1&&(qi===-1||hi<qi)){hash=base.substring(hi);base=base.substring(0,hi);}
    if(qi>-1){query=base.substring(qi);base=base.substring(0,qi);}
    if(base.charAt(base.length-1)==='/') base=base.slice(0,-1);
    return base+'.m3u8'+query+hash;
  }

  function mount(el){
    if(el.getAttribute('data-mounted')) return;
    el.setAttribute('data-mounted','1');
    var raw=el.getAttribute('data-url')||'';
    var norm=normalizeUrl(raw);
    el.setAttribute('data-play',norm);
    var kind=detectKind(norm);
    var url=proxied(norm);
    var changed=(norm!==raw);
    var v=document.createElement('video'); v.controls=true; v.playsInline=true; v.preload='metadata';
    var st=document.createElement('div'); st.className='st'; st.textContent=kind.toUpperCase()+(changed?' · URL→.m3u8 · cargando…':' · cargando…');
    el.appendChild(v);
    var overlay=document.createElement('div'); overlay.className='url-overlay';
    if(changed){overlay.textContent=norm;overlay.style.color='var(--warn)';overlay.title='URL original: '+raw+'\nURL reproducida: '+norm;}
    else{overlay.textContent=raw;overlay.title='Click para seleccionar la URL';}
    el.appendChild(overlay);
    el.appendChild(st);
    function ok(t){st.classList.remove('bad');st.textContent=t;}
    function bad(t){st.classList.add('bad');st.textContent=t;}
    v.addEventListener('playing',function(){ok(kind.toUpperCase()+(changed?' · URL→.m3u8 · reproduciendo':' · reproduciendo'));});
    if(kind==='mp4'){v.src=url;v.addEventListener('loadedmetadata',function(){ok('MP4 · listo');});v.addEventListener('error',function(){bad('MP4 · no reprodujo');});return;}
    if(kind==='ts'){loadScript(MPEGTS_CDN,function(err){if(err)return bad('TS · faltó mpegts.js');if(!window.mpegts||!mpegts.getFeatureList().mseLivePlayback)return bad('TS · sin soporte MSE');var p=mpegts.createPlayer({type:'mpegts',isLive:true,url:url},{enableWorker:true,liveBufferLatencyChasing:true,lazyLoad:false});p.attachMediaElement(v);p.on(mpegts.Events.ERROR,function(){bad('TS · no reprodujo');});p.load();});return;}
    loadScript(HLS_CDN,function(err){
      if(!err&&window.Hls&&Hls.isSupported()){var h=new Hls({lowLatencyMode:false,enableWorker:true});h.on(Hls.Events.ERROR,function(evt,data){if(data&&data.fatal)bad('HLS · '+(data.details||'no reprodujo'));else st.textContent='HLS · reintentando…';});h.loadSource(url);h.attachMedia(v);return;}
      if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=url;v.addEventListener('error',function(){bad('HLS · no reprodujo');});return;}
      bad('Sin soporte HLS');
    });
  }

  function mountAll(root){ if(!root)return; Array.prototype.slice.call(root.querySelectorAll('.tino')).forEach(mount); }

  function runHTML(container,html){
    container.innerHTML=html;
    var list=Array.prototype.slice.call(container.querySelectorAll('script'));
    list.forEach(function(old){var s=document.createElement('script');Array.prototype.slice.call(old.attributes).forEach(function(a){s.setAttribute(a.name,a.value);});if(old.src){s.async=false;}else{s.text=old.textContent;}old.parentNode.replaceChild(s,old);});
  }

  function guessName(code){var m=code.match(/INICIO\s+CANAL:\s*([^\-]+?)\s*-->/i);return m?m[1].trim():'';}

  /* ---------- Puerta de adultos ---------- */
  function adultUntil(){var t=parseInt(localStorage.getItem(PKEY)||'0',10);return isNaN(t)?0:t;}
  function adultOpen(){return Date.now()<adultUntil();}
  function fmtRest(ms){var h=Math.floor(ms/3600000);var m=Math.floor((ms%3600000)/60000);return h+' h '+m+' min';}
  function applyLock(){
    if(!NEED_PIN) return;
    var open=adultOpen();
    if(lock) lock.hidden=open;
    if(grid) grid.style.display=open?'grid':'none';
    if(!open){try{localStorage.removeItem(PKEY);}catch(e){}}
  }

  /* ---------- Pintado ---------- */
  function card(it,index){
    var c=document.createElement('div'); c.className='item';
    var head=document.createElement('div'); head.className='head';
    head.innerHTML='<strong></strong><div><button class="sec reload" style="padding:6px 10px;font-size:12px">Recargar</button><button class="copy">Copiar</button><button class="del">Quitar</button></div>';
    head.querySelector('strong').textContent=it.name;
    var out=document.createElement('div'); out.className='out';
    c.appendChild(head); c.appendChild(out);
    head.querySelector('.del').onclick=function(){var cards=Array.prototype.slice.call(grid.children);var at=cards.indexOf(c);if(at>-1){items.splice(at,1);save();render();}};
    head.querySelector('.reload').onclick=function(){out.innerHTML='';runHTML(out,it.code);mountAll(out);};
    head.querySelector('.copy').onclick=function(){var tino=out.querySelector('.tino');var url=(tino&&tino.getAttribute('data-play'))||(tino?tino.getAttribute('data-url'):'');if(!url){say('Sin URL.');return;}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){say('URL copiada.');},function(){fallbackCopy(url);});}else{fallbackCopy(url);}};
    runHTML(out,it.code); mountAll(out);
    var tino=out.querySelector('.tino');
    var rawUrl=tino?tino.getAttribute('data-url'):'';
    var playUrl=tino?tino.getAttribute('data-play'):'';
    var urlBox=document.createElement('div'); urlBox.className='url-display';
    urlBox.textContent=playUrl||rawUrl||'(sin URL)';
    if(playUrl&&rawUrl&&playUrl!==rawUrl)urlBox.title='URL original: '+rawUrl+'\nURL reproducida/copiada: '+playUrl;
    c.appendChild(urlBox);
    return c;
  }

  function render(){
    grid.innerHTML='';
    if(!items.length){grid.innerHTML='<div class="empty" style="grid-column:1/-1">Aún no hay canales. Pega un código arriba.</div>';}
    else{items.forEach(function(it,i){grid.appendChild(card(it,i));});}
    countEl.textContent=items.length+' canales';
    applyLock();
    if(NEED_PIN&&adultOpen()&&pinMsg){var rest=adultUntil()-Date.now();pinMsg.className='ok';pinMsg.textContent='Panel abierto. Se bloquea en '+fmtRest(rest)+'.';}
  }

  /* ---------- Arranque ---------- */
  items=load()||seedItems(); save();
  proxySel.value=proxyMode; proxyCustom.value=proxyTpl;
  proxyCustom.style.display=(proxyMode==='custom')?'block':'none';
  proxySel.onchange=function(){proxyMode=proxySel.value;try{localStorage.setItem(XKEY,proxyMode);}catch(e){}proxyCustom.style.display=(proxyMode==='custom')?'block':'none';say('Proxy: '+proxySel.options[proxySel.selectedIndex].text);render();};
  proxyCustom.oninput=function(){proxyTpl=proxyCustom.value.trim();try{localStorage.setItem(COKEY,proxyTpl);}catch(e){}};

  if(NEED_PIN){
    document.getElementById('unlock').onclick=function(){
      var v=document.getElementById('pin').value.trim();
      if(v===PIN){try{localStorage.setItem(PKEY,String(Date.now()+TTL));}catch(e){}document.getElementById('pin').value='';render();say('Panel desbloqueado 24h.');}
      else{pinMsg.className='bad';pinMsg.textContent='Clave incorrecta.';}
    };
    document.getElementById('pin').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('unlock').click();});
  }

  document.getElementById('add').onclick=function(){
    var code=document.getElementById('code').value.trim();
    if(!code){say('Pega un código antes.');return;}
    var name=document.getElementById('name').value.trim()||guessName(code)||('Canal '+(items.length+1));
    items.push({name:name,code:code}); save(); render();
    document.getElementById('code').value=''; document.getElementById('name').value='';
    say('Agregado: '+name);
  };
  document.getElementById('clear').onclick=function(){document.getElementById('code').value='';document.getElementById('name').value='';say('');};
  document.getElementById('wipe').onclick=function(){if(items.length&&confirm('¿Borrar todos los canales?')){items=[];save();render();say('Panel vacío.');}};
  document.getElementById('reseed').onclick=function(){if(confirm('¿Restaurar '+SEED.length+' canales?')){items=seedItems();save();render();say(SEED.length+' canales restaurados.');}};
  document.getElementById('export').onclick=function(){
    var open=NEED_PIN?adultOpen():true;
    var list=NEED_PIN?items.filter(function(){return open;}):items;
    if(!list.length){say('No hay nada que exportar.');return;}
    var html=list.map(function(it){if(/INICIO CANAL:/.test(it.code))return it.code;return '<!-- INICIO CANAL: '+it.name+' -->\n'+it.code+'\n<!-- FIN CANAL: '+it.name+' -->';}).join('\n\n');
    var blob=new Blob([html],{type:'text/html'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=CAT+'_canales.html';a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
    if(NEED_PIN&&!open)say('Exportado sin adultos (bloqueado).');
  };

  render();
})();
