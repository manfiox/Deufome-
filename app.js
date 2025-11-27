// Pequena SPA para demonstrar telas e funcionalidades: busca, favoritos (localStorage), navegação
(function(){
  const app = document.getElementById('app');
  const templates = {
    home: document.getElementById('homeTpl'),
    recipe: document.getElementById('recipeTpl'),
    favorites: document.getElementById('favoritesTpl'),
    favoritesEmpty: document.getElementById('favoritesEmptyTpl'),
    profile: document.getElementById('profileTpl'),
    login: document.getElementById('loginTpl')
  };

  const sample = [
    {
      id:'r1', title:'Arroz de Forno', img:'https://images.unsplash.com/photo-1604908177522-6e7d3b1b0660?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=abc',
      author:'@usuario721', rating:4.6, difficulty:'Fácil', time:'45 min', portion:'4–6',
      desc:'Arroz de forno é um prato brasileiro prático e saboroso...',
      ingredients:['2 xícaras de arroz cozido','1 lata de milho','200g de queijo','sal e pimenta'],
      instructions:['Misture os ingredientes','Leve ao forno por 20–25 min','Sirva quente']
    },
    {
      id:'r2', title:'Parmegiana de Frango', img:'https://images.unsplash.com/photo-1604908554025-8f7c1f6f8b7b?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=def',
      author:'@chefana', rating:4.9, difficulty:'Médio', time:'60 min', portion:'2–4',
      desc:'Clássico parmegiana suculento',
      ingredients:['Peito de frango','Molho tomate','Queijo parmesão'],
      instructions:['Empane e frite','Cubra com molho e queijo','Asse até gratinar']
    },
    {
      id:'r3', title:'Lasanha Cremosa', img:'https://images.unsplash.com/photo-1606756792444-9d09f4a0a8ee?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=ghi',
      author:'@lasanheiro', rating:5.0, difficulty:'Fácil', time:'90 min', portion:'6–8',
      desc:'Lasanha de dar água na boca',
      ingredients:['Massa de lasanha','Molho bolonhesa','Queijo mussarela'],
      instructions:['Monte camadas','Asse por 40–50 min','Deixe descansar 10 min']
    }
  ];

  // state
  let favorites = JSON.parse(localStorage.getItem('df:fav')||'[]');

  // elements
  const menuBtn = document.getElementById('menuBtn');
  const sideNav = document.getElementById('sideNav');
  const closeSide = document.getElementById('closeSide');
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');

  menuBtn.addEventListener('click',()=>{sideNav.classList.add('open');sideNav.setAttribute('aria-hidden','false')});
  closeSide.addEventListener('click',()=>{sideNav.classList.remove('open');sideNav.setAttribute('aria-hidden','true')});

  document.querySelectorAll('[data-route]').forEach(btn=>btn.addEventListener('click',(e)=>{
    const r = e.currentTarget.getAttribute('data-route'); location.hash = r;
  }));

  document.addEventListener('click',e=>{
    const a = e.target.closest('a'); if(a && a.getAttribute('href') && a.getAttribute('href').startsWith('#')){sideNav.classList.remove('open')}
  });

  function saveFavs(){ localStorage.setItem('df:fav', JSON.stringify(favorites)); }

  function isFav(id){ return favorites.includes(id); }

  function toggleFav(id){
    if(isFav(id)) favorites = favorites.filter(x=>x!==id);
    else favorites.push(id);
    saveFavs();
    renderCurrent();
  }

  function route(){
    const h = location.hash.replace('#','') || 'home';
    if(h.startsWith('recipe/')){
      const id = h.split('/')[1]; renderRecipe(id);
    }else if(h==='favorites') renderFavorites();
    else if(h==='profile') renderProfile();
    else if(h==='login') renderLogin();
    else renderHome();
  }

  function renderCurrent(){ route(); }

  function renderHome(filter){
    app.innerHTML = '';
    const node = templates.home.content.cloneNode(true);
    app.appendChild(node);
    const carousel = document.getElementById('carousel');
    const exploreGrid = document.getElementById('exploreGrid');

    const list = filter ? sample.filter(s=>s.title.toLowerCase().includes(filter.toLowerCase())) : sample;

    list.forEach((r, idx)=>{
      const c = document.createElement('div'); c.className='card';
      c.innerHTML = `<img src="${r.img}" alt="${r.title}"><div class='card-body'><h4>${r.title}</h4><div class='muted'>${r.author} • ${r.rating.toFixed(1)}★</div></div>`;
      c.addEventListener('click',()=> location.hash = '#recipe/'+r.id);
      if(idx===0) carousel.appendChild(c);
      exploreGrid.appendChild(c.cloneNode(true));
    });
    // if no results
    if(list.length===0){ exploreGrid.innerHTML = '<p class="small">Nenhuma receita encontrada.</p>' }
  }

  function renderRecipe(id){
    const r = sample.find(s=>s.id===id); if(!r){ app.innerHTML='<p>Receita não encontrada</p>';return }
    app.innerHTML='';
    const node = templates.recipe.content.cloneNode(true);
    app.appendChild(node);
    document.getElementById('recipeImg').src = r.img;
    document.getElementById('recipeTitle').textContent = r.title;
    document.getElementById('recipeDesc').textContent = r.desc;
    document.getElementById('diff').textContent = r.difficulty;
    document.getElementById('time').textContent = r.time;
    document.getElementById('portion').textContent = r.portion;
    const ingr = document.getElementById('ingredients'); r.ingredients.forEach(i=>{const li=document.createElement('li');li.textContent=i;ingr.appendChild(li)});
    const ins = document.getElementById('instructions'); r.instructions.forEach(s=>{const li=document.createElement('li');li.textContent=s;ins.appendChild(li)});
    const favBtn = document.getElementById('favBtn'); favBtn.textContent = isFav(id)?'❤️':'♡';
    favBtn.addEventListener('click',()=>{ toggleFav(id); });
  }

  function renderFavorites(){
    app.innerHTML='';
    const node = templates.favorites.content.cloneNode(true);
    app.appendChild(node);
    const listEl = document.getElementById('favoritesList');
    if(favorites.length===0){
      const empty = templates.favoritesEmpty.content.cloneNode(true); app.appendChild(empty); document.getElementById('goExplore').addEventListener('click',()=> location.hash=''); return;
    }
    favorites.forEach(id=>{
      const r = sample.find(s=>s.id===id); if(!r) return;
      const item = document.createElement('div'); item.className='fav-item';
      item.innerHTML = `<img src="${r.img}" alt="${r.title}"><div class='meta'><h4>${r.title}</h4><div class='muted'>${r.author}</div></div><button class='icon-like'>❤️</button>`;
      item.querySelector('img').addEventListener('click',()=> location.hash='#recipe/'+r.id);
      item.querySelector('.icon-like').addEventListener('click',()=>{ toggleFav(r.id); });
      listEl.appendChild(item);
    });
  }

  function renderProfile(){ app.innerHTML=''; const node = templates.profile.content.cloneNode(true); app.appendChild(node); const highlights = document.getElementById('highlights'); sample.forEach(r=>{const c=document.createElement('div');c.className='card';c.style.minWidth='140px';c.innerHTML=`<img src="${r.img}" alt="${r.title}"><div class='card-body'><h5 style="font-size:13px;margin:6px 0">${r.title}</h5></div>`;highlights.appendChild(c)}) }

  function renderLogin(){ app.innerHTML=''; const node = templates.login.content.cloneNode(true); app.appendChild(node); document.getElementById('authForm').addEventListener('submit',e=>{e.preventDefault();alert('Fluxo de autenticação simulado.');location.hash=''}); }

  // search
  searchBtn.addEventListener('click',()=>{ const v = searchInput.value.trim(); location.hash = v?('#home?q='+encodeURIComponent(v)):'#home'; renderHome(v); });
  searchInput.addEventListener('keydown',e=>{ if(e.key==='Enter'){ searchBtn.click(); } });

  // listen hash
  window.addEventListener('hashchange', route);
  // initial
  route();

  // expose small API for dev console
  window.DeuFome = {sample, favorites, toggleFav, isFav};
})();
