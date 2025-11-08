/* script.js
   Gestiona filtros, botones de reproducción y el reproductor principal.
   Comentarios explicativos dentro del código.
*/

document.addEventListener('DOMContentLoaded', () => {
  const filter = document.getElementById('filter');
  const gallery = document.getElementById('gallery');
  const cards = Array.from(document.querySelectorAll('.card'));
  const mainIframe = document.getElementById('main-iframe');
  const nowTitle = document.getElementById('now-title');
  const nowMeta = document.getElementById('now-meta');
  const playButtons = Array.from(document.querySelectorAll('.play-btn'));
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const pauseBtn = document.getElementById('pause');

  // Lista ordenada de IDs de los videos en la galería (se construye dinámicamente)
  let playlist = cards.map(card => {
    // Se espera que el iframe exista y su src contenga el ID
    const iframe = card.querySelector('iframe');
    // Ejemplo de src: https://www.youtube.com/embed/YOUTUBE_ID
    const src = iframe.getAttribute('src') || '';
    // Extraer ID usando split
    const idParts = src.split('/embed/');
    const vidId = idParts[1] ? idParts[1].split('?')[0] : null;
    return {
      id: vidId,
      title: card.querySelector('h3').innerText || 'Sin título',
      meta: card.querySelector('.meta').innerText || '',
      element: card
    };
  }).filter(x => x.id); // quitar entradas sin ID

  // Estado del reproductor: índice actual en playlist
  let currentIndex = -1;
  let playing = false;

  // Función para cargar un video en el iframe principal (autoplay)
  function loadAtIndex(index){
    if(index < 0 || index >= playlist.length) return;
    const item = playlist[index];
    // Usa el parámetro ?autoplay=1 para que empiece a reproducir (si el navegador lo permite)
    mainIframe.src = `https://www.youtube.com/embed/${item.id}?autoplay=1&rel=0`;
    nowTitle.textContent = item.title;
    nowMeta.textContent = item.meta;
    currentIndex = index;
    playing = true;
  }

  // Botones "Reproducir en reproductor" en cada tarjeta
  playButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      // Encontrar el índice real del elemento en la playlist
      const card = btn.closest('.card');
      const vidId = card.querySelector('iframe').getAttribute('src').split('/embed/')[1];
      const indexInPlaylist = playlist.findIndex(p => p.id === vidId);
      if(indexInPlaylist >= 0) loadAtIndex(indexInPlaylist);
      // Scroll al reproductor en pantallas pequeñas
      document.getElementById('player').scrollIntoView({behavior:'smooth'});
    });
  });

  // Filtro por género (se esconde/ muestra tarjetas)
  filter.addEventListener('change', (e) => {
    const val = e.target.value;
    cards.forEach(card => {
      const genre = card.dataset.genre || 'other';
      if(val === 'all' || val === genre){
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
    // Actualiza playlist para que solo contenga los visibles
    updatePlaylistFromVisible();
  });

  function updatePlaylistFromVisible(){
    playlist = Array.from(document.querySelectorAll('.card'))
      .filter(card => getComputedStyle(card).display !== 'none')
      .map(card => {
        const iframe = card.querySelector('iframe');
        const src = iframe.getAttribute('src') || '';
        const vidId = src.split('/embed/')[1] ? src.split('/embed/')[1].split('?')[0] : null;
        return {
          id: vidId,
          title: card.querySelector('h3').innerText || 'Sin título',
          meta: card.querySelector('.meta').innerText || '',
          element: card
        };
      }).filter(x => x.id);
    // Si el reproductor estaba reproduciendo un video que ahora no aparece, resetear
    if(currentIndex >= playlist.length){
      currentIndex = -1;
      mainIframe.src = 'about:blank';
      nowTitle.textContent = 'Selecciona una canción';
      nowMeta.textContent = 'Artista · Género';
      playing = false;
    }
  }

  // Controles prev/next/pause
  prevBtn.addEventListener('click', () => {
    if(playlist.length === 0) return;
    let idx = currentIndex - 1;
    if(idx < 0) idx = playlist.length - 1;
    loadAtIndex(idx);
  });
  nextBtn.addEventListener('click', () => {
    if(playlist.length === 0) return;
    let idx = currentIndex + 1;
    if(idx >= playlist.length) idx = 0;
    loadAtIndex(idx);
  });
  pauseBtn.addEventListener('click', () => {
    // Para pausar el iframe, recargamos sin autoplay (solución simple)
    if(!playing){
      // reanudar
      if(currentIndex >= 0) loadAtIndex(currentIndex);
    } else {
      mainIframe.src = `https://www.youtube.com/embed/${playlist[currentIndex].id}?rel=0`;
      playing = false;
    }
  });

  // Inicializar playlist con todas las tarjetas visibles
  updatePlaylistFromVisible();

  // Opcional: reproducir primer elemento automáticamente (desactivado por defecto)
  // if(playlist.length > 0) loadAtIndex(0);
});
