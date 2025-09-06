pub mod errors;
pub mod events;
pub mod instructions;
pub mod states;
use anchor_lang::prelude::*;
pub use errors::*;
pub use events::*;
pub use instructions::*;
declare_id!("EgxYggCpvzU4Tss58pyTzHMg2oP7BP8AiAeY13ZSpnCj");

#[program]
pub mod crowdfunding {
    use super::*;

    pub fn initialize_campaign(
        ctx: Context<InitializeCampaign>,
        nonce: u64,
        goal: u64,
        deadline: i64,
        title: String,
        description: String,
    ) -> Result<()> {
        _initalize_campaign(ctx, nonce, goal, deadline, title, description)
    }

    pub fn contribute_campaign(
        ctx: Context<ContributeCampaign>,
        _nonce: u64,
        amount: u64,
    ) -> Result<()> {
        _contribute_campaign(ctx, amount)
    }

    pub fn withdraw_funds(ctx: Context<WithdrawFunds>, _nonce: u64) -> Result<()> {
        _withdraw_funds(ctx)
    }
}
