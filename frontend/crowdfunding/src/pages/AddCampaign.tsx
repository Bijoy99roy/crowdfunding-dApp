import CampaignForm from "@/components/CampaignForm";
import ConnectWalletNotice from "@/components/ConnectWalletNotice";
import Navbar from "@/components/Navbar";
import { useAnchorWallet } from "@solana/wallet-adapter-react";

export default function AddCampaign() {
    const wallet = useAnchorWallet();
    if (!wallet) {
        return (
            <section className="w-screen mx-auto">
                <Navbar />
                <ConnectWalletNotice />
            </section>
        )
    }
    return (
        <div>
            <Navbar />
            <div className="w-screen text-center mt-30">
                <h2 className="text-5xl font-black mb-4 text-foreground transform -rotate-1">
                    LAUNCH YOUR
                    <span className="text-primary block transform rotate-2">EPIC CAMPAIGN!</span>
                </h2>
                <div className="bg-muted text-foreground text-whi p-4 rounded-3xl font-bold text-lg border-4 border-foreground inline-block transform rotate-1">
                    TURN YOUR IDEA INTO REALITY!
                </div>
            </div>
            <CampaignForm />
        </div>
    )
}