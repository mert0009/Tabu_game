import React, { useEffect, useMemo, useState } from 'react'

export default function Landing({
	availableThemes = [],
	difficulties = ['EASY', 'MODERATE', 'HARD', 'LEGENDARY'],
	defaultLanguage = 'EN',
	defaultDifficulty = 'EASY',
	defaultThemeKey = 'General',
	defaultTeams = [{ name: 'Team A' }, { name: 'Team B' }],
	defaultAppearance = 'auto',
	defaultFreestyle = false, // if true, default settings mode is 'freestyle', else 'default'
	defaultGameMode = 'normal', // 'normal' | 'progressive'
	defaultMaxPoints = 15,
	onStart
}) {
	const [teamCount, setTeamCount] = useState(Math.max(2, defaultTeams.length || 2))
	const [teamNames, setTeamNames] = useState(
		Array.from({ length: Math.max(2, defaultTeams.length || 2) }).map((_, i) => defaultTeams[i]?.name || `Team ${String.fromCharCode(65 + i)}`)
	)
	const [difficulty, setDifficulty] = useState(defaultDifficulty)
	const [themeKey, setThemeKey] = useState(defaultThemeKey || 'General')
	const [language, setLanguage] = useState(defaultLanguage || 'EN')
	const [appearance, setAppearance] = useState(defaultAppearance || 'auto')
	const [settingsMode, setSettingsMode] = useState(defaultFreestyle ? 'freestyle' : 'default')
	const [gameMode, setGameMode] = useState(defaultGameMode || 'normal')
	const [maxPoints, setMaxPoints] = useState(Number.isFinite(defaultMaxPoints) ? defaultMaxPoints : 15)

	useEffect(() => {
		setTeamNames(prev => {
			const arr = prev.slice(0, teamCount)
			while (arr.length < teamCount) {
				arr.push(`Team ${String.fromCharCode(65 + arr.length)}`)
			}
			return arr
		})
	}, [teamCount])

	const themeOptions = useMemo(() => {
		const base = [...new Set(availableThemes)].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
		const others = base.filter(n => !['General', 'Christmas', 'NewYear', 'London', 'Edinburgh'].includes(n))
		const opts = [{ value: 'General', label: 'General' }]
		if (base.includes('Christmas') || base.includes('NewYear')) {
			opts.push({ value: 'Christmas/NewYear', label: 'Christmas/NewYear' })
		}
		if (base.includes('London') || base.includes('Edinburgh')) {
			opts.push({ value: 'London/Edinburgh', label: 'London/Edinburgh' })
		}
		others.forEach(n => opts.push({ value: n, label: n }))
		return opts
	}, [availableThemes])

	const handleStart = () => {
		const payload = {
			teamNames,
			teamCount,
			startDifficulty: difficulty,
			startThemeKey: themeKey,
			startLanguage: language,
			startAppearance: appearance,
			settingsMode,
			gameMode,
			maxPoints: parseInt(maxPoints || 0)
		}
		onStart && onStart(payload)
	}

	return (
		<div className="panel" style={{ maxWidth: 720, margin: '40px auto' }}>
			<h2 className="section-title">Start Game</h2>
			<div className="hr" />
			<div className="row" style={{ flexWrap: 'wrap' }}>
				<label className="grow">Teams
					<select className="select" value={teamCount} onChange={e => setTeamCount(Math.max(2, parseInt(e.target.value || 2)))}>
						{[2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n}</option>)}
					</select>
				</label>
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

			<div className="row" style={{ flexWrap: 'wrap', marginTop: 8 }}>
				<label className="grow">Language
					<select className="select" value={language} onChange={e => setLanguage(e.target.value)}>
						<option value="EN">EN</option>
						<option value="TR">TR</option>
					</select>
				</label>
				<label className="grow">Appearance
					<select className="select" value={appearance} onChange={e => setAppearance(e.target.value)}>
						<option value="auto">Auto</option>
						<option value="light">Light</option>
						<option value="dark">Dark</option>
					</select>
				</label>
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
				<label className="grow">Max Points (Normal)
					<input
						className="input"
						type="number"
						min="1"
						value={maxPoints}
						onChange={e => setMaxPoints(parseInt(e.target.value || 0))}
						disabled={gameMode === 'progressive'}
					/>
				</label>
			</div>

			<div className="hr" />
			<div>
				{Array.from({ length: teamCount }).map((_, i) => (
					DoubleField({ index: i, value: teamNames[i], onChange: (val) => {
						const arr = teamNames.slice()
						arr[i] = val
						setTeamNames(arr)
					}})
				))}
			</div>
			<div className="hr" />
			<div className="row" style={{ justifyContent: 'flex-end' }}>
				<button className="btn primary" onClick={handleStart}>Start</button>
			</div>
		</div>
	)
}

function DoubleField({ index, value, onChange }) {
	return (
		<div className="row" style={{ marginBottom: 8 }}>
			<label style={{ width: 90 }} className="small muted">Team {index + 1}</label>
			<input className="input" style={{ flex: 1 }} value={value} onChange={e => onChange(e.target.value)} />
		</div>
	)
}


