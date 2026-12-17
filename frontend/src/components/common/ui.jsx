import NotificationBell from "./NotificationBell";

export const PageHeader = ({ title, children }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
    <h1 className="text-xl font-semibold">{title}</h1>
    <div className="flex items-center gap-3">{children}<NotificationBell /></div>
  </div>
);

export const Card = ({ title, className = '', children }) => (
  <section className={`rounded-lg border border-gray-200 bg-white ${className}`}>
    {title && <h2 className="border-b border-gray-200 px-5 py-3 text-sm font-semibold">{title}</h2>}
    <div className="p-5">{children}</div>
  </section>
);

export const Diet = ({ diet }) => {
  const tone = diet === 'veg' ? 'border-emerald-600 bg-emerald-600' : 'border-rose-600 bg-rose-600';
  return (
    <span className={`inline-grid h-3.5 w-3.5 place-items-center rounded-sm border-2 bg-white ${tone.split(' ')[0]}`} title={diet === 'veg' ? 'Veg' : 'Non-veg'}>
      <span className={`h-1.5 w-1.5 rounded-full ${tone.split(' ')[1]}`} />
    </span>
  );
};