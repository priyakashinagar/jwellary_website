import { Link, useSearchParams } from "react-router-dom";
import { BoxIcon, EmptyState, ErrorState, Pagination, SafeImg, Skeleton, StatusBadge } from "@/components/common";
import { useAsync, useSeo } from "@/hooks";
import { orderService } from "@/services";
import { formatDate, inr } from "@/utils/format";

const TABS = [
  ["", "All"],
  ["active", "In progress"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
  ["returns", "Returns"]
];

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const page = Number(params.get("page")) || 1;
  const { data, loading, error, reload } = useAsync(() => orderService.myOrders({ status, page, limit: 10 }), [status, page]);
  useSeo({ title: "My Orders", noindex: true });

  const set = patch => setParams(Object.fromEntries(Object.entries({ status, page, ...patch }).filter(([, v]) => v && v !== 1)));

  return (
    <>
      <h2 className="account__title">My Orders</h2>
      <div className="tabs" role="tablist">
        {TABS.map(([v, l]) => (
          <button key={v} role="tab" aria-selected={status === v} className={status === v ? "is-active" : ""} onClick={() => set({ status: v, page: 1 })}>{l}</button>
        ))}
      </div>

      {error ? <ErrorState error={error} onRetry={reload} /> : loading ? (
        [1, 2, 3].map(i => <Skeleton key={i} h={120} className="mb" />)
      ) : !data?.items?.length ? (
        <EmptyState icon={<BoxIcon size={48} />} title="No orders yet" text="When you place an order, it will appear here." action={<Link to="/shop" className="btn btn--dark">Start Shopping</Link>} />
      ) : (
        <>
          <div className="order-list">
            {data.items.map(o => (
              <Link key={o._id} to={`/account/orders/${o._id}`} className="order-card">
                <div className="order-card__head">
                  <div><b>#{o.orderNumber}</b><small>Placed {formatDate(o.createdAt)}</small></div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="order-card__items">
                  {o.items.slice(0, 4).map((it, i) => <SafeImg key={i} src={it.image} w={120} alt={it.name} />)}
                  {o.items.length > 4 && <span className="order-card__more">+{o.items.length - 4}</span>}
                  <div className="order-card__names">{o.items.map(it => it.name).join(", ")}</div>
                </div>
                <div className="order-card__foot">
                  <span>{o.items.reduce((n, it) => n + it.qty, 0)} item(s) · {o.paymentMethod === "cod" ? "Cash on Delivery" : "Paid online"}</span>
                  <b>{inr(o.total)}</b>
                </div>
              </Link>
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={p => set({ page: p })} />
        </>
      )}
    </>
  );
}
