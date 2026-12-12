(() => {
  const filters = document.querySelector('.project-filters')
  const projects = [...document.querySelectorAll('.project')]
  const showAll = document.querySelector('[data-show-all]')
  function select(type) {
    for (const button of filters.children) button.setAttribute('aria-pressed', button.dataset.filter === type)
    for (const item of projects) {
      item.hidden = type === 'featured'
        ? !item.hasAttribute('data-featured')
        : type !== 'all' && item.dataset.group !== type
    }
    showAll.hidden = type !== 'featured'
  }
  // Resolve links to projects even when the current filter hides their cards.
  function showTarget(hash) {
    const target = document.getElementById(hash.slice(1))
    if (target?.matches('.project[hidden]')) {
      select('all')
      if (hash === location.hash) target.scrollIntoView()
    }
  }
  select('featured')
  filters.hidden = false
  showTarget(location.hash)
  window.addEventListener('hashchange', () => showTarget(location.hash))
  document.querySelectorAll('.career a').forEach(link => {
    link.addEventListener('click', () => showTarget(link.hash))
  })
  document.querySelectorAll('[data-featured-link]').forEach(link => {
    link.addEventListener('click', () => select('featured'))
  })
  showAll.onclick = () => {
    select('all')
    filters.querySelector('[data-filter=all]').focus({preventScroll:true})
    filters.scrollIntoView({block:'start'})
  }
  filters.onclick = event => {
    const button = event.target.closest('[data-filter]')
    if (button) select(button.dataset.filter)
  }
  document.querySelector('[data-fans]').onclick = () => select('fans')
  const dialog = document.querySelector('dialog')
  const nav = dialog.querySelector('.album-nav')
  const stage = dialog.querySelector('.stage')
  const reset = dialog.querySelector('[data-z=reset]')
  let album = [], index = 0
  function update() {
    nav.hidden = album.length < 2
    nav.querySelector('output').textContent = (index + 1) + ' / ' + album.length
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a.zoom')
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return
    album = [...(link.closest('.album')?.querySelectorAll('a.zoom') ?? [link])]
    index = album.indexOf(link)
    update()
  }, true)
  function move(step) {
    index = (index + step + album.length) % album.length
    const link = album[index]
    const img = stage.querySelector('img')
    img.src = link.href
    img.alt = link.querySelector('img').alt
    dialog.querySelector('.caption span').textContent = img.alt
    dialog.querySelector('.caption a').href = link.href
    reset.click()
    update()
  }
  nav.firstElementChild.onclick = () => move(-1)
  nav.lastElementChild.onclick = () => move(1)
  const fitted = () => !nav.hidden && dialog.querySelector('[data-z=out]').disabled
  dialog.addEventListener('keydown', event => {
    if (!fitted() || !['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.stopImmediatePropagation()
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  }, true)
  let start
  stage.addEventListener('pointerdown', e => {
    start = e.isPrimary && e.pointerType === 'touch' && fitted() ? [e.clientX,e.clientY] : null
  })
  stage.addEventListener('pointercancel', () => { start = null })
  stage.addEventListener('pointerup', e => {
    if (!start || !fitted()) return
    const dx = e.clientX - start[0], dy = e.clientY - start[1]
    start = null
    if (Math.abs(dx) > Math.max(45,Math.abs(dy) * 2)) move(dx < 0 ? 1 : -1)
  })
})()
