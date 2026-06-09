// test-engine.js  (local sanity check, not part of the app)
import fs from "node:fs";
import { scoreOrder, _internals } from "./src/fraud-engine.js";
import { normalizeOrder, isCOD } from "./src/shopify.js";

const rules = JSON.parse(fs.readFileSync("./config/rules.json", "utf8"));

const samples = {
  "Obvious fake": {
    name: "#FAKE",
    email: "asdf@mailinator.com",
    phone: "0000000000",
    shipping_address: { first_name: "asdf", last_name: "asdf", address1: "asdf", city: "" },
    line_items: [{ quantity: 1 }],
    payment_gateway_names: ["Cash on Delivery (COD)"],
    financial_status: "pending",
  },
  "Genuine COD": {
    name: "#GOOD",
    email: "ayesha.khan@gmail.com",
    phone: "+92 301 2345678",
    shipping_address: { first_name: "Ayesha", last_name: "Khan", address1: "House 12, Street 4, Gulberg", city: "Lahore" },
    line_items: [{ quantity: 2 }],
    payment_gateway_names: ["Cash on Delivery (COD)"],
    financial_status: "pending",
  },
  "Bulk + no phone": {
    name: "#BULK",
    email: "",
    phone: "",
    shipping_address: { first_name: "Test", last_name: "User", address1: "Street 1", city: "Karachi" },
    line_items: [{ quantity: 20 }],
    payment_gateway_names: ["Cash on Delivery (COD)"],
    financial_status: "pending",
  },
  "Prepaid (should skip)": {
    name: "#PAID",
    email: "real@gmail.com",
    phone: "+92 333 1112223",
    shipping_address: { first_name: "Bilal", last_name: "Ahmed", address1: "Flat 9, DHA", city: "Islamabad" },
    line_items: [{ quantity: 1 }],
    payment_gateway_names: ["shopify_payments"],
    financial_status: "paid",
  },
};

console.log("internals check:");
console.log("  repeated 0000000000 =>", _internals.isRepeatedDigits("0000000000"));
console.log("  sequential 1234567890 =>", _internals.isSequential("1234567890"));
console.log("  gibberish 'asdf asdf' =>", _internals.looksGibberish("asdf asdf"));
console.log("  gibberish 'Ayesha Khan' =>", _internals.looksGibberish("Ayesha Khan"));
console.log("");

for (const [label, raw] of Object.entries(samples)) {
  const order = normalizeOrder(raw);
  const cod = isCOD(order, rules);
  if (rules.onlyCheckCOD && !cod) {
    console.log(`${label}: SKIPPED (prepaid)`);
    continue;
  }
  const r = scoreOrder(order, rules, { phoneCount: 1, addrCount: 1 });
  console.log(`${label}: score=${r.score} level=${r.level}`);
  r.reasons.forEach((x) => console.log("    " + x));
}
