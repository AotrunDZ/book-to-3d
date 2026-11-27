// Each independent job occupies one lane for its entire duration.
export const blocks=Object.freeze([3,2,4,1,3,2,1,2])
export function schedule(lanes) {
  if(![1,2,4].includes(lanes)) throw new RangeError('无效通道数')
  const free=Array(lanes).fill(0)
  const assignments=blocks.map(duration=>{
    const lane=free.indexOf(Math.min(...free))
    const start=free[lane]
    free[lane]+=duration
    return {lane,start,end:free[lane],duration}
  })
  return {assignments,total:Math.max(...free)}
}
export function evaluate(errors, words, elapsed, deadline) {
  if(!(words>0 && elapsed>0 && deadline>0 && errors>=0)) throw new RangeError('无效记录')
  const rate=errors/words
  return {rate,accuracyPass:rate<=.2,timePass:elapsed<=deadline}
}
