import React from 'react'

export default function CardView({ card, language }) {
	if (!card) {
		return (
			<div className="panel card">
				<div className="muted">No card loaded. Press Next Card.</div>
			</div>
		)
	}
	const data = language === 'TR' ? { target: card.targetTr, taboo: card.tabooTr } : { target: card.targetEn, taboo: card.tabooEn }
	return (
		<div className="panel card" aria-live="polite">
			<div className="muted">{card.difficulty} · {card.theme}</div>
			<div className="card-target">{data.target}</div>
			<div>
				{(data.taboo || []).map((t, i) => (
					<span key={i} className="taboo-chip">🚫 {t}</span>
				))}
			</div>
		</div>
	)
}


