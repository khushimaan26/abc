const API = (() => {
	const state = {
		token: localStorage.getItem('token') || null,
		user: null
	};

	async function request(path, { method = 'GET', body, headers = {} } = {}) {
		const res = await fetch(path, {
			method,
			headers: {
				'Content-Type': 'application/json',
				...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
				...headers
			},
			body: body ? JSON.stringify(body) : undefined
		});
		if (!res.ok) {
			let err = 'Request failed';
			try { const j = await res.json(); err = j.message || err; } catch (e) {}
			throw new Error(err);
		}
		return res.json();
	}

	async function login(email, password) {
		const { token, user } = await request('/api/auth/login', { method: 'POST', body: { email, password } });
		state.token = token; state.user = user; localStorage.setItem('token', token);
		return user;
	}

	async function register(payload) {
		const { token, user } = await request('/api/auth/register', { method: 'POST', body: payload });
		state.token = token; state.user = user; localStorage.setItem('token', token);
		return user;
	}

	async function me() {
		if (!state.token) return null;
		try { const { user } = await request('/api/auth/me'); state.user = user; return user; } catch { return null; }
	}

	function logout() { state.token = null; state.user = null; localStorage.removeItem('token'); }

	return { request, login, register, me, logout, state };
})();

window.API = API;

