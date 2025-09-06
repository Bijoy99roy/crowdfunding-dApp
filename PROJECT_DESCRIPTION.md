# Project Description

**Deployed Frontend URL:** https://program-bijoy99roy-crowdfuning-dapp.onrender.com/

**Solana Program ID:** EgxYggCpvzU4Tss58pyTzHMg2oP7BP8AiAeY13ZSpnCj

## Project Overview

### Description

A decentralized smart contract for launching and managing crowdfunding campaigns.
Contributors can fund campaigns securely, and creators can withdraw only if goals are met.
All contributions and withdrawals are recorded on-chain for transparency and trustless operation.

### Key Features

- **Initalize Campaign:** Takes the campaign info like title, description, goal and deadline as input and created a campaign onchain
- **Contribute Campaign:** This allows anons to donate to the available campaigns. This stays open untill deadline is met(Yes, even if goal is met it stays open)
- **Withdraw Funds:** Withdraw funds from the campaign, can only be done by owner of the campaign. Owner can only withdraw after deadline.

### How to Use the dApp

1. **Connect Wallet:** Connect your Solana wallet
2. **Create Campaign:** Click on the create campaign button and create your own campaign
3. **Browse Campaigns:** Browse all the available campaigns and input the donation amount in SOL then click on `FUND THE PROJECT` to contribute.
4. **My Campaigns:** View all of your campaign and other analytics. Once campaign ended click on withdraw to withdraw all the funds to your wallet.

## Program Architecture

The crowdfunding contract used a single PDA to store data and sol and 3 different instructions:

- Inialize Campaign
- Contribute Campaign
- Withdraw Funds

A user can create campaign
Other peoples can contribute
Owner of the campaigns withdraws the funds after deadline

### PDA Usage

The program uses Program Derived Addresses to create campaign account vaults that can store information about the campaigns along with the SOL donated to campaign

**PDAs Used:**

- **Campaign PDA Vault**: Derived from seeds `["campaign", user_waller_pubkey, NONCE],` - ensures each campaign has a PDA account per User that only they can use

### Program Instructions

**Instructions Implemented:**

- **initialize_campaign:** Creates a new campaign tied to the user who created it
- **contribute_campaign:** Allows users to donate SOL and updates campaign info in PDA
- **withdraw_funds:** Allows campaign owner to withdraw all funds after deadline

### Account Structure

[TODO: Describe your main account structures and their purposes]

```rust
pub const MAX_TITLE_LEN: usize = 64;
pub const MAX_DESC_LEN: usize = 256;

#[account]
#[derive(InitSpace)]
pub struct Campaign {
    pub owner: Pubkey,          // Pubkey of creator of campaign
    pub goal: u64,              // Goal of the campaign that need to raise in lamports
    pub total_raised: u64,      // Stores total raised in lamports
    pub deadline: i64,          // Deadline of the campaign
    pub bump: u8,               // CampaignPDA bump
    pub withdrawn: bool,        // A bool that checks if owner has withdrawn all funds or not
    pub donors: u64,            // Total number of donors of the campaign
    pub nonce: u64,             // A nonce that was used to create the PDA
    #[max_len(MAX_TITLE_LEN)]
    pub title: String,          // Title of the campaign
    #[max_len(MAX_DESC_LEN)]
    pub description: String,    // Description of the campaign
}
```

## Testing

### Test Coverage

Comprehensive test suite covering all instructions with both successful operations and error conditions to ensure program security and reliability.

**Happy Path Tests:**

- **Initialize Campaign:** Successfuly create campaign with correct intial values and emit event
- **Initialize Campaign(borderline title length):** Successfully create campaign with correct inital values given title length is at borderline limit and emit event
- **Initialize Campaign(borderline description length):** Successfully create campaign with correct inital values given description length is at borderline limit and emit event
- **Donate to Campaign:** Successfully donate to the campaign and update the pda values and emit event
- **Withdraw donations:** Successfully withdraw funds from the campaign and emit event

**Unhappy Path Tests:**

- **Initialize Campaign(Fails for too long title):** Fails to create campaign when title is over permitted limit
- **Initialize Campaign(Fails for too long description):** Fails to create campaign when description is over permitted limit
- **Donate to campaign(Fails for insufficient funds):** Fails to donate to campaign for not having enough funds in wallet
- **Donate to campaign(Campaign ended):** Fails to donate to campaign after campaign ended
- **Withdraw donations(Fails for campaign in still live):** Fails to withdraw funds before deadline
- **Withdraw donations(Fails for insufficient funds):** Fails to withdraw funds since not vault has no donation

### Running Tests

```bash
npm install
anchor test
```

### Additional Notes for Evaluators

HI, This was actually my first dapp, The entire process was super fun. So far I had only written contracts never intgrated with with. This was the first.
I struggled a lot on timetravel to move onchain time while testing, In the end found a solution. Everywhere from forums to AIs I was getting suggested to use bankrun, it didn't work gave too many errors so didn't use it. Another solution was to use litesvm, porting my mocha tests to litesvm felt like way too much of a work.

I have one request. Can you please go through my code once? if you have time obviously since you will be reviewing so many repos.
I want a feedback on what I can improve on, It can be code structure or security aspect of the contract. Your feedback would be very valuable to me.
You can create a section below and write the feedback if possible, Thanks.

**NOTE**: The render deployment can take even 2 minute or so to come up. Render sometimes takes a bit more time for cold boot. So, Please be patient.
