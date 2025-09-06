import type { Crowdfunding } from "@/api/types/crowdfunding";
import * as anchor from "@coral-xyz/anchor";
export async function fetchAllCampaigns(program: anchor.Program<Crowdfunding>) {
  const campaigns = await program.account.campaign.all();

  return campaigns;
}

export async function fetchUserCampaigns(
  program: anchor.Program<Crowdfunding>,
  userPubkey?: anchor.web3.PublicKey
) {
  const campaigns = await program.account.campaign.all([
    {
      memcmp: {
        offset: 8, // skip discriminator
        bytes: userPubkey!.toBase58(), // filter on owner field
      },
    },
  ]);

  return campaigns;
}
