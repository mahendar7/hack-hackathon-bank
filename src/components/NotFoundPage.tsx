import { Link } from 'react-router-dom';
import { linkStyles } from './ui/styles';

export function NotFoundPage() {
  return (
    <div className="px-5 py-12 text-center">
      <h1 className="mb-3 text-3xl font-bold">404 - Page Not Found</h1>
      <p className="mb-4 text-slate-600">The page you're looking for doesn't exist.</p>
      <Link to="/" className={linkStyles}>
        Back to home
      </Link>
    </div>
  );
}
