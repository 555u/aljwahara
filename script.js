const page = document.body.dataset.page || 'home'
const transition = document.querySelector('.page-transition')
const cursorDot = document.querySelector('.cursor-dot')
const cursorRing = document.querySelector('.cursor-ring')
const toast = document.querySelector('.toast')
let audioContext
let ambientGain
let ambientOn = false

window.addEventListener('load', () => {
  transition?.classList.add('out')
  setTimeout(() => transition?.classList.remove('out'), 750)
})

document.addEventListener('pointermove', e => {
  document.documentElement.style.setProperty('--mx', `${e.clientX}px`)
  document.documentElement.style.setProperty('--my', `${e.clientY}px`)
  if (cursorDot) {
    cursorDot.style.left = `${e.clientX}px`
    cursorDot.style.top = `${e.clientY}px`
  }
  if (cursorRing) {
    cursorRing.animate({ left: `${e.clientX}px`, top: `${e.clientY}px` }, { duration: 260, fill: 'forwards' })
  }
})

document.querySelectorAll('a[href$=".html"], a[href="index.html"]').forEach(link => {
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const href = link.getAttribute('href')
    transition?.classList.remove('out')
    transition?.classList.add('in')
    setTimeout(() => location.href = href, 590)
  })
})

document.querySelectorAll('button, a, .reason-card, .scenario-card, .term-row').forEach(el => {
  el.addEventListener('pointerenter', () => cursorRing?.classList.add('hot'))
  el.addEventListener('pointerleave', () => cursorRing?.classList.remove('hot'))
})

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible')
  })
}, { threshold: .14 })

document.querySelectorAll('.reveal').forEach(el => observer.observe(el))

document.querySelectorAll('.magnetic').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2
    const y = e.clientY - r.top - r.height / 2
    el.style.transform = `translate(${x * .09}px, ${y * .09}px)`
  })
  el.addEventListener('pointerleave', () => el.style.transform = '')
})

const nameWrap = document.querySelector('.name-wrap')
if (nameWrap) {
  const name = nameWrap.querySelector('.name-en')
  nameWrap.addEventListener('pointermove', e => {
    const r = nameWrap.getBoundingClientRect()
    const rx = ((e.clientY - r.top) / r.height - .5) * -8
    const ry = ((e.clientX - r.left) / r.width - .5) * 10
    name.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`
  })
  nameWrap.addEventListener('pointerleave', () => name.style.transform = '')
}

function showToast(message) {
  if (!toast) return
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(showToast.t)
  showToast.t = setTimeout(() => toast.classList.remove('show'), 2200)
}

function toggleAmbient(btn) {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
    ambientGain = audioContext.createGain()
    ambientGain.gain.value = .035
    ambientGain.connect(audioContext.destination)
    const osc1 = audioContext.createOscillator()
    const osc2 = audioContext.createOscillator()
    const filter = audioContext.createBiquadFilter()
    osc1.type = 'sine'
    osc2.type = 'triangle'
    osc1.frequency.value = 54
    osc2.frequency.value = 81
    filter.type = 'lowpass'
    filter.frequency.value = 260
    osc1.connect(filter)
    osc2.connect(filter)
    filter.connect(ambientGain)
    osc1.start()
    osc2.start()
  }
  ambientOn = !ambientOn
  ambientGain.gain.setTargetAtTime(ambientOn ? .035 : 0, audioContext.currentTime, .2)
  btn.textContent = ambientOn ? 'sound on' : 'sound off'
}

document.querySelectorAll('.sound-toggle').forEach(btn => btn.addEventListener('click', () => toggleAmbient(btn)))

if (page === 'why') {
  document.querySelectorAll('.reason-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.reason-card').forEach(c => c !== card && c.classList.remove('open'))
      card.classList.toggle('open')
    })
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - .5
      const y = (e.clientY - r.top) / r.height - .5
      card.style.transform = `perspective(700px) rotateX(${y * -5}deg) rotateY(${x * 7}deg)`
    })
    card.addEventListener('pointerleave', () => card.style.transform = '')
  })
}

if (page === 'hypothetical') {
  const scenarios = {
    drive: { title: 'Late-night drive', copy: 'Windows cracked, city lights doing most of the talking, and an argument over who actually has better music taste.', annoy: 91, care: 100 },
    coffee: { title: 'Coffee at 1 AM', copy: 'A “quick coffee” that somehow becomes three hours of talking about everything and absolutely nothing.', annoy: 73, care: 98 },
    trip: { title: 'Saudi ↔ UAE escape', copy: 'A spontaneous plan with questionable timing, a solid playlist, and at least one story we would never explain properly to anyone else.', annoy: 86, care: 100 },
    studio: { title: 'Tattoo / piercing studio', copy: 'I pretend I am calm, you pretend I am not judging the pain tolerance competition, and somehow it becomes a whole event.', annoy: 82, care: 99 },
    aux: { title: 'The AUX dispute', copy: 'Diplomatic relations briefly collapse. A treaty is negotiated. You probably still get the AUX.', annoy: 99, care: 96 },
    dinner: { title: 'Overdressed dinner', copy: 'We act sophisticated for exactly twelve minutes before the conversation turns unserious.', annoy: 78, care: 100 },
    nothing: { title: 'Doing absolutely nothing', copy: 'No plans, no performance, no agenda. Just being in the same place and somehow that being enough.', annoy: 46, care: 100 }
  }
  const title = document.querySelector('#scenarioTitle')
  const copy = document.querySelector('#scenarioCopy')
  const annoyBar = document.querySelector('#annoyBar')
  const careBar = document.querySelector('#careBar')
  const annoyValue = document.querySelector('#annoyValue')
  const careValue = document.querySelector('#careValue')
  const cards = [...document.querySelectorAll('.scenario-card')]

  function renderScenario(key) {
    const s = scenarios[key]
    title.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 380 })
    copy.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520 })
    title.textContent = s.title
    copy.textContent = s.copy
    annoyBar.style.width = `${s.annoy}%`
    careBar.style.width = `${s.care}%`
    annoyValue.textContent = `${s.annoy}%`
    careValue.textContent = `${s.care}%`
    cards.forEach(c => c.classList.toggle('active', c.dataset.scenario === key))
  }

  cards.forEach(card => card.addEventListener('click', () => renderScenario(card.dataset.scenario)))
  document.querySelector('#randomScenario')?.addEventListener('click', () => {
    const keys = Object.keys(scenarios)
    renderScenario(keys[Math.floor(Math.random() * keys.length)])
  })
  document.querySelector('#chaosButton')?.addEventListener('click', () => {
    const pick = 55 + Math.floor(Math.random() * 45)
    annoyBar.style.width = `${pick}%`
    annoyValue.textContent = `${pick}%`
    showToast(pick > 88 ? 'chaos level: concerning' : 'chaos level: manageable')
  })
}

if (page === 'contract') {
  const checks = [...document.querySelectorAll('.term-row input')]
  const initials = document.querySelector('#initials')
  const progressBar = document.querySelector('#contractProgress span')
  const accept = document.querySelector('#acceptContract')
  const canvas = document.querySelector('#signatureCanvas')
  const ctx = canvas.getContext('2d')
  let drawing = false
  let signed = false

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)
    ctx.strokeStyle = '#f1eadf'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)

  function point(e) {
    const r = canvas.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  canvas.addEventListener('pointerdown', e => {
    drawing = true
    signed = true
    canvas.setPointerCapture(e.pointerId)
    const p = point(e)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
  })

  canvas.addEventListener('pointermove', e => {
    if (!drawing) return
    const p = point(e)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  })

  canvas.addEventListener('pointerup', () => {
    drawing = false
    updateContract()
  })

  document.querySelector('#clearSignature')?.addEventListener('click', () => {
    const r = canvas.getBoundingClientRect()
    ctx.clearRect(0, 0, r.width, r.height)
    signed = false
    updateContract()
  })

  function updateContract() {
    const checked = checks.filter(c => c.checked).length
    const initialed = initials.value.trim().length >= 2
    const total = checks.length + 2
    const score = checked + (initialed ? 1 : 0) + (signed ? 1 : 0)
    progressBar.style.width = `${score / total * 100}%`
    const ready = checked === checks.length && initialed && signed
    accept.classList.toggle('locked', !ready)
  }

  checks.forEach(c => c.addEventListener('change', updateContract))
  initials.addEventListener('input', updateContract)
  accept.addEventListener('click', () => {
    if (accept.classList.contains('locked')) return
    sessionStorage.setItem('aljawharaContract', 'accepted')
    showToast('contract accepted. dramatic, but legally adorable.')
    setTimeout(() => {
      transition?.classList.add('in')
      setTimeout(() => location.href = 'question.html', 590)
    }, 900)
  })
}

if (page === 'question') {
  const yes = document.querySelector('#yesButton')
  const convince = document.querySelector('#convinceButton')
  const note = document.querySelector('#hiddenNote')
  const question = document.querySelector('#questionText')
  const status = document.querySelector('#finalStatus')
  let convinced = false

  function celebrate() {
    const layer = document.querySelector('.celebrate')
    for (let i = 0; i < 75; i++) {
      const p = document.createElement('span')
      p.className = 'particle'
      p.style.left = `${Math.random() * 100}%`
      p.style.setProperty('--dur', `${2.8 + Math.random() * 3.2}s`)
      p.style.setProperty('--rot', `${Math.random() * 360}deg`)
      p.style.animationDelay = `${Math.random() * .8}s`
      layer.appendChild(p)
      setTimeout(() => p.remove(), 7000)
    }
  }

  yes.addEventListener('click', () => {
    celebrate()
    question.textContent = 'Okay. That was the answer I was hoping for.'
    status.textContent = `officially decided • ${new Date().toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' })}`
    note.textContent = 'No over-designed ending here. I just really like you, and I’m glad this gets to be ours now.'
    note.classList.add('show')
    yes.textContent = 'us > everything'
    convince.style.display = 'none'
  })

  convince.addEventListener('click', () => {
    convinced = !convinced
    note.classList.add('show')
    if (convinced) {
      note.textContent = 'Fine. Final argument: I want the ordinary parts too. The random calls, the bad moods, the dumb jokes, the quiet days, the drives, the disagreements, all of it. Not just the highlight reel.'
      convince.textContent = 'okay… continue'
    } else {
      note.textContent = 'And yes, you still get AUX more often than you deserve.'
      convince.textContent = 'one more argument'
    }
  })

  if (sessionStorage.getItem('aljawharaContract') !== 'accepted') {
    status.textContent = 'contract technically unsigned • rebellion accepted'
  }
}
