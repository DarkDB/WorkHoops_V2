'use client'

import { useEffect } from 'react'

// Si la direccion trae ?ref=etiqueta, lo avisa al servidor para contar la visita
// del enlace. La cookie solo se pide si se aceptaron las cookies opcionales.
export function RefCapture() {
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref')
    if (!ref) return

    const persist = localStorage.getItem('workhoops-cookie-consent') === 'all'
    fetch('/api/ref', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref, path: window.location.pathname, persist })
    }).catch(() => {})
  }, [])

  return null
}
