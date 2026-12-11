import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { clearNavLog, readNavLog } from "../lib/navlog";
import { SiteLayout } from "../site/SiteLayout";

/** /status: shows the sign-in state and the recent page changes in this browser (for fixing navigation problems). */
export function Status() {
  const { session, profile, loading } = useAuth();
  const [log, setLog] = useState(readNavLog());
  return (
    <SiteLayout>
      <div className="w-container" style={{ padding: "40px 28px 80px" }}>
        <div className="card stack" style={{ gap: 12 }}>
          <h2>Diagnostics</h2>
          <table>
            <tbody>
              <tr><td>Signed in as</td><td><b>{session?.user.email ?? "not signed in"}</b></td></tr>
              <tr><td>Account role</td><td><b>{profile?.role ?? (session ? "no profile loaded" : "—")}</b></td></tr>
              <tr><td>School linked</td><td><b>{profile?.org_id ?? "none"}</b></td></tr>
              <tr><td>Still loading</td><td><b>{loading ? "yes" : "no"}</b></td></tr>
              <tr><td>Page address</td><td><b>{window.location.href}</b></td></tr>
            </tbody>
          </table>
          <div className="row wrap" style={{ gap: 8 }}>
            <Link className="button" to="/dashboard">Try Dashboard</Link>
            <Link className="button secondary" to="/login">Try Log In</Link>
            <button className="secondary" onClick={() => setLog(readNavLog())}>Refresh log</button>
            <button className="ghost" onClick={() => { clearNavLog(); setLog([]); }}>Clear log</button>
          </div>
          <h3 style={{ marginTop: 10 }}>Recent page changes (newest last)</h3>
          <table>
            <thead><tr><th>Time</th><th>Page</th><th>Signed in</th><th>Role</th><th>Loading</th><th>Why</th></tr></thead>
            <tbody>
              {log.map((e, i) => <tr key={i}><td>{e.t}</td><td><code>{e.path}</code></td><td>{e.session}</td><td>{e.role}</td><td>{e.loading ? "yes" : "no"}</td><td>{e.note ?? ""}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </SiteLayout>
  );
}
