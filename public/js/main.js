window.addEventListener('DOMContentLoaded', async () => {
	const yearEl = document.getElementById('year');
	if (yearEl) yearEl.textContent = String(new Date().getFullYear());

	const user = await API.me();
	const navLogin = document.getElementById('nav-login');
	const navRegister = document.getElementById('nav-register');
	const navProfile = document.getElementById('nav-profile');
	const navArtist = document.getElementById('nav-artist');
	const navAdmin = document.getElementById('nav-admin');
	if (user) {
		if (navLogin) navLogin.style.display = 'none';
		if (navRegister) navRegister.style.display = 'none';
		if (navProfile) navProfile.style.display = '';
		if (user.role === 'artist' && navArtist) navArtist.style.display = '';
		if (user.role === 'admin' && navAdmin) navAdmin.style.display = '';
	}

	// Socket auth for notifications
	const socket = io();
	if (API.state.token) socket.emit('auth', API.state.token);
	window.__SOCKET__ = socket;
});

