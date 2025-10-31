"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import MapView from "../components/MapView";

const API_BASE = "http://localhost:8000";
const IPINFO_BASE = "https://ipinfo.io";

const ipRegex =
  /^(25[0-5]|2[0-4]\d|[01]?\d\d?)((\.)(25[0-5]|2[0-4]\d|[01]?\d\d?)){3}$/;

export default function Home() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [inputIp, setInputIp] = useState("");
  const [geoInfo, setGeoInfo] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState([]);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchGeo();
    loadHistory();
  }, []);

  const fetchGeo = async () => {
    setError(null);
    try {
      const res = await axios.get(`${IPINFO_BASE}/geo`);
      setGeoInfo(res.data);
    } catch {
      setError("Failed to fetch current IP info");
    }
  };

  const searchIp = async (ip) => {
    if (!ipRegex.test(ip)) {
      setError("Invalid IP address");
      return;
    }
    setError(null);
    try {
      const res = await axios.get(`${IPINFO_BASE}/${ip}/geo`);
      setGeoInfo(res.data);
      await axios.post(`${API_BASE}/api/history`, { ip }, { headers });
      loadHistory();
    } catch {
      setError("Failed to fetch info (maybe rate limited).");
    }
  };

  const loadHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/history`, { headers });
      setHistory(res.data);
      console.log(res.message);
    } catch {
      setError("Could not load history");
    }
  };

  const deleteSelected = async () => {
    if (selected.length === 0) return;
    await axios.delete(`${API_BASE}/api/history`, {
      headers,
      data: { ids: selected },
    });
    setSelected([]);
    loadHistory();
  };

  const clearSearch = () => {
    setInputIp("");
    fetchGeo();
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">IP Locator</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Welcome, {user.email}
              </p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center justify-center rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Left Column - Search and History */}
          <div className="md:col-span-1 space-y-6">
            {/* Search Card */}
            <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Search IP
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  searchIp(inputIp);
                }}
                className="space-y-4"
              >
                <input
                  type="text"
                  placeholder="e.g. 8.8.8.8"
                  value={inputIp}
                  onChange={(e) => setInputIp(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background px-4 py-2 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-black/90 transition-colors"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="flex-1 rounded-lg border border-border bg-background px-4 py-2 font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </form>
              {error && (
                <div className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
                  {error}
                </div>
              )}
            </div>

            {/* History Card */}
            <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                History
              </h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {history.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No history yet
                  </p>
                )}
                {history.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(h.id)}
                      onChange={() =>
                        setSelected((prev) =>
                          prev.includes(h.id)
                            ? prev.filter((x) => x !== h.id)
                            : [...prev, h.id]
                        )
                      }
                      className="rounded border-border"
                    />
                    <span
                      onClick={() => {
                        setInputIp(h.ip);
                        searchIp(h.ip);
                      }}
                      className="flex-1 cursor-pointer text-sm font-medium text-primary hover:underline"
                    >
                      {h.ip}
                    </span>
                  </div>
                ))}
              </div>
              {history.length > 0 && (
                <button
                  onClick={deleteSelected}
                  disabled={selected.length === 0}
                  className="mt-4 w-full rounded-lg bg-red-500 px-4 py-2 font-medium text-white hover:bg-red-500/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Delete Selected ({selected.length})
                </button>
              )}
            </div>
          </div>

          {/* Right Column - IP Info */}
          <div className="md:col-span-2">
            {geoInfo ? (
              <div className="space-y-6">
                {/* IP Info Card */}
                <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-foreground mb-4">
                    IP Information
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(geoInfo).map(([key, value]) => (
                      <div key={key} className="border-b border-border pb-3">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          {key}
                        </p>
                        <p className="mt-1 text-sm font-medium text-foreground">
                          {typeof value === "string"
                            ? value
                            : JSON.stringify(value)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Map Card */}
                <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-foreground mb-4">
                    Location
                  </h2>
                  <div className="rounded-lg overflow-hidden bg-muted h-80">
                    <MapView loc={geoInfo.loc} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-muted/30 p-12 text-center">
                <p className="text-muted-foreground">
                  Search for an IP address or use your current location
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
