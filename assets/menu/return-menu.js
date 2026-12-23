/* Keep navigation independent of either rules engine. Completed-action checkpoints are saved by the rules engines. */
(() => {
  const home = () => {
    const id = globalThis.SCGameEnvironment?.id;
    location.replace('index.html?menu=1'+(id?'&lastEnvironment='+encodeURIComponent(id):''));
  };
  document.querySelectorAll('#mainMenu,[data-main-menu]').forEach(button => {
    button.addEventListener('click', event => { event.preventDefault(); home(); });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return;
    // Respect the existing modal and mandatory reaction/promotion flow.
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    home();
  });
})();
