import React, { useEffect, useMemo, useRef, useState } from 'react'
import LanguageToggle from './components/LanguageToggle.jsx'
import Timer from './components/Timer.jsx'
import CardView from './components/CardView.jsx'
import Scoreboard from './components/Scoreboard.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import ThemeManager from './components/ThemeManager.jsx'
import { getSettings, listThemes, syncThemes, randomCard, updateSettings } from './api.js'
import Landing from './components/Landing.jsx'
import RestartForm from './components/RestartForm.jsx'

const difficulties = ['EASY', 'MODERATE', 'HARD', 'LEGENDARY']

export default function App() {
	// Appearance
	const [appearance, setAppearance] = useState('auto')
	const [settings, setSettings] = useState(null)
	const [language, setLanguage] = useState('EN')
	const [difficulty, setDifficulty] = useState('EASY')
	// Themes
	const [availableThemes, setAvailableThemes] = useState([])
	const [selectedThemeKey, setSelectedThemeKey] = useState('General') // one of: 'General', '__SEASONAL', '__UKCITIES', or a single theme
	const [activeTheme, setActiveTheme] = useState('General') // theme used for current round
	const [roundThemeIndex, setRoundThemeIndex] = useState(0)
	// Teams and round lifecycle
	const [currentTeamIndex, setCurrentTeamIndex] = useState(0)
	const [upNextTeamIndex, setUpNextTeamIndex] = useState(0)
	const [showCover, setShowCover] = useState(true)
	const [showLanding, setShowLanding] = useState(true)
	const [freestyle, setFreestyle] = useState(true)
	const [settingsMode, setSettingsMode] = useState('default') // 'default' | 'freestyle'
	const [showRestartPopup, setShowRestartPopup] = useState(false)
	const [isProgressive, setIsProgressive] = useState(false)
	const [card, setCard] = useState(null)
	const [running, setRunning] = useState(false)
	const [timerSeed, setTimerSeed] = useState(0)
	const [openSettings, setOpenSettings] = useState(false)
	const [teams, setTeams] = useState([{ name: 'Team A', score: 0 }, { name: 'Team B', score: 0 }])
	const teamsRef = useRef(teams)
	useEffect(() => { teamsRef.current = teams }, [teams])
	const [winnerTeam, setWinnerTeam] = useState(null)

	useEffect(() => {
		Promise.all([getSettings(), listThemes()]).then(([s, ths]) => {
			setSettings(s)
			setLanguage(s.defaultLanguage || 'EN')
			// apply default game mode if configured
			if (s?.defaultGameMode === 'progressive') {
				setIsProgressive(true)
			} else {
				setIsProgressive(false)
			}
			// apply settings mode independently
			if (s?.settingsMode === 'freestyle') {
				setSettingsMode('freestyle')
				setFreestyle(true)
			} else {
				setSettingsMode('default')
				setFreestyle(false)
			}
			const names = ths.map(t => t.name).filter(Boolean)
			names.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
			setAvailableThemes(names)
			// initialize selection from defaultTheme
			const initial = s.defaultTheme ? s.defaultTheme : 'General'
			setSelectedThemeKey(initial)
			setActiveTheme((s.defaultTheme && s.defaultTheme.length > 0) ? s.defaultTheme : 'General')
		}).catch(console.error)
	}, [])

	// If only "General" exists (fresh DB), try to populate themes from cards via sync endpoint, then refetch
	useEffect(() => {
		(async () => {
			if (availableThemes.length <= 1) {
				try {
					await syncThemes()
					const ths = await listThemes()
					const names = ths.map(t => t.name).filter(Boolean).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
					setAvailableThemes(names)
				} catch (e) {
					// ignore if sync not available
				}
			}
		})()
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [availableThemes.length])

	// Appearance handling
	useEffect(() => {
		const saved = localStorage.getItem('appearance') || 'auto'
		setAppearance(saved)
	}, [])
	useEffect(() => {
		const root = document.documentElement
		let mm
		const apply = (mode) => {
			if (mode === 'auto') {
				const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
				root.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
			} else {
				root.setAttribute('data-theme', mode)
			}
		}
		apply(appearance)
		if (appearance === 'auto' && window.matchMedia) {
			mm = window.matchMedia('(prefers-color-scheme: dark)')
			const listener = () => apply('auto')
			try { mm.addEventListener('change', listener) } catch { mm.addListener(listener) }
			return () => {
				try { mm.removeEventListener('change', listener) } catch { mm.removeListener(listener) }
			}
		}
	}, [appearance])
	const changeAppearance = (mode) => {
		localStorage.setItem('appearance', mode)
		setAppearance(mode)
	}

	// Theme group helpers
	const expandSelectedThemes = () => {
		// Convert selected key into an ordered list of actual theme names
		const expanded = []
		if (selectedThemeKey === 'Christmas/NewYear') {
			if (availableThemes.includes('Christmas')) expanded.push('Christmas')
			if (availableThemes.includes('NewYear')) expanded.push('NewYear')
		}
		else if (selectedThemeKey === 'London/Edinburgh') {
			if (availableThemes.includes('London')) expanded.push('London')
			if (availableThemes.includes('Edinburgh')) expanded.push('Edinburgh')
		}
		else if (availableThemes.includes(selectedThemeKey)) {
			expanded.push(selectedThemeKey)
		}
		else if (selectedThemeKey === 'General') {
			expanded.push('General')
		}
		// Fallback to General if none
		if (expanded.length === 0) expanded.push('General')
		// De-duplicate while preserving order
		return Array.from(new Set(expanded))
	}

	const loadCard = async (overrideTheme) => {
		try {
			// Keep theme fixed during a round unless explicitly overridden
			const useTheme = overrideTheme !== undefined ? overrideTheme : activeTheme
			const c = await randomCard({ difficulty, theme: useTheme })
			setCard(c)
		} catch (e) {
			alert(e.message)
		}
	}

	const startRound = async () => {
		// When starting a new round from cover, switch to the team that is up next
		setCurrentTeamIndex(upNextTeamIndex % Math.max(1, teamsRef.current.length))
		// Set active theme based on selection and roundThemeIndex
		const themes = expandSelectedThemes()
		const idx = roundThemeIndex % themes.length
		const themeThisRound = themes[idx]
		setActiveTheme(themeThisRound)
		await loadCard(themeThisRound)
		setTimerSeed(x => x + 1)
		setRunning(true)
		setShowCover(false)
	}

	const stopRound = () => setRunning(false)

	const winTarget = () => (isProgressive ? 30 : (settings?.pointsToWin ?? 0))
	const scoreMultiplier = (score) => {
		if (!isProgressive) return 1
		if (score >= 21) return 3
		if (score >= 12) return 2
		return 1
	}
	const checkVictory = (teamsState) => {
		const target = winTarget()
		if (!target) return false
		const winner = teamsState.find(t => (t.score || 0) >= target)
		if (winner) {
			setWinnerTeam({ ...winner })
			setRunning(false)
			setShowCover(false)
			return true
		}
		return false
	}
	const applyDelta = (deltaBase) => {
		if (!settings) return
		const copy = teams.map(t => ({ ...t }))
		const cur = copy[currentTeamIndex]
		const mult = scoreMultiplier(cur?.score || 0)
		const delta = isProgressive ? (deltaBase * mult) : deltaBase
		cur.score = Math.max(0, (cur?.score || 0) + delta)
		setTeams(copy)
		if (!checkVictory(copy)) {
			loadCard()
		}
	}
	const correct = () => applyDelta(settings?.pointsPerCorrect || 0)
	const taboo = () => applyDelta(settings?.penaltyTaboo || 0)
	const skip = () => { if (settings?.allowSkips) applyDelta(settings?.penaltySkip || 0) }

	const restart = () => {
		setRunning(false)
		setTimerSeed(x => x + 1)
		setCard(null)
		setTeams(teams.map(t => ({ ...t, score: 0 })))
		setCurrentTeamIndex(0)
		setRoundThemeIndex(0)
		const themes = expandSelectedThemes()
		setActiveTheme(themes[0] || 'General')
		setShowCover(true)
	}

	useEffect(() => {
		const onKey = (e) => {
			if (e.key.toLowerCase() === 'c') correct()
			if (e.key.toLowerCase() === 't') taboo()
			if (e.key.toLowerCase() === 's') skip()
			if (e.key.toLowerCase() === 'n') loadCard()
			if (e.key.toLowerCase() === ' ') {
				e.preventDefault()
				if (!running) startRound(); else stopRound()
			}
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	})

	if (!settings) {
		return <div className="container">Loading...</div>
	}

	const t = (en, tr) => language === 'TR' ? tr : en
	const selectedExpanded = expandSelectedThemes()

	// Landing page before game starts
	if (showLanding) {
		const defaultTheme = (selectedExpanded[0] || 'General')
		return (
			<div className="container">
				<Landing
					availableThemes={availableThemes}
					difficulties={difficulties}
					defaultLanguage={language}
					defaultDifficulty={difficulty}
					defaultThemeKey={defaultTheme}
					defaultTeams={teams}
					defaultAppearance={appearance}
					defaultFreestyle={settingsMode === 'freestyle'}
					defaultGameMode={isProgressive ? 'progressive' : 'normal'}
					defaultMaxPoints={settings?.pointsToWin || 15}
					onStart={({ teamNames, teamCount, startDifficulty, startThemeKey, startLanguage, startAppearance, settingsMode: newSettingsMode, gameMode, maxPoints }) => {
						const newTeams = Array.from({ length: Math.max(2, teamCount) }).map((_, i) => ({
							name: (teamNames?.[i] && teamNames[i].trim()) ? teamNames[i].trim() : `Team ${String.fromCharCode(65 + i)}`,
							score: 0
						}))
						setTeams(newTeams)
						setDifficulty(startDifficulty)
						setSelectedThemeKey(startThemeKey)
						let firstTheme = 'General'
						if (startThemeKey === 'Christmas/NewYear') {
							firstTheme = availableThemes.includes('Christmas') ? 'Christmas' : (availableThemes[0] || 'General')
						} else if (startThemeKey === 'London/Edinburgh') {
							firstTheme = availableThemes.includes('London') ? 'London' : (availableThemes[0] || 'General')
						} else {
							firstTheme = startThemeKey || 'General'
						}
						setActiveTheme(firstTheme)
						setLanguage(startLanguage)
						changeAppearance(startAppearance)
						const prog = (gameMode === 'progressive')
						setIsProgressive(prog)
						setSettingsMode(newSettingsMode)
						setFreestyle(newSettingsMode === 'freestyle')
						if (!prog && Number.isFinite(maxPoints) && maxPoints > 0) {
							setSettings(prev => prev ? ({ ...prev, pointsToWin: maxPoints }) : prev)
							// persist pointsToWin so Settings page stays in sync with Landing
							try {
								const payload = { ...(settings || {}), pointsToWin: maxPoints }
								updateSettings(payload).then(setSettings).catch(() => {})
							} catch {}
						}
						setShowLanding(false)
						setShowCover(true)
						setUpNextTeamIndex(0)
						setCurrentTeamIndex(0)
						setRoundThemeIndex(0)
						setWinnerTeam(null)
					}}
				/>
			</div>
		)
	}

	return (
		<div className="container">
			<div className="header">
				<div className="title">🎯 Tabu</div>
				<div className="row">
					<select className="select" value={difficulty} onChange={e => setDifficulty(e.target.value)} disabled={settingsMode === 'default'}>
						{difficulties.map(d => <option key={d} value={d}>{t(d, {
							EASY: 'KOLAY',
							MODERATE: 'ORTA',
							HARD: 'ZOR',
							LEGENDARY: 'EFSANE'
						}[d])}</option>)}
					</select>
					<select className="select" value={selectedThemeKey} onChange={e => setSelectedThemeKey(e.target.value)} style={{ minWidth: 260 }} disabled={settingsMode === 'default'}>
						<option value="General">General</option>
						{(availableThemes.includes('Christmas') || availableThemes.includes('NewYear')) && (
							<option value="Christmas/NewYear">Christmas/NewYear</option>
						)}
						{(availableThemes.includes('London') || availableThemes.includes('Edinburgh')) && (
							<option value="London/Edinburgh">London/Edinburgh</option>
						)}
						{availableThemes
							.filter(n => n !== 'General' && n !== 'Christmas' && n !== 'NewYear' && n !== 'London' && n !== 'Edinburgh')
							.map(n => <option key={n} value={n}>{n}</option>)}
					</select>
					<select className="select" value={appearance} onChange={e => changeAppearance(e.target.value)} title="Appearance" disabled={settingsMode === 'default'}>
						<option value="auto">Auto</option>
						<option value="light">Light</option>
						<option value="dark">Dark</option>
					</select>
					<div style={{ pointerEvents: settingsMode === 'default' ? 'none' : undefined, opacity: settingsMode === 'default' ? 0.6 : 1 }}>
						<LanguageToggle value={language} onChange={setLanguage} />
					</div>
					{settingsMode === 'freestyle' && (
						<button className="btn" onClick={() => setOpenSettings(true)}>{t('Settings', 'Ayarlar')}</button>
					)}
					<button className="btn" onClick={() => setShowRestartPopup(true)}>{t('Restart', 'Yeniden Başlat')}</button>
					<button className="btn danger" onClick={() => { setRunning(false); setWinnerTeam(null); setShowCover(true); setShowLanding(true) }}>{t('Shutdown', 'Kapat')}</button>
				</div>
			</div>

			<div className="grid">
				<div>
					<div className="panel toolbar">
						<button className="btn" onClick={loadCard}>{t('Next Card', 'Sonraki Kart')}</button>
						<button className={'btn ' + (running ? 'danger' : 'primary')} onClick={() => running ? stopRound() : startRound()}>
							{running ? t('Stop', 'Durdur') : t('Start', 'Başlat')}
						</button>
						<button className="btn" onClick={restart}>{t('Restart', 'Yeniden Başlat')}</button>
						<button className="btn success" onClick={correct}>{t('Correct', 'Doğru')}</button>
						<button className="btn danger" onClick={taboo}>Tabu</button>
						<button className="btn warning" onClick={skip} disabled={!settings.allowSkips}>{t('Skip', 'Pas')}</button>
						<div className="grow" />
						<div className="muted small">{t('Space: start/stop · C: correct · T: taboo · S: skip · N: next', 'Boşluk: başlat/durdur · C: doğru · T: tabu · S: pas · N: sonraki')}</div>
					</div>
					<div className="panel row" style={{ justifyContent: 'space-between' }}>
						<div className="small muted">{t('Active Theme', 'Aktif Tema')}: <strong>{activeTheme}</strong></div>
						<div className="small" style={{ fontWeight: 700 }}>{t('Playing', 'Oynayan')}: <span style={{ color: '#7c3aed' }}>{teams[currentTeamIndex]?.name}</span></div>
					</div>
					<CardView card={card} language={language} />
					<div className="panel">
						<Timer
							seconds={settings.roundTimeSeconds}
							running={running}
							onDone={() => {
								setRunning(false)
								// Rotate theme and team when time is up
								const themes = expandSelectedThemes()
								const nextIdx = (roundThemeIndex + 1) % themes.length
								setRoundThemeIndex(nextIdx)
								setActiveTheme(themes[nextIdx])
								// compute next team but apply when next round starts
								setUpNextTeamIndex((currentTeamIndex + 1) % Math.max(1, teamsRef.current.length))
								setShowCover(true)
								setCard(null)
							}}
							keySeed={timerSeed}
						/>
					</div>
				</div>
				<div>
					<Scoreboard
						teams={teams}
						setTeams={setTeams}
						currentTeamIndex={currentTeamIndex}
						settingsMode={settingsMode}
						onAddTeam={() => setTeams([...teams, { name: `Team ${String.fromCharCode(65 + teams.length)}`, score: 0 }])}
					/>
					<ThemeManager />
				</div>
			</div>

			<SettingsModal
				open={openSettings}
				onClose={() => setOpenSettings(false)}
				onSaved={(s) => {
					setSettings(s)
					setLanguage(s.defaultLanguage)
					// reflect default theme into selection if changed
					setSelectedThemeKey(s.defaultTheme)
					setActiveTheme(s.defaultTheme)
				}}
				teams={teams}
				onTeamsChange={(newTeams) => setTeams(newTeams)}
				appearance={appearance}
				onAppearanceChange={changeAppearance}
				isProgressiveActive={isProgressive}
			/>

			{showCover && (
				<div className="modal-backdrop">
					<div className="modal" style={{ textAlign: 'center' }}>
						<div style={{ fontSize: 18, marginBottom: 8 }}>{t('Next up', 'Sıradaki Takım')}</div>
						<div style={{ fontSize: 26, fontWeight: 800, marginBottom: 12, color: '#7c3aed' }}>{teams[upNextTeamIndex]?.name}</div>
						<div className="row" style={{ justifyContent: 'center', gap: 8, marginBottom: 10 }}>
							<select className="select" value={difficulty} onChange={e => setDifficulty(e.target.value)} disabled={settingsMode === 'default'}>
								{difficulties.map(d => <option key={d} value={d}>{t(d, {
									EASY: 'KOLAY', MODERATE: 'ORTA', HARD: 'ZOR', LEGENDARY: 'EFSANE'
								}[d])}</option>)}
							</select>
							<select className="select" value={selectedThemeKey} disabled={settingsMode === 'default'} onChange={e => {
								const key = e.target.value
								setSelectedThemeKey(key)
								let first = 'General'
								if (key === 'Christmas/NewYear') {
									first = availableThemes.includes('Christmas') ? 'Christmas' : (availableThemes[0] || 'General')
								} else if (key === 'London/Edinburgh') {
									first = availableThemes.includes('London') ? 'London' : (availableThemes[0] || 'General')
								} else {
									first = key || 'General'
								}
								setActiveTheme(first)
							}}>
								<option value="General">General</option>
								{(availableThemes.includes('Christmas') || availableThemes.includes('NewYear')) && (
									<option value="Christmas/NewYear">Christmas/NewYear</option>
								)}
								{(availableThemes.includes('London') || availableThemes.includes('Edinburgh')) && (
									<option value="London/Edinburgh">London/Edinburgh</option>
								)}
								{availableThemes
									.filter(n => n !== 'General' && n !== 'Christmas' && n !== 'NewYear' && n !== 'London' && n !== 'Edinburgh')
									.map(n => <option key={n} value={n}>{n}</option>)}
							</select>
							{settingsMode === 'freestyle' && (
								<button className="btn" onClick={() => setOpenSettings(true)}>{t('Settings', 'Ayarlar')}</button>
							)}
						</div>
						<div className="small muted" style={{ marginBottom: 18 }}>{t('Press Ready to begin. The timer starts and cards become visible.', 'Hazır’a basın. Sayaç başlar ve kartlar görünür.')}</div>
						<button className="btn primary" onClick={startRound}>{t('Ready', 'Hazır')}</button>
					</div>
				</div>
			)}
			{showRestartPopup && (
				<div className="modal-backdrop">
					<div className="modal" style={{ maxWidth: 720 }}>
						<h3 className="section-title">{t('Restart Game', 'Yeniden Başlat')}</h3>
						<div className="hr" />
						<RestartForm
							availableThemes={availableThemes}
							difficulties={difficulties}
							initialDifficulty={difficulty}
							initialThemeKey={selectedThemeKey}
							initialSettingsMode={settingsMode}
							initialGameMode={isProgressive ? 'progressive' : 'normal'}
							onCancel={() => { setShowRestartPopup(false); setShowLanding(true) }}
							onStart={({ difficulty: d, themeKey: tk, settingsMode: sm, gameMode: gm }) => {
								setDifficulty(d)
								setSelectedThemeKey(tk)
								setSettingsMode(sm)
								setFreestyle(sm === 'freestyle')
								setIsProgressive(gm === 'progressive')
								// reset scores and state, then start immediately
								const resetTeams = teams.map(t => ({ ...t, score: 0 }))
								setTeams(resetTeams)
								setCurrentTeamIndex(0)
								setUpNextTeamIndex(0)
								setRoundThemeIndex(0)
								let first = 'General'
								if (tk === 'Christmas/NewYear') {
									first = availableThemes.includes('Christmas') ? 'Christmas' : (availableThemes[0] || 'General')
								} else if (tk === 'London/Edinburgh') {
									first = availableThemes.includes('London') ? 'London' : (availableThemes[0] || 'General')
								} else {
									first = tk || 'General'
								}
								setActiveTheme(first)
								setShowRestartPopup(false)
								setShowCover(true)
								startRound()
							}}
						/>
					</div>
				</div>
			)}
			{winnerTeam && (
				<div className="modal-backdrop">
					<div className="modal" style={{ textAlign: 'center' }}>
						<div style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>🎉 {winnerTeam.name} {t('wins!', 'kazandı!')}</div>
						<div style={{ fontSize: 18, marginBottom: 16 }}>{t('Final Score:', 'Final Skor:')} {winnerTeam.score}</div>
						<div style={{ fontSize: 24, marginBottom: 16 }}>🎆🎊🎉🎇</div>
						<button className="btn primary" onClick={() => { setWinnerTeam(null); setShowLanding(true); }}>{t('Restart Game', 'Oyunu Yeniden Başlat')}</button>
					</div>
				</div>
			)}
		</div>
	)
}


