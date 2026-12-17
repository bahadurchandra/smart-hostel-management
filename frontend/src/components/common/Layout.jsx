import Sidebar from './Sidebar';

const Layout = ({ children, ...nav }) => (
  <div className="min-h-screen bg-slate-100">
    <Sidebar {...nav} />
    <main className="min-w-0 p-4 lg:ml-60 lg:p-8">
      <div className="mx-auto max-w-6xl">{children}</div>
    </main>
  </div>
);

export default Layout;