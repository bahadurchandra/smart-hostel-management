const AuthShell = ({ children }) => (
  <div className="grid min-h-screen bg-white lg:grid-cols-2">
    <section className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
      <p className="text-lg font-extrabold"><span className="mr-3 rounded-lg bg-accent px-2 py-1.5 text-ink">SH</span>SmartHostel</p>
      <div className="max-w-md">
        <h1 className="text-4xl font-extrabold leading-tight">Hostel life, handled in one place.</h1>
        <p className="mt-4 text-gray-400">Meals, attendance, leave requests, notices and room issues for students, staff and wardens.</p>
      </div>
      <p className="text-sm text-gray-500">Student, staff and admin access</p>
    </section>
    <section className="flex items-center justify-center p-6">{children}</section>
  </div>
);

export default AuthShell;
