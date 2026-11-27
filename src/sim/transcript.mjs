function words(line) {
  return line.toLowerCase().replaceAll('’', "'").match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) || []
}

// Align at word level. Ties prefer a substitution, which keeps short examples readable.
export function compare(reference, transcript) {
  const a=words(reference), b=words(transcript)
  if (!a.length) throw new Error('需要至少一个参照词')
  const cost=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
  for(let i=0;i<=a.length;i++) cost[i][0]=i
  for(let j=0;j<=b.length;j++) cost[0][j]=j
  for(let i=1;i<=a.length;i++) {
    for(let j=1;j<=b.length;j++) {
      cost[i][j]=Math.min(cost[i-1][j-1]+Number(a[i-1]!==b[j-1]),cost[i-1][j]+1,cost[i][j-1]+1)
    }
  }
  const changes=[]
  let i=a.length, j=b.length
  while(i||j) {
    if(i && j && cost[i][j]===cost[i-1][j-1]+Number(a[i-1]!==b[j-1])) {
      if(a[i-1]!==b[j-1]) changes.push({type:'replace', expected:a[i-1], actual:b[j-1]})
      i--;j--
    } else if(i && cost[i][j]===cost[i-1][j]+1) {
      changes.push({type:'missing',expected:a[--i]})
    } else {
      changes.push({type:'extra',actual:b[--j]})
    }
  }
  const edits=cost[a.length][b.length]
  return {edits,words:a.length,rate:edits/a.length,changes:changes.reverse()}
}

// Deterministic column-by-column manual alignment counter (MT2/MT3 contract).
// refGaps / hypGaps are arrays of 0-based indices where the player placed a blank slot.
export function manualAlignCount(reference, transcript, { refGaps = [], hypGaps = [] } = {}) {
  const ref = words(reference)
  const hyp = words(transcript)
  if (!ref.length) throw new Error('需要至少一个参照词')
  const applyGaps = (arr, gaps) => {
    const out = [...arr]
    const sorted = [...gaps].sort((x, y) => x - y)
    let offset = 0
    for (const idx of sorted) {
      const pos = Math.max(0, Math.min(out.length, idx + offset))
      out.splice(pos, 0, null)
      offset++
    }
    return out
  }
  const rRow = applyGaps(ref, refGaps)
  const hRow = applyGaps(hyp, hypGaps)
  const cols = Math.max(rRow.length, hRow.length)
  let edits = 0
  const aligned = []
  for (let i = 0; i < cols; i++) {
    const r = rRow[i] ?? null
    const h = hRow[i] ?? null
    const match = r !== null && h !== null && r === h
    if (!match) edits++
    aligned.push({ ref: r, hyp: h, match })
  }
  return { edits, words: ref.length, rate: edits / ref.length, aligned }
}
