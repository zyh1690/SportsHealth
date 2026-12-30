import {
  Box3, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, OrthographicCamera,
  Ray, Raycaster, Scene, ShaderMaterial, Vector3, WebGLRenderer,
} from 'three'
import { gunzipSync } from 'fflate'
import { unpackAtlas, isBone, hitRegion, relatedTo } from './model.mjs'
import { landmarks, labelIds, nearestDirection } from './regions.mjs'

const HOME = [0, 0.857, 0]
const RAD = Math.PI / 180
const limit = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
const palette = {
  bone: [242, 219, 184], muscle: [208, 87, 68],
  tendon: [223, 198, 167], cartilage: [151, 196, 204],
  active: [69, 225, 203],
}

// Draw all opaque structures in one call, then the translucent context in a second.
// Position-dependent grain and a rim light preserve relief on a small screen.
function tissueMaterial(translucent) {
  return new ShaderMaterial({
    vertexShader: `
      attribute vec3 tint;
      uniform float depthOffset;
      varying vec3 surface, base, point;
      void main() {
        point = position;
        surface = normalMatrix * normal;
        base = tint;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        if (depthOffset != 0.) gl_Position.z = .5 * gl_Position.z + depthOffset * gl_Position.w;
      }
    `,
    fragmentShader: `
      varying vec3 surface, base, point;
      uniform float opacity;
      void main() {
        vec3 n = normalize(surface);
        if(n.z < 0.) n = -n;
        vec3 l = normalize(vec3(-.52,.67,.68));
        float key = max(0.,dot(n,l));
        float fill = max(0.,dot(n,normalize(vec3(.76,.1,.36))));
        float spec = pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),26.);
        float rim = pow(max(0., 1.-abs(n.z)),3.);
        vec3 c = base * (.38 + .66 * key + .19 * fill);
        if(base.r > .48 && base.g < .56) {
          float fiber = sin(2300.*point.x + 1050.*point.z + sin(point.y*37.)*5.);
          c *= 1. + .055 * fiber * (1.-smoothstep(.6,2.,fwidth(point.x)*1200.));
        }
        c += vec3(.16,.15,.13) * spec + vec3(.13,.18,.19) * rim;
        gl_FragColor = vec4(c, opacity);
      }
    `,
    side: DoubleSide, transparent: translucent, depthWrite: !translucent,
    forceSinglePass: true, uniforms: {
      opacity: { value: translucent ? 0.09 : 1 },
      depthOffset: { value: 0 },
    },
  })
}

export function assemble(parts) {
  const total = parts.reduce((n,p) => n + p.count, 0)
  const xyz = new Float32Array(total * 3)
  const normals = new Int8Array(total * 3)
  const colors = new Uint8Array(total * 3)
  const indices = new Uint32Array(parts.reduce((n,p) => n + p.indices, 0))
  let start = 0
  parts.forEach(p => {
    p.start = start
    p.index = Uint32Array.from(p.faces, x => x + start)
    normals.set(p.normal, start * 3)
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
    for (let k = 0; k < p.xyz.length; k++) {
      const v = xyz[3 * start + k] = p.xyz[k] / 10000
      lo[k%3] = Math.min(lo[k%3], v)
      hi[k%3] = Math.max(hi[k%3], v)
    }
    p.center = lo.map((v,k) => (v + hi[k]) / 2)
    p.size = hi.map((v,k) => v - lo[k])
    p.bounds = new Box3(new Vector3(...lo), new Vector3(...hi))
    // A bounding-box center can fall in empty space on a curved muscle or rib.
    let nearest = Infinity
    for (let k = start * 3; k < (start + p.count) * 3; k += 3) {
      const dist = (xyz[k]-p.center[0])**2 + (xyz[k+1]-p.center[1])**2 + (xyz[k+2]-p.center[2])**2
      if (dist < nearest) {
        nearest = dist
        p.pin = [xyz[k], xyz[k+1], xyz[k+2]]
      }
    }
    start += p.count
    delete p.normal
    delete p.faces
    delete p.xyz
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(xyz, 3))
  geometry.setAttribute('normal', new BufferAttribute(normals, 3, true))
  geometry.setAttribute('tint', new BufferAttribute(colors, 3, true))
  geometry.setIndex(new BufferAttribute(indices, 1))
  const model = new Mesh(geometry, [tissueMaterial(false), tissueMaterial(true)])
  model.position.fromArray(HOME).negate()

  function paint(state) {
    const faint = []
    let count = 0
    const region = landmarks[state.regionId]
    // Reserve the front half of the depth range for a structure found via search.
    // Preserve ordinary occlusion when freely exploring the transparent layer.
    model.material[0].uniforms.depthOffset.value = state.reveal ? -.5 : 0
    model.material[1].uniforms.depthOffset.value = state.reveal ? .5 : 0
    for (const p of parts) {
      const bone = isBone(p)
      const selected = state.partId ? p.id === state.partId : region && relatedTo(p, region.id)
      p.visible = (state.layer !== 'bone' || bone) && (!state.isolate || selected) && !state.hidden?.has(p.id)
      if (!p.visible) continue
      const faded = (state.layer === 'xray' && !bone && !(state.partId && selected) && !state.isolate) || (!selected && state.reveal)
      p.faded = faded
      if (faded) faint.push(p)
      else {
        indices.set(p.index, count)
        count += p.indices
      }
      const regional = selected && !state.partId && !state.isolate
      const tone = regional ? region.id : selected ? 'active' : p.kind
      if (p.tone === tone) continue
      p.tone = tone
      const [r,g,b] = palette[regional ? p.kind : tone]
      const light = p.kind === 'muscle' && tone !== 'active' ? 0.87 + (p.start % 11) * 0.019 : 1
      for (let i = p.start * 3; i < (p.start + p.count) * 3; i += 3) {
        // Highlight the end of a long bone at the selected joint only.
        let weight = 0
        if (regional) {
          const [x,y,z] = region.anchor
          const distance = Math.hypot(xyz[i]-x, xyz[i+1]-y, xyz[i+2]-z) / region.span
          weight = limit((.29 - distance) * 12, 0, 1)
        }
        colors[i] = r * light * (1-weight) + palette.active[0] * weight
        colors[i+1] = g * light * (1-weight) + palette.active[1] * weight
        colors[i+2] = b * light * (1-weight) + palette.active[2] * weight
      }
    }
    geometry.clearGroups()
    geometry.addGroup(0, count, 0)
    const opaqueCount = count
    for (const p of faint) { indices.set(p.index, count); count += p.indices }
    if (count > opaqueCount) geometry.addGroup(opaqueCount, count - opaqueCount, 1)
    geometry.setDrawRange(0, count)
    geometry.attributes.tint.needsUpdate = true
    geometry.index.needsUpdate = true
  }
  // Skip entire structures on a miss. Only test triangles of meshes on the pick ray.
  const localRay = new Ray()
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3()
  function intersect(ray) {
    localRay.copy(ray).applyMatrix4(model.matrixWorld.clone().invert())
    let best = Infinity, result
    for (const p of parts) {
      if (!p.visible || !localRay.intersectsBox(p.bounds)) continue
      const offset = p.faded ? 20 : 0
      if (offset > best) continue
      for (let k = 0; k < p.index.length; k += 3) {
        a.fromArray(xyz,p.index[k] * 3)
        b.fromArray(xyz,p.index[k+1] * 3)
        c.fromArray(xyz,p.index[k+2] * 3)
        if (!localRay.intersectTriangle(a,b,c,false,hit)) continue
        const distance = localRay.origin.distanceTo(hit) + offset
        if (distance < best) {
          best = distance
          result = { part: p, region: hitRegion(p, hit.y), pin: hit.toArray() }
        }
      }
    }
    return result
  }
  return { model, paint, intersect }
}

export async function loadAtlas(url, signal) {
  const res = await fetch(url, { signal })
  if (!res.ok) throw Error('Atlas HTTP ' + res.status)
  const data = new Uint8Array(await res.arrayBuffer())
  return unpackAtlas(data[0] === 31 ? gunzipSync(data) : data)
}

export function createViewer(host, parts, callbacks) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
  if (!context) throw Error('WebGL2')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab;'
  canvas.setAttribute('aria-label', '三维人体，拖动旋转，滚轮或双指缩放。用方向键旋转，按 0 复位。')
  canvas.tabIndex = 0
  host.appendChild(canvas)
  const scene = new Scene()
  const camera = new OrthographicCamera(-1,1,1,-1,0.01,12)
  camera.position.z = 4
  const rig = new Group()
  const { model, paint, intersect } = assemble(parts)
  rig.add(model)
  scene.add(rig)
  const ray = new Raycaster()
  const point = new Vector3()
  const lookup = new Map(parts.map(p => [p.id, p]))
  const pointers = new Map()
  let state = {}, width, height, scale, frame = 0, alive = true
  let yaw = 0, pitch = 0, zoom = 1, panX = 0, panY = 0, pivot = HOME.slice()

  function project(coord) {
    point.fromArray(coord).applyMatrix4(model.matrixWorld).project(camera)
    return [(1 + point.x) * width / 2, (1 - point.y) * height / 2]
  }
  function labels() {
    const dir = nearestDirection(yaw)
    const selected = landmarks[state.regionId]
    const current = lookup.get(state.partId)
    const result = []
    const pad = width < 450 ? 12 : 24
    const dist = Math.min(width / 2 - pad - (width < 570 ? 64 : 104), Math.max((height - 108) * 0.28, width * 0.24))
    const append = (id, name, coord, active, alignment) => {
      const [x,y] = project(coord)
      if (x < 4 || y < 62 || x > width - 4 || y > height - 62) return
      let sign = Math.abs(x - width/2) < 6 ? alignment : x > width/2 ? 1 : -1
      // Keep short labels clear of the zoom controls on narrow viewports.
      const blocked = width < 571 && y < (width < 461 ? 139 : 246)
      if (blocked && sign > 0 && x <= width/2 + 6 && id !== 'region-neck') sign = -1
      if (active && sign * (x - width/2) > dist - 8) sign *= -1
      const end = width/2 + sign * (blocked && sign > 0 ? dist - (width < 461 ? 54 : 24) : dist)
      const dx = sign * (end - x)
      if (!active && (dx < 14 || result.some(l => l.sign === sign && Math.abs(l.y - y) < (width < 460 ? 30 : 36)))) return
      if (dx < 8) return
      result.push({ id, name, x, y, sign, dx, active })
    }
    if (current) append(current.id, current.title.split(' · ')[0], state.pin || current.pin, true, -1)
    if (!state.isolate) {
      for (const id of labelIds(dir, selected)) {
        const mark = landmarks[id]
        const active = state.regionId === id
        if (current && active) continue
        if (zoom > 1.35 && !active) continue
        if (dir % 2 && active && mark.side && mark.side !== (dir === 1 ? 'right' : 'left')) continue
        if (active && !current && ((dir === 0 && mark.rear) || (dir === 2 && ['chest','abdomen'].includes(mark.group)))) continue
        append(id, mark.name, mark.anchor, active, ['chest','lumbar','neck'].includes(mark.group) ? 1 : -1)
      }
    }
    callbacks.camera({ yaw, zoom, labels: result })
  }
  function draw() {
    if (!alive || !width || !height) return
    scale = Math.min(Math.max(height - 108, height * .66) / 1.84, width / .95) * zoom
    camera.left = (-width / 2 - panX) / scale
    camera.right = (width / 2 - panX) / scale
    camera.top = (height / 2 + panY) / scale
    camera.bottom = (-height / 2 + panY) / scale
    camera.updateProjectionMatrix()
    rig.rotation.set(pitch * RAD, yaw * RAD, 0)
    model.position.fromArray(pivot).negate()
    renderer.render(scene, camera)
    labels()
  }
  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    draw()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  function stop() { cancelAnimationFrame(frame); frame = 0 }
  function go(angle, center = HOME, span = 1.84) {
    stop()
    const from = { yaw, pitch, zoom, panX, panY, pivot: pivot.slice() }
    const dest = limit(1.84 / span, 1, 14)
    const delta = ((angle - yaw) % 360 + 540) % 360 - 180
    const start = performance.now()
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320
    function tick(now) {
      const t = duration ? 1 - (1 - Math.min(1, (now - start) / duration)) ** 3 : 1
      yaw = from.yaw + t * delta
      pitch = from.pitch * (1-t)
      panX = from.panX * (1-t)
      panY = from.panY * (1-t)
      zoom = from.zoom + (dest - from.zoom) * t
      pivot = from.pivot.map((v,i) => v + (center[i] - v) * t)
      draw()
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  function focus() {
    const p = lookup.get(state.partId)
    const mark = landmarks[state.regionId]
    if (p) go(yaw, p.center, Math.max(0.13, p.size[1]*1.42, p.size[0]*1.7, p.size[2]*1.7))
    else if (mark) go(yaw, mark.anchor, mark.span)
  }
  function zoomAt(factor, x = width/2, y = height/2) {
    stop()
    const next = limit(zoom * factor, 1, 14)
    if (next <= 1.001) { go(yaw); return }
    const ratio = next / zoom
    panX = panX * ratio + (x - width/2) * (1-ratio)
    panY = panY * ratio + (y - height/2) * (1-ratio)
    zoom = next
    constrain()
    draw()
  }
  function constrain() {
    const [cx,cy] = project(HOME)
    const margin = Math.max(0.2, zoom * 0.5) * height
    panX += limit(cx,-margin,width+margin) - cx
    panY += limit(cy,-margin,height+margin) - cy
  }
  function pick(e) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera({ x: (e.clientX-rect.left)*2/width-1, y: 1-(e.clientY-rect.top)*2/height }, camera)
    return intersect(ray.ray)
  }

  const events = new AbortController()
  const on = (type, handler) => canvas.addEventListener(type, handler, { signal: events.signal, passive: false })
  let down, moved, lastTap, lastHover = 0
  on('pointerdown', e => {
    if (e.button > 1) return
    canvas.setPointerCapture(e.pointerId)
    stop()
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    down = [e.clientX, e.clientY]
    moved = pointers.size > 1
    canvas.style.cursor = 'grabbing'
    callbacks.hover('')
  })
  on('pointermove', e => {
    const prev = pointers.get(e.pointerId)
    if (!prev) {
      if (e.pointerType === 'mouse' && performance.now() - lastHover > 75) {
        lastHover = performance.now()
        const hit = pick(e)
        canvas.style.cursor = hit ? 'pointer' : 'grab'
        callbacks.hover(hit?.part || null, e.clientX, e.clientY)
      }
      return
    }
    const x = e.clientX, y = e.clientY
    if (!moved && Math.hypot(x - down[0], y - down[1]) < 4) return
    moved = true
    pointers.set(e.pointerId, [x,y])
    if (pointers.size > 1) {
      const other = [...pointers.entries()].find(([id]) => id !== e.pointerId)[1]
      const dist = Math.hypot(other[0]-prev[0], other[1]-prev[1])
      const rect = canvas.getBoundingClientRect()
      panX += (x-prev[0])/2
      panY += (y-prev[1])/2
      if (dist > 4) zoomAt(Math.hypot(other[0]-x,other[1]-y)/dist,(other[0]+x)/2-rect.left,(other[1]+y)/2-rect.top)
    } else if (e.shiftKey || e.buttons === 4 || state.pan) {
      panX += x-prev[0]
      panY += y-prev[1]
      constrain()
      draw()
    } else {
      yaw += (x-prev[0]) * 280 / width
      pitch = limit(pitch+(y-prev[1])*130/height,-70,70)
      draw()
    }
  })
  on('pointerup', e => {
    if (!pointers.delete(e.pointerId)) return
    canvas.style.cursor = 'grab'
    if (moved) return
    const hit = pick(e)
    if (!hit) return
    const now = performance.now()
    const twice = lastTap && now - lastTap.time < 360 && lastTap.id === hit.part.id
    lastTap = { time: now, id: hit.part.id }
    callbacks.pick(hit, twice)
  })
  on('lostpointercapture', e => pointers.delete(e.pointerId))
  on('pointercancel', e => pointers.delete(e.pointerId))
  on('pointerleave', () => callbacks.hover(''))
  on('wheel', e => {
    e.preventDefault()
    const rect = canvas.getBoundingClientRect()
    zoomAt(Math.exp(-limit(e.deltaY * (e.deltaMode ? 16 : 1), -140, 140) * 0.0025),e.clientX-rect.left,e.clientY-rect.top)
  })
  on('keydown', e => {
    const key = e.key
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','0','+','=','-'].includes(key)) return
    e.preventDefault()
    stop()
    if (key === '0') go(0)
    else if (key === '+' || key === '=') zoomAt(1.3)
    else if (key === '-') zoomAt(1/1.3)
    else {
      yaw += key === 'ArrowRight' ? 15 : key === 'ArrowLeft' ? -15 : 0
      pitch = limit(pitch + (key === 'ArrowUp' ? -10 : key === 'ArrowDown' ? 10 : 0), -70, 70)
      draw()
    }
  })
  on('webglcontextlost', e => { e.preventDefault(); callbacks.lost() })

  resize()
  return {
    set(next) {
      const rebuild = ['regionId','partId','isolate','layer','reveal','hidden'].some(k => next[k] !== state[k])
      const reposition = next.pin !== state.pin
      state = next
      if (rebuild) paint(state)
      if (rebuild || reposition) draw()
    },
    zoomAt, focus, go,
    orient(angle) { go(angle, pivot, 1.84 / zoom) },
    destroy() {
      alive = false
      stop()
      events.abort()
      observer.disconnect()
      model.geometry.dispose()
      model.material.forEach(m => m.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
