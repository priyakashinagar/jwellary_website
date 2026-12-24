import { CheckIcon } from "@/components/common";
import { ORDER_FLOW, ORDER_STATUS } from "@/utils/constants";
import { formatDateTime } from "@/utils/format";

/**
 * Tracking timeline. Shows the normal journey (pending → delivered) with timestamps from
 * statusHistory; cancelled / return statuses are appended as they happen.
 */
export function OrderTimeline({ status, history = [] }) {
  const when = s => history.filter(h => h.status === s).at(-1);
  const offFlow = history.filter(h => !ORDER_FLOW.includes(h.status));
  const reached = ORDER_FLOW.indexOf(status);
  const stopped = !ORDER_FLOW.includes(status); // cancelled / returned …
  const lastInFlow = Math.max(...history.map(h => ORDER_FLOW.indexOf(h.status)), reached, 0);

  const steps = stopped
    ? ORDER_FLOW.slice(0, lastInFlow + 1).map(s => ({ s, done: true, h: when(s) })).concat(offFlow.map(h => ({ s: h.status, done: true, h, alert: true })))
    : ORDER_FLOW.map((s, i) => ({ s, done: i <= reached, current: i === reached, h: when(s) }));

  return (
    <ol className="timeline">
      {steps.map(({ s, done, current, h, alert }, i) => (
        <li key={`${s}-${i}`} className={`${done ? "is-done" : ""}${current ? " is-current" : ""}${alert ? " is-alert" : ""}`}>
          <span className="timeline__dot">{done && <CheckIcon size={12} />}</span>
          <div>
            <b>{ORDER_STATUS[s]?.label || s}</b>
            {h?.at && <time dateTime={h.at}>{formatDateTime(h.at)}</time>}
            {h?.note && <small>{h.note}</small>}
          </div>
        </li>
      ))}
    </ol>
  );
}
