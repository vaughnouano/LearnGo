import Image from "next/image";

// The split layout shared by Login and Register: editorial monochrome branding on the left,
// elevated crisp auth card on the right.
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth lg-auth">
      <style>{`
        .lg-auth-left {
          background-color: #ffffff;
          background-image: radial-gradient(#d4d4d4 1px, transparent 1px);
          background-size: 22px 22px;
          border-right: 1px solid #e6e6e6;
          padding-top: 9vh;
        }
        .lg-auth-brand {
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(6px);
          border: 1px solid #e6e6e6;
          border-radius: 18px;
          padding: 26px 28px;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.05);
          max-width: 440px;
          width: calc(100% - 40px);
        }
        .lg-auth-highlights {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-top: 18px;
          padding-top: 16px;
          border-top: 1px solid #ececec;
          text-align: left;
        }
        .lg-auth-hl {
          background: #fafafa;
          border: 1px solid #e8e8e8;
          border-radius: 10px;
          padding: 9px 10px;
        }
        .lg-auth-hl strong {
          display: block;
          font-size: 0.78rem;
          letter-spacing: 0.02em;
          color: #0a0a0a;
        }
        .lg-auth-hl span {
          display: block;
          font-size: 0.72rem;
          color: #6b6b6b;
          margin-top: 2px;
        }
        .lg-auth-right {
          background-color: #f3f3f3;
          background-image:
            linear-gradient(to right, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 0, 0, 0.03) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .lg-auth-card {
          max-width: 430px;
          border: 1.5px solid #0a0a0a;
          border-radius: 18px;
          box-shadow: 8px 8px 0 #0a0a0a;
          background: #ffffff;
        }
        .lg-auth-stripe {
          height: 6px;
          background: repeating-linear-gradient(
            90deg,
            #0a0a0a 0px,
            #0a0a0a 36px,
            #ffffff 36px,
            #ffffff 40px
          );
          border-bottom: 1px solid #0a0a0a;
        }
        .lg-auth-card-head {
          padding: 20px 8px 10px 24px;
          height: auto;
          min-height: 118px;
          border-bottom: 1px solid #efefef;
          background: linear-gradient(180deg, #ffffff 0%, #fafafa 100%);
        }
        .lg-auth-card-head img {
          height: 104px;
          width: auto;
          filter: contrast(1.08);
        }
        .lg-input-wrap {
          display: flex;
          align-items: stretch;
          border: 1px solid var(--line);
          border-radius: 9px;
          background: #fff;
          overflow: hidden;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .lg-input-wrap:focus-within {
          border-color: #0a0a0a;
          box-shadow: 0 0 0 2px rgba(10, 10, 10, 0.12);
        }
        .lg-input-wrap input {
          border: 0 !important;
          outline: none !important;
          box-shadow: none !important;
          flex: 1;
        }
        .lg-input-toggle {
          border: 0;
          border-left: 1px solid var(--line);
          background: #fafafa;
          color: #0a0a0a;
          padding: 0 13px;
          font: inherit;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s;
        }
        .lg-input-toggle:hover {
          background: #ededed;
        }
        .lg-demo-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          background: #fafafa;
          border: 1px dashed #bdbdbd;
        }
        @media (max-width: 860px) {
          .lg-auth-left { border-right: 0; border-bottom: 1px solid #e6e6e6; padding: 28px 16px; }
          .lg-auth-card { box-shadow: 5px 5px 0 #0a0a0a; }
          .lg-auth-highlights { grid-template-columns: 1fr; }
        }
      `}</style>

      <section className="auth-left lg-auth-left">
        <div className="auth-brand lg-auth-brand">
          <Image src="/logo.png" alt="LearnGo" width={290} height={74} priority />
          <p className="tagline" style={{ gap: 10, marginTop: 16 }}>
            <span className="pill">Practice</span>
            <span className="pill">Learn</span>
            <span className="pill pill-dark">Grow</span>
          </p>
          <p className="hint" style={{ marginTop: 12, fontSize: "0.9rem" }}>
            Courses, structured lessons, quizzes, and progress tracking in one focused workspace.
          </p>
          <div className="lg-auth-highlights">
            <div className="lg-auth-hl">
              <strong>01 · Catalog</strong>
              <span>Browse &amp; enroll</span>
            </div>
            <div className="lg-auth-hl">
              <strong>02 · Lessons</strong>
              <span>Track mastery</span>
            </div>
            <div className="lg-auth-hl">
              <strong>03 · Quizzes</strong>
              <span>Instant scores</span>
            </div>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-hero" src="/hero.png" alt="" />
      </section>

      <section className="auth-right lg-auth-right">
        <div className="auth-card lg-auth-card">
          <div className="lg-auth-stripe" aria-hidden="true" />
          <div className="auth-card-head lg-auth-card-head">
            <div style={{ paddingRight: 8 }}>
              <h1>{title}</h1>
              {subtitle && (
                <p className="hint small" style={{ marginTop: 8 }}>
                  {subtitle}
                </p>
              )}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/card-art.png" alt="" />
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
