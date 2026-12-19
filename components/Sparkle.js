export default function Sparkle({ style, className = 'sp' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={className} style={style}><path fill="currentColor" d="M12 0c0 7 5 12 12 12-7 0-12 5-12 12 0-7-5-12-12-12 7 0 12-5 12-12z" /></svg>;
}
