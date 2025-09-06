use anchor_lang::prelude::*;

use crate::{states::Campaign, CampaignError, WithdrawFundsEvent};

#[derive(Accounts)]
#[instruction(_nonce: u64)]
pub struct WithdrawFunds<'info> {
    #[account(mut)]
    owner: Signer<'info>,
    #[account(
        mut,
        seeds = [b"campaign", campaign_pda_vault.owner.as_ref(), &_nonce.to_le_bytes()[..]],
        bump=campaign_pda_vault.bump,
        has_one = owner
    )]
    campaign_pda_vault: Account<'info, Campaign>,

    pub system_program: Program<'info, System>,
}

pub fn _withdraw_funds(ctx: Context<WithdrawFunds>) -> Result<()> {
    let campaign_pda_vault = &mut ctx.accounts.campaign_pda_vault;
    let campaign_pda_vault_account_info = campaign_pda_vault.to_account_info();
    let owner = &ctx.accounts.owner;
    require!(
        Clock::get()?.unix_timestamp >= campaign_pda_vault.deadline,
        CampaignError::CampaignIsLive
    );

    require!(
        campaign_pda_vault.total_raised > 0,
        CampaignError::InsufficientFunds
    );

    let balance = **campaign_pda_vault_account_info.lamports.borrow();

    let amount = balance
        .saturating_sub(Rent::get()?.minimum_balance(campaign_pda_vault_account_info.data_len()));
    **campaign_pda_vault
        .to_account_info()
        .try_borrow_mut_lamports()? -= amount;
    **owner.to_account_info().try_borrow_mut_lamports()? += amount;
    campaign_pda_vault.withdrawn = true;

    emit!(WithdrawFundsEvent {
        owner: owner.key(),
        amount: amount
    });

    Ok(())
}
