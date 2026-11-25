const DISPLAY_TIME_ZONE = "Africa/Blantyre";

function parseDeviceTimestamp(value: string): Date | null {
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const hasTimeZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const date = new Date(hasTimeZone ? normalized : `${normalized}+02:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDeviceTimestamp(
  value: string,
  options: Intl.DateTimeFormatOptions
): string {
  const date = parseDeviceTimestamp(value);
  return date
    ? date.toLocaleString("en-GB", {
        ...options,
        timeZone: DISPLAY_TIME_ZONE,
      })
    : "Invalid timestamp";
}

export function formatTimestampWithYear(timestamp: string) {
  return formatDeviceTimestamp(timestamp, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTimeWithYear(timestamp: string) {
  return formatDeviceTimestamp(timestamp, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatClockTime(timestamp: string) {
  return formatDeviceTimestamp(timestamp, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateWithYear(timestamp: string) {
  return formatDeviceTimestamp(timestamp, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function groupByYear<T extends { timestamp: string }>(items: T[]) {
  const groups = new Map<string, T[]>();

  items.forEach((item) => {
    const date = parseDeviceTimestamp(item.timestamp);
    const year = date
      ? new Intl.DateTimeFormat("en-GB", {
          year: "numeric",
          timeZone: DISPLAY_TIME_ZONE,
        }).format(date)
      : "Invalid timestamp";
    if (!groups.has(year)) {
      groups.set(year, []);
    }
    groups.get(year)!.push(item);
  });

  const sortedYears = Array.from(groups.keys()).sort((a, b) => {
    if (a === "Invalid timestamp") return 1;
    if (b === "Invalid timestamp") return -1;
    return Number(b) - Number(a);
  });
  return sortedYears.map((year) => ({
    year,
    items: groups.get(year)!,
  }));
}
