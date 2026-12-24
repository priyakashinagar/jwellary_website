import { useState } from "react";
import { AddressForm, AddressText } from "@/components/account";
import { EditIcon, EmptyState, ErrorState, Modal, PinIcon, PlusIcon, Skeleton, TrashIcon } from "@/components/common";
import { useUI } from "@/context";
import { useAsync, useSeo } from "@/hooks";
import { addressService } from "@/services";

export default function Addresses() {
  const { toast } = useUI();
  const { data: list, loading, error, reload } = useAsync(() => addressService.list(), [], { initial: [] });
  const [editing, setEditing] = useState(null); // null | "new" | address
  useSeo({ title: "Saved Addresses", noindex: true });

  const save = async data => {
    if (editing === "new") await addressService.create(data);
    else await addressService.update(editing._id, data);
    setEditing(null);
    toast("Address saved", "success");
    reload();
  };

  const remove = async a => {
    if (!window.confirm("Delete this address?")) return;
    try { await addressService.remove(a._id); toast("Address deleted"); reload(); } catch (err) { toast(err.message, "error"); }
  };

  const makeDefault = async a => {
    try { await addressService.setDefault(a._id); reload(); } catch (err) { toast(err.message, "error"); }
  };

  return (
    <>
      <div className="account__head">
        <h2 className="account__title">Saved Addresses</h2>
        <button className="btn btn--outline btn--sm" onClick={() => setEditing("new")}><PlusIcon size={14} /> Add Address</button>
      </div>

      {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <Skeleton h={140} /> : !list.length ? (
        <EmptyState icon={<PinIcon size={44} />} title="No saved addresses" text="Add an address for faster checkout." action={<button className="btn btn--dark" onClick={() => setEditing("new")}>Add Address</button>} />
      ) : (
        <div className="address-grid">
          {list.map(a => (
            <article key={a._id} className={`address-card${a.isDefault ? " is-default" : ""}`}>
              <div className="address-card__tags">
                <span className="tag">{a.type || "home"}</span>
                {a.isDefault && <span className="tag tag--gold">Default</span>}
              </div>
              <AddressText address={a} />
              <div className="address-card__actions">
                <button className="link-btn" onClick={() => setEditing(a)}><EditIcon size={14} /> Edit</button>
                <button className="link-btn" onClick={() => remove(a)}><TrashIcon size={14} /> Delete</button>
                {!a.isDefault && <button className="link-btn" onClick={() => makeDefault(a)}>Set as default</button>}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add Address" : "Edit Address"} wide>
        <AddressForm key={editing?._id || "new"} initial={editing === "new" ? {} : editing} onSubmit={save} onCancel={() => setEditing(null)} />
      </Modal>
    </>
  );
}
