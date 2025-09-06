import { Calendar, Users } from "lucide-react";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import type { CampaignTransformed } from "@/types/campaign";
import * as anchor from "@coral-xyz/anchor";
import Countdown from "./CountDown";
import { useState } from "react";

export default function MyCampaignCard({ campaign, progressPercentage, daysLeft, index, onWithdraw, loading }: { campaign: CampaignTransformed, progressPercentage: number, daysLeft: number, index: number, onWithdraw: (value: anchor.BN) => void, loading: boolean }) {
    const [isTimeUp, setTimeLeft] = useState(false)
    function getStatusColor(status: string) {
        switch (status) {
            case "active":
                return "bg-primary text-foreground text-white"
            default:
                return "bg-muted text-muted-foreground"
        }
    }

    function getStatusText(status: string) {
        switch (status) {
            case "active":
                return "ACTIVE"
            case "ended":
                return "ENDED"
            default:
                return status
        }
    }



    return (
        <Card className={`${index % 2 == 0 ? "rotate-1" : "-rotate-1"} transform transition-all duration-300 hover:rotate-0 ease-in-out`}>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="">
                            <CardTitle>{campaign.title}</CardTitle>
                        </div>
                        <p className="text-muted-foreground text-base mb-4 font-semibold">{campaign.description}</p>

                    </div>
                    <Badge className={`${getStatusColor(daysLeft > 0 ? "active" : "ended")} font-bold text-lg px-4 py-2 rounded-2xl transform rotate-12`}>
                        {getStatusText(daysLeft > 0 ? "active" : "ended")}

                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <div className="bg-muted p-6 rounded-3xl border-4">
                            <div className="flex justify-between text-lg mb-3 font-black">
                                <span className="text-foreground">{campaign.totalRaised} SOL raised</span>
                                <span className="text-primary">{campaign.goal} SOL goal</span>
                            </div>
                            <Progress value={progressPercentage} className="h-6 bg-white border-4" />
                            <div className="text-center mt-3 font-black text-primary text-xl">
                                {progressPercentage.toFixed(1)}% FUNDED
                                {progressPercentage >= 100 ? " 🎉" : ""}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                        <div className="bg-secondary/20 p-4 rounded-2xl border-4 border-secondary/40 text-center">
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <Users className="w-5 h-5" />
                                <div className="text-2xl font-black text-foreground">{campaign.donors}</div>
                            </div>
                            <div className="text-sm font-bold text-muted-foreground">BACKERS!</div>
                        </div>
                        <div className="bg-primary/20 p-4 rounded-2xl border-4 border-primary/40 text-center">
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <Calendar className="w-5 h-5" />
                                <div className="text-2xl font-black text-foreground">
                                    {/* Weird behaviour, revisit later */}
                                    {<Countdown deadline={campaign.deadline} onTimeEnd={(ended) => setTimeLeft(ended)} />}
                                </div>
                            </div>
                            <div className="text-sm font-bold text-muted-foreground">
                                TIME LEFT!
                            </div>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <Button className="w-full py-6 cursor-pointer" disabled={!isTimeUp || loading || campaign.withdrawn} onClick={() => onWithdraw(campaign.nonce)}>
                        {loading ? 'PROCESSING...' : (campaign.withdrawn ? 'SUCCESSFULLY WITHDRAWN' : 'WITHDRAW')}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}