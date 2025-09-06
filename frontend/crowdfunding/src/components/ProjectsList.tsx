
import CampaignCard from "./CampaignCard";

import type { Campaigns } from "@/types/campaign";
import { transformCampaign } from "@/utils/campaigns";
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { type Crowdfunding } from "@/api/types/crowdfunding";
import { commitmentLevel, connection, crowdfundingprogramInterface } from "@/api/constants";
import { useAnchorWallet } from "@solana/wallet-adapter-react";
import { getPda } from "@/anchorUtils/handlePda";
import { toast } from "sonner"
import { useEffect, useState } from "react";
import Loader from "./Loader";



export default function ProjectsList({ filteredProjects }: { filteredProjects: Campaigns[] }) {
    const [loading, setLoading] = useState(false);

    const [fund, setFund] = useState("");
    const [hasInput, setHasInput] = useState(true);
    const wallet = useAnchorWallet();
    console.log(wallet?.publicKey)
    if (!wallet) return null;
    const provider = new anchor.AnchorProvider(connection, wallet, {
        preflightCommitment: commitmentLevel,
    });

    /* create the program interface combining the idl, and provider */
    const program = new Program(
        crowdfundingprogramInterface,
        provider
    ) as Program<Crowdfunding>;
    useEffect(() => {
        async function some() {
            const n = new anchor.BN(1)
            const campaignPdaVaultSeedDF = [
                Buffer.from("campaign"),
                wallet?.publicKey.toBuffer(),
                n.toArrayLike(Buffer, "le", 8),
            ];
            const { pda: campaignPda } = await getPda(campaignPdaVaultSeedDF, program);
            const accountInfo = await provider.connection.getAccountInfo(campaignPda)
            console.log("Account info:", accountInfo);
        }
        some()
    }, [])

    async function handleDonate(nonce: anchor.BN) {
        if (fund.length > 0) {
            setHasInput(true)
            setLoading(true);

            const campaignPdaVaultSeed = [
                Buffer.from("campaign"),
                wallet?.publicKey.toBuffer(),
                nonce.toArrayLike(Buffer, "le", 8),
            ];
            const { pda: campaignPda } = await getPda(campaignPdaVaultSeed, program);
            const amountFund = new anchor.BN(parseFloat(fund) * anchor.web3.LAMPORTS_PER_SOL);
            try {


                await program.methods.contributeCampaign(nonce, amountFund)
                    .accounts({
                        user: wallet?.publicKey,
                        campaignPdaVault: campaignPda,

                    })
                    .rpc()

                toast.success("Funded successfully!");
            } catch (err: any) {
                console.error(err);

                toast.error((err.message ?? "Transaction failed"));
            } finally {
                setLoading(false);
            }

        } else {
            setHasInput(false)

        }

    }

    return (
        <section className="py-4">
            <div className="w-screen mx-auto px-4">
                <div className="bg-secondary text-foreground p-4 rounded-3xl font-bold text-lg inline-block transform -rotate-1">

                    SHOWING {filteredProjects.length} PROJECTS
                </div>
                {filteredProjects.length == 0 ? (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-6">😢</div>
                        <h3 className="text-2xl font-black mb-2">NO PROJECTS FOUND!</h3>
                        <p className="text-muted-foreground">
                            Try adjusting your search terms or browse all projects.
                        </p>
                    </div>
                )
                    :
                    (
                        <div className="py-10 px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {filteredProjects.map((project: any, id: number) => (

                                < div key={id} >
                                    <CampaignCard campaign={transformCampaign(project)} onDonate={handleDonate} fund={fund} onsetFund={setFund} hasInput={hasInput} />
                                </div>
                            ))}
                        </div>
                    )}
            </div>
            <Loader loading={loading} />
        </section >
    )
}