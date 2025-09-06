import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter } from "./ui/card";
import { Progress } from "./ui/progress";
import { Clock } from "lucide-react";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import type { CampaignTransformed } from "@/types/campaign";



interface CampaignCardProps {
    campaign: CampaignTransformed;
    onDonate: (campaignId: number) => void;
    fund: string,
    onsetFund: (value: string) => void,
    hasInput: boolean,

}
export default function CampaignCard({ campaign, onDonate, fund, onsetFund, hasInput }: CampaignCardProps) {
    const [currentTime, setCurrentTime] = useState(new Date());
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000);
        return () => clearInterval(timer);
    }, []);

    const progressPercentage = (campaign.totalRaised / campaign.goal) * 100;
    const daysLeft = Math.ceil((campaign.deadline.getTime() - currentTime.getTime()) / (1000 * 60 * 60 * 24));
    console.log(daysLeft)
    return (
        <Card className="transform rotate-2 hover:-rotate-2 transition duration-300 ease-in-out">
            <CardContent className="p-6">
                <h3 className="text-xl font-black mb-2 text-wrap">
                    {campaign.title}
                </h3>
                <p className="text-muted-foreground mb-4">{campaign.description}</p>
                <div className="space-y-4">
                    <div className="bg-muted p-4 rounded-2xl border-4 border-border">
                        <div className="flex justify-between text-sm mb-2 font-bold">
                            <span className="text-foreground">{campaign.totalRaised} SOL raised</span>
                            <span className="text-primary">{campaign.goal} SOL goal</span>
                        </div>
                        <Progress value={progressPercentage} className="h-4 bg-white border-2" />
                        <div className="text-center mt-2 font-bold text-primary">
                            {progressPercentage.toFixed(0)}% FUNDED!
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-sm bg-secondary/40 p-3 rounded-xl">
                        <div className="flex items-center gap-2 font-bold">
                            <Clock size={24} />
                            <span>{daysLeft > 0 ? `${daysLeft} days left` : 'ENDED'}</span>
                        </div>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="p-6  block">
                <Label className="text-lg font-bold text-foreground">FUND (SOL)</Label>
                <div className={`relative ${hasInput ? "my-4 mt-0" : ""}`}>
                    <Input
                        name="goal"
                        type="number"
                        step="0.01"
                        min="0.1"
                        placeholder="10.0"
                        value={fund}
                        onChange={(e) => onsetFund(e.target.value)}
                        required
                        className="rounded-xl p-4 text-lg font-semibold hover:bg-accent"
                    />
                    <div className="absolute top-4 right-4 text-bubble-gum font-bold">SOL</div>
                </div>
                <label className={`${hasInput ? "hidden" : "my-4 mt-0 block"} text-red-700 font-bold`}>*Input can't be empty</label>
                <Button className="w-full text-lg py-6 cursor-pointer"
                    onClick={() => onDonate(campaign.nonce)}
                    disabled={daysLeft <= 0}>
                    {daysLeft > 0 ? 'FUND THIS PROJECT!' : 'CAMPAIGN ENDED'}
                </Button>
            </CardFooter>
        </Card >
    )
}