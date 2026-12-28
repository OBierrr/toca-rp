'use strict';
document.getElementById('demo-reset').addEventListener('click',()=>{
  if(window.confirm('Reiniciar a demonstração? As alterações desta aba serão apagadas.')) {
    history.replaceState(null,'',location.pathname+location.search);
    location.reload();
  }
});
