import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
const font = Plus_Jakarta_Sans({ subsets: ['vietnamese', 'latin'], variable: '--font' });
export const metadata = { title: 'QuizRoom', description: 'Phòng thi trắc nghiệm và đúng/sai' };
export default function Root({ children }) { return <html lang="vi" className={font.variable}><body>{children}</body></html>; }
