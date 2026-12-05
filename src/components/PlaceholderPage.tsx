export function PlaceholderPage({ title, todo }: { title: string; todo: string }) {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      <p className="text-slate-600">TODO: {todo}</p>
    </div>
  );
}
