export function formatTimestampWithYear(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTimeWithYear(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function groupByYear<T extends { inserted_at: string }>(items: T[]) {
  const groups = new Map<string, T[]>();

  items.forEach((item) => {
    const year = new Date(item.inserted_at).getFullYear().toString();
    if (!groups.has(year)) {
      groups.set(year, []);
    }
    groups.get(year)!.push(item);
  });

  const sortedYears = Array.from(groups.keys()).sort((a, b) => Number(b) - Number(a));
  return sortedYears.map((year) => ({
    year,
    items: groups.get(year)!,
  }));
}
