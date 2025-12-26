const BASE_URL = 'http://localhost:8090/api'

export async function getSettings() {
	const res = await fetch(`${BASE_URL}/settings`)
	if (!res.ok) throw new Error('Failed to load settings')
	return res.json()
}

export async function updateSettings(settings) {
	const res = await fetch(`${BASE_URL}/settings`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(settings)
	})
	if (!res.ok) throw new Error('Failed to update settings')
	return res.json()
}

export async function listThemes() {
	const res = await fetch(`${BASE_URL}/themes`)
	if (!res.ok) throw new Error('Failed to load themes')
	return res.json()
}

export async function syncThemes() {
	const res = await fetch(`${BASE_URL}/themes/sync`, { method: 'POST' })
	if (!res.ok) throw new Error('Failed to sync themes')
	return res.json()
}

export async function createTheme(name) {
	const res = await fetch(`${BASE_URL}/themes`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ name })
	})
	if (!res.ok) throw new Error('Failed to create theme')
	return res.json()
}

export async function updateTheme(id, name) {
	const res = await fetch(`${BASE_URL}/themes/${id}`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ name })
	})
	if (!res.ok) throw new Error('Failed to update theme')
	return res.json()
}

export async function deleteTheme(id) {
	const res = await fetch(`${BASE_URL}/themes/${id}`, { method: 'DELETE' })
	if (!res.ok) throw new Error('Failed to delete theme')
	return true
}

export async function randomCard({ difficulty, theme }) {
	const params = new URLSearchParams()
	if (difficulty) params.set('difficulty', difficulty)
	if (theme) params.set('theme', theme)
	const res = await fetch(`${BASE_URL}/cards/random?` + params.toString())
	if (res.status === 204) return null
	if (!res.ok) throw new Error('Failed to fetch card')
	return res.json()
}


