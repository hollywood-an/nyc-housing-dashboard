"""Regenerate the six static charts on the Overview tab from public/buildings.csv.

Usage (from the project root):
    pip install pandas matplotlib
    python analysis/make_charts.py

Writes public/chart-*.png. Every number is computed from the CSV here, using
the same conventions as the hardcoded arrays in src/App.jsx:
  - borough = borough_y (the building record's borough)
  - price and sqft buckets are right-closed, e.g. ($250K, $500K]
  - age buckets are left-closed, e.g. [10, 20), with a final 170+ bucket
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.patches import Patch
from matplotlib.ticker import FuncFormatter

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "public" / "buildings.csv"
OUT = ROOT / "public"

BG = "#0B0E14"
TEXT = "#E2E8F0"
MUTED = "#8A96A8"
GRID = "#1A2030"
BOROUGHS = {  # code -> (name, color); same palette as the dashboard
    "MN": ("Manhattan", "#F59E0B"),
    "BK": ("Brooklyn", "#3B82F6"),
    "QN": ("Queens", "#10B981"),
    "SI": ("Staten Island", "#A78BFA"),
    "BX": ("Bronx", "#EF4444"),
}
BOROUGH_X = {1: "MN", 2: "BX", 3: "BK", 4: "QN", 5: "SI"}  # sale-record codes
CLASS_LABELS = {
    "D4": "D4–Elev Co-op", "A1": "A1–2-Story Det", "A5": "A5–Attached",
    "B1": "B1–2F Brick", "B2": "B2–2F Frame", "C0": "C0–3F Walk-up",
    "B3": "B3–2F Conv", "A2": "A2–1-Story", "C6": "C6–Walkup Co-op",
    "B9": "B9–2F Misc",
}
LAND_USE = {1: "1-2 Family", 3: "Multi-Fam Elevator", 2: "Multi-Fam Walkup",
            4: "Mixed Res/Comm", 5: "Commercial", 6: "Industrial"}
LAND_COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#A78BFA", "#6B7B8D"]

plt.rcParams.update({
    "figure.facecolor": BG, "axes.facecolor": BG, "savefig.facecolor": BG,
    "text.color": TEXT, "axes.labelcolor": MUTED, "axes.edgecolor": GRID,
    "xtick.color": MUTED, "ytick.color": MUTED, "axes.titleweight": "bold",
    "axes.titlesize": 15, "axes.titlecolor": TEXT, "font.size": 10,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": 0.6,
    "axes.axisbelow": True, "legend.facecolor": BG, "legend.edgecolor": GRID,
})


def millions(x, _pos=None):
    return f"\\${x / 1e6:.1f}M"


def save(fig, name):
    fig.savefig(OUT / name, dpi=100, bbox_inches="tight", pad_inches=0.35)
    plt.close(fig)
    print("wrote", name)


def borough_overview(df):
    order = list(BOROUGHS)
    names = [BOROUGHS[b][0] for b in order]
    colors = [BOROUGHS[b][1] for b in order]
    stats = df.groupby("borough_y").sale_price.agg(["size", "median", "mean"]).loc[order]

    fig = plt.figure(figsize=(20.4, 13.1))
    grid = fig.add_gridspec(2, 2, width_ratios=[2.1, 1], hspace=0.22, wspace=0.12)

    ax = fig.add_subplot(grid[0, 0])
    ax.barh(names[::-1], stats["size"][::-1], color=colors[::-1], alpha=0.85, height=0.6)
    for i, v in enumerate(stats["size"][::-1]):
        ax.text(v + 150, i, f"{v:,}", va="center", fontweight="bold")
    ax.set_title("Transaction Volume by Borough")
    ax.set_xlabel("Number of Sales")
    ax.grid(axis="y", visible=False)

    ax = fig.add_subplot(grid[0, 1])
    share = stats["size"] / stats["size"].sum()
    ax.pie(share, labels=[f"{n}\n{s:.1%}" for n, s in zip(names, share)], colors=colors,
           startangle=90, wedgeprops=dict(width=0.45, edgecolor=BG, linewidth=2),
           textprops=dict(color=TEXT))
    ax.set_title("Volume Share by Borough")

    ax = fig.add_subplot(grid[1, :])
    x = np.arange(len(order))
    ax.bar(x - 0.175, stats["median"], 0.35, color=colors, alpha=0.9)
    ax.bar(x + 0.175, stats["mean"], 0.35, color=colors, alpha=0.45)
    ax.set_xticks(x, names)
    ax.yaxis.set_major_formatter(FuncFormatter(millions))
    ax.set_ylabel("Sale Price")
    ax.set_title("Median vs Mean Sale Price by Borough")
    ax.grid(axis="x", visible=False)
    ax.legend(handles=[Patch(color="#9CA3AF", alpha=0.9, label="Median"),
                       Patch(color="#9CA3AF", alpha=0.45, label="Mean")])
    gap = stats.loc["MN", "mean"] - stats.loc["MN", "median"]
    ax.annotate(f"Manhattan gap: \\${gap / 1e3:,.0f}K\n(luxury outliers)",
                xy=(0.175, stats.loc["MN", "mean"]), xytext=(0.75, stats.loc["MN", "mean"] * 0.97),
                color=BOROUGHS["MN"][1], fontweight="bold", va="center",
                arrowprops=dict(arrowstyle="->", color=BOROUGHS["MN"][1]))
    save(fig, "chart-borough-overview.png")


def price_distribution(df):
    order = list(BOROUGHS)
    fig, (top, bottom) = plt.subplots(2, 1, figsize=(18.6, 13.1), gridspec_kw=dict(hspace=0.2))

    boxes = top.boxplot([df.loc[df.borough_y == b, "sale_price"] for b in order],
                        showfliers=False, patch_artist=True, widths=0.5,
                        medianprops=dict(color="white", linewidth=2.5),
                        whiskerprops=dict(color=MUTED), capprops=dict(color=MUTED))
    for patch, b in zip(boxes["boxes"], order):
        patch.set(facecolor=BOROUGHS[b][1], alpha=0.55, edgecolor=BOROUGHS[b][1])
    top.set_xticks(range(1, len(order) + 1), [BOROUGHS[b][0] for b in order])
    top.yaxis.set_major_formatter(FuncFormatter(millions))
    top.set_ylabel("Sale Price")
    top.set_title("Sale Price Distribution by Borough (Outliers Hidden)")
    top.grid(axis="x", visible=False)

    edges = [0, 1e5, 2.5e5, 5e5, 7.5e5, 1e6, 1.5e6, 2e6, 3e6, 5e6, np.inf]
    labels = ["<$100K", "$100-250K", "$250-500K", "$500-750K", "$750K-1M",
              "$1-1.5M", "$1.5-2M", "$2-3M", "$3-5M", "$5-10M"]
    counts = pd.cut(df.sale_price, edges).value_counts(sort=False).to_numpy()
    colors = ["#3B82F6"] * 5 + ["#F59E0B"] * 3 + ["#EF4444"] * 2
    bottom.bar(range(len(counts)), counts, color=colors, alpha=0.85, width=0.75)
    for i, v in enumerate(counts):
        bottom.text(i, v + 90, f"{v:,}", ha="center", fontweight="bold")
    bottom.set_xticks(range(len(counts)), [s.replace("$", "\\$") for s in labels], rotation=30, ha="right")
    bottom.set_ylabel("Number of Sales")
    bottom.set_xlabel("Price Range")
    bottom.set_title("Sale Price Distribution")
    bottom.grid(axis="x", visible=False)
    mid_share = counts[2:5].sum() / counts.sum()
    bottom.text(0.985, 0.93, f"{mid_share:.0%} of sales fall\nbetween \\$250K–\\$1M",
                transform=bottom.transAxes, ha="right", va="top", color="#F59E0B", fontweight="bold",
                bbox=dict(boxstyle="round,pad=0.5", facecolor=BG, edgecolor="#F59E0B"))
    save(fig, "chart-price-distribution.png")


def price_factors(df):
    fig = plt.figure(figsize=(20.5, 12.9))
    grid = fig.add_gridspec(2, 2, hspace=0.3, wspace=0.14)

    ax = fig.add_subplot(grid[0, :])
    age_edges = list(range(0, 180, 10)) + [np.inf]
    age_labels = [f"{a}-{a + 10}" for a in range(0, 170, 10)] + ["170+"]
    age = df.groupby(pd.cut(df.building_age, age_edges, right=False), observed=True).sale_price.median()
    x = np.arange(len(age))
    ax.plot(x, age.to_numpy(), color="#F59E0B", linewidth=2.8, marker="o", markersize=7)
    ax.fill_between(x, age.to_numpy(), color="#F59E0B", alpha=0.15)
    ax.set_xticks(x, age_labels)
    ax.yaxis.set_major_formatter(FuncFormatter(millions))
    ax.set_xlabel("Building Age (years)")
    ax.set_ylabel("Median Sale Price")
    ax.set_title("Building Age vs Median Sale Price")
    ax.text(0.2, age.iloc[0] * 1.45, "New builds\ncommand premium", color="#10B981", fontweight="bold")
    ax.annotate("Pre-war premium\n(120+ years)", xy=(12, age.iloc[12]), xytext=(9.2, age.iloc[12] * 1.9),
                color="#F59E0B", fontweight="bold", arrowprops=dict(arrowstyle="->", color="#F59E0B"))

    ax = fig.add_subplot(grid[1, 0])
    sqft_edges = [0, 1e3, 2e3, 3e3, 5e3, 1e4, 2.5e4, 5e4, 1e5, np.inf]
    sqft_labels = ["<1K", "1-2K", "2-3K", "3-5K", "5-10K", "10-25K", "25-50K", "50-100K", "100K+"]
    sqft = df.groupby(pd.cut(df.bldgarea, sqft_edges), observed=True).sale_price.median()
    ax.bar(sqft_labels, sqft.to_numpy(), color=["#10B981"] * 5 + ["#3B82F6"] * 4, alpha=0.85, width=0.7)
    ax.yaxis.set_major_formatter(FuncFormatter(millions))
    ax.set_xlabel("Building Area (sqft)")
    ax.set_ylabel("Median Sale Price")
    ax.set_title("Building Size (sqft) vs Median Price")
    ax.grid(axis="x", visible=False)

    ax = fig.add_subplot(grid[1, 1])
    floor_values = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10]
    floors = df[df.numfloors.isin(floor_values)].groupby("numfloors").sale_price.median()
    x = np.arange(len(floors))
    ax.plot(x, floors.to_numpy(), color="#A78BFA", linewidth=2.8, marker="o", markersize=8)
    ax.fill_between(x, floors.to_numpy(), color="#A78BFA", alpha=0.12)
    ax.set_xticks(x, [f"{f:g}" for f in floors.index])
    ax.yaxis.set_major_formatter(FuncFormatter(millions))
    ax.set_xlabel("Floors")
    ax.set_ylabel("Median Sale Price")
    ax.set_title("Number of Floors vs Median Price")
    peak = int(np.argmax(floors.to_numpy()))
    ax.annotate("Sweet spot:\n3-4 floor townhouses", xy=(peak, floors.iloc[peak]),
                xytext=(peak + 1.6, floors.iloc[peak] * 0.93), color="#A78BFA", fontweight="bold",
                arrowprops=dict(arrowstyle="->", color="#A78BFA"))
    save(fig, "chart-price-factors.png")


def building_classes(df):
    fig = plt.figure(figsize=(20.5, 13.6))
    grid = fig.add_gridspec(2, 2, height_ratios=[1.25, 1], hspace=0.24, wspace=0.26)

    ax = fig.add_subplot(grid[0, :])
    cls = df.groupby("bldgclass").sale_price.agg(["size", "median", "mean"])
    cls = cls.sort_values("size", ascending=False).head(10)[::-1]
    y = np.arange(len(cls))
    ax.barh(y + 0.19, cls["median"], 0.36, color="#3B82F6", alpha=0.9, label="Median")
    ax.barh(y - 0.19, cls["mean"], 0.36, color="#F59E0B", alpha=0.75, label="Mean")
    ax.set_yticks(y, [CLASS_LABELS.get(c, c) for c in cls.index])
    ax.xaxis.set_major_formatter(FuncFormatter(millions))
    ax.set_title("Top 10 Building Classes by Sales Volume — Median vs Mean Price")
    ax.grid(axis="y", visible=False)
    ax.legend(loc="lower right")

    land = df.groupby("landuse").sale_price.agg(["size", "median"]).loc[list(LAND_USE)]
    names = [LAND_USE[k] for k in land.index][::-1]
    ax = fig.add_subplot(grid[1, 0])
    ax.barh(names, land["size"][::-1], color=LAND_COLORS[::-1], alpha=0.85, height=0.6)
    for i, v in enumerate(land["size"][::-1]):
        ax.text(v + 200, i, f"{v:,}", va="center", fontweight="bold")
    ax.set_xlabel("Number of Sales")
    ax.set_title("Land Use — Transaction Volume")
    ax.grid(axis="y", visible=False)

    ax = fig.add_subplot(grid[1, 1])
    ax.barh(names, land["median"][::-1], color=LAND_COLORS[::-1], alpha=0.85, height=0.6)
    ax.xaxis.set_major_formatter(FuncFormatter(millions))
    ax.set_xlabel("Median Price")
    ax.set_title("Land Use — Median Sale Price")
    ax.grid(axis="y", visible=False)
    save(fig, "chart-building-classes.png")


def zip_codes(df):
    # A zip code's borough comes from the sale record (borough_x): zip_code
    # is a sale-record field, and it agrees with borough_x on 99.9% of rows.
    by_zip = df.groupby("zip_code").agg(
        median=("sale_price", "median"), count=("sale_price", "size"),
        borough=("borough_x", lambda s: BOROUGH_X[s.mode().iloc[0]]),
    )
    top = by_zip.sort_values("median", ascending=False).head(10)[::-1]

    fig, ax = plt.subplots(figsize=(18.4, 7.7))
    ax.barh([f"{int(z)}" for z in top.index], top["median"],
            color=[BOROUGHS[b][1] for b in top["borough"]], alpha=0.85, height=0.6)
    for i, (med, n) in enumerate(zip(top["median"], top["count"])):
        ax.text(med + 30000, i, f"\\${med / 1e6:.1f}M ({n} sales)", va="center", fontweight="bold")
    ax.xaxis.set_major_formatter(FuncFormatter(millions))
    ax.set_xlim(0, top["median"].max() * 1.13)
    ax.set_xlabel("Median Sale Price")
    ax.set_title("Top 10 Most Expensive Zip Codes by Median Sale Price")
    ax.grid(axis="y", visible=False)
    present = [b for b in BOROUGHS if b in set(top["borough"])]
    ax.legend(handles=[Patch(color=BOROUGHS[b][1], alpha=0.85, label=BOROUGHS[b][0]) for b in present],
              loc="lower right")
    save(fig, "chart-zip-codes.png")


def correlations(df):
    cols = ["sale_price", "bldgarea", "lotarea", "unitsres", "unitstotal", "numfloors", "building_age", "comarea"]
    corr = df[cols].corr()

    fig, (left, right) = plt.subplots(1, 2, figsize=(20.5, 7.7), gridspec_kw=dict(wspace=0.2))
    image = left.imshow(corr, cmap="BrBG", vmin=-1, vmax=1)
    left.set_xticks(range(len(cols)), cols, rotation=45, ha="right")
    left.set_yticks(range(len(cols)), cols)
    for i in range(len(cols)):
        for j in range(len(cols)):
            value = corr.iloc[i, j]
            left.text(j, i, f"{value:.2f}", ha="center", va="center", fontsize=9,
                      color="#0B0E14" if abs(value) < 0.45 else "white")
    left.set_title("Feature Correlation Matrix")
    left.grid(False)
    fig.colorbar(image, ax=left, fraction=0.046, pad=0.04)

    with_price = corr["sale_price"].drop("sale_price").sort_values()
    colors = ["#10B981" if v >= 0 else "#EF4444" for v in with_price]
    right.barh(with_price.index, with_price, color=colors, alpha=0.85, height=0.6)
    for i, v in enumerate(with_price):
        right.text(v + (0.004 if v >= 0 else -0.004), i, f"{v:+.3f}", va="center",
                   ha="left" if v >= 0 else "right", fontweight="bold")
    right.axvline(0, color=MUTED, linewidth=0.8)
    right.set_xlim(with_price.min() - 0.04, with_price.max() + 0.04)
    right.set_xlabel("Pearson r")
    right.set_title("Correlation with Sale Price")
    right.grid(axis="y", visible=False)
    save(fig, "chart-correlations.png")


def main():
    df = pd.read_csv(CSV)
    print(f"{len(df):,} rows from {CSV.relative_to(ROOT)}")
    borough_overview(df)
    price_distribution(df)
    price_factors(df)
    building_classes(df)
    zip_codes(df)
    correlations(df)


if __name__ == "__main__":
    main()
