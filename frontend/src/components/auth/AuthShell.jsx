import { useEffect, useState } from 'react';
import { FaQrcode, FaMapMarkerAlt, FaCheckCircle } from 'react-icons/fa';

const QR = Array.from({ length: 81 }, (_, i) => {
  const r = Math.floor(i / 9), c = i % 9;
  const finder = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
  if (finder) return !(r % 3 === 1 && c % 3 === 1);
  return (i * 7 + r * 3 + c) % 3 === 0;
});

const glass = 'rounded-2xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-xl';

const Par = ({ k, className, children }) => (
  <div className={className} style={{
    '--k': k,
    transform: 'translate3d(calc(var(--mx, 0) * var(--k) * 1px), calc(var(--my, 0) * var(--k) * 1px), 0)',
    transition: 'transform .3s ease-out',
  }}>{children}</div>
);

const PassCard = () => {
  const [s, setS] = useState(299);
  useEffect(() => {
    const t = setInterval(() => setS(v => (v <= 0 ? 299 : v - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className={`w-60 p-4 ${glass}`}>
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span className="flex items-center gap-2"><FaQrcode /> Meal pass</span>
        <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-emerald-300">Valid</span>
      </div>
      <div className="mx-auto mt-3 grid w-32 grid-cols-9 gap-[2px] rounded-lg bg-white p-2">
        {QR.map((on, i) => <span key={i} className={`aspect-square rounded-[1px] ${on ? 'bg-slate-900' : ''}`} />)}
      </div>
      <p className="mt-3 text-center text-xs text-slate-300">
        Refreshes in <b className="font-mono text-white">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</b>
      </p>
    </div>
  );
};

const RingCard = () => (
  <div className={`flex w-56 items-center gap-4 p-4 ${glass}`}>
    <svg viewBox="0 0 60 60" className="h-14 w-14 -rotate-90">
      <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="6" />
      <circle cx="30" cy="30" r="26" fill="none" stroke="#34d399" strokeWidth="6" strokeLinecap="round" strokeDasharray="163.4" className="ring" />
    </svg>
    <div className="text-xs text-slate-300">
      <p className="flex items-center gap-1 font-semibold text-white"><FaMapMarkerAlt className="text-emerald-300" /> Checked in</p>
      <p>Inside the hostel zone</p>
    </div>
  </div>
);

const Toast = () => (
  <div className={`anim-up flex w-64 items-center gap-3 p-3 text-xs ${glass}`} style={{ '--d': '1400ms' }}>
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-400/20 text-emerald-300"><FaCheckCircle /></span>
    <span><b className="block text-white">Leave approved</b><span className="text-slate-300">Your gate pass is ready.</span></span>
  </div>
);

// const Logo = () => (
//   // <p className="flex items-center gap-3 text-lg font-extrabold text-white">
//   //   <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-white p-1 shadow-lg shadow-blue-600/30">
//   //     <img src="/logo-mark.png" alt="" className="h-full w-full object-contain" />
//   //   </span>
//   //   Smart<span className="text-violet-300">Hostel</span>
//   // </p>
// );

const AuthShell = ({ children }) => {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * 2);
    e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section onMouseMove={onMove} className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 lg:flex">
        <div className="anim-float pointer-events-none absolute -left-24 top-8 h-96 w-96 rounded-full bg-blue-600/40 blur-3xl" />
        <div className="anim-float pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-amber-400/20 blur-3xl" style={{ animationDelay: '-7s' }} />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '44px 44px' }} />

        {/* <div className="anim-up relative"><Logo /></div> */}

        <div className="relative">
          <h1 className="anim-up max-w-xl text-5xl font-extrabold leading-tight text-white" style={{ '--d': '100ms' }}>
            Hostel life, <span className="text-shine">handled</span> in one place.
          </h1>
          <p className="anim-up mt-4 max-w-md text-lg text-slate-400" style={{ '--d': '200ms' }}>
            Meals, attendance, leave, complaints, rooms and billing for students, staff and wardens.
          </p>
        </div>

        <div className="relative mx-auto h-[330px] w-full max-w-md">
          <Par k={10} className="absolute left-0 top-0"><div className="anim-float-s"><PassCard /></div></Par>
          <Par k={20} className="absolute right-0 top-20"><div className="anim-float-s" style={{ animationDelay: '-2.5s' }}><RingCard /></div></Par>
          <Par k={30} className="absolute bottom-0 left-8"><div className="anim-float-s" style={{ animationDelay: '-5s' }}><Toast /></div></Par>
        </div>
      </section>

      <section className="flex flex-col bg-slate-50 lg:items-center lg:justify-center">
        <div className="relative overflow-hidden bg-slate-900 px-6 pb-16 pt-10 lg:hidden">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-blue-600/40 blur-3xl" />
          <div className="relative"><p className="mt-4 text-2xl font-extrabold text-white">Hostel life, handled in one place.</p></div>
        </div>
        <div className="-mt-10 flex w-full justify-center px-4 pb-10 lg:mt-0 lg:p-6">{children}</div>
      </section>
    </div>
  );
};

export default AuthShell;