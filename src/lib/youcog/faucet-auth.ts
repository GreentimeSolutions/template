/**
 * Faucet claim authentication. Every faucet payout needs a verified Farcaster user (Quick Auth JWT).
 * Pure helpers with an injectable verifier so they can be unit tested without the network.
 */

/** Shown when a claim arrives without a verified Farcaster sign-in. */
export const FARCASTER_ONLY_REASON = "Claims now need Farcaster. Open Youcognito in Farcaster to claim.";
export const FARCASTER_BAD_TOKEN_REASON = "Your Farcaster sign-in couldn't be verified. Reopen the app and try again.";

/** Universal link for the published Youcognito Mini App (see farcaster.xyz Developers page). */
export const FARCASTER_MINIAPP_URL = "https://farcaster.xyz/miniapps/0aPUO4Xjr73C/youcognito";

export type VerifyJwt = (input: { token: string; domain: string }) => Promise<{ sub: string | number }>;

export type FidAuth =
  | { ok: true; fid: number }
  | { ok: false; status: 401; reason: string };

/** Extracts a Bearer token and verifies it. No token or a bad token means no FID, so no claim. */
export async function authorizeFidClaim(input: {
  authorization: string | null | undefined;
  domain: string;
  verifyJwt: VerifyJwt;
}): Promise<FidAuth> {
  const auth = input.authorization ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return { ok: false, status: 401, reason: FARCASTER_ONLY_REASON };
  try {
    const payload = await input.verifyJwt({ token, domain: input.domain });
    const fid = Number(payload.sub);
    if (!Number.isSafeInteger(fid) || fid <= 0) throw new Error("bad sub");
    return { ok: true, fid };
  } catch {
    return { ok: false, status: 401, reason: FARCASTER_BAD_TOKEN_REASON };
  }
}

/** True only for a positive safe-integer FID (the one thing a payout may be keyed on). */
export function hasVerifiedFid(fid: unknown): fid is number {
  return typeof fid === "number" && Number.isSafeInteger(fid) && fid > 0;
}
