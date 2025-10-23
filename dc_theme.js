/* SIMAD Theme Manager — drop-in .js
   - Persiste tema em localStorage ("dc-theme")
   - Evita flash aplicando a classe antes da pintura
   - Propaga ?theme= ao navegar em file://
   - Exponde window.DCTheme { setTheme, toggleTheme, getTheme }
*/

/* ===== Pré-aplicação (antes da pintura) ===== */
(function preapplyTheme(){
  try{
    var u = new URL(window.location.href);
    var qp = u.searchParams.get('theme');
    var chosen = (qp === 'dark' || qp === 'light') ? qp : null;

    if(!chosen){
      chosen = localStorage.getItem('dc-theme');
    }
    if(!chosen){
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      chosen = prefersDark ? 'dark' : 'light';
    }

    if(chosen === 'dark'){
      document.documentElement.classList.add('theme-dark');
    }else{
      document.documentElement.classList.remove('theme-dark');
    }
    document.documentElement.style.colorScheme = (chosen === 'dark') ? 'dark' : 'light';
  }catch(e){}
})();

/* ===== Script principal ===== */
(function(){
  const KEY = 'dc-theme';

  const saved = localStorage.getItem(KEY);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const urlTheme = new URLSearchParams(location.search).get('theme');
  const initial = (urlTheme === 'dark' || urlTheme === 'light')
    ? urlTheme
    : (saved || (prefersDark ? 'dark' : 'light'));

  setTheme(initial, {silent:true});

  function setTheme(mode, opts){
    const root = document.documentElement;
    if(mode === 'dark'){ root.classList.add('theme-dark'); }
    else{ root.classList.remove('theme-dark'); }

    try{ localStorage.setItem(KEY, mode); }catch(e){}
    root.style.colorScheme = (mode === 'dark') ? 'dark' : 'light';

    if(!(opts && opts.silent)){
      window.dispatchEvent(new CustomEvent('themechanged', { detail: { mode } }));
    }
    if(shouldPropagateViaQuery()){
      attachThemeParamToLinks();
    }
  }

  function getTheme(){
    return document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light';
  }

  function toggleTheme(){
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
    syncSwitch();
  }

  // Delegação de cliques nos controles de tema
  document.addEventListener('click', (e)=>{
    if(e.target.closest('.js-theme-toggle')){ e.preventDefault(); toggleTheme(); }
    const wrap = e.target.closest('.dc-theme-switch');
    if(wrap){ e.preventDefault(); toggleTheme(); syncSwitch(); }
  });

  function syncSwitch(){
    const isDark = document.documentElement.classList.contains('theme-dark');
    document.querySelectorAll('.dc-theme-switch input').forEach(inp=>{
      inp.checked = isDark;
      const lbl = inp.parentElement && inp.parentElement.querySelector('.label');
      if(lbl){ lbl.textContent = isDark ? 'Escuro' : 'Claro'; }
    });
  }

  // Propagação via query só em file:// (cada HTML pode ser origem diferente)
  function shouldPropagateViaQuery(){
    return location.protocol === 'file:';
  }

  function attachThemeParamToLinks(){
    if(!shouldPropagateViaQuery()) return;

    const mode = getTheme();
    const isSameDoc = (href)=> href.startsWith('#') || href.startsWith('javascript:');
    const isExternal = (a)=>{
      try{
        const u = new URL(a.href, location.href);
        return u.origin !== location.origin;
      }catch(e){ return true; }
    };

    document.querySelectorAll('a[href]').forEach(a=>{
      const href = a.getAttribute('href');
      if(!href || isSameDoc(href) || isExternal(a)) return;

      try{
        const u = new URL(href, location.href);
        if(u.searchParams.get('theme') == null){
          u.searchParams.set('theme', mode);
          a.setAttribute('href', u.toString());
        }else{
          // normaliza valor existente
          u.searchParams.set('theme', mode);
          a.setAttribute('href', u.toString());
        }
      }catch(e){}
    });
  }

  // Sincroniza entre abas (mesma origem)
  window.addEventListener('storage', (ev)=>{
    if(ev.key === KEY && (ev.newValue === 'dark' || ev.newValue === 'light')){
      setTheme(ev.newValue);
      syncSwitch();
    }
  });

  // Atualiza com mudança do sistema se o usuário não escolheu manualmente
  if(!saved){
    try{
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (e)=>{
        setTheme(e.matches ? 'dark' : 'light');
        syncSwitch();
      };
      if(mql.addEventListener) mql.addEventListener('change', onChange);
      else if(mql.addListener) mql.addListener(onChange); // Safari antigo
    }catch(e){}
  }

  window.addEventListener('themechanged', syncSwitch);
  document.addEventListener('DOMContentLoaded', ()=>{
    syncSwitch();
    attachThemeParamToLinks();
  });

  // API pública
  window.DCTheme = { setTheme, toggleTheme, getTheme };
})();
