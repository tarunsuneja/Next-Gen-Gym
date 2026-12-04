import assert from "node:assert/strict";
import test from "node:test";
import { accountName, shortAccountName, accountInitials } from "../src/shared/accountName";
test("account name uses identity metadata without changing authorization", () => {
  assert.equal(accountName({ email: "user@example.com", user_metadata: { full_name: " Tarun Suneja ", name: "Other" } }), "Tarun Suneja");
  assert.equal(accountName({ user_metadata: { full_name: "", name: "Gagandeep" } }), "Gagandeep");
  assert.equal(accountName({ email: "user@example.com", user_metadata: { full_name: 10 } }), "user@example.com");
  assert.equal(accountName(null), "");
  assert.equal(shortAccountName({ user_metadata: { full_name: "Tarun Suneja" } }), "Tarun");
  assert.equal(shortAccountName({ user_metadata: {} }), "");
  assert.equal(accountInitials("tarunsuneja90@yahoo.com"), "T");
  assert.equal(accountInitials("Tarun Suneja"), "TS");
});
