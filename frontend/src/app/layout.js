import './globals.css';

export const metadata = {
  title: 'Todolist App',
  description: 'Kelola tugas harianmu dengan mudah',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}