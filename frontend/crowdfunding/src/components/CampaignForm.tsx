import { Label } from "@radix-ui/react-label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";

import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { type Crowdfunding } from "@/api/types/crowdfunding";
import { commitmentLevel, connection, crowdfundingprogramInterface } from "@/api/constants";
import { useAnchorWallet } from "@solana/wallet-adapter-react";
import { getPda } from "@/anchorUtils/handlePda";
import { toast } from "sonner"
import { incrementNonce } from "@/services/handlePdaNonce";


export default function CampaignForm() {
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        goal: "",
        deadline: "",
    })
    function handleInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    }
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
    // const nonce = new anchor.BN(0);

    const goal = new anchor.BN(parseFloat(formData.goal) * anchor.web3.LAMPORTS_PER_SOL);


    const deadline = new anchor.BN(
        Math.floor(new Date(formData.deadline).getTime() / 1000)
    );

    const title = formData.title;
    const description = formData.description;
    async function intializeCampaign(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        const responseNonce = await incrementNonce()
        console.log(responseNonce)
        const nonce = new anchor.BN(responseNonce.latestId)
        const campaignPdaVaultSeed = [
            Buffer.from("campaign"),
            wallet?.publicKey.toBuffer(),
            nonce.toArrayLike(Buffer, "le", 8),
        ];
        const { pda: campaignPda } = await getPda(campaignPdaVaultSeed, program);
        try {


            await program.methods.initializeCampaign(nonce, goal, deadline, title, description)
                .accounts({
                    owner: wallet?.publicKey,
                    campaignPdaVault: campaignPda,

                })
                .rpc()

            toast.success("Campaign created successfully!");

            navigate("/my-campaigns")
        } catch (err: any) {
            console.error(err);

            toast.error((err.message ?? "Transaction failed"));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-screen mx-auto pb-20 pt-10">
            <div className="max-w-2xl mx-auto">
                <Card className="transform -rotate-1">
                    <CardHeader>
                        <CardTitle className="text-3xl font-black rotate-1">
                            CAMPAIGN DETAILS
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-6" onSubmit={intializeCampaign}>
                            <div className="">
                                <Label className="text-lg font-bold">Campaign Title</Label>
                                <Input
                                    name="title"
                                    placeholder="Revolutionary DeFi Protocol That Will Change Everything!"
                                    className="rounded-2xl p-4 text-lg font-semibold hover:bg-accent"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    required />

                            </div>
                            <div className="">
                                <Label className="text-lg font-bold">Description</Label>
                                <Textarea
                                    name="description"
                                    placeholder="Tell everyone why your project is amazing! Why should they donate?"
                                    className="rounded-2xl p-4 text-lg font-semibold hover:bg-accent"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    required />

                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label className="text-lg font-bold text-foreground">Target Amount (SOL)</Label>
                                    <div className="relative">
                                        <Input
                                            name="goal"
                                            type="number"
                                            step="0.01"
                                            min="0.1"
                                            placeholder="10.0"
                                            value={formData.goal}
                                            onChange={handleInputChange}
                                            required
                                            className="rounded-2xl p-4 text-lg font-semibold hover:bg-accent"
                                        />
                                        <div className="absolute top-4 right-4 text-bubble-gum font-bold">SOL</div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-lg font-bold text-foreground">Campaign Deadline</Label>
                                    <Input

                                        name="deadline"
                                        type="date"
                                        min={new Date().toISOString().split('T')[0]}
                                        value={formData.deadline}
                                        onChange={handleInputChange}
                                        required
                                        className="rounded-2xl p-4 text-lg font-semibold hover:bg-accent"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-6 pt-6">

                                <Button className="flex-1 py-6 text-lg cursor-pointer"
                                    type="submit">
                                    {loading ? "LAUNCHING..." : "LAUNCH CAMPAIGN"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>

                </Card>
            </div>

        </div>
    )
}