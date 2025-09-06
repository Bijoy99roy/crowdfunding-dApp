import MyProjectList from "@/components/MyProjectList";
import Navbar from "@/components/Navbar";
import { useEffect, useMemo, useState } from "react";
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { type Crowdfunding } from "../api/types/crowdfunding";
import { commitmentLevel, connection, crowdfundingprogramInterface } from "@/api/constants";
import { useAnchorWallet } from "@solana/wallet-adapter-react";
import type { CampaignAccount } from "@/types/campaign";
import { fetchUserCampaigns } from "@/anchorUtils/campaigns";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import ConnectWalletNotice from "@/components/ConnectWalletNotice";

export default function MyCampaigns() {
    const [myCampaigns, setMyCampaigns] = useState<anchor.ProgramAccount<CampaignAccount>[]>([])
    const wallet = useAnchorWallet();
    const provider = useMemo(() => {
        if (!wallet) return null;
        return new anchor.AnchorProvider(connection, wallet, {
            preflightCommitment: commitmentLevel,
        });
    }, [wallet]);

    /* create the program interface combining the idl, and provider */
    const program = useMemo(() => {
        if (!provider) return null;
        return new Program(
            crowdfundingprogramInterface,
            provider
        ) as Program<Crowdfunding>;;
    }, [provider]);

    useEffect(() => {
        if (!program) return;
        (async () => {
            const allCampaigns = await fetchUserCampaigns(program, wallet?.publicKey);

            setMyCampaigns(allCampaigns);

        })();
    }, [program])

    const totalRaised = myCampaigns.reduce((sum, campaign) => sum + campaign.account.totalRaised.toNumber(), 0) / LAMPORTS_PER_SOL;
    const totalBackers = myCampaigns.reduce((sum, campaign) => sum + campaign.account.donors.toNumber(), 0);
    if (!wallet) {
        return (
            <section className="w-screen">
                <Navbar />
                <ConnectWalletNotice />
            </section>
        )
    }
    return (
        <div>
            <Navbar />
            <MyProjectList totalRaised={totalRaised} totalBackers={totalBackers} campaigns={myCampaigns} />
        </div>
    )
}