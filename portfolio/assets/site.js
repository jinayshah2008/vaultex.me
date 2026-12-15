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
  const inventory=document.getElementById('inventory');
  const details=document.getElementById('details');
  if(details && inventory) {
    details.hidden=false;
    details.addEventListener('click',()=>inventory.showModal());
    inventory.addEventListener('click',event=>{
      const r=inventory.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)inventory.close();
    });
  }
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
