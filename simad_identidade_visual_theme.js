
(function(){
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const saved = localStorage.getItem('dc-theme');
  const theme = saved || (prefersDark ? 'dark' : 'light');
  setTheme(theme);
  function setTheme(mode){
    const root = document.documentElement;
    if(mode === 'dark'){ root.classList.add('theme-dark'); }
    else{ root.classList.remove('theme-dark'); }
    localStorage.setItem('dc-theme', mode);
    window.dispatchEvent(new CustomEvent('themechanged', { detail: { mode } }));
  }
  function toggleTheme(){
    const isDark = document.documentElement.classList.contains('theme-dark');
    setTheme(isDark ? 'light' : 'dark');
  }
  document.addEventListener('click', (e)=>{
    if(e.target.closest('.js-theme-toggle')){ e.preventDefault(); toggleTheme(); }
    const wrap = e.target.closest('.dc-theme-switch');
    if(wrap){ e.preventDefault(); toggleTheme(); syncSwitch(); }
  });
  function syncSwitch(){
    const isDark = document.documentElement.classList.contains('theme-dark');
    document.querySelectorAll('.dc-theme-switch input').forEach(inp=>{
      inp.checked = isDark;
      const lbl = inp.parentElement.querySelector('.label');
      if(lbl){ lbl.textContent = isDark ? 'Escuro' : 'Claro'; }
    });
  }
  window.addEventListener('themechanged', syncSwitch);
  document.addEventListener('DOMContentLoaded', syncSwitch);
  try{
    const params = new URLSearchParams(location.search);
    const t = params.get('theme');
    if(t==='dark' || t==='light'){ setTheme(t); }
  }catch(e){}
  window.DCTheme = { setTheme, toggleTheme };
})();
