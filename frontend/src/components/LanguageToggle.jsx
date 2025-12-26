import React from 'react'

export default function LanguageToggle({ value, onChange }) {
	return (
		<div className="panel row" role="group" aria-label="Language">
			<button className={'btn ' + (value === 'EN' ? 'primary' : '')} onClick={() => onChange('EN')}>EN</button>
			<button className={'btn ' + (value === 'TR' ? 'primary' : '')} onClick={() => onChange('TR')}>TR</button>
		</div>
	)
}


