/**
 * Som de brilho do shiny, gerado na hora com Web Audio (sem arquivo de áudio):
 * um "shhh" suave que sobe (ruído filtrado) e, por cima, vários sininhos agudos e rápidos
 * pulando entre a esquerda e a direita, como um cintilar.
 */

let context: AudioContext | null = null

function getContext() {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  context ??= new AudioContext()
  return context
}

/**
 * Sininhos: frequência (Hz), quando toca (s depois do início), volume e lado (-1 esquerda,
 * 1 direita). Notas altas de uma escala pentatônica, sem ordem fixa, para soar como cintilar.
 */
const chimes = [
  { frequency: 2349, at: 0.02, volume: 0.9, pan: -0.6 }, // D7
  { frequency: 3136, at: 0.07, volume: 0.7, pan: 0.5 }, // G7
  { frequency: 2637, at: 0.12, volume: 0.8, pan: -0.2 }, // E7
  { frequency: 3951, at: 0.17, volume: 0.6, pan: 0.7 }, // B7
  { frequency: 2960, at: 0.22, volume: 0.7, pan: -0.7 }, // F#7
  { frequency: 4699, at: 0.27, volume: 0.5, pan: 0.3 }, // D8
  { frequency: 3520, at: 0.33, volume: 0.55, pan: -0.4 }, // A7
  { frequency: 5274, at: 0.4, volume: 0.4, pan: 0.6 }, // E8
  { frequency: 4186, at: 0.48, volume: 0.35, pan: 0 }, // C8
]

/**
 * Um sininho: a nota com um parcial inarmônico (2,76x, como num sino de metal), ataque
 * instantâneo e decaimento curto.
 */
function playChime(
  audio: AudioContext,
  output: AudioNode,
  { frequency, at, volume, pan }: (typeof chimes)[number],
  start: number,
) {
  const time = start + at
  const panner = audio.createStereoPanner()
  panner.pan.value = pan
  panner.connect(output)

  for (const [ratio, level, decay] of [
    [1, 1, 0.35],
    [2.76, 0.35, 0.18],
  ] as const) {
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency * ratio

    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(volume * level, time + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decay)

    oscillator.connect(gain).connect(panner)
    oscillator.start(time)
    oscillator.stop(time + decay + 0.05)
  }
}

/** "Shhh" que sobe: ruído branco num filtro passa-banda que vai do médio para o agudo. */
function playShimmer(audio: AudioContext, output: AudioNode, start: number) {
  const duration = 0.6
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1

  const noise = audio.createBufferSource()
  noise.buffer = buffer

  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 6
  filter.frequency.setValueAtTime(3000, start)
  filter.frequency.exponentialRampToValueAtTime(11000, start + duration)

  const gain = audio.createGain()
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(0.35, start + 0.12)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  noise.connect(filter).connect(gain).connect(output)
  noise.start(start)
  noise.stop(start + duration)
}

export function playShinySound() {
  const audio = getContext()
  if (!audio) return
  // O navegador pode bloquear o som se a página ainda não recebeu nenhum clique.
  audio.resume().catch(() => {})

  const master = audio.createGain()
  master.gain.value = 0.14
  master.connect(audio.destination)

  const start = audio.currentTime + 0.01
  playShimmer(audio, master, start)
  for (const chime of chimes) playChime(audio, master, chime, start)
}
