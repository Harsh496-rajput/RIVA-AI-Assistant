const button = document.getElementById('theme')
button.addEventListener('click', () => {
 const dark = document.body.classList.toggle('dark')
 button.setAttribute('aria-pressed', String(dark))
})
document.getElementById('year').textContent = new Date().getFullYear()
