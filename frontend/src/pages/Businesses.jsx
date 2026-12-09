import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, ArrowUpRight, Store, CheckCircle2, PauseCircle } from "lucide-react";
import api from "../api";

export default function Businesses() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/businesses", { params: { q } });
      setRows(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Shop Directory</span>
          <h1>Businesses</h1>
          <p>Register shops, manage business links, activation, QR codes, and NFC setup.</p>
        </div>
        <Link className="btn primary" to="/admin/businesses/new">
          <Plus size={17} aria-hidden="true" />
          <span>Add business</span>
        </Link>
      </div>

      <section className="panel">
        <div className="toolbar">
          <search>
            <div className="searchbox">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                name="q"
                aria-label="Search business name or 4-digit code"
                autoComplete="off"
                spellCheck={false}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search business name or 4-digit code..."
              />
            </div>
          </search>
          <span className="muted" role="status" aria-live="polite">
            {rows.length} {rows.length === 1 ? "result" : "results"}
          </span>
        </div>

        {loading ? (
          <div className="empty-state" role="status" aria-live="polite">
            Loading businesses…
          </div>
        ) : rows.length ? (
          <div tabIndex={0} role="region" aria-labelledby="businesses-table-caption" className="table-wrapper">
            <table>
              <caption id="businesses-table-caption" className="visually-hidden">
                Registered businesses directory
              </caption>
              <thead>
                <tr>
                  <th scope="col">Business</th>
                  <th scope="col">Shop code</th>
                  <th scope="col">Links</th>
                  <th scope="col">Scans</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="visually-hidden">Configure</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.businessId}>
                    <th scope="row">
                      <div className="table-business">
                        <div className="avatar">
                          {b.logoUrl ? (
                            <img
                              src={b.logoUrl}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            b.name[0]
                          )}
                        </div>
                        <div>
                          <b>{b.name}</b>
                          <small>{b.address || "Address not added"}</small>
                        </div>
                      </div>
                    </th>
                    <td data-label="Shop code">
                      <code className="code-badge">{b.shopCode}</code>
                    </td>
                    <td data-label="Links">{b.links?.filter((x) => x.active).length || 0} active</td>
                    <td data-label="Scans" className="mono">
                      {b.scans || 0}
                    </td>
                    <td data-label="Status">
                      <span className={`status ${b.active ? "active" : "inactive"}`}>
                        {b.active ? (
                          <CheckCircle2 size={13} aria-hidden="true" />
                        ) : (
                          <PauseCircle size={13} aria-hidden="true" />
                        )}
                        <span>{b.active ? "Active" : "Inactive"}</span>
                      </span>
                    </td>
                    <td data-label="Action">
                      <Link
                        className="icon-link"
                        to={`/admin/businesses/${b.businessId}`}
                        aria-label={`Configure ${b.name}`}
                      >
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <Store size={26} aria-hidden="true" />
            <b>No businesses found</b>
            <span>Register your first shop to get started.</span>
          </div>
        )}
      </section>
    </>
  );
}
