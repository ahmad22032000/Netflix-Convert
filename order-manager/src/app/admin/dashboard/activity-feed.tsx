"use client";

export function ActivityFeed({ logs }: { logs: Array<any> }) {
  if (logs.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Belum ada aktivitas.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-muted">
      {logs.map((l) => (
        <li key={l.id} className="p-3 hover:bg-muted/50 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-muted-foreground">
              {new Date(l.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
            </span>
            <span className="flex-1 text-sm">{l.action}</span>
            <span className="text-xs text-muted-foreground">
              {l.order_id ? l.order_id.slice(0, 8) : "-"}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}