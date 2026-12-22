interface ScheduleProps {
  items: { time: string; title: string; detail?: React.ReactNode; action?: React.ReactNode }[];
}

const Schedule = ({ items }: ScheduleProps) => (
  <ol className="divide-y border-y">
    {items.map(({ time, title, detail, action }) => (
      <li key={title} className="grid gap-x-6 gap-y-2 py-5 sm:grid-cols-[7rem_1fr_auto]">
        <p className="text-sm font-medium leading-6 text-ochre-dark">{time}</p>
        <div>
          <h3 className="font-medium leading-6">{title}</h3>
          {detail && <p className="text-sm leading-6 text-muted-foreground">{detail}</p>}
        </div>
        {action}
      </li>
    ))}
  </ol>
);

export default Schedule;
