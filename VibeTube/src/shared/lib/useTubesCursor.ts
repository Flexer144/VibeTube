import { useEffect, type RefObject } from 'react'

// A short luminous trail, drawn locally without a WebGL dependency.
export function useTubesCursor(ref: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
    const resize = () => {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }
    resize()
    let frame = 0
    const points: { x:number, y:number, time:number }[] = []
    function draw() {
      if (!ctx || !canvas) return
      const now = performance.now()
      while (points.length && now - points[0].time > 350) points.shift()
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.lineCap = 'round'
      ctx.shadowBlur = 12
      ctx.shadowColor = '#6366f1'
      for (let i=1; i<points.length; i++) {
        const a = points[i-1], b = points[i]
        ctx.globalAlpha = 1 - (now - a.time) / 350
        ctx.strokeStyle = i % 2 ? '#a5b4fc' : '#8b5cf6'
        ctx.lineWidth = 6 * ctx.globalAlpha
        ctx.beginPath()
        ctx.moveTo(a.x,a.y)
        ctx.lineTo(b.x,b.y)
        ctx.stroke()
      }
      frame = points.length ? requestAnimationFrame(draw) : 0
    }
    const move = (event: PointerEvent) => {
      points.push({x:event.clientX, y:event.clientY, time:performance.now()})
      if (!frame) frame = requestAnimationFrame(draw)
    }
    window.addEventListener('resize',resize)
    window.addEventListener('pointermove',move)
    return () => {
      window.removeEventListener('resize',resize)
      window.removeEventListener('pointermove',move)
      cancelAnimationFrame(frame)
    }
  },[ref])
}
