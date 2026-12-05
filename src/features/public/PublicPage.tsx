import { Link } from 'react-router-dom';
import { cardStyles, linkStyles } from '../../components/ui/styles';

const sections = [
  {
    title: 'About Our Bank',
    todo: 'Add bank information, mission statement, and services overview.',
  },
  {
    title: 'Privacy Policy',
    todo: 'Add detailed privacy policy and data protection information.',
  },
];

export function PublicPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-8 text-center text-4xl font-bold">My Bank - Public Information</h1>

      {sections.map((section) => (
        <section key={section.title} className={`${cardStyles} mb-6 p-4`}>
          <h2 className="mb-3 text-2xl font-semibold">{section.title}</h2>
          <p className="text-slate-600">TODO: {section.todo}</p>
        </section>
      ))}

      <nav className="mt-8 flex justify-center gap-4">
        <Link to="/login" className={linkStyles}>
          Login
        </Link>
        <Link to="/register" className={linkStyles}>
          Register
        </Link>
      </nav>
    </main>
  );
}
