import * as anchor from "@coral-xyz/anchor";
export interface Campaigns {
  account: CampaignAccount;
  publicKey: anchor.web3.PublicKey;
}

export type CampaignAccount = {
  owner: anchor.web3.PublicKey;
  goal: anchor.BN;
  totalRaised: anchor.BN;
  deadline: anchor.BN;
  bump: number;
  withdrawn: boolean;
  title: string;
  description: string;
  donors: anchor.BN;
  nonce: anchor.BN;
};

export type CampaignTransformed = {
  title: string;
  description: string;
  goal: number;
  totalRaised: number;
  deadline: Date;
  withdrawn: boolean;
  owner: string;
  donors: number;
  nonce: anchor.BN;
};
