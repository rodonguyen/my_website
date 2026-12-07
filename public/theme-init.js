// Set the theme before first paint, so there is no flash: the one pinned with the nav toggle, else the system's.
;(function () {
	var pinned = null
	try {
		pinned = localStorage.getItem('theme')
	} catch (_e) {}
	var system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
	document.documentElement.dataset.theme = pinned === 'light' || pinned === 'dark' ? pinned : system
})()
