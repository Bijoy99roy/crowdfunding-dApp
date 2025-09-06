use anchor_lang::prelude::*;

#[event]
pub struct InitializeCampaignEvent {
    pub owner: Pubkey,
    pub goal: u64,
    pub title: String,
    pub description: String,
}

#[event]
pub struct ContributeCampaignEvent {
    pub contributor: Pubkey,
    pub amount: u64,
}

#[event]
pub struct WithdrawFundsEvent {
    pub owner: Pubkey,
    pub amount: u64,
}
