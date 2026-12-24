import { useState } from "react";
import { PinIcon, TruckIcon } from "@/components/common";
import { contentService } from "@/services";
import { formatDate } from "@/utils/format";
import { storage } from "@/utils/storage";

/** Delivery estimate + COD availability for a PIN code (remembers the last one used). */
export function PincodeCheck() {
  const [pin, setPin] = useState(() => storage.get("gahna-pin", ""));
  const [state, setState] = useState({ loading: false, result: null, error: "" });

  const check = async e => {
    e.preventDefault();
    if (!/^[0-9]{6}$/.test(pin)) {
      setState({ loading: false, result: null, error: "Please enter a valid 6-digit PIN code" });
      return;
    }
    setState({ loading: true, result: null, error: "" });
    try {
      const result = await contentService.checkPincode(pin);
      storage.set("gahna-pin", pin);
      setState({ loading: false, result, error: "" });
    } catch (err) {
      setState({ loading: false, result: null, error: err.message });
    }
  };

  const { result } = state;
  return (
    <div className="pincode">
      <form className="pincode__form" onSubmit={check}>
        <PinIcon size={18} />
        <input
          inputMode="numeric"
          maxLength={6}
          placeholder="Enter PIN code"
          aria-label="Delivery PIN code"
          value={pin}
          onChange={e => setPin(e.target.value.replace(/\D/g, ""))}
        />
        <button type="submit" disabled={state.loading}>{state.loading ? "Checking…" : "Check"}</button>
      </form>
      {state.error && <p className="pincode__msg pincode__msg--error">{state.error}</p>}
      {result && (
        <div className="pincode__msg">
          <TruckIcon size={18} />
          <div>
            <b>Delivery by {formatDate(result.estimate.from, { day: "numeric", month: "short" })} – {formatDate(result.estimate.to, { day: "numeric", month: "short" })}</b>
            <small>{result.cod ? "Cash on Delivery available" : "Prepaid orders only for this PIN code"} · Fully insured delivery</small>
          </div>
        </div>
      )}
    </div>
  );
}
