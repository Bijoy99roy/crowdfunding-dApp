use anchor_lang::prelude::*;

pub const MAX_TITLE_LEN: usize = 64;
pub const MAX_DESC_LEN: usize = 256;

#[account]
#[derive(InitSpace)]
pub struct Campaign {
    pub owner: Pubkey,
    pub goal: u64,
    pub total_raised: u64,
    pub deadline: i64,
    pub bump: u8,
    pub withdrawn: bool,
    pub donors: u64,
    pub nonce: u64,
    #[max_len(MAX_TITLE_LEN)]
    pub title: String,
    #[max_len(MAX_DESC_LEN)]
    pub description: String,
}

impl Campaign {
    pub fn initialization(
        &mut self,
        owner: Pubkey,
        goal: u64,
        deadline: i64,
        nonce: u64,
        bump: u8,
        title: String,
        description: String,
    ) -> Result<()> {
        self.owner = owner;
        self.goal = goal;
        self.total_raised = 0;
        self.donors = 0;
        self.deadline = deadline;
        self.nonce = nonce;
        self.bump = bump;
        self.withdrawn = false;
        self.title = title;
        self.description = description;
        Ok(())
    }
}
