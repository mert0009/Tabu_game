import React from 'react'

export default function Scoreboard({ teams, setTeams, onAddTeam, currentTeamIndex, settingsMode }) {
	const increment = (idx, delta) => {
		const copy = teams.map((t, i) => i === idx ? { ...t, score: Math.max(0, t.score + delta) } : t)
		setTeams(copy)
	}
	const rename = (idx, name) => {
		const copy = teams.map((t, i) => i === idx ? { ...t, name } : t)
		setTeams(copy)
	}
	return (
		<div className="panel scoreboard">
			<div className="row" style={{ justifyContent: 'space-between' }}>
				<strong>Scoreboard</strong>
				<button className="btn" onClick={onAddTeam}>+ Team</button>
			</div>
			<div className="hr" />
			{teams.map((team, idx) => (
				<div
					key={idx}
					className="team"
					style={idx === currentTeamIndex ? { borderColor: 'rgba(124, 58, 237, 0.8)', boxShadow: '0 0 0 2px rgba(124,58,237,0.25) inset' } : {}}
				>
					<input
						className="input"
						style={{ width: 150, opacity: settingsMode === 'default' ? 0.6 : 1 }}
						value={team.name}
						onChange={e => rename(idx, e.target.value)}
						disabled={settingsMode === 'default'}
					/>
					<div className="row">
						<button className="btn" onClick={() => increment(idx, -1)}>-</button>
						<div style={{ minWidth: 40, textAlign: 'center', fontWeight: 800 }}>{team.score}</div>
						<button className="btn" onClick={() => increment(idx, +1)}>+</button>
					</div>
				</div>
			))}
			<div className="small muted">Tip: <span className="kbd">C</span> correct, <span className="kbd">T</span> taboo, <span className="kbd">S</span> skip</div>
		</div>
	)
}


