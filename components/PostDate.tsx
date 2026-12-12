// UTC on both sides, so "2013-01-12" is the 12th wherever the site is built.
const longDate = new Intl.DateTimeFormat("es-CR", {
  dateStyle: "long",
  timeZone: "UTC",
})

/** "2013-01-12" → "12 de enero de 2013". */
export const formatDate = (date: string) =>
  longDate.format(new Date(`${date}T00:00:00Z`))

// A post's published date: readable text, ISO in `dateTime` for microformats.
export default function PostDate({ date }: { date: string }) {
  return (
    <time className="dt-published" dateTime={date}>
      {formatDate(date)}
    </time>
  )
}
