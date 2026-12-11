"use client"

import { useSyncExternalStore } from "react"

const DAYS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
]

const subscribe = () => () => {}
const getDay = () => new Date().getDay()
const getServerDay = () => null

// "¡Feliz <weekday>!" in the visitor's own timezone. Rendered only in the
// browser: a static build would otherwise freeze the day it was built on.
export default function HappyDay({ className }: { className?: string }) {
  const day = useSyncExternalStore(subscribe, getDay, getServerDay)
  return (
    <p className={className}>{day === null ? null : `¡Feliz ${DAYS[day]}!`}</p>
  )
}
