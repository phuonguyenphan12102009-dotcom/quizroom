const P = { up: 'M7 17L17 7M9 7h8v8', left: 'M19 12H5m6-6l-6 6 6 6', right: 'M5 12h14m-6-6l6 6-6 6' };
export default function Icon({ n = 'up', size = '1em' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: '-0.12em', marginLeft: n === 'up' ? 4 : 0 }}><path d={P[n]} /></svg>;
}
