/**
 * Ghost Gallery reads YoucogGhosts (YGHOST) on Base: totalSupply, tokenURI(i), ownerOf(i).
 * Read-only, cached 10 min in memory; falls back to the bundled snapshot if the RPC fails.
 */
import { createPublicClient, http, parseAbi, type Address } from "viem";
import { base } from "viem/chains";
import { GHOSTS_CONTRACT } from "@/constants/ghosts";
import snapshot from "@/constants/gallery-snapshot.json";
import { parseGalleryTokenUri, shortAddress, type GalleryData, type GalleryToken } from "./gallery-core";

const abi = parseAbi([
  "function totalSupply() view returns (uint256)",
  "function MAX_SUPPLY() view returns (uint256)",
  "function tokenURI(uint256) view returns (string)",
  "function ownerOf(uint256) view returns (address)",
]);

const CACHE_MS = 10 * 60 * 1000;
/** Newest tokens only, so the response stays light as the collection grows. */
const MAX_TOKENS = 100;

let cache: { at: number; data: GalleryData } | null = null;

export function clearGalleryCache() {
  cache = null;
}

export function gallerySnapshot(): GalleryData {
  const s = snapshot as unknown as { contract: string; minted: number; max: number; snapshotAt: string; tokens: GalleryToken[] };
  return { source: "snapshot", contract: s.contract, minted: s.minted, max: s.max, at: s.snapshotAt, tokens: s.tokens };
}

async function readLive(): Promise<GalleryData> {
  const rpc = process.env.BASE_RPC_URL?.trim() || "https://mainnet.base.org";
  const client = createPublicClient({ chain: base, transport: http(rpc) });
  const address = GHOSTS_CONTRACT as Address;
  const [ts, mx] = await Promise.all([
    client.readContract({ address, abi, functionName: "totalSupply" }),
    client.readContract({ address, abi, functionName: "MAX_SUPPLY" }),
  ]);
  const minted = Number(ts);
  const max = Number(mx);
  if (!Number.isInteger(minted) || minted < 0 || !Number.isInteger(max) || max <= 0 || minted > max) throw new Error("Unexpected supply values");
  const first = Math.max(1, minted - MAX_TOKENS + 1);
  const ids: number[] = [];
  for (let i = first; i <= minted; i++) ids.push(i);
  const calls = ids.flatMap((id) => [
    { address, abi, functionName: "tokenURI" as const, args: [BigInt(id)] as const },
    { address, abi, functionName: "ownerOf" as const, args: [BigInt(id)] as const },
  ]);
  const res = calls.length ? await client.multicall({ contracts: calls, allowFailure: true }) : [];
  const tokens: GalleryToken[] = [];
  ids.forEach((id, i) => {
    const uri = res[i * 2];
    const owner = res[i * 2 + 1];
    if (uri.status !== "success") return;
    try {
      const p = parseGalleryTokenUri(uri.result as string);
      tokens.push({ id, name: p.name, owner: owner.status === "success" ? shortAddress(owner.result as string) : "unknown", traits: p.traits, image: p.image });
    } catch {
      /* skip a token whose metadata does not parse */
    }
  });
  if (minted > 0 && tokens.length === 0) throw new Error("No tokens could be read");
  return { source: "live", contract: GHOSTS_CONTRACT, minted, max, at: new Date().toISOString(), tokens };
}

export async function readGallery(): Promise<GalleryData> {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_MS) return cache.data;
  let data: GalleryData;
  try {
    data = await readLive();
  } catch {
    // Keep serving the last good live read if there is one; otherwise the bundled snapshot.
    if (cache) return cache.data;
    return gallerySnapshot();
  }
  cache = { at: now, data };
  return data;
}
