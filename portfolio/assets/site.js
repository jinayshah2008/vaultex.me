(() => {
  const menu = document.getElementById('menu');
  const nav = document.getElementById('nav');
  const narrow = matchMedia('(max-width: 760px)');
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('visible', open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  }
  menu.hidden=false;
  document.querySelector('header').classList.add('has-menu');
  menu.addEventListener('click', () => openMenu(!nav.classList.contains('visible')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) openMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key==='Escape' && nav.classList.contains('visible')) {
      openMenu(false);menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) openMenu(false);
  });
  narrow.addEventListener('change',()=>openMenu(false));
  const themes=document.getElementById('themes');
  const themeColor=document.querySelector('meta[name="theme-color"]');
  function showTheme(value) {
    const theme=['light','medium','dark'].includes(value)?value:'light';
    document.documentElement.dataset.theme=theme;
    themes.querySelector('input[value="'+theme+'"]').checked=true;
    themeColor.content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
    window.dispatchEvent(new Event('palettechange'));
  }
  showTheme(document.documentElement.dataset.theme);
  themes.hidden=false;
  themes.addEventListener('change',event=>{
    showTheme(event.target.value);
    try {localStorage.setItem('jinay-portfolio-theme',event.target.value);} catch {}
  });
  window.addEventListener('storage',event=>{
    if(event.key==='jinay-portfolio-theme')showTheme(event.newValue);
  });
  window.addEventListener('pageshow',()=>showTheme(document.documentElement.dataset.theme));
  document.querySelectorAll('dialog').forEach(dialog=>{
    let opener;
    document.querySelectorAll('[aria-controls="'+dialog.id+'"]').forEach(button=>{
      button.addEventListener('click',()=>{
        opener=button;
        dialog.showModal();dialog.scrollTop=0;
      });
    });
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();
    });
    dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
  });
  const button=document.getElementById('copy-email');
  const feedback=document.getElementById('feedback');
  const email=document.getElementById('email');
  let timeout;
  button.hidden=false;
  button.addEventListener('click',async()=>{
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(email.textContent);
      feedback.textContent='Email copied';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(email);
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      feedback.textContent='Email selected. Choose Copy.';
    }
    timeout=setTimeout(()=>{feedback.textContent='';},3400);
  });
})();
