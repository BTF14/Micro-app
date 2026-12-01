import { describe, expect, it } from "vitest";
import { parseCountBody } from "./inventory-counts";
const id="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
describe("parseCountBody UUID normalization",()=>{
 it("normalizes product ids to lowercase",()=>expect(parseCountBody({reason:"Conteo físico",lines:[{product_id:id.toUpperCase(),counted_quantity:"1"}]})?.lines[0]?.productId).toBe(id));
 it("rejects UUID duplicates independent of case",()=>expect(parseCountBody({reason:"Conteo físico",lines:[{product_id:id,counted_quantity:"1"},{product_id:id.toUpperCase(),counted_quantity:"2"}]})).toBeNull());
});
