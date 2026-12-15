// Synthetic two-band energy samples. These are not recordings or phoneme labels.
export function samples(noisy, test = false) {
  let seed = test ? 137 : 431
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  return Array.from({length:80}, (_, i) => {
    const label = i % 2
    const low = .2 + random() * .08
    const high = .5 + random() * .08
    const floor = noisy ? random() * .32 : 0
    return {x:[(label ? low : high) + floor, (label ? high : low) + floor], label}
  })
}
const sigmoid = x => 1 / (1 + Math.exp(-x))
export function trainDetailed(data, epochs) {
  const hidden = [[.23,-.28,.02],[-.31,.18,-.04],[.17,.33,.13]]
  const out = [.24,-.26,.12,0]
  function forward(x) {
    const h = hidden.map(([a,b,c]) => Math.tanh(a*x[0]+b*x[1]+c))
    const p = sigmoid(h.reduce((sum,v,j)=>sum+v*out[j],out[3]))
    return {h,p}
  }
  for (let epoch=0; epoch<epochs; epoch++) {
    for (const {x,label} of data) {
      const {h,p} = forward(x)
      const delta = p-label
      for (let j=0; j<h.length; j++) {
        const step = .055 * delta * out[j] * (1-h[j]*h[j])
        hidden[j][0] -= step*x[0]
        hidden[j][1] -= step*x[1]
        hidden[j][2] -= step
        out[j] -= .055*delta*h[j]
      }
      out[3] -= .055*delta
    }
  }
  return {
    predict: x => forward(x).p,
    forwardDetail: x => {
      const {h,p} = forward(x)
      return {x: [x[0], x[1]], h: [...h], p}
    },
    weights: {
      hidden: hidden.map(row => [...row]),
      out: [...out]
    }
  }
}
export function train(data, epochs) {
  return trainDetailed(data, epochs).predict
}
