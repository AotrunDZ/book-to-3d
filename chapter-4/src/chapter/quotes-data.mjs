// app/src/chapter/quotes-data.mjs — Canonical L2-only verbatim quotes synced 1:1 with design/quotes.json (8 quotes, <= 13 words each, 86 words total via whitespace split)
export const VERIFIED_QUOTES = {
  q01_dahl_epigraph: {
    page: '69',
    epigraph_page: '60',
    speaker: 'George Dahl',
    segments: ['Do what you want at Google—not what Google wants you to do']
  },
  q02_deng_draft: {
    page: '62',
    speaker: 'Li Deng',
    segments: ["I just couldn't believe they had gotten the same results as me."]
  },
  q03_hinton_keyboard: {
    page: '64',
    speaker: 'Geoffrey Hinton',
    segments: ['being interrupted while typing code on a keyboard by someone else']
  },
  q04_hinton_gpu_email: {
    page: '65',
    speaker: 'Geoffrey Hinton (email to Li Deng)',
    segments: ['we are a well funded Canadian university, not a poor software seller.']
  },
  q05_peter_lee_budget: {
    page: '66',
    speaker: 'Peter Lee',
    segments: ['hired at Microsoft a year earlier,', 'none of this stuff would have happened.']
  },
  q06_jaitly_2000h: {
    page: '69',
    speaker: 'Navdeep Jaitly',
    segments: ['Has anyone ever trained on two thousand hours?']
  },
  q07_hinton_2000h: {
    page: '69',
    speaker: 'Geoffrey Hinton',
    segments: ['No,', "But I don't see why it wouldn't work."]
  },
  q08_vanhoucke_league: {
    page: '69',
    speaker: 'Vincent Vanhoucke',
    segments: ['We just thought we were in a different league,']
  }
};

export function formatRegisteredQuote(id) {
  const q = VERIFIED_QUOTES[id];
  if (!q) return '';
  return q.segments.join(' / ');
}
