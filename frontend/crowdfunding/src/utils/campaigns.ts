import type { Campaigns } from "@/types/campaign";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

export function transformCampaign(campaign: Campaigns) {
  return {
    title: campaign.account.title,
    description: campaign.account.description,
    deadline: new Date(campaign.account.deadline.toNumber() * 1000),
    goal: campaign.account.goal.toNumber() / LAMPORTS_PER_SOL,
    totalRaised: campaign.account.totalRaised.toNumber() / LAMPORTS_PER_SOL,
    withdrawn: campaign.account.withdrawn,
    owner: campaign.account.owner.toString(),
    donors: campaign.account.donors.toNumber(),
    nonce: campaign.account.nonce,
  };
}
