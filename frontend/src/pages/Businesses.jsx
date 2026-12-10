import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, ArrowUpRight, Store, CheckCircle2, PauseCircle, AlertCircle } from "lucide-react";
import api from "../api";

export default function Businesses() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/businesses", { params: { q }, signal: controller.signal });
        setRows(data);
      } catch (err) {
        if (err.name !== "CanceledError" && err.code !== "ERR_CANCELED") {
          setError(err.response?.data?.message || "Could not load businesses.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [q]);

  const filtered = useMemo(() => {
    if (tab === "active") return rows.filter((b) => b.active);
    if (tab === "inactive") return rows.filter((b) => !b.active);
    return rows;
  }, [rows, tab]);

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Businesses</h1>
          <p>Register shops, manage business links, QR codes, and NFC setup.</p>
        </div>
        <Link className="btn primary" to="/admin/businesses/new">
          <Plus size={17} aria-hidden="true" />
          <span>Add business</span>
        </Link>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="tab-bar" role="tablist" aria-label="Filter businesses by status" style={{ marginBottom: 0 }}>
            {[
              ["all", "All"],
              ["active", "Active"],
              ["inactive", "Inactive"]
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <search>
            <div className="searchbox">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                name="q"
                aria-label="Search business name or 4-digit code"
                autoComplete="off"
                spellCheck={false}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name or 4-digit ID..."
              />
            </div>
          </search>
        </div>

        {error && (
          <div className="error-box" role="alert" style={{ marginBottom: 16 }}>
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="empty-state" role="status" aria-live="polite">
            Loading businesses…
          </div>
        ) : filtered.length ? (
          <div tabIndex={0} role="region" aria-labelledby="businesses-table-caption" className="table-wrapper">
            <table>
              <caption id="businesses-table-caption" className="visually-hidden">
                Registered businesses directory
              </caption>
              <thead>
                <tr>
                  <th scope="col">Business</th>
                  <th scope="col">Shop ID</th>
                  <th scope="col" className="num">
                    Active links
                  </th>
                  <th scope="col" className="num">
                    Scans
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="visually-hidden">Configure</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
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
                          <small>{b.address || "No address added"}</small>
                        </div>
                      </div>
                    </th>
                    <td data-label="Shop ID">
                      <code className="code-badge">{b.shopCode}</code>
                    </td>
                    <td data-label="Active links" className="num mono">
                      {b.links?.filter((x) => x.active).length || 0}
                    </td>
                    <td data-label="Scans" className="num mono">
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
                    <td data-label="Configure">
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
            <span>Try clearing the search or add a new shop.</span>
          </div>
        )}
      </section>
    </>
  );
}
