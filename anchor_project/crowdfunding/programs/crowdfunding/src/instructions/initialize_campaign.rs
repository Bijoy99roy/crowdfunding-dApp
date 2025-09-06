use anchor_lang::prelude::*;

use crate::{
    states::{Campaign, MAX_DESC_LEN, MAX_TITLE_LEN},
    CampaignError, InitializeCampaignEvent,
};

#[derive(Accounts)]
#[instruction(_nonce: u64)]
pub struct InitializeCampaign<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        init,
        space= 8 + Campaign::INIT_SPACE,
        seeds = [b"campaign", owner.key().as_ref(), &_nonce.to_le_bytes()[..]],
        bump,
        payer=owner
    )]
    campaign_pda_vault: Account<'info, Campaign>,

    pub system_program: Program<'info, System>,
}

pub fn _initalize_campaign(
    ctx: Context<InitializeCampaign>,
    nonce: u64,
    goal: u64,
    deadline: i64,
    title: String,
    description: String,
) -> Result<()> {
    let owner = &ctx.accounts.owner;
    let campaign_pda_bump = ctx.bumps.campaign_pda_vault;
    require!(goal > 0, CampaignError::InvalidAmount);
    require!(
        title.len() <= MAX_TITLE_LEN,
        CampaignError::InvalidTitleLength
    );
    require!(
        description.len() <= MAX_DESC_LEN,
        CampaignError::InvalidDescriptionLength
    );

    ctx.accounts.campaign_pda_vault.initialization(
        owner.key(),
        goal,
        deadline,
        nonce,
        campaign_pda_bump,
        title.clone(),
        description.clone(),
    )?;

    emit!(InitializeCampaignEvent {
        owner: owner.key(),
        goal: goal,
        title: title,
        description: description
    });
    Ok(())
}
