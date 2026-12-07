import Image from "next/image";

// The split layout shared by Login and Register: big logo + illustration on the left,
// a white card on a gray panel on the right.
export default function AuthShell({ title, children }) {
  return (
    <div className="auth">
      <section className="auth-left">
        <div className="auth-brand">
          <Image src="/logo.png" alt="LearnGo" width={332} height={85} priority />
          <p className="tagline"><span>Practice</span><span>Learn</span><span>Grow</span></p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-hero" src="/hero.png" alt="" />
      </section>

      <section className="auth-right">
        <div className="auth-card">
          <div className="auth-card-head">
            <h1>{title}</h1>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/card-art.png" alt="" />
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
