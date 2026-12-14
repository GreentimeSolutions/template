import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { FAUCET_PICK_MESSAGE, normalizeClaimAmount } from "@/constants/faucet";
import { domainFromRequest } from "@/lib/youcog/miniapp";
import { authorizeFidClaim } from "@/lib/youcog/faucet-auth";

const bodySchema = z.object({
  address: z.string().trim().min(1).max(100),
  amount: z.number().int().refine((n) => normalizeClaimAmount(n) != null),
});

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

export const Route = createFileRoute("/api/fid-claim")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { createClient } = await import("@farcaster/quick-auth");
        const verified = await authorizeFidClaim({
          authorization: request.headers.get("authorization"),
          domain: process.env.FARCASTER_DOMAIN?.trim() || domainFromRequest(request),
          verifyJwt: (input) => createClient().verifyJwt(input),
        });
        if (!verified.ok) return json(verified.status, { ok: false, reason: verified.reason });
        const fid = verified.fid;

        let body: z.infer<typeof bodySchema>;
        try {
          const parsed = bodySchema.safeParse(await request.json());
          if (!parsed.success) return json(400, { ok: false, reason: `${FAUCET_PICK_MESSAGE} and a Base address.` });
          body = parsed.data;
        } catch {
          return json(400, { ok: false, reason: "Bad request." });
        }

        const { claimFromFaucet } = await import("@/lib/youcog/faucet.server");
        const res = await claimFromFaucet({ address: body.address, amount: body.amount, ip: "", fid });
        return json(200, res);
      },
    },
  },
});
