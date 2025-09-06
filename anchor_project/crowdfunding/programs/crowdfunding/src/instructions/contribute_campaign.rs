use anchor_lang::{
    prelude::*,
    system_program::{self, Transfer},
};

use crate::{states::Campaign, CampaignError, ContributeCampaignEvent};

#[derive(Accounts)]
#[instruction(_nonce: u64)]
pub struct ContributeCampaign<'info> {
    #[account(mut)]
    user: Signer<'info>,
    #[account(
        mut,
        seeds = [b"campaign", campaign_pda_vault.owner.as_ref(), &_nonce.to_le_bytes()[..]],
        bump=campaign_pda_vault.bump,
    )]
    campaign_pda_vault: Account<'info, Campaign>,

    pub system_program: Program<'info, System>,
}

pub fn _contribute_campaign(ctx: Context<ContributeCampaign>, amount: u64) -> Result<()> {
    require!(amount > 0, CampaignError::InvalidAmount);
    let campaign_pda_vault = &mut ctx.accounts.campaign_pda_vault;

    let user_account_info = ctx.accounts.user.to_account_info();
    let system_program_account_info = ctx.accounts.system_program.to_account_info();
    let campaign_pda_vault_account_info = campaign_pda_vault.to_account_info();
    require!(
        user_account_info.lamports() > amount,
        CampaignError::InsufficientFunds
    );

    require!(
        Clock::get()?.unix_timestamp < campaign_pda_vault.deadline,
        CampaignError::CampaignEnded
    );

    let cpi_context = CpiContext::new(
        system_program_account_info,
        Transfer {
            from: user_account_info.clone(),
            to: campaign_pda_vault_account_info,
        },
    );

    system_program::transfer(cpi_context, amount)?;
    campaign_pda_vault.total_raised = campaign_pda_vault
        .total_raised
        .checked_add(amount)
        .ok_or(CampaignError::Overflow)?;

    campaign_pda_vault.donors = campaign_pda_vault
        .donors
        .checked_add(1)
        .ok_or(CampaignError::Overflow)?;
    emit!(ContributeCampaignEvent {
        contributor: user_account_info.key(),
        amount: amount
    });
    Ok(())
}
