import Sparkle from './Sparkle';
export default function TopBar({ left = [], right, active }) {
  return (<header className="topbar"><nav>{left.map(([l, h]) => <a key={h} href={h} className={active === h ? 'on' : ''}>{l}</a>)}</nav>
    <a href="/" className="tb"><span className="logo"><Sparkle className="" style={{ width: 16, height: 16 }} /></span>QuizRoom</a><div className="tr">{right}</div></header>);
}
