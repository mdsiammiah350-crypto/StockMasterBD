import { Link } from "react-router-dom";
function NotFoundPage() {
  return <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm font-medium text-teal-700">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The page you requested does not exist or may have been moved.
      </p>
      <Link
    to="/"
    className="mt-6 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
  >
        Back to Dashboard
      </Link>
    </div>;
}
export {
  NotFoundPage
};
