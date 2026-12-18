const deleteForm = document.querySelector('.delete')
if (deleteForm) {
  deleteForm.addEventListener('submit', event => {
    if (!confirm('Delete this show from your watchlist?')) event.preventDefault()
  })
}

const editor = document.querySelector('.editor')
if (editor) {
  const other = editor.querySelector('input[name="genres"]:not([type])')
  function checkGenres() {
    const checked = editor.querySelector('input[name="genres"]:checked')
    const custom = other.value.split(',').some(name => name.trim())
    other.setCustomValidity(checked || custom ? '' : 'Choose at least one genre.')
  }
  editor.addEventListener('input', checkGenres)
  checkGenres()
}
