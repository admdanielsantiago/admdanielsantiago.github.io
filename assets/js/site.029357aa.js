const HOME_TITLE=document.title;
// Medição de visitas sem cookies (GoatCounter). Fica desligada enquanto GC_CODE estiver vazio.
const GC_CODE='danielsantiagos';
function gcCount(path,title,evento){
  try{ if(window.goatcounter && window.goatcounter.count) window.goatcounter.count({path:path,title:title||path,event:!!evento}); }catch(e){}
}
if(GC_CODE){
  const sc=document.createElement('script');
  sc.async=true; sc.src='https://gc.zgo.at/count.js';
  sc.setAttribute('data-goatcounter','https://'+GC_CODE+'.goatcounter.com/count');
  sc.setAttribute('data-goatcounter-settings','{"no_onload":true}');
  sc.onload=()=>{ gcCount(location.pathname, document.title); };
  document.head.appendChild(sc);
}
const PAGE_TITLES={sobre:'Quem sou eu',gestor:'Gestor Público',carteira:'Carteira de Projetos',compliance:'Integridade e Compliance',inovacao:'Inovação Pública',sustentabilidade:'Sustentabilidade',relatorios:'Relatórios Públicos',voluntariado:'Voluntariado',docencia:'Docência','avaliador-bancas':'Bancas Avaliadoras',palestras:'Palestras e Entrevistas',mentoria:'Mentorias','cursos-workshops':'Cursos e Workshops',pesquisa:'Pesquisa','publicacoes-cientificas':'Publicações Científicas',livros:'Livros','artigos-opiniao':'Artigos de Opinião',pareceres:'Pareceres Acadêmicos',reconhecimentos:'Reconhecimentos',premios:'Prêmios e Distinções','na-midia':'Na Mídia',privacidade:'Aviso de privacidade',contato:'Contato'};
function reducedMotion(){ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
function scrollBeh(){ return reducedMotion() ? 'auto' : 'smooth'; }
function focusHeading(page){
  const h=page && page.querySelector('h1');
  if(!h) return;
  if(!h.hasAttribute('tabindex')) h.setAttribute('tabindex','-1');
  try{ h.focus({preventScroll:true}); }catch(e){ h.focus(); }
}
const PAGE_URL={'home':'/','sobre':'/quem-sou-eu/','gestor':'/gestor-publico/','carteira':'/carteira-de-projetos/','compliance':'/integridade/','inovacao':'/inovacao/','sustentabilidade':'/sustentabilidade/','relatorios':'/relatorios/','voluntariado':'/voluntariado/','docencia':'/docencia/','avaliador-bancas':'/bancas-avaliadoras/','palestras':'/palestras/','mentoria':'/mentoria/','cursos-workshops':'/cursos-e-workshops/','pesquisa':'/pesquisa/','publicacoes-cientificas':'/publicacoes-cientificas/','livros':'/livros/','artigos-opiniao':'/artigos-de-opiniao/','pareceres':'/pareceres/','reconhecimentos':'/reconhecimentos/','premios':'/premios/','na-midia':'/na-midia/','privacidade':'/privacidade/','contato':'/contato/'};
const CURRENT=document.body.getAttribute('data-page')||'home';
function showPage(id){
  if(id===CURRENT){ try{ window.scrollTo({top:0,behavior:scrollBeh()}); }catch(e){ window.scrollTo(0,0); } focusHeading(document.querySelector('.page.active')); return; }
  if(PAGE_URL[id]) location.href=PAGE_URL[id];
}
function toSec(sec){
  const el=document.getElementById(sec); if(!el) return;
  el.scrollIntoView({block:'start',behavior:scrollBeh()});
  const h=el.querySelector('h2,h3');
  if(h){ if(!h.hasAttribute('tabindex')) h.setAttribute('tabindex','-1'); try{ h.focus({preventScroll:true}); }catch(e){ h.focus(); } }
}
function skipToContent(e){
  if(e) e.preventDefault();
  const p=document.querySelector('.page.active');
  const h=p && p.querySelector('h1');
  if(h){ h.scrollIntoView({block:'start',behavior:'auto'}); }
  focusHeading(p);
  return false;
}
function toggleMobile(){
  const open=document.getElementById('mobileMenu').classList.toggle('open');
  if(open){ const first=document.querySelector('#mobileMenu a'); if(first) first.focus(); }
  const b=document.getElementById('hbg'); b.classList.toggle('open',open);
  b.setAttribute('aria-expanded',open); b.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
}
function closeMobile(){
  document.getElementById('mobileMenu').classList.remove('open');
  const b=document.getElementById('hbg'); b.classList.remove('open');
  b.setAttribute('aria-expanded','false'); b.setAttribute('aria-label','Abrir menu');
}
// Enter/Espaço ativam cards e submenus focados pelo teclado
document.addEventListener('keydown',e=>{
  const el=e.target;
  if((e.key==='Enter'||e.key===' ') && el.matches && el.matches('[role="link"][tabindex],[role="button"][tabindex]')){ e.preventDefault(); el.click(); }
});
function toggleMobSub(id){
  const row=document.getElementById(id); const open=row.classList.toggle('open');
  const b=row.querySelector('[role="button"]'); if(b) b.setAttribute('aria-expanded',open);
}
// Esc fecha o menu do celular (devolvendo o foco ao botão) e o submenu aberto no computador
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  const mm=document.getElementById('mobileMenu');
  if(mm && mm.classList.contains('open')){ closeMobile(); document.getElementById('hbg').focus(); return; }
  const li=e.target.closest && e.target.closest('.nav-links>li');
  if(li && li.querySelector('.dropdown')){ li.classList.add('dd-off'); const top=li.querySelector(':scope>a'); if(top) top.focus(); }
});
document.querySelectorAll('.nav-links>li').forEach(li=>{
  const reset=()=>li.classList.remove('dd-off');
  li.addEventListener('mouseleave',reset);
  li.addEventListener('focusout',ev=>{ if(!li.contains(ev.relatedTarget)) reset(); });
});
function toggleAccordion(id){document.getElementById(id).classList.toggle('open');}
window.addEventListener('scroll',()=>{
  document.getElementById('navbar').classList.toggle('scrolled',window.scrollY>10);
});

// ─── Formulário de contato (Web3Forms) ───
// motivo sugerido conforme a página de onde a pessoa veio (continua editável)
const CF_ORIGEM={palestras:'Palestra','cursos-workshops':'Curso ou oficina',docencia:'Curso ou oficina','avaliador-bancas':'Banca ou avaliação',pesquisa:'Pesquisa','publicacoes-cientificas':'Pesquisa',livros:'Pesquisa',pareceres:'Pesquisa','artigos-opiniao':'Imprensa','na-midia':'Imprensa',mentoria:'Mentoria',compliance:'Troca de experiências',inovacao:'Troca de experiências',sustentabilidade:'Troca de experiências',carteira:'Troca de experiências',gestor:'Troca de experiências'};
const CF_DICA={'Palestra':'Conte o tema, o evento e quem vai assistir.','Curso ou oficina':'Conte o tema, a instituição e o formato que imagina.','Banca ou avaliação':'Conte qual é o prêmio, a seleção ou o trabalho a avaliar.','Pesquisa':'Conte a ideia ou a parceria de pesquisa.','Imprensa':'Conte o veículo, a pauta e o prazo.','Mentoria':'Conte em que momento da carreira você está.','Troca de experiências':'Conte a instituição e o desafio que estão enfrentando.'};
let cfEscolhaManual=false;
function cfMotivo(){ const r=document.querySelector('input[name="cf-motivo"]:checked'); return r?r.value:''; }
function cfAtualizaMotivo(){
  const m=cfMotivo();
  document.getElementById('cf-evento').hidden=!(m==='Palestra'||m==='Curso ou oficina');
  document.getElementById('cf-msg').placeholder=CF_DICA[m]||'Conte um pouco sobre o convite ou a ideia';
  if(m) cfLimpaErro('cf-motivo');
}
function cfSugereMotivo(origem){
  if(cfEscolhaManual) return;
  const v=CF_ORIGEM[origem];
  document.querySelectorAll('input[name="cf-motivo"]').forEach(r=>{ r.checked=(r.value===v); });
  cfAtualizaMotivo();
}
if(document.getElementById('cf-form')){
document.querySelectorAll('input[name="cf-motivo"]').forEach(r=>r.addEventListener('change',()=>{ cfEscolhaManual=true; cfAtualizaMotivo(); }));
function cfErro(id,texto){
  const el=document.getElementById(id), box=document.getElementById(id+'-err');
  box.textContent=texto; box.hidden=false;
  el.setAttribute('aria-invalid','true'); el.closest('.form-group,.cf-motivos').classList.add('cf-invalid');
}
function cfLimpaErro(id){
  const el=document.getElementById(id), box=document.getElementById(id+'-err');
  if(!box) return;
  box.hidden=true; box.textContent='';
  el.removeAttribute('aria-invalid'); el.closest('.form-group,.cf-motivos').classList.remove('cf-invalid');
}
['cf-nome','cf-email','cf-msg'].forEach(id=>document.getElementById(id).addEventListener('input',()=>cfLimpaErro(id)));
// motivo sugerido conforme a página de onde a pessoa veio
try{ if(document.referrer){ const r=new URL(document.referrer); if(r.origin===location.origin){ for(const k in PAGE_URL){ if(PAGE_URL[k]===r.pathname){ cfSugereMotivo(k); break; } } } } }catch(e){}
}
async function enviarContato(ev){
  if(ev) ev.preventDefault();
  const nome=document.getElementById('cf-nome').value.trim();
  const email=document.getElementById('cf-email').value.trim();
  const msg=document.getElementById('cf-msg').value.trim();
  const motivo=cfMotivo();
  const errEl=document.getElementById('cf-err');
  const btn=document.querySelector('#cf-form .form-submit');
  errEl.hidden=true; errEl.textContent='';
  if(document.getElementById('cf-bot').checked) return false;
  ['cf-motivo','cf-nome','cf-email','cf-msg'].forEach(cfLimpaErro);
  const faltas=[];
  if(!motivo){ cfErro('cf-motivo','Escolha o motivo do contato.'); faltas.push('cf-m-palestra'); }
  if(!nome){ cfErro('cf-nome','Informe seu nome.'); faltas.push('cf-nome'); }
  if(!email){ cfErro('cf-email','Informe seu e-mail para eu poder responder.'); faltas.push('cf-email'); }
  else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ cfErro('cf-email','Confira o e-mail. Ele deve seguir o formato nome@exemplo.com.'); faltas.push('cf-email'); }
  if(!msg){ cfErro('cf-msg','Escreva sua mensagem.'); faltas.push('cf-msg'); }
  if(faltas.length){
    errEl.textContent=faltas.length===1?'Corrija o campo indicado acima.':'Corrija os '+faltas.length+' campos indicados acima.';
    errEl.hidden=false;
    document.getElementById(faltas[0]).focus();
    return false;
  }
  const dados={
    access_key:'af5255cb-0e8c-482f-9b65-0023e23edced',
    subject:'[Site dsantiago.com.br] '+motivo+' — '+nome,
    from_name:'Site dsantiago.com.br',
    name:nome, email:email, 'Motivo':motivo, message:msg,
    botcheck:false
  };
  if(!document.getElementById('cf-evento').hidden){
    [['cf-data','Data prevista'],['cf-local','Cidade ou on-line'],['cf-publico','Público']].forEach(([id,rot])=>{
      const v=document.getElementById(id).value.trim(); if(v) dados[rot]=v;
    });
  }
  btn.textContent='Enviando…'; btn.disabled=true; btn.setAttribute('aria-busy','true');
  try{
    const res=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(dados)});
    const data=await res.json();
    if(!data.success) throw new Error('Falha');
    document.getElementById('cf-form').hidden=true;
    const ok=document.getElementById('cf-ok'); ok.hidden=false;
    gcCount('contato-enviado','Formulário de contato enviado: '+motivo,true);
    try{ ok.focus({preventScroll:true}); }catch(e){ ok.focus(); }
    ok.scrollIntoView({block:'center',behavior:scrollBeh()});
  }catch(e){
    errEl.innerHTML='Não foi possível enviar agora. Sua mensagem continua aqui: tente de novo em instantes ou escreva para <a href="mailto:danielsantiagos@gmail.com">danielsantiagos@gmail.com</a>.';
    errEl.hidden=false;
  }
  btn.textContent='Enviar mensagem'; btn.disabled=false; btn.removeAttribute('aria-busy');
  return false;
}
function novaMensagem(){
  const f=document.getElementById('cf-form');
  f.reset(); cfEscolhaManual=false; cfAtualizaMotivo();
  f.hidden=false; document.getElementById('cf-ok').hidden=true;
  document.querySelector('input[name="cf-motivo"]').focus();
}
// leva a uma seção de outra página (ex.: da faixa de destaques do Início)
function goSection(id,sec){
  if(id===CURRENT){ toSec(sec); return; }
  if(PAGE_URL[id]) location.href=PAGE_URL[id]+'#'+sec;
}
// ─── Copiar com formatação (negrito/itálico vão junto ao colar no Word) ───
function copiarRico(html,texto,statusEl,msg){
  const ok=()=>{ if(statusEl){ statusEl.textContent=msg||'Copiado.'; clearTimeout(statusEl._t); statusEl._t=setTimeout(()=>{statusEl.textContent='';},3000);} };
  const fallback=()=>{
    const ta=document.createElement('textarea'); ta.value=texto; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select(); let done=false; try{ done=document.execCommand('copy'); }catch(e){}
    document.body.removeChild(ta); if(done) ok(); else if(statusEl) statusEl.textContent='Não foi possível copiar. Selecione o texto e copie manualmente.';
  };
  try{
    if(navigator.clipboard && window.ClipboardItem && html){
      navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([texto],{type:'text/plain'})})]).then(ok,()=>{
        navigator.clipboard.writeText(texto).then(ok,fallback);
      });
    }else if(navigator.clipboard){ navigator.clipboard.writeText(texto).then(ok,fallback); }
    else fallback();
  }catch(e){ fallback(); }
}


// ─── Publicações: referência em vários estilos ───
const PESSOA={
  daniel:{fam:'Miranda',dado:'Daniel Santiago Coutinho de',ini:'D. S. C.'},
  artur:{fam:'Souza',dado:'Artur de Brito Gueiros',ini:'A. B. G.'},
  biancca:{fam:'Castro',dado:'Biancca Scarpeline de',ini:'B. S.'}
};
const PUBS={
  rcpjm:{tipo:'artigo',autores:['artur','daniel'],titulo:'Criação e implementação do Programa de Integridade e Compliance no Ministério Público da União',revista:'Revista Científica do CPJM',cidade:'Rio de Janeiro',vol:'4',num:'15',pag:'259-275',ano:'2025',doi:'10.55689/rcpjm.2025.15.010',url:'https://rcpjm.cpjm.uerj.br/revista/article/view/390',chave:'souza2025criacao'},
  resmpu:{tipo:'artigo',autores:['daniel'],titulo:'Análise da produção científica sobre as áreas não finalísticas das Procuradorias Regionais da República',revista:'Revista da Escola Superior do Ministério Público da União',cidade:'Brasília',vol:'2',num:'2',eid:'e-2202',periodo:'jul./dez.',ano:'2024',url:'https://escola.mpu.mp.br/publicacoescientificas/index.php/revista2/article/view/815',chave:'miranda2024analise'},
  visao:{tipo:'artigo',autores:['daniel'],titulo:'Sistematização da trajetória de inovação administrativa no Ministério Público Federal',revista:'Revista Visão: Gestão Organizacional',cidade:'Caçador',vol:'13',num:'2',eid:'e3556',periodo:'jul./dez.',ano:'2024',doi:'10.33362/visao.v13i2.3556',url:'https://periodicos.uniarp.edu.br/index.php/visao/article/view/3556',chave:'miranda2024sistematizacao'},
  ebap:{tipo:'evento',autores:['daniel','biancca'],titulo:'Barreiras e incentivos de inovação no Ministério Público Federal',evento:'Encontro Brasileiro de Administração Pública',ed:'13',edRom:'XIII',ano:'2026',cidade:'Brasília',url:'https://firebasestorage.googleapis.com/v0/b/cientestudio.appspot.com/o/papers%2Fe233ab7d-d53d-418b-99f2-773fdaca6847.pdf?alt=media&token=067bb110-5ebd-409d-a542-239bbbed5487',chave:'miranda2026barreiras'},
  alas:{tipo:'evento',autores:['daniel'],titulo:'Você sabe com quem está falando? Resistências à linguagem simples no meio jurídico',evento:'Congresso Latino-Americano de Sociologia',ed:'35',edRom:'XXXV',ano:'2026',cidade:'Rio de Janeiro',chave:'miranda2026voce'},
  diss:{tipo:'dissertacao',autores:['daniel'],titulo:'Trajetória, barreiras e incentivos da inovação na Procuradoria Regional da República - 2ª Região (PRR2/MPF)',ano:'2023',folhas:'195',curso:'Mestrado Profissional em Gestão e Estratégia',inst:'Universidade Federal Rural do Rio de Janeiro',cidade:'Seropédica',url:'https://rima.ufrrj.br/jspui/handle/20.500.14407/19704',chave:'miranda2023trajetoria'}
};
const ESTILOS=['ABNT','APA','Chicago','Vancouver','BibTeX'];
let estiloCit='ABNT';
try{ const e=localStorage.getItem('estiloCitacao'); if(ESTILOS.includes(e)) estiloCit=e; }catch(e){}
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function hojeABNT(){ const m=['jan.','fev.','mar.','abr.','maio','jun.','jul.','ago.','set.','out.','nov.','dez.'], d=new Date(); return d.getDate()+' '+m[d.getMonth()]+' '+d.getFullYear(); }
function semPonto(t){ return t.replace(/[.\s]+$/,''); }
function pagsCurtas(p){ return p.replace('-','–'); }
// cada formatador devolve [html, texto]
function fmt(p,estilo){
  const A=p.autores.map(k=>PESSOA[k]);
  const B=(h)=>[h,h.replace(/<\/?(b|i)>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')];
  const tit=esc(p.titulo);
  if(estilo==='ABNT'){
    const aut=A.map(a=>a.fam.toUpperCase()+', '+a.dado).join('; ');
    const acesso=p.url?' Disponível em: '+esc(p.url)+'. Acesso em: '+hojeABNT()+'.':'';
    const doi=p.doi?' DOI: '+p.doi+'.':'';
    if(p.tipo==='artigo') return B(esc(aut)+'. '+tit+'. <b>'+esc(p.revista)+'</b>, '+p.cidade+', v. '+p.vol+', n. '+p.num+', '+(p.pag?'p. '+p.pag:p.eid)+', '+(p.periodo?p.periodo+' ':'')+p.ano+'.'+doi+acesso);
    if(p.tipo==='evento') return B(esc(aut)+'. '+tit+'. In: '+p.evento.toUpperCase()+', '+p.ed+'., '+p.ano+(p.cidade?', '+p.cidade:'')+'. '+(p.url?'<b>Anais</b> [...].':'Trabalho apresentado.')+acesso);
    return B(esc(aut)+'. <b>'+tit+'</b>. '+p.ano+'. '+p.folhas+' f. Dissertação ('+p.curso+') – '+p.inst+', '+p.cidade+', '+p.ano+'.'+acesso);
  }
  if(estilo==='APA'){
    const nomes=A.map(a=>a.fam+', '+a.ini);
    const aut=nomes.length>1?nomes.slice(0,-1).join(', ')+', & '+nomes[nomes.length-1]:nomes[0];
    const link=p.doi?' https://doi.org/'+p.doi:(p.url?' '+esc(p.url):'');
    if(p.tipo==='artigo') return B(aut+' ('+p.ano+'). '+tit+'. <i>'+esc(p.revista)+'</i>, <i>'+p.vol+'</i>('+p.num+'), '+(p.pag?pagsCurtas(p.pag):p.eid)+'.'+link);
    if(p.tipo==='evento') return B(aut+' ('+p.ano+'). <i>'+tit+'</i> [Apresentação de trabalho]. '+p.edRom+' '+p.evento+(p.cidade?', '+p.cidade:'')+'.'+link);
    return B(aut+' ('+p.ano+'). <i>'+tit+'</i> [Dissertação de mestrado, '+p.inst+'].'+link);
  }
  if(estilo==='Chicago'){
    const nomes=A.map((a,i)=>i===0?a.fam+', '+a.dado:a.dado+' '+a.fam);
    const aut=nomes.length>1?nomes.slice(0,-1).join(', ')+', e '+nomes[nomes.length-1]:nomes[0];
    const link=p.doi?' https://doi.org/'+p.doi+'.':(p.url?' '+esc(p.url)+'.':'');
    if(p.tipo==='artigo') return B(aut+'. '+p.ano+'. “'+tit+'.” <i>'+esc(p.revista)+'</i> '+p.vol+' ('+p.num+'): '+(p.pag?pagsCurtas(p.pag):p.eid)+'.'+link);
    if(p.tipo==='evento') return B(aut+'. '+p.ano+'. “'+tit+'.” Trabalho apresentado no '+p.edRom+' '+p.evento+(p.cidade?', '+p.cidade:'')+'.'+link);
    return B(aut+'. '+p.ano+'. “'+tit+'.” Dissertação de mestrado, '+p.inst+'.'+link);
  }
  if(estilo==='Vancouver'){
    const aut=A.map(a=>a.fam+' '+a.ini.replace(/[.\s]/g,'')).join(', ');
    const fim=(p.doi?' doi: '+p.doi+'.':'')+(p.url?' Disponível em: '+esc(p.url):'');
    if(p.tipo==='artigo') return B(aut+'. '+tit+'. '+esc(p.revista)+'. '+p.ano+';'+p.vol+'('+p.num+'):'+(p.pag||p.eid)+'.'+fim);
    if(p.tipo==='evento') return B(aut+'. '+tit+'. In: '+p.edRom+' '+p.evento+'; '+p.ano+(p.cidade?'; '+p.cidade:'')+'.'+fim);
    return B(aut+'. '+tit+' [dissertação]. '+p.cidade+': '+p.inst+'; '+p.ano+'.'+fim);
  }
  // BibTeX
  const tipoBib={artigo:'article',evento:'inproceedings',dissertacao:'mastersthesis'}[p.tipo];
  const campos=[['author',A.map(a=>a.fam+', '+a.dado).join(' and ')],['title','{'+p.titulo+'}']];
  if(p.tipo==='artigo'){ campos.push(['journal',p.revista],['year',p.ano],['volume',p.vol],['number',p.num]); campos.push(p.pag?['pages',p.pag.replace('-','--')]:['eid',p.eid]); }
  if(p.tipo==='evento'){ campos.push(['booktitle',p.edRom+' '+p.evento],['year',p.ano]); if(p.cidade) campos.push(['address',p.cidade]); }
  if(p.tipo==='dissertacao'){ campos.push(['school',p.inst],['address',p.cidade],['year',p.ano],['type','Dissertação ('+p.curso+')']); }
  if(p.doi) campos.push(['doi',p.doi]);
  if(p.url) campos.push(['url',p.url]);
  const txt='@'+tipoBib+'{'+p.chave+',\n'+campos.map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
  return [esc(txt),txt];
}
function renderCite(key){
  const box=document.getElementById('cite-'+key); const [html]=fmt(PUBS[key],estiloCit);
  box.querySelector('.tp-cite-out').innerHTML=html;
  box.querySelector('.tp-cite-out').classList.toggle('is-code',estiloCit==='BibTeX');
  box.querySelectorAll('input[type="radio"]').forEach(r=>{ r.checked=(r.value===estiloCit); });
}
function toggleCite(btn,key){
  const box=document.getElementById('cite-'+key);
  if(!box.dataset.pronto){
    const nome='est-'+key;
    box.innerHTML='<fieldset class="tp-cite-estilos"><legend>Estilo</legend>'+ESTILOS.map(e=>'<input type="radio" name="'+nome+'" id="'+nome+'-'+e+'" value="'+e+'"><label for="'+nome+'-'+e+'">'+e+'</label>').join('')+'</fieldset>'
      +'<div class="tp-cite-out" tabindex="0" aria-label="Referência"></div>'
      +'<div class="tp-cite-acts"><button type="button" class="tp-copy">Copiar referência</button><span class="tp-copy-ok" role="status"></span></div>';
    box.querySelectorAll('input[type="radio"]').forEach(r=>r.addEventListener('change',()=>{
      estiloCit=r.value; try{ localStorage.setItem('estiloCitacao',estiloCit); }catch(e){}
      document.querySelectorAll('.tp-cite[data-pronto]').forEach(b=>renderCite(b.id.slice(5)));
    }));
    box.querySelector('.tp-copy').addEventListener('click',()=>{ const [h,t]=fmt(PUBS[key],estiloCit); copiarRico(estiloCit==='BibTeX'?'':h,t,box.querySelector('.tp-copy-ok'),'Referência copiada.'); });
    box.dataset.pronto='1';
  }
  const abrir=box.hidden;
  box.hidden=!abrir; btn.setAttribute('aria-expanded',abrir);
  if(abrir) renderCite(key);
}

function cartToggleAll(btn){var ds=document.querySelectorAll('#cart-eixos details');var abrir=[].some.call(ds,function(d){return !d.open;});ds.forEach(function(d){d.open=abrir;});btn.textContent=abrir?'Fechar todos':'Abrir todos';}

// iframes da página carregam ao abrir
document.querySelectorAll('.page.active iframe[data-src]').forEach(f=>{ if(!f.getAttribute('src')) f.setAttribute('src',f.getAttribute('data-src')); });
