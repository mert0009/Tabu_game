import React, { useEffect, useRef, useState } from 'react'

export default function Timer({ seconds, running, onDone, keySeed }) {
	const [time, setTime] = useState(seconds)
	const intervalRef = useRef(null)

	useEffect(() => {
		setTime(seconds)
	}, [seconds, keySeed])

	useEffect(() => {
		if (!running) {
			clearInterval(intervalRef.current)
			return
		}
		intervalRef.current = setInterval(() => {
			setTime(t => {
				if (t <= 1) {
					clearInterval(intervalRef.current)
					onDone && onDone()
					return 0
				}
				return t - 1
			})
		}, 1000)
		return () => clearInterval(intervalRef.current)
	}, [running, onDone])

	const m = Math.floor(time / 60).toString().padStart(2, '0')
	const s = (time % 60).toString().padStart(2, '0')

	return <div className="timer">{m}:{s}</div>
}


