
import { useMemo, useState } from "react";
import {
  Activity, AlertTriangle, Bell, Check, CheckCircle2,
  ChevronRight, Clock3, Download, Home, LayoutDashboard,
  Leaf, MapPin, Menu, Search, ShieldCheck, Trash2,
  TrendingUp, Users, Wifi, X, ClipboardList, Building2,
  RefreshCw
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis, BarChart, Bar
} from "recharts";
import "./App.css";

const initialBins = [
  { id: "SB-F1-01", floor: 1, location: "Main corridor", fill: 34, distance: 42, updated: "2 min ago" },
  { id: "SB-F1-02", floor: 1, location: "Near Room 101", fill: 76, distance: 19, updated: "3 min ago" },
  { id: "SB-F1-03", floor: 1, location: "Cafeteria entrance", fill: 93, distance: 5, updated: "1 min ago" },
  { id: "SB-F2-01", floor: 2, location: "Library entrance", fill: 22, distance: 51, updated: "2 min ago" },
  { id: "SB-F2-02", floor: 2, location: "Near Room 204", fill: 84, distance: 12, updated: "4 min ago" },
  { id: "SB-F2-03", floor: 2, location: "East corridor", fill: 48, distance: 33, updated: "2 min ago" },
  { id: "SB-F3-01", floor: 3, location: "Computer lab lobby", fill: 96, distance: 3, updated: "1 min ago" },
  { id: "SB-F3-02", floor: 3, location: "Near Room 305", fill: 61, distance: 27, updated: "3 min ago" },
  { id: "SB-F4-01", floor: 4, location: "Seminar hall", fill: 15, distance: 58, updated: "2 min ago" },
  { id: "SB-F4-02", floor: 4, location: "West corridor", fill: 72, distance: 17, updated: "2 min ago" },
  { id: "SB-F4-03", floor: 4, location: "Near Room 410", fill: 41, distance: 38, updated: "5 min ago" },
  { id: "SB-F5-01", floor: 5, location: "Project lab entrance", fill: 91, distance: 6, updated: "1 min ago" },
  { id: "SB-F5-02", floor: 5, location: "Near Room 502", fill: 56, distance: 29, updated: "3 min ago" },
  { id: "SB-F6-01", floor: 6, location: "Terrace lobby", fill: 28, distance: 47, updated: "2 min ago" },
  { id: "SB-F6-02", floor: 6, location: "North corridor", fill: 88, distance: 10, updated: "4 min ago" },
];

const trendData = [
  { time: "8 AM", fill: 28 },
  { time: "9 AM", fill: 34 },
  { time: "10 AM", fill: 39 },
  { time: "11 AM", fill: 45 },
  { time: "12 PM", fill: 51 },
  { time: "1 PM", fill: 58 },
  { time: "2 PM", fill: 63 },
  { time: "3 PM", fill: 59 },
];

const floorData = [
  { floor: "Floor 1", available: 1, almost: 1, full: 1 },
  { floor: "Floor 2", available: 2, almost: 1, full: 0 },
  { floor: "Floor 3", available: 1, almost: 0, full: 1 },
  { floor: "Floor 4", available: 2, almost: 1, full: 0 },
  { floor: "Floor 5", available: 1, almost: 0, full: 1 },
  { floor: "Floor 6", available: 1, almost: 1, full: 0 },
];

const statusOf = (fill) =>
  fill >= 90 ? "Full" : fill >= 70 ? "Almost Full" : "Available";

const statusClass = (fill) =>
  fill >= 90 ? "full" : fill >= 70 ? "almost" : "available";

function StatCard({ title, value, note, icon: Icon, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <div className="stat-info">
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </div>
  );
}

function StatusBadge({ fill }) {
  const status = statusOf(fill);

  return (
    <span className={`status-badge ${statusClass(fill)}`}>
      <i />
      {status}
    </span>
  );
}

function BinCard({ bin, onSelect }) {
  return (
    <button className="bin-card" onClick={() => onSelect(bin)}>
      <div className="bin-card-top">
        <span className="bin-id">{bin.id}</span>
        <StatusBadge fill={bin.fill} />
      </div>
      <div className="bin-location">
        <MapPin size={14} />
        {bin.location}
      </div>
      <div className="fill-row">
        <span>Fill level</span>
        <strong>{bin.fill}%</strong>
      </div>
      <div className="progress-track">
        <div
          className={`progress-fill ${statusClass(bin.fill)}`}
          style={{ width: `${bin.fill}%` }}
        />
      </div>
      <div className="bin-card-bottom">
        <span>Floor {bin.floor}</span>
        <span>Updated {bin.updated}</span>
        <ChevronRight size={15} />
      </div>
    </button>
  );
}

function App() {
  const [portal, setPortal] = useState("Student");
  const [page, setPage] = useState("Overview");
  const [bins, setBins] = useState(initialBins);

  const [tasks, setTasks] = useState([
    { id: "CL-102", binId: "SB-F1-03", floor: 1, location: "Cafeteria entrance", priority: "Urgent", time: "10:42 AM", done: false },
    { id: "CL-103", binId: "SB-F3-01", floor: 3, location: "Computer lab lobby", priority: "Urgent", time: "10:38 AM", done: false },
    { id: "CL-104", binId: "SB-F5-01", floor: 5, location: "Project lab entrance", priority: "Urgent", time: "10:31 AM", done: false },
  ]);

  const [history, setHistory] = useState([]);
  const [floor, setFloor] = useState("All floors");

  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedBin, setSelectedBin] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  const available = bins.filter((b) => b.fill < 70).length;
  const almost = bins.filter((b) => b.fill >= 70 && b.fill < 90).length;
  const full = bins.filter((b) => b.fill >= 90).length;

  const average = Math.round(
    bins.reduce((sum, b) => sum + b.fill, 0) / bins.length
  );

  const pending = tasks.filter((t) => !t.done).length;
  const completed = tasks.filter((t) => t.done).length;

  const searchedBins = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return bins.filter((b) => {
      const matchesSearch =
        !term ||
        `${b.id} ${b.location} floor ${b.floor}`
          .toLowerCase()
          .includes(term);

      const matchesFloor =
        floor === "All floors" || b.floor === Number(floor);

      return matchesSearch && matchesFloor;
    });
  }, [bins, floor, searchTerm]);

  const searchedAvailableBins = useMemo(
    () =>
      searchedBins
        .filter((b) => b.fill < 70)
        .sort((a, b) => a.fill - b.fill),
    [searchedBins]
  );

  const searchedCleaningBins = useMemo(
    () => searchedBins.filter((b) => b.fill >= 90),
    [searchedBins]
  );

  const clearSearch = () => {
    setQuery("");
    setSearchTerm("");
  };

  const submitSearch = (e) => {
    e.preventDefault();
    setSearchTerm(query.trim());
  };

  const navItems =
    portal === "Student"
      ? [
          { name: "Overview", icon: LayoutDashboard },
          { name: "Floor-wise Availability", icon: Building2 },
          { name: "Bin Details", icon: Trash2 },
          { name: "Available Bin Recommendations", icon: MapPin },
        ]
      : [
          { name: "Overview", icon: LayoutDashboard },
          { name: "Cleaning Queue", icon: ClipboardList },
          { name: "Bin Monitoring", icon: Activity },
          { name: "Cleaning Task Management", icon: CheckCircle2 },
          { name: "Cleaning History", icon: Clock3 },
          { name: "Operations Analytics", icon: TrendingUp },
        ];

  const changePortal = (next) => {
    setPortal(next);
    setPage("Overview");
    setSelectedBin(null);
    setFloor("All floors");
    clearSearch();
    setMobileNav(false);
  };

  const completeTask = (task) => {
    if (task.done) return;

    setTasks((old) =>
      old.map((t) =>
        t.id === task.id ? { ...t, done: true } : t
      )
    );

    setHistory((old) => [
      {
        ...task,
        done: true,
        completedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...old,
    ]);
  };

  const simulateUpdate = () => {
    setBins((old) =>
      old.map((b, i) =>
        i === 0
          ? { ...b, fill: Math.min(100, b.fill + 3), updated: "Just now" }
          : b
      )
    );
  };

  const downloadReport = () => {
    const rows = [
      "Bin ID,Floor,Location,Fill %,Status,Last Update",
      ...bins.map(
        (b) =>
          `${b.id},${b.floor},"${b.location}",${b.fill},${statusOf(b.fill)},${b.updated}`
      ),
    ];

    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "smartbin-demo-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderBins = (items) => (
    <div className="bin-grid">
      {items.length === 0 ? (
        <div className="empty-state">No bins match your search.</div>
      ) : (
        items.map((bin) => (
          <BinCard
            key={bin.id}
            bin={bin}
            onSelect={setSelectedBin}
          />
        ))
      )}
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">SMART CAMPUS · LIVE DEMONSTRATION</p>
          <h2>
            {portal === "Student"
              ? "Campus waste, made smarter."
              : "Keep campus operations moving."}
          </h2>
          <p>
            {portal === "Student"
              ? "Find available bins across your building and help keep your campus clean."
              : "Monitor bin conditions and manage cleaning tasks across all six floors."}
          </p>
        </div>
        <div className="demo-chip"><span />Simulated demo data</div>
      </div>

      <div className="stats-grid">
        <StatCard title="Total monitored bins" value={bins.length} note="Across 6 floors" icon={Trash2} tone="blue" />
        <StatCard title="Available" value={available} note="Below 70% full" icon={CheckCircle2} tone="green" />
        <StatCard title="Almost full" value={almost} note="70–89% full" icon={AlertTriangle} tone="yellow" />
        <StatCard title="Full · Action needed" value={full} note="90–100% full" icon={AlertTriangle} tone="red" />
      </div>

      <div className="content-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Campus fill-level trend</h3>
              <p>Illustrative average fill level throughout the day</p>
            </div>
            <span className="period-pill">Today · Demo</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="fillGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2675d8" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2675d8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1f6" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: "#8792a3", fontSize: 11 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#8792a3", fontSize: 11 }} unit="%" />
                <Tooltip />
                <Area type="monotone" dataKey="fill" stroke="#2675d8" strokeWidth={2.5} fill="url(#fillGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel floor-panel">
          <div className="panel-heading">
            <div>
              <h3>Floor-wise status</h3>
              <p>Bin distribution by floor</p>
            </div>
            <Building2 size={19} className="muted-icon" />
          </div>
          <div className="floor-list">
            {floorData.map((f) => (
              <div className="floor-line" key={f.floor}>
                <span>{f.floor}</span>
                <div className="stacked-bar">
                  <i className="available" style={{ width: `${(f.available / 3) * 100}%` }} />
                  <i className="almost" style={{ width: `${(f.almost / 3) * 100}%` }} />
                  <i className="full" style={{ width: `${(f.full / 3) * 100}%` }} />
                </div>
                <b>{f.available + f.almost + f.full}</b>
              </div>
            ))}
          </div>
          <div className="legend">
            <span><i className="available" />Available</span>
            <span><i className="almost" />Almost full</span>
            <span><i className="full" />Full</span>
          </div>
        </section>
      </div>

      <section className="panel section-panel">
        <div className="panel-heading">
          <div>
            <h3>{portal === "Student" ? "Bin availability at a glance" : "Bins requiring attention"}</h3>
            <p>{portal === "Student" ? "Check nearby bins before disposing of waste" : "Prioritise bins that have reached the full threshold"}</p>
          </div>
          <button
            className="text-button"
            onClick={() =>
              setPage(
                portal === "Student"
                  ? "Floor-wise Availability"
                  : "Cleaning Queue"
              )
            }
          >
            View all <ChevronRight size={15} />
          </button>
        </div>
        {renderBins(
          (
            portal === "Student"
              ? bins.filter((b) => b.fill < 90)
              : bins.filter((b) => b.fill >= 70)
          ).slice(0, 3)
        )}
      </section>

      <div className="tip-banner">
        <div className="tip-icon"><Leaf size={21} /></div>
        <div>
          <strong>Small actions. Cleaner campus.</strong>
          <p>Choose a bin with enough space. Segregate waste whenever possible and keep shared spaces clean.</p>
        </div>
      </div>
    </>
  );

  const renderQueue = () => (
    <section className="panel section-panel">
      <div className="panel-heading">
        <div>
          <h3>Bins requiring cleaning</h3>
          <p>Only bins at 90% fill level or above are listed here.</p>
        </div>
        <span className="period-pill">{searchedCleaningBins.length} bins need attention</span>
      </div>

      {searchedCleaningBins.length === 0 ? (
        <div className="empty-state">
          No bins match your search or currently require cleaning.
        </div>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Bin ID</th>
                <th>Location</th>
                <th>Floor</th>
                <th>Fill level</th>
                <th>Priority</th>
                <th>Last update</th>
                <th>Cleaning task</th>
              </tr>
            </thead>
            <tbody>
              {searchedCleaningBins.map((bin) => {
                const task = tasks.find((t) => t.binId === bin.id);
                return (
                  <tr key={bin.id}>
                    <td className="mono">{bin.id}</td>
                    <td>{bin.location}</td>
                    <td>Floor {bin.floor}</td>
                    <td><strong>{bin.fill}%</strong></td>
                    <td><span className="priority urgent">Urgent</span></td>
                    <td>{bin.updated}</td>
                    <td>
                      {task ? (
                        <span className={`task-status ${task.done ? "completed" : "pending"}`}>
                          {task.done ? "Completed" : "Pending"}
                        </span>
                      ) : (
                        <span className="task-status pending">No task created</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="analytics-note">
        This queue is based on the current simulated bin fill levels.
        Completing a cleaning task does not automatically change a bin's fill level.
      </div>
    </section>
  );

  const renderTaskManagement = () => {
    const visibleTasks = tasks.filter((task) =>
      `${task.id} ${task.binId} ${task.location} floor ${task.floor}`
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase())
    );

    return (
      <>
        <div className="stats-grid">
          <StatCard title="Total cleaning tasks" value={tasks.length} note="Recorded tasks" icon={ClipboardList} tone="blue" />
          <StatCard title="Pending tasks" value={pending} note="Awaiting completion" icon={Clock3} tone="yellow" />
          <StatCard title="Completed tasks" value={completed} note="Marked completed" icon={CheckCircle2} tone="green" />
        </div>

        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h3>Cleaning task management</h3>
              <p>Track cleaning assignments and update their completion status.</p>
            </div>
            <span className="period-pill">{pending} tasks pending</span>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="empty-state">No cleaning tasks match your search.</div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Task ID</th>
                    <th>Bin ID / Location</th>
                    <th>Floor</th>
                    <th>Priority</th>
                    <th>Assigned / Alert time</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTasks.map((task) => (
                    <tr key={task.id}>
                      <td className="mono">{task.id}</td>
                      <td>
                        <strong>{task.binId}</strong>
                        <small className="table-sub">{task.location}</small>
                      </td>
                      <td>Floor {task.floor}</td>
                      <td>
                        <span className={`priority ${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td>{task.time}</td>
                      <td>
                        <span className={`task-status ${task.done ? "completed" : "pending"}`}>
                          {task.done ? "Completed" : "Pending"}
                        </span>
                      </td>
                      <td>
                        {!task.done ? (
                          <button className="small-action" onClick={() => completeTask(task)}>
                            Mark completed
                          </button>
                        ) : (
                          <Check size={17} className="success-icon" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  };

  const renderAnalytics = () => (
    <div className="content-grid analytics-grid">
      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h3>Floor-wise bin status</h3>
            <p>Simulated bin count by status</p>
          </div>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={floorData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1f6" />
              <XAxis dataKey="floor" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="available" stackId="a" fill="#22a06b" radius={[3, 3, 0, 0]} />
              <Bar dataKey="almost" stackId="a" fill="#e8ad36" />
              <Bar dataKey="full" stackId="a" fill="#e05a5a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel analytics-summary">
        <h3>Operations summary</h3>
        <div className="analytics-number">
          <strong>{average}%</strong>
          <span>Average fill level</span>
        </div>
        <div className="analytics-row">
          <span>Pending cleaning tasks</span><b>{pending}</b>
        </div>
        <div className="analytics-row">
          <span>Completed tasks</span><b>{history.length}</b>
        </div>
        <div className="analytics-row">
          <span>Monitored floors</span><b>6</b>
        </div>
        <div className="analytics-row">
          <span>Monitored bins</span><b>{bins.length}</b>
        </div>
        <p className="analytics-note">
          All figures shown are sample demonstration values, not actual sensor measurements.
          Cleaning response time is not calculated in this demonstration.
        </p>
      </section>
    </div>
  );

  const renderPage = () => {
    if (selectedBin) {
      return (
        <section className="panel detail-panel">
          <button className="text-button back-button" onClick={() => setSelectedBin(null)}>
            ← Back to bins
          </button>
          <div className="detail-header">
            <div>
              <p className="eyebrow">BIN INFORMATION</p>
              <h2>{selectedBin.id}</h2>
              <p>{selectedBin.location} · Floor {selectedBin.floor}</p>
            </div>
            <StatusBadge fill={selectedBin.fill} />
          </div>
          <div className="detail-fill">
            <span>Estimated fill level</span>
            <strong>{selectedBin.fill}%</strong>
            <div className="progress-track">
              <div
                className={`progress-fill ${statusClass(selectedBin.fill)}`}
                style={{ width: `${selectedBin.fill}%` }}
              />
            </div>
          </div>
          <div className="detail-grid">
            <div><span>Estimated sensor distance</span><b>{selectedBin.distance} cm</b></div>
            <div><span>Controller</span><b>ESP32</b></div>
            <div><span>Sensor</span><b>A02YYUW</b></div>
            <div><span>Connectivity</span><b><Wifi size={14} /> Wi-Fi (proposed)</b></div>
            <div><span>Database</span><b>Firebase (proposed)</b></div>
            <div><span>Last update</span><b>{selectedBin.updated}</b></div>
          </div>
          <p className="analytics-note">
            Sensor values and connectivity details are illustrative demo information.
            No physical sensor is connected.
          </p>
        </section>
      );
    }

    if (page === "Overview") return renderOverview();
    if (page === "Cleaning Queue") return renderQueue();
    if (page === "Cleaning Task Management") return renderTaskManagement();
    if (page === "Operations Analytics") return renderAnalytics();

    if (page === "Cleaning History") {
      const visibleHistory = history.filter((t) =>
        `${t.id} ${t.binId} ${t.location} floor ${t.floor}`
          .toLowerCase()
          .includes(searchTerm.trim().toLowerCase())
      );

      return (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h3>Cleaning history</h3>
              <p>Tasks marked as completed during this demo session.</p>
            </div>
          </div>
          {visibleHistory.length === 0 ? (
            <div className="empty-state">
              {history.length === 0
                ? "No completed cleaning tasks yet. Complete a task from Cleaning Task Management to see it here."
                : "No cleaning history matches your search."}
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Task ID</th>
                    <th>Bin ID</th>
                    <th>Location</th>
                    <th>Floor</th>
                    <th>Completed at</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleHistory.map((t, i) => (
                    <tr key={`${t.id}-${i}`}>
                      <td className="mono">{t.id}</td>
                      <td>{t.binId}</td>
                      <td>{t.location}</td>
                      <td>Floor {t.floor}</td>
                      <td>{t.completedAt}</td>
                      <td><span className="task-status completed">Completed</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      );
    }

    if (page === "Floor-wise Availability") {
      return (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h3>Floor-wise availability</h3>
              <p>Browse bins across all six floors.</p>
            </div>
          </div>
          <div className="floor-selector-grid">
            {[1, 2, 3, 4, 5, 6].map((f) => (
              <button
                className={`floor-select-card ${Number(floor) === f ? "selected" : ""}`}
                key={f}
                onClick={() => setFloor(String(f))}
              >
                <Building2 />
                <strong>Floor {f}</strong>
                <span>
                  {bins.filter((b) => b.floor === f && b.fill < 70).length} available bins
                </span>
              </button>
            ))}
            <button
              className="floor-select-card"
              onClick={() => setFloor("All floors")}
            >
              <Home />
              <strong>All floors</strong>
              <span>Show every monitored bin</span>
            </button>
          </div>
          <div className="panel-heading bin-heading">
            <div>
              <h3>{floor === "All floors" ? "All monitored bins" : `Floor ${floor} bins`}</h3>
              <p>Sample availability readings</p>
            </div>
          </div>
          {renderBins(searchedBins)}
        </section>
      );
    }

    if (page === "Available Bin Recommendations") {
      return (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h3>Available bin recommendations</h3>
              <p>Bins currently below 70% fill level.</p>
            </div>
          </div>
          {renderBins(searchedAvailableBins)}
        </section>
      );
    }

    if (page === "Bin Details" || page === "Bin Monitoring") {
      return (
        <section className="panel section-panel">
          <div className="panel-heading">
            <div>
              <h3>{page}</h3>
              <p>Search and inspect monitored bin records.</p>
            </div>
          </div>
          {renderBins(searchedBins)}
        </section>
      );
    }

    return (
      <section className="panel section-panel">
        <div className="panel-heading">
          <div>
            <h3>{page}</h3>
            <p>Search and inspect monitored bin records.</p>
          </div>
        </div>
        {renderBins(searchedBins)}
      </section>
    );
  };

  const showFloorFilter = [
    "Floor-wise Availability",
    "Bin Details",
    "Bin Monitoring",
  ].includes(page);

  const showSearch = [
    "Floor-wise Availability",
    "Bin Details",
    "Bin Monitoring",
    "Available Bin Recommendations",
    "Cleaning Queue",
    "Cleaning Task Management",
    "Cleaning History",
  ].includes(page);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Trash2 size={22} /></div>
          <div>
            <strong>SmartBin<span>Connect</span></strong>
            <small>SMART CAMPUS SYSTEM</small>
          </div>
          <button className="close-nav" onClick={() => setMobileNav(false)}>
            <X />
          </button>
        </div>

        <div className="portal-label">WORKSPACE</div>
        <div className="portal-switch">
          <button
            className={portal === "Student" ? "active" : ""}
            onClick={() => changePortal("Student")}
          >
            <Users size={16} /> Student
          </button>
          <button
            className={portal === "Housekeeping" ? "active" : ""}
            onClick={() => changePortal("Housekeeping")}
          >
            <ShieldCheck size={16} /> Housekeeping
          </button>
        </div>

        <div className="nav-label">{portal.toUpperCase()} PORTAL</div>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${page === item.name ? "selected" : ""}`}
              onClick={() => {
                setPage(item.name);
                setSelectedBin(null);
                setMobileNav(false);
                setFloor("All floors");
                clearSearch();
              }}
            >
              <item.icon size={17} />
              <span>{item.name}</span>
              {page === item.name && <i />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-foot">
            <span>SmartBin Connect</span>
            <span>Prototype v1.0</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileNav(true)}>
              <Menu />
            </button>
            <div className="breadcrumb">
              SmartBin Connect <ChevronRight size={14} />
              <strong>{page}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            {showSearch && (
              <form className="search-box" onSubmit={submitSearch}>
                <Search size={16} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search bins or locations..."
                  aria-label="Search bins by ID, location, or floor"
                />
              </form>
            )}

            <button
              className="icon-button notification-button"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={18} />
              {pending > 0 && <i />}
            </button>

            {showNotifications && (
              <div className="notification-pop">
                <strong>Notifications</strong>
                <p>{pending} cleaning task(s) need attention.</p>
                <p>Demo data is being displayed.</p>
              </div>
            )}

            <div className="user-avatar">
              {portal === "Student" ? "ST" : "HK"}
            </div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-title-row">
            <div>
              <h1>{page}</h1>
              <p>{portal} portal <span>·</span> Building monitoring dashboard</p>
            </div>
            <div className="page-actions">
              <button className="outline-button" onClick={simulateUpdate}>
                <RefreshCw size={15} /> Simulate update
              </button>
              <button className="primary-button" onClick={downloadReport}>
                <Download size={15} /> Export report
              </button>
            </div>
          </div>

          {showFloorFilter && (
            <div className="filter-row">
              <div className="floor-filter">
                <select
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                >
                  <option value="All floors">All floors</option>
                  {[1, 2, 3, 4, 5, 6].map((f) => (
                    <option key={f} value={String(f)}>
                      Floor {f}
                    </option>
                  ))}
                </select>
              </div>
              <span className="update-label">
                <Activity size={14} /> Last refreshed: just now
              </span>
            </div>
          )}

          {showSearch && searchTerm && (
            <p className="search-result-label">
              Search results for "{searchTerm}"
              <button type="button" onClick={clearSearch}>
                Clear search
              </button>
            </p>
          )}

          {renderPage()}

          <footer className="page-footer">
            <span>© 2026 SmartBin Connect · Project demonstration</span>
            <span><i /> All displayed readings are simulated</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
