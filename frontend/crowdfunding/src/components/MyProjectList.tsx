import { Calendar, DollarSign, Users } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import MyCampaignCard from "./MyCampaignCard";

import { transformCampaign } from "@/utils/campaigns";
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { type Crowdfunding } from "@/api/types/crowdfunding";
import { commitmentLevel, connection, crowdfundingprogramInterface } from "@/api/constants";
import { useAnchorWallet } from "@solana/wallet-adapter-react";
import { getPda } from "@/anchorUtils/handlePda";
import { toast } from "sonner"
import { useState } from "react";


export default function MyProjectList({ totalRaised, totalBackers, campaigns }: { totalRaised: number, totalBackers: number, campaigns: any }) {
    const [loading, setLoading] = useState(false);

    const wallet = useAnchorWallet();
    if (!wallet) return null;
    const provider = new anchor.AnchorProvider(connection, wallet, {
        preflightCommitment: commitmentLevel,
    });

    /* create the program interface combining the idl, and provider */
    const program = new Program(
        crowdfundingprogramInterface,
        provider
    ) as Program<Crowdfunding>;


    async function handleWithdraw(nonce: anchor.BN) {


        setLoading(true);

        const campaignPdaVaultSeed = [
            Buffer.from("campaign"),
            wallet?.publicKey.toBuffer(),
            nonce.toArrayLike(Buffer, "le", 8),
        ];
        const { pda: campaignPda } = await getPda(campaignPdaVaultSeed, program);
        try {


            await program.methods.withdrawFunds(nonce)
                .accounts({
                    owner: wallet?.publicKey,
                    campaignPdaVault: campaignPda,

                } as any)
                .rpc()

            toast.success("Withdrawn successfully!");
        } catch (err: any) {
            console.error(err);

            toast.error((err.message ?? "Transaction failed"));
        } finally {
            setLoading(false);
        }



    }
    return (
        <div className="w-screen mx-auto py-30">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-5xl font-black transform -rotate-1">
                        YOUR EPIC
                        <span className="text-primary block transform rotate-2">CAMPAIGNS!</span>
                    </h2>
                    <div className="bg-secondary text-white p-4 rounded-3xl font-bold text-lg border-8 border-white inline-block transform rotate-1">
                        TRACK YOUR AMAZIING PROJECTS
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <Card className="transform rotate-2">
                        <CardContent className="p-6 text-center">
                            <div className="flex items-center justify-center w-16 h-16 bg-secondary/30 rounded-full mx-auto mb-3 border-4">
                                <DollarSign className="text-primary" size={28} />
                            </div>
                            <div className="text-3xl font-black mb-1">{totalRaised} SOL</div>
                            <div className="text-sm font-bold text-muted-foreground">TOTAL RAISED</div>
                        </CardContent>
                    </Card>
                    <Card className="transform -rotate-2">
                        <CardContent className="p-6 text-center">
                            <div className="flex items-center justify-center w-16 h-16 bg-secondary/30 rounded-full mx-auto mb-3 border-4">
                                <Users className="text-primary" size={28} />
                            </div>
                            <div className="text-3xl font-black mb-1">{totalBackers}</div>
                            <div className="text-sm font-bold text-muted-foreground">TOTAL BACKERS</div>
                        </CardContent>
                    </Card>
                    <Card className="transform -rotate-2">
                        <CardContent className="p-6 text-center">
                            <div className="flex items-center justify-center w-16 h-16 bg-secondary/30 rounded-full mx-auto mb-3 border-4">
                                <Calendar className="text-primary" size={28} />
                            </div>
                            <div className="text-3xl font-black mb-1">{campaigns.length}</div>
                            <div className="text-sm font-bold text-muted-foreground">TOTAL CAMPAIGNS</div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-10">
                    {campaigns.length == 0 ? (
                        <Card className="transform -rotate-1">
                            <CardContent className="p-12 text-center">
                                <h3 className="text-3xl font-black mb-4">NO CAMPAIGNS YET!</h3>
                                <div className="bg-secondary text-white p-4 rounded-3xl font-bold text-lg border-4 border-white mb-6  transform rotate-1">
                                    TIME TO CREATE SOMETHING AMAZING!
                                </div>
                                <Link to={"/add-campaigns"}>
                                    <Button className="text-lg px-12 py-6 cursor-pointer">
                                        CREATE YOUR FIRST CAMPAIGN
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ) :
                        (
                            campaigns.map((campaign: any, index: number) => {
                                const campaignTransformed = transformCampaign(campaign)
                                const progressPercentage = (campaignTransformed.totalRaised / campaignTransformed.goal) * 100;

                                const daysLeft = Math.ceil((new Date(campaignTransformed.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

                                return <MyCampaignCard campaign={campaignTransformed} progressPercentage={progressPercentage} daysLeft={daysLeft} index={index} key={index} onWithdraw={handleWithdraw} loading={loading} />
                            })
                        )}
                </div>
            </div>

        </div >
    )
}