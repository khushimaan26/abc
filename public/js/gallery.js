async function fetchAndRenderGallery() {
	const q = document.getElementById('search')?.value || '';
	const medium = document.getElementById('filter-medium')?.value || '';
	const price = document.getElementById('filter-price')?.value || '';
	let params = new URLSearchParams();
	if (q) params.set('q', q);
	if (medium) params.set('medium', medium);
	if (price) {
		const [min, max] = price.split('-');
		params.set('minPrice', min);
		params.set('maxPrice', max);
	}
	const { artworks } = await API.request(`/api/artworks?${params.toString()}`);
	const grid = document.getElementById('gallery');
	if (!grid) return;
	grid.innerHTML = artworks.map(a => cardHTML(a)).join('');
}

function cardHTML(a) {
	const price = a.price ? `$${a.price}` : (a.auction ? `Bid from $${a.auction.startingPrice}` : '—');
	return `
		<a class="card" href="/pages/artwork.html?id=${a.id}">
			<img src="${a.imageUrl}" alt="${a.title}" />
			<div class="body">
				<div class="title">${a.title}</div>
				<div class="muted">${a.medium || '—'}</div>
				<div class="price">${price}</div>
			</div>
		</a>
	`;
}

async function fetchAndRenderAuctions() {
	const { auctions } = await API.request('/api/auctions');
	const grid = document.getElementById('live-auctions');
	if (!grid) return;
	const now = Date.now();
	const running = auctions.filter(a => a.status === 'running' && a.endsAtMs > now).slice(0, 6);
	grid.innerHTML = running.map(a => auctionCardHTML(a)).join('');
}

function auctionCardHTML(auc) {
	const remaining = Math.max(0, auc.endsAtMs - Date.now());
	const mins = Math.floor(remaining / 60000);
	const secs = Math.floor((remaining % 60000) / 1000);
	return `
		<a class="card" href="/pages/artwork.html?id=${auc.artworkId}">
			<div class="body">
				<div class="title">Live Auction</div>
				<div class="muted">Ends in ${mins}m ${secs}s</div>
				<div class="price">Current ${auc.highestBid ? `$${auc.highestBid.amount}` : `$${auc.startingPrice}`}</div>
			</div>
		</a>
	`;
}

window.addEventListener('DOMContentLoaded', () => {
	const btn = document.getElementById('apply-filters');
	if (btn) btn.addEventListener('click', fetchAndRenderGallery);
	fetchAndRenderGallery();
	fetchAndRenderAuctions();
	if (window.__SOCKET__) {
		window.__SOCKET__.on('new_artwork', () => fetchAndRenderGallery());
	}
});

