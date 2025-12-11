const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

export const formatEnUsTime = (date: Date) => timeFormatter.format(date);

export const getWeekdayLabel = (date: Date) =>
  date.toLocaleDateString("en-US", { weekday: "long" });

export const coerceDateTime = (date: Date, time: Date) => {
  const result = new Date(date);
  result.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return result;
};
