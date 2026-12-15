// Original looping electric piano miniature and glass wind chime. No samples.
const fs = require('node:fs')
const rate = 24000
const tau = 2 * Math.PI
const beat = 0.75
const song = new Float32Array(beat * 32 * rate)
const glass = new Float32Array(2.7 * rate)
function note(buffer, start, midi, volume, length, bell = false) {
  const hz = 440 * 2 ** ((midi - 69) / 12)
  const offset = Math.round(start * rate)
  for (let i = 0; i < rate * length; i++) {
    const t = i / rate, a = tau * hz * t
    const env = (1 - Math.exp(-t * (bell ? 850 : 185))) * Math.exp(-4 * t / length) * Math.min(1, (length - t) * 9)
    const wave = bell ? Math.sin(a) + Math.sin(2.71 * a) * .28 + Math.sin(4.16 * a) * .1 :
      .68 * Math.sin(a + .42 * Math.sin(2 * a) * Math.exp(-t * 7)) + .24 * Math.sin(a * 1.002) +
      .13 * Math.sin(a * 2.003) * Math.exp(-t * 3) + .065 * Math.sin(a * 3.009) * Math.exp(-t * 4)
    const pos = (offset + i) % buffer.length
    buffer[pos] += volume * env * wave
    if (!bell) buffer[(pos + 13500) % buffer.length] += volume * env * wave * .105
  }
}
const chords = [
  [41, 53, 60, 64, 69], [43, 55, 62, 65, 71], [40, 52, 59, 62, 67], [45, 57, 64, 67, 72],
  [38, 50, 57, 60, 65], [43, 55, 62, 65, 69], [36, 48, 55, 59, 64], [36, 55, 60, 64, 67]
]
const melody = [
  [0, 76], [1.5, 72], [2, 74], [3, 76], [4, 79], [6.5, 74], [7, 72],
  [8, 71], [9.5, 72], [10, 74], [11, 79], [12, 76], [15, 72],
  [16, 69], [17, 72], [18, 77], [19.5, 76], [20, 74], [21.5, 71], [22, 67],
  [24, 72], [25.5, 76], [26, 79], [28, 74], [29, 76], [30, 72]
]
chords.forEach((c, bar) => {
  note(song, bar * 4 * beat, c[0], .24, 4.5)
  ;[1, 2, 3, 4, 2, 3, 4, 3].forEach((idx, i) => note(song, (bar * 4 + i / 2) * beat, c[idx], .09 - i * .004, 2.4))
})
for (const [start, pitch] of melody) note(song, start * beat + .018, pitch, .21, 3.2)
for (const [t, n] of [[0, 91], [.13, 98], [.39, 95]]) note(glass, t, n, .115, 2.24, true)
function save(name, buffer) {
  const wav = Buffer.alloc(44 + buffer.length * 2)
  wav.write('RIFF')
  wav.writeUInt32LE(wav.length - 8, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate * 2, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(wav.length - 44, 40)
  buffer.forEach((v, i) => wav.writeInt16LE(Math.round(32767 * Math.tanh(v * 1.35)), 44 + i * 2))
  fs.writeFileSync('demo/' + name + '.wav', wav)
}
save('tide', song)
save('glass', glass)
