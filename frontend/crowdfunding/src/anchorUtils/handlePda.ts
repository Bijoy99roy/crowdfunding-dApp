import type { Crowdfunding } from "@/api/types/crowdfunding";
import * as anchor from "@coral-xyz/anchor";
export async function getPda(seed: any, program: anchor.Program<Crowdfunding>) {
  const [pda, bump] = anchor.web3.PublicKey.findProgramAddressSync(
    seed,
    program.programId
  );

  return { pda, bump };
}
