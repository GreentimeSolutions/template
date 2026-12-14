import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FARCASTER_BAD_TOKEN_REASON, FARCASTER_ONLY_REASON, authorizeFidClaim, hasVerifiedFid, type VerifyJwt } from "./faucet-auth";

const DOMAIN = "youcognito.com";
const neverCalled: VerifyJwt = async () => {
  throw new Error("verifyJwt must not run without a token");
};

test("a claim with no Authorization header is refused (no FID, no payout)", async () => {
  for (const authorization of [undefined, null, "", "Bearer ", "Bearer    ", "Basic abc", "bearer lowercase"]) {
    const res = await authorizeFidClaim({ authorization, domain: DOMAIN, verifyJwt: neverCalled });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 401);
      assert.equal(res.reason, FARCASTER_ONLY_REASON);
    }
  }
});

test("a token that fails verification is refused", async () => {
  const verifyJwt: VerifyJwt = async () => {
    throw new Error("bad signature");
  };
  const res = await authorizeFidClaim({ authorization: "Bearer forged.jwt.value", domain: DOMAIN, verifyJwt });
  assert.deepEqual(res, { ok: false, status: 401, reason: FARCASTER_BAD_TOKEN_REASON });
});

test("a verified token with a junk subject is refused", async () => {
  for (const sub of ["", "abc", "0", "-5", "1.5", "NaN"]) {
    const res = await authorizeFidClaim({ authorization: "Bearer t", domain: DOMAIN, verifyJwt: async () => ({ sub }) });
    assert.equal(res.ok, false, `sub=${sub}`);
  }
});

test("a valid FID passes, and the domain is handed to the verifier (mocked verifyJwt)", async () => {
  let seen: { token: string; domain: string } | null = null;
  const verifyJwt: VerifyJwt = async (input) => {
    seen = input;
    return { sub: "209707" };
  };
  const res = await authorizeFidClaim({ authorization: "Bearer good.jwt", domain: DOMAIN, verifyJwt });
  assert.deepEqual(res, { ok: true, fid: 209707 });
  assert.deepEqual(seen, { token: "good.jwt", domain: DOMAIN });
});

test("hasVerifiedFid only accepts a positive safe integer", () => {
  for (const bad of [undefined, null, 0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "123", 2 ** 60]) {
    assert.equal(hasVerifiedFid(bad), false, String(bad));
  }
  assert.equal(hasVerifiedFid(209707), true);
});

test("claimFromFaucet refuses a web (no-FID) claim first, before any quote, balance read or send", () => {
  const src = readFileSync(new URL("./faucet.server.ts", import.meta.url), "utf8");
  const body = src.slice(src.indexOf("export async function claimFromFaucet"));
  const guard = body.indexOf("if (!hasVerifiedFid(input.fid)) return refuse(FARCASTER_ONLY_REASON);");
  assert.ok(guard > 0, "FID guard present");
  for (const later of ["quoteFaucetClaim()", "clients()", "getSql()", "sendYoucog("]) {
    assert.ok(body.indexOf(later) > guard, `${later} must come after the guard`);
  }
});

test("the old website claim endpoint never reaches the faucet", () => {
  const src = readFileSync(new URL("./youcog.functions.ts", import.meta.url), "utf8");
  const claim = src.slice(src.indexOf("export const claimFaucet"));
  assert.ok(claim.includes("FARCASTER_ONLY_REASON"));
  assert.ok(!claim.includes("claimFromFaucet") && !claim.includes("faucet.server"));
});
