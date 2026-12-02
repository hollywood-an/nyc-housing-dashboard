import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter, CartesianGrid, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, AreaChart, Area } from "recharts";

// ─── DATA ────────────────────────────────────────────────────────────────────
const BOROUGHS = {
  MN: { name: "Manhattan", color: "#F59E0B", emoji: "🏙️" },
  BK: { name: "Brooklyn", color: "#3B82F6", emoji: "🌉" },
  QN: { name: "Queens", color: "#10B981", emoji: "🏡" },
  BX: { name: "Bronx", color: "#EF4444", emoji: "🏟️" },
  SI: { name: "Staten Island", color: "#A78BFA", emoji: "⛴️" },
};

const boroughStats = [
  { id: "QN", count: 13168, mean: 1004805, median: 785000, q25: 459000, q75: 1150000, avgAge: 81, avgSqft: 86448, avgUnits: 67, avgFloors: 3 },
  { id: "BK", count: 9911, mean: 1367498, median: 960000, q25: 585000, q75: 1634750, avgAge: 94, avgSqft: 24659, avgUnits: 24, avgFloors: 3 },
  { id: "MN", count: 4018, mean: 1554231, median: 880000, q25: 525000, q75: 1850000, avgAge: 93, avgSqft: 151898, avgUnits: 131, avgFloors: 12 },
  { id: "SI", count: 3949, mean: 1031778, median: 762000, q25: 570000, q75: 1050000, avgAge: 62, avgSqft: 3624, avgUnits: 3, avgFloors: 2 },
  { id: "BX", count: 3393, mean: 958670, median: 730000, q25: 430500, q75: 999000, avgAge: 82, avgSqft: 44940, avgUnits: 41, avgFloors: 4 },
];

const priceDist = [
  { bin: "<$100K", count: 346 }, { bin: "$100-250K", count: 1954 }, { bin: "$250-500K", count: 6138 },
  { bin: "$500-750K", count: 6786 }, { bin: "$750K-1M", count: 7177 }, { bin: "$1-1.5M", count: 5388 },
  { bin: "$1.5-2M", count: 2557 }, { bin: "$2-3M", count: 1876 }, { bin: "$3-5M", count: 1365 }, { bin: "$5-10M", count: 852 },
];

const agePrice = [
  { age: "0-10", median: 1160000 }, { age: "10-20", median: 999999 }, { age: "20-30", median: 868011 },
  { age: "30-40", median: 680000 }, { age: "40-50", median: 848000 }, { age: "50-60", median: 768100 },
  { age: "60-70", median: 610000 }, { age: "70-80", median: 620000 }, { age: "80-90", median: 795000 },
  { age: "90-100", median: 900000 }, { age: "100-110", median: 850000 }, { age: "110-120", median: 975000 },
  { age: "120-130", median: 1077500 }, { age: "130-140", median: 1950000 }, { age: "140-150", median: 2430000 },
  { age: "150-160", median: 2365000 }, { age: "160-170", median: 2295000 }, { age: "170+", median: 3550000 },
];

const bldgClass = [
  { cls: "D4 – Elev. Co-op", count: 6641, median: 450000, mean: 806690 },
  { cls: "A1 – 2-Story Det.", count: 4157, median: 809000, mean: 1075923 },
  { cls: "A5 – Attached/Semi", count: 3396, median: 735000, mean: 928550 },
  { cls: "B1 – 2-Fam Brick", count: 2643, median: 980000, mean: 1251078 },
  { cls: "B2 – 2-Fam Frame", count: 2583, median: 950000, mean: 1084556 },
  { cls: "C0 – 3+ Fam Walk", count: 2523, median: 1115000, mean: 1407815 },
  { cls: "B3 – 2-Fam Conv.", count: 2018, median: 934750, mean: 1167957 },
  { cls: "A2 – 1-Story", count: 1535, median: 770000, mean: 938012 },
  { cls: "C6 – Walk-up Co-op", count: 1403, median: 372000, mean: 650945 },
  { cls: "B9 – 2-Fam Misc", count: 930, median: 929000, mean: 1296119 },
];

const landUse = [
  { type: "1-2 Family", count: 18664, median: 850000 },
  { type: "Multi-Fam Elevator", count: 7010, median: 465000 },
  { type: "Multi-Fam Walkup", count: 5559, median: 975000 },
  { type: "Mixed Res/Comm", count: 1725, median: 1200000 },
  { type: "Commercial", count: 700, median: 1242000 },
  { type: "Industrial", count: 308, median: 1465412 },
];

const sqftPrice = [
  { sqft: "<1K", count: 1092, median: 640000 }, { sqft: "1-2K", count: 11738, median: 795000 },
  { sqft: "2-3K", count: 7020, median: 999699 }, { sqft: "3-5K", count: 3974, median: 1280000 },
  { sqft: "5-10K", count: 1522, median: 1297500 }, { sqft: "10-25K", count: 1075, median: 795000 },
  { sqft: "25-50K", count: 1149, median: 550000 }, { sqft: "50-100K", count: 1983, median: 411250 },
  { sqft: "100K+", count: 4841, median: 437500 },
];

const floorsPrice = [
  { floors: "1", median: 802750 }, { floors: "1.5", median: 750000 }, { floors: "2", median: 875000 },
  { floors: "2.5", median: 835000 }, { floors: "3", median: 1070000 }, { floors: "4", median: 1297500 },
  { floors: "5", median: 785067 }, { floors: "6", median: 350000 }, { floors: "7", median: 400000 },
  { floors: "8", median: 550000 }, { floors: "9", median: 692282 }, { floors: "10", median: 505000 },
];

const topZips = [
  { zip: "11249", borough: "BK", median: 3200000, count: 27 },
  { zip: "10013", borough: "MN", median: 3100000, count: 65 },
  { zip: "11101", borough: "QN", median: 2850000, count: 82 },
  { zip: "11231", borough: "BK", median: 2787000, count: 183 },
  { zip: "10012", borough: "MN", median: 2600000, count: 85 },
  { zip: "11211", borough: "BK", median: 2474348, count: 141 },
  { zip: "11222", borough: "BK", median: 2420000, count: 111 },
  { zip: "11217", borough: "BK", median: 2400000, count: 171 },
  { zip: "11215", borough: "BK", median: 1850000, count: 397 },
  { zip: "11219", borough: "BK", median: 1845000, count: 206 },
];

const corrMatrix = [
  { feature: "building_age", r: 0.137 }, { feature: "landuse", r: 0.112 },
  { feature: "numfloors", r: -0.023 }, { feature: "comarea", r: -0.030 },
  { feature: "lotarea", r: -0.046 }, { feature: "bldgarea", r: -0.078 },
  { feature: "resarea", r: -0.091 }, { feature: "unitstotal", r: -0.116 },
  { feature: "unitsres", r: -0.117 }, { feature: "yearbuilt", r: -0.137 },
];

const radarData = boroughStats.map(b => ({
  borough: BOROUGHS[b.id].name,
  price: Math.round(b.median / 10000),
  volume: Math.round(b.count / 150),
  age: b.avgAge,
  size: Math.min(100, Math.round(b.avgSqft / 1600)),
  units: Math.min(100, Math.round(b.avgUnits)),
}));

// ─── FORMATTERS ──────────────────────────────────────────────────────────────
const fmt = (n) => n >= 1e6 ? `$${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(0)}K` : `$${n}`;
const fmtFull = (n) => `$${n.toLocaleString()}`;
const fmtK = (n) => n >= 1e3 ? `${(n/1e3).toFixed(1)}K` : n;

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "◎" },
  { id: "finder", label: "Building Finder AI", icon: "◇" },
  { id: "map", label: "Building Map", icon: "◈" },
  { id: "boroughs", label: "Boroughs", icon: "◧" },
  { id: "factors", label: "Price Factors", icon: "◈" },
  { id: "neighborhoods", label: "Neighborhoods", icon: "◉" },
  { id: "insights", label: "Key Insights", icon: "◆" },
];

function KPI({ label, value, sub, delay = 0 }) {
  return (
    <div className="animate-in" style={{ animationDelay: `${delay}ms` }}>
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "20px 24px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #F59E0B, #3B82F6, #10B981)" }} />
        <div style={{ fontSize: 12, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 32, fontWeight: 800, marginTop: 4, letterSpacing: "-0.02em", fontFamily: "'Newsreader', serif" }}>{value}</div>
        {sub && <div style={{ fontSize: 13, color: "#4A5568", marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function SectionTitle({ children, sub }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Newsreader', serif", letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 4, height: 28, background: "linear-gradient(180deg, #F59E0B, #EF4444)", borderRadius: 2, display: "inline-block" }} />
        {children}
      </h2>
      {sub && <p style={{ fontSize: 14, color: "#5A6577", marginTop: 6, marginLeft: 14 }}>{sub}</p>}
    </div>
  );
}

function ChartCard({ title, children, span = 1 }) {
  return (
    <div style={{ gridColumn: `span ${span}`, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24, minHeight: 300 }}>
      <div style={{ fontSize: 13, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 16 }}>{title}</div>
      {children}
    </div>
  );
}

function CustomTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1A1F2B", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", fontSize: 13 }}>
      <div style={{ fontWeight: 700, marginBottom: 4, color: "#E2E8F0" }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || "#9CA3AF", display: "flex", gap: 8 }}>
          <span>{p.name}:</span>
          <span style={{ fontWeight: 600, color: "#F1F5F9" }}>{formatter ? formatter(p.value) : p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

// ─── SECTIONS ────────────────────────────────────────────────────────────────

function Overview() {
  const pieData = boroughStats.map(b => ({ name: BOROUGHS[b.id].name, value: b.count, color: BOROUGHS[b.id].color }));
  return (
    <div>
      <SectionTitle sub="High-level metrics across 34,439 NYC property transactions">Dashboard Overview</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 32 }}>
        <KPI label="Total Sales" value="34,439" sub="property transactions" delay={0} />
        <KPI label="Median Price" value="$825K" sub="citywide median" delay={80} />
        <KPI label="Mean Price" value="$1.17M" sub="42% above median" delay={160} />
        <KPI label="Price Range" value="$12K–$10M" sub="843× spread" delay={240} />
        <KPI label="Avg Age" value="84 yrs" sub="median built 1935" delay={320} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ChartCard title="Sale Price Distribution">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={priceDist} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="bin" tick={{ fill: "#6B7B8D", fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
              <YAxis tick={{ fill: "#6B7B8D", fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Sales" radius={[4, 4, 0, 0]}>
                {priceDist.map((_, i) => <Cell key={i} fill={i < 5 ? "#3B82F6" : i < 8 ? "#F59E0B" : "#EF4444"} opacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ textAlign: "center", fontSize: 12, color: "#5A6577", marginTop: 4 }}>
            Right-skewed: 58% of sales fall between $250K–$1M
          </div>
        </ChartCard>

        <ChartCard title="Sales Volume by Borough">
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <ResponsiveContainer width="55%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={100} paddingAngle={3} dataKey="value" animationBegin={0} animationDuration={1200}>
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
              {pieData.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: d.color, flexShrink: 0 }} />
                  <span style={{ color: "#9CA3AF" }}>{d.name}</span>
                  <span style={{ marginLeft: "auto", fontWeight: 700 }}>{((d.value / 34439) * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Building Age vs Median Price" span={2}>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={agePrice} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
              <defs>
                <linearGradient id="ageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="age" tick={{ fill: "#6B7B8D", fontSize: 10 }} />
              <YAxis tick={{ fill: "#6B7B8D", fontSize: 11 }} tickFormatter={fmt} />
              <Tooltip content={<CustomTooltip formatter={fmtFull} />} />
              <Area type="monotone" dataKey="median" name="Median Price" stroke="#F59E0B" strokeWidth={2.5} fill="url(#ageGrad)" dot={{ r: 3, fill: "#F59E0B" }} />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ textAlign: "center", fontSize: 12, color: "#5A6577", marginTop: 4 }}>
            U-shape: Newest builds & historic pre-war buildings (120+ yrs) command the highest prices
          </div>
        </ChartCard>
      </div>

      {/* ─── DEEP ANALYSIS VISUALIZATIONS ─── */}
      <div style={{ marginTop: 48 }}>
        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Newsreader', serif", letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 4, height: 28, background: "linear-gradient(180deg, #3B82F6, #A78BFA)", borderRadius: 2, display: "inline-block" }} />
            Deep Analysis
          </h2>
          <p style={{ fontSize: 14, color: "#5A6577", marginTop: 6, marginLeft: 14 }}>
            Comprehensive visualizations from our exploratory data analysis of 34,439 NYC property transactions
          </p>
        </div>

        {/* Row 1 — Borough Overview (full width) */}
        <div className="animate-in" style={{ animationDelay: "100ms", marginBottom: 20 }}>
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #F59E0B, #3B82F6, #10B981)" }} />
            <div style={{ padding: "18px 24px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 13, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Borough Market Overview</div>
                <div style={{ fontSize: 12, color: "#4A5568", marginTop: 2 }}>Transaction volume, market share, and median vs mean prices across all five boroughs</div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {["#F59E0B", "#3B82F6", "#10B981", "#EF4444", "#A78BFA"].map((c, i) => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: c, opacity: 0.7 }} />
                ))}
              </div>
            </div>
            <img src="/chart-borough-overview.png" alt="Borough Market Overview" style={{ width: "100%", display: "block", borderRadius: "0 0 16px 16px" }} />
          </div>
        </div>

        {/* Row 2 — Two side-by-side */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          <div className="animate-in" style={{ animationDelay: "200ms" }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #3B82F6, #F59E0B)" }} />
              <div style={{ padding: "18px 24px 12px" }}>
                <div style={{ fontSize: 13, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Price Distribution</div>
                <div style={{ fontSize: 12, color: "#4A5568", marginTop: 2 }}>Box plots by borough and overall sale price histogram</div>
              </div>
              <img src="/chart-price-distribution.png" alt="Price Distribution" style={{ width: "100%", display: "block", borderRadius: "0 0 16px 16px" }} />
            </div>
          </div>

          <div className="animate-in" style={{ animationDelay: "300ms" }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #F59E0B, #A78BFA)" }} />
              <div style={{ padding: "18px 24px 12px" }}>
                <div style={{ fontSize: 13, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Price Factor Analysis</div>
                <div style={{ fontSize: 12, color: "#4A5568", marginTop: 2 }}>How building age, size, and number of floors affect sale price</div>
              </div>
              <img src="/chart-price-factors.png" alt="Price Factors" style={{ width: "100%", display: "block", borderRadius: "0 0 16px 16px" }} />
            </div>
          </div>
        </div>

        {/* Row 3 — Building Classes (full width) */}
        <div className="animate-in" style={{ animationDelay: "400ms", marginBottom: 20 }}>
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #10B981, #3B82F6, #F59E0B, #EF4444)" }} />
            <div style={{ padding: "18px 24px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 13, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Building Classes & Land Use</div>
                <div style={{ fontSize: 12, color: "#4A5568", marginTop: 2 }}>Top 10 building classes by price, and land use breakdown by transaction volume and median price</div>
              </div>
            </div>
            <img src="/chart-building-classes.png" alt="Building Classes & Land Use" style={{ width: "100%", display: "block", borderRadius: "0 0 16px 16px" }} />
          </div>
        </div>

        {/* Row 4 — Two side-by-side */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="animate-in" style={{ animationDelay: "500ms" }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #3B82F6, #F59E0B)" }} />
              <div style={{ padding: "18px 24px 12px" }}>
                <div style={{ fontSize: 13, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Top Zip Codes</div>
                <div style={{ fontSize: 12, color: "#4A5568", marginTop: 2 }}>The 10 most expensive neighborhoods by median sale price</div>
              </div>
              <img src="/chart-zip-codes.png" alt="Top Zip Codes" style={{ width: "100%", display: "block", borderRadius: "0 0 16px 16px" }} />
            </div>
          </div>

          <div className="animate-in" style={{ animationDelay: "600ms" }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #10B981, #EF4444)" }} />
              <div style={{ padding: "18px 24px 12px" }}>
                <div style={{ fontSize: 13, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Feature Correlations</div>
                <div style={{ fontSize: 12, color: "#4A5568", marginTop: 2 }}>Pearson correlation matrix and individual feature correlations with sale price</div>
              </div>
              <img src="/chart-correlations.png" alt="Feature Correlations" style={{ width: "100%", display: "block", borderRadius: "0 0 16px 16px" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BoroughsSection() {
  const [metric, setMetric] = useState("median");
  const medianData = [...boroughStats].sort((a, b) => b.median - a.median).map(b => ({ name: BOROUGHS[b.id].name, id: b.id, median: b.median, mean: b.mean, count: b.count, color: BOROUGHS[b.id].color }));
  const boxData = [
    { id: "MN", q25: 525000, med: 880000, q75: 1850000, lo: 12446, hi: 3837500 },
    { id: "BK", q25: 585000, med: 960000, q75: 1634750, lo: 15000, hi: 3209375 },
    { id: "QN", q25: 459000, med: 785000, q75: 1150000, lo: 13462, hi: 2186500 },
    { id: "BX", q25: 430500, med: 730000, q75: 999000, lo: 11863, hi: 1851750 },
    { id: "SI", q25: 570000, med: 762000, q75: 1050000, lo: 12000, hi: 1770000 },
  ];

  return (
    <div>
      <SectionTitle sub="Comparing housing markets across NYC's five boroughs">Borough Analysis</SectionTitle>

      {/* Borough Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 28 }}>
        {[...boroughStats].sort((a,b) => b.median - a.median).map((b, i) => (
          <div key={b.id} className="animate-in" style={{ animationDelay: `${i * 80}ms`, background: `linear-gradient(135deg, ${BOROUGHS[b.id].color}11, transparent)`, border: `1px solid ${BOROUGHS[b.id].color}22`, borderRadius: 14, padding: "18px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 28, marginBottom: 4 }}>{BOROUGHS[b.id].emoji}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: BOROUGHS[b.id].color }}>{BOROUGHS[b.id].name}</div>
            <div style={{ fontSize: 24, fontWeight: 800, fontFamily: "'Newsreader', serif", marginTop: 6 }}>{fmt(b.median)}</div>
            <div style={{ fontSize: 11, color: "#5A6577" }}>median · {b.count.toLocaleString()} sales</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ChartCard title="Median vs Mean Sale Price">
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {["median", "mean"].map(m => (
              <button key={m} onClick={() => setMetric(m)} style={{ padding: "5px 16px", borderRadius: 20, border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer", background: metric === m ? "#F59E0B" : "rgba(255,255,255,0.06)", color: metric === m ? "#000" : "#9CA3AF", transition: "all 0.2s" }}>
                {m === "median" ? "Median" : "Mean"}
              </button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={medianData} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#6B7B8D", fontSize: 11 }} tickFormatter={fmt} />
              <YAxis dataKey="name" type="category" tick={{ fill: "#9CA3AF", fontSize: 12 }} width={90} />
              <Tooltip content={<CustomTooltip formatter={fmtFull} />} />
              <Bar dataKey={metric} name={metric === "median" ? "Median" : "Mean"} radius={[0, 6, 6, 0]} animationDuration={800}>
                {medianData.map((d, i) => <Cell key={i} fill={d.color} opacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 12, color: "#5A6577", marginTop: 6, textAlign: "center" }}>
            Manhattan's mean ($1.55M) far exceeds its median ($880K) — luxury outliers
          </div>
        </ChartCard>

        <ChartCard title="Borough Comparison Radar">
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={[
              { axis: "Price", MN: 88, BK: 96, QN: 78, BX: 73, SI: 76 },
              { axis: "Volume", MN: 27, BK: 66, QN: 88, BX: 23, SI: 26 },
              { axis: "Age", MN: 93, BK: 94, QN: 81, BX: 82, SI: 62 },
              { axis: "Size", MN: 95, BK: 15, QN: 54, BX: 28, SI: 2 },
              { axis: "Density", MN: 99, BK: 18, QN: 50, BX: 31, SI: 2 },
            ]}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="axis" tick={{ fill: "#8A96A8", fontSize: 11 }} />
              <Radar name="Manhattan" dataKey="MN" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.08} strokeWidth={2} />
              <Radar name="Brooklyn" dataKey="BK" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.06} strokeWidth={2} />
              <Radar name="Queens" dataKey="QN" stroke="#10B981" fill="#10B981" fillOpacity={0.06} strokeWidth={2} />
              <Radar name="Bronx" dataKey="BX" stroke="#EF4444" fill="#EF4444" fillOpacity={0.04} strokeWidth={1.5} />
              <Radar name="Staten Is." dataKey="SI" stroke="#A78BFA" fill="#A78BFA" fillOpacity={0.04} strokeWidth={1.5} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Price Spread by Borough (IQR)" span={2}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "10px 0" }}>
            {boxData.map(b => {
              const max = 4000000;
              const pct = v => `${(v / max) * 100}%`;
              return (
                <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 90, fontSize: 13, fontWeight: 600, color: BOROUGHS[b.id].color, textAlign: "right" }}>{BOROUGHS[b.id].name}</div>
                  <div style={{ flex: 1, height: 32, background: "rgba(255,255,255,0.02)", borderRadius: 6, position: "relative" }}>
                    {/* Whiskers */}
                    <div style={{ position: "absolute", left: pct(b.lo), right: `calc(100% - ${pct(b.hi)})`, top: 14, height: 2, background: "rgba(255,255,255,0.15)" }} />
                    {/* IQR Box */}
                    <div style={{ position: "absolute", left: pct(b.q25), width: `calc(${pct(b.q75)} - ${pct(b.q25)})`, top: 4, bottom: 4, background: `${BOROUGHS[b.id].color}25`, border: `1.5px solid ${BOROUGHS[b.id].color}66`, borderRadius: 4 }} />
                    {/* Median line */}
                    <div style={{ position: "absolute", left: pct(b.med), top: 2, bottom: 2, width: 3, background: BOROUGHS[b.id].color, borderRadius: 2 }} />
                  </div>
                  <div style={{ width: 70, fontSize: 12, color: "#6B7B8D", textAlign: "right" }}>{fmt(b.med)}</div>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "space-between", marginLeft: 104, marginRight: 84, fontSize: 10, color: "#4A5568" }}>
              <span>$0</span><span>$1M</span><span>$2M</span><span>$3M</span><span>$4M</span>
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function FactorsSection() {
  return (
    <div>
      <SectionTitle sub="What drives property prices in NYC?">Price Factors</SectionTitle>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ChartCard title="Building Size (sqft) vs Median Price">
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={sqftPrice} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="sqft" tick={{ fill: "#6B7B8D", fontSize: 10 }} />
              <YAxis tick={{ fill: "#6B7B8D", fontSize: 11 }} tickFormatter={fmt} />
              <Tooltip content={<CustomTooltip formatter={fmtFull} />} />
              <Bar dataKey="median" name="Median Price" radius={[4, 4, 0, 0]}>
                {sqftPrice.map((_, i) => <Cell key={i} fill={i <= 4 ? "#10B981" : "#3B82F6"} opacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 12, color: "#5A6577", marginTop: 4, textAlign: "center" }}>
            Peak at 5-10K sqft, then drops — large buildings sell as multi-unit (lower per-transaction)
          </div>
        </ChartCard>

        <ChartCard title="Number of Floors vs Median Price">
          <ResponsiveContainer width="100%" height={270}>
            <LineChart data={floorsPrice} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="floors" tick={{ fill: "#6B7B8D", fontSize: 11 }} />
              <YAxis tick={{ fill: "#6B7B8D", fontSize: 11 }} tickFormatter={fmt} />
              <Tooltip content={<CustomTooltip formatter={fmtFull} />} />
              <Line type="monotone" dataKey="median" name="Median Price" stroke="#A78BFA" strokeWidth={2.5} dot={{ r: 4, fill: "#A78BFA" }} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 12, color: "#5A6577", marginTop: 4, textAlign: "center" }}>
            3-4 floors = sweet spot ($1M+); 6+ floors = co-ops/condos with lower per-unit prices
          </div>
        </ChartCard>

        <ChartCard title="Building Class – Median vs Mean Price">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bldgClass} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#6B7B8D", fontSize: 11 }} tickFormatter={fmt} />
              <YAxis dataKey="cls" type="category" width={120} tick={{ fill: "#9CA3AF", fontSize: 10 }} />
              <Tooltip content={<CustomTooltip formatter={fmtFull} />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="median" name="Median" fill="#3B82F6" opacity={0.7} radius={[0, 3, 3, 0]} barSize={10} />
              <Bar dataKey="mean" name="Mean" fill="#F59E0B" opacity={0.7} radius={[0, 3, 3, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Land Use – Median Sale Price">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={landUse} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#6B7B8D", fontSize: 11 }} tickFormatter={fmt} />
              <YAxis dataKey="type" type="category" width={130} tick={{ fill: "#9CA3AF", fontSize: 11 }} />
              <Tooltip content={<CustomTooltip formatter={fmtFull} />} />
              <Bar dataKey="median" name="Median Price" radius={[0, 6, 6, 0]} barSize={20}>
                {landUse.map((_, i) => <Cell key={i} fill={["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#A78BFA", "#6B7B8D"][i]} opacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 12, color: "#5A6577", marginTop: 4, textAlign: "center" }}>
            Industrial & commercial spaces command highest medians; elevators lowest (co-op units)
          </div>
        </ChartCard>

        <ChartCard title="Correlation with Sale Price" span={2}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {corrMatrix.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 100, fontSize: 12, color: "#7A8A9E", textAlign: "right", fontFamily: "monospace" }}>{c.feature}</div>
                <div style={{ flex: 1, height: 24, position: "relative", background: "rgba(255,255,255,0.02)", borderRadius: 4 }}>
                  <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,0.1)" }} />
                  <div style={{
                    position: "absolute", top: 3, bottom: 3, borderRadius: 3,
                    background: c.r >= 0 ? "#10B981" : "#EF4444",
                    opacity: 0.7,
                    ...(c.r >= 0
                      ? { left: "50%", width: `${Math.abs(c.r) / 0.15 * 50}%` }
                      : { right: "50%", width: `${Math.abs(c.r) / 0.15 * 50}%` }
                    ),
                  }} />
                </div>
                <div style={{ width: 60, fontSize: 12, fontFamily: "monospace", fontWeight: 600, color: c.r >= 0 ? "#10B981" : "#EF4444" }}>
                  {c.r >= 0 ? "+" : ""}{c.r.toFixed(3)}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 16, fontSize: 12 }}>
            <span style={{ color: "#EF4444" }}>← Negative</span>
            <span style={{ color: "#5A6577" }}>|</span>
            <span style={{ color: "#10B981" }}>Positive →</span>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function NeighborhoodsSection() {
  return (
    <div>
      <SectionTitle sub="Top zip codes and geographic patterns">Neighborhood Deep Dive</SectionTitle>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ChartCard title="Top 10 Most Expensive Zip Codes (Median Price)" span={2}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={topZips} margin={{ top: 5, right: 30, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="zip" tick={{ fill: "#6B7B8D", fontSize: 11 }} />
              <YAxis tick={{ fill: "#6B7B8D", fontSize: 11 }} tickFormatter={fmt} />
              <Tooltip content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background: "#1A1F2B", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", fontSize: 13 }}>
                    <div style={{ fontWeight: 700, color: BOROUGHS[d.borough]?.color }}>{d.zip} — {BOROUGHS[d.borough]?.name}</div>
                    <div>Median: <b>{fmtFull(d.median)}</b></div>
                    <div style={{ color: "#6B7B8D" }}>{d.count} sales</div>
                  </div>
                );
              }} />
              <Bar dataKey="median" name="Median Price" radius={[6, 6, 0, 0]} barSize={40}>
                {topZips.map((d, i) => <Cell key={i} fill={BOROUGHS[d.borough]?.color} opacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 12, color: "#5A6577", marginTop: 4, textAlign: "center" }}>
            7 of the top 10 zip codes are in Brooklyn — Williamsburg (11249) leads, ahead of Tribeca in Manhattan (10013) and Long Island City in Queens (11101)
          </div>
        </ChartCard>

        <ChartCard title="Neighborhood Breakdown Table">
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  <th style={{ textAlign: "left", padding: "8px 10px", color: "#6B7B8D", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Zip</th>
                  <th style={{ textAlign: "left", padding: "8px 10px", color: "#6B7B8D", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Borough</th>
                  <th style={{ textAlign: "right", padding: "8px 10px", color: "#6B7B8D", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Median</th>
                  <th style={{ textAlign: "right", padding: "8px 10px", color: "#6B7B8D", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Sales</th>
                  <th style={{ padding: "8px 10px" }}></th>
                </tr>
              </thead>
              <tbody>
                {topZips.map((z, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                    <td style={{ padding: "10px", fontWeight: 700 }}>{z.zip}</td>
                    <td style={{ padding: "10px", color: BOROUGHS[z.borough]?.color, fontWeight: 600 }}>{BOROUGHS[z.borough]?.name}</td>
                    <td style={{ padding: "10px", textAlign: "right", fontFamily: "'Newsreader', serif", fontWeight: 700, fontSize: 15 }}>{fmt(z.median)}</td>
                    <td style={{ padding: "10px", textAlign: "right", color: "#6B7B8D" }}>{z.count}</td>
                    <td style={{ padding: "10px" }}>
                      <div style={{ width: `${(z.median / 3200000) * 100}%`, height: 6, background: BOROUGHS[z.borough]?.color, borderRadius: 3, opacity: 0.6, minWidth: 10 }} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>

        <ChartCard title="Borough Profile Comparison">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[...boroughStats].sort((a, b) => b.median - a.median).map((b, i) => (
              <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", background: "rgba(255,255,255,0.02)", borderRadius: 10 }}>
                <div style={{ fontSize: 24 }}>{BOROUGHS[b.id].emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: BOROUGHS[b.id].color }}>{BOROUGHS[b.id].name}</div>
                  <div style={{ fontSize: 11, color: "#5A6577", marginTop: 2 }}>
                    Avg {b.avgFloors} floors · {b.avgUnits.toLocaleString()} units · {b.avgAge} yrs old
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "'Newsreader', serif", fontWeight: 800, fontSize: 18 }}>{fmt(b.median)}</div>
                  <div style={{ fontSize: 11, color: "#5A6577" }}>{b.count.toLocaleString()} sales</div>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function InsightsSection() {
  const insights = [
    { icon: "📊", title: "Right-Skewed Prices", body: "The mean price ($1.17M) is 42% higher than the median ($825K), revealing a long tail of high-value luxury properties. About 58% of transactions fall in the $250K–$1M band, representing the typical NYC housing purchase.", color: "#3B82F6" },
    { icon: "🌉", title: "Brooklyn Beats Manhattan (Median)", body: "Brooklyn's median sale price ($960K) surpasses Manhattan's ($880K). Manhattan's far higher mean ($1.55M) is inflated by luxury outliers. Brooklyn's market is consistently expensive across its neighborhoods.", color: "#3B82F6" },
    { icon: "🏡", title: "Queens Dominates Volume", body: "Queens accounts for 38.2% of all transactions — more than 3× Manhattan's share. Its large stock of 1-2 family homes (63% of Queens records, vs 54% citywide) drives this volume at a median of $785K.", color: "#10B981" },
    { icon: "🏛️", title: "Pre-War Premium is Real", body: "Buildings aged 120+ years command $1M+ medians, rising to $3M+ for 170+ year buildings. This reflects the premium on pre-war architecture, brownstones, and established historic neighborhoods.", color: "#F59E0B" },
    { icon: "🏢", title: "Sweet Spot: 3-4 Floors", body: "Properties with 3-4 floors hit peak median prices ($1.07M–$1.3M). These are typically townhouses and small multi-families. 6+ floor buildings see price drops — they're co-op/condo units sold individually.", color: "#A78BFA" },
    { icon: "📍", title: "Brooklyn Zip Codes Dominate", body: "7 of the top 10 most expensive zip codes are in Brooklyn — led by Williamsburg (11249, $3.2M median), followed by Manhattan's Tribeca (10013, $3.1M). Brooklyn's brownstone belt consistently outperforms.", color: "#EF4444" },
    { icon: "📐", title: "Building Size Has a Ceiling", body: "Median price peaks at 5-10K sqft ($1.3M), then declines for larger buildings. Larger structures are multi-unit, where per-transaction price drops even as total property value rises.", color: "#10B981" },
    { icon: "🔗", title: "Weak Linear Correlations", body: "No single feature strongly predicts price (max |r| = 0.137). This suggests price is driven by combinations of factors — location, building type, age, and condition — rather than any one metric alone. Ideal for multi-feature modeling.", color: "#F59E0B" },
  ];

  return (
    <div>
      <SectionTitle sub="Critical findings and implications from the analysis">Key Insights & Conclusions</SectionTitle>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {insights.map((ins, i) => (
          <div key={i} className="animate-in" style={{
            animationDelay: `${i * 60}ms`,
            background: `linear-gradient(135deg, ${ins.color}08, transparent)`,
            border: `1px solid ${ins.color}18`,
            borderRadius: 16, padding: "22px 24px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 22 }}>{ins.icon}</span>
              <span style={{ fontWeight: 700, fontSize: 15, fontFamily: "'Newsreader', serif" }}>{ins.title}</span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "#A0AEC0" }}>{ins.body}</p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 28, background: "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(59,130,246,0.06))", border: "1px solid rgba(245,158,11,0.15)", borderRadius: 16, padding: 28 }}>
        <h3 style={{ fontFamily: "'Newsreader', serif", fontSize: 22, fontWeight: 800, marginBottom: 12 }}>
          Methodology & Data Notes
        </h3>
        <div style={{ fontSize: 13.5, lineHeight: 1.7, color: "#8A96A8" }}>
          <p style={{ marginBottom: 8 }}>This analysis covers <b style={{ color: "#E2E8F0" }}>34,439 NYC property transactions</b> with 19 features including sale price, building characteristics, geolocation, and zoning data. The dataset was sourced from Kaggle's NYC Housing Prices collection.</p>
          <p style={{ marginBottom: 8 }}><b style={{ color: "#E2E8F0" }}>Completeness</b> is high — 99.4%+ across all columns. Only residential/commercial area fields had notable missing values (188 records, 0.55%). No imputation was applied; analyses use available data for each feature.</p>
          <p style={{ marginBottom: 8 }}><b style={{ color: "#E2E8F0" }}>Known data issue:</b> the file carries two borough fields, one from the sale record and one from the building record, and they disagree on 9,144 rows (26.6%). Zip codes follow the sale record, so those rows most likely pair a sale price with building details from another borough (a block-and-lot match that left borough out). Borough figures here use the building-record borough. Recomputed on the 25,295 rows where both agree, the main findings hold (Brooklyn's median, $1.05M, still tops Manhattan's $875K, and Queens still has the most sales), but individual figures shift and the strongest correlation with price rises from |r| = 0.14 to 0.19.</p>
          <p><b style={{ color: "#E2E8F0" }}>Key limitations:</b> Correlations are Pearson (linear only); non-linear relationships like the U-shaped age-price curve aren't captured. Price per square foot calculations are transaction-level — co-op/condo unit sales vs. whole-building sales create confounding effects in size-based analyses.</p>
        </div>
      </div>
    </div>
  );
}

// ─── BUILDING FINDER AI ──────────────────────────────────────────────────────

// OpenAI API key, read from .env.local (see .env.example). Vite inlines VITE_*
// values into the browser bundle, so this is for local demos only; a deployed
// version should call OpenAI through a server-side proxy instead.
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_MODEL = "gpt-6-luna";

// CSV Parser function - handles quoted fields and commas within quotes
const parseCSV = (csvText) => {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  return lines.slice(1).map((line, index) => {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    
    const obj = { id: index + 1 };
    headers.forEach((header, i) => {
      let value = values[i] || '';
      // Try to parse numbers
      if (!isNaN(value) && value !== '') {
        value = parseFloat(value);
      }
      obj[header] = value;
    });
    return obj;
  });
};

// Borough code mapping
const BOROUGH_MAP = { "1": "Manhattan", "2": "Bronx", "3": "Brooklyn", "4": "Queens", "5": "Staten Island", "MN": "Manhattan", "BK": "Brooklyn", "QN": "Queens", "BX": "Bronx", "SI": "Staten Island" };
const BOROUGH_CODES = { "manhattan": ["1", "MN"], "bronx": ["2", "BX"], "brooklyn": ["3", "BK"], "queens": ["4", "QN"], "staten island": ["5", "SI"], "staten": ["5", "SI"] };

// Land use mapping
const LANDUSE_MAP = { "1": "1-2 Family", "2": "Multi-Fam Walkup", "3": "Multi-Fam Elevator", "4": "Mixed Res/Comm", "5": "Commercial", "6": "Industrial", "7": "Transportation", "8": "Public/Institution", "9": "Open Space", "10": "Parking", "11": "Vacant" };

// Parse a dollar amount from text
const parseDollarAmount = (numStr, unitStr) => {
  let val = parseFloat(numStr.replace(/,/g, ''));
  const unit = (unitStr || '').toLowerCase();
  if (unit.startsWith('m') || unit.startsWith('mil')) val *= 1000000;
  else if (unit.startsWith('k') || unit.startsWith('t')) val *= 1000;
  else if (val < 100) val *= 1000000;   // "2" → $2M
  else if (val < 10000) val *= 1000;    // "800" → $800K
  return val;
};

// Borough of a record, as a two-letter code. borough_y (the building record's
// borough) is the one the map, the charts and the AI prompt all use; the
// numeric borough_x is only a fallback when it is missing.
const BOROUGH_NUM_TO_CODE = { "1": "MN", "2": "BX", "3": "BK", "4": "QN", "5": "SI" };
const boroughCodeOf = (b) => {
  const code = String(b.borough_y || '').toUpperCase();
  return BOROUGHS[code] ? code : (BOROUGH_NUM_TO_CODE[String(b.borough_x)] || '');
};

// ─── QUERY PARSER ────────────────────────────────────────────────────────────
// Each extractor below reads ONE message and returns what it says about one
// kind of constraint, or null if it says nothing. filterBuildingsForQuery then
// takes each constraint from the most recent message that mentions it.

const toNumber = (s) => parseFloat(String(s).replace(/,/g, ''));

// One amount: optional "$", a number, optional k/m unit. Three capture groups.
const AMOUNT = String.raw`(\$)?\s*(\d[\d,]*(?:\.\d+)?)\s*(million|mil|thousand|m|k)?\b`;

// A bare number (no "$", no unit) followed by one of these is a count or a
// measurement, not a price: "under 5 floors", "3+ units", "over 80 years".
const MEASURE_AFTER = /^\s*(?:\+|plus|or\s+more)?[\s-]*(?:floors?|stor(?:y|ies|eys?)|units?|beds?\b|bedrooms?|baths?\b|bathrooms?|rooms?|famil|years?|yrs?\b|sq\.?\s*f|sqft|square\s*f|feet\b|ft\b|acres?|blocks?|miles?|minutes?|mins?\b|people|persons?|kids?|cars?)/;
// Small bare numbers followed by these are "how many", e.g. "about 3 of them".
const COUNT_AFTER = /^\s*(?:of\s+(?:them|these|those)|more\b|other|options?|results?|propert|buildings?|homes?|houses?|apartments?|places?|listings?|picks?|recommendations?)/;
const NYC_ZIP = /^1(?:0[0-4]|1[0-6])\d{2}$/;

// Turn a regex match containing an AMOUNT (starting at capture group g) into
// dollars, or null when the number is clearly not a price.
const amountFromMatch = (m, text, g = 1) => {
  const hasDollar = Boolean(m[g]);
  const numStr = m[g + 1];
  const unit = m[g + 2];
  const raw = toNumber(numStr);
  if (!(raw > 0)) return null;
  if (!hasDollar && !unit) {
    const after = text.slice(m.index + m[0].length);
    if (MEASURE_AFTER.test(after)) return null;
    if (raw < 100 && COUNT_AFTER.test(after)) return null;
    if (NYC_ZIP.test(numStr)) return null;
    if (Number.isInteger(raw) && raw >= 1800 && raw <= 2100 && /built|constructed|year/.test(text)) return null;
  }
  return parseDollarAmount(numStr, unit);
};

const firstAmount = (text, pattern) => {
  for (const m of text.matchAll(new RegExp(pattern, 'g'))) {
    const value = amountFromMatch(m, text);
    if (value !== null) return value;
  }
  return null;
};

const MAX_PRICE_PATTERNS = [
  String.raw`\b(?:under|below|less\s+than|cheaper\s+than|max(?:imum)?(?:\s+of)?|up\s+to|no\s+more\s+than|at\s+most|within)\s*` + AMOUNT,
  String.raw`\bbudget\s*(?:of|is|around|:)?\s*` + AMOUNT,
  AMOUNT + String.raw`\s*(?:budget|max|limit|range)\b`,
  String.raw`\b(?:afford|spend|pay)\s*(?:up\s+to)?\s*` + AMOUNT,
];
const APPROX_PRICE_PATTERN = String.raw`\b(?:around|about|roughly|approximately)\s*` + AMOUNT;
const MIN_PRICE_PATTERNS = [
  // (?<!no\s) keeps "no more than $1M" from also being read as a minimum.
  String.raw`\b(?:over|above|(?<!no\s)more\s+than|at\s+least|minimum(?:\s+of)?|starting\s+(?:at|from))\s*` + AMOUNT,
  AMOUNT + String.raw`\s*(?:or\s+more|minimum|\+|plus)`,
];
// Groups: 1 lead-in, 2-4 low amount, 5 connector, 6-8 high amount.
const PRICE_RANGE_PATTERN = String.raw`(between\s+|from\s+)?` + AMOUNT + String.raw`\s*(to|and|-|–|—)\s*` + AMOUNT;

// Price limits stated in one message: { min, max } (either may be null), or null.
const extractPrice = (t) => {
  // "$500K to $1M", "between 500k and 1m". At least one side needs a "$" or a
  // k/m unit (or both sides are full dollar figures), so "3-4 floors",
  // "1-2 family" and "built between 1990 and 2010" are not read as prices.
  for (const m of t.matchAll(new RegExp(PRICE_RANGE_PATTERN, 'g'))) {
    if (m[5] === 'and' && !(m[1] || '').startsWith('between')) continue;
    const explicit = m[2] || m[4] || m[6] || m[8];
    const fullFigures = toNumber(m[3]) >= 10000 && toNumber(m[7]) >= 10000
      && !(NYC_ZIP.test(m[3]) && NYC_ZIP.test(m[7]));
    if (!explicit && !fullFigures) continue;
    const hi = amountFromMatch(m, t, 6);   // null for "$500k to 3 floors"
    if (hi === null) continue;
    const lo = parseDollarAmount(m[3], m[4]);
    if (lo < hi) return { min: lo, max: hi };
  }

  let max = null;
  for (const pattern of MAX_PRICE_PATTERNS) {
    max = firstAmount(t, pattern);
    if (max !== null) break;
  }
  if (max === null) {
    // "around/about $X" allows a 15% buffer above X; "under/below" is exact.
    const approx = firstAmount(t, APPROX_PRICE_PATTERN);
    if (approx !== null) max = approx * 1.15;
  }
  let min = null;
  for (const pattern of MIN_PRICE_PATTERNS) {
    min = firstAmount(t, pattern);
    if (min !== null) break;
  }
  return max === null && min === null ? null : { min, max };
};

// Boroughs and/or zip code named in one message.
const BOROUGH_WORDS = [['staten island', 'SI'], ['staten', 'SI'], ['manhattan', 'MN'], ['brooklyn', 'BK'], ['queens', 'QN'], ['bronx', 'BX']];
const extractLocation = (t) => {
  const boroughs = [];
  BOROUGH_WORDS.forEach(([word, code]) => {
    if (t.includes(word) && !boroughs.includes(code)) boroughs.push(code);
  });
  // A 5-digit NYC zip (100xx–104xx, 110xx–116xx) that is not part of a price.
  const zip = t.match(/(?<![$\d,.])\b(1(?:0[0-4]|1[0-6])\d{2})\b(?!\s*(?:k|m)\b)/);
  if (!boroughs.length && !zip) return null;
  return { boroughs, zip: zip ? zip[1] : null };
};

// "N floors" / "N units" / "N sqft" constraints in one message.
// Returns { min } , { max, maxExclusive } or { min, max }, or null.
const FLOOR_NOUN = String.raw`(?:floors?|stor(?:y|ies|eys?))\b`;
const UNIT_NOUN = String.raw`units?\b`;
const SQFT_NOUN = String.raw`(?:sq\.?\s*ft|sqft|square\s*f(?:ee|oo)t)`;
const COUNT_NUM = String.raw`(\d[\d,]*(?:\.\d+)?)`;
const extractCount = (t, noun) => {
  // "3-4 floors", "2 to 4 units"
  let m = t.match(new RegExp(COUNT_NUM + String.raw`\s*(?:-|–|to)\s*` + COUNT_NUM + String.raw`[\s-]*` + noun));
  if (m && toNumber(m[1]) <= toNumber(m[2])) return { min: toNumber(m[1]), max: toNumber(m[2]) };
  // "under 5 floors", "up to 3 units"
  m = t.match(new RegExp(String.raw`\b(under|below|less\s+than|fewer\s+than|at\s+most|up\s+to|no\s+more\s+than|max(?:imum)?(?:\s+of)?)\s*` + COUNT_NUM + String.raw`[\s-]*` + noun));
  if (m) return { max: toNumber(m[2]), maxExclusive: /under|below|less|fewer/.test(m[1]) };
  // "5 floors", "3+ units", "2000 sqft" — read as "at least N"
  m = t.match(new RegExp(COUNT_NUM + String.raw`\s*(?:\+|plus|or\s+more)?[\s-]*` + noun));
  if (m) return { min: toNumber(m[1]) };
  return null;
};

// Building-type keywords in one message.
const extractTypes = (t) => {
  const types = {
    multiFamily: /multi[\s-]?family|investment|rental\s*income|income\s*property|investor/.test(t),
    singleFamily: /single[\s-]?family|one[\s-]?family|detached|standalone/.test(t),
    townhouse: /townhouse|brownstone|row\s*house/.test(t),
    coop: /\bco[\s-]?op\b|\bcoop\b|condo|apartment/.test(t),
    commercial: /commercial|mixed[\s-]?use|retail|office/.test(t),
  };
  return Object.values(types).some(Boolean) ? types : null;
};

// "new" (≤ 30 years) or "old" (≥ 80 years). Whole words only, so "New York"
// and "sold" don't trigger an age filter.
const extractAge = (t) => {
  if (/\b(?:new(?:er)?(?!\s+york)|modern|recent(?:ly)?|brand\s*new)\b/.test(t)) return 'new';
  if (/\b(?:pre[\s-]?war|historic(?:al)?|old(?:er)?|classic|vintage|antique)\b/.test(t)) return 'old';
  return null;
};

const MAX_CANDIDATES = 30;

// Evenly spaced picks from a sorted list.
const spread = (list, count) => {
  if (list.length <= count) return list;
  const picks = [];
  for (let j = 0; j < count; j++) picks.push(list[Math.floor(j * list.length / count)]);
  return picks;
};

// Smart filter: search ALL buildings based on the user's message plus recent
// conversation. Returns the candidates to show the AI (at most 30) and the
// total number of buildings that matched the filters.
const filterBuildingsForQuery = (allBuildings, userMessage, conversationHistory = []) => {
  // Newest first: the current message, then up to 3 earlier user messages.
  // Every constraint comes from the most recent message that states it, so
  // "now show me Queens" replaces an earlier "Brooklyn", and "up to $2M"
  // replaces an earlier "under $1M".
  const texts = [
    userMessage,
    ...conversationHistory.filter(m => m.role === 'user').slice(-3).reverse().map(m => m.content),
  ].map(t => String(t || '').toLowerCase());
  const msg = texts[0];
  const latest = (extract) => {
    for (const t of texts) {
      const value = extract(t);
      if (value !== null && value !== undefined) return value;
    }
    return null;
  };

  // Filter out zero or invalid prices
  let filtered = allBuildings.filter(b => Number(b.sale_price) > 10000);

  // Plain-English list of the filters applied, passed to the AI so it knows
  // how the request was interpreted.
  const applied = [];
  const dollars = (n) => '$' + Math.round(n).toLocaleString();

  // --- LOCATION (zip code is more specific than borough) ---
  const location = latest(extractLocation);
  const boroughs = location && !location.zip ? location.boroughs : [];
  if (location && location.zip) {
    filtered = filtered.filter(b => String(b.zip_code).startsWith(location.zip));
    applied.push(`zip code ${location.zip}`);
  } else if (boroughs.length) {
    filtered = filtered.filter(b => boroughs.includes(boroughCodeOf(b)));
    applied.push(`borough: ${boroughs.map(code => BOROUGHS[code].name).join(' or ')}`);
  }

  // --- PRICE ---
  const price = latest(extractPrice);
  if (price && price.max !== null) {
    filtered = filtered.filter(b => Number(b.sale_price) <= price.max);
    applied.push(`price at most ${dollars(price.max)}`);
  }
  if (price && price.min !== null) {
    filtered = filtered.filter(b => Number(b.sale_price) >= price.min);
    applied.push(`price at least ${dollars(price.min)}`);
  }

  // --- FLOORS / UNITS / SQFT ---
  const applyCount = (range, field, label) => {
    if (!range) return;
    const bounds = [];
    if (range.min !== undefined) bounds.push(`at least ${range.min.toLocaleString()}`);
    if (range.max !== undefined) bounds.push(`${range.maxExclusive ? 'under' : 'at most'} ${range.max.toLocaleString()}`);
    applied.push(`${label}: ${bounds.join(' and ')}`);
    filtered = filtered.filter(b => {
      const v = Number(b[field]);
      if (!(v > 0)) return false;   // unknown values can't satisfy a numeric request
      if (range.min !== undefined && v < range.min) return false;
      if (range.max !== undefined && (range.maxExclusive ? v >= range.max : v > range.max)) return false;
      return true;
    });
  };
  applyCount(latest(t => extractCount(t, FLOOR_NOUN)), 'numfloors', 'floors');
  applyCount(latest(t => extractCount(t, UNIT_NOUN)), 'unitstotal', 'total units');
  applyCount(latest(t => extractCount(t, SQFT_NOUN)), 'bldgarea', 'building sqft');

  // --- BUILDING TYPE ---
  const types = latest(extractTypes);
  if (types) {
    if (types.multiFamily) {
      filtered = filtered.filter(b => Number(b.unitstotal) >= 2);
      applied.push('multi-family / investment: 2 or more units');
    }
    if (types.singleFamily) {
      filtered = filtered.filter(b => Number(b.unitstotal) <= 2 && Number(b.numfloors) <= 3);
      applied.push('single-family: at most 2 units and 3 floors');
    }
    if (types.townhouse) {
      applied.push('townhouse / brownstone style: 2 to 5 floors, or building class starting with A, B or C');
      filtered = filtered.filter(b => {
        const floors = Number(b.numfloors);
        const cls = String(b.bldgclass || '').toUpperCase();
        return (floors >= 2 && floors <= 5) || /^[ABC]/.test(cls);
      });
    }
    if (types.coop) {
      applied.push('co-op / condo / apartment: building class starting with C or D, or 6 or more units');
      filtered = filtered.filter(b => {
        const cls = String(b.bldgclass || '').toUpperCase();
        return /^[CD]/.test(cls) || Number(b.unitstotal) >= 6;
      });
    }
    if (types.commercial) {
      filtered = filtered.filter(b => Number(b.comarea) > 0);
      applied.push('commercial / mixed use: has commercial floor area');
    }
  }

  // --- AGE ---
  const age = latest(extractAge);
  if (age === 'new') {
    filtered = filtered.filter(b => Number(b.building_age) <= 30);
    applied.push('new / modern: at most 30 years old');
  } else if (age === 'old') {
    filtered = filtered.filter(b => Number(b.building_age) >= 80);
    applied.push('pre-war / historic: at least 80 years old');
  }

  // Specific year built range
  const builtAfter = latest(t => { const m = t.match(/(?:built|constructed)\s*(?:after|since)\s*(\d{4})/); return m ? parseInt(m[1]) : null; });
  if (builtAfter !== null) {
    filtered = filtered.filter(b => Number(b.yearbuilt) >= builtAfter);
    applied.push(`built in ${builtAfter} or later`);
  }
  const builtBefore = latest(t => { const m = t.match(/(?:built|constructed)\s*before\s*(\d{4})/); return m ? parseInt(m[1]) : null; });
  if (builtBefore !== null) {
    filtered = filtered.filter(b => Number(b.yearbuilt) <= builtBefore && Number(b.yearbuilt) > 0);
    applied.push(`built in ${builtBefore} or earlier`);
  }

  // --- SIZE WORDS (current message only) ---
  if (/\b(?:large|big|spacious|huge|massive)\b/.test(msg)) {
    filtered = filtered.filter(b => Number(b.bldgarea) >= 3000);
    applied.push('large: at least 3,000 building sqft');
  } else if (/\b(?:small|compact|cozy|tiny|starter)\b/.test(msg)) {
    filtered = filtered.filter(b => Number(b.bldgarea) > 0 && Number(b.bldgarea) <= 2000);
    applied.push('small: at most 2,000 building sqft');
  }

  // The CSV contains exact repeats of some sales; show each one once.
  const seen = new Set();
  filtered = filtered.filter(b => {
    const key = `${boroughCodeOf(b)}|${b.block}|${b.lot}|${b.sale_price}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // --- ORDER ---
  const byPriceAsc = (a, b) => Number(a.sale_price) - Number(b.sale_price);
  let explicitOrder = true;
  if (/cheapest|lowest\s*price|most\s*affordable|best\s*(?:deal|value)|bargain/.test(msg)) {
    filtered.sort(byPriceAsc);
  } else if (/most\s*expensive|luxury|premium|high[\s-]?end|priciest/.test(msg)) {
    filtered.sort((a, b) => Number(b.sale_price) - Number(a.sale_price));
  } else if (/best\s*(?:price\s*per|value\s*per|bang)/.test(msg)) {
    filtered.sort((a, b) => {
      const aPPS = Number(a.bldgarea) > 0 ? Number(a.sale_price) / Number(a.bldgarea) : Infinity;
      const bPPS = Number(b.bldgarea) > 0 ? Number(b.sale_price) / Number(b.bldgarea) : Infinity;
      return aPPS - bPPS;
    });
  } else {
    // Default: sort by price ascending
    filtered.sort(byPriceAsc);
    explicitOrder = false;
  }

  const total = filtered.length;
  let candidates = filtered;
  let note = '';
  if (total > MAX_CANDIDATES) {
    if (explicitOrder) {
      // "cheapest" / "most expensive" / "best value": the top of that ranking.
      candidates = filtered.slice(0, MAX_CANDIDATES);
      note = `the top ${MAX_CANDIDATES} by the ranking the user asked for`;
    } else if (boroughs.length > 1) {
      // Comparing boroughs: an equal, price-spread sample from each one.
      const perBorough = Math.floor(MAX_CANDIDATES / boroughs.length);
      candidates = boroughs.flatMap(code => spread(filtered.filter(b => boroughCodeOf(b) === code), perBorough));
      note = `a sample of up to ${perBorough} from each requested borough, spread across the price range`;
    } else {
      // 10 from each price third, evenly spaced, for variety.
      const third = Math.floor(total / 3);
      candidates = [
        ...spread(filtered.slice(0, third), 10),
        ...spread(filtered.slice(third, third * 2), 10),
        ...spread(filtered.slice(third * 2), 10),
      ];
      note = 'a sample spread evenly across the low, middle and high thirds of the price range';
    }
  }

  return { candidates, total, note, applied };
};

// Give each candidate an ID the AI can cite. Block/lot numbers repeat (several
// co-op sales in one building, or the same block/lot in two boroughs), so a
// repeat within one candidate list gets a suffix: B123L45, B123L45-2, ...
const assignCandidateIds = (buildings) => {
  const counts = {};
  return buildings.map(building => {
    const base = `B${building.block}L${building.lot}`;
    counts[base] = (counts[base] || 0) + 1;
    return { id: counts[base] === 1 ? base : `${base}-${counts[base]}`, building };
  });
};

// Format the candidates for the AI prompt
const formatBuildingsForAI = (candidates) => {
  return candidates.map(({ id, building: b }) => {
    const price = Number(b.sale_price);
    const sqft = Number(b.bldgarea) || 0;
    return {
      ID: id,
      borough: BOROUGH_MAP[String(b.borough_y)] || BOROUGH_MAP[String(b.borough_x)] || b.borough_y || b.borough_x,
      zip: String(b.zip_code || '').replace('.0', ''),
      price: price,
      priceFormatted: '$' + price.toLocaleString(),
      sqft: sqft,
      lotSqft: Number(b.lotarea) || 0,
      floors: Number(b.numfloors) || 0,
      yearBuilt: Number(b.yearbuilt) || 0,
      age: Number(b.building_age) || 0,
      totalUnits: Number(b.unitstotal) || 0,
      resUnits: Number(b.unitsres) || 0,
      resArea: Number(b.resarea) || 0,
      comArea: Number(b.comarea) || 0,
      landUse: LANDUSE_MAP[String(b.landuse)] || b.landuse,
      bldgClass: b.bldgclass || '',
      pricePerSqft: sqft > 0 ? Math.round(price / sqft) : null,
      block: b.block,
      lot: b.lot
    };
  });
};

// Extract the building IDs mentioned in the AI response, in the order the AI
// first mentions them (so map pin #1 is the AI's #1).
const extractRecommendedIds = (text) => {
  const found = [];
  // B{block}L{lot} (optionally with a -N suffix) — the format the AI is told to use
  for (const m of text.matchAll(/B(\d+)L(\d+)(?:-(\d+))?(?!\d)/g)) {
    found.push({ index: m.index, id: `B${m[1]}L${m[2]}${m[3] ? `-${m[3]}` : ''}` });
  }
  // "Block X, Lot Y" or "Block X Lot Y" as a fallback
  for (const m of text.matchAll(/Block\s*(\d+)[,\s]+Lot\s*(\d+)/gi)) {
    found.push({ index: m.index, id: `B${m[1]}L${m[2]}` });
  }
  found.sort((a, b) => a.index - b.index);
  return [...new Set(found.map(f => f.id))];
};

// Generate system prompt with the candidate buildings
const generateSystemPrompt = (totalCount, matchCount, candidates, note, applied = []) => {
  const formattedBuildings = formatBuildingsForAI(candidates);
  const shown = formattedBuildings.length < matchCount
    ? `Here are ${formattedBuildings.length} of them (${note}):`
    : `Here ${formattedBuildings.length === 1 ? 'it is' : 'they are'}:`;

  return `You are a precise NYC real estate search engine. You ONLY recommend properties from the data provided below. You never make up or hallucinate properties.

DATABASE SEARCH RESULTS: I searched ${totalCount.toLocaleString()} properties and found ${matchCount.toLocaleString()} that match the user's filters. ${shown}

FILTERS ALREADY APPLIED to produce this list: ${applied.length ? applied.join('; ') : 'none (no specific criteria were detected)'}.

${JSON.stringify(formattedBuildings, null, 2)}

CRITICAL RULES:
- ONLY recommend buildings from the list above. Every number you cite (price, sqft, floors, etc.) must come directly from the data.
- Each property has a unique ID field (e.g. "B1234L56" or "B1234L56-2"). You MUST include this ID, copied exactly, for every property you recommend.
- Respect the user's criteria EXACTLY:
  * Budget limits are HARD limits. "Under $1M" means price must be < $1,000,000. Never exceed it.
  * Borough requests are exact. "Brooklyn" means only Brooklyn.
  * Unit/floor/age requirements are exact minimums or maximums.
- Every property in the list has already passed the filters above. The data has no written descriptions, so words like "brownstone", "starter home" or "family-friendly" cannot be matched literally: judge fit from the fields you are given (building class, floors, units, age, size, price, zip) and recommend the best fits.
- Say "No exact matches found" and suggest loosening criteria ONLY if the list above is empty.

RESPONSE FORMAT — follow this template for each recommendation:

**#1 — {ID}**
{Borough} · ZIP {zip}
Price: {exact price} | Sqft: {sqft} | $/sqft: {price per sqft}
Floors: {floors} | Units: {units} | Built: {year} ({age} yrs old)
Why: {1-2 sentences explaining why this fits the user's criteria}

After listing 3-5 properties, give a brief summary of which is best and why.

BOROUGH REFERENCE: Manhattan (MN), Brooklyn (BK), Queens (QN), Bronx (BX), Staten Island (SI)

Remember conversation history — if the user said "Brooklyn under $1M" earlier and now says "show me bigger ones", filter for Brooklyn under $1M with more sqft.`;
};

// Escape text from outside the app (e.g. geocoder results) before it goes
// into an InfoWindow's HTML.
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Chat text uses **bold** (the AI's response template and the greeting);
// render those spans as bold instead of showing the asterisks.
const renderChatText = (text) =>
  String(text).split(/(\*\*[^*\n]+\*\*)/g).map((part, i) =>
    part.length > 4 && part.startsWith('**') && part.endsWith('**')
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part
  );

// Mini map component to show recommended buildings
function RecommendationMap({ buildings: recBuildings }) {
  const miniMapRef = useRef(null);
  const miniMapInstance = useRef(null);

  useEffect(() => {
    if (!miniMapRef.current || !recBuildings || recBuildings.length === 0) return;
    if (!window.google) return;

    // Clean up previous map
    if (miniMapInstance.current) {
      miniMapInstance.current = null;
    }

    const google = window.google;

    const darkStyle = [
      { elementType: "geometry", stylers: [{ color: "#212121" }] },
      { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
      { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
      { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#181818" }] },
      { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#2c2c2c" }] },
      { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#373737" }] },
      { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3c3c3c" }] },
      { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
    ];

    const map = new google.maps.Map(miniMapRef.current, {
      center: { lat: 40.7128, lng: -73.9560 },
      zoom: 11,
      styles: darkStyle,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: true,
      backgroundColor: '#0B0E14',
    });

    const boroughColorMap = {
      '1': '#F59E0B', 'MN': '#F59E0B',
      '2': '#EF4444', 'BX': '#EF4444',
      '3': '#3B82F6', 'BK': '#3B82F6',
      '4': '#10B981', 'QN': '#10B981',
      '5': '#A78BFA', 'SI': '#A78BFA',
    };

    const fmtPrice = (p) => {
      const n = Number(p);
      return n >= 1e6 ? `$${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(0)}K` : `$${n}`;
    };

    const bounds = new google.maps.LatLngBounds();
    const infoWindow = new google.maps.InfoWindow();

    recBuildings.forEach((b, idx) => {
      const lat = parseFloat(b.latitude);
      const lng = parseFloat(b.longitude);
      if (!lat || !lng || isNaN(lat) || isNaN(lng)) return;

      const borCode = String(b.borough_y || b.borough_x);
      const color = boroughColorMap[borCode] || '#F59E0B';
      const price = Number(b.sale_price);
      const borName = BOROUGH_MAP[borCode] || 'Unknown';
      const zip = String(b.zip_code || '').replace('.0', '');

      bounds.extend({ lat, lng });

      // Numbered pin. Sized in pixels (not meters) so it stays readable when
      // the recommendations are spread across a borough and the map is zoomed out.
      const pin = new google.maps.Marker({
        position: { lat, lng },
        map: map,
        label: {
          text: String(idx + 1),
          color: '#FFFFFF',
          fontSize: '12px',
          fontWeight: 'bold',
        },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: color,
          fillOpacity: 0.95,
          strokeColor: '#FFFFFF',
          strokeWeight: 2,
        },
        clickable: true,
        // Later picks sit underneath earlier ones where pins overlap.
        zIndex: 1000 - idx,
      });

      // Click handler
      google.maps.event.addListener(pin, 'click', async () => {
        const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;
        
        const showInfo = (address) => {
          infoWindow.setContent(`
            <div style="font-family: DM Sans, Arial, sans-serif; font-size: 12px; line-height: 1.6; color: #1a1a1a; min-width: 200px; padding: 4px;">
              <div style="font-weight: 800; font-size: 14px; color: ${color}; margin-bottom: 2px;">#${idx + 1} — ${escapeHtml(address)}</div>
              <div style="font-weight: 600; color: #555;">${borName} · ${zip}</div>
              <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 6px 0;"/>
              <div><b>Price:</b> ${fmtPrice(price)}</div>
              <div><b>Sqft:</b> ${Number(b.bldgarea || 0).toLocaleString()}</div>
              <div><b>Floors:</b> ${b.numfloors || 'N/A'} · <b>Units:</b> ${b.unitstotal || 'N/A'}</div>
              <div><b>Year Built:</b> ${b.yearbuilt || 'N/A'} · <b>Class:</b> ${b.bldgclass || 'N/A'}</div>
            </div>
          `);
          infoWindow.setPosition({ lat, lng });
          infoWindow.open(map);
        };

        if (addressCache[cacheKey]) {
          showInfo(addressCache[cacheKey]);
        } else {
          showInfo('Looking up address...');
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&zoom=18`, { headers: { 'Accept-Language': 'en' } });
            const data = await res.json();
            if (data?.address) {
              const a = data.address;
              const addr = (a.house_number ? a.house_number + ' ' : '') + (a.road || a.pedestrian || '');
              if (addr.trim()) { addressCache[cacheKey] = addr; showInfo(addr); return; }
            }
            const fb = `${borName} — Block ${b.block}, Lot ${b.lot}`;
            addressCache[cacheKey] = fb;
            showInfo(fb);
          } catch {
            const fb = `${borName} — Block ${b.block}, Lot ${b.lot}`;
            addressCache[cacheKey] = fb;
            showInfo(fb);
          }
        }
      });
    });

    // Fit map to show all recommendation dots
    if (recBuildings.length > 0) {
      map.fitBounds(bounds, { top: 30, right: 30, bottom: 30, left: 30 });
      // Don't zoom in too much if only 1-2 buildings
      google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
        if (map.getZoom() > 15) map.setZoom(15);
      });
    }

    miniMapInstance.current = map;

    return () => { miniMapInstance.current = null; };
  }, [recBuildings]);

  if (!recBuildings || recBuildings.length === 0) return null;

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 12, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 8 }}>
        Recommended Buildings on Map ({recBuildings.length} results)
      </div>
      <div style={{ borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
        <div ref={miniMapRef} style={{ width: "100%", height: 350 }} />
      </div>
      <div style={{ fontSize: 11, color: "#4A5568", marginTop: 6 }}>
        Click numbered dots for details. Dots are numbered in the order the AI listed its recommendations.
      </div>
    </div>
  );
}

function BuildingFinderSection() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [buildings, setBuildings] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [recommendedBuildings, setRecommendedBuildings] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // No auto-scroll — user controls their own scroll position

  // Load CSV data on component mount
  useEffect(() => {
    const loadCSVData = async () => {
      try {
        const response = await fetch('/buildings.csv');
        
        if (!response.ok) {
          throw new Error('CSV file not found');
        }

        const csvText = await response.text();
        const parsedData = parseCSV(csvText);
        
        // Filter out invalid entries (no price or price = 0)
        const validData = parsedData.filter(b => Number(b.sale_price) > 10000);
        
        console.log(`Loaded ${parsedData.length} total rows, ${validData.length} valid buildings from CSV`);
        
        setBuildings(validData);
        setDataLoaded(true);
        setLoadingData(false);
        setMessages([{
          role: "assistant",
          content: `Hello! I'm your NYC Building Finder AI. I've loaded **${validData.length.toLocaleString()} properties** from the full NYC housing dataset.\n\nI can search through every single property to find exactly what you want. Just tell me:\n• Your budget (e.g. "under $1M")\n• Preferred borough (Manhattan, Brooklyn, Queens, Bronx, Staten Island)\n• Building type (single family, multi-family, investment, etc.)\n• Size, age, or any other preference\n\nFor example: "Find me a multi-family home in Brooklyn under $1.5M"`
        }]);
      } catch (err) {
        console.error('Error loading CSV:', err);
        setDataLoaded(true);
        setLoadingData(false);
        setMessages([{
          role: "assistant", 
          content: `I couldn't find the buildings.csv file. Please make sure it's in the public folder.\n\nExpected path: public/buildings.csv`
        }]);
      }
    };

    loadCSVData();
  }, []);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading || !dataLoaded) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);
    setError("");

    // Smart filter: search ALL 34K+ buildings using message + conversation history
    const { candidates: filteredBuildings, total: matchCount, note, applied } = filterBuildingsForQuery(buildings, userMessage, messages);
    const candidates = assignCandidateIds(filteredBuildings);
    console.log(`Matched ${matchCount} of ${buildings.length} buildings; sending ${candidates.length} to the AI for query: "${userMessage}"`);
    
    // Generate system prompt with filtered results
    const systemPrompt = generateSystemPrompt(buildings.length, matchCount, candidates, note, applied);

    try {
      if (!OPENAI_API_KEY) {
        throw new Error("No OpenAI API key found. Add VITE_OPENAI_API_KEY to .env.local and restart the dev server.");
      }

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
            { role: "user", content: userMessage }
          ],
          // gpt-6 models take max_completion_tokens (not max_tokens) and
          // only the default temperature, so no temperature is sent. The cap
          // also covers the model's reasoning tokens, hence the headroom.
          max_completion_tokens: 4000
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || "API request failed");
      }

      const data = await response.json();
      const assistantMessage = data.choices[0].message.content;
      
      setMessages(prev => [...prev, { role: "assistant", content: assistantMessage }]);
      
      // Pin the exact buildings the AI recommended, in the order it listed
      // them. IDs it invented are dropped; an answer with no recommendations
      // clears the pins left over from the previous answer.
      const byId = new Map(candidates.map(c => [c.id, c.building]));
      const matched = extractRecommendedIds(assistantMessage).map(id => byId.get(id)).filter(Boolean);
      setRecommendedBuildings(matched);
    } catch (err) {
      // A rejected key surfaces in the browser as a bare network error
      // ("Failed to fetch"), because OpenAI's error reply can't be read
      // cross-origin. Say what to check instead.
      const networkFailure = err instanceof TypeError;
      setError(networkFailure
        ? "Could not reach OpenAI. Check that VITE_OPENAI_API_KEY in .env.local is a valid, active key (and that you are online), then restart the dev server."
        : (err.message || "Failed to get response. Please check your API key."));
      console.error("API Error:", err);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Main Chat Interface
  return (
    <div>
      <SectionTitle sub="AI-powered property search using ChatGPT">Building Finder AI</SectionTitle>
      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24 }}>
        {/* Chat + Map Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, overflow: "hidden", display: "flex", flexDirection: "column", height: 600 }}>
          {/* Chat Header */}
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(245,158,11,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg, #F59E0B, #EF4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏠</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Building Finder AI</div>
                <div style={{ fontSize: 12, color: "#6B7B8D" }}>
                  {loadingData ? "Loading data..." : `${buildings.length.toLocaleString()} properties loaded`}
                </div>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981" }} />
                <span style={{ fontSize: 12, color: "#10B981" }}>Online</span>
              </div>
            </div>
          </div>
          
          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
            {messages.map((msg, i) => (
              <div key={i} className="animate-in">
                {msg.role === "assistant" ? (
                  <div style={{ display: "flex", gap: 12, maxWidth: "90%" }}>
                    <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg, #F59E0B, #EF4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🤖</div>
                    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "4px 16px 16px 16px", padding: "12px 16px", fontSize: 14, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                      {renderChatText(msg.content)}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <div style={{ background: "linear-gradient(135deg, #3B82F6, #2563EB)", borderRadius: "16px 16px 4px 16px", padding: "12px 18px", fontSize: 14, maxWidth: "75%", lineHeight: 1.6 }}>
                      {msg.content}
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg, #F59E0B, #EF4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🤖</div>
                <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "4px 16px 16px 16px", padding: "12px 20px" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#6B7B8D", animation: "pulse 1s infinite" }} />
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#6B7B8D", animation: "pulse 1s infinite 0.2s" }} />
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#6B7B8D", animation: "pulse 1s infinite 0.4s" }} />
                  </div>
                </div>
              </div>
            )}
            
            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, padding: 12, fontSize: 13, color: "#EF4444" }}>
                Error: {error}
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: 16, borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", gap: 12 }}>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe what you're looking for..."
                disabled={isLoading}
                style={{
                  flex: 1,
                  padding: "14px 18px",
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.03)",
                  color: "#E2E8F0",
                  fontSize: 14,
                  outline: "none",
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "border 0.2s"
                }}
                onFocus={(e) => e.target.style.border = "1px solid #F59E0B"}
                onBlur={(e) => e.target.style.border = "1px solid rgba(255,255,255,0.1)"}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !inputValue.trim()}
                style={{
                  padding: "14px 24px",
                  borderRadius: 12,
                  border: "none",
                  background: isLoading || !inputValue.trim() ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg, #F59E0B, #EF4444)",
                  color: isLoading || !inputValue.trim() ? "#6B7B8D" : "#FFF",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: isLoading || !inputValue.trim() ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                  fontFamily: "'DM Sans', sans-serif"
                }}
              >
                {isLoading ? "..." : "Send"}
              </button>
            </div>
          </div>
        </div>
        
        {/* Recommendation Map */}
        <RecommendationMap buildings={recommendedBuildings} />
        </div>
        
        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)", borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 12, color: "#F59E0B", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 14 }}>Try Asking</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                "Find me a brownstone in Brooklyn under $2M",
                "What's available in Queens for a first-time buyer?",
                "I want a historic building with investment potential",
                "Compare Manhattan vs Brooklyn townhouses",
                "Best neighborhoods for families under $1.5M?"
              ].map((q, i) => (
                <button
                  key={i}
                  onClick={() => { setInputValue(q); inputRef.current?.focus(); }}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(255,255,255,0.02)",
                    color: "#9CA3AF",
                    fontSize: 12,
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    fontFamily: "'DM Sans', sans-serif"
                  }}
                  onMouseOver={(e) => { e.target.style.background = "rgba(245,158,11,0.1)"; e.target.style.color = "#F59E0B"; }}
                  onMouseOut={(e) => { e.target.style.background = "rgba(255,255,255,0.02)"; e.target.style.color = "#9CA3AF"; }}
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 12, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 14 }}>Market Data</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Newsreader', serif" }}>34,439</div>
                <div style={{ fontSize: 10, color: "#6B7B8D" }}>Sales Analyzed</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Newsreader', serif" }}>$825K</div>
                <div style={{ fontSize: 10, color: "#6B7B8D" }}>Median Price</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Newsreader', serif" }}>{buildings.length.toLocaleString()}</div>
                <div style={{ fontSize: 10, color: "#6B7B8D" }}>Properties</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Newsreader', serif" }}>5</div>
                <div style={{ fontSize: 10, color: "#6B7B8D" }}>Boroughs</div>
              </div>
            </div>
          </div>

          <div style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 12, color: "#10B981", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 14 }}>AI Capabilities</div>
            <div style={{ fontSize: 12, color: "#9CA3AF", lineHeight: 1.7 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
                <span style={{ color: "#10B981" }}>✓</span>
                <span>Searches property database</span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
                <span style={{ color: "#10B981" }}>✓</span>
                <span>Knows NYC market trends</span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
                <span style={{ color: "#10B981" }}>✓</span>
                <span>Compares boroughs & prices</span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <span style={{ color: "#10B981" }}>✓</span>
                <span>Explains recommendations</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── BUILDING MAP (Google Maps) ──────────────────────────────────────────────

// Address cache for reverse geocoding
const addressCache = {};

function BuildingMapSection() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const circlesRef = useRef([]);
  const infoWindowRef = useRef(null);
  const [mapBuildings, setMapBuildings] = useState([]);
  const [loadingMap, setLoadingMap] = useState(true);
  const [mapStats, setMapStats] = useState({ total: 0, plotted: 0, boroughs: {} });
  const [activeBorough, setActiveBorough] = useState(null);

  // Load CSV data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/buildings.csv');
        if (!response.ok) throw new Error('CSV not found');
        const csvText = await response.text();
        const parsed = parseCSV(csvText);

        const withCoords = parsed.filter(b => {
          const lat = parseFloat(b.latitude);
          const lng = parseFloat(b.longitude);
          const price = parseFloat(b.sale_price);
          return lat && lng && !isNaN(lat) && !isNaN(lng) && lat > 40 && lat < 41.5 && lng > -74.5 && lng < -73 && price > 10000;
        });

        const boroughCounts = {};
        withCoords.forEach(b => {
          const bor = BOROUGH_MAP[String(b.borough_y)] || BOROUGH_MAP[String(b.borough_x)] || 'Unknown';
          boroughCounts[bor] = (boroughCounts[bor] || 0) + 1;
        });

        setMapBuildings(withCoords);
        setMapStats({ total: parsed.length, plotted: withCoords.length, boroughs: boroughCounts });
        setLoadingMap(false);
      } catch (err) {
        console.error('Map data load error:', err);
        setLoadingMap(false);
      }
    };
    loadData();
  }, []);

  // Initialize Google Map
  useEffect(() => {
    if (loadingMap || mapBuildings.length === 0 || !mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const google = window.google;
    if (!google) { console.error('Google Maps not loaded'); return; }

    // Dark map style (visible roads/labels)
    const darkStyle = [
      { elementType: "geometry", stylers: [{ color: "#212121" }] },
      { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
      { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#757575" }] },
      { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
      { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
      { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
      { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
      { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#181818" }] },
      { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
      { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#2c2c2c" }] },
      { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#8a8a8a" }] },
      { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#373737" }] },
      { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3c3c3c" }] },
      { featureType: "road.highway.controlled_access", elementType: "geometry", stylers: [{ color: "#4e4e4e" }] },
      { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
      { featureType: "transit", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
      { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
      { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#3d3d3d" }] },
    ];

    const map = new google.maps.Map(mapContainerRef.current, {
      center: { lat: 40.7128, lng: -73.9560 },
      zoom: 11,
      styles: darkStyle,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      zoomControl: true,
      backgroundColor: '#0B0E14',
    });

    const infoWindow = new google.maps.InfoWindow();
    infoWindowRef.current = infoWindow;

    // Free reverse geocoder using OpenStreetMap Nominatim
    const reverseGeocode = async (lat, lng) => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&zoom=18`, {
          headers: { 'Accept-Language': 'en' }
        });
        const data = await res.json();
        if (data && data.address) {
          const a = data.address;
          const houseNum = a.house_number || '';
          const street = a.road || a.pedestrian || a.footway || '';
          if (street) {
            return houseNum ? `${houseNum} ${street}` : street;
          }
        }
        return null;
      } catch {
        return null;
      }
    };

    const boroughColorMap = {
      '1': '#F59E0B', 'MN': '#F59E0B',
      '2': '#EF4444', 'BX': '#EF4444',
      '3': '#3B82F6', 'BK': '#3B82F6',
      '4': '#10B981', 'QN': '#10B981',
      '5': '#A78BFA', 'SI': '#A78BFA',
    };

    const fmtPrice = (p) => {
      const n = Number(p);
      return n >= 1e6 ? `$${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(0)}K` : `$${n}`;
    };

    // Add circles for all buildings
    const circles = mapBuildings.map(b => {
      const lat = parseFloat(b.latitude);
      const lng = parseFloat(b.longitude);
      const borCode = String(b.borough_y || b.borough_x);
      const color = boroughColorMap[borCode] || '#6B7B8D';
      const price = Number(b.sale_price);
      const borName = BOROUGH_MAP[borCode] || 'Unknown';
      const radius = price > 5000000 ? 50 : price > 2000000 ? 40 : price > 1000000 ? 32 : 25;

      const circle = new google.maps.Circle({
        center: { lat, lng },
        radius: radius,
        fillColor: color,
        fillOpacity: 0.55,
        strokeColor: color,
        strokeWeight: 0.5,
        strokeOpacity: 0.7,
        map: map,
        clickable: true,
        zIndex: Math.round(price / 10000),
      });

      // Store building data on the circle
      circle._buildingData = b;
      circle._borName = borName;
      circle._color = color;
      circle._price = price;

      // Click: show info window with address lookup
      google.maps.event.addListener(circle, 'click', async () => {
        const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;
        
        const showInfo = (address) => {
          infoWindow.setContent(`
            <div style="font-family: DM Sans, Arial, sans-serif; font-size: 12px; line-height: 1.6; color: #1a1a1a; min-width: 220px; padding: 4px;">
              <div style="font-weight: 800; font-size: 15px; color: ${color}; margin-bottom: 2px;">${escapeHtml(address)}</div>
              <div style="font-weight: 600; color: #555; margin-bottom: 2px;">${borName} · ${String(b.zip_code || '').replace('.0', '')}</div>
              <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 6px 0;"/>
              <div><b>Sale Price:</b> ${fmtPrice(price)}</div>
              <div><b>Sqft:</b> ${Number(b.bldgarea || 0).toLocaleString()}</div>
              <div><b>Floors:</b> ${b.numfloors || 'N/A'}</div>
              <div><b>Year Built:</b> ${b.yearbuilt || 'N/A'}</div>
              <div><b>Units:</b> ${b.unitstotal || 'N/A'}</div>
              <div><b>Building Class:</b> ${b.bldgclass || 'N/A'}</div>
              <div style="font-size: 10px; color: #999; margin-top: 4px;">Block ${b.block}, Lot ${b.lot}</div>
            </div>
          `);
          infoWindow.setPosition({ lat, lng });
          infoWindow.open(map);
        };

        // Check cache first
        if (addressCache[cacheKey]) {
          showInfo(addressCache[cacheKey]);
        } else {
          // Show loading state immediately
          showInfo('Looking up address...');
          
          // Reverse geocode via free Nominatim API
          const address = await reverseGeocode(lat, lng);
          if (address) {
            addressCache[cacheKey] = address;
            showInfo(address);
          } else {
            const fallback = `${borName} — Block ${b.block}, Lot ${b.lot}`;
            addressCache[cacheKey] = fallback;
            showInfo(fallback);
          }
        }
      });

      return circle;
    });

    circlesRef.current = circles;
    mapInstanceRef.current = map;

    return () => {
      circles.forEach(c => c.setMap(null));
      circlesRef.current = [];
      mapInstanceRef.current = null;
    };
  }, [loadingMap, mapBuildings]);

  // Fly to borough
  const flyToBorough = (boroughName) => {
    if (!mapInstanceRef.current) return;
    const coords = {
      'Manhattan': { lat: 40.7831, lng: -73.9712, zoom: 13 },
      'Brooklyn': { lat: 40.6782, lng: -73.9442, zoom: 12 },
      'Queens': { lat: 40.7282, lng: -73.7949, zoom: 12 },
      'Bronx': { lat: 40.8448, lng: -73.8648, zoom: 12 },
      'Staten Island': { lat: 40.5795, lng: -74.1502, zoom: 12 },
    };
    if (boroughName && coords[boroughName]) {
      const { lat, lng, zoom } = coords[boroughName];
      mapInstanceRef.current.panTo({ lat, lng });
      mapInstanceRef.current.setZoom(zoom);
      setActiveBorough(boroughName);
    } else {
      mapInstanceRef.current.panTo({ lat: 40.7128, lng: -73.9560 });
      mapInstanceRef.current.setZoom(11);
      setActiveBorough(null);
    }
  };

  return (
    <div>
      <SectionTitle sub={`Geographic distribution of ${mapStats.plotted.toLocaleString()} property sales across NYC`}>Building Map</SectionTitle>
      
      <style>{`
        .gm-style-iw-c { border-radius: 12px !important; padding: 4px !important; }
        .gm-style-iw-d { overflow: auto !important; }
        .gm-style-iw-tc::after { display: none; }
        .gm-ui-hover-effect { top: 2px !important; right: 2px !important; }
      `}</style>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 20 }}>
        {/* Map Container */}
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, overflow: "hidden", position: "relative" }}>
          {loadingMap && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#0B0E14", zIndex: 1000 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#F59E0B", animation: "pulse 1s infinite" }} />
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#3B82F6", animation: "pulse 1s infinite 0.2s" }} />
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#10B981", animation: "pulse 1s infinite 0.4s" }} />
                </div>
                <div style={{ color: "#6B7B8D", fontSize: 14 }}>Loading buildings...</div>
              </div>
            </div>
          )}
          <div ref={mapContainerRef} style={{ width: "100%", height: "100%", minHeight: 620 }} />
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Borough Filter */}
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 18 }}>
            <div style={{ fontSize: 12, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 12 }}>Fly to Borough</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <button
                onClick={() => flyToBorough(null)}
                style={{
                  padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                  background: !activeBorough ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.03)",
                  color: !activeBorough ? "#F59E0B" : "#9CA3AF",
                  fontSize: 13, fontWeight: 600, textAlign: "left",
                  fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s"
                }}
              >
                All NYC
              </button>
              {['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'].map(name => {
                const code = Object.entries(BOROUGHS).find(([, v]) => v.name === name)?.[0];
                const color = code ? BOROUGHS[code]?.color : '#6B7B8D';
                const count = mapStats.boroughs[name] || 0;
                return (
                  <button
                    key={name}
                    onClick={() => flyToBorough(name)}
                    style={{
                      padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                      background: activeBorough === name ? `${color}20` : "rgba(255,255,255,0.03)",
                      color: activeBorough === name ? color : "#9CA3AF",
                      fontSize: 13, fontWeight: 600, textAlign: "left",
                      fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
                      display: "flex", justifyContent: "space-between", alignItems: "center"
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, background: color, display: "inline-block" }} />
                      {name}
                    </span>
                    <span style={{ fontSize: 11, color: "#6B7B8D" }}>{count.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Map Legend */}
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 18 }}>
            <div style={{ fontSize: 12, color: "#6B7B8D", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 12 }}>Legend</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
              <div style={{ color: "#9CA3AF" }}>Dot size = sale price:</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#6B7B8D" }} />
                <span style={{ color: "#9CA3AF" }}>Under $1M</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#6B7B8D" }} />
                <span style={{ color: "#9CA3AF" }}>$1M – $2M</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 4 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#6B7B8D" }} />
                <span style={{ color: "#9CA3AF" }}>$2M – $5M</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 4 }}>
                <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#6B7B8D" }} />
                <span style={{ color: "#9CA3AF" }}>$5M+</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 16, padding: 18 }}>
            <div style={{ fontSize: 12, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 12 }}>Map Stats</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Newsreader', serif" }}>{mapStats.plotted.toLocaleString()}</div>
                <div style={{ fontSize: 10, color: "#6B7B8D" }}>Buildings Plotted</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Newsreader', serif" }}>5</div>
                <div style={{ fontSize: 10, color: "#6B7B8D" }}>Boroughs</div>
              </div>
            </div>
          </div>

          <div style={{ fontSize: 11, color: "#4A5568", lineHeight: 1.5, padding: "0 4px" }}>
            Click any dot to see the real street address, price, sqft, floors, year built, and more. Use borough buttons to zoom in. Addresses looked up automatically.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────

export default function App() {
  const [section, setSection] = useState("overview");

  return (
    <div style={{ minHeight: "100vh", background: "#0B0E14", color: "#E2E8F0", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:wght@400;700;800&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        .animate-in { animation: fadeUp 0.5s ease both; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
      `}</style>

      {/* HEADER */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", position: "sticky", top: 0, zIndex: 50, background: "rgba(11,14,20,0.92)", backdropFilter: "blur(20px)" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #F59E0B, #EF4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 900 }}>N</div>
              <span style={{ fontFamily: "'Newsreader', serif", fontWeight: 800, fontSize: 18, letterSpacing: "-0.01em" }}>NYC Housing Analysis</span>

            </div>
            <nav style={{ display: "flex", gap: 4 }}>
              {NAV_ITEMS.map(n => (
                <button key={n.id} onClick={() => setSection(n.id)} style={{
                  padding: "7px 18px", borderRadius: 10, border: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
                  background: section === n.id ? "rgba(245,158,11,0.12)" : "transparent",
                  color: section === n.id ? "#F59E0B" : "#5A6577",
                }}>
                  <span style={{ marginRight: 6, fontSize: 11 }}>{n.icon}</span>{n.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth: 1320, margin: "0 auto", padding: "32px 32px 80px" }}>
        {section === "overview" && <Overview />}
        {section === "finder" && <BuildingFinderSection />}
        {section === "map" && <BuildingMapSection />}
        {section === "boroughs" && <BoroughsSection />}
        {section === "factors" && <FactorsSection />}
        {section === "neighborhoods" && <NeighborhoodsSection />}
        {section === "insights" && <InsightsSection />}
      </div>

      {/* FOOTER */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", padding: "20px 0", textAlign: "center", fontSize: 12, color: "#3A4350" }}>
        NYC Housing Sales Analysis · Built with React + Recharts
      </div>
    </div>
  );
}
