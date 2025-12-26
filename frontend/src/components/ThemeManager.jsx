import React, { useEffect, useState } from 'react'
import { createTheme, deleteTheme, listThemes, updateTheme } from '../api'

export default function ThemeManager() {
	const [themes, setThemes] = useState([])
	const [name, setName] = useState('')
	const [loading, setLoading] = useState(true)

	const load = async () => {
		setLoading(true)
		try {
			const data = await listThemes()
			setThemes(data)
		} catch (e) {
			console.error(e)
		} finally {
			setLoading(false)
		}
	}

	useEffect(() => { load() }, [])

	const add = async () => {
		if (!name.trim()) return
		await createTheme(name.trim())
		setName('')
		load()
	}

	const rename = async (id, n) => {
		await updateTheme(id, n)
		load()
	}

	const remove = async (id) => {
		if (!confirm('Delete theme?')) return
		await deleteTheme(id)
		load()
	}

	return (
		<div className="panel">
			<div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
				<strong>Themes</strong>
			</div>
			<div className="row" style={{ gap: 8 }}>
				<input className="input grow" placeholder="New theme name" value={name} onChange={e => setName(e.target.value)} />
				<button className="btn primary" onClick={add}>Add</button>
			</div>
			<div className="hr" />
			{loading ? <div className="muted">Loading...</div> : (
				<div style={{ display: 'grid', gap: 8 }}>
					{themes.map(t => (
						<div key={t.id} className="row" style={{ justifyContent: 'space-between' }}>
							<input className="input" style={{ width: 240 }} value={t.name} onChange={e => rename(t.id, e.target.value)} />
							<button className="btn danger" onClick={() => remove(t.id)}>Delete</button>
						</div>
					))}
				</div>
			)}
		</div>
	)
}


