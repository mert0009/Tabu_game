import React, { useState, useMemo } from 'react'

export default function RestartForm({
	availableThemes = [],
	difficulties = ['EASY','MODERATE','HARD','LEGENDARY'],
	initialDifficulty = 'EASY',
	initialThemeKey = 'General',
	initialSettingsMode = 'default',
	initialGameMode = 'normal',
	onCancel,
	onStart
}) {
	const [difficulty, setDifficulty] = useState(initialDifficulty)
	const [themeKey, setThemeKey] = useState(initialThemeKey)
	const [settingsMode, setSettingsMode] = useState(initialSettingsMode)
	const [gameMode, setGameMode] = useState(initialGameMode)

	const themeOptions = useMemo(() => {
		const base = [...new Set(availableThemes)].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
		const opts = [{ value: 'General', label: 'General' }]
		if (base.includes('Christmas') || base.includes('NewYear')) opts.push({ value: 'Christmas/NewYear', label: 'Christmas/NewYear' })
		if (base.includes('London') || base.includes('Edinburgh')) opts.push({ value: 'London/Edinburgh', label: 'London/Edinburgh' })
		base.filter(n => !['General','Christmas','NewYear','London','Edinburgh'].includes(n)).forEach(n => opts.push({ value: n, label: n }))
		return opts
	}, [availableThemes])

	return (
		<div>
			<div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
				<label className="grow">Difficulty
					<select className="select" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
						{difficulties.map(d => <option key={d} value={d}>{d}</option>)}
					</select>
				</label>
				<label className="grow">Theme
					<select className="select" value={themeKey} onChange={e => setThemeKey(e.target.value)}>
						{themeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
					</select>
				</label>
			</div>
			<div className="row" style={{ gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
				<label className="grow">Settings Mode
					<select className="select" value={settingsMode} onChange={e => setSettingsMode(e.target.value)}>
						<option value="default">Default (change on landing/restart)</option>
						<option value="freestyle">Freestyle (allow in-game changes)</option>
					</select>
				</label>
				<label className="grow">Game Mode
					<select className="select" value={gameMode} onChange={e => setGameMode(e.target.value)}>
						<option value="normal">Normal</option>
						<option value="progressive">Progressive (30pt, x2&gt;12, x3&gt;21)</option>
					</select>
				</label>
			</div>
			<div className="hr" />
			<div className="row" style={{ justifyContent: 'space-between' }}>
				<button className="btn" onClick={onCancel}>Cancel</button>
				<button className="btn primary" onClick={() => onStart && onStart({ difficulty, themeKey, settingsMode, gameMode })}>Start</button>
			</div>
		</div>
	)
}


