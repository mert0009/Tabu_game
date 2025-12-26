import React, { useEffect, useState } from 'react'
import { getSettings, listThemes, updateSettings } from '../api'

export default function SettingsModal({ open, onClose, onSaved, teams = [], onTeamsChange, appearance = 'auto', onAppearanceChange, isProgressiveActive = false }) {
	const [form, setForm] = useState(null)
	const [saving, setSaving] = useState(false)
	const [themes, setThemes] = useState([])
	const [teamNames, setTeamNames] = useState([])

	useEffect(() => {
		if (!open) return
		Promise.all([getSettings(), listThemes()])
			.then(([s, th]) => {
				setForm(s)
				setThemes(th)
			})
			.catch(console.error)
		setTeamNames(teams.map(t => t.name))
	}, [open])

	if (!open) return null
	if (!form) {
		return (
			<div className="modal-backdrop">
				<div className="modal">Loading...</div>
			</div>
		)
	}

	const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

	const isThemeMode = form.defaultTheme && form.defaultTheme !== 'General'
	const nonGeneralThemes = themes.filter(t => t.name !== 'General')
	const hasSeasonal = themes.some(t => t.name === 'Christmas') || themes.some(t => t.name === 'NewYear')
	const hasUkCities = themes.some(t => t.name === 'London') || themes.some(t => t.name === 'Edinburgh')

	const handleModeChange = (mode) => {
		if (mode === 'General') {
			set('defaultTheme', 'General')
		} else if (mode === 'Theme') {
			const first = nonGeneralThemes[0]?.name || 'General'
			set('defaultTheme', first)
		}
	}

	const save = async () => {
		setSaving(true)
		try {
			const saved = await updateSettings(form)
			// apply team name changes in parent if provided
			if (onTeamsChange && teamNames.length === teams.length) {
				const updated = teams.map((t, i) => ({ ...t, name: (teamNames[i] || '').trim() || t.name }))
				onTeamsChange(updated)
			}
			onSaved && onSaved(saved)
			onClose()
		} catch (e) {
			alert(e.message)
		} finally {
			setSaving(false)
		}
	}

	return (
		<div className="modal-backdrop" onClick={onClose}>
			<div className="modal" onClick={e => e.stopPropagation()}>
				<div className="row" style={{ justifyContent: 'space-between' }}>
					<h3 className="section-title">Settings</h3>
					<button className="btn" onClick={onClose}>✕</button>
				</div>
				<div className="hr" />
				<div className="row" style={{ flexWrap: 'wrap' }}>
					<label className="grow">Round Time (sec)
						<input className="input" type="number" min="10" max="300" value={form.roundTimeSeconds} onChange={e => set('roundTimeSeconds', parseInt(e.target.value || 0))} />
					</label>
					<label className="grow">Points per Correct
						<input className="input" type="number" value={form.pointsPerCorrect} onChange={e => set('pointsPerCorrect', parseInt(e.target.value || 0))} />
					</label>
					<label className="grow">Penalty Taboo
						<input className="input" type="number" value={form.penaltyTaboo} onChange={e => set('penaltyTaboo', parseInt(e.target.value || 0))} />
					</label>
					<label className="grow">Penalty Skip
						<input className="input" type="number" value={form.penaltySkip} onChange={e => set('penaltySkip', parseInt(e.target.value || 0))} />
					</label>
					<label className="grow">Points to Win
						<input
							className="input"
							type="number"
							value={form.pointsToWin}
							onChange={e => set('pointsToWin', parseInt(e.target.value || 0))}
							disabled={isProgressiveActive}
							title={isProgressiveActive ? 'Disabled in Progressive mode (fixed 30)' : undefined}
						/>
					</label>
					<label className="grow">Settings Mode
						<select className="select" value={form.settingsMode || 'default'} onChange={e => set('settingsMode', e.target.value)}>
							<option value="default">Default (change on landing/restart)</option>
							<option value="freestyle">Freestyle (allow in-game changes)</option>
						</select>
					</label>
					<label className="grow">Game Mode
						<select className="select" value={form.defaultGameMode || 'normal'} onChange={e => set('defaultGameMode', e.target.value)}>
							<option value="normal">Normal</option>
							<option value="progressive">Progressive (30pt, x2&gt;12, x3&gt;21)</option>
						</select>
					</label>
					<label className="grow">Appearance
						<select className="select" value={appearance} onChange={e => onAppearanceChange && onAppearanceChange(e.target.value)}>
							<option value="auto">Auto</option>
							<option value="light">Light</option>
							<option value="dark">Dark</option>
						</select>
					</label>
					<div className="panel grow">
						<div style={{ fontWeight: 700, marginBottom: 6 }}>Theme Mode</div>
						<div className="row" style={{ gap: 8 }}>
							<button className={'btn ' + (!isThemeMode ? 'primary' : '')} onClick={() => handleModeChange('General')}>General</button>
							<button className={'btn ' + (isThemeMode ? 'primary' : '')} onClick={() => handleModeChange('Theme')}>Theme</button>
							{isThemeMode && (
								<select className="select" value={form.defaultTheme} onChange={e => set('defaultTheme', e.target.value)}>
									{hasSeasonal && <option value="Christmas/NewYear">Christmas/NewYear</option>}
									{hasUkCities && <option value="London/Edinburgh">London/Edinburgh</option>}
									{nonGeneralThemes.map(t => (
										<option key={t.id} value={t.name}>{t.name}</option>
									))}
								</select>
							)}
						</div>
						<div className="small muted" style={{ marginTop: 6 }}>When Theme is selected, General is excluded.</div>
					</div>
					<label className="grow">Default Language
						<select className="select" value={form.defaultLanguage} onChange={e => set('defaultLanguage', e.target.value)}>
							<option value="EN">EN</option>
							<option value="TR">TR</option>
						</select>
					</label>
					<label className="row" style={{ gap: 8 }}>
						<input type="checkbox" checked={form.allowSkips} onChange={e => set('allowSkips', e.target.checked)} />
						Allow Skips
					</label>
				</div>
				<div className="hr" />
				<div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
					<div className="grow">
						<div className="section-title">Teams</div>
						<div className="small muted" style={{ marginBottom: 6 }}>Rename team names</div>
						{teamNames.map((n, i) => (
							<div key={i} className="row" style={{ marginBottom: 6 }}>
								<div className="small muted" style={{ width: 70 }}>Team {i + 1}</div>
								<input className="input grow" value={n} onChange={e => {
									const arr = teamNames.slice()
									arr[i] = e.target.value
									setTeamNames(arr)
								}} />
							</div>
						))}
					</div>
				</div>
				<div className="hr" />
				<div className="row" style={{ justifyContent: 'flex-end' }}>
					<button className="btn" onClick={onClose}>Cancel</button>
					<button className="btn primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
				</div>
			</div>
		</div>
	)
}


