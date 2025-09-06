import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Crowdfunding } from "../target/types/crowdfunding";
import { assert } from "chai";

describe("crowdfunding", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.crowdfunding as Program<Crowdfunding>;

  const provider = anchor.getProvider();

  const campaignOwner = anchor.web3.Keypair.generate();
  const user = anchor.web3.Keypair.generate();
  const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));
  async function warpToFuture(deadline: anchor.BN, maxAttempts: number = 10) {
    let attempts = 0;

    while (attempts < maxAttempts) {
      const slot = await provider.connection.getSlot("confirmed");
      const blockTime = await provider.connection.getBlockTime(slot);

      if (blockTime !== null && blockTime > deadline.toNumber() + 1) {
        break;
      }

      // Send a dummy no-op transfer to force slot advancement
      const dummyTx = new anchor.web3.Transaction().add(
        anchor.web3.SystemProgram.transfer({
          fromPubkey: campaignOwner.publicKey,
          toPubkey: campaignOwner.publicKey,
          lamports: 0,
        })
      );
      await provider.sendAndConfirm(dummyTx, [campaignOwner], {
        commitment: "confirmed",
      });

      await sleep(200);

      attempts++;
    }
  }

  async function getPda(seed) {
    const [pda, bump] = anchor.web3.PublicKey.findProgramAddressSync(
      seed,
      program.programId
    );

    return { pda, bump };
  }

  async function prepareCampaign(
    nonce: anchor.BN,
    publicKey: anchor.web3.PublicKey
  ) {
    const campaignPdaVaultSeed = [
      Buffer.from("campaign"),
      publicKey.toBuffer(),
      nonce.toArrayLike(Buffer, "le", 8),
    ];
    const { pda: campaignPdaVault } = await getPda(campaignPdaVaultSeed);

    return campaignPdaVault;
  }

  async function getAirdrop(
    publicKey: anchor.web3.PublicKey,
    amount: number = 100 * anchor.web3.LAMPORTS_PER_SOL
  ) {
    const airdropTx = await provider.connection.requestAirdrop(
      publicKey,
      amount
    );

    await provider.connection.confirmTransaction(airdropTx);
  }

  before(async () => {
    await getAirdrop(campaignOwner.publicKey);
    await getAirdrop(user.publicKey);
  });
  it("Initialize campaign", async () => {
    const nonce = new anchor.BN(1);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const currentSlot = await program.provider.connection.getSlot();
    const currentBlockTime = await program.provider.connection.getBlockTime(
      currentSlot
    );
    if (currentBlockTime === null) {
      throw new Error("Unable to fetch current block time");
    }
    const now = currentBlockTime; // current on-chain timestamp (seconds)
    const deadlineDelay = 5; // 5 seconds into the future
    const deadlineTimestamp = now + deadlineDelay;
    const deadline = new anchor.BN(deadlineTimestamp);
    const title: string = "Fundraiser for MMORPG Game";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game";
    const txSig = await program.methods
      .initializeCampaign(nonce, goal, deadline, title, description)
      .accounts({
        owner: campaignOwner.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([campaignOwner])
      .rpc({ commitment: "confirmed" });

    const account = await program.account.campaign.fetch(campaignPdaVault);
    assert.equal(account.goal.toString(), goal.toString());
    assert.equal(account.deadline.toString(), deadline.toString());
    assert.equal(account.description, description);
    assert.equal(account.title, title);

    const tx = await provider.connection.getParsedTransaction(
      txSig,
      "confirmed"
    );
    const eventParser = new anchor.EventParser(
      program.programId,
      new anchor.BorshCoder(program.idl)
    );
    const events = eventParser.parseLogs(tx.meta.logMessages);

    let logEmitted = false;
    for (let event of events) {
      if (event.name === "initializeCampaignEvent") {
        logEmitted = true;
        assert.equal(
          event.data.owner.toString(),
          campaignOwner.publicKey.toString(),
          "Owner key should match campaign owner's key"
        );
        assert.equal(
          event.data.goal.toString(),
          goal.toString(),
          `The event goal should be ${goal.toString()}`
        );
        assert.equal(
          event.data.title,
          title,
          `The event title should match provided title`
        );
        assert.equal(
          event.data.description,
          description,
          `The event description should match provided description`
        );
      }
    }
    assert.isTrue(
      logEmitted,
      "InitializeCampaignEvent should have been emitted"
    );
  });

  it("Initialize campaign(Invalid input amount)", async () => {
    const nonce = new anchor.BN(2);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(0 * anchor.web3.LAMPORTS_PER_SOL);
    const deadline = new anchor.BN(1 * 24 * 60 * 60); // 1 day in seconds
    const title: string = "Fundraiser for MMORPG Game";
    const describe: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game";
    try {
      const tx = await program.methods
        .initializeCampaign(nonce, goal, deadline, title, describe)
        .accounts({
          owner: campaignOwner.publicKey,
          campaignPdaVault: campaignPdaVault,
        })
        .signers([campaignOwner])
        .rpc({ commitment: "confirmed" });
    } catch (err) {
      const anchorError = err as anchor.AnchorError;

      assert.equal(anchorError.error.errorCode.code, "InvalidAmount");
      assert.equal(anchorError.error.errorMessage, "Invalid amount");
    }
  });
  it("Initialize campaign borderline title length", async () => {
    const nonce = new anchor.BN(3);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    const deadlineDate = new Date(now.getTime() + oneDay);
    const deadlineTimestamp = Math.floor(deadlineDate.getTime() / 1000);
    const deadline = new anchor.BN(deadlineTimestamp);
    const title: string =
      "Fundraiser for MMORPG Game and rest of this sentense is for test";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game";
    const txSig = await program.methods
      .initializeCampaign(nonce, goal, deadline, title, description)
      .accounts({
        owner: campaignOwner.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([campaignOwner])
      .rpc({ commitment: "confirmed" });

    const account = await program.account.campaign.fetch(campaignPdaVault);
    assert.equal(account.goal.toString(), goal.toString());
    assert.equal(account.deadline.toString(), deadline.toString());
    assert.equal(account.description, description);
    assert.equal(account.title, title);

    const tx = await provider.connection.getParsedTransaction(
      txSig,
      "confirmed"
    );
    const eventParser = new anchor.EventParser(
      program.programId,
      new anchor.BorshCoder(program.idl)
    );
    const events = eventParser.parseLogs(tx.meta.logMessages);

    let logEmitted = false;
    for (let event of events) {
      if (event.name === "initializeCampaignEvent") {
        logEmitted = true;
        assert.equal(
          event.data.owner.toString(),
          campaignOwner.publicKey.toString(),
          "Owner key should match campaign owner's key"
        );
        assert.equal(
          event.data.goal.toString(),
          goal.toString(),
          `The event goal should be ${goal.toString()}`
        );
        assert.equal(
          event.data.title,
          title,
          `The event title should match provided title`
        );
        assert.equal(
          event.data.description,
          description,
          `The event description should match provided description`
        );
      }
    }
    assert.isTrue(
      logEmitted,
      "InitializeCampaignEvent should have been emitted"
    );
  });
  it("Initialize campaign, Fails for too long title", async () => {
    const nonce = new anchor.BN(4);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    const deadlineDate = new Date(now.getTime() + oneDay);
    const deadlineTimestamp = Math.floor(deadlineDate.getTime() / 1000);
    const deadline = new anchor.BN(deadlineTimestamp);
    const title: string =
      "Fundraiser for MMORPG Game and rest of this sentense is for testing";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game";
    try {
      const txSig = await program.methods
        .initializeCampaign(nonce, goal, deadline, title, description)
        .accounts({
          owner: campaignOwner.publicKey,
          campaignPdaVault: campaignPdaVault,
        })
        .signers([campaignOwner])
        .rpc({ commitment: "confirmed" });
    } catch (err) {
      const anchorError = err as anchor.AnchorError;

      assert.equal(anchorError.error.errorCode.code, "InvalidTitleLength");
      assert.equal(anchorError.error.errorMessage, "Invalid title length");
    }
  });
  it("Initialize campaign borderline description length", async () => {
    const nonce = new anchor.BN(5);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    const deadlineDate = new Date(now.getTime() + oneDay);
    const deadlineTimestamp = Math.floor(deadlineDate.getTime() / 1000);
    const deadline = new anchor.BN(deadlineTimestamp);
    const title: string =
      "Fundraiser for MMORPG Game and rest of this sentense is for test";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game and rest of this test is for testing purpose any random bullshit going on here doesn't make sense. I don't even who what am i writing, man i hope everything work";
    const txSig = await program.methods
      .initializeCampaign(nonce, goal, deadline, title, description)
      .accounts({
        owner: campaignOwner.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([campaignOwner])
      .rpc({ commitment: "confirmed" });

    const account = await program.account.campaign.fetch(campaignPdaVault);
    assert.equal(account.goal.toString(), goal.toString());
    assert.equal(account.deadline.toString(), deadline.toString());
    assert.equal(account.description, description);
    assert.equal(account.title, title);

    const tx = await provider.connection.getParsedTransaction(
      txSig,
      "confirmed"
    );
    const eventParser = new anchor.EventParser(
      program.programId,
      new anchor.BorshCoder(program.idl)
    );
    const events = eventParser.parseLogs(tx.meta.logMessages);

    let logEmitted = false;
    for (let event of events) {
      if (event.name === "initializeCampaignEvent") {
        logEmitted = true;
        assert.equal(
          event.data.owner.toString(),
          campaignOwner.publicKey.toString(),
          "Owner key should match campaign owner's key"
        );
        assert.equal(
          event.data.goal.toString(),
          goal.toString(),
          `The event goal should be ${goal.toString()}`
        );
        assert.equal(
          event.data.title,
          title,
          `The event title should match provided title`
        );
        assert.equal(
          event.data.description,
          description,
          `The event description should match provided description`
        );
      }
    }
    assert.isTrue(
      logEmitted,
      "InitializeCampaignEvent should have been emitted"
    );
  });
  it("Initialize campaign, Fails for too long description", async () => {
    const nonce = new anchor.BN(4);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    const deadlineDate = new Date(now.getTime() + oneDay);
    const deadlineTimestamp = Math.floor(deadlineDate.getTime() / 1000);
    const deadline = new anchor.BN(deadlineTimestamp);
    const title: string = "Fundraiser for MMORPG Game";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game and rest of this test is for testing purpose any random bullshit going on here doesn't make sense. I don't even who what am i writing, man i hope everything works out for me";
    try {
      const txSig = await program.methods
        .initializeCampaign(nonce, goal, deadline, title, description)
        .accounts({
          owner: campaignOwner.publicKey,
          campaignPdaVault: campaignPdaVault,
        })
        .signers([campaignOwner])
        .rpc({ commitment: "confirmed" });
    } catch (err) {
      const anchorError = err as anchor.AnchorError;

      assert.equal(
        anchorError.error.errorCode.code,
        "InvalidDescriptionLength"
      );
      assert.equal(
        anchorError.error.errorMessage,
        "Invalid description length"
      );
    }
  });

  it("Donate to campaign", async () => {
    const nonce = new anchor.BN(1);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const contributionAmount = new anchor.BN(5 * anchor.web3.LAMPORTS_PER_SOL);
    const txSig = await program.methods
      .contributeCampaign(nonce, contributionAmount)
      .accounts({
        user: user.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([user])
      .rpc({ commitment: "confirmed" });

    const account = await program.account.campaign.fetch(campaignPdaVault);

    assert.equal(account.totalRaised.toString(), contributionAmount.toString());

    const balanceWithRent = await provider.connection.getBalance(
      campaignPdaVault
    );
    const accountInfo = await provider.connection.getAccountInfo(
      campaignPdaVault
    );
    const rentExemptAmount =
      await provider.connection.getMinimumBalanceForRentExemption(
        accountInfo.data.length
      );
    const balance = balanceWithRent - rentExemptAmount;
    assert.equal(balance.toString(), contributionAmount.toString());

    const tx = await provider.connection.getParsedTransaction(
      txSig,
      "confirmed"
    );
    const eventParser = new anchor.EventParser(
      program.programId,
      new anchor.BorshCoder(program.idl)
    );
    const events = eventParser.parseLogs(tx.meta.logMessages);

    let logEmitted = false;
    for (let event of events) {
      if (event.name === "contributeCampaignEvent") {
        logEmitted = true;
        assert.equal(
          event.data.contributor.toString(),
          user.publicKey.toString(),
          "Contributor key should match user's key"
        );
        assert.equal(
          event.data.amount.toString(),
          contributionAmount.toString(),
          `The contribution amount should be ${contributionAmount.toString()}`
        );
      }
    }
    assert.isTrue(
      logEmitted,
      "ContributeCampaignEvent should have been emitted"
    );
  });

  it("Donate to campaign Fails for insufficient funds", async () => {
    const nonce = new anchor.BN(1);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const contributionAmount = new anchor.BN(
      300 * anchor.web3.LAMPORTS_PER_SOL
    );
    try {
      const txSig = await program.methods
        .contributeCampaign(nonce, contributionAmount)
        .accounts({
          user: user.publicKey,
          campaignPdaVault: campaignPdaVault,
        })
        .signers([user])
        .rpc({ commitment: "confirmed" });
    } catch (err) {
      const anchorError = err as anchor.AnchorError;

      assert.equal(anchorError.error.errorCode.code, "InsufficientFunds");
      assert.equal(anchorError.error.errorMessage, "Insufficient funds");
    }
  });

  it("Donate to campaign, Fails for campaign ended", async () => {
    const nonce = new anchor.BN(6);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const currentSlot = await program.provider.connection.getSlot();
    const currentBlockTime = await program.provider.connection.getBlockTime(
      currentSlot
    );
    if (currentBlockTime === null) {
      throw new Error("Unable to fetch current block time");
    }
    const now = currentBlockTime; // current on-chain timestamp (seconds)
    const deadlineDelay = 5; // 5 seconds into the future
    const deadlineTimestamp = now + deadlineDelay;
    const deadline = new anchor.BN(deadlineTimestamp);

    const title: string = "Fundraiser for MMORPG Game";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game";
    const txSig = await program.methods
      .initializeCampaign(nonce, goal, deadline, title, description)
      .accounts({
        owner: campaignOwner.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([campaignOwner])
      .rpc({ commitment: "confirmed" });
    const sleep = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    // Time travel to deadline
    while (true) {
      const slot = await program.provider.connection.getSlot();
      const blockTime = await program.provider.connection.getBlockTime(slot);
      if (blockTime !== null && blockTime > deadline.toNumber() + 1) {
        break;
      }
      await sleep(1000);
    }
    const contributionAmount = new anchor.BN(
      0.2 * anchor.web3.LAMPORTS_PER_SOL
    );
    try {
      const txSig = await program.methods
        .contributeCampaign(nonce, contributionAmount)
        .accounts({
          user: user.publicKey,
          campaignPdaVault: campaignPdaVault,
        })
        .signers([user])
        .rpc({ commitment: "confirmed" });
    } catch (err) {
      const anchorError = err as anchor.AnchorError;
      console.log("Hello");
      assert.equal(anchorError.error.errorCode.code, "CampaignEnded");
      assert.equal(
        anchorError.error.errorMessage,
        "Campaign has ended, cannot contribute."
      );
    }
  });
  it("Withdraw donations", async () => {
    // await new Promise((res) => setTimeout(res, 10000));
    const nonce = new anchor.BN(1);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const totalRaised = new anchor.BN(5 * anchor.web3.LAMPORTS_PER_SOL);

    const account = await program.account.campaign.fetch(campaignPdaVault);
    const deadline = account.deadline;

    // Timetravel to future
    await warpToFuture(deadline, 20);

    const txSig = await program.methods
      .withdrawFunds(nonce)
      .accounts({
        owner: campaignOwner.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([campaignOwner])
      .rpc({ commitment: "confirmed" });
    try {
      const account = await program.account.campaign.fetch(campaignPdaVault);
    } catch (err) {
      assert.isTrue(
        err.message.includes("Account does not exist or has no data"),
        "Campaign account should be deleted after removal"
      );
    }

    const tx = await provider.connection.getParsedTransaction(
      txSig,
      "confirmed"
    );
    const eventParser = new anchor.EventParser(
      program.programId,
      new anchor.BorshCoder(program.idl)
    );
    const events = eventParser.parseLogs(tx.meta.logMessages);

    let logEmitted = false;
    for (let event of events) {
      if (event.name === "withdrawFundsEvent") {
        logEmitted = true;
        assert.equal(
          event.data.owner.toString(),
          campaignOwner.publicKey.toString(),
          "Owner key should match campaign owner's key"
        );
        assert.equal(
          event.data.amount.toString(),
          totalRaised.toString(),
          `The withdrawn amount should be ${totalRaised.toString()}`
        );
      }
    }
    assert.isTrue(logEmitted, "WithdrawFundsEvent should have been emitted");
  });

  it("Withdraw donations, Fails for campaign in still live", async () => {
    const nonce = new anchor.BN(7);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const currentSlot = await program.provider.connection.getSlot();
    const currentBlockTime = await program.provider.connection.getBlockTime(
      currentSlot
    );
    if (currentBlockTime === null) {
      throw new Error("Unable to fetch current block time");
    }
    const now = currentBlockTime; // current on-chain timestamp (seconds)
    const deadlineDelay = 50; // 50 seconds into the future
    const deadlineTimestamp = now + deadlineDelay;
    const deadline = new anchor.BN(deadlineTimestamp);

    const title: string = "Fundraiser for MMORPG Game";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game";
    await program.methods
      .initializeCampaign(nonce, goal, deadline, title, description)
      .accounts({
        owner: campaignOwner.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([campaignOwner])
      .rpc({ commitment: "confirmed" });

    try {
      await program.methods
        .withdrawFunds(nonce)
        .accounts({
          owner: campaignOwner.publicKey,
          campaignPdaVault: campaignPdaVault,
        })
        .signers([campaignOwner])
        .rpc({ commitment: "confirmed" });
    } catch (err) {
      const anchorError = err as anchor.AnchorError;

      assert.equal(anchorError.error.errorCode.code, "CampaignIsLive");
      assert.equal(anchorError.error.errorMessage, "Campaign is live");
    }
  });

  it("Withdraw donations, Fails for insufficient funds", async () => {
    const nonce = new anchor.BN(8);
    const campaignPdaVault = await prepareCampaign(
      nonce,
      campaignOwner.publicKey
    );
    const goal = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);
    const currentSlot = await program.provider.connection.getSlot();
    const currentBlockTime = await program.provider.connection.getBlockTime(
      currentSlot
    );
    if (currentBlockTime === null) {
      throw new Error("Unable to fetch current block time");
    }
    const now = currentBlockTime; // current on-chain timestamp (seconds)
    const deadlineDelay = 1; // 5 seconds into the future
    const deadlineTimestamp = now + deadlineDelay;
    const deadline = new anchor.BN(deadlineTimestamp);

    const title: string = "Fundraiser for MMORPG Game";
    const description: string =
      "Collecting funds for art work and music of the game. Funders will get early access to the game";
    await program.methods
      .initializeCampaign(nonce, goal, deadline, title, description)
      .accounts({
        owner: campaignOwner.publicKey,
        campaignPdaVault: campaignPdaVault,
      })
      .signers([campaignOwner])
      .rpc({ commitment: "confirmed" });
    // Timetravel to future
    await warpToFuture(deadline, 20);
    try {
      await program.methods
        .withdrawFunds(nonce)
        .accounts({
          owner: campaignOwner.publicKey,
          campaignPdaVault: campaignPdaVault,
        })
        .signers([campaignOwner])
        .rpc({ commitment: "confirmed" });
    } catch (err) {
      const anchorError = err as anchor.AnchorError;

      assert.equal(anchorError.error.errorCode.code, "InsufficientFunds");
      assert.equal(anchorError.error.errorMessage, "Insufficient funds");
    }
  });
});
