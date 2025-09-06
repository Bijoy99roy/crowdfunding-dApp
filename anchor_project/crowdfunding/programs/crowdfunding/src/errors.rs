use anchor_lang::prelude::*;

#[error_code]
pub enum CampaignError {
    #[msg("Insufficient funds")]
    InsufficientFunds,
    #[msg("Invalid title length")]
    InvalidTitleLength,
    #[msg("Invalid description length")]
    InvalidDescriptionLength,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Campaign has ended, cannot contribute.")]
    CampaignEnded,
    #[msg("Campaign is live")]
    CampaignIsLive,
    #[msg("Overflow occurred.")]
    Overflow,
    #[msg("Funds already withdrawn")]
    AlreadyWithdrawn,
}
