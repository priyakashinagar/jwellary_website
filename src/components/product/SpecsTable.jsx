import { titleCase, weightLabel } from "@/utils/format";

/** Specifications built from whichever fields this product actually has. */
export function SpecsTable({ product: p }) {
  const rows = [
    ["SKU", p.sku],
    ["Category", [p.category?.name, p.subcategory?.name].filter(Boolean).join(" › ")],
    ["Material", titleCase(p.material)],
    ["Metal Purity", p.purity],
    ["Metal Colour", p.metalColour],
    [weightLabel(p.material), p.metalWeight ? `${p.metalWeight} g` : null],
    ["Diamond Weight", p.diamond?.weight],
    ["No. of Diamonds", p.diamond?.count],
    ["Diamond Clarity", p.diamond?.clarity],
    ["Diamond Colour", p.diamond?.colour],
    ["Diamond Cut", p.diamond?.cut],
    ...(p.stones || []).map(s => [
      s.name,
      [s.count && `${s.count} ${s.count === 1 ? "stone" : "stones"}`, s.weight, s.details].filter(Boolean).join(" · ") || "—"
    ]),
    ["Available Sizes", p.sizes?.length ? p.sizes.join(", ") : null]
  ].filter(([, v]) => v !== undefined && v !== null && v !== "");

  return (
    <table className="specs">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row">{k}</th>
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
